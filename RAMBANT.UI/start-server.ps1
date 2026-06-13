# Simple PowerShell HTTP Server for RAMBANT PWA
# Run with: .\start-server.ps1

$port = 8000
$rootPath = (Get-Location).Path

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "RAMBANT PWA Local Server" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "[OK] Serving from: $rootPath" -ForegroundColor Green
Write-Host "[OK] Open in browser: http://localhost:$port" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Create HTTP listener
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")

try {
    $listener.Start()
    Write-Host "[OK] Server started successfully!" -ForegroundColor Green
    Write-Host ""
    
    while ($true) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response
        
        # Log request
        Write-Host "[$(Get-Date -Format 'HH:mm:ss')] $($request.HttpMethod) $($request.RawUrl)" -ForegroundColor Cyan
        
        # Parse URL path
        $urlPath = $request.RawUrl -split '\?' | Select-Object -First 1
        if ($urlPath -eq "/") {
            $urlPath = "/index.html"
        }
        
        # Build file path
        $filePath = Join-Path $rootPath ($urlPath -replace '^/', '')
        
        # Check if file exists
        if (Test-Path $filePath -PathType Leaf) {
            # Determine content type
            $extension = [System.IO.Path]::GetExtension($filePath)
            $contentType = switch ($extension) {
                ".html" { "text/html; charset=utf-8" }
                ".js" { "application/javascript; charset=utf-8" }
                ".json" { "application/json; charset=utf-8" }
                ".css" { "text/css; charset=utf-8" }
                ".svg" { "image/svg+xml" }
                ".png" { "image/png" }
                ".jpg" { "image/jpeg" }
                ".gif" { "image/gif" }
                ".ico" { "image/x-icon" }
                default { "application/octet-stream" }
            }
            
            try {
                $response.ContentType = $contentType
                $response.StatusCode = 200
                
                $buffer = [System.IO.File]::ReadAllBytes($filePath)
                $response.ContentLength64 = $buffer.Length
                $response.OutputStream.Write($buffer, 0, $buffer.Length)
                
                Write-Host "   [OK] 200 - $filePath" -ForegroundColor Green
            } catch {
                $response.StatusCode = 500
                Write-Host "   [ERROR] 500 - $($_.Exception.Message)" -ForegroundColor Red
            }
        } else {
            # File not found - try directory with index.html
            if (Test-Path $filePath -PathType Container) {
                $indexPath = Join-Path $filePath "index.html"
                if (Test-Path $indexPath -PathType Leaf) {
                    try {
                        $response.ContentType = "text/html; charset=utf-8"
                        $response.StatusCode = 200
                        
                        $buffer = [System.IO.File]::ReadAllBytes($indexPath)
                        $response.ContentLength64 = $buffer.Length
                        $response.OutputStream.Write($buffer, 0, $buffer.Length)
                        
                        Write-Host "   [OK] 200 - $indexPath" -ForegroundColor Green
                    } catch {
                        $response.StatusCode = 500
                        Write-Host "   [ERROR] 500 - $($_.Exception.Message)" -ForegroundColor Red
                    }
                } else {
                    $response.StatusCode = 404
                    Write-Host "   [NOTFOUND] 404" -ForegroundColor Yellow
                }
            } else {
                $response.StatusCode = 404
                Write-Host "   [NOTFOUND] 404" -ForegroundColor Yellow
            }
        }
        
        $response.Close()
    }
} catch {
    Write-Host "[ERROR] $($_.Exception.Message)" -ForegroundColor Red
} finally {
    $listener.Stop()
    $listener.Close()
    Write-Host ""
    Write-Host "Server stopped." -ForegroundColor Yellow
}
