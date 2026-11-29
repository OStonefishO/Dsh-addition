# dsh-mentor-preset · 开发者导师模式（agent preset）

在新建会话的「模式」下拉里多一项 **开发者导师模式**。选它建会话，工具与标准模式一致，
差别是 persona 里写死了导师模式的四条交付规矩：

1. 界面问题 → 真实截图 + 红圈 + 编号图例
2. 代码问题 → 带编号的代码卡 + 字段表（含「调大调小会怎样」）
3. 引擎问题 → 可照着点的操作步骤 + 公式
4. 最后一律真跑一遍并截图，没跑过不说完成

外加归档约定：`D:\导师模式\0XX-主题\`（`out\` 成品、`shots\` 原图、`tools.json` 工具清单）。

## 安装

```powershell
# 1) 链进 profile
New-Item -ItemType Junction `
  -Path "$env:USERPROFILE\.dsh\profiles\desktop\node_modules\dsh-mentor-preset" `
  -Target "D:\DSH-addition\plugins\dsh-mentor-preset"

# 2) 让 profile 认领这个 bundle（dsh 里用 plugin_manager set_bundle，target = dsh-mentor-preset）
```

装完重启 dsh（或等它自己重启），新建会话时模式下拉里就有「开发者导师模式」。

## 结构

```
package.json          dsh.bundle.patch 指向 cordis.patch.yml
cordis.patch.yml      insert: preset-mentor（@deepseek-ai/dsh-agent-preset 的一条声明）
icon.svg              学士帽图标
```

`config.plugins` 与 `standard` 预设同源（去掉 plan-mode 与 bash），这样导师模式下
读写文件、搜索、跑命令、起子智能体、装插件这些能力都在。
