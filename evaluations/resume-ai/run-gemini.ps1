param([switch]$All,[switch]$Resume,[switch]$FlashLite,[switch]$Hydrogen)
$secret = Read-Host 'New Gemini API key' -AsSecureString
$previous = $env:GEMINI_API_KEY
try {
    $env:GEMINI_API_KEY = [System.Net.NetworkCredential]::new('', $secret).Password
    $mode = if ($Resume) { '--resume' } elseif ($All) { '--all' } else { '--smoke' }
    $model = if ($Hydrogen) { 'gemini-4-hydrogen' } else { 'gemini-3.5-flash-lite' }
    node "$PSScriptRoot/gemini.mjs" $mode $model
} finally {
    $env:GEMINI_API_KEY = $previous
    $secret.Dispose()
}
