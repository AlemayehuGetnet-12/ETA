[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$base = "http://localhost:5173/api"

$login = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes('{"email":"superadmin@eta.gov.et","password":"SuperAdmin@123"}'))
$t = $login.token
$H = @{ Authorization = "Bearer $t" }

# 1. Roles list (page data)
$roles = Invoke-RestMethod -Method Get -Uri "$base/roles" -Headers $H
Write-Host "1. roles list: $($roles.Count) roles, categories: $((($roles | Select-Object -ExpandProperty category | Sort-Object -Unique)) -join ',')"

# 2. Permission matrix
$matrix = Invoke-RestMethod -Method Get -Uri "$base/permissions/matrix" -Headers $H
$resources = ($matrix.PSObject.Properties.Name)
$total = ($matrix.PSObject.Properties.Value | Measure-Object).Count
Write-Host "2. matrix: $($resources.Count) resources, $total permissions"

# 3. Create custom role with 2 permissions
$inspPerms = $matrix.INSPECTIONS | Select-Object -First 2
$codes = @($inspPerms.code)
$body = @{
  code = "SAFETY_AUDITOR_TEST"
  nameEn = "Safety Auditor (Test)"
  nameAm = "የደህንነት ኦዲተር (ሙከራ)"
  description = "Phase 5 test role"
  permissionCodes = $codes
} | ConvertTo-Json -Depth 5
$new = Invoke-RestMethod -Method Post -Uri "$base/roles" -Headers $H -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes($body))
Write-Host "3. created: $($new.code) category=$($new.category) perms=$($new._count.rolePermissions)"

# 4. Read back its permissions
$perms = Invoke-RestMethod -Method Get -Uri "$base/roles/$($new.id)/permissions" -Headers $H
Write-Host "4. assigned permissions: $(($perms.code) -join ', ')"

# 5. Patch: replace permission set
$more = @($matrix.INSPECTIONS.code) + @($matrix.REPORTS | Select-Object -First 1 | ForEach-Object { $_.code })
$patch = @{ permissionCodes = $more; nameEn = "Safety Auditor (Updated)" } | ConvertTo-Json -Depth 5
$upd = Invoke-RestMethod -Method Patch -Uri "$base/roles/$($new.id)" -Headers $H -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes($patch))
$perms2 = Invoke-RestMethod -Method Get -Uri "$base/roles/$($new.id)/permissions" -Headers $H
Write-Host "5. after patch: nameEn='$($upd.nameEn)' perms=$($perms2.Count) (was $($perms.Count))"

# 6. Role detail (drawer)
$detail = Invoke-RestMethod -Method Get -Uri "$base/roles/$($new.id)" -Headers $H
Write-Host "6. detail: rolePermissions=$($detail.rolePermissions.Count) userRoles=$($detail._count.userRoles)"

# 7. Duplicate code rejected
try {
  Invoke-RestMethod -Method Post -Uri "$base/roles" -Headers $H -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes($body)) | Out-Null
  Write-Host "7. duplicate code: ALLOWED (BAD)"
} catch {
  Write-Host "7. duplicate code: $($_.Exception.Response.StatusCode.value__) (expected 409)"
}

# 8. System role delete rejected
$sysRole = $roles | Where-Object { $_.code -eq "INSPECTOR" }
try {
  Invoke-RestMethod -Method Delete -Uri "$base/roles/$($sysRole.id)" -Headers $H | Out-Null
  Write-Host "8. system role delete: ALLOWED (BAD)"
} catch {
  Write-Host "8. system role delete: $($_.Exception.Response.StatusCode.value__) (expected 400)"
}

# 9. SUPER_ADMIN permission modification rejected
$super = $roles | Where-Object { $_.code -eq "SUPER_ADMIN" }
$superPatch = @{ permissionCodes = @("USERS:READ") } | ConvertTo-Json
try {
  Invoke-RestMethod -Method Patch -Uri "$base/roles/$($super.id)" -Headers $H -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes($superPatch)) | Out-Null
  Write-Host "9. super admin perm change: ALLOWED (BAD)"
} catch {
  Write-Host "9. super admin perm change: $($_.Exception.Response.StatusCode.value__) (expected 400)"
}

# 10. Non-admin (inspector) cannot create roles
$insp = Invoke-RestMethod -Method Post -Uri "$base/auth/demo-login" -ContentType "application/json" -Body '{"role":"INSPECTOR"}'
try {
  Invoke-RestMethod -Method Post -Uri "$base/roles" -Headers @{ Authorization = "Bearer $($insp.token)" } -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes($body)) | Out-Null
  Write-Host "10. inspector create role: ALLOWED (BAD)"
} catch {
  Write-Host "10. inspector create role: $($_.Exception.Response.StatusCode.value__) (expected 403)"
}

# 11. Admin (SYSTEM_ADMINISTRATOR) can create custom roles
$adm = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes('{"email":"admin@eta.gov.et","password":"Admin@1234"}'))
$adminBody = @{ code = "COMPLIANCE_VIEWER_TEST"; nameEn = "Compliance Viewer (Test)"; nameAm = "ተሟሟቅ ተመልካች (ሙከራ)"; permissionCodes = @("COMPANIES:READ","INSPECTIONS:READ") } | ConvertTo-Json -Depth 5
$admRole = Invoke-RestMethod -Method Post -Uri "$base/roles" -Headers @{ Authorization = "Bearer $($adm.token)" } -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes($adminBody))
Write-Host "11. admin created: $($admRole.code) perms=$($admRole._count.rolePermissions)"

# 12. Cleanup: super admin deletes both test roles
Invoke-RestMethod -Method Delete -Uri "$base/roles/$($new.id)" -Headers $H | Out-Null
Invoke-RestMethod -Method Delete -Uri "$base/roles/$($admRole.id)" -Headers $H | Out-Null
$after = Invoke-RestMethod -Method Get -Uri "$base/roles" -Headers $H
Write-Host "12. cleanup: $($after.Count) roles remain (was $($roles.Count))"
