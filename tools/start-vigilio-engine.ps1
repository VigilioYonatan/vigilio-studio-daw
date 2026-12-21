$ErrorActionPreference = 'Stop'
$venv = Join-Path $env:LOCALAPPDATA 'VigilioStudio\separation'
$py = Join-Path $venv 'Scripts\python.exe'
if (!(Test-Path -LiteralPath $py)) {
    python -m venv $venv
    if ($LASTEXITCODE) { throw 'Instala Python de 64 bits.' }
}
if (!(Test-Path -LiteralPath "$venv\vigilio-207.ready")) {
    & $py -m pip install demucs-infer==4.4.0 onnxruntime==1.32.0 scipy==1.18.1
    if ($LASTEXITCODE) { throw 'Error instalando el motor.' }
    & $py -m pip install --no-deps basic-pitch==0.4.0
    if ($LASTEXITCODE) { throw 'Error instalando Basic Pitch.' }
    New-Item -ItemType File -Path "$venv\vigilio-207.ready" | Out-Null
}
& $py (Join-Path $PSScriptRoot 'vigilio-engine.py')
