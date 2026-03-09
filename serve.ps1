$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add('http://localhost:8384/')
$listener.Start()
Write-Host 'Server running on http://localhost:8384/'

$root = $PSScriptRoot

while ($listener.IsListening) {
    $context = $listener.GetContext()
    $request = $context.Request
    $response = $context.Response
    $rawPath = $request.Url.AbsolutePath

    if ($rawPath -eq '/') { $rawPath = '/index.html' }

    # Remove leading slash and decode URL
    $relativePath = [System.Uri]::UnescapeDataString($rawPath.Substring(1))
    $filePath = [System.IO.Path]::Combine($root, $relativePath)

    Write-Host "Request: $rawPath -> $filePath"

    if ([System.IO.File]::Exists($filePath)) {
        $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
        switch ($ext) {
            '.html' { $response.ContentType = 'text/html; charset=utf-8' }
            '.css' { $response.ContentType = 'text/css; charset=utf-8' }
            '.js' { $response.ContentType = 'application/javascript; charset=utf-8' }
            '.png' { $response.ContentType = 'image/png' }
            '.jpg' { $response.ContentType = 'image/jpeg' }
            '.svg' { $response.ContentType = 'image/svg+xml' }
            '.mp3' { $response.ContentType = 'audio/mpeg' }
            default { $response.ContentType = 'application/octet-stream' }
        }
        $bytes = [System.IO.File]::ReadAllBytes($filePath)
        $response.ContentLength64 = $bytes.Length
        $response.OutputStream.Write($bytes, 0, $bytes.Length)
        Write-Host "  -> 200 OK ($ext)"
    }
    else {
        $response.StatusCode = 404
        $msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found: $filePath")
        $response.OutputStream.Write($msg, 0, $msg.Length)
        Write-Host "  -> 404 Not Found"
    }

    $response.Close()
}
