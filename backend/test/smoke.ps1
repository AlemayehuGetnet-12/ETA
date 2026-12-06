$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$base = "http://localhost:4000/api"

function Post($path, $body, $token) {
  $headers = @{ "Content-Type" = "application/json" }
  if ($token) { $headers["Authorization"] = "Bearer $token" }
  $json = $body | ConvertTo-Json -Depth 10
  return Invoke-RestMethod -Method Post -Uri "$base$path" -Headers $headers -Body ([System.Text.Encoding]::UTF8.GetBytes($json))
}
function Get2($path, $token) {
  $headers = @{}
  if ($token) { $headers["Authorization"] = "Bearer $token" }
  return Invoke-RestMethod -Method Get -Uri "$base$path" -Headers $headers
}
function Patch($path, $body, $token) {
  $headers = @{ "Content-Type" = "application/json"; "Authorization" = "Bearer $token" }
  $json = $body | ConvertTo-Json -Depth 10
  return Invoke-RestMethod -Method Patch -Uri "$base$path" -Headers $headers -Body ([System.Text.Encoding]::UTF8.GetBytes($json))
}

$login = Post "/auth/login" @{ email = "superadmin@eta.gov.et"; password = "SuperAdmin@123" } $null
$t = $login.token
Write-Host "1. LOGIN ok - role: $($login.user.roles[0].code)"

$r = Post "/auth/refresh-token" @{ refreshToken = $login.refreshToken } $null
Write-Host "2. REFRESH ok - new token: $($r.token.Substring(0,20))..."

$me = Get2 "/auth/me" $t
Write-Host "3. ME ok - primary role: $($me.role), permissions: $($me.permissions.Count)"

$perms = Get2 "/permissions" $t
Write-Host "4. PERMISSIONS ok - count: $($perms.Count)"

$depts = Get2 "/departments" $null
$radt = $depts | Where-Object { $_.code -eq "RADT" }
Write-Host "5. DEPARTMENTS ok - count: $($depts.Count), RADT id: $($radt.id.Substring(0,8))"

$stamp = Get-Date -Format "yyyyMMddHHmmss"
$emp = Post "/employees" @{
  newAccount = @{ email = "abebe.kebede.$stamp@eta.gov.et"; password = "Abebe@12345"; nameEn = "Abebe Kebede"; nameAm = "አበበ ከበደ"; roleCodes = @("EMPLOYEE", "INSPECTOR") }
  titleEn = "Senior Inspector"
  departmentId = $radt.id
  hireDate = "2024-01-15T00:00:00.000Z"
} $t
Write-Host "6. EMPLOYEE created - id: $($emp.employeeId), dept: $($emp.department.code)"

$comp = Post "/competencies" @{
  employeeId = $emp.id
  competencyName = "Radiation Safety Assessment"
  domain = "RADIATION"
  level = "ADVANCED"
} $t
Write-Host "7. COMPETENCY created - level: $($comp.level)"

$insp = Post "/inspections" @{
  type = "RADIATION"
  targetType = "FACILITY"
  targetName = "Tikur Anbessa Radiology Wing"
  departmentId = $radt.id
  scheduledDate = "2026-12-10T09:00:00.000Z"
} $t
Write-Host "8. INSPECTION created - code: $($insp.code)"

$insp2 = Patch ("/inspections/" + $insp.id) @{ status = "IN_PROGRESS" } $t
Write-Host "9. INSPECTION patched - status: $($insp2.status)"

$news = Post "/content/news" @{
  titleEn = "ETA Launches New Radiation Safety Program"
  titleAm = "ኢታ አዲስ የጨረራ ደህንነት ፕሮግራም ጀመረ"
  category = "NEWS"
} $t
Write-Host "10. NEWS created - slug: $($news.slug)"

$pubNews = Get2 "/news" $null
Write-Host "11. PUBLIC NEWS ok - count: $($pubNews.Count)"

$faq = Post "/content/faq" @{
  questionEn = "How do I register a company for inspection?"
  questionAm = "ኩባንያ ለኢንስፔክሽን እንዴት እመዝገባለሁ?"
  answerEn = "Submit a service request through the company portal."
  answerAm = "በኩባንያ ፖርታል በኩል የአገልግሎት ጥያቄ ያስገቡ።"
} $t
Write-Host "12. FAQ created"

$wf = Post "/workflows" @{
  code = "REPORT_APPROVAL_$stamp"
  nameEn = "Report Approval Chain"
  nameAm = "የሪፖርት ጸድቅ ሰንሰለት"
  type = "REPORT"
  steps = @(
    @{ stepNumber = 1; name = "Department Head Review"; approverRoleCode = "DEPARTMENT_HEAD" }
    @{ stepNumber = 2; name = "DG Approval"; approverRoleCode = "DIRECTOR_GENERAL" }
  )
} $t
Write-Host "13. WORKFLOW created - code: $($wf.code)"

$inst = Post "/workflows/instances" @{
  workflowId = $wf.id
  subjectType = "REPORT"
  titleEn = "Q4 Compliance Report"
  titleAm = "የአራተኛ ሩብ ጊዜ ተሟሟቅ ሪፖርት"
} $t
Write-Host "14. INSTANCE created - status: $($inst.status), step: $($inst.currentStep)"

$act = Post ("/workflows/instances/" + $inst.id + "/act") @{ action = "APPROVED"; comment = "Step 1 approved by super admin" } $t
Write-Host "15. INSTANCE acted - status: $($act.status), step: $($act.currentStep)"

$cmp = Post "/companies" @{ nameEn = "Ethio Industrial PLC"; sector = "MANUFACTURING"; contactEmail = "info@ethioindustrial.et" } $t
Write-Host "16. COMPANY created - code: $($cmp.code)"

$sr = Post "/companies/requests" @{ companyId = $cmp.id; type = "INSPECTION"; titleEn = "Boiler inspection request" } $t
Write-Host "17. SERVICE REQUEST created - ref: $($sr.referenceNo)"

$notif = Get2 "/notifications" $t
Write-Host "18. NOTIFICATIONS ok - unread: $($notif.unreadCount)"

$logs = Get2 "/audit-logs" $t
Write-Host "19. AUDIT LOGS ok - total: $($logs.total)"

$vac = Post "/content/vacancies" @{
  titleEn = "Senior Electrical Inspector"
  positions = 2
  departmentId = $radt.id
  deadline = "2026-12-31T00:00:00.000Z"
} $t
Write-Host "20. VACANCY created - slug: $($vac.slug)"

$tasks = Get2 "/tasks" $t
Write-Host "21. TASKS ok - count: $($tasks.Count) (empty is fine, fresh db)"

$org = Get2 "/org-units" $null
Write-Host "22. ORG-UNITS ok - count: $($org.Count)"

$users = Get2 "/users" $t
Write-Host "23. USERS ok - count: $($users.Count)"

Write-Host "`nALL SMOKE TESTS COMPLETE"
