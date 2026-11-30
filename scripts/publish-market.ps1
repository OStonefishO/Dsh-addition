# 重新生成 dist/dsh-index.json（插件市场索引）
#
# 用法：  pwsh -File scripts/publish-market.ps1
#        pwsh -File scripts/publish-market.ps1 -Commit <sha>     # 指定要发布的 commit
#
# 做的事：
#   1. 读 plugins/dsh-teach-tomake/package.json 的 version
#   2. 读 git HEAD（或 -Commit）作为 source.commit
#   3. 重写 dist/dsh-index.json 里那一项的 version / commit / publishTimestamp / sortKeys.added
#
# 发布后还要：
#   git add dist/dsh-index.json; git commit -m "market: vX.Y.Z"; git push
#   然后把 dist/dsh-index.json 的某个 commit 的 jsDelivr 固定地址填进
#   %USERPROFILE%\.dsh\profiles\desktop\cordis.patch.yml 的 plugin-market.config.indexes

param(
  [string]$Commit = ''
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$pkgPath = Join-Path $root 'plugins\dsh-teach-tomake\package.json'
$indexPath = Join-Path $root 'dist\dsh-index.json'

$pkg = Get-Content $pkgPath -Raw -Encoding UTF8 | ConvertFrom-Json
$version = $pkg.version
if (-not $Commit) {
  $Commit = (& git -C $root rev-parse HEAD).Trim()
}
$now = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()

$index = Get-Content $indexPath -Raw -Encoding UTF8 | ConvertFrom-Json
$entry = $index.plugins | Where-Object { $_.name -eq $pkg.name } | Select-Object -First 1
if (-not $entry) { throw "dist/dsh-index.json 里没有 $($pkg.name) 这一项" }

$entry.versions = @(
  [pscustomobject]@{
    version          = $version
    publishTimestamp = $now
    source           = [pscustomobject]@{
      type   = 'git'
      url    = 'https://github.com/OStonefishO/Dsh-addition'
      commit = $Commit
    }
  }
)
if (-not $entry.metadata.sortKeys) {
  $entry.metadata | Add-Member -NotePropertyName sortKeys -NotePropertyValue ([pscustomobject]@{}) -Force
}
$entry.metadata.sortKeys.added = $now

$utf8 = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($indexPath, ($index | ConvertTo-Json -Depth 12), $utf8)

Write-Host "index 已更新：$($pkg.name) $version @ $($Commit.Substring(0,8))"
Write-Host "下一步：git add dist/dsh-index.json && git commit -m `"market: v$version`" && git push"
