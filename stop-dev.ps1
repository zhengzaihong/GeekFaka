# 停止 GeekFaka 本地开发服务
# 用法:
#   .\stop-dev.ps1                 # 停止 3000/3001
#   .\stop-dev.ps1 -Port 4000      # 只停指定端口
#   .\stop-dev.ps1 -Port 3000,4000 # 停多个端口
param(
    [int[]]$Port = @(3000, 3001)
)

$ErrorActionPreference = "Continue"
Set-Location $PSScriptRoot

$killed = @{}

foreach ($p in $Port) {
    $conns = Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue
    foreach ($conn in $conns) {
        $procId = $conn.OwningProcess
        if (-not $procId -or $killed.ContainsKey($procId)) { continue }

        $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
        $name = if ($proc) { $proc.ProcessName } else { "unknown" }

        Write-Host "停止进程 PID=$procId ($name)，端口 $p ..." -ForegroundColor Yellow
        Stop-Process -Id $procId -Force -ErrorAction SilentlyContinue
        $killed[$procId] = $true
    }
}

if ($killed.Count -eq 0) {
    Write-Host "未发现占用端口 ($($Port -join ', ')) 的监听进程，可能已经停止。" -ForegroundColor DarkGray
} else {
    Start-Sleep -Seconds 1
    Write-Host "已停止 $($killed.Count) 个进程。" -ForegroundColor Green
}
