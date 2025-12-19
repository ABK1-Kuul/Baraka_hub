# PowerShell script to kill process on a specific port

param(
    [int]$Port = 4000
)

Write-Host "Finding process on port $Port..." -ForegroundColor Yellow

$process = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique

if ($process) {
    Write-Host "Found process ID: $process" -ForegroundColor Cyan
    $processInfo = Get-Process -Id $process -ErrorAction SilentlyContinue
    if ($processInfo) {
        Write-Host "Process: $($processInfo.ProcessName)" -ForegroundColor Cyan
        $confirm = Read-Host "Kill this process? (y/n)"
        if ($confirm -eq 'y' -or $confirm -eq 'Y') {
            Stop-Process -Id $process -Force
            Write-Host "Process killed successfully!" -ForegroundColor Green
        } else {
            Write-Host "Cancelled." -ForegroundColor Yellow
        }
    }
} else {
    Write-Host "No process found on port $Port" -ForegroundColor Green
}

