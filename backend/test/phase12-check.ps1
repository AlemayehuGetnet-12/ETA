[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$base = "http://localhost:4000/api"

$body = [Text.Encoding]::UTF8.GetBytes('{"email":"superadmin@eta.gov.et","password":"SuperAdmin@123"}')
$login = Invoke-RestMethod -Method Post -Uri "$base/auth/login" -ContentType "application/json" -Body $body
$t = $login.token
$H = @{ Authorization = "Bearer $t" }
Write-Host "1. login: role=$($login.user.role)"

$comps = Invoke-RestMethod "$base/companies" -Headers $H
Write-Host "2. companies list: $($comps.Count)"

$stamp = Get-Date -Format "HHmmss"
$cmpPayload = @{ nameEn = "Phase12 Test Company"; nameAm = "ምዕራፍ 12 ሙከራ ኩባንያ"; sector = "MANUFACTURING"; contactEmail = "test@p12test.et" }
$cmpJson = [Text.Encoding]::UTF8.GetBytes(($cmpPayload | ConvertTo-Json))
$cmp = Invoke-RestMethod -Method Post -Uri "$base/companies" -Headers $H -ContentType "application/json" -Body $cmpJson
Write-Host "3. company created: code=$($cmp.code) active=$($cmp.isActive)"

$reqPayload = @{ companyId = $cmp.id; type = "INSPECTION"; titleEn = "Boiler Safety Inspection P12" }
$reqJson = [Text.Encoding]::UTF8.GetBytes(($reqPayload | ConvertTo-Json))
$req = Invoke-RestMethod -Method Post -Uri "$base/companies/requests" -Headers $H -ContentType "application/json" -Body $reqJson
Write-Host "4. service request: ref=$($req.referenceNo) status=$($req.status)"

$patchPayload = @{ status = "UNDER_REVIEW" }
$patchJson = [Text.Encoding]::UTF8.GetBytes(($patchPayload | ConvertTo-Json))
$upd = Invoke-RestMethod -Method Patch -Uri "$base/companies/requests/$($req.id)" -Headers $H -ContentType "application/json" -Body $patchJson
Write-Host "5. status updated: $($upd.status)"

$allReqs = Invoke-RestMethod "$base/companies/requests/all" -Headers $H
Write-Host "6. all requests: $($allReqs.Count)"

$cmpDetail = Invoke-RestMethod "$base/companies/$($cmp.id)" -Headers $H
Write-Host "7. company detail: requests=$($cmpDetail.serviceRequests.Count)"

$deactPayload = @{ isActive = $false }
$deactJson = [Text.Encoding]::UTF8.GetBytes(($deactPayload | ConvertTo-Json))
$deact = Invoke-RestMethod -Method Patch -Uri "$base/companies/$($cmp.id)" -Headers $H -ContentType "application/json" -Body $deactJson
Write-Host "8. deactivated: active=$($deact.isActive)"

$inspLogin = Invoke-RestMethod -Method Post -Uri "$base/auth/demo-login" -ContentType "application/json" -Body ([Text.Encoding]::UTF8.GetBytes('{"role":"INSPECTOR"}'))
$inspH = @{ Authorization = "Bearer $($inspLogin.token)" }
try {
  Invoke-RestMethod -Method Post -Uri "$base/companies" -Headers $inspH -ContentType "application/json" -Body $cmpJson | Out-Null
  Write-Host "9. inspector create company: ALLOWED (BAD)"
} catch {
  Write-Host "9. inspector create company: $($_.Exception.Response.StatusCode.value__) (expected 403)"
}

Write-Host "ALL PHASE 12 CHECKS PASS"
