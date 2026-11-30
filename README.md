# DSH-addition

给 [DeepSeek Harness](https://github.com/deepseek-ai)（DSH）加东西的开源仓。MIT。

## 插件

| 插件 | 目录 | 一句话 |
|---|---|---|
| `dsh-teach-tomake` | [`plugins/dsh-teach-tomake`](plugins/dsh-teach-tomake) | 开发者导师：**一个包两用** —— 侧栏课程复盘页（看图 / 工具 / 工具箱 / 设置）+ 「开发者导师模式」这个 agent preset |

> 之前分成 `dsh-teach-tomake` + `dsh-mentor-preset` 两个包，安装和维护都要来两遍；
> 现在 preset 直接写在插件的 `cordis.patch.yml` 里，**装一个 bundle，两样一起生效**。

## 装它

### 方式 1 · 让 DSH 自己装（任何机器，推荐）

在 DSH 的新会话里说：

```
从这个目录安装插件：<仓库路径>\plugins\dsh-teach-tomake
```

agent 会调用 `plugin_manager install_bundle`，把包装进当前 profile 的 `node_modules`
并写进 `dsh.profile.bundles`，然后自动重启一次。

也可以直接用插件页的「从路径安装」，指向同一个目录。

> 已知问题：如果 profile 里有 `file:` 依赖被运行中的 dsh 占用（本机就是这种），
> pnpm 会报 `EPERM … rename`。这时改用方式 2。

### 方式 2 · Windows 本地开发（本机在用这套）

```powershell
git clone <repo> D:\DSH-addition
powershell -ExecutionPolicy Bypass -File D:\DSH-addition\scripts\install.ps1
```

脚本会建一个 **junction**：`%USERPROFILE%\.dsh\profiles\desktop\node_modules\dsh-teach-tomake -> 仓库里的插件目录`
（改代码不用重装，刷新页面就是最新）。

然后在 DSH 里：

```
plugin_manager set_bundle -target dsh-teach-tomake -enabled true
```

再刷新 Web GUI（Ctrl+R）。

### 装完应该看到

| 检查项 | 期望 |
|---|---|
| 侧栏 | 多出「开发者导师」入口 |
| 新建会话 → 模式下拉 | 多出「开发者导师模式」（红圈标注图 / 逐字段代码卡 / 操作步骤 / 跑通截图） |
| 输入框上方 | 一枚灰绿色「导师」小胶囊（模式开关） |
| `GET /teach/api/mode` | `{"on":false,"root":"D:\\导师模式","registered":false}` |

### 改完代码怎么生效

| 改的是 | 怎么让它生效 |
|---|---|
| `client.js`（界面） | 刷新页面 Ctrl+R |
| `index.js`（Host 路由） | `plugin_manager set_plugin -target include:dsh-teach-tomake -enabled false` 再 `true` |
| `cordis.patch.yml`（patch / preset） | `plugin_manager set_bundle -target dsh-teach-tomake -enabled true`（会重建组合，app 重启） |

### 卸载

```
plugin_manager set_plugin -target include:preset-mentor -enabled false
plugin_manager set_plugin -target include:dsh-teach-tomake -enabled false
plugin_manager remove_bundle -target dsh-teach-tomake
```

再删掉 `node_modules\dsh-teach-tomake` 这个 junction（只删链接，别删仓库）。

## 目录

```
Dsh-addition/
├── plugins/dsh-teach-tomake/
│   ├── package.json        dsh.bundle.patch + dsh.client 声明
│   ├── cordis.patch.yml    ← 一个 patch 里两行：插件本体 + preset-mentor
│   ├── index.js            Host 半边（HTTP 路由：课程索引 / 工具箱 / 设置 / 模式开关）
│   ├── client.js           Client 半边（侧栏入口 + 复盘页 + 输入框胶囊）
│   ├── icon.svg
│   └── README.md
├── scripts/install.ps1
├── CHANGELOG.md            ← 每次改动都记在这里
├── LICENSE
└── README.md
```

## 更新日志

每次改动都会写进 [CHANGELOG.md](CHANGELOG.md)（新增 / 修复 / 变更三段，最新在最上面）。
想知道某个功能是哪一版加的，直接查这个文件。

## 发布到插件市场

这个仓库自带一份**自己的插件市场索引**，DSH 的「插件市场」能直接读：

```
dist/dsh-index.json                       ← 索引（format 1，和社区市场同格式）
https://cdn.jsdelivr.net/gh/OStonefishO/Dsh-addition@<commit>/dist/dsh-index.json
```

把上面这个 jsDelivr 固定地址填进 `%USERPROFILE%\.dsh\profiles\desktop\cordis.patch.yml`：

```yaml
- {
    id: plugin-market,
    name: "@deepseek-ai/dsh-plugin-market",
    config:
      {
        indexes:
          [
            https://cdn.jsdelivr.net/gh/realguan/dsh-plugin-market@dist/dsh-index.json,
            https://cdn.jsdelivr.net/gh/OStonefishO/Dsh-addition@<commit>/dist/dsh-index.json,
          ]
      }
  }
```

关掉再打开插件市场插件（或重启 DSH）即可在「插件市场」里看到「开发者导师」。索引里登记的安装源是
`git+https://github.com/OStonefishO/Dsh-addition.git#<commit>`，用户点安装就会按该 commit 拉取。

### 发新版本时

```powershell
# 1. 改版本号 + 写 CHANGELOG
# 2. 重新生成索引（自动填 version / commit / 时间戳）
pwsh -File scripts/publish-market.ps1
# 3. 提交并推送
git add -A; git commit -m "market: v0.3.0"; git push
# 4. 用新 commit 的固定地址替换 cordis.patch.yml 里的索引 URL（jsDelivr 对分支别名有缓存）
```

> 索引字段要求：`plugins[].metadata.category` 必须在 `metadata.categories` 里声明过，
> `labels` / `sortKeys` 同理，否则市场会拒绝加载（报 `references undeclared id`）。

## 许可

MIT，见 [LICENSE](LICENSE)。
