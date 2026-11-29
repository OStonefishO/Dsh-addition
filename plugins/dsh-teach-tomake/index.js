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
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { existsSync, statSync } from 'node:fs'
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
async function readLesson(root, dir, seq, title) {
  const abs = path.join(root, dir)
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
  const entries = await listDir(root)
  const lessons = []
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const match = /^(\d{3})-(.+)$/.exec(entry.name)
    if (!match) continue
    lessons.push(await readLesson(root, entry.name, Number(match[1]), match[2]))
  }
  lessons.sort((a, b) => a.seq - b.seq)

  let index = ''
  try {
    index = await readFile(path.join(root, 'README.md'), 'utf8')
  } catch {
    index = ''
  }
  return { root, generatedAt: new Date().toISOString(), lessons, index }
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

function probeTool(tool, patchText) {
  if (tool.always) return true
  if (tool.path) return existsSync(tool.path)
  if (tool.mcp) {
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
  return {
    root,
    enabled,
    notes: state?.notes ?? {},
    catalog: TOOL_CATALOG.map((tool) => ({
      id: tool.id,
      name: tool.name,
      what: tool.what,
      kind: tool.kind,
      available: probeTool(tool, patchText),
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

  const mode = { on: false, dispose: null }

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
      mode.dispose = prompt.section({ name: 'dev-mentor-mode', order: 900, text: MENTOR_PROMPT })
    } catch (error) {
      console.warn('[dsh-teach-tomake] cannot register mentor prompt', error)
    }
  }

  readConfigFile().then(async (saved) => {
    mode.on = saved?.mode === true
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

      if (pathname === '/teach/api/mode') {
        if (req.method === 'GET') {
          sendJson(res, 200, { on: mode.on, root, registered: Boolean(mode.dispose) })
          return
        }
        if (req.method === 'POST') {
          const body = await readBody(req)
          mode.on = body?.on === true
          applyMode()
          await writeConfigFile({ mode: mode.on })
          sendJson(res, 200, { ok: true, on: mode.on, registered: Boolean(mode.dispose) })
          return
        }
      }

      if (pathname === '/teach/api/config') {
        if (req.method === 'GET') {
          sendJson(res, 200, { root, defaultRoot, exists: existsSync(root), configFile })
          return
        }
        if (req.method === 'POST') {
          const body = await readBody(req)
          const next = String(body?.root ?? '').trim()
          if (!next || !path.isAbsolute(next)) {
            sendJson(res, 400, { ok: false, error: '需要一个绝对路径，例如 D:\\导师模式' })
            return
          }
          try {
            await mkdir(next, { recursive: true })
            await writeFile(configFile, JSON.stringify({ root: next, updatedAt: new Date().toISOString() }, null, 2) + '\n', 'utf8')
          } catch (error) {
            sendJson(res, 500, { ok: false, error: String(error?.message ?? error) })
            return
          }
          sendJson(res, 200, { ok: true, root: path.resolve(next), defaultRoot, exists: true, configFile })
          return
        }
      }

      if (req.method === 'GET' && (pathname === '/teach/api/lessons' || pathname === '/teach/api/catalog')) {
        sendJson(res, 200, await buildCatalog(root))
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
