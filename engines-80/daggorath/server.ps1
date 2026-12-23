# Tiny local web server (built into Windows PowerShell; nothing to install).
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$mime = @{
  ".html"="text/html; charset=utf-8"; ".js"="text/javascript"; ".css"="text/css";
  ".wasm"="application/wasm"; ".png"="image/png"; ".webp"="image/webp";
  ".ico"="image/x-icon"; ".json"="application/json"; ".data"="application/octet-stream"
}
$listener = $null
foreach ($port in 8080..8099) {
  $l = New-Object System.Net.HttpListener
  $l.Prefixes.Add("http://localhost:$port/")
  try { $l.Start(); $listener = $l; break } catch { $l.Close() }
}
if (-not $listener) { Write-Host "Could not open a local port."; exit 1 }
$url = "http://localhost:$port/index.html"
Write-Host "Dungeons of Daggorath is running at $url"
Write-Host "Leave this window open while you play. Close it to stop."
Start-Process $url
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $res = $ctx.Response
  try {
    $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
    if ($rel -eq "") { $rel = "index.html" }
    $full = [System.IO.Path]::GetFullPath((Join-Path $root $rel))
    if ($full.StartsWith($root) -and (Test-Path $full -PathType Leaf)) {
      $bytes = [System.IO.File]::ReadAllBytes($full)
      $ext = [System.IO.Path]::GetExtension($full).ToLower()
      $ct = $mime[$ext]; if (-not $ct) { $ct = "application/octet-stream" }
      $res.ContentType = $ct
      $res.Headers.Add("Cross-Origin-Opener-Policy", "same-origin")
      $res.Headers.Add("Cross-Origin-Embedder-Policy", "require-corp")
      $res.Headers.Add("Cache-Control", "no-cache")
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else { $res.StatusCode = 404 }
  } catch { $res.StatusCode = 500 }
  finally { $res.OutputStream.Close() }
}
