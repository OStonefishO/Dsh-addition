# install.ps1 — 把本仓库的插件装进当前 dsh profile（Windows 本地开发路径）
#
# 为什么需要这个脚本：
#   本机 profile 里有一个 `file:./node_modules/Xsdsh-purge` 依赖，pnpm 每次安装都会
#   尝试重新注入它，而那个目录正被运行中的 dsh 占用 → EPERM rename 失败。
#   所以这里直接建目录联接（junction），再让 profile 的 bundle 列表认领它。
#
# 用法：
#   powershell -ExecutionPolicy Bypass -File scripts/install.ps1
#   powershell -ExecutionPolicy Bypass -File scripts/install.ps1 -Profile desktop
param(
    [string]$Profile = "desktop"
)

$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent $PSScriptRoot
$profileDir = Join-Path $env:USERPROFILE ".dsh\profiles\$Profile"
$nm = Join-Path $profileDir "node_modules"

if (-not (Test-Path $profileDir)) { throw "profile 不存在：$profileDir" }
if (-not (Test-Path $nm)) { New-Item -ItemType Directory -Force -Path $nm | Out-Null }

$plugins = Get-ChildItem (Join-Path $repo "plugins") -Directory
foreach ($p in $plugins) {
    $pkg = Join-Path $p.FullName "package.json"
    if (-not (Test-Path $pkg)) { Write-Host "skip $($p.Name)（没有 package.json）"; continue }

    $link = Join-Path $nm $p.Name
    if (Test-Path $link) {
        $item = Get-Item $link -Force
        if ($item.LinkType -eq "Junction") {
            $item.Delete()          # 只删链接，不动仓库里的源目录
            Write-Host "unlink  $($p.Name)（旧的）"
        } else {
            throw "$link 已存在且不是 junction，先手动处理"
        }
    }
    New-Item -ItemType Junction -Path $link -Target $p.FullName | Out-Null
    Write-Host "linked  $($p.Name)  ->  $($p.FullName)"
}

Write-Host ""
Write-Host "接下来在 DSH 里做两步（插件页或直接对 agent 说）："
Write-Host "  1) plugin_manager set_bundle    -target dsh-teach-tomake -enabled true"
Write-Host "     —— 让 profile 认领这个 bundle（会重建组合，app 可能重启一次）"
Write-Host "  2) 刷新 Web GUI 页面（Ctrl+R）"
Write-Host ""
Write-Host "验证："
Write-Host "  · 侧栏出现「开发者导师」"
Write-Host "  · 新建会话的模式下拉里出现「开发者导师模式」"
Write-Host "  · GET http://127.0.0.1:<端口>/teach/api/mode 返回 {`"on`":...}"
