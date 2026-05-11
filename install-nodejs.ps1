# Node.js Installation Script for wx-app
# Run this script as Administrator

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Node.js Installation for Magic Watermark Remover" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Stop"

# Step 1: Download Node.js
Write-Host "[Step 1/4] Downloading Node.js LTS v20.11.0..." -ForegroundColor Yellow
$nodeUrl = "https://nodejs.org/dist/v20.11.0/node-v20.11.0-x64.msi"
$installerPath = "$env:TEMP\node-v20.11.0-x64.msi"

try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Invoke-WebRequest -Uri $nodeUrl -OutFile $installerPath -UseBasicParsing -TimeoutSec 300
    Write-Host "Download completed!" -ForegroundColor Green
} catch {
    Write-Host "Download failed: $_" -ForegroundColor Red
    Write-Host "Please check your internet connection and try again." -ForegroundColor Yellow
    exit 1
}

# Step 2: Install Node.js
Write-Host ""
Write-Host "[Step 2/4] Installing Node.js (this may take a few minutes)..." -ForegroundColor Yellow
try {
    $process = Start-Process msiexec.exe -ArgumentList "/i `"$installerPath`" /quiet /norestart" -PassThru -Wait
    if ($process.ExitCode -eq 0) {
        Write-Host "Node.js installed successfully!" -ForegroundColor Green
    } else {
        Write-Host "Installation returned exit code: $($process.ExitCode)" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "Installation failed: $_" -ForegroundColor Red
    exit 1
}

# Step 3: Refresh environment and verify
Write-Host ""
Write-Host "[Step 3/4] Verifying installation..." -ForegroundColor Yellow

# Try to find node in common installation paths
$nodePaths = @(
    "${env:ProgramFiles}\nodejs\node.exe",
    "${env:ProgramFiles(x86)}\nodejs\node.exe",
    "$env:LOCALAPPDATA\Programs\nodejs\node.exe"
)

$nodePath = $null
foreach ($path in $nodePaths) {
    if (Test-Path $path) {
        $nodePath = $path
        break
    }
}

# Also try to refresh PATH and check
$env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")

Start-Sleep -Seconds 3

$nodeVersion = & "$env:ProgramFiles\nodejs\node.exe" --version 2>$null
$npmVersion = & "$env:ProgramFiles\nodejs\npm.cmd" --version 2>$null

if ($nodeVersion) {
    Write-Host "Node.js version: $nodeVersion" -ForegroundColor Green
    Write-Host "npm version: $npmVersion" -ForegroundColor Green
    
    # Step 4: Generate icons
    Write-Host ""
    Write-Host "[Step 4/4] Generating app icons..." -ForegroundColor Yellow
    
    # Create icon generation script
    $scriptContent = @"
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const imagesDir = 'e:/trae-work/wx-app/images';
if (!fs.existsSync(imagesDir)) {
    fs.mkdirSync(imagesDir, { recursive: true });
}

function createPNG(width, height, r, g, b, a = 255) {
    const signature = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
    
    function crc32(buf) {
        let crc = 0xFFFFFFFF;
        const table = [];
        for (let i = 0; i < 256; i++) {
            let c = i;
            for (let j = 0; j < 8; j++) {
                c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
            }
            table[i] = c;
        }
        for (let i = 0; i < buf.length; i++) {
            crc = table[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
        }
        return (crc ^ 0xFFFFFFFF) >>> 0;
    }

    function createChunk(type, data) {
        const length = Buffer.alloc(4);
        length.writeUInt32BE(data.length);
        const typeBuffer = Buffer.from(type);
        const crcData = Buffer.concat([typeBuffer, data]);
        const crc = Buffer.alloc(4);
        crc.writeUInt32BE(crc32(crcData));
        return Buffer.concat([length, typeBuffer, data, crc]);
    }

    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(width, 0);
    ihdr.writeUInt32BE(height, 4);
    ihdr[8] = 8;
    ihdr[9] = 6;
    ihdr[10] = 0;
    ihdr[11] = 0;
    ihdr[12] = 0;

    const rawData = [];
    for (let y = 0; y < height; y++) {
        rawData.push(0);
        for (let x = 0; x < width; x++) {
            rawData.push(r, g, b, a);
        }
    }
    const raw = Buffer.from(rawData);
    
    const compressed = zlib.deflateSync(raw);

    const ihdrChunk = createChunk('IHDR', ihdr);
    const idatChunk = createChunk('IDAT', compressed);
    const iendChunk = createChunk('IEND', Buffer.alloc(0));

    return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

const icons = [
    { name: 'home.png', color: [153, 153, 153] },
    { name: 'home-active.png', color: [107, 70, 193] },
    { name: 'vip.png', color: [153, 153, 153] },
    { name: 'vip-active.png', color: [107, 70, 193] }
];

icons.forEach(icon => {
    const png = createPNG(81, 81, ...icon.color);
    fs.writeFileSync(path.join(imagesDir, icon.name), png);
    console.log('Created: ' + icon.name);
});

console.log('');
console.log('All icons generated successfully!');
"@

    $scriptPath = "$env:TEMP\generate-icons.js"
    Set-Content -Path $scriptPath -Value $scriptContent -Encoding UTF8
    
    # Run the icon generation script
    & "$env:ProgramFiles\nodejs\node.exe" $scriptPath
    
    # Cleanup
    Remove-Item $scriptPath -Force -ErrorAction SilentlyContinue
    
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "Setup completed successfully!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "  1. Open the project in WeChat DevTools" -ForegroundColor White
    Write-Host "  2. Configure your cloud environment ID in app.js" -ForegroundColor White
    Write-Host "  3. Connect to watermark removal API" -ForegroundColor White
    Write-Host "  4. Test the app functionality" -ForegroundColor White
    
} else {
    Write-Host ""
    Write-Host "Verification failed. Node.js may need a system restart." -ForegroundColor Red
    Write-Host "Please restart your computer and run 'node --version' to verify." -ForegroundColor Yellow
}
