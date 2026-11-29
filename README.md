# Dsh-addition

DeepSeek Harness（dsh）的 **插件合集**。一个仓库放所有自制插件，每个插件在自己的目录里自带 `package.json` + `cordis.patch.yml`，可以直接被 dsh 的插件安装器指向。

## 插件清单

| 插件 | 目录 | 一句话 |
|---|---|---|
| `dsh-teach-tomake` | [`plugins/dsh-teach-tomake`](plugins/dsh-teach-tomake) | 开发者导师：侧栏入口 + 课程复盘页（看图 / 工具 / 工具箱 / 工程可点开） |
| `dsh-mentor-preset` | [`plugins/dsh-mentor-preset`](plugins/dsh-mentor-preset) | 开发者导师模式（agent preset）：新建会话的模式下拉里多一项 |

## 目录结构

```
Dsh-addition/
├── plugins/
│   ├── dsh-teach-tomake/
│   │   ├── package.json        dsh.bundle.patch + dsh.client 声明
│   │   ├── cordis.patch.yml    往 profile roster 插一行
│   │   ├── index.js            Host 半边（Node）
│   │   ├── client.js           Client 半边（浏览器，React + slot）
│   │   ├── locale/{zh,en}.json 插件元信息（标题 / 描述）
│   │   ├── icon.svg            插件图标
│   │   └── README.md
│   └── dsh-mentor-preset/
│       ├── package.json        dsh.bundle.patch
│       ├── cordis.patch.yml    preset-mentor 声明（persona + 标准工具集）
│       ├── icon.svg
│       └── README.md
├── scripts/install.ps1
├── LICENSE
└── README.md
```

## 安装任意一个插件

### 正常路径

1. 克隆本仓库到本地：`git clone https://github.com/OStonefishO/Dsh-addition.git`
2. 用 dsh 的插件安装器（`plugin_manager` / `dsh plugin add`）指向 `plugins/<插件名>` 这个目录
3. 安装后确认 `application: applied`，再刷新 Web GUI 看侧栏

### 本机遇到 pnpm EPERM 时（Windows）

profile 里若存在 `file:./node_modules/<某插件>` 这类依赖，pnpm 每次安装都会尝试重新注入它，
而目录被运行中的 dsh 占用会报 `EPERM rename`。此时用目录联接绕过：

```powershell
pwsh -File scripts/install.ps1                 # 给 plugins/ 下每个插件建 junction
pwsh -File scripts/install.ps1 -Only dsh-teach-tomake
```

然后在 dsh 里用 `plugin_manager set_bundle` 认领；改了插件代码后用
`set_plugin -target include:<包名> -enabled false` 再 `true` 触发重新加载。

## 约定

- 插件名一律 `dsh-` 前缀，小写，可连字符。
- 每个插件自带 `locale/zh.json`、`locale/en.json` 和一张 64×64 的 `icon.svg`。
- Host 半边只注册资源（route / tool / slot 数据），不写用户配置文件。
- Client 半边只用 host 的 theme token（`--dsw-alias-*`）上色，保证明暗两套主题都对。

## License

MIT © OStonefishO
