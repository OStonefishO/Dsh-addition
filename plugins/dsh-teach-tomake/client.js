/**
 * dsh-teach-tomake · Client half（浏览器半边）
 *
 * 做两件事：
 *   1. 侧栏加一个常驻入口「开发者导师模式」（图标是一顶学士帽）
 *   2. 主区域是一页课程复盘：左边课程列表，右边看教程 Markdown、成品标注图、工程文件
 *
 * 数据来自 node 半边的只读接口：
 *   GET /teach/api/lessons   ← D:\导师模式 的目录快照
 *   GET /teach/file?p=...    ← 课程文件夹里的 png / md / json
 */
window.__ModuleLoader__.load({
  id: 'dsh-teach-tomake',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const PANEL = 'dev-mentor'
    const API_LESSONS = '/teach/api/lessons'
    const fileUrl = (p) => '/teach/file?p=' + encodeURIComponent(p)

    /* ------------------------------------------------------------------ 文案 */
    const STR = {
      zh: {
        panel: '开发者导师',
        title: '开发者导师',
        sub: '每次生成的内容都归档在这里，随时翻回去复习',
        root: '课程仓库',
        refresh: '刷新',
        loading: '正在读课程目录…',
        emptyTitle: '还没有课程',
        emptyBody: '跑一次导师模式就有了。开一门新课时，先建编号文件夹：',
        emptyCmd: '& "C:\\Users\\MECHREVO\\.dsh\\skills\\dev-mentor\\tools\\mklesson.ps1" -Name "Godot-二段跳"',
        emptyHint: '产出会落在 D:\\导师模式\\0XX-主题\\，这个页面下一次刷新就能看到。',
        error: '读不到课程目录',
        errorHint: '检查根目录是否存在，或 node 半边是否已加载（/teach/api/lessons）。',
        tabDoc: '教程',
        tabImages: '成品图',
        tabFiles: '工程',
        noDoc: '这门课还没有教程 md',
        noImages: '这门课还没有成品图（跑一遍截图就有了）',
        noFiles: '没有可列的文件',
        folders: '目录',
        docs: '文档',
        extras: '标注源文件',
        lessons: '门课',
        images: '张图',
        openRaw: '原图',
        rule1: '定位图',
        rule2: '代码卡',
        rule3: '操作步骤',
        rule4: '跑通截图',
        mode: '四件套',
        tools: '工具',
        toolsTitle: '用到的工具',
        toolsEmpty: '这门课还没写 tools.json',
        toolsHint: '在课程根目录放一个 tools.json：[{"name":"annotate.py","what":"红圈标注"}]',
        zoomIn: '放大',
        zoomOut: '缩小',
        fit: '适应',
        actual: '1:1',
        close: '关闭',
        raw: '原图',
        viewerHint: '滚轮缩放 · 拖动平移 · 双击 2× · +/- 缩放 · ←→ 切换 · Esc 关闭',
        rawHint: '用系统看图工具打开（可以随便缩放）',
        loadingImage: '加载中…',
        composer: '导师',
        composerOn: '导师模式已开启 · 点击关闭',
        composerOff: '导师模式已关闭 · 点击开启',
        modeLabel: '模式',
        modeHint: '开发者导师模式开关：开 = 本会话按四件套回答；关 = 普通回答',
        toolbox: '工具箱',
        settings: '设置',
        settingsTitle: '课程仓库位置',
        archivePath: '归档文件夹',
        pathHint: '导师生成的每一课都放在这里（out/ 成品、shots/ 原图、tools.json）。必须写绝对路径，改完列表会立刻换成新位置。',
        pathSaved: '已保存，列表已刷新',
        openFolder: '打开文件夹',
        toolboxTitle: '导师工具箱',
        toolboxHint: '勾选后导师会优先使用这些工具；取消勾选即移除。',
        toolboxAdd: '添加自定义工具',
        toolboxAddPlaceholder: '工具名或文件路径，例如 ffmpeg 或 D:\\tools\\ffmpeg.exe',
        pickFile: '选择文件…',
        pickDir: '选择文件夹…',
        picking: '等待选择…',
        noteEdit: '写描述（用途 / 怎么调用）',
        notePlaceholder: '例如：ffmpeg —— 命令行抽帧：ffmpeg -i in.mp4 -vf fps=1 out/%03d.png；裁剪：-ss 10 -t 5',
        noteEmpty: '还没写描述，点铅笔按钮补上，导师会照它调用',
        newFolder: '新建文件夹',
        readingOrderHint: '序号为推荐观看顺序',
        folderShort: '文件夹',
        lessonShort: '课程',
        newLesson: '新建课程',
        newLessonHint: '建一门空课程（自动编号，之后可改名）',
        lessonDraftPh: '课程名，例如 帧动画基础',
        rename: '重命名',
        renamePh: '新名字',
        askMentor: '让导师来做这门课',
        removeItem: '移除',
        editCourse: '手动修改课程',
        editCourseOn: '退出手动修改',
        addDoc: '＋ 新建教程',
        importFile: '＋ 导入文件（md / txt）',
        importFolder: '↗ 导入目录',
        addImage: '＋ 添加成品图',
        addFolder: '＋ 添加工程目录',
        addFileHint: '只能选文件；目录请用下面那个按钮',
        editDoc: '编辑内容',
        removeConfirm: '要移除这个吗？',
        removeHasContent: '里面有 N 项内容，移除后可以恢复。',
        undo: '恢复',
        removed: '已移除',
        newSubfolder: '在这里建子文件夹',
        moveTo: '移动到…',
        deleteItem: '删除（进回收站）',
        trash: '回收站',
        trashFiles: '已移除的文件',
        restore: '恢复',
        purge: '永久删除',
        purgeConfirm: '确定永久删除？',
        purgeWarn: '这一步不可恢复，文件会从磁盘上真正删掉。只想暂时收起来的话，请点「取消」。',
        backToCourses: '返回课程',
        items: '项',
        trashEmpty: '回收站是空的',
        noCourse: '还没有课程',
        searchPlaceholder: '搜索课程 / 文件 / 内容',
        searchEmpty: '没有匹配的内容',
        scopeLabel: '筛选',
        scopeGlobal: '全局',
        scopeSession: '仅本会话',
        scopeSessionShort: '本对话',
        scopeToggleHint: '切换作用范围：全局 = 所有会话都带导师模式；仅本会话 = 只在这个对话里生效',
        scopeHint: '搜索范围：课程（全库）/ 文件 / 内容，点开可切换',
        searchPlaceholderOne: '只在当前课程里搜索',
        scopeTitle: '课程',
        scopeFile: '文件',
        scopeDoc: '内容',
        folderTitle: '新建文件夹',
        folderPlaceholder: '文件夹名，例如 引擎教程',
        create: '创建',
        moveTitle: '移动课程',
        moveRoot: '根目录',
        highlightLabel: '搜索高亮颜色（命中词的底色）',
        foldersLabel: '目录：',
        resetColor: '默认色',
        deleteTitle: '删除到回收站',
        deleteBody: '会移进回收站，之后可以在「回收站」里恢复或永久删除。',
        add: '添加',
        save: '保存',
        saved: '已保存',
        available: '可用',
        missing: '未安装',
        installHint: '需要先装：',
        askInstall: '让导师安装',
        mcpWrote: '已写入配置',
        mcpAlready: '本来就已经配置过',
        mcpFileNow: '已把 MCP server 写进：',
        mcpFileHad: '配置里已经有它：',
        mcpPasteHint: '下面这段直接粘到输入框发给我，我接着把它装完：',
        mcpCopy: '复制',
        mcpCopied: '已复制到剪贴板',
        close: '关闭',
        cancel: '取消',
        projectHint: '点文件夹 = 资源管理器打开；点 md / 图片 = 面板内预览；↗ = 系统默认程序打开',
        preview: '预览',
        open: '打开',
        emptyPreview: '没有可预览的内容',
      },
      en: {
        panel: 'Developer mentor',
        title: 'Developer mentor',
        sub: 'Everything each session produced, filed for review',
        root: 'Course repo',
        refresh: 'Refresh',
        loading: 'Reading the course folder…',
        emptyTitle: 'No lessons yet',
        emptyBody: 'Run the mentor mode once. Start a new lesson by creating a numbered folder:',
        emptyCmd: '& "C:\\Users\\MECHREVO\\.dsh\\skills\\dev-mentor\\tools\\mklesson.ps1" -Name "Godot-double-jump"',
        emptyHint: 'Outputs land in D:\\导师模式\\0XX-topic\\ and show up here on the next refresh.',
        error: 'Cannot read the course folder',
        errorHint: 'Check that the root exists and the host half is loaded (/teach/api/lessons).',
        tabDoc: 'Guide',
        tabImages: 'Shots',
        tabFiles: 'Project',
        noDoc: 'No markdown guide in this lesson yet',
        noImages: 'No rendered shots in this lesson yet',
        noFiles: 'Nothing to list',
        folders: 'Folders',
        docs: 'Docs',
        extras: 'Annotation sources',
        lessons: 'lessons',
        images: 'images',
        openRaw: 'Open',
        rule1: 'Locator',
        rule2: 'Code card',
        rule3: 'Steps',
        rule4: 'Run proof',
        mode: 'Bundle',
        tools: 'Tools',
        toolsTitle: 'Tools used',
        toolsEmpty: 'No tools.json in this lesson yet',
        toolsHint: 'Drop a tools.json in the lesson folder: [{"name":"annotate.py","what":"callout overlays"}]',
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out',
        fit: 'Fit',
        actual: '1:1',
        close: 'Close',
        raw: 'Open raw',
        viewerHint: 'Wheel zoom · drag pan · double-click 2× · +/- zoom · arrows switch · Esc close',
        rawHint: 'Open in the system image viewer (free zoom/pan)',
        loadingImage: 'Loading…',
        composer: 'Mentor',
        composerOn: 'Mentor mode is on · click to turn off',
        composerOff: 'Mentor mode is off · click to turn on',
        modeLabel: 'Mode',
        modeHint: 'Developer mentor mode: on = answer with the four deliverables; off = normal answers',
        toolbox: 'Toolbox',
        settings: 'Settings',
        settingsTitle: 'Course folder',
        archivePath: 'Archive folder',
        pathHint: 'Every lesson the mentor produces lives here (out/ deliverables, shots/ raw captures, tools.json). Use an absolute path; the list reloads from the new place.',
        pathSaved: 'Saved — list reloaded',
        openFolder: 'Open folder',
        toolboxTitle: 'Mentor toolbox',
        toolboxHint: 'Checked tools are used first; uncheck to remove.',
        toolboxAdd: 'Add a custom tool',
        toolboxAddPlaceholder: 'Tool name or a path, e.g. ffmpeg or D:\\tools\\ffmpeg.exe',
        pickFile: 'Pick a file…',
        pickDir: 'Pick a folder…',
        picking: 'Waiting for the picker…',
        noteEdit: 'Describe it (purpose / how to call)',
        notePlaceholder: 'e.g. ffmpeg — extract frames: ffmpeg -i in.mp4 -vf fps=1 out/%03d.png; trim: -ss 10 -t 5',
        noteEmpty: 'No description yet — click the pencil; the mentor follows it when calling',
        newFolder: 'New folder',
        readingOrderHint: 'Numbers = suggested reading order',
        folderShort: 'Folder',
        lessonShort: 'Course',
        newLesson: 'New course',
        newLessonHint: 'Create an empty course (auto-numbered, renameable)',
        lessonDraftPh: 'Course name, e.g. frame animation',
        rename: 'Rename',
        renamePh: 'New name',
        askMentor: 'Ask the mentor to fill this course',
        removeItem: 'Remove',
        editCourse: 'Edit course',
        editCourseOn: 'Exit editing',
        addDoc: '＋ New doc',
        importFile: '＋ Import file (md / txt)',
        importFolder: '↗ Import folder',
        addImage: '＋ Add image',
        addFolder: '＋ Add folder',
        addFileHint: 'files only; use the folder button below',
        editDoc: 'Edit',
        removeConfirm: 'Remove this?',
        removeHasContent: 'It holds N items; you can restore it afterwards.',
        undo: 'Restore',
        removed: 'Removed',
        newSubfolder: 'New subfolder here',
        moveTo: 'Move to…',
        deleteItem: 'Delete (to trash)',
        trash: 'Trash',
        trashFiles: 'Removed files',
        restore: 'Restore',
        purge: 'Delete forever',
        purgeConfirm: 'Delete permanently?',
        purgeWarn: 'This cannot be undone — the file is removed from disk. Choose Cancel to keep it in the bin.',
        backToCourses: 'Back',
        items: 'items',
        trashEmpty: 'Trash is empty',
        noCourse: 'No courses yet',
        searchPlaceholder: 'Search courses / files / text',
        searchEmpty: 'No matches',
        scopeLabel: 'Filter',
        scopeGlobal: 'All chats',
        scopeSession: 'This chat',
        scopeSessionShort: 'chat',
        scopeToggleHint: 'Scope: all chat sessions, or only this conversation',
        scopeHint: 'Search scope: courses / files / content',
        searchPlaceholderOne: 'Search this course only',
        scopeTitle: 'Courses',
        scopeFile: 'Files',
        scopeDoc: 'Content',
        folderTitle: 'New folder',
        folderPlaceholder: 'Folder name, e.g. engine-notes',
        create: 'Create',
        moveTitle: 'Move course',
        moveRoot: 'Root',
        highlightLabel: 'Highlight colour for search hits',
        foldersLabel: 'Folders: ',
        resetColor: 'Default',
        deleteTitle: 'Move to trash',
        deleteBody: 'It goes to the trash — you can restore it or delete it forever from there.',
        add: 'Add',
        save: 'Save',
        saved: 'Saved',
        available: 'ready',
        missing: 'missing',
        installHint: 'Needs install: ',
        askInstall: 'Ask the mentor to install',
        mcpWrote: 'Config written',
        mcpAlready: 'Already configured',
        mcpFileNow: 'MCP server written to: ',
        mcpFileHad: 'Already present in: ',
        mcpPasteHint: 'Paste this into the composer and send it to me:',
        mcpCopy: 'Copy',
        mcpCopied: 'Copied to clipboard',
        close: 'Close',
        cancel: 'Cancel',
        projectHint: 'Folder = open in Explorer · md / image = preview here · ↗ = open with the default app',
        preview: 'Preview',
        open: 'Open',
        emptyPreview: 'Nothing to preview',
      },
    }

    const langState = { value: 'zh', listeners: new Set() }
    function setLang(next) {
      if (!next || langState.value === next) return
      langState.value = next
      langState.listeners.forEach((fn) => fn(next))
    }
    function useLang() {
      const [value, setValue] = React.useState(langState.value)
      React.useEffect(() => {
        const fn = (next) => setValue(next)
        langState.listeners.add(fn)
        return () => {
          langState.listeners.delete(fn)
        }
      }, [])
      return value
    }

    /* ------------------------------------------------------- 导师模式开关 */
    // 一个极小的全局 store：面板里的开关和输入框上的胶囊共用同一份状态
    const modeState = { on: false, scope: 'global', sessions: [], loaded: false, listeners: new Set() }
    const emitMode = () => modeState.listeners.forEach((fn) => fn({ on: modeState.on, scope: modeState.scope, sessions: modeState.sessions.slice() }))

    async function refreshMode() {
      try {
        const res = await fetch('/teach/api/mode', { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        modeState.on = data.on === true
        modeState.scope = data.scope === 'session' ? 'session' : 'global'
        modeState.sessions = Array.isArray(data.sessions) ? data.sessions.map(String) : []
        modeState.loaded = true
        emitMode()
      } catch (err) {
        console.warn('[dsh-teach-tomake] mode unavailable', err)
      }
    }

    /** 尽量拿到当前会话 id；拿不到就交给 Host 在下次提问时自动绑定 */
    function currentSessionId(props) {
      const direct = props?.sessionId || props?.session?.id || props?.context?.session?.id
      if (direct) return String(direct)
      try {
        const boot = window.__DSH_BOOT__ || {}
        const fromBoot = boot.sessionId || boot.session?.id
        if (fromBoot) return String(fromBoot)
      } catch {
        // 忽略
      }
      return ''
    }

    async function setMode(next, options) {
      const scope = options?.scope === 'session' ? 'session' : options?.scope === 'global' ? 'global' : modeState.scope
      modeState.on = next
      modeState.scope = scope
      emitMode()
      try {
        const res = await fetch('/teach/api/mode', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            on: next,
            scope,
            sessionId: options?.sessionId || '',
            scopeOnly: options?.scopeOnly === true,
          }),
        })
        if (res.ok) {
          const data = await res.json()
          modeState.on = data.on === true
          modeState.scope = data.scope === 'session' ? 'session' : 'global'
          modeState.sessions = Array.isArray(data.sessions) ? data.sessions.map(String) : []
          emitMode()
        }
      } catch (err) {
        console.warn('[dsh-teach-tomake] mode toggle failed', err)
      }
    }

    function useMode() {
      const [value, setValue] = React.useState({ on: modeState.on, scope: modeState.scope, sessions: modeState.sessions.slice() })
      React.useEffect(() => {
        const fn = (next) => setValue(next)
        modeState.listeners.add(fn)
        if (!modeState.loaded) void refreshMode()
        return () => {
          modeState.listeners.delete(fn)
        }
      }, [])
      return value
    }

    /* ------------------------------------------------------------------ 样式 */
    const C = {
      bg: 'var(--dsw-alias-bg-base)',
      layer1: 'var(--dsw-alias-bg-layer-1)',
      layer2: 'var(--dsw-alias-bg-layer-2)',
      line: 'var(--dsw-alias-border-l1)',
      line2: 'var(--dsw-alias-border-l2)',
      brand: 'var(--dsw-alias-brand-primary)',
      text: 'var(--dsw-alias-label-primary)',
      dim: 'var(--dsw-alias-label-secondary)',
      err: 'var(--dsw-alias-state-error-primary)',
      ok: 'var(--dsw-alias-state-success-primary)',
    }

    const S = {
      root: {
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
        position: 'relative',
        background: C.bg,
        color: C.text,
        fontFamily: 'inherit',
      },
      header: {
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '14px 20px',
        borderBottom: '1px solid ' + C.line,
        flex: '0 0 auto',
      },
      title: { fontSize: 16, fontWeight: 600, letterSpacing: 0.2 },
      chip: {
        fontSize: 10.5,
        lineHeight: '17px',
        padding: '0 7px',
        borderRadius: 8,
        border: '1px solid ' + C.line2,
        color: C.dim,
        whiteSpace: 'nowrap',
      },
      spacer: { flex: 1 },
      btn: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 26,
        padding: '0 11px',
        fontSize: 12,
        lineHeight: '1',
        whiteSpace: 'nowrap',
        borderRadius: 9,
        border: '1px solid ' + C.line2,
        background: C.layer1,
        color: C.text,
        cursor: 'pointer',
        font: 'inherit',
        boxSizing: 'border-box',
      },
      btnSm: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 20,
        padding: '0 7px',
        fontSize: 11,
        lineHeight: '1',
        whiteSpace: 'nowrap',
        borderRadius: 6,
        border: '1px solid ' + C.line2,
        background: C.layer1,
        color: C.text,
        cursor: 'pointer',
        font: 'inherit',
        boxSizing: 'border-box',
      },
      iconBtn: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 26,
        height: 26,
        padding: 0,
        fontSize: 13,
        lineHeight: '1',
        borderRadius: 9,
        border: '1px solid ' + C.line2,
        background: C.layer1,
        color: C.dim,
        cursor: 'pointer',
        font: 'inherit',
        boxSizing: 'border-box',
      },
      body: { flex: 1, minHeight: 0, display: 'flex' },
      aside: {
        width: 268,
        flex: '0 0 268px',
        borderRight: '1px solid ' + C.line,
        overflowY: 'auto',
        padding: '10px 10px 24px',
        background: C.layer1,
      },
      asideHead: {
        fontSize: 11.5,
        color: C.dim,
        padding: '6px 8px 10px',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
      },
      row: (active) => ({
        display: 'block',
        width: '100%',
        textAlign: 'left',
        border: '1px solid ' + (active ? C.brand : 'transparent'),
        background: active ? C.layer2 : 'transparent',
        borderRadius: 10,
        padding: '9px 10px',
        marginBottom: 4,
        cursor: 'pointer',
        color: C.text,
        font: 'inherit',
      }),
      rowSeq: { fontSize: 11, color: C.dim, fontVariantNumeric: 'tabular-nums' },
      chipToggle: (on) => ({
        height: 18,
        padding: '0 7px',
        fontSize: 11,
        lineHeight: '18px',
        borderRadius: 999,
        border: '1px solid transparent',
        background: on ? 'rgba(58,160,255,0.16)' : 'transparent',
        color: on ? C.brand : C.dim,
        cursor: 'pointer',
        font: 'inherit',
      }),
      treeRow: (active) => ({
        display: 'flex',
        alignItems: 'center',
        gap: 3,
        padding: '4px 6px',
        borderRadius: 8,
        background: active ? C.layer1 : 'transparent',
        border: '1px solid transparent',
        boxShadow: active ? 'inset 2px 0 0 ' + C.brand : 'none',
        color: C.text,
        font: 'inherit',
      }),
      treeCaret: {
        flex: '0 0 18px',
        width: 18,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: C.dim,
        fontSize: 10,
        color: C.dim,
        cursor: 'pointer',
        userSelect: 'none',
      },
      treeIcon: { flex: '0 0 16px', width: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.dim },
      treeName: {
        flex: 1,
        minWidth: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        fontSize: 12.5,
        cursor: 'pointer',
      },
      treeMeta: { marginLeft: 6, fontSize: 10.5, color: C.dim, fontVariantNumeric: 'tabular-nums' },
      treeBtn: {
        flex: '0 0 auto',
        width: 20,
        height: 20,
        padding: 0,
        fontSize: 11,
        lineHeight: '1',
        borderRadius: 6,
        border: '1px solid transparent',
        background: 'transparent',
        color: C.dim,
        cursor: 'pointer',
        font: 'inherit',
      },
      searchIcon: { position: 'absolute', left: 9, top: 7, fontSize: 11, opacity: 0.6, pointerEvents: 'none' },
      searchInput: {
        width: '100%',
        height: 26,
        padding: '0 24px 0 26px',
        fontSize: 12,
        borderRadius: 9,
        border: '1px solid ' + C.line2,
        background: C.layer1,
        color: C.text,
        outline: 'none',
        font: 'inherit',
        boxSizing: 'border-box',
      },
      searchClear: {
        position: 'absolute',
        right: 5,
        top: 6,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 18,
        height: 18,
        padding: 0,
        fontSize: 12,
        lineHeight: '1',
        borderRadius: 5,
        border: 0,
        background: 'transparent',
        color: C.dim,
        cursor: 'pointer',
        font: 'inherit',
      },
      searchPop: {
        position: 'absolute',
        top: 34,
        right: 0,
        width: 360,
        maxHeight: 240,
        overflowY: 'auto',
        overscrollBehavior: 'contain',
        background: C.layer1,
        border: '1px solid ' + C.line2,
        borderRadius: 10,
        boxShadow: '0 18px 44px rgba(0,0,0,0.45)',
        zIndex: 40,
        padding: 6,
      },
      searchRow: {
        display: 'block',
        width: '100%',
        textAlign: 'left',
        padding: '7px 9px',
        borderRadius: 7,
        border: 0,
        background: 'transparent',
        cursor: 'pointer',
        font: 'inherit',
      },
      rowTitle: { fontSize: 13, lineHeight: '19px', marginTop: 2, wordBreak: 'break-word' },
      rowMeta: { fontSize: 11, color: C.dim, marginTop: 4, display: 'flex', gap: 8 },
      main: { flex: 1, minWidth: 0, overflowY: 'auto', padding: '20px 34px 80px' },
      lessonHead: { display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' },
      lessonSeq: {
        fontSize: 12,
        fontWeight: 700,
        color: C.bg,
        background: C.brand,
        borderRadius: 6,
        padding: '1px 7px',
        fontVariantNumeric: 'tabular-nums',
      },
      lessonTitle: { fontSize: 20, fontWeight: 650, margin: 0 },
      meta: { fontSize: 12, color: C.dim, marginTop: 6, display: 'flex', gap: 14, flexWrap: 'wrap' },
      tabs: { display: 'flex', gap: 6, margin: '18px 0 14px', borderBottom: '1px solid ' + C.line, paddingBottom: 10, alignItems: 'center' },
      tab: (active) => ({
        fontSize: 12.5,
        padding: '5px 11px',
        borderRadius: 8,
        cursor: 'pointer',
        border: '1px solid ' + (active ? C.brand : 'transparent'),
        background: active ? C.layer2 : 'transparent',
        color: active ? C.text : C.dim,
        font: 'inherit',
      }),
      md: { fontSize: 13.5, lineHeight: '1.8', maxWidth: 1040 },
      mdH: {
        fontWeight: 650,
        margin: '30px 0 12px',
        lineHeight: '1.3',
        borderLeft: '2px solid rgba(58,160,255,0.5)',
        paddingLeft: 12,
      },
      mdP: { margin: '12px 0' },
      cardBox: {
        margin: '16px 0',
        border: '1px solid ' + C.line2,
        borderRadius: 10,
        overflow: 'hidden',
        background: 'rgba(255,255,255,0.015)',
      },
      cardHead: {
        display: 'flex',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: 6,
        rowGap: 2,
        padding: '7px 12px',
        borderBottom: '1px solid ' + C.line2,
        background: 'rgba(58,160,255,0.08)',
      },
      cardTag: {
        flex: '0 0 auto',
        padding: '0 7px',
        height: 18,
        lineHeight: '18px',
        borderRadius: 999,
        background: 'rgba(58,160,255,0.18)',
        color: C.brand,
        fontSize: 10.5,
      },
      cardWhat: {
        flex: '1 1 320px',
        minWidth: 0,
        fontSize: 12,
        fontWeight: 600,
        lineHeight: '18px',
        color: C.text,
        // 一行放不下就折行，最多两行（再多也不挤爆表头）
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      },
      cardLead: { color: C.dim, fontWeight: 400, marginRight: 2 },
      cardRun: {
        flex: '1 1 300px',
        minWidth: 0,
        fontSize: 11.5,
        lineHeight: '18px',
        color: C.text,
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        paddingLeft: 10,
        borderLeft: '1px solid ' + C.line2,
      },      cardMeta: { flex: '0 0 auto', fontSize: 10.5, color: C.dim, whiteSpace: 'nowrap' },      mdFig: {
        display: 'inline-block',
        padding: '0 7px',
        height: 20,
        lineHeight: '20px',
        borderRadius: 6,
        border: '1px solid ' + C.line2,
        background: 'rgba(58,160,255,0.10)',
        color: C.brand,
        fontSize: 11.5,
        cursor: 'pointer',
        margin: '0 2px',
      },      mdEmbed: { display: 'block', margin: '8px 0' },
      mdWiki: {
        color: C.brand,
        borderBottom: '1px dashed ' + C.brand,
        padding: '0 1px',
        cursor: 'help',
      },
      mdMark: { background: 'rgba(255,213,74,0.28)', color: 'inherit', padding: '0 2px', borderRadius: 3 },
      mdTag: {
        display: 'inline-block',
        padding: '0 6px',
        height: 17,
        lineHeight: '17px',
        borderRadius: 999,
        background: 'rgba(58,160,255,0.14)',
        color: C.brand,
        fontSize: 11,
      },
      mdCallout: {
        margin: '12px 0',
        padding: '10px 12px',
        borderRadius: 10,
        border: '1px solid ' + C.line2,
        borderLeft: '3px solid ' + C.brand,
        background: 'rgba(58,160,255,0.06)',
      },
      mdCalloutHead: { display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, fontWeight: 600 },      mdImg: {
        display: 'block',
        maxWidth: '100%',
        borderRadius: 10,
        border: '1px solid ' + C.line2,
        margin: '12px 0',
        background: C.layer1,
      },
      mdCode: {
        fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
        fontSize: 12.5,
        padding: '1px 5px',
        borderRadius: 5,
        background: C.layer2,
        border: '1px solid ' + C.line,
      },
      mdPre: {
        fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
        fontSize: 12.5,
        lineHeight: '1.6',
        padding: '12px 14px',
        borderRadius: 10,
        background: C.layer1,
        border: '1px solid ' + C.line,
        overflowX: 'auto',
        whiteSpace: 'pre',
      },
      mdLink: { color: C.brand, textDecoration: 'none' },
      mdList: { margin: '8px 0 8px 4px', paddingLeft: 20 },
      mdLi: { margin: '4px 0' },
      quote: {
        margin: '12px 0',
        padding: '8px 14px',
        borderLeft: '3px solid ' + C.brand,
        background: C.layer1,
        borderRadius: '0 8px 8px 0',
        color: C.dim,
      },
      hr: { border: 0, borderTop: '1px solid ' + C.line, margin: '20px 0' },
      tableWrap: {
        overflowX: 'auto',
        margin: '14px 0',
        border: '1px solid ' + C.line,
        borderRadius: 10,
      },
      table: { borderCollapse: 'collapse', fontSize: 12.8, minWidth: 420, width: '100%' },
      th: {
        textAlign: 'left',
        padding: '9px 12px',
        borderBottom: '1px solid ' + C.line2,
        background: C.layer1,
        color: C.dim,
        fontSize: 11.5,
        letterSpacing: 0.3,
        fontWeight: 600,
        whiteSpace: 'nowrap',
      },
      td: { padding: '9px 12px', borderBottom: '1px solid ' + C.line, verticalAlign: 'top' },
      gallery: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: 14,
      },
      card: {
        border: '1px solid ' + C.line2,
        borderRadius: 12,
        background: C.layer1,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      },
      cardImg: { width: '100%', display: 'block', background: '#0b0d12' },
      cardFoot: {
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '7px 10px',
        fontSize: 11.5,
        color: C.dim,
        borderTop: '1px solid ' + C.line,
      },
      fileRow: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '7px 10px',
        borderRadius: 8,
        border: '1px solid ' + C.line,
        background: C.layer1,
        marginBottom: 6,
        fontSize: 12.5,
      },
      mono: { fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace', fontSize: 12 },
      notice: {
        padding: '14px 16px',
        borderRadius: 12,
        border: '1px solid ' + C.line2,
        background: C.layer1,
        fontSize: 13,
        lineHeight: '1.7',
        maxWidth: 760,
      },
      errBox: {
        padding: '12px 14px',
        borderRadius: 10,
        border: '1px solid ' + C.err,
        color: C.err,
        fontSize: 12.5,
        marginBottom: 12,
      },
      overlay: {
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgba(3,5,9,0.88)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '56px 26px 20px',
      },
      viewerBar: {
        position: 'absolute',
        top: 50,
        right: 18,
        zIndex: 2,
        display: 'flex',
        gap: 6,
        alignItems: 'center',
        background: 'rgba(18,22,30,0.94)',
        border: '1px solid ' + C.line2,
        borderRadius: 10,
        padding: 6,
      },
      viewerBtn: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 26,
        minWidth: 26,
        padding: '0 8px',
        fontSize: 12,
        lineHeight: '1',
        whiteSpace: 'nowrap',
        borderRadius: 7,
        border: '1px solid transparent',
        background: 'transparent',
        color: C.text,
        cursor: 'pointer',
        font: 'inherit',
        textDecoration: 'none',
        boxSizing: 'border-box',
      },
      stage: {
        flex: 1,
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        cursor: 'grab',
        touchAction: 'none',
      },
      stageImg: {
        maxWidth: '100%',
        maxHeight: '100%',
        transformOrigin: 'center center',
        borderRadius: 8,
        background: '#0b0d12',
        boxShadow: '0 20px 70px rgba(0,0,0,0.6)',
        userSelect: 'none',
        WebkitUserDrag: 'none',
        willChange: 'transform',
      },
      viewerCap: {
        position: 'relative',
        zIndex: 2,
        marginTop: 12,
        display: 'flex',
        gap: 10,
        alignItems: 'center',
        justifyContent: 'center',
        flexWrap: 'wrap',
        maxWidth: '92%',
        fontSize: 12,
        color: C.dim,
      },
      toolsCard: {
        position: 'absolute',
        top: 58,
        right: 18,
        width: 368,
        maxHeight: '72%',
        overflowY: 'auto',
        padding: '12px 14px 14px',
        background: C.layer1,
        border: '1px solid ' + C.line2,
        borderRadius: 12,
        boxShadow: '0 18px 48px rgba(0,0,0,0.45)',
        zIndex: 70,
      },
      toolsHead: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 },
      toolsTitle: { flex: 1, fontSize: 13, fontWeight: 650 },
      toolRow: { padding: '8px 0', borderTop: '1px solid ' + C.line },
      toolName: {
        fontSize: 12.5,
        fontWeight: 600,
        fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
        wordBreak: 'break-word',
      },
      toolWhat: { marginTop: 3, fontSize: 11.5, lineHeight: '1.55', color: C.dim },
      toolItem: { display: 'flex', alignItems: 'flex-start', gap: 10, padding: '9px 2px', borderTop: '1px solid ' + C.line },
      toolSwitch: (on) => ({
        flex: '0 0 auto',
        width: 34,
        height: 20,
        marginTop: 1,
        borderRadius: 999,
        border: '1px solid ' + (on ? C.brand : C.line2),
        background: on ? C.brand : 'transparent',
        cursor: 'pointer',
        position: 'relative',
        padding: 0,
      }),
      toolSwitchKnob: (on) => ({
        position: 'absolute',
        top: 2,
        left: on ? 16 : 2,
        width: 14,
        height: 14,
        borderRadius: 999,
        background: on ? C.bg : C.dim,
        transition: 'left 120ms ease',
      }),
      badge: (ok) => ({
        fontSize: 10.5,
        lineHeight: '16px',
        padding: '0 6px',
        borderRadius: 6,
        border: '1px solid ' + (ok ? C.ok : C.warn),
        color: ok ? C.ok : C.warn,
        whiteSpace: 'nowrap',
      }),
      input: {
        flex: 1,
        minWidth: 0,
        height: 26,
        fontSize: 12,
        padding: '0 9px',
        borderRadius: 9,
        border: '1px solid ' + C.line2,
        background: C.layer2,
        color: C.text,
        outline: 'none',
        font: 'inherit',
        boxSizing: 'border-box',
      },
      modalWrap: {
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(3,5,9,0.72)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      },
      modal: {
        width: 470,
        maxWidth: '94%',
        background: C.layer1,
        border: '1px solid ' + C.line2,
        borderRadius: 14,
        padding: '18px 18px 14px',
        boxShadow: '0 24px 70px rgba(0,0,0,0.5)',
      },
      modalTitle: { fontSize: 14, fontWeight: 650, marginBottom: 8 },
      modalBody: { fontSize: 12.5, lineHeight: '1.65', color: C.dim, marginBottom: 14 },
      modalActions: { display: 'flex', justifyContent: 'flex-end', gap: 8 },
      primaryBtn: {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: 26,
        padding: '0 13px',
        fontSize: 12,
        lineHeight: '1',
        whiteSpace: 'nowrap',
        borderRadius: 9,
        border: '1px solid ' + C.brand,
        background: C.brand,
        color: C.bg,
        cursor: 'pointer',
        font: 'inherit',
        boxSizing: 'border-box',
      },
      rowBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        padding: '7px 10px',
        borderRadius: 8,
        border: '1px solid ' + C.line,
        background: C.layer1,
        marginBottom: 6,
        fontSize: 12.5,
        cursor: 'pointer',
        color: C.text,
        textAlign: 'left',
        font: 'inherit',
      },
      pill: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        fontSize: 10.5,
        lineHeight: '16px',
        padding: '1px 8px',
        borderRadius: 999,
        border: '1px solid ' + C.line,
        background: 'transparent',
        color: C.dim,
        cursor: 'pointer',
        font: 'inherit',
        opacity: 0.85,
      },
      pillDot: (on) => ({ width: 5, height: 5, borderRadius: 999, background: on ? C.ok : C.line2 }),
      rawBox: {
        maxHeight: '64vh',
        overflow: 'auto',
        padding: '12px 14px',
        borderRadius: 10,
        border: '1px solid ' + C.line,
        background: C.layer2,
        fontFamily: 'ui-monospace, SFMono-Regular, Consolas, monospace',
        fontSize: 12,
        lineHeight: '1.6',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      },
    }

    /* ------------------------------------------------------- Markdown 渲染 */
    const resolveSrc = (src, base) => {
      const raw = String(src || '').trim()
      if (!raw) return ''
      if (/^(https?:|data:|blob:|\/)/i.test(raw)) return raw
      const clean = raw.replace(/^\.\//, '')
      return fileUrl(base ? base + '/' + clean : clean)
    }

    /* ---------------------------------------------------------------- 矢量图标 */
// 一律用描边 SVG，跟界面同色（currentColor），不依赖 emoji 字体

function svgBox(children, size) {
  return h(
    'svg',
    {
      width: size,
      height: size,
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: 1.8,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      style: { display: 'block', flex: '0 0 auto' },
      'aria-hidden': 'true',
    },
    children,
  )
}

const Ic = {
  chevron: (size = 14) => svgBox(h('path', { d: 'M9 5l7 7-7 7' }), size),
  folder: (size = 14) =>
    svgBox(h('path', { d: 'M3 7.5A2.5 2.5 0 0 1 5.5 5h3.2l2 2.2h7.8A2.5 2.5 0 0 1 21 9.7v7.8A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z' }), size),
  doc: (size = 14) =>
    svgBox(
      [
        h('path', { key: 'a', d: 'M6.5 3.5h7L18 8v12.5h-11.5z' }),
        h('path', { key: 'b', d: 'M13.5 3.5V8H18' }),
        h('path', { key: 'c', d: 'M9 12h6M9 16h4' }),
      ],
      size,
    ),
  plus: (size = 14) => svgBox([h('path', { key: 'a', d: 'M12 5v14' }), h('path', { key: 'b', d: 'M5 12h14' })], size),
  trash: (size = 14) =>
    svgBox(
      [
        h('path', { key: 'a', d: 'M4 7h16' }),
        h('path', { key: 'b', d: 'M9.5 7V4.8h5V7' }),
        h('path', { key: 'c', d: 'M6.5 7l1 12.5h9L17.5 7' }),
      ],
      size,
    ),
  move: (size = 14) =>
    svgBox(
      [
        h('path', { key: 'a', d: 'M3.5 12h11' }),
        h('path', { key: 'b', d: 'M10.5 8l4 4-4 4' }),
        h('path', { key: 'c', d: 'M19 4.5v15' }),
      ],
      size,
    ),
  search: (size = 13) =>
    svgBox([h('circle', { key: 'a', cx: 10.5, cy: 10.5, r: 6 }), h('path', { key: 'b', d: 'M15 15l4.5 4.5' })], size),
  close: (size = 13) => svgBox([h('path', { key: 'a', d: 'M6 6l12 12' }), h('path', { key: 'b', d: 'M18 6L6 18' })], size),
  refresh: (size = 13) =>
    svgBox(
      [
        h('path', { key: 'a', d: 'M20 12a8 8 0 1 1-2.6-5.9' }),
        h('path', { key: 'b', d: 'M20 4.5v5h-5' }),
      ],
      size,
    ),
  pencil: (size = 12) =>
    svgBox(
      [
        h('path', { key: 'a', d: 'M4.5 19.5h3.2L19 8.2l-3.2-3.2L4.5 16.3z' }),
        h('path', { key: 'b', d: 'M14.6 6.2l3.2 3.2' }),
      ],
      size,
    ),
  restore: (size = 12) =>
    svgBox(
      [
        h('path', { key: 'a', d: 'M4 12a8 8 0 1 0 8-8' }),
        h('path', { key: 'b', d: 'M4 4.5v5h5' }),
      ],
      size,
    ),
  external: (size = 12) =>
    svgBox(
      [
        h('path', { key: 'a', d: 'M13 5h6v6' }),
        h('path', { key: 'b', d: 'M19 5l-9 9' }),
        h('path', { key: 'c', d: 'M18 14v4.5H5.5V6H10' }),
      ],
      size,
    ),
}

/** 把 React 树里的字符串按关键词切开，命中处包 <mark>（保留原结构）。 */
function highlightTree(node, needle, color) {
  const target = String(needle || '').trim()
  if (!target) return node
  const lowerTarget = target.toLowerCase()

  const wrap = (text) => {
    const lower = text.toLowerCase()
    if (!lower.includes(lowerTarget)) return text
    const parts = []
    let from = 0
    let index = lower.indexOf(lowerTarget, from)
    let key = 0
    while (index >= 0) {
      if (index > from) parts.push(text.slice(from, index))
      parts.push(
        h(
          'mark',
          {
            key: 'mk' + key,
            style: { background: color, color: '#101418', borderRadius: 3, padding: '0 1px', scrollMarginTop: 120 },
          },
          text.slice(index, index + target.length),
        ),
      )
      key += 1
      from = index + target.length
      index = lower.indexOf(lowerTarget, from)
    }
    if (from < text.length) parts.push(text.slice(from))
    return parts
  }

  const walk = (value) => {
    if (value == null || value === false || value === true) return value
    if (typeof value === 'string' || typeof value === 'number') return wrap(String(value))
    if (Array.isArray(value)) return value.map((child, index) => h(React.Fragment, { key: 'hl' + index }, walk(child)))
    if (React.isValidElement(value)) {
      const props = value.props || {}
      if (!props.children) return value
      return React.cloneElement(value, undefined, walk(props.children))
    }
    return value
  }

  return walk(node)
}

function renderInline(text, base, images) {
      const out = []
      let i = 0
      let buf = ''
      let k = 0
      const src = String(text ?? '')
      const flush = () => {
        if (buf) {
          out.push(buf)
          buf = ''
        }
      }
      while (i < src.length) {
        const c = src[i]
        if (c === '`') {
          const end = src.indexOf('`', i + 1)
          if (end > i) {
            flush()
            out.push(h('code', { key: 'c' + k++, style: S.mdCode }, src.slice(i + 1, end)))
            i = end + 1
            continue
          }
        }
        // 「图 03」/「见图 3」→ 点击跳到成品图
        if (c === '图' || (c === '见' && src[i + 1] === '图')) {
          const figure = /^(见图|图)\s?(\d{1,3})(?![\d.])/.exec(src.slice(i))
          if (figure) {
            flush()
            const token = String(Number(figure[2])).padStart(2, '0')
            out.push(
              h(
                'button',
                {
                  key: 'fig' + k++,
                  type: 'button',
                  style: S.mdFig,
                  title: '跳到成品图 ' + token,
                  onClick: (event) => {
                    event.preventDefault()
                    if (typeof window.__dmJumpToImage === 'function') window.__dmJumpToImage(token)
                  },
                },
                '图 ' + token,
              ),
            )
            i += figure[0].length
            continue
          }
        }
        // Obsidian 内嵌 ![[图片.png]] / ![[图片.png|300]]
        if (c === '!' && src[i + 1] === '[' && src[i + 2] === '[') {
          const close = src.indexOf(']]', i + 3)
          if (close > i) {
            flush()
            const raw = src.slice(i + 3, close)
            const [targetRaw, sizeRaw] = raw.split('|')
            const target = String(targetRaw || '').trim()
            const width = Number(sizeRaw) > 0 ? Number(sizeRaw) : 0
            const href = resolveObsidianAsset(target, base, images)
            const isImage = /\.(png|jpe?g|gif|webp|svg|bmp)$/i.test(target)
            out.push(
              isImage
                ? h(
                    'a',
                    {
                      key: 'emb' + k++,
                      href,
                      title: target + ' · 点击跳到成品图',
                      style: { display: 'inline-block' },
                      onClick: (event) => {
                        if (typeof window.__dmJumpToImage === 'function') {
                          event.preventDefault()
                          window.__dmJumpToImage(target)
                        }
                      },
                    },
                    h('img', { src: href, alt: target, style: width ? { ...S.mdImg, width } : S.mdImg }),
                  )
                : h('span', { key: 'embw' + k++, style: S.mdWiki }, target),
            )
            i = close + 2
            continue
          }
        }
        // Obsidian 双链 [[笔记]] / [[笔记|别名]]
        if (c === '[' && src[i + 1] === '[') {
          const close = src.indexOf(']]', i + 2)
          if (close > i) {
            flush()
            const raw = src.slice(i + 2, close)
            const [targetRaw, aliasRaw] = raw.split('|')
            const target = String(targetRaw || '').trim()
            const label = String(aliasRaw || targetRaw || '').trim()
            out.push(
              h('span', { key: 'wl' + k++, style: S.mdWiki, title: 'Obsidian 双链：' + target }, label || target),
            )
            i = close + 2
            continue
          }
        }
        // ==高亮==
        if (c === '=' && src[i + 1] === '=') {
          const end = src.indexOf('==', i + 2)
          if (end > i + 2) {
            flush()
            out.push(h('mark', { key: 'mk' + k++, style: S.mdMark }, src.slice(i + 2, end)))
            i = end + 2
            continue
          }
        }
        // %%注释%% 整段丢掉
        if (c === '%' && src[i + 1] === '%') {
          const end = src.indexOf('%%', i + 2)
          if (end > i) {
            i = end + 2
            continue
          }
        }
        // #标签（前面必须是空白或行首，避免吃掉标题）
        if (c === '#' && (i === 0 || /\s/.test(src[i - 1]))) {
          const tag = /^#([\p{L}\p{N}_/-]+)/u.exec(src.slice(i))
          if (tag) {
            flush()
            out.push(h('span', { key: 'tg' + k++, style: S.mdTag }, '#' + tag[1]))
            i += tag[0].length
            continue
          }
        }
        if (c === '!' && src[i + 1] === '[') {
          const close = src.indexOf(']', i + 2)
          const open = close >= 0 ? src.indexOf('(', close) : -1
          const end = open >= 0 ? src.indexOf(')', open) : -1
          if (close > i && open === close + 1 && end > open) {
            flush()
            const alt = src.slice(i + 2, close)
            const href = resolveSrc(src.slice(open + 1, end), base)
            out.push(
              h(
                'a',
                {
                  key: 'im' + k++,
                  href,
                  title: alt + ' · 点击跳到成品图',
                  style: { display: 'inline-block' },
                  onClick: (event) => {
                    if (typeof window.__dmJumpToImage === 'function') {
                      event.preventDefault()
                      window.__dmJumpToImage(alt || src.slice(open + 1, end))
                    }
                  },
                },
                h('img', { src: href, alt, style: S.mdImg }),
              ),
            )
            i = end + 1
            continue
          }
        }
        if (c === '[') {
          const close = src.indexOf(']', i + 1)
          const open = close >= 0 ? src.indexOf('(', close) : -1
          const end = open >= 0 ? src.indexOf(')', open) : -1
          if (close > i && open === close + 1 && end > open) {
            flush()
            out.push(
              h(
                'a',
                { key: 'a' + k++, href: src.slice(open + 1, end), target: '_blank', rel: 'noreferrer', style: S.mdLink },
                src.slice(i + 1, close),
              ),
            )
            i = end + 1
            continue
          }
        }
        if (c === '*' && src[i + 1] === '*') {
          const end = src.indexOf('**', i + 2)
          if (end > i) {
            flush()
            out.push(h('strong', { key: 'b' + k++ }, src.slice(i + 2, end)))
            i = end + 2
            continue
          }
        }
        buf += c
        i += 1
      }
      flush()
      return out
    }

    /** ![[x.png]] 先按课程里的图片名匹配，再依次试 out/、shots/、笔记同目录 */
    function resolveObsidianAsset(name, base, images) {
      const clean = String(name || '').trim().replace(/^\.?\//, '')
      const list = Array.isArray(images) ? images : []
      const needle = clean.toLowerCase()
      const hit = list.find((item) => {
        const path = String(item.path || '')
        return path === clean || path.endsWith('/' + clean) || String(item.name || '').toLowerCase() === needle
      })
      if (hit) return fileUrl(hit.path)
      for (const prefix of ['out/', 'shots/']) {
        const found = list.find((item) => String(item.path || '').endsWith('/' + prefix + clean))
        if (found) return fileUrl(found.path)
      }
      return resolveSrc(clean, base)
    }
    const TABLE_SEP = /^\s*\|?[\s:|-]+\|[\s:|-]*$/

    function renderMarkdown(text, base, images, docName) {
      const lines = String(text ?? '')
        .replace(/\r\n/g, '\n')
        .split('\n')
      const blocks = []
      let i = 0
      let lastHeading = ''
      let pendingTopic = ''
      let pendingOutcome = ''
      let docTitle = ''
      for (const probe of lines) {
        const hitHeading = /^#{1,6}\s+(.*)$/.exec(probe)
        if (hitHeading) {
          docTitle = String(hitHeading[1] || '').replace(/[\u0060*_]/g, '').trim()
          break
        }
      }
      const parseRow = (line) =>
        line
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((cell) => cell.trim())

      while (i < lines.length) {
        const line = lines[i]

        // ```card 代码卡：编号 | 行号 | 代码 | 作用（可先写一行 # 标题）
        if (/^\s*```card\s*$/.test(line)) {
          i += 1
          let caption = ''
          let topic = pendingTopic
          let outcome = pendingOutcome
          pendingTopic = ''
          pendingOutcome = ''
          // 卡片头：> 关于：…（这段代码讲什么）/ > 运行：…（跑起来会看到什么）/ # 小标题，顺序随意
          for (let guard = 0; guard < 4; guard += 1) {
            if (i >= lines.length) break
            const meta = /^\s*>\s*(关于|功能|主题|讲什么|运行|结果|效果)\s*[:：]\s*(.*)$/.exec(lines[i])
            if (meta) {
              const value = String(meta[2] || '').trim()
              if (/运行|结果|效果/.test(meta[1])) {
                if (!outcome) outcome = value
              } else if (!topic) {
                topic = value
              }
              i += 1
              continue
            }
            if (!caption && /^\s*#\s+/.test(lines[i])) {
              caption = lines[i].replace(/^\s*#\s+/, '')
              i += 1
              continue
            }
            break
          }
          const cardRows = []
          while (i < lines.length && !/^\s*```/.test(lines[i])) {
            const raw = lines[i].trim()
            if (raw) {
              const cells = raw.split('|').map((cell) => cell.trim())
              cardRows.push({
                no: cells[0] || String(cardRows.length + 1),
                line: cells[1] || '',
                code: cells[2] || '',
                what: cells.slice(3).join(' | '),
              })
            }
            i += 1
          }
          i += 1
          blocks.push(
            h(
              'div',
              { key: 'card' + blocks.length, style: S.cardBox },
              h(
                'div',
                { style: S.cardHead },
                h('span', { style: S.cardTag }, '代码卡'),
                h(
                  'span',
                  { style: S.cardWhat },
                  h('span', { style: S.cardLead }, '关于：'),
                  topic || caption || lastHeading || docTitle || docName || '本段代码',
                ),
                outcome ? h('span', { style: S.cardRun }, h('span', { style: S.cardLead }, '运行：') , outcome) : null,
                h('span', { style: S.cardMeta }, cardRows.length + ' 行'),
              ),
              h(
                'div',
                { style: S.tableWrap },
                h(
                  'table',
                  { style: S.table },
                  h(
                    'thead',
                    null,
                    h(
                      'tr',
                      null,
                      ['编号', '行号', '代码', '作用'].map((label, ci) => h('th', { key: ci, style: S.th }, label)),
                    ),
                  ),
                  h(
                    'tbody',
                    null,
                    cardRows.map((row, ri) =>
                      h(
                        'tr',
                        { key: ri },
                        h('td', { style: { ...S.td, width: 56 } }, h('span', { style: S.mdTag }, row.no)),
                        h('td', { style: { ...S.td, width: 56, color: C.dim } }, row.line),
                        h('td', { style: { ...S.td, width: '42%' } }, h('code', { style: S.mdCode }, row.code)),
                        h('td', { style: S.td }, renderInline(row.what, base, images)),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          )
          continue
        }

        if (/^\s*```/.test(line)) {
          i += 1
          const code = []
          while (i < lines.length && !/^\s*```/.test(lines[i])) {
            code.push(lines[i])
            i += 1
          }
          i += 1
          blocks.push(h('pre', { key: 'pre' + blocks.length, style: S.mdPre }, h('code', null, code.join('\n'))))
          continue
        }

        if (/^\s*\|/.test(line) && TABLE_SEP.test(lines[i + 1] || '')) {
          const head = parseRow(line)
          i += 2
          const rows = []
          while (i < lines.length && /^\s*\|/.test(lines[i])) {
            rows.push(parseRow(lines[i]))
            i += 1
          }
          // 长得像代码卡的表（含「编号 / 代码」列）→ 顶部标一张「功能」条
          const looksCard = head.some((cell) => /编号|No\.?/i.test(cell)) && head.some((cell) => /代码|code/i.test(cell))
          const cardTopic = pendingTopic
          const cardOutcome = pendingOutcome
          pendingTopic = ''
          pendingOutcome = ''
          const table = h(
            'div',
            { key: 'tw' + blocks.length, style: S.tableWrap },
            h(
              'table',
              { style: S.table },
              h('thead', null, h('tr', null, head.map((cell, ci) => h('th', { key: ci, style: S.th }, renderInline(cell, base, images))))),
              h(
                'tbody',
                null,
                rows.map((row, ri) =>
                  h('tr', { key: ri }, row.map((cell, ci) => h('td', { key: ci, style: S.td }, renderInline(cell, base, images)))),
                ),
              ),
            ),
          )
          blocks.push(
            looksCard
              ? h(
                  'div',
                  { key: 'cardwrap' + blocks.length, style: S.cardBox },
                  h(
                    'div',
                    { style: S.cardHead },
                    h('span', { style: S.cardTag }, '代码卡'),
                    h(
                      'span',
                      { style: S.cardWhat },
                      h('span', { style: S.cardLead }, '关于：'),
                      cardTopic || lastHeading || docTitle || docName || '本段代码',
                    ),
                    cardOutcome
                      ? h('span', { style: S.cardRun }, h('span', { style: S.cardLead }, '运行：'), cardOutcome)
                      : null,
                    h('span', { style: S.cardMeta }, rows.length + ' 行'),
                  ),
                  table,
                )
              : table,
          )
          continue
        }

        const heading = /^(#{1,6})\s+(.*)$/.exec(line)
        if (heading) {
          lastHeading = String(heading[2] || '')
            .replace(/[\u0060*_]/g, '')
            .trim()
          const level = heading[1].length
          const size = [24, 19.5, 17, 15.5, 14.5, 13.5][level - 1]
          blocks.push(
            h(
              'h' + level,
              {
                key: 'h' + blocks.length,
                style: {
                  ...S.mdH,
                  fontSize: size,
                  ...(level === 1 ? { borderLeft: 'none', paddingLeft: 0, margin: '4px 0 12px' } : null),
                },
              },
              renderInline(heading[2], base, images),
            ),
          )
          i += 1
          continue
        }

        if (/^\s*(---|\*\*\*|___)\s*$/.test(line)) {
          blocks.push(h('hr', { key: 'hr' + blocks.length, style: S.hr }))
          i += 1
          continue
        }

        // 表格上方的 > 关于：… / > 运行：… 是「卡片说明」，吃掉不显示
        const looseMeta = /^\s*>\s*(关于|功能|主题|讲什么|运行|结果|效果)\s*[:：]\s*(.*)$/.exec(line)
        if (looseMeta) {
          const value = String(looseMeta[2] || '').trim()
          if (/运行|结果|效果/.test(looseMeta[1])) {
            if (!pendingOutcome) pendingOutcome = value
          } else if (!pendingTopic) {
            pendingTopic = value
          }
          i += 1
          continue
        }

        // Obsidian callout：> [!note] 标题
        const callout = /^\s*>\s*\[!([^\]]+)\]\s*(.*)$/.exec(line)
        if (callout) {
          const kind = String(callout[1] || 'note').trim().toLowerCase()
          const title = String(callout[2] || kind).trim()
          i += 1
          const body = []
          while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
            body.push(lines[i].replace(/^\s*>\s?/, ''))
            i += 1
          }
          blocks.push(
            h(
              'div',
              { key: 'co' + blocks.length, style: S.mdCallout },
              h('div', { style: S.mdCalloutHead }, h('span', { style: S.mdTag }, kind), h('span', null, title)),
              h('div', { style: { marginTop: 6 } }, renderInline(body.join(' '), base, images)),
            ),
          )
          continue
        }

        if (/^\s*>\s?/.test(line)) {
          const quote = []
          while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
            quote.push(lines[i].replace(/^\s*>\s?/, ''))
            i += 1
          }
          blocks.push(h('blockquote', { key: 'q' + blocks.length, style: S.quote }, renderInline(quote.join(' '), base, images)))
          continue
        }

        if (/^\s*[-*+]\s+/.test(line)) {
          const items = []
          while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
            items.push(lines[i].replace(/^\s*[-*+]\s+/, ''))
            i += 1
          }
          blocks.push(
            h(
              'ul',
              { key: 'ul' + blocks.length, style: S.mdList },
              items.map((item, ii) => {
                const task = /^\[([ xX])\]\s*(.*)$/.exec(item)
                if (!task) return h('li', { key: ii, style: S.mdLi }, renderInline(item, base, images))
                const done = task[1].toLowerCase() === 'x'
                return h(
                  'li',
                  { key: ii, style: { ...S.mdLi, listStyle: 'none', display: 'flex', gap: 6, alignItems: 'flex-start' } },
                  h('span', { style: { color: done ? C.brand : C.dim, flex: '0 0 auto' } }, done ? '☑' : '☐'),
                  h('span', { style: done ? { textDecoration: 'line-through', color: C.dim } : null }, renderInline(task[2], base, images)),
                )
              }),
            ),
          )
          continue
        }

        if (/^\s*\d+[.)]\s+/.test(line)) {
          const items = []
          while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
            items.push(lines[i].replace(/^\s*\d+[.)]\s+/, ''))
            i += 1
          }
          blocks.push(
            h('ol', { key: 'ol' + blocks.length, style: S.mdList }, items.map((item, ii) => h('li', { key: ii, style: S.mdLi }, renderInline(item, base, images)))),
          )
          continue
        }

        if (!line.trim()) {
          i += 1
          continue
        }

        const para = [line]
        i += 1
        while (
          i < lines.length &&
          lines[i].trim() &&
          !/^(#{1,6}\s|```|\s*[-*+]\s|\s*\d+[.)]\s|\s*>|\s*\||\s*(---|\*\*\*|___)\s*$)/.test(lines[i]) &&
          !TABLE_SEP.test(lines[i])
        ) {
          para.push(lines[i])
          i += 1
        }
        blocks.push(h('p', { key: 'p' + blocks.length, style: S.mdP }, renderInline(para.join(' '), base, images)))
      }
      return blocks
    }

    /* ---------------------------------------------------------------- 图标 */
    function MentorIcon(props) {
      const size = (props && props.size) || 18
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 64 64',
          fill: 'none',
          'aria-hidden': true,
          style: { display: 'block' },
        },
        h(
          'defs',
          { key: 'd' },
          h(
            'linearGradient',
            { id: 'dmGrad', x1: '0', y1: '0', x2: '1', y2: '1' },
            h('stop', { offset: '0', stopColor: '#2bd9a4' }),
            h('stop', { offset: '1', stopColor: '#3aa0ff' }),
          ),
        ),
        h('path', { key: 'cap', d: 'M32 14 54 24 32 34 10 24 Z', fill: 'url(#dmGrad)' }),
        h('path', {
          key: 'band',
          d: 'M20 29.5v9.2c0 3.9 5.4 6.6 12 6.6s12-2.7 12-6.6v-9.2',
          stroke: 'currentColor',
          strokeWidth: 3,
          strokeLinecap: 'round',
          opacity: 0.85,
        }),
        h('path', { key: 'tail', d: 'M54 24v10.5', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', opacity: 0.85 }),
        h('circle', { key: 'knot', cx: 54, cy: 37.5, r: 3, fill: 'currentColor' }),
        h('path', { key: 'line', d: 'M22 50h20', stroke: 'url(#dmGrad)', strokeWidth: 3, strokeLinecap: 'round' }),
      )
    }

    /* ------------------------------------------------------------ 页面主体 */
    /** 渲染兜底：出错时把错误显示出来，而不是整页空白 */
class PanelBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidCatch(error, info) {
    console.warn('[dsh-teach-tomake] panel crashed', error, info)
  }
  render() {
    if (this.state.error) {
      const err = this.state.error
      return h(
        'div',
        { style: { padding: '24px 26px', color: '#ffb4b4', fontSize: 12.5, lineHeight: 1.6, whiteSpace: 'pre-wrap' } },
        h('div', { style: { fontSize: 14, fontWeight: 600, marginBottom: 8 } }, '面板渲染出错'),
        String((err && err.stack) || err),
      )
    }
    return this.props.children
  }
}

function GuardedPanel(props) {
  return h(PanelBoundary, null, h(MentorPage, props))
}
function MentorPage(props) {
      const openSession = (props && props.openSession) || (() => {})
      const lang = useLang()
      const modeInfo = useMode()
      const panelSid =
        currentSessionId(props) ||
        (() => {
          try {
            return String(window.__dmSessionId || '')
          } catch {
            return ''
          }
        })()
      const modeOn =
        modeInfo && modeInfo.scope === 'session'
          ? Boolean(panelSid && (modeInfo.sessions || []).includes(panelSid))
          : modeInfo && modeInfo.on
      const t = STR[lang] || STR.zh
      const [catalog, setCatalog] = React.useState(null)
      const [status, setStatus] = React.useState('loading')
      const [error, setError] = React.useState('')
      const [selected, setSelected] = React.useState(null)
      const [tab, setTab] = React.useState('doc')
      const [doc, setDoc] = React.useState({ status: 'idle', text: '' })
      const [viewerIndex, setViewerIndex] = React.useState(-1)
      const [zoom, setZoom] = React.useState(1)
      const [pan, setPan] = React.useState({ x: 0, y: 0 })
      const [toolsOpen, setToolsOpen] = React.useState(false)
      const [toolbox, setToolbox] = React.useState(null)
      const [toolboxOpen, setToolboxOpen] = React.useState(false)
      const [draftTool, setDraftTool] = React.useState('')
      const [pending, setPending] = React.useState(null)
      const [installResult, setInstallResult] = React.useState(null)
      const [copied, setCopied] = React.useState(false)
      const [rawView, setRawView] = React.useState(null)
      const [savedAt, setSavedAt] = React.useState(0)
      const [picking, setPicking] = React.useState(false)
      const [editingNote, setEditingNote] = React.useState('')
      const [noteDraft, setNoteDraft] = React.useState('')
      const [settingsOpen, setSettingsOpen] = React.useState(false)
      const [pathDraft, setPathDraft] = React.useState('')
      const [pathInfo, setPathInfo] = React.useState(null)
      const [pathSaved, setPathSaved] = React.useState(false)
      // 文件夹 / 移动 / 回收站 / 搜索
      const [trashView, setTrashView] = React.useState(false)
      const [expanded, setExpanded] = React.useState({})
      const [folderFor, setFolderFor] = React.useState(null)
      const [folderName, setFolderName] = React.useState('')
      const [moveFor, setMoveFor] = React.useState(null)
      const [moveTo, setMoveTo] = React.useState('')
      const [deleteFor, setDeleteFor] = React.useState(null)
      const [opError, setOpError] = React.useState('')
      const [query, setQuery] = React.useState('')
      const [hits, setHits] = React.useState(null)
      const [hitsOpen, setHitsOpen] = React.useState(false)
      const [scopes, setScopes] = React.useState({ title: true, file: true, doc: true })
      const [filterOpen, setFilterOpen] = React.useState(false)
      const [dragRel, setDragRel] = React.useState('')
      const [editMode, setEditMode] = React.useState(false)
      const [menu, setMenu] = React.useState(null)
      const [renameFor, setRenameFor] = React.useState(null)
      const [renameDraft, setRenameDraft] = React.useState('')
      const [newLessonFor, setNewLessonFor] = React.useState(null)
      const [lessonDraft, setLessonDraft] = React.useState('')
      const [docEditor, setDocEditor] = React.useState(null)
      const [removeFor, setRemoveFor] = React.useState(null)
      const [undoRemove, setUndoRemove] = React.useState(null)
      const [purgeFor, setPurgeFor] = React.useState(null)
      const [dropRel, setDropRel] = React.useState('')
      const [dropMode, setDropMode] = React.useState('into')
      const [highlightColor, setHighlightColor] = React.useState('#ffd54a')
      const [colorDraft, setColorDraft] = React.useState('#ffd54a')
      const [activeHit, setActiveHit] = React.useState(null)
      const contentRef = React.useRef(null)

      // 「移动到…」的候选：所有文件夹（含子文件夹）
      const folderOptions = React.useMemo(() => {
        const out = []
        const walk = (nodes) => {
          for (const node of nodes || []) {
            if (node.type === 'folder') {
              out.push(node.rel)
              walk(node.children)
            }
          }
        }
        walk((catalog && catalog.tree) || [])
        return out
      }, [catalog])
      const stageRef = React.useRef(null)
      const dragRef = React.useRef(null)

      async function load() {
        setStatus('loading')
        setError('')
        try {
          const res = await fetch(API_LESSONS, { cache: 'no-store' })
          if (!res.ok) throw new Error('HTTP ' + res.status)
          const data = await res.json()
          setCatalog(data)
          setStatus('ready')
          setSelected((prev) => {
            const list = Array.isArray(data.lessons) ? data.lessons : []
            if (prev && list.some((lesson) => lesson.id === prev)) return prev
            return list.length ? list[0].id : null
          })
        } catch (err) {
          setStatus('error')
          setError(String((err && err.message) || err))
        }
      }

      React.useEffect(() => {
        void load()
      }, [])

      // 跳到命中处：等 mark 渲染出来后滚到视口中间
      React.useEffect(() => {
        if (!activeHit) return undefined
        const timer = setTimeout(() => {
          const host = contentRef.current
          const mark = host ? host.querySelector('mark') : null
          if (mark && typeof mark.scrollIntoView === 'function') mark.scrollIntoView({ block: 'center', behavior: 'smooth' })
        }, 140)
        return () => clearTimeout(timer)
      }, [activeHit, selected, tab])

      /** 统一的写操作：POST → 重新拉目录 → 返回结果（失败写进 opError）。 */
      async function op(pathname, body) {
        setOpError('')
        try {
          const res = await fetch('/teach/api/' + pathname, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify(body || {}),
          })
          const json = await res.json().catch(() => ({}))
          if (!res.ok) throw new Error(json.error || 'HTTP ' + res.status)
          await load()
          return json
        } catch (err) {
          setOpError(String((err && err.message) || err))
          return null
        }
      }

      async function createFolder(parent, name) {
        const out = await op('folder', { parent, name })
        if (out) {
          setFolderFor(null)
          setFolderName('')
          if (parent) setExpanded((prev) => ({ ...prev, [parent]: true }))
        }
      }

      async function moveCourse(from, to) {
        if (!from) return
        const parent = from.split('/').slice(0, -1).join('/')
        if ((to || '') === parent) {
          // 已经在这一层了，不动（否则会被自动改名成 xxx (2)）
          setMoveFor(null)
          setMoveTo('')
          return
        }
        const out = await op('move', { from, to })
        if (out) {
          setMoveFor(null)
          setMoveTo('')
          if (to) setExpanded((prev) => ({ ...prev, [to]: true }))
        }
      }

      /* ---------------------------------------------------- 改名 / 新建 / 编辑 */

      async function renameNode(rel, name) {
        const out = await op('rename', { rel, name })
        if (out) {
          setRenameFor(null)
          setRenameDraft('')
          await load()
        }
      }

      async function createLesson(parent, name) {
        const out = await op('newLesson', { parent: parent || '', name: name || '未命名课程' })
        if (out) {
          setNewLessonFor(null)
          setLessonDraft('')
          if (parent) setExpanded((prev) => ({ ...prev, [parent]: true }))
          setTrashView(false)
          setSelected(out.rel)
          await load()
        }
      }

      async function addLessonItem(kind) {
        if (!lesson) return
        if (kind === 'image' || kind === 'import' || kind === 'importFolder') {
          const picked = kind === 'importFolder' ? await pickPath('dir') : await pickPath('file')
          if (!picked) return
          const apiKind = kind === 'image' ? 'image' : kind === 'importFolder' ? 'folder' : 'doc'
          await op('lesson/add', { lesson: lesson.id, kind: apiKind, source: picked })
          await load()
          return
        }
        await op('lesson/add', { lesson: lesson.id, kind })
        await load()
      }

      async function pickPath(kind) {
        try {
          const res = await fetch('/teach/api/pick', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ kind: kind === 'dir' ? 'dir' : 'file' }),
          })
          const json = await res.json()
          return json && json.ok ? json.path : ''
        } catch {
          return ''
        }
      }

      const docRef = React.useRef(null)

      /** 往光标处插一段 markdown（有选中就把选中内容包进 before/after） */
      function insertSnippet(before, after, holder) {
        if (!docEditor) return
        const el = docRef.current
        const text = docEditor.text
        const start = el && typeof el.selectionStart === 'number' ? el.selectionStart : text.length
        const end = el && typeof el.selectionEnd === 'number' ? el.selectionEnd : start
        const chosen = text.slice(start, end) || holder || ''
        const next = text.slice(0, start) + before + chosen + after + text.slice(end)
        setDocEditor({ ...docEditor, text: next })
        requestAnimationFrame(() => {
          if (!el) return
          el.focus()
          const pos = start + before.length + chosen.length
          el.setSelectionRange(pos, pos)
        })
      }
      async function saveDoc() {
        if (!docEditor) return
        const out = await op('lesson/writeDoc', { path: docEditor.path, content: docEditor.text })
        if (out) {
          setDocEditor(null)
          await load()
        }
      }

      async function askRemove(target) {
        setRemoveFor(target)
        setMenu(null)
      }

      async function doRemove() {
        if (!removeFor) return
        const res = await op('lesson/remove', { path: removeFor.path })
        if (res) {
          setRemoveFor(null)
          setUndoRemove({ id: res.id, name: removeFor.name, count: res.count || 0 })
        }
      }

      async function restoreFileItem(id) {
        await op('lesson/restoreFile', { id })
        await load()
      }

      async function purgeFileItem(id) {
        await op('lesson/purgeFile', { id })
        await load()
      }
      async function undoLatest() {
        if (!undoRemove) return
        await op('lesson/restoreFile', { id: undoRemove.id })
        setUndoRemove(null)
      }
      /** 同层排序：把 draggedRel 插到 targetName 后面 */
      async function reorderAfter(parent, draggedRel, targetName) {
        const name = draggedRel.split('/').pop()
        const siblings = siblingNames(parent)
        if (!siblings.length) return
        const without = siblings.filter((item) => item !== name)
        const index = without.indexOf(targetName)
        if (index < 0) return
        without.splice(index + 1, 0, name)
        await op('reorder', { parent, names: without })
      }

      /** 取某一层当前显示顺序的名字列表 */
      function siblingNames(parent) {
        const rootNodes = (catalog && catalog.tree) || []
        if (!parent) return rootNodes.map((node) => node.name)
        const walk = (nodes) => {
          for (const node of nodes || []) {
            if (node.rel === parent) return (node.children || []).map((child) => child.name)
            if (node.type === 'folder') {
              const hit = walk(node.children)
              if (hit) return hit
            }
          }
          return null
        }
        return walk(rootNodes) || []
      }
      async function trashCourse(rel) {
        const out = await op('trash', { path: rel })
        if (out) setDeleteFor(null)
      }

      async function restoreItem(id) {
        await op('restore', { id })
      }

      async function purgeItem(id) {
        await op('purge', { id })
      }

      // 「图 03」这类引用 → 跳到成品图并直接打开查看器
      React.useEffect(() => {
        window.__dmJumpToImage = (token) => {
          const current = ((catalog && catalog.lessons) || []).find((item) => item.id === selected)
          const images = (current && current.images) || []
          const needle = String(token || '').trim().toLowerCase()
          if (!needle || !images.length) return
          let index = images.findIndex((item) => {
            const name = String(item.name || '').toLowerCase()
            const path = String(item.path || '').toLowerCase()
            return name === needle || path === needle || path.endsWith('/' + needle)
          })
          if (index < 0) {
            index = images.findIndex((item) => String(item.name || '').toLowerCase().startsWith(needle))
          }
          if (index < 0) return
          setTrashView(false)
          setTab('images')
          setViewerIndex(index)
          setZoom(1)
          setPan({ x: 0, y: 0 })
        }
        return () => {
          window.__dmJumpToImage = null
        }
      }, [catalog, selected])
      // 看图时的快捷键：+ / - / 0 / ← → / Esc
      React.useEffect(() => {
        if (viewerIndex < 0) return undefined
        const onKey = (event) => {
          const shown = ((catalog && catalog.lessons) || []).find((item) => item.id === selected)
          const images = (shown && shown.images) || []
          if (event.key === 'Escape') setViewerIndex(-1)
          else if (event.key === '+' || event.key === '=') setZoom((z) => Math.min(8, z * 1.25))
          else if (event.key === '-' || event.key === '_') setZoom((z) => Math.max(0.4, z / 1.25))
          else if (event.key === '0') {
            setZoom(1)
            setPan({ x: 0, y: 0 })
          } else if (event.key === 'ArrowRight' && images.length > 1) {
            setViewerIndex((viewerIndex + 1) % images.length)
            setZoom(1)
            setPan({ x: 0, y: 0 })
          } else if (event.key === 'ArrowLeft' && images.length > 1) {
            setViewerIndex((viewerIndex - 1 + images.length) % images.length)
            setZoom(1)
            setPan({ x: 0, y: 0 })
          } else return
          event.preventDefault()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
      }, [viewerIndex, selected, catalog])
      React.useEffect(() => {
        const text = query.trim()
        if (!text) {
          setHits(null)
          setHitsOpen(false)
          return undefined
        }
        const timer = setTimeout(async () => {
          try {
            const active = ['title', 'file', 'doc'].filter((key) => scopes[key]).join(',')
            const only = scopes.title ? '' : selected || ''
            const res = await fetch(
              '/teach/api/search?q=' + encodeURIComponent(text) + '&scope=' + active + '&only=' + encodeURIComponent(only),
              { cache: 'no-store' },
            )
            if (!res.ok) throw new Error('HTTP ' + res.status)
            const json = await res.json()
            setHits(Array.isArray(json.hits) ? json.hits : [])
            setHitsOpen(true)
          } catch {
            setHits([])
            setHitsOpen(true)
          }
        }, 240)
        return () => clearTimeout(timer)
      }, [query, scopes, selected])

      async function loadToolbox() {
        try {
          const res = await fetch('/teach/api/toolbox', { cache: 'no-store' })
          if (!res.ok) throw new Error('HTTP ' + res.status)
          setToolbox(await res.json())
        } catch (err) {
          console.warn('[dsh-teach-tomake] toolbox unavailable', err)
        }
      }

      React.useEffect(() => {
        void loadToolbox()
      }, [])

      async function loadPathConfig() {
        try {
          const res = await fetch('/teach/api/config', { cache: 'no-store' })
          if (!res.ok) throw new Error('HTTP ' + res.status)
          const info = await res.json()
          setPathInfo(info)
          setPathDraft((draft) => (draft && draft !== info.root ? draft : info.root))
          if (typeof info.highlightColor === 'string') {
            setHighlightColor(info.highlightColor)
            setColorDraft(info.highlightColor)
          }
        } catch (err) {
          setPathInfo({ error: String((err && err.message) || err) })
        }
      }

      /** 保存搜索高亮色。 */
      async function saveHighlight(color) {
        try {
          const res = await fetch('/teach/api/config', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ highlightColor: color }),
          })
          const info = await res.json()
          if (!res.ok) throw new Error(info.error || 'HTTP ' + res.status)
          setHighlightColor(info.highlightColor || color)
          setColorDraft(info.highlightColor || color)
          setPathInfo((prev) => ({ ...(prev || {}), highlightColor: info.highlightColor || color, error: '' }))
        } catch (err) {
          setPathInfo((prev) => ({ ...(prev || {}), error: String((err && err.message) || err) }))
        }
      }

      React.useEffect(() => {
        void loadPathConfig()
      }, [])

      async function savePathConfig() {
        const value = pathDraft.trim()
        if (!value) return
        try {
          const res = await fetch('/teach/api/config', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ root: value }),
          })
          const info = await res.json()
          if (!res.ok) throw new Error(info.error || 'HTTP ' + res.status)
          setPathInfo(info)
          setPathDraft(info.root)
          setPathSaved(true)
          await load()
          await loadToolbox()
        } catch (err) {
          setPathInfo((prev) => ({ ...(prev || {}), error: String((err && err.message) || err) }))
        }
      }

      async function saveToolbox(tools, notes) {
        try {
          const res = await fetch('/teach/api/toolbox', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ tools, notes: notes ?? (toolbox ? toolbox.notes || {} : {}) }),
          })
          if (!res.ok) throw new Error('HTTP ' + res.status)
          setToolbox(await res.json())
          setSavedAt(Date.now())
        } catch (err) {
          console.warn('[dsh-teach-tomake] toolbox save failed', err)
        }
      }

      /** 保存某个工具的「用途 / 怎么调用」描述，全部工具一起回写。 */
      async function saveNote(id, text) {
        if (!toolbox) return
        const notes = { ...(toolbox.notes || {}) }
        if (text.trim()) notes[id] = text.trim()
        else delete notes[id]
        await saveToolbox(toolbox.enabled, notes)
        setEditingNote('')
        setNoteDraft('')
      }

      function toggleTool(id) {
        if (!toolbox) return
        const list = toolbox.enabled.includes(id) ? toolbox.enabled.filter((item) => item !== id) : [...toolbox.enabled, id]
        void saveToolbox(list)
      }

      function addCustomTool() {
        const name = draftTool.trim()
        if (!name || !toolbox) return
        if (!toolbox.enabled.includes(name)) void saveToolbox([...toolbox.enabled, name])
        setDraftTool('')
      }

      /** 弹系统选择框，选中后直接加进工具箱（文件或文件夹都行）。 */
      async function pickAndAdd(kind) {
        if (!toolbox) return
        setPicking(true)
        try {
          const res = await fetch('/teach/api/pick', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ kind }),
          })
          if (!res.ok) throw new Error('HTTP ' + res.status)
          const picked = await res.json()
          if (picked && picked.ok && picked.path && !toolbox.enabled.includes(picked.path)) {
            await saveToolbox([...toolbox.enabled, picked.path])
          }
        } catch (err) {
          console.warn('[dsh-teach-tomake] pick failed', err)
        } finally {
          setPicking(false)
        }
      }

      const shortName = (value) => {
        const text = String(value)
        const cut = text.split(/[\\/]/).filter(Boolean)
        return cut.length ? cut[cut.length - 1] : text
      }

      async function openPath(rel) {
        try {
          await fetch('/teach/api/open', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ p: rel }),
          })
        } catch (err) {
          console.warn('[dsh-teach-tomake] open failed', err)
        }
      }

      async function previewDoc(entry) {
        setTab('doc')
        try {
          const res = await fetch(fileUrl(entry.path), { cache: 'no-store' })
          if (!res.ok) throw new Error('HTTP ' + res.status)
          setDoc({ status: 'ready', text: await res.text() })
        } catch (err) {
          setDoc({ status: 'error', text: String((err && err.message) || err) })
        }
      }

      async function previewRaw(entry) {
        try {
          const res = await fetch(fileUrl(entry.path), { cache: 'no-store' })
          setRawView({ name: entry.name, text: await res.text() })
        } catch (err) {
          setRawView({ name: entry.name, text: String((err && err.message) || err) })
        }
      }

      async function copyPaste(text) {
        try {
          await navigator.clipboard.writeText(text)
          setCopied(true)
          return true
        } catch {
          setCopied(false)
          return false
        }
      }

      /** 点「让导师安装」：MCP 工具直接把 server 写进 mcp-center.json，并把要发给我的话准备好 */
      async function startInstall(tool) {
        setPending(null)
        setCopied(false)
        if (tool.kind === 'mcp') {
          try {
            const res = await fetch('/teach/api/mcp/install', {
              method: 'POST',
              headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ id: tool.id }),
            })
            const json = await res.json()
            if (json && json.ok) {
              setInstallResult({ tool, ...json })
              return
            }
          } catch {
            // 落回下面的兜底
          }
        }
        openSession(
          '请安装并启用「' + tool.name + '」，然后运行一次验证它确实能用。' +
            (tool.install ? '依赖说明：' + tool.install : '') +
            '装好后把结果写进课程仓库的 toolbox.json 里。',
        )
      }

      function confirmInstall() {
        if (!pending) return
        void startInstall(pending)
      }

      const lessons = (catalog && Array.isArray(catalog.lessons) && catalog.lessons) || []
      const lesson = lessons.find((item) => item.id === selected) || null
      const firstDoc = lesson && lesson.docs && lesson.docs.length ? lesson.docs[0] : null

      React.useEffect(() => {
        if (!lesson) {
          setDoc({ status: 'idle', text: '' })
          return undefined
        }
        if (!firstDoc) {
          setDoc({ status: 'empty', text: '' })
          return undefined
        }
        let alive = true
        setDoc({ status: 'loading', text: '' })
        fetch(fileUrl(firstDoc.path), { cache: 'no-store' })
          .then((res) => {
            if (!res.ok) throw new Error('HTTP ' + res.status)
            return res.text()
          })
          .then((text) => {
            if (alive) setDoc({ status: 'ready', text })
          })
          .catch((err) => {
            if (alive) setDoc({ status: 'error', text: String((err && err.message) || err) })
          })
        return () => {
          alive = false
        }
      }, [lesson && lesson.id])

      const viewing = lesson && viewerIndex >= 0 && lesson.images[viewerIndex] ? lesson.images[viewerIndex] : null
      const viewingKey = viewing ? viewing.path : ''

      function openViewer(index) {
        setViewerIndex(index)
        setZoom(1)
        setPan({ x: 0, y: 0 })
      }

      // 看图：Esc 关闭、+/- 缩放、0 复位；滚轮直接缩放（用原生监听才能 preventDefault）
      React.useEffect(() => {
        if (!viewingKey) return undefined
        const onKey = (event) => {
          if (event.key === 'Escape') setViewerIndex(-1)
          else if (event.key === '+' || event.key === '=') setZoom((z) => Math.min(8, z * 1.25))
          else if (event.key === '-') setZoom((z) => Math.max(0.4, z / 1.25))
          else if (event.key === '0') {
            setZoom(1)
            setPan({ x: 0, y: 0 })
          }
        }
        const stage = stageRef.current
        const onWheel = (event) => {
          event.preventDefault()
          setZoom((z) => Math.max(0.4, Math.min(6, z * (event.deltaY < 0 ? 1.12 : 1 / 1.12))))
        }
        window.addEventListener('keydown', onKey)
        if (stage) stage.addEventListener('wheel', onWheel, { passive: false })
        return () => {
          window.removeEventListener('keydown', onKey)
          if (stage) stage.removeEventListener('wheel', onWheel)
        }
      }, [viewingKey])

      function onStageDown(event) {
        if (event.currentTarget.setPointerCapture) event.currentTarget.setPointerCapture(event.pointerId)
        dragRef.current = { x: event.clientX, y: event.clientY, pan: { x: pan.x, y: pan.y } }
      }
      function onStageMove(event) {
        const drag = dragRef.current
        if (!drag) return
        setPan({ x: drag.pan.x + (event.clientX - drag.x), y: drag.pan.y + (event.clientY - drag.y) })
      }
      function onStageUp() {
        dragRef.current = null
      }

      const imageCount = lesson ? lesson.images.length : 0
      const tabs = [
        { id: 'doc', label: t.tabDoc },
        { id: 'images', label: t.tabImages + (imageCount ? ' (' + imageCount + ')' : '') },
        { id: 'files', label: t.tabFiles },
      ]

      const header = h(
        'div',
        { style: S.header },
        h(MentorIcon, { size: 20 }),
        h('div', { style: S.title }, t.title),
        h('span', { style: S.chip }, catalog ? catalog.root : t.root),
        h(
              'span',
              {
                style: {
                  fontSize: 11,
                  color: C.dim,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: 360,
                },
                title: [t.rule1, t.rule2, t.rule3, t.rule4].join(' / '),
              },
              [t.rule1, t.rule2, t.rule3, t.rule4].join(' · '),
            ),
        h('div', { style: S.spacer }),
        h(
          'button',
          {
            type: 'button',
            style: { ...S.btn, marginRight: 8, borderColor: settingsOpen ? C.brand : C.line2 },
            onClick: () => {
              setSettingsOpen((open) => !open)
              setToolsOpen(false)
              setToolboxOpen(false)
            },
            title: t.settingsTitle,
          },
          t.settings,
        ),
        h(
          'button',
          {
            type: 'button',
            style: { ...S.btn, marginRight: 8, borderColor: toolboxOpen ? C.brand : C.line2 },
            onClick: () => {
              setToolboxOpen((open) => !open)
              setToolsOpen(false)
            },
            title: t.toolboxTitle,
          },
          t.toolbox,
        ),
        h(
          'button',
          {
            type: 'button',
            style: { ...S.btn, marginRight: 8, borderColor: toolsOpen ? C.brand : C.line2 },
            onClick: () => {
              setToolsOpen((open) => !open)
              setToolboxOpen(false)
            },
            title: t.toolsTitle,
          },
          t.tools,
        ),
        h('button', { type: 'button', style: S.btn, onClick: () => void load() }, t.refresh),
      )

      let body = null

      if (status === 'loading' && !catalog) {
        body = h('div', { style: { padding: '28px 24px', color: C.dim, fontSize: 13 } }, t.loading)
      } else if (status === 'error' && !catalog) {
        body = h(
          'div',
          { style: { padding: '28px 24px' } },
          h('div', { style: S.errBox }, t.error + '：' + error),
          h('div', { style: { ...S.notice, color: C.dim } }, t.errorHint),
        )
      } else if (!lessons.length) {
        body = h(
          'div',
          { style: { padding: '36px 24px' } },
          h(
            'div',
            { style: S.notice },
            h('div', { style: { fontSize: 15, fontWeight: 600, marginBottom: 8 } }, t.emptyTitle),
            h('div', { style: { color: C.dim, marginBottom: 10 } }, t.emptyBody),
            h('pre', { style: { ...S.mdPre, margin: '0 0 10px' } }, t.emptyCmd),
            h('div', { style: { color: C.dim } }, t.emptyHint),
          ),
        )
      } else {
        const tree = (catalog && catalog.tree) || []
        const trashItems = (catalog && catalog.trash) || []

        function nodeRow(node, depth) {
          const isFolder = node.type === 'folder'
          const open = Boolean(expanded[node.rel])
          const active = !isFolder && node.rel === selected
          const dragging = dragRel === node.rel
          const dropping = dropRel === node.rel
          const parentOf = (rel) => rel.split('/').slice(0, -1).join('/')
          return h(
            React.Fragment,
            { key: node.rel },
            h(
              'div',
              {
                draggable: true,
                onDragStart: (event) => {
                  setDragRel(node.rel)
                  try {
                    event.dataTransfer.setData('text/plain', node.rel)
                    event.dataTransfer.effectAllowed = 'move'
                  } catch {
                    // 老浏览器忽略
                  }
                },
                onDragEnd: () => {
                  setDragRel('')
                  setDropRel('')
                },
                onDragOver: (event) => {
                  if (!dragRel || dragRel === node.rel) return
                  if (dragRel.startsWith(node.rel + '/')) return
                  // 文件夹 = 收进去；课程 = 插到它后面（仅同一层），两种都给高亮
                  if (!isFolder && parentOf(node.rel) !== parentOf(dragRel)) return
                  event.preventDefault()
                  event.stopPropagation()
                  const mode = isFolder ? 'into' : 'after'
                  if (dropRel !== node.rel || dropMode !== mode) {
                    setDropRel(node.rel)
                    setDropMode(mode)
                  }
                },
                onDragLeave: () => {
                  if (dropRel === node.rel) setDropRel('')
                },
                onDrop: (event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  const from = dragRel
                  const parent = parentOf(node.rel)
                  setDropRel('')
                  setDragRel('')
                  if (!from || from === node.rel) return
                  if (isFolder) {
                    void moveCourse(from, node.rel)
                    return
                  }
                  if (parentOf(from) !== parent) return
                  void reorderAfter(parent, from, node.name)
                },
                onContextMenu: (event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  setMenu({ x: event.clientX, y: event.clientY, node })
                },
                style: {
                  ...S.treeRow(active),
                  paddingLeft: 4 + depth * 16,
                  opacity: dragging ? 0.4 : 1,
                  background: dropping ? C.layer2 : active ? C.layer2 : 'transparent',
                  boxShadow: dropping
                    ? dropMode === 'after'
                      ? 'inset 0 -2px 0 0 ' + C.brand
                      : 'inset 0 0 0 1px ' + C.brand
                    : active
                      ? 'inset 0 0 0 1px ' + C.brand
                      : 'none',
                },
              },
              h(
                'span',
                {
                  style: S.treeCaret,
                  onClick: () => isFolder && setExpanded((prev) => ({ ...prev, [node.rel]: !open })),
                },
                isFolder
                  ? h('span', { style: { display: 'block', transform: open ? 'rotate(90deg)' : 'none', transition: 'transform .12s' } }, Ic.chevron(14))
                  : null,
              ),
              h('span', { style: S.treeIcon }, isFolder ? Ic.folder(14) : Ic.doc(14)),
              h(
                'span',
                {
                  style: S.treeName,
                  title: node.rel,
                  onClick: () => {
                    if (isFolder) {
                      setExpanded((prev) => ({ ...prev, [node.rel]: !open }))
                      return
                    }
                    setTrashView(false)
                    setSelected(node.rel)
                    const found = lessons.find((item) => item.id === node.rel)
                    if (found && tab === 'doc' && !found.docs.length) setTab('images')
                  },
                },
                isFolder ? node.name : node.lesson ? node.lesson.title : node.name,
                isFolder ? null : h('span', { style: S.treeMeta }, (node.lesson?.docs?.length || 0) + '/' + (node.lesson?.images?.length || 0)),
              ),
              isFolder
                ? h(
                    'button',
                    {
                      type: 'button',
                      style: S.treeBtn,
                      title: t.newSubfolder,
                      onClick: () => {
                        setFolderFor({ parent: node.rel })
                        setFolderName('')
                      },
                    },
                    Ic.plus(13),
                  )
                : h(
                    'button',
                    {
                      type: 'button',
                      style: S.treeBtn,
                      title: t.moveTo,
                      onClick: () => {
                        setMoveFor(node.rel)
                        setMoveTo('')
                      },
                    },
                    Ic.move(13),
                  ),
              h(
                'button',
                {
                  type: 'button',
                  style: S.treeBtn,
                  title: t.deleteItem,
                  onClick: () =>
                    setDeleteFor({ rel: node.rel, name: isFolder ? node.name : node.lesson?.title || node.name, folder: isFolder }),
                },
                Ic.trash(13),
              ),
            ),
            isFolder && open ? node.children.map((child) => nodeRow(child, depth + 1)) : null,
          )
        }

        const aside = h(
          'div',
          {
            style: S.aside,
            onDragOver: (event) => {
              if (!dragRel) return
              event.preventDefault()
              if (dropRel !== '__root__') setDropRel('__root__')
            },
            onDrop: (event) => {
              if (!dragRel) return
              event.preventDefault()
              const from = dragRel
              setDropRel('')
              setDragRel('')
              if (from && from.includes('/')) void moveCourse(from, '')
            },
          },
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px 8px' } },
            h(
              'div',
              { style: { ...S.asideHead, padding: 0, flex: 1, minWidth: 0, textTransform: 'none', letterSpacing: 0, fontSize: 11.5 } },
              t.root + ' · ' + lessons.length + ' ' + t.lessons,
            ),
            h(
              'button',
              {
                type: 'button',
                style: {
                  height: 22,
                  padding: '0 9px',
                  borderRadius: 6,
                  border: '1px solid ' + (modeState.scope === 'session' ? C.brand : C.line2),
                  background: modeState.scope === 'session' ? 'rgba(58,160,255,0.14)' : 'transparent',
                  color: modeState.scope === 'session' ? C.brand : C.text,
                  fontSize: 11,
                  lineHeight: '20px',
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  font: 'inherit',
                },
                title: t.scopeToggleHint,
                onClick: () =>
                  void setMode(true, {
                    scope: modeState.scope === 'session' ? 'global' : 'session',
                    sessionId: panelSid,
                    scopeOnly: true,
                  }),
              },
              modeState.scope === 'session' ? t.scopeSession : t.scopeGlobal,
            ),
            h('span', { style: { fontSize: 11, color: C.dim, whiteSpace: 'nowrap' } }, t.modeLabel),
            h(
              'button',
              {
                type: 'button',
                title: t.modeHint,
                'aria-pressed': modeOn ? 'true' : 'false',
                style: { ...S.toolSwitch(modeOn), marginTop: 0 },
                onClick: () => void setMode(!modeOn, { sessionId: panelSid }),
              },
              h('span', { style: S.toolSwitchKnob(modeOn) }),
            ),
          ),
          h(
            'div',
            { style: { display: 'flex', gap: 6, padding: '0 8px 8px' } },
            h(
              'button',
              {
                type: 'button',
                style: { ...S.btnSm, flex: 1 },
                onClick: () => {
                  setFolderFor({ parent: '' })
                  setFolderName('')
                },
              },
              '＋ ' + t.folderShort,
            ),
            h(
              'button',
              {
                type: 'button',
                style: { ...S.btnSm, flex: 1, borderColor: trashView ? C.brand : C.line2, color: trashView ? C.brand : C.text },
                onClick: () => setTrashView((value) => !value),
              },
              t.trash + ' (' + trashItems.length + ')',
            ),
            h(
              'button',
              {
                type: 'button',
                style: { ...S.btnSm, flex: 1 },
                title: t.newLessonHint,
                onClick: () => {
                  setNewLessonFor({ parent: '' })
                  setLessonDraft('')
                },
              },
              '＋ ' + t.lessonShort,
            ),
          ),
          opError ? h('div', { style: { ...S.errBox, margin: '0 8px 8px', fontSize: 11 } }, opError) : null,
          tree.length ? tree.map((node) => nodeRow(node, 0)) : h('div', { style: { ...S.toolWhat, padding: '2px 10px' } }, t.noCourse),
        )
        let content = null

        const scopeChip = (key, label) =>
          h(
            'button',
            {
              key,
              type: 'button',
              style: {
                ...S.chipToggle(scopes[key]),
                width: '100%',
                height: 26,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                whiteSpace: 'nowrap',
                padding: '0 10px',
                fontSize: 11.5,
              },
              onClick: () =>
                setScopes((prev) => {
                  const next = { ...prev, [key]: !prev[key] }
                  if (!next.title && !next.file && !next.doc) return prev
                  return next
                }),
            },
            h('span', { style: { flex: 1, textAlign: 'left' } }, label),
            scopes[key] ? h('span', { style: { color: C.brand } }, '✓') : null,
          )

        const activeScopes = ['title', 'file', 'doc'].filter((key) => scopes[key]).length

        // 一行装下：手动修改课程 + 筛选（点开才展开三个选项） + 搜索框
        const searchBox = h(
          'div',
          { style: { marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 } },
          h(
            'button',
            {
              type: 'button',
              style: {
                ...S.btnSm,
                borderColor: editMode ? C.brand : C.line2,
                color: editMode ? C.brand : C.text,
                background: editMode ? 'rgba(58,160,255,0.14)' : 'transparent',
              },
              title: t.editCourse,
              onClick: () => setEditMode((value) => !value),
            },
            editMode ? t.editCourseOn : t.editCourse,
          ),
          h(
            'div',
            { style: { position: 'relative' } },
            h(
              'button',
              {
                type: 'button',
                style: {
                  ...S.chipToggle(activeScopes < 3 || filterOpen),
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  height: 24,
                  padding: '0 10px',
                },
                title: t.scopeHint,
                onClick: () => setFilterOpen((open) => !open),
              },
              t.scopeLabel + (activeScopes < 3 ? ' · ' + activeScopes : ''),
              h('span', { style: { display: 'block', transform: filterOpen ? 'rotate(90deg)' : 'none', transition: 'transform .12s' } }, Ic.chevron(10)),
            ),
            filterOpen
              ? h(
                  'div',
                  {
                    style: {
                      position: 'absolute',
                      top: 30,
                      left: 0,
                      zIndex: 45,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 4,
                      width: 136,
                      padding: 6,
                      borderRadius: 10,
                      border: '1px solid ' + C.line2,
                      background: C.layer1,
                      boxShadow: '0 14px 34px rgba(0,0,0,0.45)',
                    },
                    onMouseDown: (event) => event.stopPropagation(),
                  },
                  scopeChip('title', t.scopeTitle),
                  scopeChip('file', t.scopeFile),
                  scopeChip('doc', t.scopeDoc),
                )
              : null,
          ),
          h(
            'div',
            { style: { position: 'relative', width: 232 } },
            h('span', { style: S.searchIcon }, Ic.search(13)),
            h('input', {
              value: query,
              placeholder: scopes.title ? t.searchPlaceholder : t.searchPlaceholderOne,
              style: S.searchInput,
              onChange: (event) => {
                setQuery(event.target.value)
                setHitsOpen(true)
              },
              onKeyDown: (event) => {
                if (event.key === 'Escape') {
                  setQuery('')
                  setHitsOpen(false)
                  setActiveHit(null)
                  return
                }
                if (event.key === 'Enter' && hits && hits.length) {
                  const hit = hits[0]
                  setTrashView(false)
                  setSelected(hit.rel)
                  setTab(/\.(png|jpe?g|gif|webp)$/i.test(hit.file || '') ? 'images' : 'doc')
                  setHitsOpen(false)
                  setActiveHit(hit)
                }
              },
            }),
            query
              ? h(
                  'button',
                  {
                    type: 'button',
                    style: S.searchClear,
                    onClick: () => {
                      setQuery('')
                      setHitsOpen(false)
                      setActiveHit(null)
                    },
                  },
                  Ic.close(11),
                )
              : null,
            hits && hitsOpen
              ? h(
                  'div',
                  { style: S.searchPop },
                  hits.length
                    ? hits.map((hit, index) =>
                        h(
                          'button',
                          {
                            key: hit.rel + '|' + hit.file + '|' + index,
                            type: 'button',
                            style: S.searchRow,
                            onClick: () => {
                              setTrashView(false)
                              setSelected(hit.rel)
                              setTab(/\.(png|jpe?g|gif|webp)$/i.test(hit.file || '') ? 'images' : 'doc')
                              setHitsOpen(false)
                              setActiveHit(hit)
                            },
                          },
                          h('div', { style: { fontSize: 12, fontWeight: 550, color: C.text } }, hit.title),
                          h(
                            'div',
                            { style: { ...S.toolWhat, marginTop: 2, whiteSpace: 'normal' } },
                            hit.kind === 'doc' ? hit.snippet : hit.file || hit.snippet,
                          ),
                        ),
                      )
                    : h('div', { style: { ...S.toolWhat, padding: 10 } }, t.searchEmpty),
                )
              : null,
          ),
        )


        const trashPane = h(
          'div',
          { style: { padding: '18px 22px' } },
          h(
            'div',
            { style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 } },
            h('h2', { style: { ...S.lessonTitle, fontSize: 18, margin: 0 } }, t.trash),
            h('span', { style: { ...S.toolWhat, marginTop: 0 } }, trashItems.length + ' ' + t.items),
            h('div', { style: { flex: 1 } }),
            h('button', { type: 'button', style: S.btnSm, onClick: () => setTrashView(false) }, t.backToCourses),
          ),
          trashItems.length
            ? h(
                'div',
                { style: { border: '1px solid ' + C.line, borderRadius: 10, overflow: 'hidden' } },
                trashItems.map((item, index) =>
                  h(
                    'div',
                    {
                      key: item.id,
                      style: {
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '10px 12px',
                        borderTop: index ? '1px solid ' + C.line : 'none',
                      },
                    },
                    h(
                      'div',
                      { style: { flex: 1, minWidth: 0 } },
                      h('div', { style: { fontSize: 13, fontWeight: 550 } }, item.name),
                      h(
                        'div',
                        { style: { ...S.toolWhat, marginTop: 2, wordBreak: 'break-all' } },
                        item.orig + ' · ' + new Date(item.deletedAt).toLocaleString(),
                      ),
                    ),
                    h('button', { type: 'button', style: S.btnSm, onClick: () => void restoreItem(item.id) }, t.restore),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dm-danger',
                        style: S.btnSm,
                        onClick: () => setPurgeFor({ kind: 'course', id: item.id, name: item.name }),
                      },
                      t.purge,
                    ),
                  ),
                ),
              )
            : h('div', { style: { ...S.toolWhat, padding: '20px 4px' } }, t.trashEmpty),
        )

        const trashFiles = (catalog && catalog.trashFiles) || []

        const fileTrashPane = trashFiles.length
          ? h(
              'div',
              { style: { marginTop: 18 } },
              h('div', { style: { ...S.asideHead, paddingLeft: 0, marginBottom: 8 } }, t.trashFiles + ' · ' + trashFiles.length),
              h(
                'div',
                { style: { border: '1px solid ' + C.line, borderRadius: 10, overflow: 'hidden' } },
                trashFiles.map((item, index) =>
                  h(
                    'div',
                    {
                      key: item.id,
                      style: {
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: '8px 12px',
                        borderTop: index ? '1px solid ' + C.line : 'none',
                      },
                    },
                    h(
                      'div',
                      { style: { flex: 1, minWidth: 0 } },
                      h('div', { style: { fontSize: 12.5, fontWeight: 550 } }, item.name),
                      h('div', { style: { ...S.toolWhat, marginTop: 2, wordBreak: 'break-all' } }, item.orig + ' · ' + new Date(item.deletedAt).toLocaleString()),
                    ),
                    h('button', { type: 'button', style: S.btnSm, onClick: () => void restoreFileItem(item.id) }, t.restore),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dm-danger',
                        style: S.btnSm,
                        onClick: () => setPurgeFor({ kind: 'file', id: item.id, name: item.name }),
                      },
                      t.purge,
                    ),
                  ),
                ),
              ),
            )
          : null

        if (trashView) {
          content = h('div', null, trashPane, fileTrashPane)
        } else if (lesson) {
          const head = h(
            'div',
            null,
            h(
              'div',
              { style: S.lessonHead },
              h('span', { style: S.lessonSeq }, String(lesson.seq).padStart(3, '0')),
              h('h2', { style: S.lessonTitle }, lesson.title),
            ),
            h(
              'div',
              { style: S.meta },
              h('span', null, t.root + '：' + lesson.dir),
              h('span', null, t.foldersLabel + (lesson.folders.join(' · ') || '—')),
              lesson.mtime ? h('span', null, new Date(lesson.mtime).toLocaleString()) : null,
            ),
            h(
              'div',
              { style: { ...S.tabs, alignItems: 'center' } },
              tabs.map((item) =>
                h(
                  'button',
                  { key: item.id, type: 'button', style: S.tab(tab === item.id), onClick: () => setTab(item.id) },
                  item.label,
                ),
              ),
              searchBox,
            ),
          )

          const editBarNode = editMode
            ? h(
                'div',
                { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 } },
                tab === 'doc'
                  ? [
                      h(
                        'button',
                        { key: 'adddoc', type: 'button', style: S.btnSm, onClick: () => void addLessonItem('doc') },
                        t.addDoc,
                      ),
                      h(
                        'button',
                        { key: 'importdoc', type: 'button', style: S.btnSm, onClick: () => void addLessonItem('import') },
                        t.importFile,
                      ),
                      ...lesson.docs.map((entry) =>
                        h(
                          'span',
                          { key: entry.path, style: { display: 'inline-flex', gap: 4, alignItems: 'center' } },
                          h(
                            'button',
                            {
                              type: 'button',
                              style: S.btnSm,
                              title: entry.name,
                              onClick: async () => {
                                const res = await fetch('/teach/file?p=' + encodeURIComponent(entry.path), { cache: 'no-store' })
                                const text = await res.text()
                                setDocEditor({ path: entry.path, name: entry.name, text })
                              },
                            },
                            '✎ ' + entry.name,
                          ),
                          h(
                            'button',
                            {
                              type: 'button',
                              style: { ...S.btnSm, width: 20, padding: 0 },
                              title: t.removeItem,
                              onClick: () => void askRemove({ path: entry.path, name: entry.name }),
                            },
                            Ic.trash(12),
                          ),
                        ),
                      ),
                    ]
                  : tab === 'images'
                    ? [
                        h(
                          'button',
                          { key: 'addimg', type: 'button', style: S.btnSm, onClick: () => void addLessonItem('image') },
                          t.addImage,
                        ),
                      ]
                    : [
                        h(
                          'button',
                          { key: 'addfolder', type: 'button', style: S.btnSm, onClick: () => void addLessonItem('folder') },
                          t.addFolder,
                        ),
                        h(
                          'button',
                          { key: 'importfolder', type: 'button', style: S.btnSm, onClick: () => void addLessonItem('importFolder') },
                          t.importFolder,
                        ),
                      ],
              )
            : null

          // 多份文档时给一排切换标签，方便直接挑要看的教程
          const docTabs =
            lesson.docs.length > 1
              ? h(
                  'div',
                  { style: { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 10 } },
                  h(
                    'div',
                    { style: { display: 'flex', gap: 6, flexWrap: 'wrap' } },
                    lesson.docs.map((entry) => {
                      const on = doc && doc.path === entry.path
                      return h(
                        'button',
                        {
                          key: entry.path,
                          type: 'button',
                          style: {
                            ...S.tab(on),
                            fontSize: 11.5,
                            padding: '0 10px 0 6px',
                            height: 26,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                          },
                          title: '序号 ' + entry.order + ' · ' + entry.name,
                          onClick: () => void previewDoc(entry),
                        },
                        h(
                          'span',
                          {
                            style: {
                              minWidth: 17,
                              height: 17,
                              padding: '0 4px',
                              borderRadius: 999,
                              background: on ? 'rgba(255,255,255,0.18)' : 'rgba(58,160,255,0.16)',
                              color: on ? 'inherit' : C.brand,
                              fontSize: 10.5,
                              lineHeight: '17px',
                              textAlign: 'center',
                            },
                          },
                          String(entry.order),
                        ),
                        entry.name.replace(/\.md$/i, ''),
                      )
                    }),
                  ),
                  h(
                    'span',
                    {
                      style: {
                        fontSize: 11,
                        color: C.brand,
                        whiteSpace: 'nowrap',
                        padding: '0 9px',
                        height: 21,
                        lineHeight: '21px',
                        borderRadius: 999,
                        border: '1px solid rgba(58,160,255,0.45)',
                        background: 'rgba(58,160,255,0.10)',
                      },
                    },
                    '☑ ' + t.readingOrderHint,
                  ),
                )
              : null

          let pane = null
          if (tab === 'doc') {
            if (doc.status === 'ready') {
              pane = h('div', { style: S.md }, highlightTree(renderMarkdown(doc.text, lesson.dir, lesson.images, doc.name), query, highlightColor))
            } else if (doc.status === 'loading') {
              pane = h('div', { style: { color: C.dim, fontSize: 13 } }, t.loading)
            } else if (doc.status === 'empty') {
              pane = h('div', { style: { color: C.dim, fontSize: 13 } }, t.noDoc)
            } else if (doc.status === 'error') {
              pane = h('div', { style: S.errBox }, doc.text)
            }
          } else if (tab === 'images') {
            pane = lesson.images.length
              ? h(
                  'div',
                  { style: S.gallery },
                  lesson.images.map((img, index) =>
                    h(
                      'figure',
                      { key: img.path, style: { ...S.card, margin: 0, position: 'relative' } },
                      editMode
                        ? h(
                            'button',
                            {
                              type: 'button',
                              title: t.removeItem,
                              style: {
                                position: 'absolute',
                                top: 6,
                                right: 6,
                                zIndex: 2,
                                width: 22,
                                height: 22,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: 7,
                                border: '1px solid ' + C.line2,
                                background: 'rgba(6,9,14,0.8)',
                                color: C.dim,
                                cursor: 'pointer',
                              },
                              onClick: (event) => {
                                event.stopPropagation()
                                void askRemove({ path: img.path, name: img.name })
                              },
                            },
                            Ic.trash(12),
                          )
                        : null,
                      h(
                        'button',
                        {
                          type: 'button',
                          onClick: () => openViewer(index),
                          title: t.zoomIn,
                          style: {
                            display: 'block',
                            width: '100%',
                            padding: 0,
                            border: 0,
                            background: 'transparent',
                            cursor: 'zoom-in',
                          },
                        },
                        h('img', { src: fileUrl(img.path), alt: img.name, style: S.cardImg }),
                      ),
                      h(
                        'figcaption',
                        { style: S.cardFoot },
                        h('span', { style: { flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, img.name),
                        h('span', { style: S.chip }, img.from),
                        h(
                          'a',
                          {
                            href: fileUrl(img.path),
                            target: '_blank',
                            rel: 'noreferrer',
                            title: t.raw,
                            style: { color: C.dim, textDecoration: 'none', fontSize: 12, padding: '0 2px' },
                          },
                          '↗',
                        ),
                      ),
                    ),
                  ),
                )
              : h('div', { style: { color: C.dim, fontSize: 13 } }, t.noImages)
          } else {
            const rows = []
            const rowBtn = (key, icon, label, onClick, extra, removePath) =>
              h(
                'button',
                { key, type: 'button', style: S.rowBtn, onClick, title: label },
                h('span', null, icon),
                h('span', { style: { flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }, label),
                extra || null,
                editMode && removePath
                  ? h(
                      'span',
                      {
                        role: 'button',
                        title: t.removeItem,
                        style: { ...S.btnSm, width: 20, padding: 0, marginLeft: 6, display: 'inline-flex' },
                        onClick: (event) => {
                          event.stopPropagation()
                          void askRemove({ path: removePath, name: label })
                        },
                      },
                      Ic.trash(12),
                    )
                  : null,
              )

            if (lesson.folders.length) {
              rows.push(h('div', { key: 'fh', style: { ...S.asideHead, paddingLeft: 0 } }, t.folders))
              lesson.folders.forEach((name) =>
                rows.push(
                  rowBtn(
                    'f' + name,
                    Ic.folder(14),
                    name + '/',
                    () => void openPath(lesson.dir + '/' + name),
                    h('span', { style: S.chip }, t.open),
                    lesson.dir + '/' + name,
                  ),
                ),
              )
            }
            if (lesson.docs.length) {
              rows.push(h('div', { key: 'dh', style: { ...S.asideHead, paddingLeft: 0, marginTop: 10 } }, t.docs))
              lesson.docs.forEach((entry) =>
                rows.push(rowBtn('d' + entry.path, Ic.doc(14), entry.name, () => void previewDoc(entry), h('span', { style: S.chip }, t.preview), entry.path)),
              )
            }
            if (lesson.extras.length) {
              rows.push(h('div', { key: 'eh', style: { ...S.asideHead, paddingLeft: 0, marginTop: 10 } }, t.extras))
              lesson.extras.forEach((entry) =>
                rows.push(rowBtn('e' + entry.path, Ic.doc(14), entry.name, () => void previewRaw(entry), h('span', { style: S.chip }, t.preview), entry.path)),
              )
            }
            rows.push(h('div', { key: 'hint', style: { ...S.toolWhat, marginTop: 12 } }, t.projectHint))
            pane = rows.length ? h('div', null, rows) : h('div', { style: { color: C.dim, fontSize: 13 } }, t.noFiles)
          }

          content = h('div', null, head, tab === 'doc' ? docTabs : null, editBarNode, pane)
        }

        body = h('div', { style: S.body }, aside, h('div', { style: S.main, ref: contentRef }, content))
      }

      const toolsCard = toolsOpen
        ? h(
            'div',
            { style: S.toolsCard },
            h(
              'div',
              { style: S.toolsHead },
              h('span', { style: S.toolsTitle }, t.toolsTitle + (lesson ? ' · ' + lesson.title : '')),
              h('button', { type: 'button', style: S.iconBtn, onClick: () => setToolsOpen(false), title: t.close }, Ic.close(13)),
            ),
            lesson && lesson.tools && lesson.tools.length
              ? lesson.tools.map((tool) =>
                  h(
                    'div',
                    { key: tool.name, style: S.toolRow },
                    h('div', { style: S.toolName }, tool.name),
                    tool.what ? h('div', { style: S.toolWhat }, tool.what) : null,
                  ),
                )
              : h('div', { style: { ...S.toolWhat, paddingTop: 8 } }, t.toolsEmpty + ' — ' + t.toolsHint),
          )
        : null

      const customTools = toolbox ? toolbox.enabled.filter((id) => !toolbox.catalog.some((tool) => tool.id === id)) : []

      const toolboxCard = toolboxOpen
        ? h(
            'div',
            { style: S.toolsCard },
            h(
              'div',
              { style: S.toolsHead },
              h('span', { style: S.toolsTitle }, t.toolboxTitle),
              h('button', { type: 'button', style: S.iconBtn, onClick: () => setToolboxOpen(false) }, Ic.close(13)),
            ),
            h('div', { style: { ...S.toolWhat, marginBottom: 4 } }, t.toolboxHint),
            toolbox
              ? toolbox.catalog.map((tool) => {
                  const on = toolbox.enabled.includes(tool.id)
                  return h(
                    'div',
                    { key: tool.id, style: S.toolItem },
                    h(
                      'button',
                      {
                        type: 'button',
                        style: S.toolSwitch(on),
                        'aria-pressed': on,
                        title: tool.name,
                        onClick: () => toggleTool(tool.id),
                      },
                      h('span', { style: S.toolSwitchKnob(on) }),
                    ),
                    h(
                      'div',
                      { style: { flex: 1, minWidth: 0 } },
                      h(
                        'div',
                        { style: S.toolName },
                        tool.name + ' ',
                        h('span', { style: S.badge(tool.available) }, tool.available ? t.available : t.missing),
                      ),
                      h('div', { style: S.toolWhat }, tool.what),
                      tool.available
                        ? null
                        : h(
                            'button',
                            {
                              type: 'button',
                              style: { ...S.btnSm, marginTop: 6, borderColor: C.warn, color: C.warn },
                              onClick: () => void startInstall(tool),
                            },
                            t.askInstall,
                          ),
                    ),
                  )
                })
              : h('div', { style: S.toolWhat }, t.loading),
            customTools.length
              ? h(
                  'div',
                  { style: { marginTop: 8 } },
                  h('div', { style: { ...S.asideHead, paddingLeft: 0 } }, t.toolboxAdd),
                  customTools.map((id) => {
                    const note = (toolbox.notes && toolbox.notes[id]) || ''
                    const editing = editingNote === id
                    return h(
                      'div',
                      { key: id, style: { ...S.toolItem, flexDirection: 'column', alignItems: 'stretch', gap: 4 } },
                      h(
                        'div',
                        { style: { display: 'flex', alignItems: 'center', gap: 8 } },
                        h('button', { type: 'button', style: S.toolSwitch(true), onClick: () => toggleTool(id) }, h('span', { style: S.toolSwitchKnob(true) })),
                        h(
                          'div',
                          { style: { flex: 1, minWidth: 0 } },
                          h('div', { style: { ...S.toolName, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }, title: id }, shortName(id)),
                          /[\\/]/.test(id) ? h('div', { style: { ...S.toolWhat, wordBreak: 'break-all' } }, id) : null,
                        ),
                        h(
                          'button',
                          {
                            type: 'button',
                            title: t.noteEdit,
                            style: S.btnSm,
                            onClick: () => {
                              setEditingNote(editing ? '' : id)
                              setNoteDraft(note)
                            },
                          },
                          editing ? Ic.close(12) : Ic.pencil(12),
                        ),
                      ),
                      editing
                        ? h(
                            'div',
                            { style: { display: 'flex', gap: 6, alignItems: 'flex-start', marginTop: 2 } },
                            h('textarea', {
                              value: noteDraft,
                              rows: 3,
                              placeholder: t.notePlaceholder,
                              style: { ...S.input, height: 'auto', minHeight: 56, resize: 'vertical', fontFamily: 'inherit', lineHeight: '18px' },
                              onChange: (event) => setNoteDraft(event.target.value),
                            }),
                            h('button', { type: 'button', style: { ...S.primaryBtn, alignSelf: 'flex-start' }, onClick: () => void saveNote(id, noteDraft) }, t.save),
                          )
                        : note
                          ? h('div', { style: { ...S.toolWhat, whiteSpace: 'pre-wrap', paddingLeft: 44 } }, note)
                          : h('div', { style: { ...S.toolWhat, paddingLeft: 44 } }, t.noteEmpty),
                    )
                  }),
                )
              : null,
            h(
              'div',
              { style: { display: 'flex', gap: 8, marginTop: 12 } },
              h('input', {
                value: draftTool,
                placeholder: t.toolboxAddPlaceholder,
                style: S.input,
                onChange: (event) => setDraftTool(event.target.value),
                onKeyDown: (event) => {
                  if (event.key === 'Enter') addCustomTool()
                },
              }),
              h('button', { type: 'button', style: S.btn, onClick: addCustomTool }, t.add),
            ),
            h(
              'div',
              { style: { display: 'flex', gap: 8, marginTop: 8 } },
              h(
                'button',
                { type: 'button', style: { ...S.btn, flex: 1 }, disabled: picking, onClick: () => void pickAndAdd('file') },
                picking ? t.picking : t.pickFile,
              ),
              h(
                'button',
                { type: 'button', style: { ...S.btn, flex: 1 }, disabled: picking, onClick: () => void pickAndAdd('dir') },
                t.pickDir,
              ),
            ),
            savedAt ? h('div', { style: { ...S.toolWhat, marginTop: 6, color: C.ok } }, t.saved) : null,
          )
        : null

      const installModal = pending
        ? h(
            'div',
            { style: S.modalWrap, onMouseDown: () => setPending(null) },
            h(
              'div',
              { style: S.modal, onClick: (event) => event.stopPropagation(), onMouseDown: (event) => event.stopPropagation() },
              h('div', { style: S.modalTitle }, pending.name + ' · ' + t.missing),
              h('div', { style: { ...S.modalBody, whiteSpace: 'pre-wrap' } }, (pending.install || pending.what) + '\n\n' + t.toolboxHint),
              h(
                'div',
                { style: S.modalActions },
                h('button', { type: 'button', style: S.btn, onClick: () => setPending(null) }, t.cancel),
                h('button', { type: 'button', style: S.primaryBtn, onClick: confirmInstall }, t.askInstall),
              ),
            ),
          )
        : null

      const installResultModal = installResult
        ? h(
            'div',
            { style: S.modalWrap, onMouseDown: () => setInstallResult(null) },
            h(
              'div',
              {
                style: { ...S.modal, width: 760 },
                onClick: (event) => event.stopPropagation(),
                onMouseDown: (event) => event.stopPropagation(),
              },
              h('div', { style: S.modalTitle }, installResult.tool.name + ' · ' + (installResult.already ? t.mcpAlready : t.mcpWrote)),
              h(
                'div',
                { style: { ...S.toolWhat, marginBottom: 10, wordBreak: 'break-all' } },
                (installResult.already ? t.mcpFileHad : t.mcpFileNow) + ' ' + installResult.file +
                  (installResult.backup ? '（备份 ' + installResult.backup + '）' : ''),
              ),
              h(
                'div',
                { style: { ...S.toolWhat, marginBottom: 6, color: C.brand, fontWeight: 600 } },
                t.mcpPasteHint,
              ),
              h('textarea', {
                value: installResult.paste,
                readOnly: true,
                spellCheck: false,
                style: {
                  width: '100%',
                  minHeight: 132,
                  padding: 10,
                  borderRadius: 10,
                  border: '1px solid ' + C.line2,
                  background: C.layer2,
                  color: C.text,
                  font: '12px/1.7 Consolas, "Microsoft YaHei", monospace',
                  resize: 'vertical',
                },
                onFocus: (event) => event.target.select(),
              }),
              h(
                'div',
                { style: { ...S.modalActions } },
                copied ? h('span', { style: { ...S.toolWhat, color: C.ok, marginRight: 'auto' } }, t.mcpCopied) : null,
                h(
                  'button',
                  { type: 'button', style: S.btn, onClick: () => void copyPaste(installResult.paste) },
                  t.mcpCopy,
                ),
                h('button', { type: 'button', style: S.primaryBtn, onClick: () => setInstallResult(null) }, t.close),
              ),
            ),
          )
        : null

      const rawModal = rawView
        ? h(
            'div',
            { style: S.modalWrap, onMouseDown: () => setRawView(null) },
            h(
              'div',
              { style: { ...S.modal, width: 760 }, onClick: (event) => event.stopPropagation(), onMouseDown: (event) => event.stopPropagation() },
              h(
                'div',
                { style: S.toolsHead },
                h('span', { style: S.toolsTitle }, rawView.name),
                h('button', { type: 'button', style: S.iconBtn, onClick: () => setRawView(null) }, Ic.close(13)),
              ),
              h('pre', { style: S.rawBox }, rawView.text || t.emptyPreview),
            ),
          )
        : null

      const settingsCard = settingsOpen
        ? h(
            'div',
            { style: { ...S.toolsCard, width: 430 } },
            h(
              'div',
              { style: S.toolsHead },
              h('span', { style: S.toolsTitle }, t.settingsTitle),
              h('button', { type: 'button', style: S.iconBtn, onClick: () => setSettingsOpen(false) }, Ic.close(13)),
            ),
            h('div', { style: S.toolWhat }, t.archivePath),
            h(
              'div',
              { style: { display: 'flex', gap: 8, marginTop: 6 } },
              h('input', {
                value: pathDraft,
                placeholder: 'D:\\导师模式',
                style: S.input,
                onChange: (event) => {
                  setPathDraft(event.target.value)
                  setPathSaved(false)
                },
                onKeyDown: (event) => {
                  if (event.key === 'Enter') void savePathConfig()
                },
              }),
              h('button', { type: 'button', style: S.iconBtn, title: t.reset || 'reset', onClick: () => void loadPathConfig() }, Ic.refresh(13)),
              h('button', { type: 'button', style: S.primaryBtn, onClick: () => void savePathConfig() }, t.save),
            ),
            h('div', { style: { ...S.toolWhat, marginTop: 8 } }, t.pathHint),
            pathInfo && pathInfo.error ? h('div', { style: { ...S.errBox, marginTop: 8 } }, pathInfo.error) : null,
            h(
              'div',
              { style: { display: 'flex', gap: 10, alignItems: 'center', marginTop: 10 } },
              h('button', { type: 'button', style: S.btn, onClick: () => void openPath('.') }, t.openFolder),
              pathSaved ? h('span', { style: { ...S.toolWhat, color: C.ok, marginTop: 0 } }, t.pathSaved) : null,
            ),
            h('div', { style: { height: 1, background: C.line, margin: '16px 0 14px' } }),
            h('div', { style: S.toolWhat }, t.highlightLabel),
            h(
              'div',
              { style: { display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 } },
              h('input', {
                type: 'color',
                value: colorDraft,
                style: {
                  width: 46,
                  height: 28,
                  padding: 0,
                  border: '1px solid ' + C.line2,
                  borderRadius: 8,
                  background: 'transparent',
                  cursor: 'pointer',
                },
                onChange: (event) => setColorDraft(event.target.value),
              }),
              h('span', { style: { ...S.toolWhat, marginTop: 0, fontVariantNumeric: 'tabular-nums' } }, colorDraft),
              h(
                'span',
                {
                  style: {
                    background: colorDraft,
                    color: '#101418',
                    borderRadius: 3,
                    padding: '0 3px',
                    fontSize: 11.5,
                  },
                },
                '预览',
              ),
              h('div', { style: { flex: 1 } }),
              h('button', { type: 'button', style: S.btnSm, onClick: () => { setColorDraft('#ffd54a'); void saveHighlight('#ffd54a') } }, t.resetColor),
              h('button', { type: 'button', style: S.btnSm, onClick: () => void saveHighlight(colorDraft) }, t.save),
            ),
          )
        : null

      const viewer = viewing
        ? h(
            'div',
            { style: S.overlay, onClick: () => setViewerIndex(-1) },
            h(
              'div',
              { style: S.viewerBar, onClick: (event) => event.stopPropagation(), onMouseDown: (event) => event.stopPropagation() },
              h(
                'button',
                { type: 'button', style: S.viewerBtn, title: t.zoomOut, onClick: () => setZoom((z) => Math.max(0.4, z / 1.25)) },
                '−',
              ),
              h(
                'span',
                { style: { ...S.viewerBtn, cursor: 'default', minWidth: 52, textAlign: 'center' } },
                Math.round(zoom * 100) + '%',
              ),
              h(
                'button',
                { type: 'button', style: S.viewerBtn, title: t.zoomIn, onClick: () => setZoom((z) => Math.min(8, z * 1.25)) },
                '+',
              ),
              h(
                'button',
                {
                  type: 'button',
                  style: S.viewerBtn,
                  onClick: () => {
                    setZoom(1)
                    setPan({ x: 0, y: 0 })
                  },
                },
                t.actual,
              ),
              h(
                'button',
                {
                  type: 'button',
                  style: S.viewerBtn,
                  title: t.rawHint,
                  onClick: () => void openPath(viewing.path),
                },
                t.raw,
              ),
              h('button', { type: 'button', style: S.viewerBtn, onClick: () => setToolsOpen((open) => !open) }, t.tools),
              h('button', { type: 'button', style: S.viewerBtn, onClick: () => setViewerIndex(-1), title: t.close }, '×'),
            ),
            h(
              'div',
              {
                ref: stageRef,
                style: S.stage,
                onClick: (event) => event.stopPropagation(), onMouseDown: (event) => event.stopPropagation(),
                onPointerDown: onStageDown,
                onPointerMove: onStageMove,
                onPointerUp: onStageUp,
                onPointerCancel: onStageUp,
                onDoubleClick: () => setZoom((z) => (z === 1 ? 2 : 1)),
              },
              h('img', {
                src: fileUrl(viewing.path),
                alt: viewing.name,
                draggable: false,
                style: {
                  ...S.stageImg,
                  transform: 'translate3d(' + pan.x + 'px,' + pan.y + 'px,0) scale(' + zoom + ')',
                },
              }),
            ),
            h(
              'div',
              { style: S.viewerCap, onClick: (event) => event.stopPropagation(), onMouseDown: (event) => event.stopPropagation() },
              h('span', null, viewing.name),
              h('span', { style: S.chip }, viewing.from),
              h('span', null, t.viewerHint),
            ),
          )
        : null

      const folderModal = folderFor
        ? h(
            'div',
            { style: S.modalWrap, onMouseDown: () => setFolderFor(null) },
            h(
              'div',
              { style: S.modal, onClick: (event) => event.stopPropagation(), onMouseDown: (event) => event.stopPropagation() },
              h('div', { style: S.modalTitle }, t.folderTitle + (folderFor.parent ? ' · ' + folderFor.parent : '')),
              h('input', {
                value: folderName,
                placeholder: t.folderPlaceholder,
                style: { ...S.input, width: '100%', marginBottom: 12 },
                onChange: (event) => setFolderName(event.target.value),
                onKeyDown: (event) => {
                  if (event.key === 'Enter') void createFolder(folderFor.parent, folderName)
                },
              }),
              opError ? h('div', { style: { ...S.errBox, marginBottom: 10 } }, opError) : null,
              h(
                'div',
                { style: S.modalActions },
                h('button', { type: 'button', style: S.btn, onClick: () => setFolderFor(null) }, t.cancel),
                h('button', { type: 'button', style: S.primaryBtn, onClick: () => void createFolder(folderFor.parent, folderName) }, t.create),
              ),
            ),
          )
        : null

      const moveModal = moveFor
        ? h(
            'div',
            { style: S.modalWrap, onMouseDown: () => setMoveFor(null) },
            h(
              'div',
              { style: S.modal, onClick: (event) => event.stopPropagation(), onMouseDown: (event) => event.stopPropagation() },
              h('div', { style: S.modalTitle }, t.moveTitle + ' · ' + moveFor),
              h(
                'select',
                {
                  value: moveTo,
                  style: { ...S.input, width: '100%', marginBottom: 12, cursor: 'pointer' },
                  onChange: (event) => setMoveTo(event.target.value),
                },
                h('option', { value: '' }, '— ' + t.moveRoot + ' —'),
                folderOptions
                  .filter((rel) => rel !== moveFor && !rel.startsWith(moveFor + '/'))
                  .map((rel) => h('option', { key: rel, value: rel }, rel)),
              ),
              opError ? h('div', { style: { ...S.errBox, marginBottom: 10 } }, opError) : null,
              h(
                'div',
                { style: S.modalActions },
                h('button', { type: 'button', style: S.btn, onClick: () => setMoveFor(null) }, t.cancel),
                h('button', { type: 'button', style: S.primaryBtn, onClick: () => void moveCourse(moveFor, moveTo) }, t.moveTo),
              ),
            ),
          )
        : null

      const deleteModal = deleteFor
        ? h(
            'div',
            { style: S.modalWrap, onMouseDown: () => setDeleteFor(null) },
            h(
              'div',
              { style: S.modal, onClick: (event) => event.stopPropagation(), onMouseDown: (event) => event.stopPropagation() },
              h('div', { style: S.modalTitle }, t.deleteTitle + ' · ' + deleteFor.name),
              h('div', { style: { ...S.modalBody, whiteSpace: 'pre-wrap' } }, t.deleteBody + '\n' + deleteFor.rel),
              opError ? h('div', { style: { ...S.errBox, marginBottom: 10 } }, opError) : null,
              h(
                'div',
                { style: S.modalActions },
                h('button', { type: 'button', style: S.btn, onClick: () => setDeleteFor(null) }, t.cancel),
                h(
                  'button',
                  {
                    type: 'button',
                    style: { ...S.primaryBtn, background: C.err, borderColor: C.err },
                    onClick: () => void trashCourse(deleteFor.rel),
                  },
                  t.deleteItem,
                ),
              ),
            ),
          )
        : null

      const rootAbs = (pathInfo && pathInfo.root) || (catalog && catalog.root) || ''

      const menuNode = menu
        ? h(
            'div',
            {
              style: {
                position: 'fixed',
                left: menu.x,
                top: menu.y,
                zIndex: 90,
                minWidth: 168,
                padding: 6,
                borderRadius: 10,
                border: '1px solid ' + C.line2,
                background: C.layer1,
                boxShadow: '0 16px 40px rgba(0,0,0,0.45)',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              },
              onMouseDown: (event) => event.stopPropagation(),
            },
            h(
              'button',
              {
                type: 'button',
                style: { ...S.btnSm, justifyContent: 'flex-start', border: '1px solid transparent', background: 'transparent' },
                onClick: () => {
                  setRenameFor(menu.node.rel)
                  setRenameDraft(menu.node.name)
                  setMenu(null)
                },
              },
              t.rename,
            ),
            menu.node.type === 'course'
              ? h(
                  'button',
                  {
                    type: 'button',
                    style: { ...S.btnSm, justifyContent: 'flex-start', border: '1px solid transparent', background: 'transparent' },
                    onClick: () => {
                      const rel = menu.node.rel
                      setMenu(null)
                      openSession(
                        '请在课程 `' + rootAbs + '\\' + rel.replace(/\//g, '\\') + '` 里继续做内容：先读它的 README，再按导师模式的规矩补教程/成品图/工程。',
                      )
                    },
                  },
                  t.askMentor,
                )
              : null,
            h(
              'button',
              {
                type: 'button',
                className: 'dm-danger',
                style: { ...S.btnSm, justifyContent: 'flex-start' },
                onClick: () => {
                  const node = menu.node
                  setMenu(null)
                  setDeleteFor({
                    rel: node.rel,
                    name: node.type === 'course' ? node.lesson?.title || node.name : node.name,
                    folder: node.type === 'folder',
                  })
                },
              },
              t.deleteItem,
            ),
          )
        : null

      const renameModal = renameFor
        ? h(
            'div',
            { style: S.modalWrap, onMouseDown: () => setRenameFor(null) },
            h(
              'div',
              { style: S.modal, onMouseDown: (event) => event.stopPropagation() },
              h('div', { style: S.modalTitle }, t.rename + ' · ' + renameFor),
              h('input', {
                value: renameDraft,
                placeholder: t.renamePh,
                style: { ...S.input, width: '100%', marginBottom: 12 },
                onChange: (event) => setRenameDraft(event.target.value),
                onKeyDown: (event) => {
                  if (event.key === 'Enter') void renameNode(renameFor, renameDraft)
                },
              }),
              opError ? h('div', { style: { ...S.errBox, marginBottom: 10 } }, opError) : null,
              h(
                'div',
                { style: S.modalActions },
                h('button', { type: 'button', style: S.btn, onClick: () => setRenameFor(null) }, t.cancel),
                h('button', { type: 'button', style: S.primaryBtn, onClick: () => void renameNode(renameFor, renameDraft) }, t.save),
              ),
            ),
          )
        : null

      const newLessonModal = newLessonFor
        ? h(
            'div',
            { style: S.modalWrap, onMouseDown: () => setNewLessonFor(null) },
            h(
              'div',
              { style: S.modal, onMouseDown: (event) => event.stopPropagation() },
              h('div', { style: S.modalTitle }, t.newLesson + (newLessonFor.parent ? ' · ' + newLessonFor.parent : '')),
              h('input', {
                value: lessonDraft,
                placeholder: t.lessonDraftPh,
                style: { ...S.input, width: '100%', marginBottom: 12 },
                onChange: (event) => setLessonDraft(event.target.value),
                onKeyDown: (event) => {
                  if (event.key === 'Enter') void createLesson(newLessonFor.parent, lessonDraft)
                },
              }),
              opError ? h('div', { style: { ...S.errBox, marginBottom: 10 } }, opError) : null,
              h(
                'div',
                { style: S.modalActions },
                h('button', { type: 'button', style: S.btn, onClick: () => setNewLessonFor(null) }, t.cancel),
                h('button', { type: 'button', style: S.primaryBtn, onClick: () => void createLesson(newLessonFor.parent, lessonDraft) }, t.create),
              ),
            ),
          )
        : null

      const docModal = docEditor
        ? h(
            'div',
            { style: S.modalWrap, onMouseDown: () => setDocEditor(null) },
            h(
              'div',
              {
                style: { ...S.modal, width: 1040, maxWidth: '94%' },
                onMouseDown: (event) => event.stopPropagation(),
                onKeyDown: (event) => {
                  if (event.key === 'Escape') setDocEditor(null)
                  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
                    event.preventDefault()
                    void saveDoc()
                  }
                },
              },
              h(
                'div',
                { style: { ...S.toolsHead, marginBottom: 10 } },
                h('span', { style: S.toolsTitle }, '✎ ' + docEditor.name),
                h(
                  'span',
                  { style: { fontSize: 11, color: C.dim, marginRight: 'auto', marginLeft: 10 } },
                  docEditor.text.length + ' 字符 · 右栏是实时预览',
                ),
                h('button', { type: 'button', style: S.btnSm, onClick: () => setDocEditor(null) }, t.cancel),
                h('button', { type: 'button', style: S.primaryBtn, onClick: () => void saveDoc() }, t.save + ' (Ctrl+S)'),
              ),
              h(
                'div',
                { style: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 } },
                ...[
                  ['H1', '标题', '# ', '', '标题'],
                  ['H2', '小标题', '## ', '', '小标题'],
                  ['B', '粗体', '**', '**', '重点'],
                  ['LIST', '列表', '- ', '', '条目'],
                  ['NUM', '编号', '1. ', '', '步骤'],
                  ['CODE', '代码块', '```gdscript\n', '\n```', 'extends Node'],
                  ['TABLE', '表格', '| 列1 | 列2 |\n|---|---|\n| 值1 | 值2 |\n', '', ''],
                  ['IMG', '图片', '![](out/', ')', '文件名.png'],
                  ['LINK', '链接', '[', '](https://)', '说明'],
                ].map(([key, label, before, after, holder]) =>
                  h(
                    'button',
                    {
                      key,
                      type: 'button',
                      style: S.btnSm,
                      onClick: () => insertSnippet(before, after, holder),
                    },
                    label,
                  ),
                ),
              ),
              h(
                'div',
                { style: { display: 'flex', gap: 12, alignItems: 'stretch', minHeight: 420 } },
                h('textarea', {
                  ref: docRef,
                  value: docEditor.text,
                  style: {
                    flex: 1,
                    minWidth: 0,
                    padding: 12,
                    borderRadius: 10,
                    border: '1px solid ' + C.line2,
                    background: C.layer2,
                    color: C.text,
                    font: '13px/1.75 Consolas, "Microsoft YaHei", monospace',
                    resize: 'none',
                  },
                  onChange: (event) => setDocEditor({ ...docEditor, text: event.target.value }),
                }),
                h(
                  'div',
                  {
                    style: {
                      flex: 1,
                      minWidth: 0,
                      maxHeight: 460,
                      overflowY: 'auto',
                      padding: '2px 12px',
                      borderRadius: 10,
                      border: '1px solid ' + C.line,
                      background: C.layer1,
                    },
                  },
                  h('div', { style: S.md }, renderMarkdown(docEditor.text, lesson ? lesson.dir : '', lesson ? lesson.images : [], docEditor.name)),
                ),
              ),
              opError ? h('div', { style: { ...S.errBox, marginTop: 10 } }, opError) : null,
            ),
          )
        : null
      const purgeModal = purgeFor
        ? h(
            'div',
            { style: S.modalWrap, onMouseDown: () => setPurgeFor(null) },
            h(
              'div',
              { style: S.modal, onMouseDown: (event) => event.stopPropagation() },
              h('div', { style: S.modalTitle }, t.purgeConfirm),
              h(
                'div',
                { style: { ...S.modalBody, lineHeight: 1.7 } },
                h('div', { style: { marginBottom: 6 } }, purgeFor.name),
                h('div', { style: { color: C.dim, fontSize: 11.5 } }, t.purgeWarn),
              ),
              h(
                'div',
                { style: S.modalActions },
                h('button', { type: 'button', style: S.btn, onClick: () => setPurgeFor(null) }, t.cancel),
                h(
                  'button',
                  {
                    type: 'button',
                    style: { ...S.primaryBtn, background: C.err, borderColor: C.err },
                    onClick: async () => {
                      const target = purgeFor
                      setPurgeFor(null)
                      if (target.kind === 'course') await purgeItem(target.id)
                      else await purgeFileItem(target.id)
                    },
                  },
                  t.purge,
                ),
              ),
            ),
          )
        : null
      const removeModal = removeFor
        ? h(
            'div',
            { style: S.modalWrap, onMouseDown: () => setRemoveFor(null) },
            h(
              'div',
              { style: S.modal, onMouseDown: (event) => event.stopPropagation() },
              h('div', { style: S.modalTitle }, t.removeConfirm + ' · ' + removeFor.name),
              h('div', { style: { ...S.modalBody } }, removeFor.path),
              opError ? h('div', { style: { ...S.errBox, marginBottom: 10 } }, opError) : null,
              h(
                'div',
                { style: S.modalActions },
                h('button', { type: 'button', style: S.btn, onClick: () => setRemoveFor(null) }, t.cancel),
                h(
                  'button',
                  {
                    type: 'button',
                    style: { ...S.primaryBtn, background: C.err, borderColor: C.err },
                    onClick: () => void doRemove(),
                  },
                  t.removeItem,
                ),
              ),
            ),
          )
        : null

      const undoBar = undoRemove
        ? h(
            'div',
            {
              style: {
                position: 'fixed',
                left: 24,
                bottom: 24,
                zIndex: 95,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 12px',
                borderRadius: 10,
                border: '1px solid ' + C.line2,
                background: C.layer1,
                boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
                fontSize: 12,
              },
            },
            h('span', null, t.removed + ' ' + undoRemove.name + (undoRemove.count ? '（' + undoRemove.count + ' 项）' : '')),
            h('button', { type: 'button', style: S.btnSm, onClick: () => void undoLatest() }, t.undo),
            h('button', { type: 'button', style: { ...S.btnSm, width: 20, padding: 0 }, onClick: () => setUndoRemove(null) }, Ic.close(11)),
          )
        : null
      const dangerCss =
        '.dm-danger{color:var(--dsw-alias-label-secondary);border-color:var(--dsw-alias-border-l2);background:transparent;' +
        'transition:color .12s,border-color .12s,background .12s}' +
        '.dm-danger:hover{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary);background:rgba(255,92,92,0.10)}'

      return h(
        'div',
        { style: S.root, onMouseDown: () => menu && setMenu(null) },
        h('style', null, dangerCss),
        header,
        body,
        toolsCard,
        toolboxCard,
        settingsCard,
        folderModal,
        moveModal,
        deleteModal,
        renameModal,
        newLessonModal,
        docModal,
        removeModal,
        purgeModal,
        menuNode,
        undoBar,
        viewer,
        installModal,
        installResultModal,
        rawModal,
      )
    }

    /* ------------------------------------------------------------- 注册 */
    function apply(ctx) {
      let workspaceApi = null
      const openSession = (prompt) => {
        try {
          workspaceApi?.startSession?.(undefined, { prompt })
        } catch (err) {
          console.warn('[dsh-teach-tomake] startSession failed', err)
        }
      }
      ctx.inject(['uiWorkspace'], (c) => {
        workspaceApi = c.uiWorkspace
        return () => {
          workspaceApi = null
        }
      })

      ctx.inject(['locale'], (c) => {
        const sync = (snap) => {
          const active = snap && snap.active ? String(snap.active) : ''
          setLang(/^en\b/i.test(active) ? 'en' : 'zh')
        }
        try {
          sync(c.locale.getSnapshot())
          c.on('locale/change', sync)
        } catch (err) {
          console.warn('[dsh-teach-tomake] locale unavailable', err)
        }
      })

      ctx.slots.inject('sidebar.panellist', () =>
        ctx.slots.register({ name: 'sidebar.panellist', id: PANEL, order: 4, label: () => (STR[langState.value] || STR.zh).panel }, MentorIcon),
      )

      // 输入框上方的小胶囊：和面板里的开关一样，只切模式，不跳转页面
      function MentorPill(props) {
        const modeInfo = useMode()
        const globalOn = modeInfo && modeInfo.on
        const scope = (modeInfo && modeInfo.scope) || 'global'
        const sessions = (modeInfo && modeInfo.sessions) || []
        const sid = currentSessionId(props)
        // 面板（main 槽）可能拿不到 sessionId，这里把胶囊看到的会话 id 发布出去
        try {
          window.__dmSessionId = sid || ''
        } catch {
          // 忽略
        }
        // 仅本对话时：只有本会话在名单里才算开着；没开过的新对话默认关
        const on = scope === 'session' ? Boolean(sid && sessions.includes(sid)) : globalOn
        const text = STR[langState.value] || STR.zh
        // 纯开关：只切模式，不跳转任何页面；默认几乎隐形，悬浮才显出边框
        const css =
          '.dm-pill{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 7px;margin-right:10px;' +
          'border:1px solid transparent;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);' +
          'opacity:.6;cursor:pointer;font:inherit;font-size:10px;line-height:16px;pointer-events:auto;position:relative;z-index:5;' +
          'flex:0 0 auto;min-width:max-content;white-space:nowrap;flex-shrink:0;' +
          'transition:opacity .12s,border-color .12s,background .12s}' +
          '.dm-pill:hover{opacity:1;border-color:var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}' +
          '.dm-pill[data-on="true"]{opacity:1;color:var(--dsw-alias-state-success-primary)}' +
          '.dm-dot{width:5px;height:5px;border-radius:999px;background:currentColor;opacity:.75;flex:0 0 auto}' +
          '.dm-pill .dm-tag{white-space:nowrap;flex:0 0 auto}'
        return h(
          React.Fragment,
          null,
          h('style', { key: 's' }, css),
          h(
            'button',
            {
              key: 'b',
              type: 'button',
              className: 'dm-pill',
              'data-on': on ? 'true' : 'false',
              title:
                (on ? text.composerOn : text.composerOff) +
                ' · ' +
                (scope === 'session' ? text.scopeSession : text.scopeGlobal) +
                '（右键切换范围）',
              onClick: () => {
                // 仅本对话 + 拿不到会话 id 时，默认当成「给这个对话打开」
                const next = scope === 'session' && !sid ? true : !on
                void setMode(next, { scope, sessionId: sid })
              },
              onContextMenu: (event) => {
                event.preventDefault()
                void setMode(true, {
                  scope: scope === 'session' ? 'global' : 'session',
                  sessionId: sid,
                  scopeOnly: true,
                })
              },
            },
            h('span', { className: 'dm-dot', key: 'd' }),
            text.composer,
            scope === 'session'
              ? h('span', { key: 'sc', className: 'dm-tag', style: { opacity: 0.75, marginLeft: 2 } }, '·' + text.scopeSessionShort)
              : null,
          ),
        )
      }
      ctx.slots.inject('conversation.composer.dock', () =>
        ctx.slots.register({ name: 'conversation.composer.dock', id: 'dev-mentor-pill', order: 30 }, MentorPill),
      )

      ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: PANEL }, () => h(GuardedPanel, { openSession })))
    }

    return { inject: ['slots'], apply }
  },
})