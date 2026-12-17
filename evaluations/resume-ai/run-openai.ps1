param([switch]$All,[switch]$Resume)
$secret = Read-Host 'OpenAI API key' -AsSecureString
$previous = $env:OPENAI_API_KEY
try {
    $env:OPENAI_API_KEY = [System.Net.NetworkCredential]::new('', $secret).Password
    $mode = if ($Resume) { '--resume' } elseif ($All) { '--all' } else { '--smoke' }
    node "$PSScriptRoot/openai.mjs" $mode
} finally {
    $env:OPENAI_API_KEY = $previous
    $secret.Dispose()
}
