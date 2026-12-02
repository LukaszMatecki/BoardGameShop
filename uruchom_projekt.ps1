#requires -Version 5.1
$ErrorActionPreference = 'Stop'

$projectRoot = $PSScriptRoot
$backendDir = Join-Path $projectRoot 'backend'
$frontendDir = Join-Path $projectRoot 'frontend'
$rootEnvFile = Join-Path $projectRoot '.env'

if (-not (Test-Path -LiteralPath (Join-Path $backendDir 'API.csproj'))) {
    throw 'Backend project file API.csproj was not found.'
}
if (-not (Test-Path -LiteralPath (Join-Path $frontendDir 'package.json'))) {
    throw 'Frontend package.json was not found.'
}

if (-not (Test-Path -LiteralPath $rootEnvFile)) {
    Copy-Item -LiteralPath (Join-Path $projectRoot '.env.example') -Destination $rootEnvFile
    throw 'Created .env from the template. Set POSTGRES_PASSWORD in .env, then run this script again.'
}

if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    throw 'Docker was not found. Install/start Docker Desktop, then run this script again.'
}
if (-not (Get-Command dotnet -ErrorAction SilentlyContinue)) {
    throw '.NET SDK was not found. Install the .NET SDK, then run this script again.'
}
if (-not (Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    throw 'npm was not found. Install Node.js, then run this script again.'
}

Push-Location $projectRoot
try {
    Write-Host 'Starting PostgreSQL...' -ForegroundColor Cyan
    & docker compose up -d
    if ($LASTEXITCODE -ne 0) {
        throw 'Docker Compose could not start PostgreSQL. Check that Docker Desktop is running and .env has POSTGRES_PASSWORD set.'
    }

    $databaseReady = $false
    for ($attempt = 1; $attempt -le 30; $attempt++) {
        & docker compose exec -T database pg_isready -U projektskle -d projektskle *> $null
        if ($LASTEXITCODE -eq 0) {
            $databaseReady = $true
            break
        }
        Start-Sleep -Seconds 2
    }
    if (-not $databaseReady) {
        throw 'PostgreSQL did not become ready within 60 seconds. Check Docker Desktop.'
    }

    if (-not (Test-Path -LiteralPath (Join-Path $frontendDir '.env'))) {
        Copy-Item -LiteralPath (Join-Path $frontendDir '.env.example') -Destination (Join-Path $frontendDir '.env')
    }

    if (-not (Test-Path -LiteralPath (Join-Path $frontendDir 'node_modules'))) {
        Write-Host 'Installing frontend dependencies...' -ForegroundColor Cyan
        Push-Location $frontendDir
        try {
            & npm.cmd ci
            if ($LASTEXITCODE -ne 0) {
                throw 'npm ci failed. Review the npm output and try again.'
            }
        }
        finally {
            Pop-Location
        }
    }

    & dotnet ef --version *> $null
    if ($LASTEXITCODE -ne 0) {
        throw 'The dotnet-ef tool is missing. Install it with: dotnet tool install --global dotnet-ef --version 10.0.7'
    }

    Write-Host 'Restoring backend NuGet packages...' -ForegroundColor Cyan
    Push-Location $backendDir
    try {
        & dotnet restore API.csproj
        if ($LASTEXITCODE -ne 0) {
            throw 'Backend package restore failed. Check the .NET SDK and network connection.'
        }

        Write-Host 'Applying database migrations...' -ForegroundColor Cyan
        & dotnet ef database update --context LocalAppDbContext
        if ($LASTEXITCODE -ne 0) {
            throw 'Database migration failed. Check the backend secrets and database connection.'
        }
    }
    finally {
        Pop-Location
    }
}
finally {
    Pop-Location
}

function Start-ServerTerminal {
    param(
        [Parameter(Mandatory = $true)][string]$Title,
        [Parameter(Mandatory = $true)][string]$WorkingDirectory,
        [Parameter(Mandatory = $true)][string]$Command
    )

    $safeTitle = $Title.Replace("'", "''")
    $safeDirectory = $WorkingDirectory.Replace("'", "''")
    $terminalCommand = "`$Host.UI.RawUI.WindowTitle = '$safeTitle'; Set-Location -LiteralPath '$safeDirectory'; $Command"
    $encodedCommand = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($terminalCommand))

    Start-Process -FilePath (Join-Path $PSHOME 'powershell.exe') `
        -WindowStyle Normal `
        -ArgumentList @('-NoExit', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', $encodedCommand) | Out-Null
}

Start-ServerTerminal -Title 'Board Game Shop - Backend' -WorkingDirectory $backendDir -Command 'dotnet run --launch-profile http'
Start-ServerTerminal -Title 'Board Game Shop - Frontend' -WorkingDirectory $frontendDir -Command 'npm.cmd run dev'

Write-Host ''
Write-Host 'The project is starting in two PowerShell windows.' -ForegroundColor Green
Write-Host 'Frontend: http://localhost:5173'
Write-Host 'Backend:  http://localhost:5238'
Write-Host 'Keep both windows open. Stop each server with Ctrl+C in its window.'
