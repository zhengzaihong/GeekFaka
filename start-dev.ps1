# 启动 GeekFaka 本地开发服务
# 用法:
#   .\start-dev.ps1              # 默认从 3000 起，被占用则自动顺延
#   .\start-dev.ps1 -Port 3001   # 从指定端口起，占用则顺延
#   .\start-dev.ps1 -Port 3000 -Strict  # 严格使用指定端口，不自动换
param(
    [int]$Port = 3000,
    [switch]$Strict
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$env:NODE_ENV = "development"

# 用真实 bind 探测：比 Get-NetTCPConnection/netstat 更可靠
# （本机曾出现 netstat 看不到 3000，但 listen 报 EADDRINUSE）
function Test-PortInUse([int]$p) {
    try {
        $listener = New-Object System.Net.Sockets.TcpListener ([System.Net.IPAddress]::Loopback, $p)
        $listener.Start()
        $listener.Stop()
        return $false
    } catch {
        return $true
    }
}

function Find-FreePort([int]$startPort, [int]$maxTries = 20) {
    for ($i = 0; $i -lt $maxTries; $i++) {
        $candidate = $startPort + $i
        if (-not (Test-PortInUse $candidate)) {
            return $candidate
        }
    }
    return $null
}

if (-not (Test-Path ".\node_modules")) {
    Write-Host "未检测到 node_modules，正在安装依赖..." -ForegroundColor Yellow
    npm install --include=dev
}

if (-not (Test-Path ".\.env")) {
    Write-Host "缺少 .env 文件，请先按「本地开发手册.md」配置。" -ForegroundColor Red
    exit 1
}

$actualPort = $Port

if (Test-PortInUse $Port) {
    if ($Strict) {
        Write-Host "端口 $Port 已被占用，且启用了 -Strict，无法启动。" -ForegroundColor Red
        Write-Host "可尝试: .\stop-dev.ps1 -Port $Port" -ForegroundColor Yellow
        Write-Host "或换端口: .\start-dev.ps1 -Port 3001" -ForegroundColor Yellow
        exit 1
    }

    Write-Host "端口 $Port 无法绑定（已被占用或系统保留），正在自动寻找可用端口..." -ForegroundColor Yellow
    $actualPort = Find-FreePort ($Port + 1)
    if (-not $actualPort) {
        Write-Host "从 $($Port + 1) 起连续尝试均不可用，请手动指定空闲端口。" -ForegroundColor Red
        exit 1
    }
    Write-Host "已改用端口 $actualPort" -ForegroundColor Green
}

$env:PORT = "$actualPort"

Write-Host "正在启动开发服务: http://localhost:$actualPort" -ForegroundColor Cyan
if ($actualPort -ne 3000) {
    Write-Host "提示: 当前不是 3000，请把 .env 的 NEXT_PUBLIC_URL 和后台「网站 URL」改成 http://localhost:$actualPort" -ForegroundColor DarkYellow
}

npx next dev -p $actualPort
