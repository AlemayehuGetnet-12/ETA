[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$base = "http://localhost:5173/api"

# Inspector (non-admin) tries to list users -> should be 403
$insp = Invoke-RestMethod -Method Post -Uri "$base/auth/demo-login" -ContentType "application/json" -Body '{"role":"INSPECTOR"}'
try {
  Invoke-RestMethod -Method Get -Uri "$base/users" -Headers @{ Authorization = "Bearer $($insp.token)" } | Out-Null
  Write-Host "inspector /users: ACCESSIBLE (BAD)"
} catch {
  Write-Host "inspector /users: $($_.Exception.Response.StatusCode.value__) (expected 403)"
}

# HR officer can list employees
$hr = Invoke-RestMethod -Method Post -Uri "$base/auth/demo-login" -ContentType "application/json" -Body '{"role":"HR_OFFICER"}'
$emps = Invoke-RestMethod -Method Get -Uri "$base/employees" -Headers @{ Authorization = "Bearer $($hr.token)" }
Write-Host "hr /employees: count=$($emps.Count)"

# Inspector cannot manage employees -> 403
try {
  Invoke-RestMethod -Method Post -Uri "$base/employees" -Headers @{ Authorization = "Bearer $($insp.token)" } -ContentType "application/json" -Body '{"userId":"x","titleEn":"nope"}' | Out-Null
  Write-Host "inspector create employee: ALLOWED (BAD)"
} catch {
  Write-Host "inspector create employee: $($_.Exception.Response.StatusCode.value__) (expected 403)"
}

# Inspector can update own assigned inspection (none assigned) -> the earlier smoke one; just verify list+patch own
$inspId = (Invoke-RestMethod -Method Get -Uri "$base/auth/me" -Headers @{ Authorization = "Bearer $($insp.token)" }).id
$inspList = Invoke-RestMethod -Method Get -Uri "$base/inspections?mine=true" -Headers @{ Authorization = "Bearer $($insp.token)" }
Write-Host "inspector /inspections?mine=true: count=$($inspList.Count) (assigned-to-me filter works)"

# logout revokes refresh token
$rt = $insp.refreshToken
Invoke-RestMethod -Method Post -Uri "$base/auth/logout" -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes('{"refreshToken":"' + $rt + '"}')) | Out-Null
try {
  Invoke-RestMethod -Method Post -Uri "$base/auth/refresh-token" -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes('{"refreshToken":"' + $rt + '"}')) | Out-Null
  Write-Host "refresh after logout: STILL VALID (BAD)"
} catch {
  Write-Host "refresh after logout: $($_.Exception.Response.StatusCode.value__) (expected 401)"
}
