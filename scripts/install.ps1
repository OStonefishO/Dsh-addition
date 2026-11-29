# install.ps1 — 把本仓库里的插件装进当前 dsh profile（Windows 本地开发路径）
#
# 为什么不用 `dsh plugin add`：
#   本机 profile 里有一个 `file:./node_modules/Xsdsh-purge` 依赖，pnpm 每次安装
#   都会尝试重新注入它，而那个目录正被运行中的 dsh 占用 → EPERM rename 失败。
#   所以这里直接建目录联接（junction）+ 让 profile 的 bundle 列表认领它。
#
# 用法：
#   pwsh -File scripts/install.ps1                 # 装全部
#   pwsh -File scripts/install.ps1 -Only dsh-teach-tomake
param(
    [string]$Profile = "desktop",
    [string]$Only = ""
)

$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent $PSScriptRoot
$profileDir = Join-Path $env:USERPROFILE ".dsh\profiles\$Profile"
$nm = Join-Path $profileDir "node_modules"

if (-not (Test-Path $profileDir)) { throw "profile 不存在：$profileDir" }
if (-not (Test-Path $nm)) { New-Item -ItemType Directory -Force -Path $nm | Out-Null }

$plugins = Get-ChildItem (Join-Path $repo "plugins") -Directory
foreach ($p in $plugins) {
    if ($Only -and $p.Name -ne $Only) { continue }
    $pkg = Join-Path $p.FullName "package.json"
    if (-not (Test-Path $pkg)) { Write-Host "skip $($p.Name)（没有 package.json）"; continue }

    $link = Join-Path $nm $p.Name
    if (Test-Path $link) {
        $item = Get-Item $link -Force
        if ($item.LinkType -eq "Junction") {
            Remove-Item $link -Force
        } else {
            throw "$link 已存在且不是 junction，先手动处理"
        }
    }
    New-Item -ItemType Junction -Path $link -Target $p.FullName | Out-Null
    Write-Host "linked  $($p.Name) -> $($p.FullName)"
}

Write-Host ""
Write-Host "下一步（在 dsh 里或 Web GUI 的插件页）："
Write-Host "  · 用 plugin_manager set_bundle -target <包名> -enabled true 让 profile 认领它"
Write-Host "  · 若已认领但要更新代码：plugin_manager set_plugin -target include:<包名> -enabled false，再 true"
Write-Host "  · 刷新 Web GUI 页面即可看到侧栏入口"
