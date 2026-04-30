$max_retries = 10
$retry_count = 0
while ($retry_count -lt $max_retries) {
    firebase deploy --only hosting
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Deployment successful!"
        break
    }
    $retry_count++
    Write-Host "Deployment failed. Retrying ($retry_count/$max_retries)..."
    Start-Sleep -Seconds 2
}
