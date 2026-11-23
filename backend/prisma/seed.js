// ETA Platform — Idempotent Prisma Seed
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();
const hash = (pw) => bcrypt.hashSync(pw, 10);

const UNITS = [
  // Tier 1
  { slug:"board-of-directors", nameEn:"Board of Directors", nameAm:"የዳይሬክተሮች ቦርድ", mandateEn:"Provides strategic oversight and approves authority-wide policies.", mandateAm:"ስትራቴጂካዊ ቁጥጥር ያቀርባል፣ ፖሊሲዎችን ያጸድቃል።", tier:"GOVERNANCE", domain:"GOVERNANCE", order:1, parentSlug:null },
  // Tier 2
  { slug:"director-general", nameEn:"Director General", nameAm:"ዋና ዳይሬክተር", mandateEn:"Leads overall ETA operations and represents the authority nationally and internationally.", mandateAm:"አጠቃላይ የኢቴአ ሥራዎችን ይመራል፣ ባለስልጣኑን ይወክላል።", tier:"EXECUTIVE", domain:"GOVERNANCE", order:1, parentSlug:"board-of-directors" },
  // Tier 3 — Exec Staff
  { slug:"internal-audit-directorate", nameEn:"Internal Audit Directorate", nameAm:"የውስጥ ኦዲት ዳይሬክቶሬት", mandateEn:"Conducts independent audits ensuring financial integrity and regulatory compliance.", mandateAm:"የፋይናንስ ሐቀኝነትና ደንቦችን ማክበርን ለማረጋገጥ ነፃ ኦዲቶችን ያካሂዳል።", tier:"EXEC_STAFF", domain:"EXECUTIVE_SUPPORT", order:1, parentSlug:"director-general" },
  { slug:"legal-affairs-directorate", nameEn:"Legal Affairs Directorate", nameAm:"የህግ ጉዳዮች ዳይሬክቶሬት", mandateEn:"Provides legal counsel, drafts regulations and manages all legal matters.", mandateAm:"የህግ ምክር ይሰጣል፣ ደንቦችን ያዘጋጃል፣ ሁሉንም የህግ ጉዳዮች ያስተዳድራል።", tier:"EXEC_STAFF", domain:"EXECUTIVE_SUPPORT", order:2, parentSlug:"director-general" },
  { slug:"public-relations-communication-directorate", nameEn:"Public Relations and Communication Directorate", nameAm:"የህዝብ ግንኙነትና ኮሙኒኬሽን ዳይሬክቶሬት", mandateEn:"Manages communications, public awareness, and media relations.", mandateAm:"ግንኙነቶችን፣ የሕዝብ ግንዛቤ እና የሚዲያ ግንኙነቶችን ያስተዳድራል።", tier:"EXEC_STAFF", domain:"EXECUTIVE_SUPPORT", order:3, parentSlug:"director-general" },
  { slug:"planning-monitoring-evaluation-directorate", nameEn:"Planning, Monitoring and Evaluation Directorate", nameAm:"የዕቅድ፣ ክትትልና ግምገማ ዳይሬክቶሬት", mandateEn:"Leads strategic planning and evaluates program outcomes across all divisions.", mandateAm:"ስትራቴጂካዊ እቅድ ይመራል፣ የፕሮግራም ውጤቶችን ይገመግማል።", tier:"EXEC_STAFF", domain:"EXECUTIVE_SUPPORT", order:4, parentSlug:"director-general" },
  // Tier 4 — DDG Divisions
  { slug:"ddg-technical-regulation", nameEn:"Deputy Director General (Technical Regulation)", nameAm:"ምክትል ዋና ዳይሬክተር (የቴክኒክ ቁጥጥር)", mandateEn:"Oversees all technical regulation activities across ETA.", mandateAm:"ሁሉንም የቴክኒክ ቁጥጥር ሥራዎችን ይቆጣጠራል።", tier:"DDG_DIVISION", domain:"TECHNICAL_REGULATION", order:1, parentSlug:"director-general" },
  { slug:"ddg-inspection-compliance", nameEn:"Deputy Director General (Inspection and Compliance)", nameAm:"ምክትል ዋና ዳይሬክተር (ኢንስፔክሽንና ተገዢነት)", mandateEn:"Directs all inspection and compliance enforcement activities.", mandateAm:"ሁሉንም የኢንስፔክሽንና የተገዢነት አስፈጻሚ ሥራዎችን ይመራል።", tier:"DDG_DIVISION", domain:"INSPECTION_COMPLIANCE", order:2, parentSlug:"director-general" },
  { slug:"ddg-admin-support", nameEn:"Deputy Director General (Admin & Support Services)", nameAm:"ምክትል ዋና ዳይሬክተር (አስተዳደርና ድጋፍ ሰጪ አገልግሎቶች)", mandateEn:"Manages administrative, HR, financial and digital services.", mandateAm:"አስተዳደራዊ፣ የሰው ሀብት፣ ፋይናንሻልና ዲጂታል አገልግሎቶችን ያስተዳድራል።", tier:"DDG_DIVISION", domain:"ADMIN_SUPPORT", order:3, parentSlug:"director-general" },
  // Departments under DDG Tech Reg
  { slug:"industrial-technology-regulation", nameEn:"Industrial Technology Regulation Department", nameAm:"የኢንዱስትሪ ቴክኖሎጂ ቁጥጥር መምሪያ", mandateEn:"Regulates industrial technologies ensuring safety and standards compliance.", mandateAm:"ደህንነትን፣ ደረጃ ተሟሟቅን ለማረጋገጥ የኢንዱስትሪ ቴክኖሎጂዎችን ይቆጣጠራል።", tier:"DEPARTMENT", domain:"TECHNICAL_REGULATION", order:1, parentSlug:"ddg-technical-regulation" },
  { slug:"radiation-nuclear-technology-regulation", nameEn:"Radiation and Nuclear Technology Regulation Department", nameAm:"የጨረራና ኒውክሌር ቴክኖሎጂ ቁጥጥር መምሪያ", mandateEn:"Regulates safe use of radiation and nuclear technologies.", mandateAm:"የጨረራና ኒውክሌር ቴክኖሎጂዎችን ደህነኛ አጠቃቀም ይቆጣጠራል።", tier:"DEPARTMENT", domain:"TECHNICAL_REGULATION", order:2, parentSlug:"ddg-technical-regulation" },
  { slug:"chemical-technology-regulation", nameEn:"Chemical Technology Regulation Department", nameAm:"የኬሚካል ቴክኖሎጂ ቁጥጥር መምሪያ", mandateEn:"Regulates chemical technologies and hazardous substances.", mandateAm:"የኬሚካል ቴክኖሎጂዎችና አደገኛ ንጥረ ነገሮችን ይቆጣጠራል።", tier:"DEPARTMENT", domain:"TECHNICAL_REGULATION", order:3, parentSlug:"ddg-technical-regulation" },
  { slug:"materials-science-emerging-technology-regulation", nameEn:"Materials Science and Emerging Technology Regulation Department", nameAm:"የማቴሪያል ሳይንስና አዳዲስ ቴክኖሎጂዎች ቁጥጥር መምሪያ", mandateEn:"Regulates advanced materials and emerging technologies.", mandateAm:"የላቁ ቁሳቁሶችና አዳዲስ ቴክኖሎጂዎችን ይቆጣጠራል።", tier:"DEPARTMENT", domain:"TECHNICAL_REGULATION", order:4, parentSlug:"ddg-technical-regulation" },
  // Departments under DDG Inspection
  { slug:"electronics-electrical-inspection", nameEn:"Electronics and Electrical Equipment Inspection Department", nameAm:"የኤሌክትሮኒክስና ኤሌክትሪካል መሳሪያዎች ኢንስፔክሽን መምሪያ", mandateEn:"Inspects and certifies electronics and electrical equipment.", mandateAm:"ኤሌክትሮኒክስና ኤሌክትሪካል መሳሪያዎችን ይመረምራሉ፣ ይፈቅዳሉ።", tier:"DEPARTMENT", domain:"INSPECTION_COMPLIANCE", order:1, parentSlug:"ddg-inspection-compliance" },
  { slug:"product-safety-quality-compliance", nameEn:"Product Safety and Quality Compliance Department", nameAm:"የምርት ደህንነትና ጥራት ተገዢነት መምሪያ", mandateEn:"Enforces product safety and quality standards across all technology products.", mandateAm:"በሁሉም የቴክኖሎጂ ምርቶች ላይ የምርት ደህንነትና የጥራት ደረጃዎችን ያስፈጽማል።", tier:"DEPARTMENT", domain:"INSPECTION_COMPLIANCE", order:2, parentSlug:"ddg-inspection-compliance" },
  { slug:"technology-risk-impact-assessment", nameEn:"Technology Risk and Impact Assessment Department", nameAm:"የቴክኖሎጂ ስጋትና ተጽዕኖ ግምገማ መምሪያ", mandateEn:"Assesses risks and societal impacts of technologies deployed in Ethiopia.", mandateAm:"በኢትዮጵያ ውስጥ የሚሰሩ ቴክኖሎጂዎች ስጋቶችና ማህበራዊ ተፅዕኖዎችን ይገመግማል።", tier:"DEPARTMENT", domain:"INSPECTION_COMPLIANCE", order:3, parentSlug:"ddg-inspection-compliance" },
  // Departments under DDG Admin
  { slug:"human-resources-administration", nameEn:"Human Resources and Administration Department", nameAm:"የሰው ሀብትና አስተዳደር መምሪያ", mandateEn:"Manages recruitment, staff development, payroll and general administration.", mandateAm:"ምልመላ፣ የሰራተኛ ልማት፣ ደሞዝና አጠቃላይ አስተዳደርን ያስተዳድራል።", tier:"DEPARTMENT", domain:"ADMIN_SUPPORT", order:1, parentSlug:"ddg-admin-support" },
  { slug:"finance-procurement", nameEn:"Finance and Procurement Department", nameAm:"የፋይናንስና ግዥ መምሪያ", mandateEn:"Manages budget, financial reporting, procurement and asset management.", mandateAm:"የበጀት እቅድ፣ የፋይናንስ ሪፖርት፣ ግዥና የንብረት አስተዳደርን ያስተዳድራል።", tier:"DEPARTMENT", domain:"ADMIN_SUPPORT", order:2, parentSlug:"ddg-admin-support" },
  { slug:"ict-digital-services", nameEn:"ICT and Digital Services Department", nameAm:"የአይሲቲና ዲጂታል አገልግሎቶች መምሪያ", mandateEn:"Maintains ETA's digital infrastructure and cybersecurity posture.", mandateAm:"የኢቴአ ዲጂታል መሠረተ ልማትና የሳይበር ደህንነት አቋምን ያቆያል።", tier:"DEPARTMENT", domain:"ADMIN_SUPPORT", order:3, parentSlug:"ddg-admin-support" },
  // Tier 6 — Cross-Cutting
  { slug:"research-development-directorate", nameEn:"Research and Development Directorate", nameAm:"የምርምርና ልማት ዳይሬክቶሬት", mandateEn:"Drives applied research to advance Ethiopia's technological capacity.", mandateAm:"የኢትዮጵያን የቴክኖሎጂ አቅም ለማሳደግ ተግባራዊ ምርምር ያራምዳል።", tier:"CROSS_CUTTING", domain:"CROSS_CUTTING", order:1, parentSlug:"director-general" },
  { slug:"standardization-metrology-directorate", nameEn:"Standardization and Metrology Directorate", nameAm:"የደረጃዎችና ሜትሮሎጂ ዳይሬክቶሬት", mandateEn:"Develops national technology standards and metrology frameworks.", mandateAm:"ብሔራዊ የቴክኖሎጂ ደረጃዎችና የሜትሮሎጂ ማዕቀፎችን ያዘጋጃል።", tier:"CROSS_CUTTING", domain:"CROSS_CUTTING", order:2, parentSlug:"director-general" },
  { slug:"market-surveillance-directorate", nameEn:"Market Surveillance Directorate", nameAm:"የገበያ ቅኝት ዳይሬክቶሬት", mandateEn:"Monitors the market for non-compliant technology products.", mandateAm:"ደንቡን ያላከበሩ የቴክኖሎጂ ምርቶችን ለማስወጣት ገበያውን ይቆጣጠራል።", tier:"CROSS_CUTTING", domain:"CROSS_CUTTING", order:3, parentSlug:"director-general" },
  { slug:"technology-transfer-innovation-directorate", nameEn:"Technology Transfer and Innovation Directorate", nameAm:"የቴክኖሎጂ ሽግግርና ኢኖቬሽን ዳይሬክቶሬት", mandateEn:"Facilitates technology transfer and fosters innovation across industries.", mandateAm:"የቴክኖሎጂ ሽግግርን ያሳልጣል፣ ኢኖቬሽን ባህልን ያሳድጋል።", tier:"CROSS_CUTTING", domain:"CROSS_CUTTING", order:4, parentSlug:"director-general" },
  { slug:"environmental-technology-directorate", nameEn:"Environmental Technology Directorate", nameAm:"የአካባቢ ቴክኖሎጂ ዳይሬክቶሬት", mandateEn:"Regulates environmental impact of technologies and promotes green tech.", mandateAm:"የቴክኖሎጂዎች የአካባቢ ተፅዕኖ ይቆጣጠራል፣ የአረንጓዴ ቴክ ተቀባይነትን ያስተዋውቃል።", tier:"CROSS_CUTTING", domain:"CROSS_CUTTING", order:5, parentSlug:"director-general" },
  { slug:"international-cooperation-directorate", nameEn:"International Cooperation Directorate", nameAm:"የዓለም አቀፍ ትብብር ዳይሬክቶሬት", mandateEn:"Manages bilateral and multilateral technology cooperation agreements.", mandateAm:"ሁለትዮሽ እና ብዙ ወገናዊ የቴክኖሎጂ ትብብር ስምምነቶችን ያስተዳድራል።", tier:"CROSS_CUTTING", domain:"CROSS_CUTTING", order:6, parentSlug:"director-general" },
  { slug:"knowledge-management-directorate", nameEn:"Knowledge Management Directorate", nameAm:"የእውቀት አስተዳደር ዳይሬክቶሬት", mandateEn:"Captures and disseminates institutional knowledge and best practices.", mandateAm:"ተቋማዊ እውቀትና ምርጥ አሠራሮችን ይሰበስባል፣ ያሰራጫል።", tier:"CROSS_CUTTING", domain:"CROSS_CUTTING", order:7, parentSlug:"director-general" },
  { slug:"regional-coordination-directorate", nameEn:"Regional Coordination Directorate", nameAm:"የክልሎች ማስተባበሪያ ዳይሬክቶሬት", mandateEn:"Coordinates ETA activities across all regional offices and branches.", mandateAm:"በሁሉም የክልል ጽ/ቤቶችና ቅርንጫፎች የኢቴአ ሥራዎችን ያስተባብራል።", tier:"CROSS_CUTTING", domain:"CROSS_CUTTING", order:8, parentSlug:"director-general" },
  // Tier 7 — Regional Branches
  { slug:"branch-addis-ababa", nameEn:"Addis Ababa Headquarters", nameAm:"አዲስ አበባ ዋና መ/ቤት", mandateEn:"Central HQ coordinating national operations.", mandateAm:"ሀገራዊ ሥራዎችን የሚያስተባብር ማዕከላዊ ዋና መ/ቤት።", tier:"REGIONAL", domain:"REGIONAL", order:1, parentSlug:"regional-coordination-directorate" },
  { slug:"branch-adama", nameEn:"Adama Branch Office", nameAm:"አዳማ ቅርንጫፍ ጽ/ቤት", mandateEn:"Serves Oromia region from Adama.", mandateAm:"ከአዳማ የኦሮሚያ ክልልን ያገለግላል።", tier:"REGIONAL", domain:"REGIONAL", order:2, parentSlug:"regional-coordination-directorate" },
  { slug:"branch-bahir-dar", nameEn:"Bahir Dar Branch Office", nameAm:"ባህር ዳር ቅርንጫፍ ጽ/ቤት", mandateEn:"Serves Amhara region from Bahir Dar.", mandateAm:"ከባህር ዳር የአማራ ክልልን ያገለግላል።", tier:"REGIONAL", domain:"REGIONAL", order:3, parentSlug:"regional-coordination-directorate" },
  { slug:"branch-hawassa", nameEn:"Hawassa Branch Office", nameAm:"ሀዋሳ ቅርንጫፍ ጽ/ቤት", mandateEn:"Covers Sidama and South Ethiopia regions.", mandateAm:"ሲዳማ እና ደቡብ ኢትዮጵያ ክልሎችን ያካሂዳል።", tier:"REGIONAL", domain:"REGIONAL", order:4, parentSlug:"regional-coordination-directorate" },
  { slug:"branch-dire-dawa", nameEn:"Dire Dawa Branch Office", nameAm:"ድሬዳዋ ቅርንጫፍ ጽ/ቤት", mandateEn:"Serves Dire Dawa and surrounding Somali region.", mandateAm:"ድሬዳዋን እና አካባቢ ሶማሌ ክልልን ያገለግላል።", tier:"REGIONAL", domain:"REGIONAL", order:5, parentSlug:"regional-coordination-directorate" },
  { slug:"branch-mekelle", nameEn:"Mekelle Branch Office", nameAm:"መቀሌ ቅርንጫፍ ጽ/ቤት", mandateEn:"Serves Tigray region from Mekelle.", mandateAm:"ከመቀሌ የትግራይ ክልልን ያገለግላል።", tier:"REGIONAL", domain:"REGIONAL", order:6, parentSlug:"regional-coordination-directorate" },
  { slug:"branch-jimma", nameEn:"Jimma Branch Office", nameAm:"ጅማ ቅርንጫፍ ጽ/ቤት", mandateEn:"Serves South-West Ethiopia from Jimma.", mandateAm:"ከጅማ ደቡብ ምዕራብ ኢትዮጵያን ያገለግላል።", tier:"REGIONAL", domain:"REGIONAL", order:7, parentSlug:"regional-coordination-directorate" },
  { slug:"branch-jigjiga", nameEn:"Jigjiga Branch Office", nameAm:"ጅግጅጋ ቅርንጫፍ ጽ/ቤት", mandateEn:"Serves Somali region from Jigjiga.", mandateAm:"ከጅግጅጋ የሶማሌ ክልልን ያገለግላል።", tier:"REGIONAL", domain:"REGIONAL", order:8, parentSlug:"regional-coordination-directorate" },
];

// Work-process units: 2–3 per department
const WORK_PROCESSES = [
  // Industrial Tech Reg
  { slug:"wp-industrial-safety-standards", nameEn:"Industrial Safety Standards Unit", nameAm:"የኢንዱስትሪ ደህንነት ደረጃዎች ክፍል", mandateEn:"Develops and enforces industrial safety standards.", mandateAm:"የኢንዱስትሪ ደህንነት ደረጃዎችን ያዘጋጃል፣ ያስፈጽማል።", tier:"WORK_PROCESS", domain:"TECHNICAL_REGULATION", order:1, parentSlug:"industrial-technology-regulation" },
  { slug:"wp-industrial-licensing", nameEn:"Industrial Technology Licensing Unit", nameAm:"የኢንዱስትሪ ቴክኖሎጂ ፈቃድ ክፍል", mandateEn:"Processes licensing applications for industrial technologies.", mandateAm:"ለኢንዱስትሪ ቴክኖሎጂዎች የፈቃድ ማመልከቻዎችን ያስተናግዳል።", tier:"WORK_PROCESS", domain:"TECHNICAL_REGULATION", order:2, parentSlug:"industrial-technology-regulation" },
  { slug:"wp-industrial-compliance-monitoring", nameEn:"Industrial Compliance Monitoring Unit", nameAm:"የኢንዱስትሪ ተሟሟቅ ክትትል ክፍል", mandateEn:"Monitors ongoing compliance of licensed industrial facilities.", mandateAm:"የተፈቀደላቸው የኢንዱስትሪ ተቋማት ቀጣይ ተሟሟቅ ይከታተላል።", tier:"WORK_PROCESS", domain:"TECHNICAL_REGULATION", order:3, parentSlug:"industrial-technology-regulation" },
  // Radiation Nuclear
  { slug:"wp-radiation-safety", nameEn:"Radiation Safety Control Unit", nameAm:"የጨረራ ደህንነት ቁጥጥር ክፍል", mandateEn:"Controls radiation safety and enforces exposure limits.", mandateAm:"የጨረራ ደህንነትን ይቆጣጠራል፣ የጨረራ ገደቦችን ያስፈጽማል።", tier:"WORK_PROCESS", domain:"TECHNICAL_REGULATION", order:1, parentSlug:"radiation-nuclear-technology-regulation" },
  { slug:"wp-nuclear-licensing", nameEn:"Nuclear Technology Licensing Unit", nameAm:"የኒውክሌር ቴክኖሎጂ ፈቃድ ክፍል", mandateEn:"Issues and manages nuclear technology usage permits.", mandateAm:"የኒውክሌር ቴክኖሎጂ አጠቃቀም ፈቃዶችን ያወጣሉ፣ ያስተዳድራሉ።", tier:"WORK_PROCESS", domain:"TECHNICAL_REGULATION", order:2, parentSlug:"radiation-nuclear-technology-regulation" },
  // Chemical Tech
  { slug:"wp-chemical-hazard-assessment", nameEn:"Chemical Hazard Assessment Unit", nameAm:"የኬሚካል አደጋ ግምገማ ክፍል", mandateEn:"Assesses chemical hazards in industrial and commercial applications.", mandateAm:"በኢንዱስትሪ እና ንግዳዊ አፕሊኬሽኖች ውስጥ የኬሚካል አደጋዎችን ይገምታል።", tier:"WORK_PROCESS", domain:"TECHNICAL_REGULATION", order:1, parentSlug:"chemical-technology-regulation" },
  { slug:"wp-chemical-import-control", nameEn:"Chemical Import Control Unit", nameAm:"የኬሚካል ማስገቢያ ቁጥጥር ክፍል", mandateEn:"Controls and monitors import of regulated chemical substances.", mandateAm:"የሚቆጣጠሩ ኬሚካሎችን ማስገቢያ ይቆጣጠራሉ፣ ይከታተላሉ።", tier:"WORK_PROCESS", domain:"TECHNICAL_REGULATION", order:2, parentSlug:"chemical-technology-regulation" },
  // Materials Science
  { slug:"wp-nanotech-regulation", nameEn:"Nanotechnology Regulation Unit", nameAm:"የናኖቴክኖሎጂ ቁጥጥር ክፍል", mandateEn:"Establishes regulatory frameworks for nanotechnology applications.", mandateAm:"ለናኖቴክኖሎጂ አፕሊኬሽኖች የቁጥጥር ማዕቀፎችን ያቋቁማል።", tier:"WORK_PROCESS", domain:"TECHNICAL_REGULATION", order:1, parentSlug:"materials-science-emerging-technology-regulation" },
  { slug:"wp-ai-systems-regulation", nameEn:"AI Systems Regulation Unit", nameAm:"የሰው ሰራሽ ማሰብ ሥርዓቶች ቁጥጥር ክፍል", mandateEn:"Develops AI governance frameworks and regulatory standards.", mandateAm:"የሰው ሰራሽ ማሰብ አስተዳደር ማዕቀፎችና ቁጥጥር ደረጃዎችን ያዘጋጃል።", tier:"WORK_PROCESS", domain:"TECHNICAL_REGULATION", order:2, parentSlug:"materials-science-emerging-technology-regulation" },
  // Electronics Inspection
  { slug:"wp-electronics-testing", nameEn:"Electronics Testing and Certification Unit", nameAm:"የኤሌክትሮኒክስ ሙከራ እና ምስክርነት ክፍል", mandateEn:"Tests and certifies electronic devices for market entry.", mandateAm:"ወደ ገበያ ለመግባት የኤሌክትሮኒክ መሳሪያዎችን ይሞክራሉ፣ ይፈቅዳሉ።", tier:"WORK_PROCESS", domain:"INSPECTION_COMPLIANCE", order:1, parentSlug:"electronics-electrical-inspection" },
  { slug:"wp-electrical-safety-inspection", nameEn:"Electrical Safety Field Inspection Unit", nameAm:"የኤሌክትሪካል ደህንነት ሜዳ ኢንስፔክሽን ክፍል", mandateEn:"Conducts field inspections of electrical installations and equipment.", mandateAm:"የኤሌክትሪካል ተከላዎችና መሳሪያዎች የሜዳ ኢንስፔክሽን ያካሂዳሉ።", tier:"WORK_PROCESS", domain:"INSPECTION_COMPLIANCE", order:2, parentSlug:"electronics-electrical-inspection" },
  // Product Safety
  { slug:"wp-product-testing", nameEn:"Product Testing Laboratory Unit", nameAm:"የምርት ሙከራ ላቦራቶሪ ክፍል", mandateEn:"Operates testing labs for product safety verification.", mandateAm:"ለምርት ደህንነት ማረጋገጥ የሙከራ ላቦራቶሪዎችን ያካሂዳሉ።", tier:"WORK_PROCESS", domain:"INSPECTION_COMPLIANCE", order:1, parentSlug:"product-safety-quality-compliance" },
  { slug:"wp-market-recall", nameEn:"Market Recall Enforcement Unit", nameAm:"የገበያ መውጫ አስፈጻሚ ክፍል", mandateEn:"Enforces product recalls and withdrawal from the Ethiopian market.", mandateAm:"ምርቶችን ከኢትዮጵያ ገበያ ወደ ኋላ መልስ ማስወጣቱን ያስፈጽማሉ።", tier:"WORK_PROCESS", domain:"INSPECTION_COMPLIANCE", order:2, parentSlug:"product-safety-quality-compliance" },
  // Tech Risk
  { slug:"wp-risk-data-analysis", nameEn:"Technology Risk Data Analysis Unit", nameAm:"የቴክኖሎጂ ስጋት ዳታ ትንተና ክፍል", mandateEn:"Analyzes data to identify and quantify technology risks.", mandateAm:"የቴክኖሎጂ ስጋቶችን ለመለየትና ለማስላት ዳታ ይተነትናሉ።", tier:"WORK_PROCESS", domain:"INSPECTION_COMPLIANCE", order:1, parentSlug:"technology-risk-impact-assessment" },
  { slug:"wp-impact-reporting", nameEn:"Technology Impact Reporting Unit", nameAm:"የቴክኖሎጂ ተፅዕኖ ሪፖርት ክፍል", mandateEn:"Prepares impact assessment reports for emerging technologies.", mandateAm:"ለአዳዲስ ቴክኖሎጂዎች የተፅዕኖ ግምገማ ሪፖርቶች ያዘጋጃሉ።", tier:"WORK_PROCESS", domain:"INSPECTION_COMPLIANCE", order:2, parentSlug:"technology-risk-impact-assessment" },
  // HR & Admin
  { slug:"wp-recruitment", nameEn:"Recruitment and Talent Unit", nameAm:"የምልመላና ብቃት ክፍል", mandateEn:"Manages end-to-end recruitment and talent acquisition.", mandateAm:"ምልመላ እና ብቃት ማፈላለጉን ያስተዳድራሉ።", tier:"WORK_PROCESS", domain:"ADMIN_SUPPORT", order:1, parentSlug:"human-resources-administration" },
  { slug:"wp-training-development", nameEn:"Training and Staff Development Unit", nameAm:"የሥልጠና እና ሰራተኛ ልማት ክፍል", mandateEn:"Designs and delivers staff training and development programs.", mandateAm:"የሰራተኛ ሥልጠናና ልማት ፕሮግራሞችን ያዘጋጃሉ፣ ያካሂዳሉ።", tier:"WORK_PROCESS", domain:"ADMIN_SUPPORT", order:2, parentSlug:"human-resources-administration" },
  // Finance
  { slug:"wp-budget-planning", nameEn:"Budget Planning and Control Unit", nameAm:"የበጀት እቅድ እና ቁጥጥር ክፍል", mandateEn:"Plans, allocates and controls the annual budget.", mandateAm:"አመታዊ በጀት ይዕቅዳሉ፣ ይመድባሉ፣ ይቆጣጠራሉ።", tier:"WORK_PROCESS", domain:"ADMIN_SUPPORT", order:1, parentSlug:"finance-procurement" },
  { slug:"wp-procurement-management", nameEn:"Procurement Management Unit", nameAm:"የግዥ አስተዳደር ክፍል", mandateEn:"Manages procurement processes and vendor relationships.", mandateAm:"የግዥ ሂደቶችን፣ የአቅራቢ ግንኙነቶችን ያስተዳድራሉ።", tier:"WORK_PROCESS", domain:"ADMIN_SUPPORT", order:2, parentSlug:"finance-procurement" },
  // ICT
  { slug:"wp-infrastructure-management", nameEn:"IT Infrastructure Management Unit", nameAm:"የአይቲ መሠረተ ልማት አስተዳደር ክፍል", mandateEn:"Manages servers, networks and IT infrastructure.", mandateAm:"አገልጋዮችን፣ አውታረ መረቦችን እና አይቲ መሠረተ ልማትን ያስተዳድራሉ።", tier:"WORK_PROCESS", domain:"ADMIN_SUPPORT", order:1, parentSlug:"ict-digital-services" },
  { slug:"wp-cybersecurity", nameEn:"Cybersecurity Operations Unit", nameAm:"የሳይበር ደህንነት ሥራ ክፍል", mandateEn:"Monitors and responds to cybersecurity threats across ETA systems.", mandateAm:"በኢቴአ ሥርዓቶች ላይ ያሉ የሳይበር ደህንነት ስጋቶችን ይከታተላሉ፣ ምላሽ ይሰጣሉ።", tier:"WORK_PROCESS", domain:"ADMIN_SUPPORT", order:2, parentSlug:"ict-digital-services" },
];

const DEMO_USERS = [
  { email:"admin@eta.gov.et", password:"Admin@1234", nameEn:"System Administrator", nameAm:"ሥርዓት አስተዳዳሪ", role:"ADMIN" },
  { email:"dg@eta.gov.et", password:"Admin@1234", nameEn:"Dr. Belete Molla", nameAm:"ዶ/ር በለጠ ሞላ", role:"DIRECTOR_GENERAL" },
  { email:"ddg.tech@eta.gov.et", password:"Admin@1234", nameEn:"Eng. Tigist Haile", nameAm:"ኢንጂ. ትዕግስት ሐይሌ", role:"DEPUTY_DG" },
  { email:"ddg.inspect@eta.gov.et", password:"Admin@1234", nameEn:"Eng. Dawit Bekele", nameAm:"ኢንጂ. ዳዊት በቀለ", role:"DEPUTY_DG" },
  { email:"ddg.admin@eta.gov.et", password:"Admin@1234", nameEn:"Ato Yonas Tesfaye", nameAm:"አቶ ዮናስ ተስፋዬ", role:"DEPUTY_DG" },
  { email:"audit@eta.gov.et", password:"Admin@1234", nameEn:"W/ro Hiwot Girma", nameAm:"ወ/ሮ ሕይወት ግርማ", role:"DIRECTORATE_HEAD" },
  { email:"legal@eta.gov.et", password:"Admin@1234", nameEn:"Ato Solomon Mekonnen", nameAm:"አቶ ሰሎሞን መኮንን", role:"DIRECTORATE_HEAD" },
  { email:"industrial@eta.gov.et", password:"Admin@1234", nameEn:"Eng. Almaz Tadesse", nameAm:"ኢንጂ. አልማዝ ታደሠ", role:"DEPARTMENT_HEAD" },
  { email:"regional@eta.gov.et", password:"Admin@1234", nameEn:"Ato Girma Alemu", nameAm:"አቶ ግርማ አለሙ", role:"REGIONAL_OFFICER" },
];

async function main() {
  console.log("🌱 Seeding ETA Platform database...");

  // 1. Build a slug→id map for parent resolution
  const slugMap = {};

  // 2. Upsert all org units (order matters: parents before children)
  const allUnits = [...UNITS, ...WORK_PROCESSES];

  for (const u of allUnits) {
    const data = {
      slug: u.slug,
      nameEn: u.nameEn,
      nameAm: u.nameAm,
      mandateEn: u.mandateEn,
      mandateAm: u.mandateAm,
      tier: u.tier,
      domain: u.domain,
      sortOrder: u.order,
      parentId: u.parentSlug ? slugMap[u.parentSlug] : null,
      kpiCompletion: Math.round(Math.random() * 40 + 55),
      kpiCompliance: Math.round(Math.random() * 20 + 75),
      kpiInspections: Math.floor(Math.random() * 80 + 10),
    };

    const record = await prisma.orgUnit.upsert({
      where: { slug: u.slug },
      update: { nameEn: data.nameEn, nameAm: data.nameAm, mandateEn: data.mandateEn, mandateAm: data.mandateAm, tier: data.tier, domain: data.domain, sortOrder: data.sortOrder, parentId: data.parentId },
      create: data,
    });
    slugMap[u.slug] = record.id;
    process.stdout.write(".");
  }

  console.log("\n✅ Org units seeded");

  // 3. Seed demo users
  for (const u of DEMO_USERS) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        password: hash(u.password),
        nameEn: u.nameEn,
        nameAm: u.nameAm,
        role: u.role,
      },
    });
  }
  console.log("✅ Demo users seeded");

  // 4. Seed sample tasks
  const deptSlugs = [
    "industrial-technology-regulation",
    "electronics-electrical-inspection",
    "human-resources-administration",
    "ict-digital-services",
  ];
  const statuses = ["PENDING","IN_PROGRESS","REVIEW","APPROVED"];
  for (const slug of deptSlugs) {
    const unit = await prisma.orgUnit.findUnique({ where: { slug } });
    if (!unit) continue;
    for (let i = 0; i < 4; i++) {
      await prisma.task.create({
        data: {
          titleEn: `Sample Task ${i+1} — ${unit.nameEn}`,
          titleAm: `ናሙና ተግባር ${i+1} — ${unit.nameAm}`,
          descriptionEn: "Review and update compliance documentation for Q4.",
          descriptionAm: "ለ4ተኛ ሩብ ዓመት የተሟሟቅ ሰነዶችን ይከልሱ፣ ያዘምኑ።",
          status: statuses[i],
          priority: i % 2 === 0 ? "HIGH" : "MEDIUM",
          unitId: unit.id,
        },
      });
    }
  }
  console.log("✅ Sample tasks seeded");

  // 5. Seed sample reports
  const reportUnits = ["market-surveillance-directorate","product-safety-quality-compliance"];
  for (const slug of reportUnits) {
    const unit = await prisma.orgUnit.findUnique({ where: { slug } });
    if (!unit) continue;
    await prisma.report.create({
      data: {
        titleEn: `Q4 Compliance Report — ${unit.nameEn}`,
        titleAm: `የ4ተኛ ሩብ ዓመት ሪፖርት — ${unit.nameAm}`,
        bodyEn: "Quarterly compliance inspection report covering 42 market surveillance activities.",
        bodyAm: "42 የገበያ ቅኝት ሥራዎችን የሚሸፍን ሩብ ዓመታዊ ሪፖርት።",
        type: "COMPLIANCE",
        unitId: unit.id,
      },
    });
  }
  console.log("✅ Sample reports seeded");

  // 6. Site settings
  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton" },
  });

  console.log("\n🎉 Database seeding complete!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
