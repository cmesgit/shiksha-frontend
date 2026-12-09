// Vendored from the Admission Abroad board data, keyed by uniSlug().
// QS_SOURCES = the board's qsSrc link; FEE_KINDS = the board's feeKind() verdict
// (published | policy | none), which depends on its hasFee flag that the
// vendored rows do not carry.
export const QS_SOURCES = {
 "massachusetts-institute-of-technology-mit": "https://www.qs-topuniversities.cn/en/universities/massachusetts-institute-technology-mit",
 "harvard-university": "https://www.qs-topuniversities.cn/en/universities/harvard-university",
 "stanford-university": "https://www.qs-topuniversities.cn/en/universities/stanford-university",
 "california-institute-of-technology-caltech": "https://www.qs-topuniversities.cn/en/universities/california-institute-technology-caltech",
 "university-of-california-berkeley-ucb": "https://www.qs-topuniversities.cn/en/universities/university-california-berkeley-ucb",
 "university-of-pennsylvania": "https://www.qs-topuniversities.cn/en/universities/university-pennsylvania",
 "cornell-university": "https://www.qs-topuniversities.cn/en/universities/cornell-university",
 "yale-university": "https://www.qs-topuniversities.cn/en/universities/yale-university",
 "imperial-college-london": "https://www.qs-topuniversities.cn/en/universities/imperial-college-london",
 "university-of-oxford": "https://www.qs-topuniversities.cn/en/universities/university-oxford",
 "university-of-cambridge": "https://www.qs-topuniversities.cn/en/universities/university-cambridge",
 "ucl": "https://www.qs-topuniversities.cn/en/universities/ucl",
 "the-university-of-edinburgh": "https://www.qs-topuniversities.cn/en/universities/university-edinburgh",
 "the-university-of-manchester": "https://www.qs-topuniversities.cn/en/universities/university-manchester",
 "university-of-toronto": "https://www.qs-topuniversities.cn/en/universities/university-toronto",
 "mcgill-university": "https://www.qs-topuniversities.cn/en/universities/mcgill-university",
 "university-of-british-columbia": "https://www.qs-topuniversities.cn/en/universities/university-british-columbia",
 "university-of-alberta": "https://www.qs-topuniversities.cn/en/universities/university-alberta",
 "the-university-of-melbourne": "https://www.qs-topuniversities.cn/en/universities/university-melbourne",
 "the-university-of-new-south-wales-unsw-sydney": "https://www.qs-topuniversities.cn/en/universities/university-new-south-wales-unsw-sydney",
 "the-university-of-sydney": "https://www.qs-topuniversities.cn/en/universities/university-sydney",
 "monash-university": "https://www.qs-topuniversities.cn/en/universities/monash-university",
 "the-university-of-auckland": "https://www.qs-topuniversities.cn/en/universities/university-auckland",
 "university-of-otago": "https://www.qs-topuniversities.cn/en/universities/university-otago",
 "technical-university-of-munich": "https://www.qs-topuniversities.cn/en/universities/technical-university-munich",
 "ludwig-maximilians-universitat-munchen": "https://www.qs-topuniversities.cn/en/universities/ludwig-maximilians-universitat-munchen",
 "ruprecht-karls-universitat-heidelberg": "https://www.qs-topuniversities.cn/en/universities/ruprecht-karls-universitat-heidelberg",
 "universite-psl": "https://www.qs-topuniversities.cn/en/universities/universite-psl",
 "universite-paris-saclay": "https://www.qs-topuniversities.cn/en/universities/universite-paris-saclay",
 "sorbonne-university": "https://www.qs-topuniversities.cn/en/universities/sorbonne-university",
 "trinity-college-dublin-the-university-of-dublin": "https://www.qs-topuniversities.cn/en/universities/trinity-college-dublin-university-dublin",
 "university-college-dublin": "https://www.qs-topuniversities.cn/en/universities/university-college-dublin",
 "delft-university-of-technology": "https://www.qs-topuniversities.cn/en/universities/delft-university-technology",
 "university-of-amsterdam": "https://www.qs-topuniversities.cn/en/universities/university-amsterdam",
 "eth-zurich-swiss-federal-institute-of-technology": "https://www.qs-topuniversities.cn/en/universities/eth-zurich-swiss-federal-institute-technology",
 "epfl": "https://www.qs-topuniversities.cn/en/universities/epfl",
 "lund-university": "https://www.qs-topuniversities.cn/en/universities/lund-university",
 "kth-royal-institute-of-technology": "https://www.qs-topuniversities.cn/en/universities/kth-royal-institute-technology",
 "university-of-helsinki": "https://www.qs-topuniversities.cn/en/universities/university-helsinki",
 "aalto-university": "https://www.qs-topuniversities.cn/en/universities/aalto-university",
 "university-of-copenhagen": "https://www.qs-topuniversities.cn/en/universities/university-copenhagen",
 "technical-university-of-denmark": "https://www.qs-topuniversities.cn/en/universities/technical-university-denmark",
 "university-of-oslo": "https://www.qs-topuniversities.cn/en/universities/university-oslo",
 "university-of-vienna": "https://www.qs-topuniversities.cn/en/universities/university-vienna",
 "politecnico-di-milano": "https://www.qs-topuniversities.cn/en/universities/politecnico-di-milano",
 "alma-mater-studiorum-university-of-bologna": "https://www.qs-topuniversities.cn/en/universities/alma-mater-studiorum-university-bologna",
 "universitat-de-barcelona": "https://www.qs-topuniversities.cn/en/universities/universitat-de-barcelona",
 "universidad-autonoma-de-madrid": "https://www.qs-topuniversities.cn/en/universities/universidad-autonoma-de-madrid",
 "ku-leuven": "https://www.qs-topuniversities.cn/en/universities/ku-leuven",
 "ghent-university": "https://www.qs-topuniversities.cn/en/universities/ghent-university",
 "university-of-lisbon": "https://www.qs-topuniversities.cn/en/universities/university-lisbon",
 "university-of-warsaw": "https://www.qs-topuniversities.cn/en/universities/university-warsaw",
 "charles-university": "https://www.qs-topuniversities.cn/en/universities/charles-university",
 "eotvos-lorand-university": "https://www.qs-topuniversities.cn/en/universities/eotvos-lorand-university",
 "national-and-kapodistrian-university-of-athens": "https://www.qs-topuniversities.cn/en/universities/national-kapodistrian-university-athens",
 "koc-university": "https://www.qs-topuniversities.cn/en/universities/koc-university",
 "middle-east-technical-university": "https://www.qs-topuniversities.cn/en/universities/middle-east-technical-university",
 "national-university-of-singapore-nus": "https://www.qs-topuniversities.cn/en/universities/national-university-singapore-nus",
 "nanyang-technological-university-singapore-ntu": "https://www.qs-topuniversities.cn/en/universities/nanyang-technological-university-singapore-ntu",
 "universiti-malaya-um": "https://www.qs-topuniversities.cn/en/universities/universiti-malaya-um",
 "universiti-putra-malaysia-upm": "https://www.qs-topuniversities.cn/en/universities/universiti-putra-malaysia-upm",
 "peking-university": "https://www.qs-topuniversities.cn/en/universities/peking-university",
 "tsinghua-university": "https://www.qs-topuniversities.cn/en/universities/tsinghua-university",
 "fudan-university": "https://www.qs-topuniversities.cn/en/universities/fudan-university",
 "the-university-of-hong-kong": "https://www.qs-topuniversities.cn/en/universities/university-hong-kong",
 "the-chinese-university-of-hong-kong-cuhk": "https://www.qs-topuniversities.cn/en/universities/chinese-university-hong-kong-cuhk",
 "the-university-of-tokyo": "https://www.qs-topuniversities.cn/en/universities/university-tokyo",
 "kyoto-university": "https://www.qs-topuniversities.cn/en/universities/kyoto-university",
 "seoul-national-university": "https://www.qs-topuniversities.cn/en/universities/seoul-national-university",
 "kaist-korea-advanced-institute-of-science-and-technology": "https://www.qs-topuniversities.cn/en/universities/kaist-korea-advanced-institute-science-technology",
 "national-taiwan-university-ntu": "https://www.qs-topuniversities.cn/en/universities/national-taiwan-university-ntu",
 "khalifa-university-of-science-and-technology": "https://www.qs-topuniversities.cn/en/universities/khalifa-university-science-technology",
 "united-arab-emirates-university": "https://www.qs-topuniversities.cn/en/universities/united-arab-emirates-university",
 "king-fahd-university-of-petroleum-and-minerals": "https://www.qs-topuniversities.cn/en/universities/king-fahd-university-petroleum-minerals",
 "qatar-university": "https://www.qs-topuniversities.cn/en/universities/qatar-university",
 "university-of-cape-town": "https://www.qs-topuniversities.cn/en/universities/university-cape-town",
 "university-of-witwatersrand": "https://www.qs-topuniversities.cn/en/universities/university-witwatersrand",
 "cairo-university": "https://www.qs-topuniversities.cn/en/universities/cairo-university",
 "universite-mohammed-v-de-rabat": "https://www.qs-topuniversities.cn/en/universities/universite-mohammed-v-de-rabat",
 "universidade-de-sao-paulo": "https://www.qs-topuniversities.cn/en/universities/universidade-de-sao-paulo",
 "universidade-estadual-de-campinas-unicamp": "https://www.qs-topuniversities.cn/en/universities/universidade-estadual-de-campinas-unicamp",
 "universidad-nacional-autonoma-de-mexico-unam": "https://www.qs-topuniversities.cn/en/universities/universidad-nacional-autonoma-de-mexico-unam",
 "tecnologico-de-monterrey": "https://www.qs-topuniversities.cn/en/universities/tecnologico-de-monterrey",
 "pontificia-universidad-catolica-de-chile-uc": "https://www.qs-topuniversities.cn/en/universities/pontificia-universidad-catolica-de-chile-uc",
 "universidad-de-buenos-aires-uba": "https://www.qs-topuniversities.cn/en/universities/universidad-de-buenos-aires-uba",
 "universidad-de-los-andes": "https://www.qs-topuniversities.cn/en/universities/universidad-de-los-andes",
 "universitas-indonesia": "https://www.qs-topuniversities.cn/en/universities/universitas-indonesia",
 "chulalongkorn-university": "https://www.qs-topuniversities.cn/en/universities/chulalongkorn-university",
 "university-of-the-philippines": "https://www.qs-topuniversities.cn/en/universities/university-philippines",
 "quaid-i-azam-university": "https://www.qs-topuniversities.cn/en/universities/quaid-i-azam-university",
 "university-of-dhaka": "https://www.qs-topuniversities.cn/en/universities/university-dhaka",
 "university-of-colombo": "https://www.qs-topuniversities.cn/en/universities/university-colombo",
 "university-of-nairobi": "https://www.qs-topuniversities.cn/en/universities/university-nairobi",
 "university-of-lagos": "https://www.qs-topuniversities.cn/en/universities/university-lagos",
 "university-of-ghana": "https://www.qs-topuniversities.cn/en/universities/university-ghana",
 "ie-university": "https://www.qs-topuniversities.cn/en/universities/ie-university",
 "the-american-university-in-cairo": "https://www.qs-topuniversities.cn/en/universities/american-university-cairo"
};
export const FEE_KINDS = {
 "massachusetts-institute-of-technology-mit": "published",
 "harvard-university": "published",
 "stanford-university": "published",
 "california-institute-of-technology-caltech": "published",
 "university-of-california-berkeley-ucb": "published",
 "university-of-pennsylvania": "published",
 "cornell-university": "none",
 "yale-university": "published",
 "imperial-college-london": "policy",
 "university-of-oxford": "policy",
 "university-of-cambridge": "policy",
 "ucl": "none",
 "the-university-of-edinburgh": "policy",
 "the-university-of-manchester": "published",
 "university-of-toronto": "published",
 "mcgill-university": "published",
 "university-of-british-columbia": "published",
 "university-of-alberta": "none",
 "the-university-of-melbourne": "policy",
 "the-university-of-new-south-wales-unsw-sydney": "published",
 "the-university-of-sydney": "published",
 "monash-university": "policy",
 "the-university-of-auckland": "published",
 "university-of-otago": "published",
 "technical-university-of-munich": "published",
 "ludwig-maximilians-universitat-munchen": "published",
 "ruprecht-karls-universitat-heidelberg": "published",
 "universite-psl": "published",
 "universite-paris-saclay": "published",
 "sorbonne-university": "published",
 "trinity-college-dublin-the-university-of-dublin": "published",
 "university-college-dublin": "none",
 "delft-university-of-technology": "none",
 "university-of-amsterdam": "policy",
 "eth-zurich-swiss-federal-institute-of-technology": "published",
 "epfl": "published",
 "lund-university": "published",
 "kth-royal-institute-of-technology": "published",
 "university-of-helsinki": "published",
 "aalto-university": "published",
 "university-of-copenhagen": "published",
 "technical-university-of-denmark": "policy",
 "university-of-oslo": "none",
 "university-of-vienna": "published",
 "politecnico-di-milano": "policy",
 "alma-mater-studiorum-university-of-bologna": "policy",
 "universitat-de-barcelona": "none",
 "universidad-autonoma-de-madrid": "none",
 "ku-leuven": "published",
 "ghent-university": "published",
 "university-of-lisbon": "published",
 "university-of-warsaw": "published",
 "charles-university": "published",
 "eotvos-lorand-university": "published",
 "national-and-kapodistrian-university-of-athens": "published",
 "koc-university": "none",
 "middle-east-technical-university": "policy",
 "national-university-of-singapore-nus": "none",
 "nanyang-technological-university-singapore-ntu": "published",
 "universiti-malaya-um": "none",
 "universiti-putra-malaysia-upm": "policy",
 "peking-university": "published",
 "tsinghua-university": "published",
 "fudan-university": "published",
 "the-university-of-hong-kong": "policy",
 "the-chinese-university-of-hong-kong-cuhk": "published",
 "the-university-of-tokyo": "published",
 "kyoto-university": "published",
 "seoul-national-university": "policy",
 "kaist-korea-advanced-institute-of-science-and-technology": "published",
 "national-taiwan-university-ntu": "published",
 "khalifa-university-of-science-and-technology": "none",
 "united-arab-emirates-university": "policy",
 "king-fahd-university-of-petroleum-and-minerals": "policy",
 "qatar-university": "policy",
 "university-of-cape-town": "policy",
 "university-of-witwatersrand": "published",
 "cairo-university": "none",
 "universite-mohammed-v-de-rabat": "none",
 "universidade-de-sao-paulo": "published",
 "universidade-estadual-de-campinas-unicamp": "policy",
 "universidad-nacional-autonoma-de-mexico-unam": "none",
 "tecnologico-de-monterrey": "policy",
 "pontificia-universidad-catolica-de-chile-uc": "published",
 "universidad-de-buenos-aires-uba": "published",
 "universidad-de-los-andes": "none",
 "universitas-indonesia": "published",
 "chulalongkorn-university": "none",
 "university-of-the-philippines": "none",
 "quaid-i-azam-university": "policy",
 "university-of-dhaka": "none",
 "university-of-colombo": "published",
 "university-of-nairobi": "published",
 "university-of-lagos": "none",
 "university-of-ghana": "policy",
 "babson-college": "published",
 "bentley-university": "published",
 "bocconi-university": "published",
 "ie-university": "none",
 "the-american-university-in-cairo": "policy"
};

// Board country cards: the "Student visa" / "Work while studying" lines the
// vendored ABROAD_COUNTRIES rows do not carry, keyed by countrySlug().
export const COUNTRY_FACTS = {
 "united-kingdom": {
  "visa": "For most full-time higher-education study, you need a UK Student visa sponsored by a licensed student sponsor.",
  "work": "Eligible degree-level students at qualifying institutions can generally work up to 20 hours per week during term time, with full-time work normally permitted outside term time, subject to visa conditions."
 },
 "united-states": {
  "visa": "For academic study at a U.S. institution, you generally need an F-1 student visa.",
  "work": "F-1 students can generally work on campus subject to the applicable rules, while off-campus employment is restricted and requires an authorised pathway."
 },
 "canada": {
  "work": "Eligible international students can generally work off campus up to 24 hours per week during regular academic terms and may work unlimited hours during scheduled breaks, subject to the conditions of their study permit."
 },
 "australia": {
  "visa": "For eligible full-time study in Australia, you generally need a Student visa (Subclass 500). The visa allows eligible international students to undertake their registered course in Australia.",
  "work": "Eligible Student visa holders may work while studying, but the number of hours and conditions are controlled by their visa conditions. You should check your current visa conditions before beginning employment."
 },
 "new-zealand": {
  "visa": "For most international students paying for a full-time course in New Zealand, the relevant visa is the Fee Paying Student Visa.",
  "work": "Yes, eligible students may be allowed to work while studying."
 },
 "ireland": {
  "visa": "Indian students generally need an Irish long-stay study visa when coming to Ireland for a course lasting more than 90 days, subject to the applicable immigration rules.",
  "work": "Yes, eligible students holding the appropriate Stamp 2 permission can work part-time."
 },
 "germany": {
  "visa": "Students from countries requiring a visa generally need a German national visa for study before travelling for long-term university study.",
  "work": "Yes."
 },
 "france": {
  "visa": "For studies lasting more than three months, international students generally need a long-stay student visa.",
  "work": "Yes."
 },
 "netherlands": {
  "work": "For employee work, the employer generally needs a TWV work permit."
 },
 "sweden": {
  "work": "For students whose residence permit was granted on or after 11 June 2026, Bachelor's and Master's students may generally work a maximum of 15 hours per week during semesters."
 },
 "finland": {
  "work": "Yes."
 },
 "denmark": {
  "work": "Yes."
 },
 "norway": {
  "work": "Yes."
 },
 "iceland": {
  "work": "Yes."
 },
 "poland": {
  "work": "International students with the appropriate study status may have the right to work under Polish rules, but the exact conditions depend on the student's residence/visa status and type of work."
 },
 "czechia": {
  "work": "International students may have access to employment depending on their study and residence status."
 },
 "austria": {
  "work": "International students from third countries may be able to work, but the rules depend on nationality, type of work and residence title."
 },
 "hungary": {
  "work": "Yes."
 },
 "belgium": {
  "work": "Students with the appropriate residence status can work while studying, subject to Belgian rules."
 },
 "switzerland": {
  "work": "For foreign students at recognised Swiss universities/universities of applied sciences, paid employment may be authorised."
 },
 "spain": {
  "work": "Under Spain's current rules, work activities must be compatible with the student's studies and generally cannot exceed 30 hours per week."
 },
 "italy": {
  "work": "A study residence permit allows part-time employment up to: and:"
 },
 "portugal": {
  "visa": "Indian students who need a residence visa for higher education generally apply for a study residence visa before travelling to Portugal.",
  "work": "Yes."
 },
 "greece": {
  "visa": "Indian students studying in Greece for longer periods generally require a National Type D student visa.",
  "work": "International students may have access to employment under the conditions attached to their student residence status and Greek labour/immigration rules."
 },
 "malta": {
  "visa": "Indian students generally require an education-purpose visa for long-term study in Malta.",
  "work": "Third-country students pursuing a full-time higher-education qualification recognised at the required level can work up to 20 hours per week, subject to the relevant work permit/employment conditions."
 },
 "croatia": {
  "work": "Croatian rules specifically allow third-country nationals with temporary stay for university studies to work or be self-employed up to 20 hours per week without a separate stay-and-work permit, subject to the applicable conditions."
 },
 "romania": {
  "visa": "Indian students who require a visa for Romania generally need a long-stay visa for studies — D/SD.",
  "work": "Romania permits international students holding a study residence permit to work under the applicable student employment rules."
 },
 "bulgaria": {
  "visa": "Indian students coming to Bulgaria for long-term study generally need a long-stay Type D visa followed by the appropriate residence procedure.",
  "work": "International students may work in Bulgaria subject to the conditions attached to their residence status and Bulgarian labour/immigration rules."
 },
 "serbia": {
  "work": "Foreign citizens who have regulated temporary residence in Serbia on the basis of studies have a recognised right to work under the applicable rules."
 },
 "slovenia": {
  "work": "A student residence permit does not automatically mean that every form of employment is unrestricted."
 },
 "slovakia": {
  "work": "Students with temporary residence for study have limited employment rights."
 },
 "lithuania": {
  "work": "International students can work in Lithuania subject to their residence status and the applicable employment rules."
 },
 "latvia": {
  "work": "Students must ensure that their work is compatible with their residence status and studies."
 },
 "estonia": {
  "work": "Yes."
 },
 "luxembourg": {
  "work": "International students may be able to work subject to the conditions attached to their immigration status and Luxembourg employment rules."
 },
 "japan": {
  "work": "Yes, but the Student status itself does not automatically permit employment."
 },
 "south-korea": {
  "visa": "For degree programmes, international students generally use the D-2 Study visa/status.",
  "work": "Yes, but students need to comply with Korean immigration rules and obtain the required part-time employment permission."
 },
 "singapore": {
  "visa": "The main immigration document for eligible full-time international students is the Singapore Student's Pass.",
  "work": "A Student's Pass does not automatically give unrestricted permission to work."
 },
 "china": {
  "visa": "For study:",
  "work": "Students should not assume that an ordinary student visa gives unrestricted permission to work."
 },
 "malaysia": {
  "visa": "The main immigration permission for international students is the Student Pass.",
  "work": "Malaysia allows eligible international students to work part-time under specific conditions and with the required approval."
 },
 "thailand": {
  "visa": "The main study visa is: For university-level study, Thai authorities provide an ED route specifically for higher education.",
  "work": "Students should not assume that an ED student visa gives unrestricted permission to work."
 },
 "hong-kong-sar": {
  "work": "Non-local students enrolled in full-time, locally accredited programmes at undergraduate level or above, with a study period of at least one academic year, are temporarily exempted from the usual employment restrictions, subject to the applicable immigration conditions and the validity of their permission/NOL."
 },
 "taiwan": {
  "work": "International students must obtain the appropriate work permit before working legally."
 },
 "united-arab-emirates": {
  "work": "Students should not assume that a UAE student residence visa automatically gives unrestricted work rights."
 },
 "qatar": {
  "work": "Students should not assume that a student residence status automatically provides unrestricted employment rights."
 },
 "saudi-arabia": {
  "visa": "Saudi Arabia has a dedicated Educational Visa for international students.",
  "work": "Saudi Arabia's current educational visa information specifically states that educational visa holders can undertake part-time work during study and full-time work during holidays, subject to the applicable rules."
 },
 "oman": {
  "visa": "International students need an Oman Study Visa.",
  "work": "The official Study in Oman guidance explicitly states that an international student residing on a study visa does not have the right to work during studies under that visa. Students must consult their educational institution and obtain whatever additional permission may be legally required before undertaking work."
 },
 "israel": {
  "visa": "International university students generally use the A/2 Student Visa.",
  "work": "The A/2 student visa does not permit employment. This is particularly important for students who are depending on part-time work to finance their studies."
 },
 "south-africa": {
  "visa": "International students require a South African Study Visa to study at a qualifying institution.",
  "work": "International students should not assume unrestricted employment rights."
 },
 "mauritius": {
  "work": "Students should not assume unrestricted part-time employment rights simply because they hold student status."
 },
 "egypt": {
  "work": "Students should not assume unrestricted employment rights."
 },
 "mexico": {
  "work": "Students should not assume that student residence automatically gives unrestricted employment rights."
 },
 "costa-rica": {
  "work": "Students should not assume unrestricted part-time employment rights."
 },
 "brazil": {
  "visa": "For study in Brazil, foreign students generally need the appropriate student immigration status, depending on their nationality, course and length of stay.",
  "work": "Students should not assume that a student status automatically gives unrestricted employment rights."
 },
 "argentina": {
  "work": "Students should not assume unrestricted employment rights simply because they hold student status."
 },
 "chile": {
  "work": "Students should not assume unrestricted employment rights simply because they hold student residence."
 }
};
