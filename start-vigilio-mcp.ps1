[CmdletBinding()]
param(
    [ValidateRange(1024, 65535)][int]$Port = 8787,
    [string]$Origin = 'null',
    [switch]$CopyBrowserKey
)

$ErrorActionPreference = 'Stop'
$vigilioSecretDirectory = Join-Path $env:LOCALAPPDATA 'Vigilio-MCP'
New-Item -Path $vigilioSecretDirectory -ItemType Directory -Force | Out-Null

function Get-VigilioSecret([string]$Name) {
    $vigilioFile = Join-Path $vigilioSecretDirectory ($Name + '.xml')
    if (!(Test-Path -LiteralPath $vigilioFile)) {
        $vigilioBytes = New-Object byte[] 32
        $vigilioRandom = [Security.Cryptography.RandomNumberGenerator]::Create()
        try { $vigilioRandom.GetBytes($vigilioBytes) } finally { $vigilioRandom.Dispose() }
        $vigilioNew = [BitConverter]::ToString($vigilioBytes).Replace('-', '').ToLowerInvariant()
        ConvertTo-SecureString $vigilioNew -AsPlainText -Force | Export-Clixml -LiteralPath $vigilioFile
    }
    $vigilioEncrypted = Import-Clixml -LiteralPath $vigilioFile
    return [pscredential]::new('vigilio', $vigilioEncrypted).GetNetworkCredential().Password
}

$env:VIGILIO_BROWSER_KEY = Get-VigilioSecret 'browser'
$env:VIGILIO_AGENT_KEY = Get-VigilioSecret 'agent'
if ($CopyBrowserKey) {
    Set-Clipboard -Value $env:VIGILIO_BROWSER_KEY
    Write-Host 'Credencial de navegador copiada al portapapeles.'
}
$env:VIGILIO_ORIGIN = $Origin
$env:VIGILIO_PORT = [string]$Port
$env:VIGILIO_HOSTS = "127.0.0.1:$Port"
& node (Join-Path $PSScriptRoot 'vigilio-personal-mcp.mjs')
exit $LASTEXITCODE