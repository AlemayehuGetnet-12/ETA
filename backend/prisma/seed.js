// ETA-EMS — Phase 2 Seed
// Idempotent: safe to run multiple times
// Seeds: 24 Departments, 35 Roles, 14 Permission actions × resources, 1 Super Admin user
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const hash = (pw) => bcrypt.hashSync(pw, 10);

// ─── 24 DEPARTMENTS ───────────────────────────────────────────
const DEPARTMENTS = [
  // A. Technical (5)
  { code:"ELECT", nameEn:"Electrical and Electronics Technology",   nameAm:"ኤሌክትሪካልና ኤሌክትሮኒክስ ቴክኖሎጂ",          type:"TECHNICAL",  sortOrder:1 },
  { code:"PLANT", nameEn:"Plant and Machinery Technology",          nameAm:"ፋብሪካና ማሽን ቴክኖሎጂ",                    type:"TECHNICAL",  sortOrder:2 },
  { code:"CHEM",  nameEn:"Chemical Technology",                     nameAm:"ኬሚካል ቴክኖሎጂ",                          type:"TECHNICAL",  sortOrder:3 },
  { code:"RADT",  nameEn:"Radiation and Nuclear Technology",        nameAm:"ጨረራና ኒውክሌር ቴክኖሎጂ",                   type:"TECHNICAL",  sortOrder:4 },
  { code:"MATL",  nameEn:"Materials Science and Emerging Technology",nameAm:"ቁሳቁሶች ሳይንስና አዳዲስ ቴክኖሎጂ",           type:"TECHNICAL",  sortOrder:5 },
  // B. Support (19)
  { code:"EXEC",  nameEn:"Executive Management and Administration", nameAm:"ሥራ አስፈጻሚ አስተዳደርና አስተዳደር",           type:"SUPPORT",    sortOrder:6 },
  { code:"HR",    nameEn:"Human Resources",                         nameAm:"የሰው ሀብት",                              type:"SUPPORT",    sortOrder:7 },
  { code:"FIN",   nameEn:"Finance and Budget",                      nameAm:"ፋይናንስና በጀት",                          type:"SUPPORT",    sortOrder:8 },
  { code:"LEGAL", nameEn:"Legal Affairs and Regulatory Compliance", nameAm:"የህግ ጉዳዮችና ቁጥጥር ተሟሟቅ",               type:"SUPPORT",    sortOrder:9 },
  { code:"ICT",   nameEn:"ICT and Digital Services",                nameAm:"አይሲቲና ዲጂታል አገልግሎቶች",                 type:"SUPPORT",    sortOrder:10 },
  { code:"PROC",  nameEn:"Procurement and Property Management",     nameAm:"ግዥና ንብረት አስተዳደር",                    type:"SUPPORT",    sortOrder:11 },
  { code:"PME",   nameEn:"Planning, Monitoring and Evaluation",     nameAm:"ዕቅድ፣ ክትትልና ግምገማ",                   type:"SUPPORT",    sortOrder:12 },
  { code:"AUDIT", nameEn:"Internal Audit and Risk Management",      nameAm:"የውስጥ ኦዲትና አደጋ አስተዳደር",              type:"SUPPORT",    sortOrder:13 },
  { code:"COMMS", nameEn:"Communication and Public Relations",      nameAm:"ኮሙኒኬሽንና ህዝብ ግንኙነት",                 type:"SUPPORT",    sortOrder:14 },
  { code:"INTL",  nameEn:"International Cooperation",               nameAm:"ዓለም አቀፍ ትብብር",                        type:"SUPPORT",    sortOrder:15 },
  { code:"RECS",  nameEn:"Document and Records Management",         nameAm:"ሰነዶችና መዝገቦች አስተዳደር",                 type:"SUPPORT",    sortOrder:16 },
  { code:"QUAL",  nameEn:"Quality Management",                      nameAm:"ጥራት አስተዳደር",                          type:"SUPPORT",    sortOrder:17 },
  { code:"RND",   nameEn:"Research and Development",                nameAm:"ምርምርና ልማት",                           type:"SUPPORT",    sortOrder:18 },
  { code:"CUST",  nameEn:"Customer Service",                        nameAm:"ደንበኛ አገልግሎት",                        type:"SUPPORT",    sortOrder:19 },
  { code:"PROJ",  nameEn:"Project Management",                      nameAm:"ፕሮጀክት አስተዳደር",                       type:"SUPPORT",    sortOrder:20 },
  { code:"ETHC",  nameEn:"Ethics and Anti-Corruption",              nameAm:"ስነ-ምግባርና ሙስና ቅነሳ",                  type:"SUPPORT",    sortOrder:21 },
  { code:"OHS",   nameEn:"Occupational Health and Safety",          nameAm:"የሥራ ቦታ ጤናና ደህንነት",                  type:"SUPPORT",    sortOrder:22 },
  { code:"GEN",   nameEn:"Gender and Social Affairs",               nameAm:"ጾታና ማህበራዊ ጉዳዮች",                    type:"SUPPORT",    sortOrder:23 },
  { code:"FAC",   nameEn:"Facilities and General Services",         nameAm:"ግቢ አስተዳደርና ጠቅላላ አገልግሎቶች",           type:"SUPPORT",    sortOrder:24 },
];

// ─── 35 PREDEFINED ROLES ──────────────────────────────────────
const ROLES = [
  // A. System Administration (2)
  { code:"SUPER_ADMIN",          nameEn:"Super Admin",                        nameAm:"ሱፐር አስተዳዳሪ",                   category:"SYSTEM_ADMIN",   isSystem:true },
  { code:"SYSTEM_ADMINISTRATOR", nameEn:"System Administrator",               nameAm:"ሥርዓት አስተዳዳሪ",                   category:"SYSTEM_ADMIN",   isSystem:true },
  // B. Executive Management (2)
  { code:"DIRECTOR_GENERAL",     nameEn:"Director General",                   nameAm:"ዋና ዳይሬክተር",                      category:"EXECUTIVE",      isSystem:true },
  { code:"DEPUTY_DIRECTOR_GENERAL",nameEn:"Deputy Director General",          nameAm:"ምክትል ዋና ዳይሬክተር",                 category:"EXECUTIVE",      isSystem:true },
  // C. Department Management (5)
  { code:"DEPARTMENT_HEAD",      nameEn:"Department Head",                    nameAm:"የክፍል ኃላፊ",                        category:"DEPT_MGMT",      isSystem:true },
  { code:"DEPUTY_DEPARTMENT_HEAD",nameEn:"Deputy Department Head",            nameAm:"ምክትል የክፍል ኃላፊ",                  category:"DEPT_MGMT",      isSystem:true },
  { code:"SECTION_HEAD",         nameEn:"Section Head",                       nameAm:"የሴክሽን ኃላፊ",                       category:"DEPT_MGMT",      isSystem:true },
  { code:"UNIT_COORDINATOR",     nameEn:"Unit Coordinator",                   nameAm:"ዩኒት ማስተባበሪያ",                    category:"DEPT_MGMT",      isSystem:true },
  { code:"TEAM_LEADER",          nameEn:"Team Leader",                        nameAm:"የቡድን መሪ",                          category:"DEPT_MGMT",      isSystem:true },
  // D. Technical Inspection (5)
  { code:"SENIOR_INSPECTOR",     nameEn:"Senior Inspector",                   nameAm:"ከፍተኛ ኢንስፔክተር",                  category:"TECHNICAL",      isSystem:true },
  { code:"INSPECTOR",            nameEn:"Inspector",                          nameAm:"ኢንስፔክተር",                          category:"TECHNICAL",      isSystem:true },
  { code:"TECHNICAL_EXPERT",     nameEn:"Technical Expert",                   nameAm:"ቴክኒካዊ ባለሙያ",                      category:"TECHNICAL",      isSystem:true },
  { code:"LABORATORY_OFFICER",   nameEn:"Laboratory Officer",                 nameAm:"ላቦራቶሪ ኃላፊ",                       category:"TECHNICAL",      isSystem:true },
  { code:"COMPLIANCE_OFFICER",   nameEn:"Compliance Officer",                 nameAm:"ተሟሟቅ ኃላፊ",                        category:"TECHNICAL",      isSystem:true },
  // E. Professional Support (4)
  { code:"HR_OFFICER",           nameEn:"HR Officer",                         nameAm:"የሰው ሀብት ኃላፊ",                     category:"SUPPORT_OFFICER",isSystem:true },
  { code:"FINANCE_OFFICER",      nameEn:"Finance Officer",                    nameAm:"የፋይናንስ ኃላፊ",                      category:"SUPPORT_OFFICER",isSystem:true },
  { code:"LEGAL_OFFICER",        nameEn:"Legal Officer",                      nameAm:"የህግ ኃላፊ",                          category:"SUPPORT_OFFICER",isSystem:true },
  { code:"ICT_OFFICER",          nameEn:"ICT Officer",                        nameAm:"አይሲቲ ኃላፊ",                        category:"SUPPORT_OFFICER",isSystem:true },
  // F. General and External (2)
  { code:"EMPLOYEE",             nameEn:"Employee",                           nameAm:"ሠራተኛ",                             category:"GENERAL",        isSystem:true },
  { code:"EXTERNAL_COMPANY_USER",nameEn:"External Company User",              nameAm:"የውጭ ኩባንያ ተጠቃሚ",                   category:"EXTERNAL",       isSystem:true },
  // G. Additional Technical (5)
  { code:"CHIEF_TECHNICAL_OFFICER",nameEn:"Chief Technical Officer",          nameAm:"ዋና ቴክኒካዊ ኃላፊ",                   category:"TECHNICAL",      isSystem:true },
  { code:"INSPECTION_COORDINATOR",nameEn:"Inspection Coordinator",            nameAm:"ኢንስፔክሽን ማስተባበሪያ",                 category:"TECHNICAL",      isSystem:true },
  { code:"INSPECTION_QA_OFFICER", nameEn:"Inspection Quality Assurance Officer",nameAm:"የኢንስፔክሽን ጥራት ማረጋገጫ ኃላፊ",      category:"TECHNICAL",      isSystem:true },
  { code:"STANDARDS_CERT_OFFICER",nameEn:"Standards and Certification Officer",nameAm:"ደረጃዎችና ምስክርነት ኃላፊ",             category:"TECHNICAL",      isSystem:true },
  { code:"TECHNICAL_RESEARCH_OFFICER",nameEn:"Technical Research Officer",    nameAm:"ቴክኒካዊ ምርምር ኃላፊ",                  category:"TECHNICAL",      isSystem:true },
  // H. Administration Support (5)
  { code:"PROCUREMENT_OFFICER",  nameEn:"Procurement Officer",                nameAm:"የግዥ ኃላፊ",                          category:"ADMIN_SUPPORT",  isSystem:true },
  { code:"PROPERTY_OFFICER",     nameEn:"Property and Asset Management Officer",nameAm:"ንብረትና ቁሳቁሶች አስተዳደር ኃላፊ",       category:"ADMIN_SUPPORT",  isSystem:true },
  { code:"PLANNING_OFFICER",     nameEn:"Planning and Monitoring Officer",    nameAm:"ዕቅድና ክትትል ኃላፊ",                   category:"ADMIN_SUPPORT",  isSystem:true },
  { code:"INTERNAL_AUDITOR",     nameEn:"Internal Auditor",                   nameAm:"የውስጥ ኦዲተር",                        category:"ADMIN_SUPPORT",  isSystem:true },
  { code:"RECORDS_OFFICER",      nameEn:"Document and Records Officer",       nameAm:"ሰነዶችና መዝገቦች ኃላፊ",                 category:"ADMIN_SUPPORT",  isSystem:true },
  // I. Specialized Support (5)
  { code:"QUALITY_MGMT_OFFICER", nameEn:"Quality Management Officer",         nameAm:"ጥራት አስተዳደር ኃላፊ",                 category:"SPECIALIZED",    isSystem:true },
  { code:"CUSTOMER_SERVICE_OFFICER",nameEn:"Customer Service Officer",        nameAm:"ደንበኛ አገልግሎት ኃላፊ",                category:"SPECIALIZED",    isSystem:true },
  { code:"PROJECT_MANAGER",      nameEn:"Project Manager",                    nameAm:"ፕሮጀክት አስተዳዳሪ",                   category:"SPECIALIZED",    isSystem:true },
  { code:"ETHICS_OFFICER",       nameEn:"Ethics and Anti-Corruption Officer", nameAm:"ስነ-ምግባርና ሙስና ቅነሳ ኃላፊ",          category:"SPECIALIZED",    isSystem:true },
  { code:"OHS_OFFICER",          nameEn:"Occupational Health and Safety Officer",nameAm:"የሥራ ቦታ ጤናና ደህንነት ኃላፊ",       category:"SPECIALIZED",    isSystem:true },
];

// ─── RESOURCES AND PERMISSIONS ────────────────────────────────
const RESOURCES = [
  "USERS","EMPLOYEES","DEPARTMENTS","SECTIONS","UNITS","TEAMS",
  "ROLES","PERMISSIONS","TASKS","REPORTS","INSPECTIONS","WORKFLOWS",
  "COMPANIES","DOCUMENTS","SETTINGS","AUDIT_LOGS","NOTIFICATIONS",
  "POSITIONS","SPECIALIZATIONS","COMPETENCIES",
];

const ACTIONS = [
  "CREATE","READ","UPDATE","DELETE","APPROVE","REJECT",
  "ASSIGN","REVIEW","EXPORT","DOWNLOAD","UPLOAD",
  "MANAGE_USERS","MANAGE_ROLES","MANAGE_SETTINGS",
];

async function main() {
  console.log("\n🌱 ETA-EMS Phase 2 — Seeding database...\n");

  // 1. Departments
  console.log("📁 Seeding 24 departments...");
  for (const dept of DEPARTMENTS) {
    await prisma.department.upsert({
      where: { code: dept.code },
      update: { nameEn: dept.nameEn, nameAm: dept.nameAm, sortOrder: dept.sortOrder },
      create: dept,
    });
  }
  console.log(`   ✅ ${DEPARTMENTS.length} departments seeded`);

  // 2. Roles
  console.log("🎭 Seeding 35 predefined roles...");
  for (const role of ROLES) {
    await prisma.role.upsert({
      where: { code: role.code },
      update: { nameEn: role.nameEn, nameAm: role.nameAm, category: role.category },
      create: role,
    });
  }
  console.log(`   ✅ ${ROLES.length} roles seeded`);

  // 3. Permissions (action × resource combinations)
  console.log("🔑 Seeding permissions...");
  let permCount = 0;
  for (const resource of RESOURCES) {
    for (const action of ACTIONS) {
      const code = `${resource}:${action}`;
      await prisma.permission.upsert({
        where: { code },
        update: {},
        create: {
          code,
          action,
          resource,
          scope: "GLOBAL",
          description: `${action} on ${resource}`,
        },
      });
      permCount++;
    }
  }
  console.log(`   ✅ ${permCount} permissions seeded`);

  // 4. Assign all permissions to SUPER_ADMIN
  console.log("🛡️  Assigning all permissions to SUPER_ADMIN...");
  const superAdminRole = await prisma.role.findUnique({ where: { code: "SUPER_ADMIN" } });
  const allPerms = await prisma.permission.findMany();
  for (const perm of allPerms) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: superAdminRole.id, permissionId: perm.id } },
      update: {},
      create: { roleId: superAdminRole.id, permissionId: perm.id },
    });
  }
  console.log(`   ✅ ${allPerms.length} permissions assigned to SUPER_ADMIN`);

  // 5. Seed Super Admin user
  console.log("👤 Seeding Super Admin user...");
  const superAdminUser = await prisma.user.upsert({
    where: { email: "superadmin@eta.gov.et" },
    update: {},
    create: {
      email: "superadmin@eta.gov.et",
      username: "superadmin",
      password: hash("SuperAdmin@123"),
      nameEn: "Super Administrator",
      nameAm: "ሱፐር አስተዳዳሪ",
      status: "ACTIVE",
    },
  });

  // Link super admin to SUPER_ADMIN role
  await prisma.userRoleAssignment.upsert({
    where: { userId_roleId: { userId: superAdminUser.id, roleId: superAdminRole.id } },
    update: {},
    create: {
      userId: superAdminUser.id,
      roleId: superAdminRole.id,
      isActive: true,
      isTemporary: false,
    },
  });
  console.log(`   ✅ Super Admin user: superadmin@eta.gov.et / SuperAdmin@123`);

  // 6. Seed System Admin user
  console.log("👤 Seeding System Admin user...");
  const adminRole = await prisma.role.findUnique({ where: { code: "SYSTEM_ADMINISTRATOR" } });
  const adminUser = await prisma.user.upsert({
    where: { email: "admin@eta.gov.et" },
    update: {},
    create: {
      email: "admin@eta.gov.et",
      username: "admin",
      password: hash("Admin@1234"),
      nameEn: "System Administrator",
      nameAm: "ሥርዓት አስተዳዳሪ",
      status: "ACTIVE",
    },
  });
  await prisma.userRoleAssignment.upsert({
    where: { userId_roleId: { userId: adminUser.id, roleId: adminRole.id } },
    update: {},
    create: { userId: adminUser.id, roleId: adminRole.id, isActive: true, isTemporary: false },
  });

  // 7. Seed Director General user
  console.log("👤 Seeding demo users (DG, DDG)...");
  const dgRole = await prisma.role.findUnique({ where: { code: "DIRECTOR_GENERAL" } });
  const dgUser = await prisma.user.upsert({
    where: { email: "dg@eta.gov.et" },
    update: {},
    create: {
      email: "dg@eta.gov.et",
      username: "dg.belete",
      password: hash("Admin@1234"),
      nameEn: "Dr. Belete Molla",
      nameAm: "ዶ/ር በለጠ ሞላ",
      status: "ACTIVE",
    },
  });
  await prisma.userRoleAssignment.upsert({
    where: { userId_roleId: { userId: dgUser.id, roleId: dgRole.id } },
    update: {},
    create: { userId: dgUser.id, roleId: dgRole.id, isActive: true, isTemporary: false },
  });

  // 8. SiteSettings (preserve)
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton" },
  });

  // 9. Legacy OrgUnit tree (Phase 1 compatibility — unit workspaces / org chart)
  console.log("🌳 Seeding legacy OrgUnit tree...");
  const ORG_UNITS = [
    { slug: "eta", nameEn: "Ethiopian Technology Authority", nameAm: "የኢትዮጵያ ቴክኖሎጂ ባለሥልጣን", tier: "GOVERNANCE", domain: "GOVERNANCE", sortOrder: 1 },
    { slug: "office-of-the-dg", nameEn: "Office of the Director General", nameAm: "ጽ/ቤት ዋና ዳይሬክተር", tier: "EXECUTIVE", domain: "GOVERNANCE", sortOrder: 2, parent: "eta" },
    { slug: "radiation-nuclear-directorate", nameEn: "Radiation and Nuclear Technology Directorate", nameAm: "የጨረራና ኒውክሌር ቴክኖሎጂ ዳይሬክቶሬት", tier: "DDG_DIVISION", domain: "TECHNICAL_REGULATION", sortOrder: 3, parent: "eta" },
    { slug: "electrical-directorate", nameEn: "Electrical and Electronics Technology Directorate", nameAm: "የኤሌክትሪካልና ኤሌክትሮኒክስ ዳይሬክቶሬት", tier: "DDG_DIVISION", domain: "TECHNICAL_REGULATION", sortOrder: 4, parent: "eta" },
    { slug: "chemical-directorate", nameEn: "Chemical Technology Directorate", nameAm: "የኬሚካል ቴክኖሎጂ ዳይሬክቶሬት", tier: "DDG_DIVISION", domain: "TECHNICAL_REGULATION", sortOrder: 5, parent: "eta" },
    { slug: "radiation-safety-dept", nameEn: "Radiation Safety Department", nameAm: "የጨረራ ደህንነት ክፍል", tier: "DEPARTMENT", domain: "TECHNICAL_REGULATION", sortOrder: 6, parent: "radiation-nuclear-directorate" },
    { slug: "nuclear-regulatory-dept", nameEn: "Nuclear Regulatory Department", nameAm: "የኒውክሌር ቁጥጥር ክፍል", tier: "DEPARTMENT", domain: "TECHNICAL_REGULATION", sortOrder: 7, parent: "radiation-nuclear-directorate" },
    { slug: "electrical-safety-dept", nameEn: "Electrical Safety Department", nameAm: "የኤሌክትሪካል ደህንነት ክፍል", tier: "DEPARTMENT", domain: "TECHNICAL_REGULATION", sortOrder: 8, parent: "electrical-directorate" },
    { slug: "inspection-compliance-dept", nameEn: "Inspection and Compliance Department", nameAm: "የኢንስፔክሽንና ተሟሟቅ ክፍል", tier: "DEPARTMENT", domain: "INSPECTION_COMPLIANCE", sortOrder: 9, parent: "chemical-directorate" },
    { slug: "hr-dept", nameEn: "Human Resources Department", nameAm: "የሰው ሀብት ክፍል", tier: "DEPARTMENT", domain: "ADMIN_SUPPORT", sortOrder: 10, parent: "eta" },
    { slug: "ict-dept", nameEn: "ICT and Digital Services Department", nameAm: "አይሲቲና ዲጂታል አገልግሎቶች ክፍል", tier: "DEPARTMENT", domain: "ADMIN_SUPPORT", sortOrder: 11, parent: "eta" },
    { slug: "radiation-inspection-unit", nameEn: "Radiation Inspection Unit", nameAm: "የጨረራ ኢንስፔክሽን ዩኒት", tier: "WORK_PROCESS", domain: "INSPECTION_COMPLIANCE", sortOrder: 12, parent: "radiation-safety-dept" },
    { slug: "licensing-unit", nameEn: "Licensing and Permit Unit", nameAm: "የፈቃድና ወረቀት ዩኒት", tier: "WORK_PROCESS", domain: "TECHNICAL_REGULATION", sortOrder: 13, parent: "radiation-safety-dept" },
    { slug: "compliance-audit-unit", nameEn: "Compliance Audit Unit", nameAm: "የተሟሟቅ ኦዲት ዩኒት", tier: "WORK_PROCESS", domain: "INSPECTION_COMPLIANCE", sortOrder: 14, parent: "inspection-compliance-dept" },
    { slug: "amhara-regional-office", nameEn: "Amhara Regional Office", nameAm: "የአማራ ክልል ጽ/ቤት", tier: "REGIONAL", domain: "REGIONAL", sortOrder: 15, parent: "eta" },
    { slug: "oromia-regional-office", nameEn: "Oromia Regional Office", nameAm: "የኦሮሚያ ክልል ጽ/ቤት", tier: "REGIONAL", domain: "REGIONAL", sortOrder: 16, parent: "eta" },
  ];
  const slugToId = {};
  for (const u of ORG_UNITS) {
    const created = await prisma.orgUnit.upsert({
      where: { slug: u.slug },
      update: { nameEn: u.nameEn, nameAm: u.nameAm, sortOrder: u.sortOrder },
      create: {
        slug: u.slug,
        nameEn: u.nameEn,
        nameAm: u.nameAm,
        tier: u.tier,
        domain: u.domain,
        sortOrder: u.sortOrder,
        parentId: u.parent ? slugToId[u.parent] : null,
        kpiCompletion: Math.round(Math.random() * 40 + 55),
        kpiCompliance: Math.round(Math.random() * 30 + 65),
        kpiInspections: Math.round(Math.random() * 20),
      },
    });
    slugToId[u.slug] = created.id;
  }
  console.log(`   ✅ ${ORG_UNITS.length} org units seeded`);

  // 10. Demo users for the main role families (used by demo-login)
  console.log("👤 Seeding demo role users...");
  const DEMO_USERS = [
    { email: "ddg@eta.gov.et", roleCode: "DEPUTY_DIRECTOR_GENERAL", nameEn: "Deputy DG (Demo)", nameAm: "ምክትል ዋና ዳይሬክተር (ማሳያ)" },
    { email: "dept.head@eta.gov.et", roleCode: "DEPARTMENT_HEAD", nameEn: "Department Head (Demo)", nameAm: "የክፍል ኃላፊ (ማሳያ)" },
    { email: "inspector@eta.gov.et", roleCode: "INSPECTOR", nameEn: "Inspector (Demo)", nameAm: "ኢንስፔክተር (ማሳያ)" },
    { email: "hr@eta.gov.et", roleCode: "HR_OFFICER", nameEn: "HR Officer (Demo)", nameAm: "የሰው ሀብት ኃላፊ (ማሳያ)" },
  ];
  for (const d of DEMO_USERS) {
    const role = await prisma.role.findUnique({ where: { code: d.roleCode } });
    if (!role) continue;
    const user = await prisma.user.upsert({
      where: { email: d.email },
      update: {},
      create: {
        email: d.email,
        username: d.email.split("@")[0],
        password: hash("Demo@1234"),
        nameEn: d.nameEn,
        nameAm: d.nameAm,
        status: "ACTIVE",
      },
    });
    await prisma.userRoleAssignment.upsert({
      where: { userId_roleId: { userId: user.id, roleId: role.id } },
      update: {},
      create: { userId: user.id, roleId: role.id, isActive: true, isTemporary: false },
    });
  }
  console.log(`   ✅ ${DEMO_USERS.length} demo role users (password: Demo@1234)`);

  // 10b. Technical specialization catalogue
  console.log("🎓 Seeding technical specializations...");
  const SPECIALIZATIONS = [
    { code: "RAD-SAFETY", nameEn: "Radiation Safety", nameAm: "የጨረራ ደህንነት", domain: "RADIATION" },
    { code: "NUCLEAR-REG", nameEn: "Nuclear Regulation", nameAm: "የኒውክሌር ቁጥጥር", domain: "RADIATION" },
    { code: "ELEC-SAFETY", nameEn: "Electrical Safety", nameAm: "የኤሌክትሪካል ደህንነት", domain: "ELECTRICAL" },
    { code: "ELEC-DESIGN", nameEn: "Electrical Design Review", nameAm: "የኤሌክትሪካል ዲዛይን ግምገማ", domain: "ELECTRICAL" },
    { code: "CHEM-ANALYSIS", nameEn: "Chemical Analysis", nameAm: "ኬሚካል ትንተና", domain: "CHEMICAL" },
    { code: "CHEM-SAFETY", nameEn: "Chemical Safety", nameAm: "የኬሚካል ደህንነት", domain: "CHEMICAL" },
    { code: "MATL-TEST", nameEn: "Materials Testing", nameAm: "የቁሳቁሶች ሙከራ", domain: "MATERIAL" },
    { code: "PLANT-INSPECT", nameEn: "Plant and Machinery Inspection", nameAm: "የፋብሪካና ማሽን ኢንስፔክሽን", domain: "PLANT" },
  ];
  for (const s of SPECIALIZATIONS) {
    await prisma.technicalSpecialization.upsert({
      where: { code: s.code },
      update: { nameEn: s.nameEn, nameAm: s.nameAm },
      create: s,
    });
  }
  console.log(`   ✅ ${SPECIALIZATIONS.length} specializations seeded`);

  // 11. Sample tasks + reports (linked to legacy units)
  console.log("📋 Seeding sample tasks and reports...");
  const unitId = slugToId["radiation-safety-dept"];
  const dgUser2 = dgUser;
  const taskCount = await prisma.task.count();
  if (taskCount === 0) {
    await prisma.task.createMany({
      data: [
        { titleEn: "Annual radiation facility audit", titleAm: "ዓመታዊ የጨረራ ተቋም ኦዲት", status: "IN_PROGRESS", priority: "HIGH", legacyUnitId: unitId, creatorId: dgUser2.id, dueDate: new Date(Date.now() + 14 * 864e5) },
        { titleEn: "Update licensing checklist", titleAm: "የፈቃድ አርት ዝርዝር ማዘመን", status: "PENDING", priority: "MEDIUM", legacyUnitId: unitId, creatorId: dgUser2.id },
        { titleEn: "Q1 compliance report draft", titleAm: "የቀደምት ሩብ ጊዜ ተሟሟቅ ሪፖርት ረቂቅ", status: "REVIEW", priority: "MEDIUM", legacyUnitId: unitId, creatorId: dgUser2.id },
      ],
    });
    await prisma.report.createMany({
      data: [
        { titleEn: "Radiation facility inspection summary", titleAm: "የጨረራ ተቋም ኢንስፔክሽን ማጠቃለያ", type: "FIELD", status: "SUBMITTED", legacyUnitId: unitId, authorId: dgUser2.id },
        { titleEn: "Annual compliance overview", titleAm: "ዓመታዊ ተሟሟቅ አጠቃላይ እይታ", type: "ANNUAL", status: "DRAFT", legacyUnitId: unitId, authorId: dgUser2.id },
      ],
    });
  }
  console.log("   ✅ Sample tasks and reports seeded");

  console.log("\n✅ Phase 2+3 database seeding complete!");
  console.log("   Departments: 24");
  console.log("   Roles: 35");
  console.log(`   Permissions: ${permCount}`);
  console.log("   Org Units: " + ORG_UNITS.length);
  console.log("   Users: 7 (superadmin, admin, dg, ddg, dept.head, inspector, hr)");
  console.log("\n📋 Login credentials:");
  console.log("   superadmin@eta.gov.et  /  SuperAdmin@123");
  console.log("   admin@eta.gov.et       /  Admin@1234");
  console.log("   dg@eta.gov.et          /  Admin@1234");
  console.log("   demo users (ddg/dept.head/inspector/hr) /  Demo@1234\n");
}

main()
  .catch(e => { console.error("❌ Seed failed:", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
