# MEGA links: ask MEGA where the file is, then serve it to mpv from this computer (see MegaStream.cs).

$MegaLink = '^https://mega(?:\.co)?\.nz/(?:(?:embed|file)/(?<id>[\w-]{8})#(?<key>[\w-]{43})|(?:embed)?#!(?<id>[\w-]{8})!(?<key>[\w-]{43}))'

function Open-MegaStream([string]$url, [string]$api = 'https://g.api.mega.co.nz/cs') {
    if ($url -notmatch $MegaLink) { throw 'This MEGA link has no file key. Open a file or embed link.' }
    $id = $Matches.id
    $key = $Matches.key

    if (-not ('MegaStream' -as [type])) {
        $code = Get-Content (Join-Path $PSScriptRoot 'MegaStream.cs') -Raw -Encoding UTF8
        Add-Type -TypeDefinition $code -ReferencedAssemblies System.Core
    }
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

    # only the file's public id is sent to MEGA; the key never leaves this computer
    $body = ConvertTo-Json -Compress -InputObject @(@{ a = 'g'; g = 1; ssl = 2; p = $id })
    $reply = Invoke-RestMethod -Uri "$($api)?id=$(Get-Random)" -Method Post -Body $body -ContentType 'application/json' -TimeoutSec 30
    $file = @($reply)[0]
    if (-not $file.g) {
        $number = if ($file -is [ValueType]) { $file } else { $file.e }
        $reason = switch ($number) {
            -9 { 'The file was deleted or the link is wrong.' }
            -16 { 'The file or its owner is blocked.' }
            -17 { "MEGA's download limit for your connection is used up. Try again later." }
            -18 { 'MEGA says the file is temporarily unavailable.' }
            default { "MEGA refused the file (error $number)." }
        }
        throw $reason
    }

    $stream = New-Object MegaStream -ArgumentList ([string]$file.g), ([long]$file.s), $key
    $name = $stream.Name([string]$file.at)
    if ($null -eq $name) { throw 'The key in this link does not open the file.' }
    $problem = $stream.Check()
    if ($problem) { throw $problem }
    [pscustomobject]@{ Stream = $stream; Url = $stream.Start(); Name = $name }
}
