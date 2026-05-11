$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Add-Type -AssemblyName System.Drawing

$imagesDir = "e:\trae-work\wx-app\images"
if (-not (Test-Path $imagesDir)) {
    New-Item -ItemType Directory -Path $imagesDir -Force | Out-Null
}

function Create-TabIcon {
    param([string]$FilePath, [int]$Red, [int]$Green, [int]$Blue)
    try {
        $bitmap = New-Object System.Drawing.Bitmap(81, 81)
        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
        $color = [System.Drawing.Color]::FromArgb(255, $Red, $Green, $Blue)
        $brush = New-Object System.Drawing.SolidBrush($color)
        $graphics.FillEllipse($brush, 10, 10, 61, 61)
        $bitmap.Save($FilePath, [System.Drawing.Imaging.ImageFormat]::Png)
        $graphics.Dispose()
        $bitmap.Dispose()
        $brush.Dispose()
        Write-Host "Created: $FilePath" -ForegroundColor Green
    }
    catch {
        Write-Host "Error creating $FilePath : $_" -ForegroundColor Red
    }
}

Create-TabIcon -FilePath "$imagesDir\home.png" -Red 153 -Green 153 -Blue 153
Create-TabIcon -FilePath "$imagesDir\home-active.png" -Red 107 -Green 70 -Blue 193
Create-TabIcon -FilePath "$imagesDir\vip.png" -Red 153 -Green 153 -Blue 153
Create-TabIcon -FilePath "$imagesDir\vip-active.png" -Red 107 -Green 70 -Blue 193

Write-Host "`nAll icons created successfully!" -ForegroundColor Cyan