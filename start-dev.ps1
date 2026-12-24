<#
  Levanta todo The Living en desarrollo con un solo comando, en UNA pestana de Windows Terminal
  con un panel por servicio.

    .\start-dev.ps1              # www (http://localhost:4300) + app-sanity (http://localhost:4301)
    .\start-dev.ps1 -SinSanity   # solo el sitio, sin el panel del blog
    .\start-dev.ps1 -Detener     # cierra los servicios de desarrollo de este proyecto
    .\start-dev.ps1 -Simular     # solo muestra lo que haria, sin levantar nada

  Puertos de este proyecto: del 4300 para arriba (los mismos en Docker).
  Antes de levantar instala las dependencias que falten.

  Si Windows no deja ejecutarlo: powershell -ExecutionPolicy Bypass -File .\start-dev.ps1
#>
param(
  [switch]$SinSanity,
  [switch]$Detener,
  [switch]$Simular
)
$ErrorActionPreference = 'Stop'
$Raiz = $PSScriptRoot
$Puertos = [ordered]@{ 'www' = 4300; 'app-sanity' = 4301 }

function Escuchando([int]$puerto) {
  Get-NetTCPConnection -State Listen -LocalPort $puerto -ErrorAction SilentlyContinue | Select-Object -First 1
}

# Un panel de Windows Terminal: carpeta, titulo y comando
function Panel([string]$titulo, [string]$carpeta, [string]$comando) {
  Write-Host ("  {0,-11} {1}" -f $titulo, $comando) -ForegroundColor Gray
  "-d `"$carpeta`" --title `"$titulo`" --suppressApplicationTitle powershell -NoExit -NoProfile -Command $comando"
}

# ---------------------------------------------------------------- detener
if ($Detener) {
  # Solo procesos node de este repositorio: si otro programa usa el puerto, no se toca
  Get-CimInstance Win32_Process -Filter "Name='node.exe'" |
    Where-Object { $_.CommandLine -like "*$Raiz\*" -and $_.CommandLine -match '\\next\\dist\\|\\sanity\\bin\\|\\\.next\\dev\\' } |
    ForEach-Object {
      if ($Simular) { Write-Host "  (cerraria node $($_.ProcessId))" -ForegroundColor DarkGray }
      # cmd: el proceso puede haber terminado ya junto con su padre
      else { cmd /c "taskkill /PID $($_.ProcessId) /T /F >nul 2>&1" }
    }
  if ($Simular) { exit 0 }
  Start-Sleep -Milliseconds 500
  $quedan = @($Puertos.GetEnumerator() | Where-Object { Escuchando $_.Value } | ForEach-Object { "$($_.Key) ($($_.Value))" })
  if ($quedan.Count) {
    Write-Host "Sigue ocupado por otro programa (quiza Docker): $($quedan -join ', ')" -ForegroundColor Yellow
    exit 1
  }
  Write-Host 'Listo: servicios de desarrollo detenidos.' -ForegroundColor Green
  exit 0
}

# ---------------------------------------------------------------- revisiones previas
if (-not (Get-Command wt -ErrorAction SilentlyContinue)) {
  Write-Host 'No encontre Windows Terminal (wt). Instalalo desde Microsoft Store: winget install Microsoft.WindowsTerminal' -ForegroundColor Red
  exit 1
}
if (-not (Get-Command yarn -ErrorAction SilentlyContinue)) { Write-Host 'No encontre yarn: npm install -g yarn' -ForegroundColor Red; exit 1 }

$conSanity = -not $SinSanity
$envSanity = Join-Path $Raiz 'app-sanity\.env.local'
if ($conSanity -and -not ((Test-Path $envSanity) -and (Select-String -Path $envSanity -Pattern '^SANITY_PROJECT_ID=\S' -Quiet))) {
  Write-Host '  app-sanity  falta SANITY_PROJECT_ID en app-sanity\.env.local (ver README.md): sigo sin el panel' -ForegroundColor Yellow
  $conSanity = $false
}
$envWww = Join-Path $Raiz 'www\.env.local'
if (-not ((Test-Path $envWww) -and (Select-String -Path $envWww -Pattern '^SANITY_PROJECT_ID=\S' -Quiet))) {
  Write-Host '  www         sin SANITY_PROJECT_ID en www\.env.local: el blog usa los articulos del codigo' -ForegroundColor Yellow
}

$servicios = @('www'); if ($conSanity) { $servicios += 'app-sanity' }

$ocupados = @($servicios | Where-Object { Escuchando $Puertos[$_] } | ForEach-Object { "$_ ($($Puertos[$_]))" })
if ($ocupados.Count) {
  Write-Host "Ya hay algo escuchando en: $($ocupados -join ', ')" -ForegroundColor Yellow
  Write-Host 'Cierralo antes, o corre .\start-dev.ps1 -Detener (si es Docker: docker compose down)' -ForegroundColor Yellow
  if (-not $Simular) { exit 1 }
}

foreach ($s in $servicios) {
  if (Test-Path (Join-Path $Raiz "$s\node_modules")) { continue }
  if ($Simular) { Write-Host "  (instalaria dependencias en $s)" -ForegroundColor DarkGray; continue }
  Write-Host "Instalando dependencias en $s ..." -ForegroundColor Cyan
  Push-Location (Join-Path $Raiz $s); yarn install; $codigo = $LASTEXITCODE; Pop-Location
  if ($codigo -ne 0) { Write-Host "yarn install fallo en $s" -ForegroundColor Red; exit 1 }
}

# ---------------------------------------------------------------- arranque
#   +---------------+---------------+
#   | www           | app-sanity    |
#   +---------------+---------------+
Write-Host 'Levantando servicios en una pestana de Windows Terminal:' -ForegroundColor Cyan
$wt = @("-w 0 new-tab $(Panel 'www' (Join-Path $Raiz 'www') 'yarn dev')")
if ($conSanity) { $wt += "split-pane -V $(Panel 'app-sanity' (Join-Path $Raiz 'app-sanity') 'yarn dev')" }
$argumentos = $wt -join ' ; '
if ($Simular) { Write-Host "`nwt $argumentos" -ForegroundColor DarkGray; exit 0 }
Start-Process wt -ArgumentList $argumentos

Write-Host ''
Write-Host 'Listo. Cuando terminen de compilar:' -ForegroundColor Green
Write-Host "  www         http://localhost:$($Puertos['www'])   (blog: http://localhost:$($Puertos['www'])/blog)"
if ($conSanity) { Write-Host "  app-sanity  http://localhost:$($Puertos['app-sanity'])" }
Write-Host 'Para cerrar todo: .\start-dev.ps1 -Detener'
