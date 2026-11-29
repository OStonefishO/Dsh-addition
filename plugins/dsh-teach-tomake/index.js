/**
 * dsh-teach-tomake · Host half（Node 半边）
 *
 * 只做一件事：把 `D:\导师模式` 这一层课程目录，变成一个只读 JSON API：
 *
 *   GET /teach/api/lessons        → 课程目录（每门课的 md / 图片 / 子目录）
 *   GET /teach/file?p=<相对路径>  → 课程文件夹里的原始文件（png / md / json …）
 *
 * 浏览器半边（client.js）拿这两个接口画侧栏页面。没有写操作，也不碰 profile 配置。
 */
import { readdir, readFile, stat } from 'node:fs/promises'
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
export const inject = ['webServer']

export function apply(ctx, config = {}) {
  const root = typeof config?.root === 'string' && config.root.trim() ? path.resolve(config.root.trim()) : DEFAULT_ROOT
  const webServer = ctx.webServer
  if (!webServer || typeof webServer.register !== 'function') return

  async function handler(req, res) {
    try {
      const url = new URL(req.url ?? '/', 'http://localhost')
      const pathname = url.pathname.replace(/\/+$/, '')

      if (req.method === 'GET' && (pathname === '/teach/api/lessons' || pathname === '/teach/api/catalog')) {
        sendJson(res, 200, await buildCatalog(root))
        return
      }

      if (req.method === 'GET' && pathname === '/teach/file') {
        const rel = url.searchParams.get('p')
        if (!rel) {
          sendJson(res, 400, { ok: false, error: 'missing ?p=<relative path>' })
          return
        }
        const target = path.resolve(root, rel)
        if (target !== root && !target.startsWith(root + path.sep)) {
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
