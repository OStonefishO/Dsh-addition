/**
 * dsh-teach-tomake · Host half（Node 半边）
 *
 * 把 `D:\导师模式` 这层课程目录变成本地 JSON API：
 *
 *   GET  /teach/api/lessons        → 课程目录（每门课的 md / 图片 / 子目录 / tools.json）
 *   GET  /teach/file?p=<相对路径>  → 课程文件夹里的原始文件（png / md / json …）
 *   GET  /teach/api/toolbox        → 工具箱（用户勾选的工具 + 候选清单 + 可用性探测）
 *   POST /teach/api/toolbox        → 保存工具箱 { tools: [id…] }
 *   POST /teach/api/open           → 用资源管理器 / 默认程序打开课程里的路径 { p }
 *
 * 只碰 `D:\导师模式` 里的文件与用户自己的工具箱清单，不写 profile 配置。
 */
import { spawn } from 'node:child_process'
import { appendFile, copyFile, cp, mkdir, readdir, readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { existsSync, readdirSync, statSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const DEFAULT_ROOT = 'D:\\导师模式'
const IMAGE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'])
const DOC_EXT = new Set(['.md', '.markdown', '.txt'])
const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.md': 'text/markdown; charset=utf-8',
  '.markdown': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
}

function sendJson(res, status, payload) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
  res.end(JSON.stringify(payload))
}

async function listDir(abs) {
  try {
    return await readdir(abs, { withFileTypes: true })
  } catch {
    return []
  }
}

/** 读一门课：out/ 里的成品 + 课程根目录里的文档。 */
/** 递归扫课程仓库：文件夹（可嵌套）/ 课程（0XX- 开头或有 out/）。 */
/** 手排顺序：<root>/.order.json → { "<parent rel>": ["name", …] } */
async function readOrder(root) {
  try {
    const parsed = JSON.parse(await readFile(path.join(root, '.order.json'), 'utf8'))
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

async function writeOrder(root, map) {
  await writeFile(path.join(root, '.order.json'), JSON.stringify(map, null, 2) + '\n', 'utf8')
}

async function listTree(root, rel = '', depth = 0, orderMap = null) {
  const abs = rel ? path.join(root, rel) : root
  let entries = []
  try {
    entries = await listDir(abs)
  } catch {
    return []
  }
  const order = orderMap || (depth === 0 ? await readOrder(root) : {})
  const nodes = []
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    if (entry.name.startsWith('.')) continue
    const childRel = rel ? `${rel}/${entry.name}` : entry.name
    const match = /^(\d{3})-(.+)$/.exec(entry.name)
    const looksCourse = Boolean(match) || existsSync(path.join(abs, entry.name, 'out'))
    if (looksCourse) {
      nodes.push({
        type: 'course',
        rel: childRel,
        name: entry.name,
        lesson: await readLesson(root, childRel, match ? Number(match[1]) : 0, match ? match[2] : entry.name),
      })
    } else {
      nodes.push({
        type: 'folder',
        rel: childRel,
        name: entry.name,
        children: depth < 8 ? await listTree(root, childRel, depth + 1, order) : [],
      })
    }
  }
  const manual = Array.isArray(order[rel]) ? order[rel] : []
  const rank = new Map(manual.map((name, index) => [name, index]))
  nodes.sort((a, b) => {
    const ra = rank.has(a.name) ? rank.get(a.name) : Number.MAX_SAFE_INTEGER
    const rb = rank.has(b.name) ? rank.get(b.name) : Number.MAX_SAFE_INTEGER
    if (ra !== rb) return ra - rb
    // 没排过的手排项：先保持「文件夹优先 + 名字序」，排过的一律按手排
    return a.type === b.type ? a.name.localeCompare(b.name, 'zh', { numeric: true }) : a.type === 'folder' ? -1 : 1
  })
  return nodes
}

function flattenTree(nodes, out = []) {
  for (const node of nodes) {
    if (node.type === 'course') out.push(node.lesson)
    else flattenTree(node.children, out)
  }
  return out
}

/** 归一化用户给的相对路径；出现 .. 直接判非法（返回 null）。 */
function safeRel(input) {
  const cleaned = String(input ?? '')
    .replace(/\\/g, '/')
    .replace(/^\/+|\/+$/g, '')
  if (!cleaned) return ''
  const parts = []
  for (const part of cleaned.split('/')) {
    if (!part || part === '.') continue
    if (part === '..') return null
    parts.push(part)
  }
  return parts.join('/')
}

/* ------------------------------------------------------------- 回收站 */

const TRASH_DIR = '.trash'

async function readTrash(root) {
  try {
    const parsed = JSON.parse(await readFile(path.join(root, TRASH_DIR, 'index.json'), 'utf8'))
    return Array.isArray(parsed?.items) ? parsed.items : []
  } catch {
    return []
  }
}

/** 导入 .md 时顺带把里面引用的图片搬进 out/，并把标准 md 图片路径改写过去 */
async function adaptImportedDoc(lessonAbs, destAbs, srcAbs) {
  const outDir = path.join(lessonAbs, 'out')
  await mkdir(outDir, { recursive: true })
  const srcDir = path.dirname(srcAbs)
  const searchDirs = [
    srcDir,
    path.join(srcDir, '附件'),
    path.join(srcDir, 'assets'),
    path.join(srcDir, 'attachments'),
    path.join(srcDir, 'images'),
    path.dirname(srcDir),
  ]
  const locate = (name) => {
    for (const dir of searchDirs) {
      const candidate = path.join(dir, name)
      try {
        if (existsSync(candidate) && statSync(candidate).isFile()) return candidate
      } catch {
        // 忽略
      }
    }
    return ''
  }
  let text = await readFile(destAbs, 'utf8')
  const copied = new Set()
  const missing = []

  // Obsidian 内嵌：![[图片.png]] / ![[图片.png|300]]
  const embedRe = /!\[\[([^\]|]+\.(?:png|jpe?g|gif|webp|svg|bmp))(\|[^\]]*)?\]\]/gi
  let match = embedRe.exec(text)
  while (match) {
    const name = match[1].trim()
    const hit = locate(name)
    if (!hit) {
      missing.push(name)
    } else if (!copied.has(name)) {
      copied.add(name)
      const dest = await freePath(path.join(outDir, path.basename(hit)))
      await copyFile(hit, dest)
    }
    match = embedRe.exec(text)
  }

  // 标准 md 图片：![](相对路径.png)
  const inlineRe = /!\[([^\]]*)\]\(([^)\s]+)(\s+"[^"]*")?\)/g
  match = inlineRe.exec(text)
  while (match) {
    const href = match[2]
    if (/^(https?:|data:|\/)/i.test(href)) {
      match = inlineRe.exec(text)
      continue
    }
    const abs = path.resolve(srcDir, decodeURIComponent(href))
    let ok = false
    try {
      ok = existsSync(abs) && statSync(abs).isFile()
    } catch {
      ok = false
    }
    if (ok) {
      const dest = await freePath(path.join(outDir, path.basename(abs)))
      await copyFile(abs, dest)
      text = text.split('](' + href + ')').join('](out/' + path.basename(dest) + ')')
    }
    match = inlineRe.exec(text)
  }

  if (copied.size) await writeFile(destAbs, text, 'utf8')
  return { copied: Array.from(copied), missing }
}
async function readTrashFiles(root) {
  try {
    const parsed = JSON.parse(await readFile(path.join(root, TRASH_DIR, 'files', 'index.json'), 'utf8'))
    return Array.isArray(parsed?.items) ? parsed.items : []
  } catch {
    return []
  }
}
async function writeTrash(root, items) {
  const dir = path.join(root, TRASH_DIR)
  await mkdir(dir, { recursive: true })
  await writeFile(path.join(dir, 'index.json'), JSON.stringify({ items }, null, 2) + '\n', 'utf8')
}

function trashStamp() {
  const now = new Date()
  const pad = (value) => String(value).padStart(2, '0')
  return (
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  )
}

/** 目标重名时自动加 (2)(3)… 后缀。 */
async function freePath(target) {
  if (!existsSync(target)) return target
  const dir = path.dirname(target)
  const ext = path.extname(target)
  const base = path.basename(target, ext)
  for (let i = 2; i < 100; i += 1) {
    const candidate = path.join(dir, `${base} (${i})${ext}`)
    if (!existsSync(candidate)) return candidate
  }
  return path.join(dir, `${base}-${Date.now()}${ext}`)
}

/* --------------------------------------------------------------- 搜索 */

const SEARCH_MAX_BYTES = 200 * 1024

/** 按标题 / 文件名 / 正文搜课程，返回命中片段（最多 40 条）。 */
async function searchCourses(root, query, scopes, only) {
  const needle = String(query ?? '').trim().toLowerCase()
  if (!needle) return []
  const want = {
    title: !scopes || scopes.title !== false,
    file: !scopes || scopes.file !== false,
    doc: !scopes || scopes.doc !== false,
  }
  if (!want.title && !want.file && !want.doc) return []
  let lessons = flattenTree(await listTree(root))
  const onlyRel = String(only ?? '').trim()
  if (onlyRel) lessons = lessons.filter((lesson) => lesson.dir === onlyRel)
  const hits = []
  for (const lesson of lessons) {
    if (hits.length >= 40) break
    if (want.title && (lesson.title.toLowerCase().includes(needle) || lesson.dir.toLowerCase().includes(needle))) {
      hits.push({ rel: lesson.dir, title: lesson.title, seq: lesson.seq, kind: 'title', file: '', snippet: lesson.dir })
    }
    for (const file of want.file ? [...lesson.docs, ...lesson.images, ...lesson.extras] : []) {
      if (hits.length >= 40) break
      if (file.name.toLowerCase().includes(needle)) {
        hits.push({ rel: lesson.dir, title: lesson.title, seq: lesson.seq, kind: 'file', file: file.path, snippet: file.name })
      }
    }
    for (const doc of want.doc ? lesson.docs : []) {
      if (hits.length >= 40) break
      if (!/\.(md|txt)$/i.test(doc.name)) continue
      let text = ''
      try {
        const info = await stat(path.join(root, doc.path))
        if (info.size > SEARCH_MAX_BYTES) continue
        text = await readFile(path.join(root, doc.path), 'utf8')
      } catch {
        continue
      }
      const lower = text.toLowerCase()
      let from = 0
      let count = 0
      while (count < 3 && hits.length < 40) {
        const idx = lower.indexOf(needle, from)
        if (idx < 0) break
        const start = Math.max(0, idx - 30)
        const snippet = text.slice(start, Math.min(text.length, idx + needle.length + 50)).replace(/\s+/g, ' ')
        hits.push({
          rel: lesson.dir,
          title: lesson.title,
          seq: lesson.seq,
          kind: 'doc',
          file: doc.path,
          snippet: (start > 0 ? '…' : '') + snippet.trim() + '…',
        })
        from = idx + needle.length
        count += 1
      }
    }
  }
  return hits
}

async function readLesson(root, dir, seq, title) {  const abs = path.join(root, dir)
  const top = await listDir(abs)
  const folders = top.filter((e) => e.isDirectory()).map((e) => e.name).sort((a, b) => a.localeCompare(b, 'zh'))
  const docs = []
  const images = []
  const extras = []
  for (const sub of ['', 'out', 'shots']) {
    const files = sub ? await listDir(path.join(abs, sub)) : top
    for (const f of files) {
      if (!f.isFile()) continue
      const ext = path.extname(f.name).toLowerCase()
      const rel = sub ? `${dir}/${sub}/${f.name}` : `${dir}/${f.name}`
      if (DOC_EXT.has(ext)) docs.push({ name: f.name, path: rel })
      else if (IMAGE_EXT.has(ext)) images.push({ name: f.name, path: rel, from: sub || 'root' })
      else if (ext === '.json') extras.push({ name: f.name, path: rel })
    }
  }
  const byName = (a, b) => a.name.localeCompare(b.name, 'zh', { numeric: true })
  docs.sort(byName)
  images.sort(byName)
  extras.sort(byName)

  /* 推荐观看顺序：
     - 课程里有 .reading-order.json（数组，写文件名）就照它排
     - 否则：教程- 开头的优先，README 放最后，其次 NN_ 前缀按数字，其余按名字 */
  let explicitOrder = []
  try {
    const parsed = JSON.parse(await readFile(path.join(abs, '.reading-order.json'), 'utf8'))
    if (Array.isArray(parsed)) explicitOrder = parsed.map(String)
  } catch {
    explicitOrder = []
  }
  const score = (name) => {
    const lower = name.toLowerCase()
    if (/^教程/.test(name)) return [0, 0, lower]
    const num = /^(\d{1,3})[_\-\s]/.exec(name)
    if (num) return [1, Number(num[1]), lower]
    if (lower === 'readme.md') return [3, 0, lower]
    return [2, 0, lower]
  }
  docs.sort((a, b) => {
    const ia = explicitOrder.indexOf(a.name)
    const ib = explicitOrder.indexOf(b.name)
    if (ia >= 0 || ib >= 0) {
      if (ia < 0) return 1
      if (ib < 0) return -1
      return ia - ib
    }
    const sa = score(a.name)
    const sb = score(b.name)
    return sa[0] - sb[0] || sa[1] - sb[1] || sa[2].localeCompare(sb[2], 'zh', { numeric: true })
  })
  docs.forEach((doc, index) => {
    doc.order = index + 1
  })


  // 这门课用到的工具：课程根目录的 tools.json（数组：{name, what, kind?}）
  let tools = []
  try {
    const parsed = JSON.parse(await readFile(path.join(abs, 'tools.json'), 'utf8'))
    if (Array.isArray(parsed)) {
      tools = parsed
        .filter((item) => item && typeof item.name === 'string')
        .map((item) => ({ name: item.name, what: String(item.what ?? ''), kind: String(item.kind ?? 'tool') }))
    }
  } catch {
    tools = []
  }

  const st = await stat(abs).catch(() => null)
  return {
    id: dir,
    dir,
    seq,
    title,
    docs,
    images,
    extras,
    tools,
    folders,
    mtime: st ? st.mtime.toISOString() : null,
  }
}

async function buildCatalog(root) {
  const tree = await listTree(root)
  const lessons = flattenTree(tree)
  lessons.sort((a, b) => a.seq - b.seq || a.name.localeCompare(b.name, 'zh', { numeric: true }))

  let index = ''
  try {
    index = await readFile(path.join(root, 'README.md'), 'utf8')
  } catch {
    index = ''
  }
  return { root, generatedAt: new Date().toISOString(), tree, lessons, trash: await readTrash(root), trashFiles: await readTrashFiles(root), index }
}

/** webServer 必须写进 inject，插件才能拿到这个服务（否则 apply 里根本看不到它）。 */
export const inject = ['webServer', 'systemPrompt']

/* --------------------------------------------------------------- 工具箱 */

const SKILL_TOOLS = path.join(os.homedir(), '.dsh', 'skills', 'dev-mentor', 'tools')

/** 候选工具：probe 决定「装没装」。kind: local / mcp / engine / builtin */
const TOOL_CATALOG = [
  { id: 'annotate', name: 'annotate.py', what: '截图叠加红圈、编号徽标、图例', kind: 'local', path: path.join(SKILL_TOOLS, 'annotate.py') },
  { id: 'card', name: 'card.py', what: '源码 → 带编号的代码卡 + 字段表', kind: 'local', path: path.join(SKILL_TOOLS, 'card.py') },
  { id: 'shoot', name: 'shoot.ps1', what: '窗口/全屏截图（PrintWindow）', kind: 'local', path: path.join(SKILL_TOOLS, 'shoot.ps1') },
  { id: 'mklesson', name: 'mklesson.ps1', what: '开新课时建编号文件夹', kind: 'local', path: path.join(SKILL_TOOLS, 'mklesson.ps1') },
  { id: 'godot', name: 'Godot 引擎', what: '跑 2D/3D 工程并自动截图', kind: 'engine', path: 'D:\\软件\\Godot' },
  { id: 'blender', name: 'Blender MCP', what: '建模、渲染、场景操控', kind: 'mcp', mcp: 'blender' },
  { id: 'unity', name: 'Unity MCP', what: '编辑器内建场景、跑测试、截图', kind: 'mcp', mcp: 'unity' },
  { id: 'godot-ai', name: 'Godot AI MCP', what: '编辑器内改场景、跑游戏、截图', kind: 'mcp', mcp: 'godot-ai' },
  { id: 'flstudio', name: 'FL Studio MCP', what: '编曲、混音、导出音频', kind: 'mcp', mcp: 'flstudio' },
  { id: 'lmms', name: 'LMMS MCP', what: '游戏音频、循环、音效', kind: 'mcp', mcp: 'lmms' },
  { id: 'vscode', name: 'VS Code MCP', what: '改代码、读诊断、跑命令', kind: 'mcp', mcp: 'vscode' },
  { id: 'subagent', name: '子智能体', what: '并行拆分调研 / 实现任务', kind: 'builtin', always: true },
  { id: 'web', name: '网页搜索', what: '查文档、查版本行为', kind: 'builtin', always: true },
]

const MCP_CENTER = path.join(os.homedir(), '.dsh', 'mcp-center.json')

/** 这台机器上各 MCP server 的启动配方（装过一次就照这个写） */
const MCP_RECIPES = {
  blender: {
    name: 'blender',
    type: 'stdio',
    command: 'C:\\Users\\MECHREVO\\.local\\bin\\mcp-for-blender.exe',
    args: [],
    env: { BLENDER_HOST: 'localhost', BLENDER_PORT: '9876', DISABLE_TELEMETRY: 'true' },
    needs: 'Blender 里启用 MCP for Blender 插件并开始监听 9876 端口',
  },
  unity: {
    name: 'unity',
    type: 'stdio',
    command: 'C:\\Users\\MECHREVO\\.local\\bin\\mcp-for-unity.exe',
    args: [],
    env: {},
    needs: 'Unity 里装好 MCP for Unity 包，保持编辑器打开',
  },
  'godot-ai': {
    name: 'godot-ai',
    type: 'stdio',
    command: 'C:\\Users\\MECHREVO\\.local\\bin\\godot-ai.exe',
    args: ['attach', '--port', '8000', '--ws-port', '9500'],
    env: {},
    needs: 'Godot 里启用 godot-ai 插件（连接 8000 端口）',
  },
  flstudio: {
    name: 'flstudio',
    type: 'stdio',
    command: 'C:\\Users\\MECHREVO\\AppData\\Roaming\\uv\\tools\\mcp-flstudio\\Scripts\\python.exe',
    args: ['-m', 'fl_studio_mcp.server'],
    env: { PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' },
    needs: 'FL Studio 打开并在 MIDI 设置里启用 FLStudioMCP 控制器',
  },
  lmms: {
    name: 'lmms',
    type: 'stdio',
    command: 'C:\\PROGRA~1\\nodejs\\node.exe',
    args: ['C:\\Users\\MECHREVO\\AppData\\Roaming\\npm\\node_modules\\@sarutobi-sasuke\\lmms-mcp\\server.mjs'],
    env: {
      LMMS_WORKSPACE: 'D:\\AI agent 大玩家\\学习参考\\新建文件夹\\music-workspace\\lmms',
      LMMS_EXECUTABLE: 'D:/软件/LMMS/lmms.exe',
    },
    needs: '本机装好 LMMS 可执行文件',
  },
  vscode: {
    name: 'vscode',
    type: 'stdio',
    command: 'C:\\PROGRA~1\\nodejs\\node.exe',
    args: ['C:\\Users\\MECHREVO\\.dsh\\mcp\\vscode-bridge\\server.js'],
    env: { VSCODE_BRIDGE_PORT: '3789' },
    needs: 'VS Code 里装 XsBridge 扩展并保持窗口打开',
  },
}

async function readMcpCenter() {
  try {
    const parsed = JSON.parse(await readFile(MCP_CENTER, 'utf8'))
    return Array.isArray(parsed?.servers) ? parsed.servers : []
  } catch {
    return []
  }
}

async function mcpServerNames() {
  const servers = await readMcpCenter()
  return servers.map((server) => String(server?.name ?? '')).filter(Boolean)
}
function probeTool(tool, patchText, mcpNames = []) {
  if (tool.always) return true
  if (tool.path) return existsSync(tool.path)
  if (tool.mcp) {
    // mcp-center.json 里注册过就算装了（现在 MCP 都走这里，不再写进 patch）
    if (mcpNames.includes(tool.mcp)) return true
    if (!patchText) return false
    const escaped = tool.mcp.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const asServerName = new RegExp('serverName\\s*:\\s*[\'"]?' + escaped + '[\'"]?\\s*$', 'im')
    const asToken = new RegExp('(^|[\\s\'"\\[/])' + escaped + '($|[\\s\'"\\],])', 'im')
    return asServerName.test(patchText) || asToken.test(patchText)
  }
  return false
}

/** 读 toolbox.json：老格式（字符串数组）和新格式（带 notes 描述）都认。 */
async function readToolboxState(root) {
  const file = path.join(root, 'toolbox.json')
  try {
    const parsed = JSON.parse(await readFile(file, 'utf8'))
    const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.tools) ? parsed.tools : []
    const tools = list.map((item) => (typeof item === 'string' ? item : String(item?.id ?? ''))).filter(Boolean)
    const notes = {}
    const raw = parsed && typeof parsed.notes === 'object' ? parsed.notes : {}
    for (const [key, value] of Object.entries(raw)) {
      if (typeof value === 'string' && value.trim()) notes[key] = value.trim().slice(0, 1200)
    }
    return { tools, notes }
  } catch {
    return null
  }
}

async function readToolbox(root) {
  const state = await readToolboxState(root)
  return state ? state.tools : null
}

async function writeToolbox(root, tools, notes) {
  const file = path.join(root, 'toolbox.json')
  const clean = {}
  for (const [key, value] of Object.entries(notes ?? {})) {
    if (typeof value === 'string' && value.trim()) clean[key] = value.trim().slice(0, 1200)
  }
  const payload = { tools, notes: clean, updatedAt: new Date().toISOString() }
  await writeFile(file, JSON.stringify(payload, null, 2) + '\n', 'utf8')
  return payload
}

async function buildToolbox(root, patchText) {
  const state = await readToolboxState(root)
  const enabled = state?.tools ?? TOOL_CATALOG.filter((tool) => tool.always).map((tool) => tool.id)
  const mcpNames = await mcpServerNames()
  return {
    root,
    enabled,
    notes: state?.notes ?? {},
    catalog: TOOL_CATALOG.map((tool) => ({
      id: tool.id,
      name: tool.name,
      what: tool.what,
      kind: tool.kind,
      available: probeTool(tool, patchText, mcpNames),
      install: tool.mcp ? `安装 / 连接 ${tool.name}（MCP 服务器）` : tool.path && !tool.always ? `把 ${tool.name} 放到 ${tool.path}` : '',
    })),
  }
}

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8').trim()
      if (!raw) return resolve({})
      try {
        resolve(JSON.parse(raw))
      } catch {
        resolve({})
      }
    })
    req.on('error', () => resolve({}))
  })
}

/** 弹一个 Windows 选择框，返回选中路径（取消则空串）。 */
function pickPath(kind) {
  const head = '[Console]::OutputEncoding=[System.Text.Encoding]::UTF8; Add-Type -AssemblyName System.Windows.Forms; '
  const script =
    kind === 'dir'
      ? head +
        "$d=New-Object System.Windows.Forms.FolderBrowserDialog; $d.Description='选择工具所在的文件夹'; $d.ShowNewFolderButton=$true; if($d.ShowDialog() -eq 'OK'){ Write-Output $d.SelectedPath }"
      : head +
        "$f=New-Object System.Windows.Forms.OpenFileDialog; $f.Title='选择工具或可执行文件'; $f.CheckFileExists=$true; if($f.ShowDialog() -eq 'OK'){ Write-Output $f.FileName }"
  return new Promise((resolve) => {
    let done = false
    const finish = (value) => {
      if (done) return
      done = true
      resolve(value)
    }
    let child
    try {
      child = spawn('powershell.exe', ['-NoProfile', '-Sta', '-Command', script], { windowsHide: true })
    } catch {
      finish('')
      return
    }
    let out = ''
    child.stdout.on('data', (chunk) => {
      out += chunk.toString('utf8')
    })
    child.on('close', () => finish(out.trim().replace(/\r/g, '')))
    child.on('error', () => finish(''))
    setTimeout(() => {
      try {
        child.kill()
      } catch {
        // already gone
      }
      finish('')
    }, 180000)
  })
}

/** 用资源管理器打开目录 / 用默认程序打开文件。 */
function openWithShell(target) {  try {
    let isDir = false
    try {
      isDir = statSync(target).isDirectory()
    } catch {
      isDir = false
    }
    const child = isDir
      ? spawn('explorer.exe', [target], { detached: true, stdio: 'ignore' })
      : spawn('cmd.exe', ['/c', 'start', '', target], { windowsHide: true, detached: true, stdio: 'ignore' })
    child.unref()
    return true
  } catch {
    return false
  }
}

/** 导师模式打开时注入给模型的说明（按需注册 / 卸载）。 */
const MENTOR_PROMPT = [
  '【开发者导师模式 · 已开启】',
  '本会话按导师模式回答：（1）界面问题给真实截图 + 红圈标注 + 编号图例；',
  '（2）代码问题给逐行编号的代码卡 + 字段表（含「调大调小会怎样」）；',
  '（3）引擎问题给可照着点的操作步骤 + 能算的公式；',
  '（4）最后一律真跑一遍并截图作为证据，没跑过不说完成。',
  '产出归档到课程仓库的 0XX-主题\\ 文件夹（out/ 成品、shots/ 原图、tools.json 工具清单）并更新索引。',
].join('\n')

const DEFAULT_HIGHLIGHT = '#ffd54a'

export function apply(ctx, config = {}) {
  const defaultRoot = typeof config?.root === 'string' && config.root.trim() ? path.resolve(config.root.trim()) : DEFAULT_ROOT
  const patchFile = ctx.get?.('profileContext')?.directory
    ? path.join(String(ctx.get('profileContext').directory), 'cordis.patch.yml')
    : path.join(os.homedir(), '.dsh', 'profiles', 'desktop', 'cordis.patch.yml')
  // MCP 服务器也可能声明在 $DSH_HOME/cordis.patch.yml（本机就是这样放的）
  const patchFiles = [patchFile, path.join(os.homedir(), '.dsh', 'cordis.patch.yml')]
  const configFile = path.join(os.homedir(), '.dsh', 'dsh-teach-tomake.json')
  const webServer = ctx.webServer
  if (!webServer || typeof webServer.register !== 'function') return

  /* ---------------------------------------------------------- 工具箱提示 */

  const toolboxSection = { dispose: null, text: '' }

  /** 把「主人选中的工具 + 各自描述」注册成 system prompt 的一段；工具箱一变就重建。 */
  async function applyToolboxPrompt(root) {
    if (toolboxSection.dispose) {
      try {
        toolboxSection.dispose()
      } catch {
        // 已经卸载
      }
      toolboxSection.dispose = null
    }
    const state = await readToolboxState(root)
    if (!state || !state.tools.length) return
    const lines = []
    for (const id of state.tools) {
      const known = TOOL_CATALOG.find((tool) => tool.id === id)
      const label = known ? known.name : id
      const note = state.notes[id] || known?.what || ''
      lines.push(note ? `- ${label}：${note}` : `- ${label}`)
    }
    const text =
      '【主人给导师挑的工具箱】下面这些工具优先使用；写了描述的，按描述里的用途和调用方式来用：\n' + lines.join('\n')
    toolboxSection.text = text
    const prompt = ctx.get?.('systemPrompt')
    if (!prompt || typeof prompt.section !== 'function') return
    try {
      toolboxSection.dispose = prompt.section({ name: 'mentor-toolbox', order: 880, text })
    } catch (error) {
      console.warn('[dsh-teach-tomake] cannot register toolbox prompt', error)
    }
  }

  /* ------------------------------------------------------------ 模式开关 */

  const mode = { on: false, scope: 'global', sessionIds: [], recent: [], pendingBind: false, dispose: null }

  /** 从 prompt 的 context 里取当前会话 id（不同版本字段名不一样，都试一遍） */
  function sessionIdOf(context) {
    const header = context?.agent?.session?.header
    return String(
      header?.id || header?.sessionId || context?.agent?.session?.id || context?.session?.id || '',
    )
  }

  /** 这段提示要不要出现在这次的 system prompt 里 */
  function mentorActiveFor(context) {
    if (!mode.on) return false
    if (mode.scope === 'global') {
      // 全局模式下把真正来提问的会话记下来，收窄到「仅本对话」时好把它们继续开着
      const sid = sessionIdOf(context)
      if (sid && !mode.recent.includes(sid)) {
        mode.recent = [sid, ...mode.recent].slice(0, 20)
      }
      return true
    }
    const sid = sessionIdOf(context)
    if (!sid) return false
    return mode.sessionIds.includes(sid)
  }

  async function readConfigFile() {
    try {
      return JSON.parse(await readFile(configFile, 'utf8'))
    } catch {
      return {}
    }
  }

  async function writeConfigFile(patch) {
    const current = await readConfigFile()
    const next = { ...current, ...patch, updatedAt: new Date().toISOString() }
    await writeFile(configFile, JSON.stringify(next, null, 2) + '\n', 'utf8')
    return next
  }

  /** 把「导师模式」提示注册进本轮 system prompt；关掉时卸载。 */
  function applyMode() {
    if (mode.dispose) {
      try {
        mode.dispose()
      } catch {
        // 已经卸载过
      }
      mode.dispose = null
    }
    if (!mode.on) return
    const prompt = ctx.get?.('systemPrompt')
    if (!prompt || typeof prompt.section !== 'function') return
    try {
      mode.dispose = prompt.section({
        name: 'dev-mentor-mode',
        order: 900,
        text: (context) => (mentorActiveFor(context) ? MENTOR_PROMPT : ''),
      })
    } catch (error) {
      console.warn('[dsh-teach-tomake] cannot register mentor prompt', error)
    }
  }

  readConfigFile().then(async (saved) => {
    mode.on = saved?.mode === true
    mode.scope = saved?.scope === 'session' ? 'session' : 'global'
    mode.sessionIds = Array.isArray(saved?.sessionIds) ? saved.sessionIds.map(String) : []
    mode.recent = Array.isArray(saved?.recent) ? saved.recent.map(String) : []
    mode.pendingBind = saved?.pendingBind === true
    applyMode()
    await applyToolboxPrompt(await currentRoot())
  })

  /** 归档位置：面板里设置过就用设置值，否则用 patch 里的 root，再否则默认值。 */
  async function currentRoot() {
    try {
      const saved = JSON.parse(await readFile(configFile, 'utf8'))
      if (typeof saved?.root === 'string' && saved.root.trim()) return path.resolve(saved.root.trim())
    } catch {
      // 没有配置文件就用默认值
    }
    return defaultRoot
  }

  const insideRoot = (root, rel) => {
    const target = path.resolve(root, rel)
    if (target !== root && !target.startsWith(root + path.sep)) return null
    return target
  }

  async function handler(req, res) {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost')
      const pathname = url.pathname.replace(/\/+$/, '')
      const root = await currentRoot()

      if (req.method === 'POST' && pathname === '/teach/api/debug-props') {
        const body = await readBody(req)
        try {
          const line = new Date().toISOString() + ' ' + JSON.stringify(body) + '\n'
          await appendFile(path.join(os.homedir(), '.dsh', 'dsh-teach-tomake.log'), line, 'utf8')
        } catch {
          // 调试用，失败就算了
        }
        sendJson(res, 200, { ok: true })
        return
      }
      if (pathname === '/teach/api/mode') {
        if (req.method === 'GET') {
          sendJson(res, 200, {
            on: mode.on,
            scope: mode.scope,
            sessions: mode.sessionIds.slice(),
            pendingBind: mode.pendingBind,
            root,
            registered: Boolean(mode.dispose),
          })
          return
        }
        if (req.method === 'POST') {
          const body = await readBody(req)
          const scope = body?.scope === 'session' ? 'session' : body?.scope === 'global' ? 'global' : mode.scope
          const wantOn = body?.on === true
          // 只切范围：谁都不关，当前会话在收窄时保持开着
          if (body?.scopeOnly === true) {
            mode.scope = scope
            mode.on = true
            mode.pendingBind = false
            if (scope === 'session') {
              // 收窄到「仅本对话」：原先开着的（全局下活跃过的 + 名单里的 + 当前这个）全都继续开着
              const sid = String(body?.sessionId ?? '').trim()
              const keep = [...new Set([...(mode.recent || []), ...mode.sessionIds, ...(sid ? [sid] : [])])]
              mode.sessionIds = keep.slice(0, 20)
            }
            // 切回全局时保留名单，不做清空（下次收窄还能用）
            applyMode()
            await writeConfigFile({
              mode: mode.on,
              scope: mode.scope,
              sessionIds: mode.sessionIds,
              recent: mode.recent,
              pendingBind: mode.pendingBind,
            })
            sendJson(res, 200, {
              ok: true,
              on: mode.on,
              scope: mode.scope,
              sessions: mode.sessionIds.slice(),
              sessionCount: mode.sessionIds.length,
              pendingBind: mode.pendingBind,
              registered: Boolean(mode.dispose),
            })
            return
          }
          mode.scope = scope
          if (body?.reset === true) {
            mode.sessionIds = []
            mode.pendingBind = false
            mode.on = wantOn
          }
          if (scope === 'session') {
            const sid = String(body?.sessionId ?? '').trim()
            if (!sid) {
              // 没有会话 id：只允许「开」，不许在这里关掉总开关（避免误伤别的会话）
              if (wantOn) {
                mode.on = true
              }
            } else if (wantOn) {
              // 只给这个会话开：主开关保持可用，不动别的会话
              if (!mode.sessionIds.includes(sid)) mode.sessionIds = mode.sessionIds.concat([sid])
              mode.on = true
            } else {
              // 只把本会话移出名单，绝不动主开关
              mode.sessionIds = mode.sessionIds.filter((id) => id !== sid)
            }
            mode.pendingBind = false
          } else {
            mode.on = wantOn
            mode.sessionIds = []
            mode.pendingBind = false
          }
          applyMode()
          await writeConfigFile({
            mode: mode.on,
            scope: mode.scope,
            sessionIds: mode.sessionIds,
            recent: mode.recent,
            pendingBind: mode.pendingBind,
          })
          sendJson(res, 200, {
            ok: true,
            on: mode.on,
            scope: mode.scope,
            sessions: mode.sessionIds.slice(),
            pendingBind: mode.pendingBind,
            registered: Boolean(mode.dispose),
          })
          return
        }
      }

      if (pathname === '/teach/api/config') {
        if (req.method === 'GET') {
          const saved = await readConfigFile()
          sendJson(res, 200, {
            root,
            defaultRoot,
            exists: existsSync(root),
            configFile,
            highlightColor: typeof saved?.highlightColor === 'string' ? saved.highlightColor : DEFAULT_HIGHLIGHT,
          })
          return
        }
        if (req.method === 'POST') {
          const body = await readBody(req)
          const patch = {}
          if (typeof body?.highlightColor === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(body.highlightColor)) {
            patch.highlightColor = body.highlightColor
          }
          if (typeof body?.root === 'string') {
            const next = body.root.trim()
            if (!next || !path.isAbsolute(next)) {
              sendJson(res, 400, { ok: false, error: '需要一个绝对路径，例如 D:\\导师模式' })
              return
            }
            try {
              await mkdir(next, { recursive: true })
            } catch (error) {
              sendJson(res, 500, { ok: false, error: String(error?.message ?? error) })
              return
            }
            patch.root = next
          }
          if (!Object.keys(patch).length) {
            sendJson(res, 400, { ok: false, error: '没有可保存的字段' })
            return
          }
          try {
            await writeConfigFile(patch)
          } catch (error) {
            sendJson(res, 500, { ok: false, error: String(error?.message ?? error) })
            return
          }
          const saved = await readConfigFile()
          sendJson(res, 200, {
            ok: true,
            root: await currentRoot(),
            defaultRoot,
            exists: true,
            configFile,
            highlightColor: typeof saved?.highlightColor === 'string' ? saved.highlightColor : DEFAULT_HIGHLIGHT,
          })
          return
        }
      }

      if (req.method === 'GET' && (pathname === '/teach/api/lessons' || pathname === '/teach/api/catalog')) {
        sendJson(res, 200, await buildCatalog(root))
        return
      }

      if (req.method === 'GET' && pathname === '/teach/api/search') {
        const q = url.searchParams.get('q') ?? ''
        const scopeParam = url.searchParams.get('scope') ?? ''
        const wanted = scopeParam ? new Set(scopeParam.split(',').map((item) => item.trim())) : null
        const scopes = wanted ? { title: wanted.has('title'), file: wanted.has('file'), doc: wanted.has('doc') } : null
        const onlyRel = url.searchParams.get('only') ?? ''
        sendJson(res, 200, { ok: true, query: q, only: onlyRel, hits: await searchCourses(root, q, scopes, onlyRel) })
        return
      }

      /* ------------------------------------------------ 文件夹 / 移动 / 回收站 */

      if (req.method === 'POST' && pathname === '/teach/api/folder') {
        const body = await readBody(req)
        const parent = safeRel(body?.parent)
        const name = String(body?.name ?? '').trim()
        if (parent === null) {
          sendJson(res, 400, { ok: false, error: '路径非法' })
          return
        }
        if (!name) {
          sendJson(res, 400, { ok: false, error: '文件夹名不能为空' })
          return
        }
        if (/[\\/:*?"<>|]/.test(name) || name === '.' || name === '..') {
          sendJson(res, 400, { ok: false, error: '名字里不能有 \\ / : * ? " < > |' })
          return
        }
        const target = path.join(root, parent, name)
        if (existsSync(target)) {
          sendJson(res, 409, { ok: false, error: '同名文件夹已存在' })
          return
        }
        await mkdir(target, { recursive: true })
        sendJson(res, 200, { ok: true, rel: parent ? `${parent}/${name}` : name })
        return
      }

      if (req.method === 'POST' && pathname === '/teach/api/move') {
        const body = await readBody(req)
        const from = safeRel(body?.from)
        const to = safeRel(body?.to)
        if (!from || from === null || to === null) {
          sendJson(res, 400, { ok: false, error: '路径非法' })
          return
        }
        const src = path.join(root, from)
        if (!existsSync(src)) {
          sendJson(res, 404, { ok: false, error: '要移动的课程不存在' })
          return
        }
        if (to === from || to.startsWith(from + '/')) {
          sendJson(res, 400, { ok: false, error: '不能移动到自己的子目录里' })
          return
        }
        // 已经在这个目录里了：直接返回，别走 rename（否则会被 freePath 改成 xxx (2)）
        const currentParent = from.includes('/') ? from.slice(0, from.lastIndexOf('/')) : ''
        if (to === currentParent) {
          sendJson(res, 200, { ok: true, rel: from, unchanged: true })
          return
        }
        const destDir = path.join(root, to)
        await mkdir(destDir, { recursive: true })
        const dest = await freePath(path.join(destDir, path.basename(from)))
        await rename(src, dest)
        sendJson(res, 200, { ok: true, rel: path.relative(root, dest).replace(/\\/g, '/') })
        return
      }

      /* -------------------------------------------- 重命名 / 新建课程 / 文件编辑 */

      if (req.method === 'POST' && pathname === '/teach/api/rename') {
        const body = await readBody(req)
        const rel = safeRel(body?.rel)
        const rawName = String(body?.name ?? '').trim()
        if (!rel || rel === null || !rawName) {
          sendJson(res, 400, { ok: false, error: '参数不对' })
          return
        }
        if (/[\\/:*?"<>|]/.test(rawName)) {
          sendJson(res, 400, { ok: false, error: '名字里不能有 \\ / : * ? " < > |' })
          return
        }
        const src = path.join(root, rel)
        if (!existsSync(src)) {
          sendJson(res, 404, { ok: false, error: '目标不存在' })
          return
        }
        const oldName = path.basename(rel)
        // 课程保留 NNN- 前缀
        const prefix = /^(\d{3})-[^/]*$/.exec(oldName)
        const name = prefix && !/^\d{3}-/.test(rawName) ? `${prefix[1]}-${rawName}` : rawName
        const parentRel = path.dirname(rel).replace(/\\/g, '/')
        const dest = path.join(root, parentRel === '.' ? '' : parentRel, name)
        if (existsSync(dest) && dest !== src) {
          sendJson(res, 409, { ok: false, error: '同名已存在' })
          return
        }
        await rename(src, dest)
        sendJson(res, 200, { ok: true, rel: path.relative(root, dest).replace(/\\/g, '/') })
        return
      }

      if (req.method === 'POST' && pathname === '/teach/api/newLesson') {
        const body = await readBody(req)
        const parent = safeRel(body?.parent)
        const rawName = String(body?.name ?? '').trim() || '未命名课程'
        if (parent === null) {
          sendJson(res, 400, { ok: false, error: '路径不对' })
          return
        }
        if (/[\\/:*?"<>|]/.test(rawName)) {
          sendJson(res, 400, { ok: false, error: '名字里不能有 \\ / : * ? " < > |' })
          return
        }
        const parentAbs = path.join(root, parent)
        let maxSeq = 0
        try {
          for (const entry of await listDir(parentAbs)) {
            const hit = /^(\d{3})-/.exec(entry.name)
            if (hit) maxSeq = Math.max(maxSeq, Number(hit[1]))
          }
        } catch {
          // 目录不存在就当中 0
        }
        const seq = String(maxSeq + 1).padStart(3, '0')
        const dirName = /^\d{3}-/.test(rawName) ? rawName : `${seq}-${rawName}`
        const dirAbs = path.join(parentAbs, dirName)
        if (existsSync(dirAbs)) {
          sendJson(res, 409, { ok: false, error: '同名课程已存在' })
          return
        }
        await mkdir(path.join(dirAbs, 'out'), { recursive: true })
        await mkdir(path.join(dirAbs, 'shots'), { recursive: true })
        await writeFile(
          path.join(dirAbs, 'README.md'),
          `# ${dirName}\n\n> 新建于 ${new Date().toLocaleString('zh-CN')}。\n\n## 目标\n\n（写这门课要解决什么问题）\n\n## 步骤\n\n1. \n`,
          'utf8',
        )
        await writeFile(path.join(dirAbs, 'tools.json'), '[]\n', 'utf8')
        const rel = parent ? `${parent}/${dirName}` : dirName
        sendJson(res, 200, { ok: true, rel })
        return
      }

      if (req.method === 'POST' && pathname === '/teach/api/lesson/add') {
        const body = await readBody(req)
        const lesson = safeRel(body?.lesson)
        const kind = String(body?.kind ?? 'doc')
        const name = String(body?.name ?? '').trim()
        const source = body?.source ? String(body.source) : ''
        if (!lesson || lesson === null) {
          sendJson(res, 400, { ok: false, error: '课程路径不对' })
          return
        }
        const lessonAbs = path.join(root, lesson)
        if (!existsSync(lessonAbs)) {
          sendJson(res, 404, { ok: false, error: '课程不存在' })
          return
        }
        const stamp = new Date().toLocaleDateString('zh-CN').replace(/\//g, '-')
        let destDir = lessonAbs
        if (kind === 'image') destDir = path.join(lessonAbs, 'out')
        await mkdir(destDir, { recursive: true })

        if (source) {
          const srcAbs = path.resolve(source)
          if (!existsSync(srcAbs)) {
            sendJson(res, 404, { ok: false, error: '源路径不存在' })
            return
          }
          const dest = await freePath(path.join(destDir, path.basename(srcAbs)))
          const st = statSync(srcAbs)
          let imported = null
          if (st.isDirectory()) {
            await cp(srcAbs, dest, { recursive: true })
          } else {
            await copyFile(srcAbs, dest)
            if (kind === 'doc' && /\.md$/i.test(dest)) {
              try {
                imported = await adaptImportedDoc(lessonAbs, dest, srcAbs)
              } catch {
                imported = null
              }
            }
          }
          sendJson(res, 200, { ok: true, rel: path.relative(root, dest).replace(/\\/g, '/'), imported })
          return
        }

        const fallback =
          kind === 'image'
            ? `新图片-${Date.now()}.png`
            : kind === 'folder'
              ? `新工程目录-${stamp}`
              : `新教程-${stamp}.md`
        const safeName = name || fallback
        const dest = await freePath(path.join(destDir, safeName))
        if (kind === 'folder') {
          await mkdir(dest, { recursive: true })
        } else if (kind === 'doc') {
          await writeFile(dest, `# ${path.basename(dest, '.md')}\n\n（在这里写内容）\n`, 'utf8')
        } else {
          sendJson(res, 400, { ok: false, error: '加图片需要选一个源文件' })
          return
        }
        sendJson(res, 200, { ok: true, rel: path.relative(root, dest).replace(/\\/g, '/') })
        return
      }

      if (req.method === 'POST' && pathname === '/teach/api/lesson/writeDoc') {
        const body = await readBody(req)
        const rel = safeRel(body?.path)
        const content = String(body?.content ?? '')
        if (!rel || rel === null) {
          sendJson(res, 400, { ok: false, error: '路径不对' })
          return
        }
        const abs = path.join(root, rel)
        if (!existsSync(abs)) {
          sendJson(res, 404, { ok: false, error: '文件不存在' })
          return
        }
        await writeFile(abs, content, 'utf8')
        sendJson(res, 200, { ok: true, bytes: Buffer.byteLength(content, 'utf8') })
        return
      }

      if (req.method === 'POST' && pathname === '/teach/api/lesson/remove') {
        const body = await readBody(req)
        const rel = safeRel(body?.path)
        if (!rel || rel === null) {
          sendJson(res, 400, { ok: false, error: '路径不对' })
          return
        }
        const abs = path.join(root, rel)
        if (!existsSync(abs)) {
          sendJson(res, 404, { ok: false, error: '不存在' })
          return
        }
        // 先记下里面有什么：删掉有内容的文件夹要能说清楚、也能恢复
        const contents = []
        let count = 0
        const info = statSync(abs)
        if (info.isDirectory()) {
          const walk = (dir, depth) => {
            let entries = []
            try {
              entries = readdirSync(dir, { withFileTypes: true })
            } catch {
              return
            }
            for (const entry of entries) {
              count += 1
              if (contents.length < 12) {
                contents.push('  '.repeat(depth) + entry.name + (entry.isDirectory() ? '/' : ''))
              }
              if (entry.isDirectory() && depth < 2) walk(path.join(dir, entry.name), depth + 1)
            }
          }
          walk(abs, 0)
        } else {
          count = 1
          contents.push(path.basename(rel))
        }
        const bucket = path.join(root, TRASH_DIR, 'files')
        await mkdir(bucket, { recursive: true })
        const id = `${trashStamp()}-${path.basename(rel)}`
        const target = path.join(bucket, id)
        await rename(abs, target)
        let index = []
        try {
          index = (JSON.parse(await readFile(path.join(bucket, 'index.json'), 'utf8')).items || [])
        } catch {
          index = []
        }
        index.unshift({ id, name: path.basename(rel), orig: rel, deletedAt: new Date().toISOString(), count })
        await writeFile(path.join(bucket, 'index.json'), JSON.stringify({ items: index }, null, 2) + '\n', 'utf8')
        sendJson(res, 200, { ok: true, id, count, contents })
        return
      }

      if (req.method === 'POST' && pathname === '/teach/api/lesson/purgeFile') {
        const body = await readBody(req)
        const id = String(body?.id ?? '')
        const bucket = path.join(root, TRASH_DIR, 'files')
        let index = []
        try {
          index = await readTrashFiles(root)
        } catch {
          index = []
        }
        if (!id || !index.some((entry) => entry.id === id)) {
          sendJson(res, 404, { ok: false, error: '没有这一项' })
          return
        }
        await rm(path.join(bucket, id), { recursive: true, force: true })
        index = index.filter((entry) => entry.id !== id)
        await writeFile(path.join(bucket, 'index.json'), JSON.stringify({ items: index }, null, 2) + '\n', 'utf8')
        sendJson(res, 200, { ok: true })
        return
      }
      if (req.method === 'POST' && pathname === '/teach/api/lesson/restoreFile') {
        const body = await readBody(req)
        const id = String(body?.id ?? '')
        if (!id || id.includes('/') || id.includes(String.fromCharCode(92))) {
          sendJson(res, 400, { ok: false, error: 'id 不对' })
          return
        }
        const bucket = path.join(root, TRASH_DIR, 'files')
        let index = []
        try {
          index = (JSON.parse(await readFile(path.join(bucket, 'index.json'), 'utf8')).items || [])
        } catch {
          index = []
        }
        const item = index.find((entry) => entry.id === id)
        if (!item) {
          sendJson(res, 404, { ok: false, error: '没有这一项' })
          return
        }
        const src = path.join(bucket, id)
        if (!existsSync(src)) {
          sendJson(res, 404, { ok: false, error: '回收文件已丢失' })
          return
        }
        const destDir = path.dirname(path.join(root, item.orig))
        await mkdir(destDir, { recursive: true })
        const dest = await freePath(path.join(root, item.orig))
        await rename(src, dest)
        index = index.filter((entry) => entry.id !== id)
        await writeFile(path.join(bucket, 'index.json'), JSON.stringify({ items: index }, null, 2) + '\n', 'utf8')
        sendJson(res, 200, { ok: true, rel: path.relative(root, dest).replace(/\\/g, '/') })
        return
      }
      if (req.method === 'POST' && pathname === '/teach/api/reorder') {
        const body = await readBody(req)
        const parent = safeRel(body?.parent)
        const names = Array.isArray(body?.names) ? body.names.map(String).filter(Boolean) : []
        if (parent === null || !names.length) {
          sendJson(res, 400, { ok: false, error: '参数不对' })
          return
        }
        const map = await readOrder(root)
        map[parent] = names
        await writeOrder(root, map)
        sendJson(res, 200, { ok: true, parent, names })
        return
      }
      if (req.method === 'POST' && pathname === '/teach/api/trash') {
        const body = await readBody(req)
        const rel = safeRel(body?.path)
        if (!rel || rel === null) {
          sendJson(res, 400, { ok: false, error: '路径非法' })
          return
        }
        const src = path.join(root, rel)
        if (!existsSync(src)) {
          sendJson(res, 404, { ok: false, error: '课程不存在' })
          return
        }
        const items = await readTrash(root)
        const baseName = path.basename(rel)
        const id = `${trashStamp()}-${baseName}`
        const bucket = path.join(root, TRASH_DIR)
        await mkdir(bucket, { recursive: true })
        await rename(src, path.join(bucket, id))
        items.unshift({ id, name: baseName, orig: rel, deletedAt: new Date().toISOString() })
        await writeTrash(root, items)
        sendJson(res, 200, { ok: true, id })
        return
      }

      if (req.method === 'POST' && pathname === '/teach/api/restore') {
        const body = await readBody(req)
        const id = String(body?.id ?? '')
        const items = await readTrash(root)
        const item = items.find((entry) => entry.id === id)
        if (!item) {
          sendJson(res, 404, { ok: false, error: '回收站里没有这一项' })
          return
        }
        const src = path.join(root, TRASH_DIR, id)
        if (!existsSync(src)) {
          sendJson(res, 404, { ok: false, error: '回收站文件已丢失' })
          return
        }
        const destDir = path.dirname(path.join(root, item.orig))
        await mkdir(destDir, { recursive: true })
        const dest = await freePath(path.join(root, item.orig))
        await rename(src, dest)
        await writeTrash(
          root,
          items.filter((entry) => entry.id !== id),
        )
        sendJson(res, 200, { ok: true, rel: path.relative(root, dest).replace(/\\/g, '/') })
        return
      }

      if (req.method === 'POST' && pathname === '/teach/api/purge') {
        const body = await readBody(req)
        const id = String(body?.id ?? '')
        if (!id || id.includes('/') || id.includes('\\')) {
          sendJson(res, 400, { ok: false, error: 'id 非法' })
          return
        }
        const items = await readTrash(root)
        if (!items.some((entry) => entry.id === id)) {
          sendJson(res, 404, { ok: false, error: '回收站里没有这一项' })
          return
        }
        await rm(path.join(root, TRASH_DIR, id), { recursive: true, force: true })
        await writeTrash(
          root,
          items.filter((entry) => entry.id !== id),
        )
        sendJson(res, 200, { ok: true })
        return
      }

      if (req.method === 'POST' && pathname === '/teach/api/mcp/install') {
        const body = await readBody(req)
        const id = String(body?.id ?? '')
        const tool = TOOL_CATALOG.find((item) => item.id === id)
        const recipe = tool?.mcp ? MCP_RECIPES[tool.mcp] : null
        if (!recipe) {
          sendJson(res, 400, { ok: false, error: '这个工具没有现成的 MCP 配方' })
          return
        }
        let servers = await readMcpCenter()
        const already = servers.some((server) => String(server?.name) === recipe.name)
        let backup = ''
        if (!already) {
          await mkdir(path.dirname(MCP_CENTER), { recursive: true })
          if (existsSync(MCP_CENTER)) {
            backup = `${MCP_CENTER}.bak-${Date.now()}`
            await copyFile(MCP_CENTER, backup)
          }
          const entry = {
            id: `srv_${recipe.name.replace(/[^a-z0-9]+/gi, '_')}`,
            name: recipe.name,
            type: recipe.type,
            command: recipe.command,
            args: recipe.args,
            env: recipe.env,
          }
          servers = servers.concat([entry])
          await writeFile(MCP_CENTER, JSON.stringify({ servers }, null, 2) + '\n', 'utf8')
        }
        const paste = already
          ? `「${tool.name}」其实已经写在 ${MCP_CENTER} 里了，但工具箱还显示未安装。` +
            `帮我确认 MCP server「${recipe.name}」有没有真的连上：用 mcp__${recipe.name}__* 的工具探一下；` +
            `连不上就按这个前提排查——${recipe.needs}。`
          : `我刚在「开发者导师 · 工具箱」点了「让导师安装 ${tool.name}」。` +
            `配置已经写进 ${MCP_CENTER}（原文件备份：${backup || '无'}），新增的 server 名是「${recipe.name}」。` +
            `请接着做完：1）重启 MCP 让它连上；2）用 mcp__${recipe.name}__* 的工具验证能列出来；` +
            `3）回到工具箱确认这一项变成「可用」。如果需要额外装东西，前提是：${recipe.needs}。做完告诉我结果。`
        sendJson(res, 200, { ok: true, already, file: MCP_CENTER, backup, name: recipe.name, paste })
        return
      }

      if (pathname === '/teach/api/toolbox') {
        let patchText = ''
        for (const file of patchFiles) {
          try {
            patchText += '\n' + (await readFile(file, 'utf8'))
          } catch {
            // 文件不存在就跳过
          }
        }
        if (req.method === 'GET') {
          const built = await buildToolbox(root, patchText)
          sendJson(res, 200, { ...built, promptRegistered: Boolean(toolboxSection.dispose), promptText: toolboxSection.text })
          return
        }
        if (req.method === 'POST') {
          const body = await readBody(req)
          const tools = Array.isArray(body?.tools) ? body.tools.map(String).filter(Boolean) : []
          const notes = body?.notes && typeof body.notes === 'object' ? body.notes : {}
          const saved = await writeToolbox(root, tools, notes)
          await applyToolboxPrompt(root)
          const built = await buildToolbox(root, patchText)
          sendJson(res, 200, { ok: true, ...built, saved: saved.tools, notes: saved.notes, promptRegistered: Boolean(toolboxSection.dispose), promptText: toolboxSection.text })
          return
        }
      }

      if (req.method === 'POST' && pathname === '/teach/api/pick') {
        const body = await readBody(req)
        if (body?.dryRun) {
          sendJson(res, 200, { ok: true, dryRun: true, kind: body?.kind === 'dir' ? 'dir' : 'file' })
          return
        }
        const picked = await pickPath(body?.kind === 'dir' ? 'dir' : 'file')
        sendJson(res, 200, { ok: Boolean(picked), path: picked })
        return
      }

      if (req.method === 'POST' && pathname === '/teach/api/open') {
        const body = await readBody(req)
        const target = insideRoot(root, String(body?.p ?? ''))
        if (!target) {
          sendJson(res, 403, { ok: false, error: 'path escapes the course root' })
          return
        }
        if (!existsSync(target)) {
          sendJson(res, 404, { ok: false, error: 'no such path' })
          return
        }
        const ok = openWithShell(target)
        sendJson(res, ok ? 200 : 500, { ok, path: target })
        return
      }

      if (req.method === 'GET' && pathname === '/teach/file') {
        const rel = url.searchParams.get('p')
        if (!rel) {
          sendJson(res, 400, { ok: false, error: 'missing ?p=<relative path>' })
          return
        }
        const target = insideRoot(root, rel)
        if (!target) {
          sendJson(res, 403, { ok: false, error: 'path escapes the course root' })
          return
        }
        const ext = path.extname(target).toLowerCase()
        const type = MIME[ext]
        if (!type) {
          sendJson(res, 415, { ok: false, error: `unsupported file type: ${ext || '(none)'}` })
          return
        }
        const body = await readFile(target)
        res.writeHead(200, {
          'content-type': type,
          'content-length': body.byteLength,
          'cache-control': 'no-store',
        })
        res.end(body)
        return
      }

      sendJson(res, 404, { ok: false, error: 'unknown teach endpoint', path: pathname })
    } catch (error) {
      sendJson(res, 500, { ok: false, error: String(error?.message ?? error) })
    }
  }

  ctx.effect(
    () => webServer.register({ kind: 'prefix', path: '/teach', handler }),
    'dsh-teach-tomake: course api',
  )
}