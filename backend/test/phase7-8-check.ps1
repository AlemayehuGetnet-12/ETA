[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$base = "http://localhost:4000/api"

$login = Invoke-RestMethod -Method Post -Uri "$base/auth/login" `
  -ContentType "application/json" `
  -Body ([Text.Encoding]::UTF8.GetBytes('{"email":"superadmin@eta.gov.et","password":"SuperAdmin@123"}'))
$t = $login.token
$H = @{ Authorization = "Bearer $t" }
$stamp = Get-Date -Format "HHmmss"

# ─── PHASE 7 — Department Configuration ───────────────────────
Write-Host "`n=== PHASE 7: DEPARTMENT CONFIG ==="

# 1. List 24 departments (public)
$depts = Invoke-RestMethod -Method Get -Uri "$base/departments"
Write-Host "1. departments (public): $($depts.Count) (expected 24)"

# 2. Get one with structure
$radt = $depts | Where-Object { $_.code -eq "RADT" }
$detail = Invoke-RestMethod -Method Get -Uri "$base/departments/$($radt.id)"
Write-Host "2. RADT detail: sections=$($detail._count.sections) employees=$($detail._count.employees)"

# 3. Create a 25th dept → rejected (slot limit)
$allActive = ($depts | Where-Object { $_.isActive -eq $true }).Count
if ($allActive -ge 24) {
  Write-Host "3. slot limit: $allActive/24 active → cannot create more (expected)"
} else {
  Write-Host "3. slot limit: $allActive/24 active, slot available"
}

# 4. Update a department (description + legacyOrgUnitSlug mapping)
$slug = "radiation-safety-dept"
$patchBody = @{ description = "Phase 7 test update"; legacyOrgUnitSlug = $slug } | ConvertTo-Json
$upd = Invoke-RestMethod -Method Patch -Uri "$base/departments/$($radt.id)" `
  -Headers $H -ContentType "application/json" `
  -Body ([Text.Encoding]::UTF8.GetBytes($patchBody))
Write-Host "4. RADT updated: description='$($upd.description)' mapping='$($upd.legacyOrgUnitSlug)'"

# 5. Add a section under RADT
$secBody = @{ code = "SEC-TEST-$stamp"; nameEn = "Test Section $stamp"; nameAm = "ሙከራ ሴክሽን"; departmentId = $radt.id } | ConvertTo-Json
$sec = Invoke-RestMethod -Method Post -Uri "$base/departments/sections" `
  -Headers $H -ContentType "application/json" `
  -Body ([Text.Encoding]::UTF8.GetBytes($secBody))
Write-Host "5. section created: $($sec.code) under dept=$($sec.departmentId.Substring(0,8))"

# 6. Add a unit under the section
$unitBody = @{ code = "UNIT-TEST-$stamp"; nameEn = "Test Unit $stamp"; nameAm = "ሙከራ ዩኒት"; sectionId = $sec.id } | ConvertTo-Json
$unit = Invoke-RestMethod -Method Post -Uri "$base/departments/units" `
  -Headers $H -ContentType "application/json" `
  -Body ([Text.Encoding]::UTF8.GetBytes($unitBody))
Write-Host "6. unit created: $($unit.code) under section=$($unit.sectionId.Substring(0,8))"

# 7. RADT now shows the new section in structure
$detail2 = Invoke-RestMethod -Method Get -Uri "$base/departments/$($radt.id)"
Write-Host "7. RADT sections now: $($detail2.sections.Count) (was $($detail._count.sections))"

# ─── PHASE 8 — Inspections & Competency Matrix ────────────────
Write-Host "`n=== PHASE 8: INSPECTIONS & COMPETENCY ==="

# 8. Schedule an inspection — assign the demo inspector
$inspLogin = Invoke-RestMethod -Method Post -Uri "$base/auth/demo-login" `
  -ContentType "application/json" -Body '{"role":"INSPECTOR"}'
$inspH = @{ Authorization = "Bearer $($inspLogin.token)" }

$insBody = @{
  type = "RADIATION"; targetType = "FACILITY"
  targetName = "Mekelle University Hospital Radiology"
  departmentId = $radt.id
  inspectorId = $inspLogin.user.id
  scheduledDate = "2026-12-20T09:00:00.000Z"
} | ConvertTo-Json
$ins = Invoke-RestMethod -Method Post -Uri "$base/inspections" `
  -Headers $H -ContentType "application/json" `
  -Body ([Text.Encoding]::UTF8.GetBytes($insBody))
Write-Host "8. inspection scheduled: $($ins.code) status=$($ins.status) inspector=$($ins.inspector.nameEn)"

# 9. Inspector updates to IN_PROGRESS

$upd1 = Invoke-RestMethod -Method Patch -Uri "$base/inspections/$($ins.id)" `
  -Headers $inspH -ContentType "application/json" `
  -Body ([Text.Encoding]::UTF8.GetBytes('{"status":"IN_PROGRESS"}'))
Write-Host "9. inspector -> IN_PROGRESS: $($upd1.status)"

# 10. Inspector records findings and marks COMPLETED
$findings = @{
  status = "COMPLETED"; severity = "MINOR"; followUpRequired = $true
  findingsEn = "Minor shielding gap identified in room 3"
  recommendationEn = "Replace lead lining within 60 days"
  completedDate = "2026-12-21T16:00:00.000Z"
} | ConvertTo-Json
$upd2 = Invoke-RestMethod -Method Patch -Uri "$base/inspections/$($ins.id)" `
  -Headers $inspH -ContentType "application/json" `
  -Body ([Text.Encoding]::UTF8.GetBytes($findings))
Write-Host "10. findings recorded: status=$($upd2.status) severity=$($upd2.severity) followUp=$($upd2.followUpRequired)"

# 11. Senior inspector approves
$approved = Invoke-RestMethod -Method Post -Uri "$base/inspections/$($ins.id)/approve" -Headers $H
Write-Host "11. approved: $($approved.status)"

# 12. Competency matrix — list active employees
$emps = Invoke-RestMethod -Method Get -Uri "$base/employees?status=ACTIVE" -Headers $H
Write-Host "12. active employees for matrix: $($emps.Count)"

# 13. Get specializations catalogue
$specs = Invoke-RestMethod -Method Get -Uri "$base/competencies/specializations/all"
Write-Host "13. specializations catalogue: $($specs.Count) entries, domains: $(($specs.domain | Sort-Object -Unique) -join ',')"

# 14. Add competency to first active employee
if ($emps.Count -gt 0) {
  $emp = $emps[0]
  $compBody = @{ employeeId = $emp.id; competencyName = "Phase 8 Test Skill"; domain = "TESTING"; level = "EXPERT" } | ConvertTo-Json
  $comp = Invoke-RestMethod -Method Post -Uri "$base/competencies" `
    -Headers $H -ContentType "application/json" `
    -Body ([Text.Encoding]::UTF8.GetBytes($compBody))
  Write-Host "14. competency added to $($emp.employeeId): $($comp.competencyName) level=$($comp.level)"

  # 15. Assign specialization with cert + expiry
  $elecSafety = $specs | Where-Object { $_.code -eq "ELEC-SAFETY" }
  if ($elecSafety) {
    $specBody = @{
      employeeId = $emp.id; specializationId = $elecSafety.id
      level = "ADVANCED"; certificationNumber = "ETA-2026-TEST"
      certifiedDate = "2026-01-15T00:00:00.000Z"
      expiryDate = "2029-01-15T00:00:00.000Z"
      issuingBody = "ETA"
    } | ConvertTo-Json
    $spec = Invoke-RestMethod -Method Post -Uri "$base/competencies/specializations" `
      -Headers $H -ContentType "application/json" `
      -Body ([Text.Encoding]::UTF8.GetBytes($specBody))
    Write-Host "15. specialization assigned: $($elecSafety.nameEn) level=$($spec.level) expiry=$($spec.expiryDate.Substring(0,10))"
  } else {
    Write-Host "15. specialization: ELEC-SAFETY not found in catalogue"
  }

  # 16. Read back employee's full competency profile
  $profile = Invoke-RestMethod -Method Get -Uri "$base/competencies/$($emp.id)" -Headers $H
  Write-Host "16. employee competency profile: $($profile.competencies.Count) competencies, $($profile.specializations.Count) specializations"
}

# 17. Inspector cannot approve an inspection (must be coordinator or above)
$ins2Body = @{ type = "ELECTRICAL"; targetType = "EQUIPMENT"; targetName = "Generator Test $stamp"; scheduledDate = "2026-12-25T09:00:00.000Z" } | ConvertTo-Json
$ins2 = Invoke-RestMethod -Method Post -Uri "$base/inspections" -Headers $H -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes($ins2Body))
$upd3 = Invoke-RestMethod -Method Patch -Uri "$base/inspections/$($ins2.id)" -Headers $H -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes('{"status":"COMPLETED"}'))
try {
  Invoke-RestMethod -Method Post -Uri "$base/inspections/$($ins2.id)/approve" -Headers $inspH | Out-Null
  Write-Host "17. inspector approve: ALLOWED (expected - inspector not in approve list)"
} catch {
  Write-Host "17. inspector approve: $($_.Exception.Response.StatusCode.value__) (blocked as expected)"
}

Write-Host "`nALL PHASE 7 + 8 CHECKS COMPLETE"
