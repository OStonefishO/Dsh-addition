# dsh-teach-tomake · 开发者导师模式

> DeepSeek Harness（dsh）插件：侧栏常驻入口 + 课程复盘页 + 「开发者导师模式」preset。
> 仓库：[OStonefishO/Dsh-addition](https://github.com/OStonefishO/Dsh-addition)

## 一个包装两样东西

`cordis.patch.yml` 里是两条声明，装这一个 bundle 就都生效：

| 行 | 作用 |
|---|---|
| `dsh-teach-tomake` | 插件本体：侧栏入口 + 复盘页 + 一组 HTTP 接口 |
| `preset-mentor` | 「开发者导师模式」agent preset：新建会话的模式下拉里多一项，persona 写死导师四件套规矩 |

安装：

```powershell
powershell -ExecutionPolicy Bypass -File scripts\install.ps1     # 建 junction
plugin_manager set_bundle -target dsh-teach-tomake -enabled true  # 在 dsh 里执行
```

## 它做什么

| 半边 | 干什么 |
|---|---|
| Host（`index.js`） | 把课程仓库（默认 `D:\导师模式`）变成接口：`/teach/api/lessons`、`/teach/file?p=`、`/teach/api/toolbox`、`/teach/api/config`、`/teach/api/mode`、`/teach/api/open`、`/teach/api/pick` |
| Client（`client.js`） | 侧栏图标（学士帽）+ 主区域复盘页 + 输入框上方的模式开关胶囊 |

侧栏入口会一直显示；点进去就是「我这次又学了什么」的清单：

- 左栏是**目录树**：文件夹可嵌套、可折叠，层级按 16px 缩进；课程/文件夹都能**拖拽**改父子级（拖到文件夹 = 移进去，拖到空白 = 回根目录）
- 顶栏「＋ 新建文件夹」「回收站 (n)」；文件行尾 ＋ 建子文件夹、课程行尾 ↦ 选目标移动、🗑 进回收站
- 右栏三页签：**教程**（md 渲染，表格/代码块/图片都在）、**成品图**（标注图、代码卡）、**工程**（目录、文档、标注源文件）
- 标签行右侧是**搜索框**：搜课程名 / 文件名 / md 正文，命中词按设置里的颜色高亮；点结果或按回车跳过去，搜索词留在框里，清空即取消高亮
- 全部图标是描边 SVG（不用 emoji），按钮统一 28 / 22 / 26 三档高度
- 成品图点一下就是全屏看图：滚轮缩放、拖动平移、双击 2×、`+`/`-`/`1:1`、`Esc` 关闭；右上角「原图」直接开原文件
- 顶栏「工具」是独立小窗：读课程根目录的 `tools.json`，列出这门课用了哪些工具、各自干什么
- 顶栏「设置」里能改**归档文件夹**：改完立刻切到新位置，并写进 `~\.dsh\dsh-teach-tomake.json`（`root` 字段，导师会话也读这个值）
- 顶栏「工具箱」可以自己加减导师能用的工具：打名字、**或者点「选择文件…」/「选择文件夹…」直接挑一个路径**；勾选即保存到 `<归档文件夹>\toolbox.json`；缺依赖的工具会标「未安装」，点一下弹确认框，确认后开一个新会话让导师去装
- 每个自定义工具都能点 **✎ 写描述**（用途 / 怎么调用）。写完后会被拼进 system prompt 的一段「主人给导师挑的工具箱」，导师每次回答都看得到——说到某个工具时按描述里的调用方式来用
  - 数据结构：`toolbox.json` 的 `notes: { <工具 id 或路径>: "描述" }`，老格式（纯字符串数组）照样能读
  - 自检：`GET /teach/api/toolbox` 返回 `promptRegistered: true` 和 `promptText`（就是实际注入的那段文字）
- 「工程」页签是活的：点文件夹 = 资源管理器打开；点 md = 面板内切到那篇；点 json/其它 = 弹窗看原文；`↗` = 系统默认程序打开
- 输入框上方还有一枚「导师」小胶囊：**这是模式开关**（不是跳转）。开 = 绿点 + 绿字，关 = 灰点 + 灰字；点一下立刻切换，不离开当前对话
- 面板左栏顶部也有同一个「模式」开关，两处联动、状态一致
- 开关打开时，Host 会给每一次模型请求注入一段「开发者导师模式」说明（四件套 + 归档约定）；关掉即卸载。状态持久化在 `~\.dsh\dsh-teach-tomake.json` 的 `mode` 字段

## 目录约定

```
D:\导师模式\
├── README.md            课程索引
└── 001-<主题>\
    ├── tools.json       这门课用到的工具：[{"name","what"}]
    ├── out\             成品：标注图、代码卡、教程 md
    ├── shots\           原始截图
    └── <工程目录>\      可运行工程
```

开新一课：

```powershell
& "C:\Users\MECHREVO\.dsh\skills\dev-mentor\tools\mklesson.ps1" -Name "Godot-二段跳"
```

## 安装

```bash
git clone https://github.com/OStonefishO/Dsh-addition.git
# 用 dsh 的插件安装器指向本地目录（本机路径示例）
#   plugins/dsh-teach-tomake
```

或者用 curl 装进 profile 后重启 dsh（Web GUI 的客户端模块在重启后加载新一代代码）。

## 配置

`cordis.patch.yml` 里的 `root` 只是**默认值**：

```yaml
config:
  root: 'D:\导师模式'
```

面板「设置 → 归档文件夹」保存的值优先，写在 `~\.dsh\dsh-teach-tomake.json`：

```json
{ "root": "D:\\导师模式", "updatedAt": "2026-11-29T…" }
```

优先级：设置文件 > patch 的 `root` > 内置默认。

## 接口

| 路径 | 返回 |
|---|---|
| `GET /teach/api/lessons` | 课程树 + 回收站 + README 索引 |
| `GET /teach/api/search?q=` | 标题 / 文件名 / 正文命中（≤40 条，带片段） |
| `POST /teach/api/folder` | 新建文件夹 `{parent, name}` |
| `POST /teach/api/move` | 移动 `{from, to}`（`to` 为空 = 根目录） |
| `POST /teach/api/trash` / `restore` / `purge` | 回收站：进站 / 还原 / 永久删除 |
| `GET /teach/api/config` | `{ root, defaultRoot, exists, configFile, highlightColor }` |
| `POST /teach/api/config` | 保存 `{ root }` 或 `{ highlightColor }` |
| `GET/POST /teach/api/toolbox` | 工具箱读写 |
| `GET/POST /teach/api/mode` | 导师模式开关；GET 里 `registered` 表示提示段当前是否挂在 system prompt 上 |
| `POST /teach/api/pick` | 弹系统选择框（`{kind:"file"\|"dir"}`），返回选中路径；`{dryRun:true}` 只验证不弹窗 |
| `POST /teach/api/open` | 用资源管理器 / 默认程序打开课程里的路径 |

## License

MIT