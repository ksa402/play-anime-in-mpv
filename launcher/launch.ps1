param([string]$uri)
$ErrorActionPreference = 'Stop'
$scriptDir = $PSScriptRoot
$log = Join-Path $scriptDir 'last.log'

# مسار mpv النسبي داخل حزمة التثبيت
$mpv = Join-Path (Split-Path $scriptDir -Parent) "mpv\mpv.exe"
if (-not (Test-Path $mpv)) {
    $onPath = Get-Command mpv.exe -ErrorAction SilentlyContinue
    if ($onPath) { $mpv = $onPath.Source }
    else { $mpv = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'mpv.exe' }
}

function Quote([string]$s) {
    $s = $s -replace '(\\*)"', '$1$1\"'
    $s = $s -replace '(\\+)$', '$1$1'
    return '"' + $s + '"'
}

try {
    $payload = $uri -replace '^mpvx:/*', ''
    $payload = $payload.TrimEnd('/')
    $payload = [uri]::UnescapeDataString($payload)
    $b = $payload.Replace('-', '+').Replace('_', '/')
    while ($b.Length % 4) { $b += '=' }
    $json = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($b))
    $d = $json | ConvertFrom-Json

    # Any web page can open an mpvx: link, so only web addresses are passed to mpv
    # (no local files, network shares or special mpv protocols)
    if ([string]$d.url -notmatch '^https?://') { throw 'Only http and https addresses can be played.' }

    if ([string]$d.url -match '^https://mega(\.co)?\.nz/') {
        # MEGA keeps files encrypted: this script stays (hidden) and decrypts them while mpv plays
        $isMega = $true
        . (Join-Path $scriptDir 'mega.ps1')
        $mega = Open-MegaStream ([string]$d.url)
        "$(Get-Date -Format s) OK mega.nz" | Out-File $log -Encoding utf8
        $a = '--ytdl=no', "--force-media-title=$($mega.Name)", '--', $mega.Url
        try { Start-Process -FilePath $mpv -ArgumentList (($a | ForEach-Object { Quote $_ }) -join ' ') -Wait }
        finally { $mega.Stream.Stop() }
        return
    }

    $a = @()
    if ($d.ytdl -eq $false) { $a += '--ytdl=no' }
    if ($d.headers) {
        foreach ($p in $d.headers.PSObject.Properties) {
            if (-not $p.Value) { continue }
            if ($p.Name -ieq 'User-Agent') { $a += "--user-agent=$($p.Value)" }
            elseif ($p.Name -ieq 'Referer') { $a += "--referrer=$($p.Value)" }
            else { $a += "--http-header-fields-append=$($p.Name): $($p.Value)" }
        }
    }
    $a += '--'
    $a += [string]$d.url

    $argStr = ($a | ForEach-Object { Quote $_ }) -join ' '
    # Only the site name is logged: the arguments can contain cookies and access tokens
    "$(Get-Date -Format s) OK $(([uri][string]$d.url).Host)" | Out-File $log -Encoding utf8
    Start-Process -FilePath $mpv -ArgumentList $argStr
}
catch {
    "$(Get-Date -Format s) ERROR: $($_.Exception.Message)" | Out-File $log -Encoding utf8
    if ($isMega) {
        # say why nothing opened
        $text = "تعذّر تشغيل رابط MEGA`n`n$($_.Exception.Message)"
        $null = (New-Object -ComObject WScript.Shell).Popup($text, 20, 'Play in MPV', 48)
    }
}
