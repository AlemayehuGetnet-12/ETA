[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$base = "http://localhost:5173/api"

$l = Invoke-RestMethod -Method Post -Uri "$base/auth/demo-login" -ContentType "application/json" -Body '{"role":"INSPECTOR"}'
Write-Host "demo login via proxy: role=$($l.user.role)"

$r = Invoke-RestMethod -Method Post -Uri "$base/auth/refresh-token" -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes('{"refreshToken":"' + $l.refreshToken + '"}'))
Write-Host "refresh via proxy: expires=$($r.refreshExpiresAt)"

try {
  Invoke-RestMethod -Method Get -Uri "$base/users" | Out-Null
  Write-Host "users without token: ACCESSIBLE (BAD)"
} catch {
  Write-Host "users without token: $($_.Exception.Response.StatusCode.value__) (expected 401)"
}

$tasks = Invoke-RestMethod -Method Get -Uri "$base/tasks" -Headers @{ Authorization = "Bearer $($r.token)" }
Write-Host "tasks with refreshed token: count=$($tasks.Count)"

$news = Invoke-RestMethod -Method Get -Uri "$base/news"
Write-Host "public news via proxy: count=$($news.Count)"
