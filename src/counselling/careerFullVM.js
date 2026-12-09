// The career detail page's view-model — a near-verbatim port of the v3
// board's own `career-full` block (Career Counselling v3.dc.html, the
// renderVals() branch for S.screen === "career-full").
//
// Kept verbatim on purpose: every label, fallback and abroad rewrite below
// is what the board shows, and hand-paraphrasing it is exactly how the old
// page drifted. Changes from the board are mechanical only:
//   this.X data        → imported modules (byte-identical copies, or the
//                        board's own file where the site had a different one)
//   this.setState(x)   → set(x)          this.top() → top()
//   this._path         → S.path (the learner's report, when there is one)
// The board's two admissions links point at design artboards; the page
// replaces them with the site's own routes after this returns.
import { CAREER_FULL } from "./data/careerFullDetail";
import { CAREER_DETAIL } from "./data/careerDetail";
import { CAREER_COLLEGES } from "./data/careerColleges";
import { getDegreeInfo } from "./data/degreeInfo";
import { CP_CAREERS } from "./data/careerPathMeta";
import { CAREER_SUBJECTS } from "./data/careerSubjects";
import * as AB from "./data/careerAbroadFull";

const top = () => { try { window.scrollTo(0, 0); } catch { /* not in a browser */ } };

export function buildCareerFull(S, set) {
      const cf = CAREER_FULL[S.careerFullKey] || {};
      const det2 = CAREER_DETAIL[S.careerFullKey] || {};
      const cfPath0 = (S.path && S.path.paths ? S.path.paths.find(px => px.name === S.careerFullKey) : null);
      const cpMeta = CP_CAREERS[S.careerFullKey] || {};
      // Opened from Explore careers (no report yet): fall back to the career's own data so nothing shows empty.
      const cfPath = cfPath0 || { stream: cpMeta.stream, title: cpMeta.title, nextSteps: [cpMeta.degrees && cpMeta.degrees.length ? "Typical degrees: " + cpMeta.degrees.join(", ") : "", cpMeta.exams && cpMeta.exams.length ? "Entrance exams to know: " + cpMeta.exams.join(", ") : "", cpMeta.skills && cpMeta.skills.length ? "Skills to build now: " + cpMeta.skills.join(", ") : ""].filter(Boolean) };
      const matchStat = cfPath.match ? { label: "Match with your profile", value: cfPath.match + "%" } : { label: "Who it's for", value: ({ science: "Science stream", commerce: "Commerce stream", arts: "Arts / Humanities", any: "Any stream" })[cfPath.stream] || "Any stream" };
      const setTab = (t) => () => {
        const key = "cc_viewed_" + S.careerFullKey;
        const viewed = Array.from(new Set([...(S.viewedTabs||[]),t]));
        try { localStorage.setItem(key, JSON.stringify(viewed)); } catch { /* private mode: views are not remembered */ }
        set({ careerFullTab: t, viewedTabs: viewed });
      };
      const SLBL = {science:"Science stream",commerce:"Commerce stream",arts:"Arts / Humanities stream",any:"Open to all streams"};
      // parse next-steps strings for fallback data
      const parseCfPart = (label) => { const st = (cfPath.nextSteps||[]).find(t=>t.startsWith(label)); return st ? st.replace(label,"").split(", ") : []; };
      const fbExamNames = parseCfPart("Entrance exams to know: ");
      const fbDegrees   = parseCfPart("Typical degrees: ");
      const fbSkills    = parseCfPart("Skills to build now: ");
      const careerTitle = cfPath.title || S.careerFullKey;
      // fallback branches: one card from det2
      const fbBranches = (det2.jobRoles && det2.jobRoles.length) ? [{
        name: careerTitle, icon: "📚",
        about: det2.overview || "A broad and rewarding field with multiple specialisations.",
        subjects: fbSkills, roles: (det2.jobRoleDescs && det2.jobRoleDescs.length) ? det2.jobRoleDescs : det2.jobRoles, salary: det2.salaryFresher || "", demand: det2.marketDemand || ""
      }] : [];
      // fallback exams
      const fbExams = fbExamNames.map(e => ({
        name: e, full: e, by: "Respective authority", level: "National / State",
        for: careerTitle,
        eligibility: "Class 12 pass with required subjects (check official website for current criteria).",
        pattern: "Varies by exam — check the official website for the latest pattern and marking scheme.",
        sessions: "Once or twice per year; check official calendar.", seats: "Varies by institution.",
        cutoff: "Merit-based; varies by category and institution.", attempts: "Varies.",
        tip: "Register on the official website early. Solve 5–10 years of previous papers and join a test series."
      }));
      // fallback admission steps
      const fbSteps = [
        { step: 1, title: "Academic Requirements", desc: "Complete Class 12 with the required subjects and minimum aggregate. Check each college's eligibility individually." },
        { step: 2, title: "Entrance Examinations", desc: fbExamNames.length ? "Key exams: " + fbExamNames.join(", ") + ". Register on official portals and prepare at least 6–12 months in advance." : "Research and register for the entrance exams relevant to your target colleges." },
        { step: 3, title: "Apply to Colleges", desc: "Apply to a mix of government, deemed and private institutions offering programmes in " + careerTitle + ". Keep track of deadlines." },
        { step: 4, title: "Counselling / Seat Allocation", desc: "Most government college admissions go through centralised counselling. Fill your college-branch preferences carefully in order of priority." },
        { step: 5, title: "Document Verification & Fee Payment", desc: "Carry originals: Class 10 & 12 marksheets, category certificate (if applicable), entrance scorecard and ID proof." },
      ];
      // fallback prep phases
      const fbPhases = [
        { phase: "Foundation", duration: "6–12 months before exam", focus: "Build subject knowledge, understand exam pattern and syllabus.", subjects: fbSkills },
        { phase: "Practice", duration: "3–4 months before exam", focus: "Solve past papers, take timed mock tests, identify weak areas.", subjects: [] },
        { phase: "Revision", duration: "1–2 months before exam", focus: "Revise notes, strengthen weak topics, maintain test-day routine.", subjects: [] },
      ];
      const fbTips = ["Start at least 1 year before your target entrance exam", "Solve 5–10 years of previous year question papers", "Join a test series for timed mock practice", "Build the key skills early — they differentiate candidates at interviews", "Talk to a counsellor to build a plan specific to your profile and target colleges"];
      const fbSalaryTable = [{ branch: careerTitle, fresher: det2.salaryFresher || "—", mid: det2.salaryMid || "—", senior: det2.salarySenior || "—" }];
      const useCfBranches = cf.branches && cf.branches.length;
      const useCfExams    = cf.exams && cf.exams.length;
      const useCfSteps    = cf.admissionSteps && cf.admissionSteps.length;
      const useCfColleges = cf.colleges && cf.colleges.length;
      const CC = CAREER_COLLEGES[S.careerFullKey] || null;
      const cReg = S.collegeRegion === "abroad" ? "abroad" : "india";
      const cList = CC ? (CC[cReg] || []) : [];
      const ADM = { india: "https://claude.ai/artifact/4nxDHtLVf28SB9DTNzFxga?sk=xRmsef4tKtFmYnuVMhsSEA#artboard-0ddbb1c5e887", abroad: "https://claude.ai/artifact/4nxDHtLVf28SB9DTNzFxga?sk=xRmsef4tKtFmYnuVMhsSEA#artboard-e1ccdaae93d6" };
      const useCfSalary   = cf.salaryTable && cf.salaryTable.length;
      const useCfPrepPhases = cf.prepGuide && cf.prepGuide.phases && cf.prepGuide.phases.length;
      const branchesArr = (useCfBranches ? cf.branches : fbBranches).map(b => {
        const roles = (b.roles||[]).map(r => typeof r === "string" ? { title: r, desc: "" } : r)
          .map(r => Object.assign({}, r, { openRole: () => set({ roleDetailSel: { title: r.title, branch: b.name } }) }));
        const isGeneric = !useCfBranches && b.name === careerTitle;
        return Object.assign({}, b, { subjectsLine: (b.subjects||[]).join(" · "), roles, hasOwnName: !isGeneric, subjectsLabel: isGeneric ? "Key skills" : "Core subjects" });
      });
      const v = {};
      v.careerFull = {
        title: careerTitle,
        tagline: cf.tagline || (det2.overview ? det2.overview.slice(0,120).replace(/\.\s.*$/,"") + "." : ""),
        intro: cf.intro || det2.overview || "",
        streamLabel: SLBL[cfPath.stream] || "",
        whoFor: (SLBL[cfPath.stream] && cfPath.stream !== "any" ? "For " + SLBL[cfPath.stream].replace(" stream", "") + " stream students" : "Open to students from any stream") + (fbSkills.length ? " who enjoy " + fbSkills.slice(0,2).join(" and ").toLowerCase() + "." : "."),
        viewedCount: Array.from(new Set([...(S.viewedTabs||[]),S.careerFullTab||"overview"])).length,
        outlook: cf.outlook || det2.demandNote || "",
        overviewStats: [
          matchStat,
          { label: "Market demand", value: det2.marketDemand || "—" },
          { label: "Fresher salary", value: det2.salaryFresher || "—" },
          { label: "Senior salary", value: det2.salarySenior || "—" },
        ],
        branchesLabel: "Specialisations",
        branches: branchesArr,
        exams: (useCfExams ? cf.exams : fbExams).map(e => Object.assign({}, e, { difficulty: e.difficulty || ({National:"Highly competitive",State:"Competitive","Institute-level":"Competitive","Company-level":"Varies by employer",International:"Merit-based"})[e.level] || "Varies" })),
        admissionSteps: useCfSteps ? cf.admissionSteps : fbSteps,
        prepOverview: (cf.prepGuide||{}).overview || ("Preparing for " + careerTitle + " requires focused study of the entrance exam syllabus, regular practice with past papers, and building the skills recruiters look for. Start at least 6–12 months before your target exam."),
        prepPhases: (useCfPrepPhases ? cf.prepGuide.phases : fbPhases).map(ph => Object.assign({}, ph, { subjects: ph.subjects||[] })),
        prepBooks: ((cf.prepGuide||{}).books || []).map(bk => Object.assign({}, bk, { titlesLine: (bk.titles||[]).join(" · ") })),
        hasBooks: !!((cf.prepGuide||{}).books || []).length,
        prepTips: (cf.prepGuide||{}).tips || fbTips,
        colleges: (useCfColleges ? cf.colleges : []).filter((c) => {
          if (!S.collegeTypeFilter || S.collegeTypeFilter === "All") return true;
          return (c.type || "").toLowerCase().includes(S.collegeTypeFilter.toLowerCase());
        }).map((c) => Object.assign({}, c, { typeBadgeCls: "cf-typebadge" + (/government/i.test(c.type || "") ? " gov" : "") })).sort((a,b) => {
          if (S.collegeSort === "fee") return (parseFloat((a.fee||"").replace(/[^\d.]/g,""))||999) - (parseFloat((b.fee||"").replace(/[^\d.]/g,""))||999);
          if (S.collegeSort === "placement") return (parseFloat((b.placement||"").replace(/[^\d.]/g,""))||0) - (parseFloat((a.placement||"").replace(/[^\d.]/g,""))||0);
          return (parseInt((a.rank||"").replace(/[^\d]/g,""))||999) - (parseInt((b.rank||"").replace(/[^\d]/g,""))||999);
        }),
        collegesFilteredEmpty: useCfColleges && cf.colleges.length > 0 && (cf.colleges.filter((c) => !S.collegeTypeFilter || S.collegeTypeFilter === "All" || (c.type || "").toLowerCase().includes(S.collegeTypeFilter.toLowerCase())).length === 0),
        collegeTypeFilters: ["All", "Government", "Private"].map((t) => ({ label: t, cls: "cf-typefilter" + ((S.collegeTypeFilter || "All") === t ? " on" : ""), onClick: () => set({ collegeTypeFilter: t }) })),
        collegeSort: S.collegeSort || "rank",
        onCollegeSortChange: (e) => set({ collegeSort: e.target.value }),
        hasColleges: !!(useCfColleges),
        collegeCtaTitle: useCfColleges ? "Want to compare more colleges?" : "Search the wider college directory",
        collegeCtaBody: useCfColleges ? "This is a starting shortlist, not the full picture — browse every college in India, or look into studying abroad." : "There's no curated shortlist for this career yet. Search the full India college directory instead, or look into studying abroad.",
        salaryTable: (useCfSalary ? cf.salaryTable : fbSalaryTable).map(row => {
          const num = (s) => parseFloat((s||"").replace(/[^\d.]/g,"")) || 0;
          const max = Math.max(num(row.senior), num(row.mid), num(row.fresher), 1);
          return Object.assign({}, row, {
            fresherPct: Math.max(6, Math.round(num(row.fresher)/max*100)),
            midPct: Math.max(6, Math.round(num(row.mid)/max*100)),
            seniorPct: Math.max(6, Math.round(num(row.senior)/max*100)),
          });
        }),
        allRolesLine: (det2.jobRoles || []).join(" · ") || "—",
        allRoles: (det2.jobRoles || []).map(title => ({ title, openRole: () => set({ roleDetailSel: { title, branch: "" } }) })),
        recruitersLine: (det2.topRecruiters || []).join(" · ") || "—",
        recruiters: det2.topRecruiters || [],
        abroadOptions: det2.abroadOptions || "",
        certificationsLine: (det2.certifications || []).join(" · ") || "—",
        certifications: det2.certifications || [],
        progression: det2.progression || [],
        degreesLine: fbDegrees.join(" · ") || "—",
        degrees: fbDegrees,
        degreeCards: fbDegrees.map((d) => {
          const info = getDegreeInfo(d);
          const isOpen = S.expandedDegree === d;
          const subjects = info ? info.subjects : [];
          const careerOptions = info ? info.careerOptions : [];
          const specializations = info ? (info.specializations || []) : [];
          const further = info ? info.further : "";
          const entryExams = fbExamNames.slice(0,3).join(", ");
          const hasExpandable = !!(subjects.length || careerOptions.length || specializations.length || further || entryExams);
          return {
            name: d, info, hasInfo: !!info, hasExpandable,
            full: info ? info.full : "", duration: info ? info.duration : "",
            about: info ? info.about : "Specific curriculum details vary by institute — check with individual colleges for the exact syllabus and structure.",
            subjects, subjectsLine: subjects.join(" · "), careerOptions, specializations,
            hasSpecializations: !!specializations.length,
            further,
            entryExams,
            isOpen, toggleBtnLabel: isOpen ? "Hide details" : "View full details",
            chevron: isOpen ? "▴" : "▾",
            toggle: () => set({ expandedDegree: isOpen ? null : d }),
          };
        }),
        examsLine: (useCfExams ? cf.exams.map(e=>e.name) : fbExamNames).join(" · ") || "—",
        examNames: useCfExams ? cf.exams.map(e=>e.name) : fbExamNames,
        skillsLine: fbSkills.join(" · ") || "—",
        skills: fbSkills,
        dayInLife: (cf.dayInLife && cf.dayInLife.length) ? cf.dayInLife : [
          "A typical day varies a lot by specific role and specialisation within " + careerTitle + ".",
          "Early career tends to involve more hands-on execution and supervision; senior roles shift toward planning, review and mentoring.",
          "Most fields mix focused individual work with regular check-ins, reviews or client/patient/case interactions.",
          "Continuous learning — new tools, regulations or techniques — is a standing part of staying current.",
        ],
        pros: (cf.pros && cf.pros.length) ? cf.pros : ["Established, well-understood path with clear entrance routes", "Multiple specialisations to match different interests and strengths", "Transferable skills that hold value across related roles"],
        cons: (cf.cons && cf.cons.length) ? cf.cons : ["Requires sustained exam or skill preparation to enter competitive segments", "Outcomes vary significantly by institute or specialisation chosen", "Early-career compensation can be modest before specialisation kicks in"],
        branchCount: (useCfBranches ? cf.branches : fbBranches).length,
        branchSectionTitle: (branchesArr.length === 1 && !branchesArr[0].hasOwnName) ? "What this field covers" : ((useCfBranches ? cf.branches : fbBranches).length + " Specialisations"),
        branchSectionDesc: (branchesArr.length === 1 && !branchesArr[0].hasOwnName) ? ("An overview of " + careerTitle + " — the skills it needs and the roles it leads to.") : ("Focus areas within " + careerTitle + " — the specific expertise and job roles each one leads to."),
        examCount: (useCfExams ? cf.exams : fbExams).length,
        collegeCount: cList.length || (useCfColleges ? cf.colleges.length : 0),
        hasNewColleges: !!CC,
        noNewColleges: !CC,
        ...(() => {
          const locs = S.locations || [];
          const single = locs.filter((l) => l === "India" || l === "Abroad");
          const decided = S.cfFrom === "explore" || S.cfFrom === "hub" || (S.profileComplete && single.length === 1 && !locs.includes("Not sure yet"));
          const ab = cReg === "abroad";
          return {
            regDecided: decided, regOpen: !decided,
            showAlt: decided && !(!ab && (() => { const A = AB.CAREER_ABROAD; const a = A && A[S.careerFullKey]; return !a || a.none; })()),
            regPill: ab ? "Study abroad" : "Study in India", regPillCls: "cf-regpill" + (ab ? " ab" : ""),
            abBannerText: decided ? "Shown for studying abroad: degrees, tests, application steps, universities and pay below are for abroad." : "You're viewing this career for studying abroad. Degrees, tests, application steps, colleges and pay below are for abroad. Switch to In India for the India version.",
            altText: ab ? "Also considering studying in India?" : "Also considering studying abroad?",
            altLabel: ab ? "See the India version →" : "See the abroad version →",
            onAlt: () => { set({ collegeRegion: ab ? "india" : "abroad", careerFullTab: "overview" }); top(); },
          };
        })(),
        cRegTabs: [
          { label: "In India", cls: "rep-tab sm" + (cReg === "india" ? " on" : ""), sel: cReg === "india" ? "true" : "false", onClick: () => set({ collegeRegion: "india" }) },
          { label: "Abroad", cls: "rep-tab sm" + (cReg === "abroad" ? " on" : ""), sel: cReg === "abroad" ? "true" : "false", onClick: () => set({ collegeRegion: "abroad" }) },
        ],
        cHeading: cReg === "abroad" ? "Top 5 universities abroad for " + ((det2.title || cf.title || S.careerFullKey)) : "Top 5 colleges in India for " + ((det2.title || cf.title || S.careerFullKey)),
        cSource: cReg === "abroad" ? "Ranks: QS World University Rankings 2027 (overall, not subject). Fees and entry rules vary by course — always check the official pages." : "Ranks: NIRF Overall 2025. Specialist institutes are added where the field is not covered by the overall list. Check each college's website for current fees and cut-offs.",
        newColleges: cList.map((c, n) => ({ n: n + 1, name: c.name, rank: c.rank, location: c.location, type: c.type, entry: c.entry || "", hasEntry: !!c.entry, focus: c.focus || "", hasFocus: !!c.focus,
          web: c.web || "", hasWeb: !!c.web, coursesUrl: c.coursesUrl || "", hasCourses: !!c.coursesUrl, feeUrl: c.feeUrl || "", hasFee: !!c.feeUrl, specialist: c.source === "specialist", rankCls: "col-rank" + (c.source === "specialist" ? " spec" : "") })),
        cEmpty: !!CC && cList.length === 0,
        cEmptyNote: CC ? (CC.abroadNote || "No universities listed for this career.") : "",
        cNote: CC && cReg === "abroad" && CC.abroadNote && cList.length ? CC.abroadNote : "",
        hasCNote: !!(CC && cReg === "abroad" && CC.abroadNote && cList.length),
        exploreIndiaUrl: ADM.india, exploreAbroadUrl: ADM.abroad,
        exploreMainLabel: cReg === "abroad" ? "Explore more universities abroad →" : "Explore more colleges in India →",
        exploreMainUrl: ADM[cReg],
        exploreAltLabel: cReg === "abroad" ? "Colleges in India" : "Universities abroad",
        exploreAltUrl: ADM[cReg === "abroad" ? "india" : "abroad"],
        goTabOverview: setTab("overview"), goTabBranches: setTab("branches"),
        goTabExams: setTab("exams"), goTabColleges: setTab("colleges"), goTabCareers: setTab("careers"),
        tabOverviewCls: "cftab"+(S.careerFullTab==="overview"?" on":""),
        tabBranchesCls: "cftab"+(S.careerFullTab==="branches"?" on":""),
        tabExamsCls:    "cftab"+(S.careerFullTab==="exams"?" on":""),
        tabCollegesCls: "cftab"+(S.careerFullTab==="colleges"?" on":""),
        tabCareersCls:  "cftab"+(S.careerFullTab==="careers"?" on":""),
        isTabOverview: S.careerFullTab==="overview", isTabBranches: S.careerFullTab==="branches",
        isTabExams: S.careerFullTab==="exams", isTabColleges: S.careerFullTab==="colleges",
        isTabCareers: S.careerFullTab==="careers",
        admissionsModalOpen: !!S.admissionsModal,
        admissionsModalTitle: S.admissionsModal === "india" ? "Full college directory — on its way" : "Study-abroad listings — on its way",
        admissionsModalBody: S.admissionsModal === "india" ? "A searchable directory of colleges and universities across India isn't live yet — check back soon." : "A searchable directory of universities abroad, with visa, application and funding guidance, isn't live yet — check back soon.",
        openAdmissionsIndia: () => window.open(ADM.india, "_blank", "noopener"),
        openAdmissionsAbroad: () => window.open(ADM.abroad, "_blank", "noopener"),
        closeAdmissionsModal: () => set({ admissionsModal: null }),
      };
      // ── labels + abroad version of every tab ──
      const CF = v.careerFull;
      CF.L = { degrees: "Typical degrees", exams: "Key entrance exams", route: "Entrance route:", examHeading: "Entrance examinations", examUnit: "exams", seats: "Seats", cutoff: "Cutoff", admission: "Admission process", salHeading: "Salary by specialisation", salDesc: "Typical annual package by experience level.", c1: "Fresher", c2: "Mid-level", c3: "Senior", recruiters: "Top recruiters", certs: "Certifications & credentials" };
      CF.isAbroadView = false; CF.salSource = ""; CF.salSourceUrl = "";
      const ABM = AB;
      const AD = ABM && ABM.CAREER_ABROAD ? ABM.CAREER_ABROAD[S.careerFullKey] : null;
      if (cReg === "abroad" && AD) {
        const T = ABM.TESTS || {};
        const route = (CC && CC.abroadRoute) || {};
        const usd = (n) => n == null ? "—" : "$" + Math.round(n).toLocaleString("en-US");
        const testsArr = (AD.tests || []).map((k) => T[k]).filter(Boolean);
        CF.isAbroadView = true;
        CF.L = { degrees: "Degrees abroad", exams: "Tests you may need", route: "Tests:", examHeading: "Tests for studying abroad", examUnit: "tests", seats: "Results / seats", cutoff: "Score needed", admission: "How to apply abroad", salHeading: "Pay benchmark abroad (USA)", salDesc: "US annual pay for related jobs. Median is worked out from the published median hourly wage × 2,080 hours.", c1: "Median (approx.)", c2: "Average", c3: "Jobs in the US", recruiters: "Example global employers", certs: "International certifications & licences" };
        CF.tagline = AD.intro.split(". ")[0] + ".";
        CF.intro = AD.intro;
        CF.outlook = AD.outlook;
        CF.whoFor = "Popular countries: " + (route.countries || "—") + ".";
        const firstSal = (AD.salary || [])[0];
        CF.overviewStats = [
          matchStat,
          { label: "Typical degree abroad", value: AD.degrees.length ? AD.degrees[0][0] : "Not applicable" },
          { label: "US median pay", value: firstSal ? (firstSal[2] != null ? usd(firstSal[2] * 2080) : usd(firstSal[3])) + (firstSal[2] != null ? "" : " (avg)") : "—" },
          { label: "Main tests", value: testsArr.slice(0, 3).map((t) => t.name).join(", ") || "—" },
        ];
        CF.degrees = AD.degrees.map((d) => d[0]);
        CF.degreesLine = CF.degrees.join(" · ") || "—";
        CF.examNames = testsArr.map((t) => t.name);
        CF.examsLine = CF.examNames.join(" · ") || "—";
        CF.degreeCards = AD.degrees.map((d) => {
          const isOpen = S.expandedDegree === "ab:" + d[0];
          return { name: d[0], info: null, hasInfo: true, hasExpandable: true, full: d[1], duration: d[2], about: d[3], subjects: [], subjectsLine: "", careerOptions: [], specializations: [], hasSpecializations: false, further: "", entryExams: testsArr.map((t) => t.name).join(", "), isOpen, toggleBtnLabel: isOpen ? "Hide details" : "View full details", chevron: isOpen ? "▴" : "▾", toggle: () => set({ expandedDegree: isOpen ? null : "ab:" + d[0] }) };
        });
        const INRE = /₹|LPA|\bNEET\b|\bJEE\b|\bIITs?\b|NIRF|UPSC|CLAT|AIIMS|\bIndia\b|\bIndian\b|India's|lakh|crore|\bGATE\b|\bNLUs?\b|\bIIMs?\b|ISRO|DRDO|\bISB\b|state PSC|\bSSC\b/;
        const cleanText = (t) => (t || "").split(/(?<=[.!?])\s+/).filter((x) => !INRE.test(x)).join(" ");
        const NOBR = { "Civil Services": 1, "Government Jobs": 1, "Defence": 1 };
        CF.tagline = route.courses ? "Courses to look for abroad: " + route.courses + "." : "";
        CF.branches = NOBR[S.careerFullKey] ? [] : CF.branches
          .filter((b) => !/BAMS|BHMS|BUMS|Ayurved|Homoeopath|Unani|\bIAS\b|\bIPS\b|\bIFS\b/.test(b.name))
          .map((b) => {
            const generic = !b.hasOwnName;
            const about = generic ? AD.intro : (cleanText(b.about) || AD.intro);
            const roles = (b.roles || []).filter((r) => !INRE.test((r.title || "") + " " + (r.desc || "")));
            return Object.assign({}, b, { about, roles, salary: "pay varies by country", demand: "Global" });
          });
        CF.branchCount = CF.branches.length;
        if (!CF.branches.length) { CF.branchSectionTitle = "Specialisations"; CF.branchSectionDesc = "Not applicable abroad for this career — see the degree options above."; }
        CF.dayInLife = (CF.dayInLife || []).filter((d) => !INRE.test(d));
        CF.allRoles = (CF.allRoles || []).filter((r) => !INRE.test(r.title));
        CF.progression = (CF.progression || []).filter((d) => !INRE.test(d));
        CF.exams = testsArr.map((t) => Object.assign({}, t, { level: "International", difficulty: "Check your course's requirement" }));
        CF.examCount = testsArr.length;
        const lvl = (S.path && S.path.bucket) || "senior";
        const pg = lvl === "college" || lvl === "graduate" || lvl === "working";
        CF.admissionSteps = [
          { step: 1, title: "Shortlist courses and universities", desc: "Pick 5–8 universities offering " + (pg ? (route.courses || "").split(";").slice(-1)[0].trim() : (route.courses || "").split(";")[0].trim()) + ". Check entry rules, fees and intakes on each official course page." },
          { step: 2, title: "Take the tests you need", desc: (testsArr.map((t) => t.name).join(", ") || "Check each course") + ". Book 3–6 months before your first deadline so you have time to retake." },
          { step: 3, title: "Prepare your documents", desc: "Transcripts and marksheets, passport, " + (pg ? "SOP, 2–3 LORs, CV" : "personal statement, school recommendation") + (AD.tests.indexOf("portfolio") !== -1 ? ", portfolio" : "") + (AD.tests.indexOf("audition") !== -1 ? ", audition recordings" : "") + "." },
          { step: 4, title: "Apply before the deadlines", desc: "UK bachelor's through UCAS; USA through the Common App or university portals; most other countries apply directly to the university." },
          { step: 5, title: "Accept an offer, arrange funds and apply for a visa", desc: "Pay any deposit, get your admission document (e.g. I-20, CAS, CoE), show proof of funds and apply on the official visa website." },
        ];
        CF.prepOverview = "Plan about 12–18 months before your intake: tests first, then applications, then visa. Studying abroad is judged on your whole profile — marks, tests, essays and activities.";
        CF.prepPhases = [
          { phase: "Research", duration: "12–18 months before intake", focus: "Shortlist countries, courses and universities; check costs and scholarships.", subjects: [], subjectsLine: "" },
          { phase: "Tests", duration: "10–12 months before", focus: "Prepare and sit " + (testsArr.slice(0, 3).map((t) => t.name).join(", ") || "the tests your course asks for") + ".", subjects: [], subjectsLine: "" },
          { phase: "Applications", duration: "6–10 months before", focus: "Write your SOP/personal statement, request recommendations, submit applications and scholarship forms.", subjects: [], subjectsLine: "" },
          { phase: "Visa & departure", duration: "1–4 months before", focus: "Accept an offer, arrange funds, apply for the student visa, book housing and travel.", subjects: [], subjectsLine: "" },
        ];
        CF.prepBooks = []; CF.hasBooks = false;
        CF.prepTips = ["Use official practice material from the test makers (ETS, IELTS, College Board, GMAC)", "Check each course page for the exact test and score — requirements differ", "Start your SOP early and get feedback", "Apply for scholarships at the same time as admission", "Talk to a counsellor who works on study-abroad applications"];
        CF.salaryTable = (AD.salary || []).map((r) => ({ branch: r[0], fresher: r[2] != null ? usd(r[2] * 2080) : "$" + "—", mid: r[3] != null ? usd(r[3]) : (r[2] != null ? "$" + r[2].toFixed(2) + "/hr median" : "—"), senior: (r[1] || 0).toLocaleString("en-US"), fresherPct: 50, midPct: 50, seniorPct: 50 }));
        CF.salaryTable.forEach((r) => { if (r.fresher === "$—") r.fresher = "Not published"; });
        CF.salSource = (ABM.BLS_SOURCE || {}).label || ""; CF.salSourceUrl = (ABM.BLS_SOURCE || {}).url || "";
        CF.recruiters = AD.employers; CF.recruitersLine = AD.employers.join(" · ") || "—";
        CF.certifications = AD.certs; CF.certificationsLine = AD.certs.join(" · ") || "—";
        CF.abroadOptions = AD.intro;
        CF.pros = ["Access to globally ranked universities and specialised courses", "International classmates, internships and networks", "Post-study work options in some countries (rules change — check)"];
        CF.cons = ["High tuition and living costs — plan funding early", "Visas, work rights and licences differ by country", "A foreign degree may need recognition to be used in India"];
        if (AD.none) { CF.degreeCards = []; CF.exams = []; CF.examCount = 0; CF.salaryTable = []; CF.admissionSteps = [{ step: 1, title: "Not available abroad", desc: AD.intro }]; CF.prepPhases = []; }
      }
      const rdSel = S.roleDetailSel;
      let roleDetail = null;
      if (rdSel) {
        const matchedBranch = branchesArr.find(b => b.name === rdSel.branch) || null;
        const topExams = (useCfExams ? cf.exams.map(e=>e.name) : fbExamNames).slice(0,3);
        const progSteps = (det2.progression||[]).slice(0,2);
        const certs = det2.certifications || [];
        const allRolesFlat = det2.jobRoles || [];
        const branchHasOwnName = matchedBranch && matchedBranch.hasOwnName;
        roleDetail = {
          title: rdSel.title,
          icon: matchedBranch ? (matchedBranch.icon || "💼") : "💼",
          kicker: branchHasOwnName ? matchedBranch.name + " · " + careerTitle : careerTitle,
          summary: branchHasOwnName ? ("A role within " + matchedBranch.name + ", one of the specialisations in " + careerTitle + ".") : ("A role within " + careerTitle + "."),
          workDesc: matchedBranch ? matchedBranch.about : (cf.intro || det2.overview || ""),
          demand: matchedBranch ? matchedBranch.demand : (det2.marketDemand || ""),
          salary: (cReg === "abroad" && AD) ? ((AD.salary || [])[0] ? "US benchmark: " + ((AD.salary[0][2] != null) ? "$" + Math.round(AD.salary[0][2] * 2080).toLocaleString("en-US") + " median" : "$" + (AD.salary[0][3] || 0).toLocaleString("en-US") + " average") : "Varies by country") : (matchedBranch ? matchedBranch.salary : (det2.salaryFresher || "")),
          outlook: cf.outlook || det2.demandNote || "",
          pathSteps: (cReg === "abroad" && AD && !AD.none) ? [
            { label: "Complete Class 12 (or your bachelor's)", detail: "With the subjects your course abroad asks for." },
            { label: "Pick a degree abroad", detail: AD.degrees.map((d) => d[0]).join(" or ") + "." },
            { label: "Take the required tests", detail: (AD.tests || []).map((k) => ((ABM.TESTS || {})[k] || {}).name).filter(Boolean).join(", ") + "." },
            AD.certs.length ? { label: "Add international credentials", detail: AD.certs.slice(0, 3).join(", ") + "." } : null,
          ].filter(Boolean) : [
            { label: "Complete Class 12", detail: (SLBL[cfPath.stream] || "Any stream") + (fbSkills.length ? ", with a genuine interest in " + fbSkills.slice(0,2).join(" and ").toLowerCase() : "") + "." },
            fbDegrees.length ? { label: "Pick a degree", detail: fbDegrees.join(" or ") + (branchHasOwnName ? ", specialising in " + matchedBranch.name : "") + "." } : null,
            topExams.length ? { label: "Clear the entrance exam", detail: topExams.join(", ") + "." } : null,
            certs.length ? { label: "Add certifications (optional, but valuable)", detail: certs.slice(0,3).join(", ") + "." } : null,
            progSteps.length ? { label: "Grow into the role", detail: progSteps.join(" → ") + "." } : null,
          ].filter(Boolean),
          subjects: matchedBranch ? (matchedBranch.subjects||[]) : fbSkills,
          recruiters: (cReg === "abroad" && AD ? AD.employers : (det2.topRecruiters || [])).slice(0,6),
          relatedRoles: (matchedBranch ? matchedBranch.roles.map(r=>r.title) : allRolesFlat).filter(t => t !== rdSel.title).slice(0,5).map(t => ({
            title: t,
            openRole: () => set({ roleDetailSel: { title: t, branch: matchedBranch ? matchedBranch.name : "" } }),
          })),
          close: () => set({ roleDetailSel: null }),
        };
      }
      v.careerFull.roleDetail = roleDetail || { title:"", icon:"", kicker:"", summary:"", workDesc:"", demand:"", salary:"", outlook:"", pathSteps:[], subjects:[], recruiters:[], relatedRoles:[], close:()=>{} };
      v.careerFull.roleDetailOpen = !!roleDetail;
      { const CFx = v.careerFull; const SB = CAREER_SUBJECTS[S.careerFullKey]; const sv = SB ? (CFx.isAbroadView ? SB.ab : SB.in) : null; CFx.hasSubj = !!sv; CFx.subjShort = sv ? sv[0] : ""; CFx.subjLong = sv ? sv[1] : ""; CFx.subjLabel = CFx.isAbroadView ? "Subjects usually needed in Class 12" : "Subjects needed in Class 11–12";
        if (sv && !CFx.isAbroadView && Array.isArray(CFx.admissionSteps) && CFx.admissionSteps[0] && /required subjects/.test(CFx.admissionSteps[0].desc || "")) CFx.admissionSteps = [Object.assign({}, CFx.admissionSteps[0], { desc: "Complete Class 12 with the right subjects. " + sv[1] })].concat(CFx.admissionSteps.slice(1)); }
  return v.careerFull;
}
