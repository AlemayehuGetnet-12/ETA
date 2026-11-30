[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$base = "http://localhost:5173/api"

# Login as HR officer (the persona this page is for)
$hr = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes('{"email":"hr@eta.gov.et","password":"Demo@1234"}'))
$H = @{ Authorization = "Bearer $($hr.token)" }
$stamp = Get-Date -Format "yyyyMMddHHmmss"

# 1. List employees + departments + roles (page load data)
$emps = Invoke-RestMethod -Method Get -Uri "$base/employees" -Headers $H
$depts = Invoke-RestMethod -Method Get -Uri "$base/departments"
$roles = Invoke-RestMethod -Method Get -Uri "$base/roles" -Headers $H
Write-Host "1. page data: $($emps.Count) employees, $($depts.Count) departments, $($roles.Count) roles"

# 2. Create employee with a new account
$radt = $depts | Where-Object { $_.code -eq "RADT" }
$ict = $depts | Where-Object { $_.code -eq "ICT" }
$empBody = @{
  newAccount = @{ email = "meron.tadesse.$stamp@eta.gov.et"; password = "Meron@12345"; nameEn = "Meron Tadesse"; nameAm = "ሜሮን ታደሰ"; roleCodes = @("INSPECTOR") }
  titleEn = "Radiation Safety Officer"
  phoneNumber = "+251911000011"
  departmentId = $radt.id
  employmentType = "PERMANENT"
  hireDate = "2026-01-05T00:00:00.000Z"
} | ConvertTo-Json -Depth 5
$emp = Invoke-RestMethod -Method Post -Uri "$base/employees" -Headers $H -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes($empBody))
Write-Host "2. created: $($emp.employeeId) '$($emp.user.nameEn)' dept=$($emp.department.code) title=$($emp.titleEn)"

# 3. New account actually works (login as the created employee)
try {
  $newLogin = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes('{"email":"meron.tadesse.' + $stamp + '@eta.gov.et","password":"Meron@12345"}'))
  Write-Host "3. new account login: role=$($newLogin.user.role)"
} catch {
  Write-Host "3. new account login: FAILED ($($_.Exception.Response.StatusCode.value__))"
}

# 4. Duplicate link rejected (same userId twice)
try {
  $linkBody = @{ userId = $emp.userId; titleEn = "Dup" } | ConvertTo-Json
  Invoke-RestMethod -Method Post -Uri "$base/employees" -Headers $H -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes($linkBody)) | Out-Null
  Write-Host "4. duplicate link: ALLOWED (BAD)"
} catch {
  Write-Host "4. duplicate link: $($_.Exception.Response.StatusCode.value__) (expected 409)"
}

# 5. Search + filter
$byName = Invoke-RestMethod -Method Get -Uri "$base/employees?search=Meron" -Headers $H
$byDept = Invoke-RestMethod -Method Get -Uri "$base/employees?departmentId=$($radt.id)" -Headers $H
Write-Host "5. search 'Meron': $($byName.Count); RADT dept filter: $($byDept.Count)"

# 6. Add competency
$compBody = @{ employeeId = $emp.id; competencyName = "Radiation Safety Assessment"; domain = "RADIATION"; level = "ADVANCED" } | ConvertTo-Json
$comp = Invoke-RestMethod -Method Post -Uri "$base/competencies" -Headers $H -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes($compBody))
Write-Host "6. competency added: $($comp.competencyName) level=$($comp.level)"

# 7. Assign specialization from catalogue
$specs = Invoke-RestMethod -Method Get -Uri "$base/competencies/specializations/all"
$radSafety = $specs | Where-Object { $_.code -eq "RAD-SAFETY" }
$specBody = @{ employeeId = $emp.id; specializationId = $radSafety.id; level = "INTERMEDIATE"; certifiedDate = "2025-06-01T00:00:00.000Z"; expiryDate = "2028-06-01T00:00:00.000Z"; issuingBody = "ETA" } | ConvertTo-Json
$spec = Invoke-RestMethod -Method Post -Uri "$base/competencies/specializations" -Headers $H -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes($specBody))
Write-Host "7. specialization assigned: $($radSafety.nameEn) level=$($spec.level) expiry=$($spec.expiryDate)"

# 8. Employee detail shows everything
$detail = Invoke-RestMethod -Method Get -Uri "$base/employees/$($emp.id)" -Headers $H
Write-Host "8. detail: competencies=$($detail.competencies.Count) specializations=$($detail.specializations.Count) transfers=$($detail.transferHistory.Count)"

# 9. Department change records a transfer
$patchBody = @{ departmentId = $ict.id; titleEn = "ICT Officer (transferred)" } | ConvertTo-Json
$upd = Invoke-RestMethod -Method Patch -Uri "$base/employees/$($emp.id)" -Headers $H -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes($patchBody))
$detail2 = Invoke-RestMethod -Method Get -Uri "$base/employees/$($emp.id)" -Headers $H
Write-Host "9. after transfer: dept=$($upd.department.code) title='$($upd.titleEn)' transfer records=$($detail2.transferHistory.Count)"

# 10. Inspector cannot manage employees
$insp = Invoke-RestMethod -Method Post -Uri "$base/auth/demo-login" -ContentType "application/json" -Body '{"role":"INSPECTOR"}'
try {
  Invoke-RestMethod -Method Patch -Uri "$base/employees/$($emp.id)" -Headers @{ Authorization = "Bearer $($insp.token)" } -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes('{"titleEn":"Hacked"}')) | Out-Null
  Write-Host "10. inspector edit: ALLOWED (BAD)"
} catch {
  Write-Host "10. inspector edit: $($_.Exception.Response.StatusCode.value__) (expected 403)"
}

# 11. Deactivate (soft)
$del = Invoke-RestMethod -Method Delete -Uri "$base/employees/$($emp.id)" -Headers $H
Write-Host "11. deactivated: status=$($del.status) (record id kept: $($del.employeeId))"

# 12. HR cannot delete the employee's user account (users API admin-only)
try {
  Invoke-RestMethod -Method Delete -Uri "$base/users/$($emp.userId)" -Headers $H | Out-Null
  Write-Host "12. HR delete user: ALLOWED (BAD)"
} catch {
  Write-Host "12. HR delete user: $($_.Exception.Response.StatusCode.value__) (expected 403)"
}
