// Five colleges per career, India and abroad, for the career report and career detail page.
// India: 'NIRF Overall 2025' entries come from India_100_Institutions_Expanded_Verification.pdf (26 Oct 2026).
// Abroad: 'QS World 2027' entries come from Universities_Matched_to_PDF_Profiles.xlsx (14 Oct 2026); fees are postgraduate references.
// 'Specialist' entries are well-known field-specific institutes added where the 100-lists have no strong match.

export const CAREER_COLLEGES = {
 "Engineering": {
  "india": [
   {
    "name": "Indian Institute of Technology Madras",
    "location": "Tamil Nadu",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #1",
    "entry": "JEE Advanced",
    "web": "https://iitm.ac.in",
    "focus": "Engineering, technology, sciences, humanities and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Bombay",
    "location": "Maharashtra",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #3",
    "entry": "JEE Advanced",
    "web": "https://iitb.ac.in",
    "focus": "Engineering, sciences, design, management and humanities",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Delhi",
    "location": "Delhi",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #4",
    "entry": "JEE Advanced",
    "web": "https://iitd.ac.in",
    "focus": "Engineering, technology, sciences, design and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Kanpur",
    "location": "Uttar Pradesh",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #5",
    "entry": "JEE Advanced",
    "web": "https://iitk.ac.in",
    "focus": "Engineering, sciences, economics, humanities and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Kharagpur",
    "location": "West Bengal",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #6",
    "entry": "JEE Advanced",
    "web": "https://iitkgp.ac.in",
    "focus": "Engineering, sciences, architecture, management, law and medicine",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Massachusetts Institute of Technology (MIT)",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #1",
    "entry": "",
    "web": "https://www.mit.edu",
    "focus": "engineering; computer science and AI; architecture and planning; physical and life sciences; economics; management",
    "feeUrl": "https://registrar.mit.edu/sites/default/files/2026-03/tuition_26-27.pdf",
    "coursesUrl": "https://oge.mit.edu/graduate-admissions/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Stanford University",
    "location": "United States, California",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #2 (joint)",
    "entry": "",
    "web": "https://www.stanford.edu",
    "focus": "engineering; computer science; natural sciences; humanities and social sciences; business; education; law; medicine",
    "feeUrl": "https://studentservices.stanford.edu/tuition-rates/2026-2027-graduate-and-professional-tuition-rates",
    "coursesUrl": "https://gradadmissions.stanford.edu/explore-programs",
    "note": "",
    "source": "list"
   },
   {
    "name": "Imperial College London",
    "location": "United Kingdom, England, Greater London",
    "type": "Public / Royal Charter",
    "rank": "QS World 2027 #2 (joint)",
    "entry": "",
    "web": "https://www.imperial.ac.uk",
    "focus": "engineering; computing and AI; natural sciences; life sciences; medicine and public health; business and finance",
    "feeUrl": "https://www.imperial.ac.uk/students/fees-and-funding/tuition-fees/postgraduate-tuition-fees/",
    "coursesUrl": "https://www.imperial.ac.uk/study/courses/postgraduate-taught/",
    "note": "",
    "source": "list"
   },
   {
    "name": "ETH Zurich - Swiss Federal Institute of Technology",
    "location": "Switzerland, Canton of Zurich",
    "type": "Public federal",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://ethz.ch",
    "focus": "engineering; computing; mathematics; natural sciences; architecture; earth and environmental sciences; management and technology",
    "feeUrl": "https://ethz.ch/students/en/studies/financial/studiengebuehren.html",
    "coursesUrl": "https://ethz.ch/en/studies/master/degree-programmes.html",
    "note": "",
    "source": "list"
   },
   {
    "name": "Technical University of Munich",
    "location": "Germany, Bavaria",
    "type": "Public",
    "rank": "QS World 2027 #25",
    "entry": "",
    "web": "https://www.tum.de",
    "focus": "engineering; computing and data; natural sciences; life sciences; management; architecture; health and sport sciences",
    "feeUrl": "https://www.tum.de/en/studies/fees",
    "coursesUrl": "https://www.tum.de/en/studies/degree-programs",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BEng / BS in your branch; MS / MEng after B.Tech",
   "countries": "USA, Germany, Canada, UK, Australia",
   "tests": "IELTS/TOEFL; SAT (some US UG); GRE (many US MS)"
  },
  "abroadNote": ""
 },
 "Medical": {
  "india": [
   {
    "name": "All India Institute of Medical Sciences, Delhi",
    "location": "Delhi",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #8",
    "entry": "NEET UG",
    "web": "https://aiims.edu",
    "focus": "Medicine, nursing, allied health and biomedical research",
    "note": "",
    "source": "list"
   },
   {
    "name": "Jawaharlal Institute of Post Graduate Medical Education & Research",
    "location": "Pondicherry",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #43",
    "entry": "NEET UG",
    "web": "https://jipmer.edu.in",
    "focus": "Medicine, nursing, allied health and biomedical research",
    "note": "",
    "source": "list"
   },
   {
    "name": "Banaras Hindu University",
    "location": "Uttar Pradesh",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #10",
    "entry": "NEET UG (Institute of Medical Sciences)",
    "web": "https://bhu.ac.in",
    "focus": "Arts, sciences, commerce, law, agriculture, medicine and performing arts",
    "note": "",
    "source": "list"
   },
   {
    "name": "King George`s Medical University",
    "location": "Uttar Pradesh",
    "type": "State public university",
    "rank": "NIRF Overall 2025 #83",
    "entry": "NEET UG",
    "web": "https://kgmu.org",
    "focus": "Medicine, dentistry, nursing, allied health and medical research",
    "note": "",
    "source": "list"
   },
   {
    "name": "All India Institute of Medical Sciences Rishikesh",
    "location": "Uttarakhand",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #78",
    "entry": "NEET UG",
    "web": "https://aiimsrishikesh.edu.in",
    "focus": "Medicine, nursing, allied health and biomedical research",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "University of Oxford",
    "location": "United Kingdom, England, Oxfordshire",
    "type": "Public / collegiate",
    "rank": "QS World 2027 #4",
    "entry": "",
    "web": "https://www.ox.ac.uk",
    "focus": "humanities; social sciences; mathematics and physical sciences; life sciences; medicine; law; business; education",
    "feeUrl": "https://www.ox.ac.uk/admissions/graduate/fees-and-funding",
    "coursesUrl": "https://www.ox.ac.uk/admissions/graduate/courses",
    "note": "",
    "source": "list"
   },
   {
    "name": "Harvard University",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #5",
    "entry": "",
    "web": "https://www.harvard.edu",
    "focus": "humanities; social sciences; engineering and computing; business; law; education; public policy; medicine and public health",
    "feeUrl": "https://gsas.harvard.edu/apply/cost-attendance-2026-2027",
    "coursesUrl": "https://www.harvard.edu/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Imperial College London",
    "location": "United Kingdom, England, Greater London",
    "type": "Public / Royal Charter",
    "rank": "QS World 2027 #2 (joint)",
    "entry": "",
    "web": "https://www.imperial.ac.uk",
    "focus": "engineering; computing and AI; natural sciences; life sciences; medicine and public health; business and finance",
    "feeUrl": "https://www.imperial.ac.uk/students/fees-and-funding/tuition-fees/postgraduate-tuition-fees/",
    "coursesUrl": "https://www.imperial.ac.uk/study/courses/postgraduate-taught/",
    "note": "",
    "source": "list"
   },
   {
    "name": "UCL",
    "location": "United Kingdom, England, Greater London",
    "type": "Public",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://www.ucl.ac.uk",
    "focus": "engineering; computing and data; arts and humanities; social sciences; law; education; architecture; population health",
    "feeUrl": "https://www.ucl.ac.uk/study/prospective-students/graduate/funding-your-masters/paying-your-degree",
    "coursesUrl": "https://www.ucl.ac.uk/prospective-students/graduate/taught-degrees",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Toronto",
    "location": "Canada, Ontario",
    "type": "Public",
    "rank": "QS World 2027 #32",
    "entry": "",
    "web": "https://www.utoronto.ca",
    "focus": "engineering; computing; humanities; social sciences; business; law; education; public health; architecture",
    "feeUrl": "https://jackmanlaw.utoronto.ca/graduate-programs/fees",
    "coursesUrl": "https://www.sgs.utoronto.ca/programs/",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "MBBS/MD abroad; or MPH / MSc after MBBS",
   "countries": "UK, USA (MD after a bachelor's), Australia; check NMC rules",
   "tests": "NEET UG (to practise in India); UCAT/MCAT where required; IELTS"
  },
  "abroadNote": ""
 },
 "IT": {
  "india": [
   {
    "name": "Indian Institute of Technology Madras",
    "location": "Tamil Nadu",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #1",
    "entry": "JEE Advanced",
    "web": "https://iitm.ac.in",
    "focus": "Engineering, technology, sciences, humanities and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Delhi",
    "location": "Delhi",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #4",
    "entry": "JEE Advanced",
    "web": "https://iitd.ac.in",
    "focus": "Engineering, technology, sciences, design and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "International Institute of Information Technology Hyderabad",
    "location": "Telangana",
    "type": "Not-for-profit deemed-to-be university",
    "rank": "NIRF Overall 2025 #89",
    "entry": "UGEE / JEE Main",
    "web": "https://www.iiit.ac.in",
    "focus": "Computer science, electronics and communication, computational sciences and research",
    "note": "",
    "source": "list"
   },
   {
    "name": "Birla Institute of Technology & Science -Pilani",
    "location": "Rajasthan",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #16",
    "entry": "BITSAT",
    "web": "https://bits-pilani.ac.in",
    "focus": "Engineering, sciences, pharmacy, management and research",
    "note": "",
    "source": "list"
   },
   {
    "name": "National Institute of Technology Tiruchirappalli",
    "location": "Tamil Nadu",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #30",
    "entry": "JEE Main",
    "web": "https://nitt.edu",
    "focus": "Engineering, architecture, sciences, management and computer applications",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Massachusetts Institute of Technology (MIT)",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #1",
    "entry": "",
    "web": "https://www.mit.edu",
    "focus": "engineering; computer science and AI; architecture and planning; physical and life sciences; economics; management",
    "feeUrl": "https://registrar.mit.edu/sites/default/files/2026-03/tuition_26-27.pdf",
    "coursesUrl": "https://oge.mit.edu/graduate-admissions/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Stanford University",
    "location": "United States, California",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #2 (joint)",
    "entry": "",
    "web": "https://www.stanford.edu",
    "focus": "engineering; computer science; natural sciences; humanities and social sciences; business; education; law; medicine",
    "feeUrl": "https://studentservices.stanford.edu/tuition-rates/2026-2027-graduate-and-professional-tuition-rates",
    "coursesUrl": "https://gradadmissions.stanford.edu/explore-programs",
    "note": "",
    "source": "list"
   },
   {
    "name": "National University of Singapore (NUS)",
    "location": "Singapore, Singapore, city-state",
    "type": "Autonomous publicly funded",
    "rank": "QS World 2027 #10",
    "entry": "",
    "web": "https://www.nus.edu.sg",
    "focus": "engineering; computing; sciences; business; law; arts and social sciences; design; public policy; health",
    "feeUrl": "https://nusgs.nus.edu.sg/fees/",
    "coursesUrl": "https://www.nus.edu.sg",
    "note": "",
    "source": "list"
   },
   {
    "name": "ETH Zurich - Swiss Federal Institute of Technology",
    "location": "Switzerland, Canton of Zurich",
    "type": "Public federal",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://ethz.ch",
    "focus": "engineering; computing; mathematics; natural sciences; architecture; earth and environmental sciences; management and technology",
    "feeUrl": "https://ethz.ch/students/en/studies/financial/studiengebuehren.html",
    "coursesUrl": "https://ethz.ch/en/studies/master/degree-programmes.html",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Toronto",
    "location": "Canada, Ontario",
    "type": "Public",
    "rank": "QS World 2027 #32",
    "entry": "",
    "web": "https://www.utoronto.ca",
    "focus": "engineering; computing; humanities; social sciences; business; law; education; public health; architecture",
    "feeUrl": "https://jackmanlaw.utoronto.ca/graduate-programs/fees",
    "coursesUrl": "https://www.sgs.utoronto.ca/programs/",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BS / BSc Computer Science; MS in CS / Software Engineering",
   "countries": "USA, Canada, Germany, Singapore, Ireland",
   "tests": "IELTS/TOEFL; SAT (some US UG); GRE (some MS)"
  },
  "abroadNote": ""
 },
 "AI": {
  "india": [
   {
    "name": "Indian Institute of Technology Madras",
    "location": "Tamil Nadu",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #1",
    "entry": "JEE Advanced",
    "web": "https://iitm.ac.in",
    "focus": "Engineering, technology, sciences, humanities and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Science",
    "location": "Karnataka",
    "type": "Public deemed-to-be university",
    "rank": "NIRF Overall 2025 #2",
    "entry": "JEE Advanced or IAT (BS); GATE for M.Tech",
    "web": "https://iisc.ac.in",
    "focus": "Sciences, engineering and interdisciplinary research",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Hyderabad",
    "location": "Telangana",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #12",
    "entry": "JEE Advanced",
    "web": "https://iith.ac.in",
    "focus": "Engineering, sciences, design and interdisciplinary research",
    "note": "",
    "source": "list"
   },
   {
    "name": "International Institute of Information Technology Hyderabad",
    "location": "Telangana",
    "type": "Not-for-profit deemed-to-be university",
    "rank": "NIRF Overall 2025 #89",
    "entry": "UGEE / JEE Main",
    "web": "https://www.iiit.ac.in",
    "focus": "Computer science, electronics and communication, computational sciences and research",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Bombay",
    "location": "Maharashtra",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #3",
    "entry": "JEE Advanced",
    "web": "https://iitb.ac.in",
    "focus": "Engineering, sciences, design, management and humanities",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Massachusetts Institute of Technology (MIT)",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #1",
    "entry": "",
    "web": "https://www.mit.edu",
    "focus": "engineering; computer science and AI; architecture and planning; physical and life sciences; economics; management",
    "feeUrl": "https://registrar.mit.edu/sites/default/files/2026-03/tuition_26-27.pdf",
    "coursesUrl": "https://oge.mit.edu/graduate-admissions/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Stanford University",
    "location": "United States, California",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #2 (joint)",
    "entry": "",
    "web": "https://www.stanford.edu",
    "focus": "engineering; computer science; natural sciences; humanities and social sciences; business; education; law; medicine",
    "feeUrl": "https://studentservices.stanford.edu/tuition-rates/2026-2027-graduate-and-professional-tuition-rates",
    "coursesUrl": "https://gradadmissions.stanford.edu/explore-programs",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of California, Berkeley (UCB)",
    "location": "United States, California",
    "type": "Public",
    "rank": "QS World 2027 #20 (joint)",
    "entry": "",
    "web": "https://www.berkeley.edu",
    "focus": "engineering and computing; sciences; humanities; social sciences; business; law; public health; environmental design",
    "feeUrl": "https://www.registrar.berkeley.edu/tuition-fees/fee-schedule/",
    "coursesUrl": "https://grad.berkeley.edu/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Toronto",
    "location": "Canada, Ontario",
    "type": "Public",
    "rank": "QS World 2027 #32",
    "entry": "",
    "web": "https://www.utoronto.ca",
    "focus": "engineering; computing; humanities; social sciences; business; law; education; public health; architecture",
    "feeUrl": "https://jackmanlaw.utoronto.ca/graduate-programs/fees",
    "coursesUrl": "https://www.sgs.utoronto.ca/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "KAIST - Korea Advanced Institute of Science & Technology",
    "location": "South Korea, Daejeon",
    "type": "Public science and technology institute",
    "rank": "QS World 2027 #65",
    "entry": "",
    "web": "https://www.kaist.ac.kr/en",
    "focus": "engineering; computing and AI; natural sciences; life sciences; business and technology management",
    "feeUrl": "https://mo.kaist.ac.kr/wp-content/uploads/2026/02/GT-TEP-Essentials-of-Application-Guide-International-Graduate-2026-Fall.pdf",
    "coursesUrl": "https://www.kaist.ac.kr/en",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BSc CS with AI; MS / MSc in AI or Machine Learning",
   "countries": "USA, UK, Canada, Germany, South Korea",
   "tests": "IELTS/TOEFL; GRE (some US MS)"
  },
  "abroadNote": ""
 },
 "Cybersecurity": {
  "india": [
   {
    "name": "Indian Institute of Technology Kanpur",
    "location": "Uttar Pradesh",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #5",
    "entry": "JEE Advanced",
    "web": "https://iitk.ac.in",
    "focus": "Engineering, sciences, economics, humanities and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "International Institute of Information Technology Hyderabad",
    "location": "Telangana",
    "type": "Not-for-profit deemed-to-be university",
    "rank": "NIRF Overall 2025 #89",
    "entry": "UGEE / JEE Main",
    "web": "https://www.iiit.ac.in",
    "focus": "Computer science, electronics and communication, computational sciences and research",
    "note": "",
    "source": "list"
   },
   {
    "name": "Amrita Vishwa Vidyapeetham",
    "location": "Tamil Nadu",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #17",
    "entry": "AEEE / JEE Main",
    "web": "https://amrita.edu",
    "focus": "Engineering, medicine, dentistry, pharmacy, nursing, sciences, management and humanities",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Madras",
    "location": "Tamil Nadu",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #1",
    "entry": "JEE Advanced",
    "web": "https://iitm.ac.in",
    "focus": "Engineering, technology, sciences, humanities and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Vellore Institute of Technology",
    "location": "Tamil Nadu",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #21",
    "entry": "VITEEE",
    "web": "https://vit.ac.in",
    "focus": "Engineering, technology, sciences, computing, business and design",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Imperial College London",
    "location": "United Kingdom, England, Greater London",
    "type": "Public / Royal Charter",
    "rank": "QS World 2027 #2 (joint)",
    "entry": "",
    "web": "https://www.imperial.ac.uk",
    "focus": "engineering; computing and AI; natural sciences; life sciences; medicine and public health; business and finance",
    "feeUrl": "https://www.imperial.ac.uk/students/fees-and-funding/tuition-fees/postgraduate-tuition-fees/",
    "coursesUrl": "https://www.imperial.ac.uk/study/courses/postgraduate-taught/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Nanyang Technological University, Singapore (NTU)",
    "location": "Singapore, Singapore, city-state",
    "type": "Autonomous publicly funded",
    "rank": "QS World 2027 #12",
    "entry": "",
    "web": "https://www.ntu.edu.sg",
    "focus": "engineering; computing; sciences; business; humanities; social sciences; education; communication; art and design",
    "feeUrl": "https://www.ntu.edu.sg/media/docs/default-source/graduate-admissions/coursework/fees/ay2026-2027coursework-fees.pdf?sfvrsn=a85bcafb_1",
    "coursesUrl": "https://www.ntu.edu.sg/admissions/graduate",
    "note": "",
    "source": "list"
   },
   {
    "name": "ETH Zurich - Swiss Federal Institute of Technology",
    "location": "Switzerland, Canton of Zurich",
    "type": "Public federal",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://ethz.ch",
    "focus": "engineering; computing; mathematics; natural sciences; architecture; earth and environmental sciences; management and technology",
    "feeUrl": "https://ethz.ch/students/en/studies/financial/studiengebuehren.html",
    "coursesUrl": "https://ethz.ch/en/studies/master/degree-programmes.html",
    "note": "",
    "source": "list"
   },
   {
    "name": "UCL",
    "location": "United Kingdom, England, Greater London",
    "type": "Public",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://www.ucl.ac.uk",
    "focus": "engineering; computing and data; arts and humanities; social sciences; law; education; architecture; population health",
    "feeUrl": "https://www.ucl.ac.uk/study/prospective-students/graduate/funding-your-masters/paying-your-degree",
    "coursesUrl": "https://www.ucl.ac.uk/prospective-students/graduate/taught-degrees",
    "note": "",
    "source": "list"
   },
   {
    "name": "Monash University",
    "location": "Australia, Victoria",
    "type": "Public",
    "rank": "QS World 2027 #31",
    "entry": "",
    "web": "https://www.monash.edu",
    "focus": "engineering; IT; sciences; business; arts; education; law; medicine; pharmacy; design and architecture",
    "feeUrl": "https://www.monash.edu/study/fees-scholarships/fees",
    "coursesUrl": "https://www.monash.edu/study/courses",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BSc Computer Science / Cyber Security; MSc Cyber Security",
   "countries": "UK, USA, Singapore, Australia, Netherlands",
   "tests": "IELTS/TOEFL; GRE (some US MS)"
  },
  "abroadNote": ""
 },
 "Data Science": {
  "india": [
   {
    "name": "Indian Institute of Technology Madras",
    "location": "Tamil Nadu",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #1",
    "entry": "JEE Advanced",
    "web": "https://iitm.ac.in",
    "focus": "Engineering, technology, sciences, humanities and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Science",
    "location": "Karnataka",
    "type": "Public deemed-to-be university",
    "rank": "NIRF Overall 2025 #2",
    "entry": "JEE Advanced or IAT (BS); GATE for M.Tech",
    "web": "https://iisc.ac.in",
    "focus": "Sciences, engineering and interdisciplinary research",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Delhi",
    "location": "Delhi",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #4",
    "entry": "JEE Advanced",
    "web": "https://iitd.ac.in",
    "focus": "Engineering, technology, sciences, design and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Hyderabad",
    "location": "Telangana",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #12",
    "entry": "JEE Advanced",
    "web": "https://iith.ac.in",
    "focus": "Engineering, sciences, design and interdisciplinary research",
    "note": "",
    "source": "list"
   },
   {
    "name": "International Institute of Information Technology Hyderabad",
    "location": "Telangana",
    "type": "Not-for-profit deemed-to-be university",
    "rank": "NIRF Overall 2025 #89",
    "entry": "UGEE / JEE Main",
    "web": "https://www.iiit.ac.in",
    "focus": "Computer science, electronics and communication, computational sciences and research",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "University of California, Berkeley (UCB)",
    "location": "United States, California",
    "type": "Public",
    "rank": "QS World 2027 #20 (joint)",
    "entry": "",
    "web": "https://www.berkeley.edu",
    "focus": "engineering and computing; sciences; humanities; social sciences; business; law; public health; environmental design",
    "feeUrl": "https://www.registrar.berkeley.edu/tuition-fees/fee-schedule/",
    "coursesUrl": "https://grad.berkeley.edu/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Harvard University",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #5",
    "entry": "",
    "web": "https://www.harvard.edu",
    "focus": "humanities; social sciences; engineering and computing; business; law; education; public policy; medicine and public health",
    "feeUrl": "https://gsas.harvard.edu/apply/cost-attendance-2026-2027",
    "coursesUrl": "https://www.harvard.edu/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "UCL",
    "location": "United Kingdom, England, Greater London",
    "type": "Public",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://www.ucl.ac.uk",
    "focus": "engineering; computing and data; arts and humanities; social sciences; law; education; architecture; population health",
    "feeUrl": "https://www.ucl.ac.uk/study/prospective-students/graduate/funding-your-masters/paying-your-degree",
    "coursesUrl": "https://www.ucl.ac.uk/prospective-students/graduate/taught-degrees",
    "note": "",
    "source": "list"
   },
   {
    "name": "National University of Singapore (NUS)",
    "location": "Singapore, Singapore, city-state",
    "type": "Autonomous publicly funded",
    "rank": "QS World 2027 #10",
    "entry": "",
    "web": "https://www.nus.edu.sg",
    "focus": "engineering; computing; sciences; business; law; arts and social sciences; design; public policy; health",
    "feeUrl": "https://nusgs.nus.edu.sg/fees/",
    "coursesUrl": "https://www.nus.edu.sg",
    "note": "",
    "source": "list"
   },
   {
    "name": "The University of Edinburgh",
    "location": "United Kingdom, Scotland",
    "type": "Public",
    "rank": "QS World 2027 #35",
    "entry": "",
    "web": "https://www.ed.ac.uk",
    "focus": "arts and humanities; social sciences; engineering and computing; sciences; medicine; business; law; education",
    "feeUrl": "https://registryservices.ed.ac.uk/tuition-fees/find/postgraduate-taught/2026-2027/taught-masters",
    "coursesUrl": "https://study.ed.ac.uk/programmes/postgraduate-taught",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BSc Data Science / Statistics; MS Data Science / Analytics",
   "countries": "USA, UK, Singapore, Ireland, Canada",
   "tests": "IELTS/TOEFL; GRE (some US MS)"
  },
  "abroadNote": ""
 },
 "Business": {
  "india": [
   {
    "name": "University of Delhi",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #15",
    "entry": "CUET UG",
    "web": "https://du.ac.in",
    "focus": "Arts, humanities, sciences, commerce, management, law and education",
    "note": "",
    "source": "list"
   },
   {
    "name": "Symbiosis International",
    "location": "Maharashtra",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #40",
    "entry": "SET / SNAP",
    "web": "https://siu.edu.in",
    "focus": "Management, law, computing, health sciences, humanities, design and engineering",
    "note": "",
    "source": "list"
   },
   {
    "name": "SVKM`s Narsee Monjee Institute of Management Studies",
    "location": "Maharashtra",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #95",
    "entry": "NPAT",
    "web": "https://nmims.edu",
    "focus": "Management, commerce, economics, engineering, pharmacy, law, sciences and design",
    "note": "",
    "source": "list"
   },
   {
    "name": "Christ University",
    "location": "Karnataka",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #96",
    "entry": "Christ University entrance",
    "web": "https://christuniversity.in",
    "focus": "Humanities, social sciences, sciences, commerce, management, law, engineering and education",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Bombay",
    "location": "Maharashtra",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #3",
    "entry": "CAT (MBA at SJMSOM)",
    "web": "https://iitb.ac.in",
    "focus": "Engineering, sciences, design, management and humanities",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Harvard University",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #5",
    "entry": "",
    "web": "https://www.harvard.edu",
    "focus": "humanities; social sciences; engineering and computing; business; law; education; public policy; medicine and public health",
    "feeUrl": "https://gsas.harvard.edu/apply/cost-attendance-2026-2027",
    "coursesUrl": "https://www.harvard.edu/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Stanford University",
    "location": "United States, California",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #2 (joint)",
    "entry": "",
    "web": "https://www.stanford.edu",
    "focus": "engineering; computer science; natural sciences; humanities and social sciences; business; education; law; medicine",
    "feeUrl": "https://studentservices.stanford.edu/tuition-rates/2026-2027-graduate-and-professional-tuition-rates",
    "coursesUrl": "https://gradadmissions.stanford.edu/explore-programs",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Pennsylvania",
    "location": "United States, Pennsylvania",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #15",
    "entry": "",
    "web": "https://www.upenn.edu",
    "focus": "business; engineering; arts and sciences; education; law; nursing; social policy; design; health sciences",
    "feeUrl": "https://srfs.upenn.edu/costs-budgeting/sas",
    "coursesUrl": "https://www.upenn.edu/academics/graduate",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Oxford",
    "location": "United Kingdom, England, Oxfordshire",
    "type": "Public / collegiate",
    "rank": "QS World 2027 #4",
    "entry": "",
    "web": "https://www.ox.ac.uk",
    "focus": "humanities; social sciences; mathematics and physical sciences; life sciences; medicine; law; business; education",
    "feeUrl": "https://www.ox.ac.uk/admissions/graduate/fees-and-funding",
    "coursesUrl": "https://www.ox.ac.uk/admissions/graduate/courses",
    "note": "",
    "source": "list"
   },
   {
    "name": "Bocconi University",
    "location": "Italy, Lombardy",
    "type": "Private nonprofit",
    "rank": "Specialist school (not ranked overall by QS)",
    "entry": "",
    "web": "https://www.unibocconi.it",
    "focus": "economics; finance; management; business analytics; accounting; international management; law; politics and public policy",
    "feeUrl": "https://www.unibocconi.it/en/applying-bocconi/master-science-and-ma-programs/fees?key=infoper",
    "coursesUrl": "https://www.unibocconi.it/en/programs",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BBA / BSc Management; MiM, MBA (after work experience)",
   "countries": "USA, UK, Italy, Spain, Singapore",
   "tests": "IELTS/TOEFL; SAT (some US UG); GMAT/GRE (MBA, some MiM)"
  },
  "abroadNote": ""
 },
 "Finance": {
  "india": [
   {
    "name": "University of Delhi",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #15",
    "entry": "CUET UG",
    "web": "https://du.ac.in",
    "focus": "Arts, humanities, sciences, commerce, management, law and education",
    "note": "",
    "source": "list"
   },
   {
    "name": "SVKM`s Narsee Monjee Institute of Management Studies",
    "location": "Maharashtra",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #95",
    "entry": "NPAT",
    "web": "https://nmims.edu",
    "focus": "Management, commerce, economics, engineering, pharmacy, law, sciences and design",
    "note": "",
    "source": "list"
   },
   {
    "name": "Christ University",
    "location": "Karnataka",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #96",
    "entry": "Christ University entrance",
    "web": "https://christuniversity.in",
    "focus": "Humanities, social sciences, sciences, commerce, management, law, engineering and education",
    "note": "",
    "source": "list"
   },
   {
    "name": "Symbiosis International",
    "location": "Maharashtra",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #40",
    "entry": "SET",
    "web": "https://siu.edu.in",
    "focus": "Management, law, computing, health sciences, humanities, design and engineering",
    "note": "",
    "source": "list"
   },
   {
    "name": "Banaras Hindu University",
    "location": "Uttar Pradesh",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #10",
    "entry": "CUET UG",
    "web": "https://bhu.ac.in",
    "focus": "Arts, sciences, commerce, law, agriculture, medicine and performing arts",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "University of Pennsylvania",
    "location": "United States, Pennsylvania",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #15",
    "entry": "",
    "web": "https://www.upenn.edu",
    "focus": "business; engineering; arts and sciences; education; law; nursing; social policy; design; health sciences",
    "feeUrl": "https://srfs.upenn.edu/costs-budgeting/sas",
    "coursesUrl": "https://www.upenn.edu/academics/graduate",
    "note": "",
    "source": "list"
   },
   {
    "name": "Imperial College London",
    "location": "United Kingdom, England, Greater London",
    "type": "Public / Royal Charter",
    "rank": "QS World 2027 #2 (joint)",
    "entry": "",
    "web": "https://www.imperial.ac.uk",
    "focus": "engineering; computing and AI; natural sciences; life sciences; medicine and public health; business and finance",
    "feeUrl": "https://www.imperial.ac.uk/students/fees-and-funding/tuition-fees/postgraduate-tuition-fees/",
    "coursesUrl": "https://www.imperial.ac.uk/study/courses/postgraduate-taught/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Bocconi University",
    "location": "Italy, Lombardy",
    "type": "Private nonprofit",
    "rank": "Specialist school (not ranked overall by QS)",
    "entry": "",
    "web": "https://www.unibocconi.it",
    "focus": "economics; finance; management; business analytics; accounting; international management; law; politics and public policy",
    "feeUrl": "https://www.unibocconi.it/en/applying-bocconi/master-science-and-ma-programs/fees?key=infoper",
    "coursesUrl": "https://www.unibocconi.it/en/programs",
    "note": "",
    "source": "list"
   },
   {
    "name": "National University of Singapore (NUS)",
    "location": "Singapore, Singapore, city-state",
    "type": "Autonomous publicly funded",
    "rank": "QS World 2027 #10",
    "entry": "",
    "web": "https://www.nus.edu.sg",
    "focus": "engineering; computing; sciences; business; law; arts and social sciences; design; public policy; health",
    "feeUrl": "https://nusgs.nus.edu.sg/fees/",
    "coursesUrl": "https://www.nus.edu.sg",
    "note": "",
    "source": "list"
   },
   {
    "name": "Bentley University",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "Specialist school (not ranked overall by QS)",
    "entry": "",
    "web": "https://www.bentley.edu",
    "focus": "MBA; accounting; finance; business analytics; marketing analytics; information technology; human factors; business research",
    "feeUrl": "https://www.bentley.edu/graduate/tuition-aid",
    "coursesUrl": "https://www.bentley.edu/graduate",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BSc Finance / Economics; MSc Finance, MFin",
   "countries": "UK, USA, Italy, Singapore, Hong Kong",
   "tests": "IELTS/TOEFL; GMAT/GRE (most MSc Finance)"
  },
  "abroadNote": ""
 },
 "Entrepreneurship": {
  "india": [
   {
    "name": "Indian Institute of Technology Bombay",
    "location": "Maharashtra",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #3",
    "entry": "JEE Advanced",
    "web": "https://iitb.ac.in",
    "focus": "Engineering, sciences, design, management and humanities",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Madras",
    "location": "Tamil Nadu",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #1",
    "entry": "JEE Advanced",
    "web": "https://iitm.ac.in",
    "focus": "Engineering, technology, sciences, humanities and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Delhi",
    "location": "Delhi",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #4",
    "entry": "JEE Advanced",
    "web": "https://iitd.ac.in",
    "focus": "Engineering, technology, sciences, design and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Birla Institute of Technology & Science -Pilani",
    "location": "Rajasthan",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #16",
    "entry": "BITSAT",
    "web": "https://bits-pilani.ac.in",
    "focus": "Engineering, sciences, pharmacy, management and research",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Kharagpur",
    "location": "West Bengal",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #6",
    "entry": "JEE Advanced",
    "web": "https://iitkgp.ac.in",
    "focus": "Engineering, sciences, architecture, management, law and medicine",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Babson College",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit college",
    "rank": "Specialist school (not ranked overall by QS)",
    "entry": "",
    "web": "https://www.babson.edu",
    "focus": "MBA; business analytics; finance; entrepreneurial leadership; management; entrepreneurship",
    "feeUrl": "https://www.babson.edu/graduate/admissions/tuition-and-financial-aid/tuition-and-deadlines/",
    "coursesUrl": "https://www.babson.edu/graduate/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Stanford University",
    "location": "United States, California",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #2 (joint)",
    "entry": "",
    "web": "https://www.stanford.edu",
    "focus": "engineering; computer science; natural sciences; humanities and social sciences; business; education; law; medicine",
    "feeUrl": "https://studentservices.stanford.edu/tuition-rates/2026-2027-graduate-and-professional-tuition-rates",
    "coursesUrl": "https://gradadmissions.stanford.edu/explore-programs",
    "note": "",
    "source": "list"
   },
   {
    "name": "Massachusetts Institute of Technology (MIT)",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #1",
    "entry": "",
    "web": "https://www.mit.edu",
    "focus": "engineering; computer science and AI; architecture and planning; physical and life sciences; economics; management",
    "feeUrl": "https://registrar.mit.edu/sites/default/files/2026-03/tuition_26-27.pdf",
    "coursesUrl": "https://oge.mit.edu/graduate-admissions/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "IE University",
    "location": "Spain, Community of Madrid and Castile and Leon",
    "type": "Private",
    "rank": "QS World 2027 #446",
    "entry": "",
    "web": "https://www.ie.edu/university/",
    "focus": "business; finance; management; analytics; technology; international relations; law; architecture; design",
    "feeUrl": "https://www.ie.edu/masters/",
    "coursesUrl": "https://www.ie.edu/masters/",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Pennsylvania",
    "location": "United States, Pennsylvania",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #15",
    "entry": "",
    "web": "https://www.upenn.edu",
    "focus": "business; engineering; arts and sciences; education; law; nursing; social policy; design; health sciences",
    "feeUrl": "https://srfs.upenn.edu/costs-budgeting/sas",
    "coursesUrl": "https://www.upenn.edu/academics/graduate",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BBA / BSc Entrepreneurship; MBA or MSc Innovation",
   "countries": "USA, Spain, UK, Singapore",
   "tests": "IELTS/TOEFL; GMAT/GRE (MBA)"
  },
  "abroadNote": ""
 },
 "Hotel Management": {
  "india": [
   {
    "name": "IHM Pusa, New Delhi",
    "location": "Delhi",
    "type": "Central govt. hotel management institute",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "NCHM JEE",
    "web": "https://nchm.gov.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "IHM Mumbai",
    "location": "Maharashtra",
    "type": "Central govt. hotel management institute",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "NCHM JEE",
    "web": "https://nchm.gov.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "IHM Bengaluru",
    "location": "Karnataka",
    "type": "Central govt. hotel management institute",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "NCHM JEE",
    "web": "https://nchm.gov.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "IHM Chennai",
    "location": "Tamil Nadu",
    "type": "Central govt. hotel management institute",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "NCHM JEE",
    "web": "https://nchm.gov.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Manipal Academy of Higher Education-Manipal",
    "location": "Karnataka",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #14",
    "entry": "MAHE application + personal interview (Welcomgroup Graduate School of Hotel Administration)",
    "web": "https://manipal.edu",
    "focus": "Medicine, dentistry, engineering, pharmacy, nursing, allied health and management",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Cornell University",
    "location": "United States, New York",
    "type": "Private nonprofit / land-grant",
    "rank": "QS World 2027 #16 (joint)",
    "entry": "",
    "web": "https://www.cornell.edu",
    "focus": "engineering and computing; arts and sciences; agriculture and life sciences; architecture; business; public policy; law",
    "feeUrl": "https://bursar.cornell.edu/students-parents/tuition-rates-and-fees",
    "coursesUrl": "https://gradschool.cornell.edu/academics/fields-of-study/",
    "note": "Nolan School of Hotel Administration",
    "source": "list"
   },
   {
    "name": "EHL Hospitality Business School",
    "location": "Switzerland",
    "type": "Private hospitality school",
    "rank": "Specialist institution (outside QS list used)",
    "entry": "",
    "web": "",
    "focus": "",
    "feeUrl": "",
    "coursesUrl": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Les Roches",
    "location": "Switzerland",
    "type": "Private hospitality school",
    "rank": "Specialist institution (outside QS list used)",
    "entry": "",
    "web": "",
    "focus": "",
    "feeUrl": "",
    "coursesUrl": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Glion Institute of Higher Education",
    "location": "Switzerland",
    "type": "Private hospitality school",
    "rank": "Specialist institution (outside QS list used)",
    "entry": "",
    "web": "",
    "focus": "",
    "feeUrl": "",
    "coursesUrl": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "UNLV Harrah College of Hospitality",
    "location": "United States, Nevada",
    "type": "Public university",
    "rank": "Specialist institution (outside QS list used)",
    "entry": "",
    "web": "",
    "focus": "",
    "feeUrl": "",
    "coursesUrl": "",
    "note": "",
    "source": "specialist"
   }
  ],
  "abroadRoute": {
   "courses": "BBA / BSc International Hospitality Management",
   "countries": "Switzerland, USA, UK, Australia",
   "tests": "IELTS/TOEFL"
  },
  "abroadNote": ""
 },
 "Civil Services": {
  "india": [
   {
    "name": "Jawaharlal Nehru University",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #9",
    "entry": "CUET UG / CUET PG",
    "web": "https://jnu.ac.in",
    "focus": "Languages, social sciences, international studies, sciences and engineering",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Delhi",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #15",
    "entry": "CUET UG",
    "web": "https://du.ac.in",
    "focus": "Arts, humanities, sciences, commerce, management, law and education",
    "note": "",
    "source": "list"
   },
   {
    "name": "Banaras Hindu University",
    "location": "Uttar Pradesh",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #10",
    "entry": "CUET UG",
    "web": "https://bhu.ac.in",
    "focus": "Arts, sciences, commerce, law, agriculture, medicine and performing arts",
    "note": "",
    "source": "list"
   },
   {
    "name": "Jamia Millia Islamia",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #13",
    "entry": "CUET UG / JMI entrance",
    "web": "https://jmi.ac.in",
    "focus": "Humanities, social sciences, education, engineering, law and architecture",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Hyderabad",
    "location": "Telangana",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #26",
    "entry": "CUET UG / CUET PG",
    "web": "https://uohyd.ac.in",
    "focus": "Sciences, humanities, social sciences, communication, management and computing",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Harvard University",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #5",
    "entry": "",
    "web": "https://www.harvard.edu",
    "focus": "humanities; social sciences; engineering and computing; business; law; education; public policy; medicine and public health",
    "feeUrl": "https://gsas.harvard.edu/apply/cost-attendance-2026-2027",
    "coursesUrl": "https://www.harvard.edu/programs/",
    "note": "Kennedy School of Government",
    "source": "list"
   },
   {
    "name": "University of Oxford",
    "location": "United Kingdom, England, Oxfordshire",
    "type": "Public / collegiate",
    "rank": "QS World 2027 #4",
    "entry": "",
    "web": "https://www.ox.ac.uk",
    "focus": "humanities; social sciences; mathematics and physical sciences; life sciences; medicine; law; business; education",
    "feeUrl": "https://www.ox.ac.uk/admissions/graduate/fees-and-funding",
    "coursesUrl": "https://www.ox.ac.uk/admissions/graduate/courses",
    "note": "Blavatnik School of Government",
    "source": "list"
   },
   {
    "name": "National University of Singapore (NUS)",
    "location": "Singapore, Singapore, city-state",
    "type": "Autonomous publicly funded",
    "rank": "QS World 2027 #10",
    "entry": "",
    "web": "https://www.nus.edu.sg",
    "focus": "engineering; computing; sciences; business; law; arts and social sciences; design; public policy; health",
    "feeUrl": "https://nusgs.nus.edu.sg/fees/",
    "coursesUrl": "https://www.nus.edu.sg",
    "note": "Lee Kuan Yew School of Public Policy",
    "source": "list"
   },
   {
    "name": "University of Cambridge",
    "location": "United Kingdom, England, Cambridgeshire",
    "type": "Public / collegiate",
    "rank": "QS World 2027 #6",
    "entry": "",
    "web": "https://www.cam.ac.uk",
    "focus": "arts and humanities; social sciences; engineering and computing; natural sciences; medicine; education; business; law",
    "feeUrl": "https://www.postgraduate.study.cam.ac.uk/finance/fees",
    "coursesUrl": "https://www.postgraduate.study.cam.ac.uk/courses",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Toronto",
    "location": "Canada, Ontario",
    "type": "Public",
    "rank": "QS World 2027 #32",
    "entry": "",
    "web": "https://www.utoronto.ca",
    "focus": "engineering; computing; humanities; social sciences; business; law; education; public health; architecture",
    "feeUrl": "https://jackmanlaw.utoronto.ca/graduate-programs/fees",
    "coursesUrl": "https://www.sgs.utoronto.ca/programs/",
    "note": "Munk School of Global Affairs & Public Policy",
    "source": "list"
   }
  ],
  "abroadNote": "Civil services are joined through UPSC in India. Study abroad is optional — mainly public policy or international relations.",
  "abroadRoute": {
   "courses": "MA / MPP Public Policy or International Relations (optional)",
   "countries": "UK, USA, Singapore",
   "tests": "IELTS/TOEFL; GRE (some MPP)"
  }
 },
 "Government Jobs": {
  "india": [
   {
    "name": "University of Delhi",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #15",
    "entry": "CUET UG",
    "web": "https://du.ac.in",
    "focus": "Arts, humanities, sciences, commerce, management, law and education",
    "note": "",
    "source": "list"
   },
   {
    "name": "Banaras Hindu University",
    "location": "Uttar Pradesh",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #10",
    "entry": "CUET UG",
    "web": "https://bhu.ac.in",
    "focus": "Arts, sciences, commerce, law, agriculture, medicine and performing arts",
    "note": "",
    "source": "list"
   },
   {
    "name": "Calcutta University",
    "location": "West Bengal",
    "type": "State public university",
    "rank": "NIRF Overall 2025 #47",
    "entry": "Merit / university admission",
    "web": "https://caluniv.ac.in",
    "focus": "Arts, sciences, commerce, law, technology and social sciences",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Hyderabad",
    "location": "Telangana",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #26",
    "entry": "CUET UG / CUET PG",
    "web": "https://uohyd.ac.in",
    "focus": "Sciences, humanities, social sciences, communication, management and computing",
    "note": "",
    "source": "list"
   },
   {
    "name": "Panjab University",
    "location": "Chandigarh",
    "type": "State public university",
    "rank": "NIRF Overall 2025 #57",
    "entry": "Merit / university entrance",
    "web": "https://puchd.ac.in",
    "focus": "Arts, sciences, commerce, law, management, engineering and health-related disciplines",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Harvard University",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #5",
    "entry": "",
    "web": "https://www.harvard.edu",
    "focus": "humanities; social sciences; engineering and computing; business; law; education; public policy; medicine and public health",
    "feeUrl": "https://gsas.harvard.edu/apply/cost-attendance-2026-2027",
    "coursesUrl": "https://www.harvard.edu/programs/",
    "note": "Kennedy School of Government",
    "source": "list"
   },
   {
    "name": "University of Oxford",
    "location": "United Kingdom, England, Oxfordshire",
    "type": "Public / collegiate",
    "rank": "QS World 2027 #4",
    "entry": "",
    "web": "https://www.ox.ac.uk",
    "focus": "humanities; social sciences; mathematics and physical sciences; life sciences; medicine; law; business; education",
    "feeUrl": "https://www.ox.ac.uk/admissions/graduate/fees-and-funding",
    "coursesUrl": "https://www.ox.ac.uk/admissions/graduate/courses",
    "note": "Blavatnik School of Government",
    "source": "list"
   },
   {
    "name": "National University of Singapore (NUS)",
    "location": "Singapore, Singapore, city-state",
    "type": "Autonomous publicly funded",
    "rank": "QS World 2027 #10",
    "entry": "",
    "web": "https://www.nus.edu.sg",
    "focus": "engineering; computing; sciences; business; law; arts and social sciences; design; public policy; health",
    "feeUrl": "https://nusgs.nus.edu.sg/fees/",
    "coursesUrl": "https://www.nus.edu.sg",
    "note": "Lee Kuan Yew School of Public Policy",
    "source": "list"
   },
   {
    "name": "University of Cambridge",
    "location": "United Kingdom, England, Cambridgeshire",
    "type": "Public / collegiate",
    "rank": "QS World 2027 #6",
    "entry": "",
    "web": "https://www.cam.ac.uk",
    "focus": "arts and humanities; social sciences; engineering and computing; natural sciences; medicine; education; business; law",
    "feeUrl": "https://www.postgraduate.study.cam.ac.uk/finance/fees",
    "coursesUrl": "https://www.postgraduate.study.cam.ac.uk/courses",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Toronto",
    "location": "Canada, Ontario",
    "type": "Public",
    "rank": "QS World 2027 #32",
    "entry": "",
    "web": "https://www.utoronto.ca",
    "focus": "engineering; computing; humanities; social sciences; business; law; education; public health; architecture",
    "feeUrl": "https://jackmanlaw.utoronto.ca/graduate-programs/fees",
    "coursesUrl": "https://www.sgs.utoronto.ca/programs/",
    "note": "Munk School of Global Affairs & Public Policy",
    "source": "list"
   }
  ],
  "abroadNote": "Indian government jobs need Indian exams (SSC, banking, PSC). A degree abroad is optional and must be recognised in India.",
  "abroadRoute": {
   "courses": "MA / MPP Public Policy (optional)",
   "countries": "UK, USA, Singapore",
   "tests": "IELTS/TOEFL; GRE (some MPP)"
  }
 },
 "Defence": {
  "india": [
   {
    "name": "National Defence Academy (NDA), Khadakwasla",
    "location": "Maharashtra",
    "type": "Tri-service academy (degree awarded by JNU)",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "UPSC NDA & NA + SSB",
    "web": "https://nda.nic.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Indian Military Academy (IMA), Dehradun",
    "location": "Uttarakhand",
    "type": "Army officer academy",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "UPSC CDS + SSB",
    "web": "",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Indian Naval Academy (INA), Ezhimala",
    "location": "Kerala",
    "type": "Navy officer academy",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "UPSC NDA / CDS / Navy B.Tech entry + SSB",
    "web": "",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Air Force Academy (AFA), Dundigal",
    "location": "Telangana",
    "type": "Air Force officer academy",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "AFCAT / CDS / NDA + AFSB",
    "web": "",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Officers Training Academy (OTA), Chennai",
    "location": "Tamil Nadu",
    "type": "Short Service Commission academy",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "UPSC CDS (OTA) + SSB",
    "web": "",
    "focus": "",
    "note": "",
    "source": "specialist"
   }
  ],
  "abroad": [],
  "abroadNote": "Joining the Indian armed forces is only through Indian academies (NDA, CDS, AFCAT). There is no study-abroad route for this career.",
  "abroadRoute": {
   "courses": "Not applicable — Indian academies only",
   "countries": "—",
   "tests": "—"
  }
 },
 "Teaching": {
  "india": [
   {
    "name": "University of Delhi",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #15",
    "entry": "CUET UG / B.Ed entrance",
    "web": "https://du.ac.in",
    "focus": "Arts, humanities, sciences, commerce, management, law and education",
    "note": "",
    "source": "list"
   },
   {
    "name": "Jamia Millia Islamia",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #13",
    "entry": "JMI entrance",
    "web": "https://jmi.ac.in",
    "focus": "Humanities, social sciences, education, engineering, law and architecture",
    "note": "",
    "source": "list"
   },
   {
    "name": "Banaras Hindu University",
    "location": "Uttar Pradesh",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #10",
    "entry": "CUET UG / B.Ed entrance",
    "web": "https://bhu.ac.in",
    "focus": "Arts, sciences, commerce, law, agriculture, medicine and performing arts",
    "note": "",
    "source": "list"
   },
   {
    "name": "Aligarh Muslim University",
    "location": "Uttar Pradesh",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #19",
    "entry": "AMU entrance",
    "web": "https://amu.ac.in",
    "focus": "Arts, sciences, commerce, engineering, medicine, law and education",
    "note": "",
    "source": "list"
   },
   {
    "name": "Christ University",
    "location": "Karnataka",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #96",
    "entry": "Christ University entrance",
    "web": "https://christuniversity.in",
    "focus": "Humanities, social sciences, sciences, commerce, management, law, engineering and education",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Harvard University",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #5",
    "entry": "",
    "web": "https://www.harvard.edu",
    "focus": "humanities; social sciences; engineering and computing; business; law; education; public policy; medicine and public health",
    "feeUrl": "https://gsas.harvard.edu/apply/cost-attendance-2026-2027",
    "coursesUrl": "https://www.harvard.edu/programs/",
    "note": "Graduate School of Education",
    "source": "list"
   },
   {
    "name": "UCL",
    "location": "United Kingdom, England, Greater London",
    "type": "Public",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://www.ucl.ac.uk",
    "focus": "engineering; computing and data; arts and humanities; social sciences; law; education; architecture; population health",
    "feeUrl": "https://www.ucl.ac.uk/study/prospective-students/graduate/funding-your-masters/paying-your-degree",
    "coursesUrl": "https://www.ucl.ac.uk/prospective-students/graduate/taught-degrees",
    "note": "IOE, Faculty of Education and Society",
    "source": "list"
   },
   {
    "name": "University of Cambridge",
    "location": "United Kingdom, England, Cambridgeshire",
    "type": "Public / collegiate",
    "rank": "QS World 2027 #6",
    "entry": "",
    "web": "https://www.cam.ac.uk",
    "focus": "arts and humanities; social sciences; engineering and computing; natural sciences; medicine; education; business; law",
    "feeUrl": "https://www.postgraduate.study.cam.ac.uk/finance/fees",
    "coursesUrl": "https://www.postgraduate.study.cam.ac.uk/courses",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Toronto",
    "location": "Canada, Ontario",
    "type": "Public",
    "rank": "QS World 2027 #32",
    "entry": "",
    "web": "https://www.utoronto.ca",
    "focus": "engineering; computing; humanities; social sciences; business; law; education; public health; architecture",
    "feeUrl": "https://jackmanlaw.utoronto.ca/graduate-programs/fees",
    "coursesUrl": "https://www.sgs.utoronto.ca/programs/",
    "note": "OISE",
    "source": "list"
   },
   {
    "name": "The University of Melbourne",
    "location": "Australia, Victoria",
    "type": "Public",
    "rank": "QS World 2027 #22 (joint)",
    "entry": "",
    "web": "https://www.unimelb.edu.au",
    "focus": "business and economics; engineering; computing; sciences; arts; law; education; architecture; health; fine arts",
    "feeUrl": "https://study.unimelb.edu.au/how-to-apply/fees",
    "coursesUrl": "https://study.unimelb.edu.au/find/",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BA / BEd; MA / MEd in Education",
   "countries": "UK, USA, Canada, Australia, Finland",
   "tests": "IELTS/TOEFL"
  },
  "abroadNote": ""
 },
 "Design": {
  "india": [
   {
    "name": "National Institute of Design (NID), Ahmedabad",
    "location": "Gujarat",
    "type": "Institute of National Importance (design)",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "NID DAT",
    "web": "https://www.nid.edu",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Indian Institute of Technology Bombay",
    "location": "Maharashtra",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #3",
    "entry": "UCEED (B.Des) / CEED (M.Des)",
    "web": "https://iitb.ac.in",
    "focus": "Engineering, sciences, design, management and humanities",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Delhi",
    "location": "Delhi",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #4",
    "entry": "UCEED (B.Des) / CEED (M.Des)",
    "web": "https://iitd.ac.in",
    "focus": "Engineering, technology, sciences, design and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Guwahati",
    "location": "Assam",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #11",
    "entry": "UCEED (B.Des) / CEED (M.Des)",
    "web": "https://iitg.ac.in",
    "focus": "Engineering, sciences, design and humanities",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Hyderabad",
    "location": "Telangana",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #12",
    "entry": "UCEED (B.Des) / CEED (M.Des)",
    "web": "https://iith.ac.in",
    "focus": "Engineering, sciences, design and interdisciplinary research",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Politecnico di Milano",
    "location": "Italy, Lombardy",
    "type": "Public",
    "rank": "QS World 2027 #87 (joint)",
    "entry": "",
    "web": "https://www.polimi.it",
    "focus": "engineering; computing; architecture; urban planning; industrial, communication and fashion design",
    "feeUrl": "https://www.polimi.it/en/prospective-students/how-much-does-it-cost/laurea-laurea-magistrale-and-single-cycle-programmes",
    "coursesUrl": "https://www.polimi.it",
    "note": "",
    "source": "list"
   },
   {
    "name": "Aalto University",
    "location": "Finland, Uusimaa",
    "type": "Foundation university",
    "rank": "QS World 2027 #126 (joint)",
    "entry": "",
    "web": "https://www.aalto.fi",
    "focus": "engineering; computing; business; economics; architecture; design; arts; information and service management",
    "feeUrl": "https://www.aalto.fi/sites/default/files/2026-03/Certificate-of-required-funds_2026.pdf",
    "coursesUrl": "https://www.aalto.fi",
    "note": "",
    "source": "list"
   },
   {
    "name": "Delft University of Technology",
    "location": "Netherlands, South Holland",
    "type": "Public",
    "rank": "QS World 2027 #48",
    "entry": "",
    "web": "https://www.tudelft.nl",
    "focus": "aerospace; civil and mechanical engineering; electrical engineering; computing; applied sciences; architecture; industrial design",
    "feeUrl": "https://www.tudelft.nl/en/student/my-study-me/rules-guidelines-and-participation/enrolment-and-tuition-fee",
    "coursesUrl": "https://www.tudelft.nl/en/education/programmes/masters",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Pennsylvania",
    "location": "United States, Pennsylvania",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #15",
    "entry": "",
    "web": "https://www.upenn.edu",
    "focus": "business; engineering; arts and sciences; education; law; nursing; social policy; design; health sciences",
    "feeUrl": "https://srfs.upenn.edu/costs-budgeting/sas",
    "coursesUrl": "https://www.upenn.edu/academics/graduate",
    "note": "Weitzman School of Design",
    "source": "list"
   },
   {
    "name": "Nanyang Technological University, Singapore (NTU)",
    "location": "Singapore, Singapore, city-state",
    "type": "Autonomous publicly funded",
    "rank": "QS World 2027 #12",
    "entry": "",
    "web": "https://www.ntu.edu.sg",
    "focus": "engineering; computing; sciences; business; humanities; social sciences; education; communication; art and design",
    "feeUrl": "https://www.ntu.edu.sg/media/docs/default-source/graduate-admissions/coursework/fees/ay2026-2027coursework-fees.pdf?sfvrsn=a85bcafb_1",
    "coursesUrl": "https://www.ntu.edu.sg/admissions/graduate",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BA / BDes in Design; MA / MDes",
   "countries": "Italy, Finland, Netherlands, UK, USA",
   "tests": "IELTS/TOEFL; portfolio"
  },
  "abroadNote": ""
 },
 "Law": {
  "india": [
   {
    "name": "National Law School of India University (NLSIU)",
    "location": "Karnataka",
    "type": "National Law University",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "CLAT",
    "web": "https://www.nls.ac.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "National Law University Delhi",
    "location": "Delhi",
    "type": "National Law University",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "AILET",
    "web": "https://nludelhi.ac.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "NALSAR University of Law, Hyderabad",
    "location": "Telangana",
    "type": "National Law University",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "CLAT",
    "web": "https://www.nalsar.ac.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Symbiosis International",
    "location": "Maharashtra",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #40",
    "entry": "SLAT",
    "web": "https://siu.edu.in",
    "focus": "Management, law, computing, health sciences, humanities, design and engineering",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Delhi",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #15",
    "entry": "CUET UG / DU LLB entrance",
    "web": "https://du.ac.in",
    "focus": "Arts, humanities, sciences, commerce, management, law and education",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Harvard University",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #5",
    "entry": "",
    "web": "https://www.harvard.edu",
    "focus": "humanities; social sciences; engineering and computing; business; law; education; public policy; medicine and public health",
    "feeUrl": "https://gsas.harvard.edu/apply/cost-attendance-2026-2027",
    "coursesUrl": "https://www.harvard.edu/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Oxford",
    "location": "United Kingdom, England, Oxfordshire",
    "type": "Public / collegiate",
    "rank": "QS World 2027 #4",
    "entry": "",
    "web": "https://www.ox.ac.uk",
    "focus": "humanities; social sciences; mathematics and physical sciences; life sciences; medicine; law; business; education",
    "feeUrl": "https://www.ox.ac.uk/admissions/graduate/fees-and-funding",
    "coursesUrl": "https://www.ox.ac.uk/admissions/graduate/courses",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Cambridge",
    "location": "United Kingdom, England, Cambridgeshire",
    "type": "Public / collegiate",
    "rank": "QS World 2027 #6",
    "entry": "",
    "web": "https://www.cam.ac.uk",
    "focus": "arts and humanities; social sciences; engineering and computing; natural sciences; medicine; education; business; law",
    "feeUrl": "https://www.postgraduate.study.cam.ac.uk/finance/fees",
    "coursesUrl": "https://www.postgraduate.study.cam.ac.uk/courses",
    "note": "",
    "source": "list"
   },
   {
    "name": "Stanford University",
    "location": "United States, California",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #2 (joint)",
    "entry": "",
    "web": "https://www.stanford.edu",
    "focus": "engineering; computer science; natural sciences; humanities and social sciences; business; education; law; medicine",
    "feeUrl": "https://studentservices.stanford.edu/tuition-rates/2026-2027-graduate-and-professional-tuition-rates",
    "coursesUrl": "https://gradadmissions.stanford.edu/explore-programs",
    "note": "",
    "source": "list"
   },
   {
    "name": "National University of Singapore (NUS)",
    "location": "Singapore, Singapore, city-state",
    "type": "Autonomous publicly funded",
    "rank": "QS World 2027 #10",
    "entry": "",
    "web": "https://www.nus.edu.sg",
    "focus": "engineering; computing; sciences; business; law; arts and social sciences; design; public policy; health",
    "feeUrl": "https://nusgs.nus.edu.sg/fees/",
    "coursesUrl": "https://www.nus.edu.sg",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "LLB (UK, 3 yrs) or JD (USA, after a bachelor's); LLM after Indian LLB",
   "countries": "UK, USA, Singapore, Australia",
   "tests": "IELTS/TOEFL; LNAT (some UK UG); LSAT (US JD)"
  },
  "abroadNote": ""
 },
 "Agriculture": {
  "india": [
   {
    "name": "Indian Agricultural Research Institute",
    "location": "Delhi",
    "type": "Public deemed-to-be university",
    "rank": "NIRF Overall 2025 #24",
    "entry": "ICAR AIEEA PG / PhD",
    "web": "https://iari.res.in",
    "focus": "Agricultural sciences, biotechnology, crop improvement and agricultural research",
    "note": "",
    "source": "list"
   },
   {
    "name": "Punjab Agricultural University",
    "location": "Punjab",
    "type": "State public university",
    "rank": "NIRF Overall 2025 #81",
    "entry": "PAU entrance test",
    "web": "https://pau.edu",
    "focus": "Agriculture, agricultural engineering, basic sciences, horticulture and community science",
    "note": "",
    "source": "list"
   },
   {
    "name": "Tamil Nadu Agricultural University",
    "location": "Tamil Nadu",
    "type": "State public university",
    "rank": "NIRF Overall 2025 #88",
    "entry": "TNAU merit (Class 12)",
    "web": "https://tnau.ac.in",
    "focus": "Agriculture, horticulture, agricultural engineering, forestry and related sciences",
    "note": "",
    "source": "list"
   },
   {
    "name": "Banaras Hindu University",
    "location": "Uttar Pradesh",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #10",
    "entry": "CUET UG",
    "web": "https://bhu.ac.in",
    "focus": "Arts, sciences, commerce, law, agriculture, medicine and performing arts",
    "note": "",
    "source": "list"
   },
   {
    "name": "Sher-e-Kashmir University of Agricultural Science and Technology of Kashmir",
    "location": "Jammu and Kashmir",
    "type": "State public university",
    "rank": "NIRF Overall 2025 #94",
    "entry": "University entrance (check skuastkashmir.ac.in)",
    "web": "https://skuastkashmir.ac.in",
    "focus": "Agriculture, horticulture, veterinary sciences, forestry, fisheries and agricultural engineering",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Cornell University",
    "location": "United States, New York",
    "type": "Private nonprofit / land-grant",
    "rank": "QS World 2027 #16 (joint)",
    "entry": "",
    "web": "https://www.cornell.edu",
    "focus": "engineering and computing; arts and sciences; agriculture and life sciences; architecture; business; public policy; law",
    "feeUrl": "https://bursar.cornell.edu/students-parents/tuition-rates-and-fees",
    "coursesUrl": "https://gradschool.cornell.edu/academics/fields-of-study/",
    "note": "",
    "source": "list"
   },
   {
    "name": "McGill University",
    "location": "Canada, Quebec",
    "type": "Public",
    "rank": "QS World 2027 #30",
    "entry": "",
    "web": "https://www.mcgill.ca",
    "focus": "engineering and computing; sciences; arts; management; education; law; medicine and health; agriculture",
    "feeUrl": "https://www.mcgill.ca/student-accounts/tuition-fees/tuition-and-fees-tables-and-rates/tuition-rates-information/graduate-studies-tuition-rates-fallwinter-2026-27",
    "coursesUrl": "https://www.mcgill.ca/gradapplicants/programs",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Alberta",
    "location": "Canada, Alberta",
    "type": "Public",
    "rank": "QS World 2027 #96",
    "entry": "",
    "web": "https://www.ualberta.ca",
    "focus": "engineering; computing; sciences; arts; business; education; law; public health; agriculture; nursing",
    "feeUrl": "https://www.ualberta.ca/en/business/programs/master-of-accounting/index.html",
    "coursesUrl": "https://www.ualberta.ca/en/graduate-programs/index.html",
    "note": "",
    "source": "list"
   },
   {
    "name": "Universiti Putra Malaysia (UPM)",
    "location": "Malaysia, Selangor",
    "type": "Public",
    "rank": "QS World 2027 #138",
    "entry": "",
    "web": "https://www.upm.edu.my",
    "focus": "agriculture; forestry; food science; engineering; computing; business; education; social sciences; sciences; veterinary medicine",
    "feeUrl": "https://biotech.upm.edu.my/postgraduate/prospective_students/tuition_fees_living_expenses_and_financial_assistance_local_and_international_students-94217?L=en",
    "coursesUrl": "https://www.upm.edu.my",
    "note": "",
    "source": "list"
   },
   {
    "name": "Kyoto University",
    "location": "Japan, Kyoto Prefecture",
    "type": "National public corporation",
    "rank": "QS World 2027 #64",
    "entry": "",
    "web": "https://www.kyoto-u.ac.jp/en",
    "focus": "humanities; social sciences; law; economics; engineering; informatics; sciences; agriculture; energy; health",
    "feeUrl": "https://www.econ.kyoto-u.ac.jp/cgi-bin/wp/wp-content/uploads/2025/09/d37ecf594d96b6d2b4dc4c586e87a3f9-2.pdf",
    "coursesUrl": "https://www.kyoto-u.ac.jp/en/education-campus/education-and-admissions",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BSc Agriculture / Food Science; MSc Agri-sciences",
   "countries": "USA, Canada, Netherlands, Australia, Japan",
   "tests": "IELTS/TOEFL; GRE (some US MS)"
  },
  "abroadNote": ""
 },
 "Aviation": {
  "india": [
   {
    "name": "Indira Gandhi Rashtriya Uran Akademi (IGRUA), Fursatganj",
    "location": "Uttar Pradesh",
    "type": "Govt. flying academy (pilot training)",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "IGRUA entrance + medical",
    "web": "https://igrua.gov.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Indian Institute of Technology Kanpur",
    "location": "Uttar Pradesh",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #5",
    "entry": "JEE Advanced (Aerospace Engg.)",
    "web": "https://iitk.ac.in",
    "focus": "Engineering, sciences, economics, humanities and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Bombay",
    "location": "Maharashtra",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #3",
    "entry": "JEE Advanced (Aerospace Engg.)",
    "web": "https://iitb.ac.in",
    "focus": "Engineering, sciences, design, management and humanities",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Madras",
    "location": "Tamil Nadu",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #1",
    "entry": "JEE Advanced (Aerospace Engg.)",
    "web": "https://iitm.ac.in",
    "focus": "Engineering, technology, sciences, humanities and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Science",
    "location": "Karnataka",
    "type": "Public deemed-to-be university",
    "rank": "NIRF Overall 2025 #2",
    "entry": "GATE (M.Tech Aerospace)",
    "web": "https://iisc.ac.in",
    "focus": "Sciences, engineering and interdisciplinary research",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Delft University of Technology",
    "location": "Netherlands, South Holland",
    "type": "Public",
    "rank": "QS World 2027 #48",
    "entry": "",
    "web": "https://www.tudelft.nl",
    "focus": "aerospace; civil and mechanical engineering; electrical engineering; computing; applied sciences; architecture; industrial design",
    "feeUrl": "https://www.tudelft.nl/en/student/my-study-me/rules-guidelines-and-participation/enrolment-and-tuition-fee",
    "coursesUrl": "https://www.tudelft.nl/en/education/programmes/masters",
    "note": "",
    "source": "list"
   },
   {
    "name": "Massachusetts Institute of Technology (MIT)",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #1",
    "entry": "",
    "web": "https://www.mit.edu",
    "focus": "engineering; computer science and AI; architecture and planning; physical and life sciences; economics; management",
    "feeUrl": "https://registrar.mit.edu/sites/default/files/2026-03/tuition_26-27.pdf",
    "coursesUrl": "https://oge.mit.edu/graduate-admissions/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Imperial College London",
    "location": "United Kingdom, England, Greater London",
    "type": "Public / Royal Charter",
    "rank": "QS World 2027 #2 (joint)",
    "entry": "",
    "web": "https://www.imperial.ac.uk",
    "focus": "engineering; computing and AI; natural sciences; life sciences; medicine and public health; business and finance",
    "feeUrl": "https://www.imperial.ac.uk/students/fees-and-funding/tuition-fees/postgraduate-tuition-fees/",
    "coursesUrl": "https://www.imperial.ac.uk/study/courses/postgraduate-taught/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Khalifa University of Science and Technology",
    "location": "United Arab Emirates, Abu Dhabi emirate",
    "type": "Public",
    "rank": "QS World 2027 #147",
    "entry": "",
    "web": "https://www.ku.ac.ae",
    "focus": "engineering; computing; AI; aerospace; energy; materials; biomedical engineering; petroleum and earth sciences",
    "feeUrl": "https://www.ku.ac.ae/faqs/what-are-the-new-masters-degree-tuition-packages",
    "coursesUrl": "https://www.ku.ac.ae",
    "note": "",
    "source": "list"
   },
   {
    "name": "Stanford University",
    "location": "United States, California",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #2 (joint)",
    "entry": "",
    "web": "https://www.stanford.edu",
    "focus": "engineering; computer science; natural sciences; humanities and social sciences; business; education; law; medicine",
    "feeUrl": "https://studentservices.stanford.edu/tuition-rates/2026-2027-graduate-and-professional-tuition-rates",
    "coursesUrl": "https://gradadmissions.stanford.edu/explore-programs",
    "note": "",
    "source": "list"
   }
  ],
  "abroadNote": "Pilot licences are country-specific — an Indian CPL needs DGCA approval. Universities below are for aerospace engineering.",
  "abroadRoute": {
   "courses": "BEng / MSc Aerospace Engineering; pilot training (country-licensed)",
   "countries": "Netherlands, USA, UK, UAE, Canada",
   "tests": "IELTS/TOEFL; GRE (some US MS); class-1 medical for pilots"
  }
 },
 "Animation": {
  "india": [
   {
    "name": "National Institute of Design (NID), Ahmedabad",
    "location": "Gujarat",
    "type": "Institute of National Importance (design)",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "NID DAT",
    "web": "https://www.nid.edu",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Indian Institute of Technology Bombay",
    "location": "Maharashtra",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #3",
    "entry": "UCEED / CEED (IDC animation)",
    "web": "https://iitb.ac.in",
    "focus": "Engineering, sciences, design, management and humanities",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Guwahati",
    "location": "Assam",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #11",
    "entry": "UCEED / CEED (IDC animation)",
    "web": "https://iitg.ac.in",
    "focus": "Engineering, sciences, design and humanities",
    "note": "",
    "source": "list"
   },
   {
    "name": "Symbiosis International",
    "location": "Maharashtra",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #40",
    "entry": "SEED (Symbiosis Institute of Design)",
    "web": "https://siu.edu.in",
    "focus": "Management, law, computing, health sciences, humanities, design and engineering",
    "note": "",
    "source": "list"
   },
   {
    "name": "Chandigarh University",
    "location": "Punjab",
    "type": "Private university",
    "rank": "NIRF Overall 2025 #32",
    "entry": "CUCET / portfolio",
    "web": "https://cuchd.in",
    "focus": "Engineering, business, computing, sciences, humanities, law, design and health sciences",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Nanyang Technological University, Singapore (NTU)",
    "location": "Singapore, Singapore, city-state",
    "type": "Autonomous publicly funded",
    "rank": "QS World 2027 #12",
    "entry": "",
    "web": "https://www.ntu.edu.sg",
    "focus": "engineering; computing; sciences; business; humanities; social sciences; education; communication; art and design",
    "feeUrl": "https://www.ntu.edu.sg/media/docs/default-source/graduate-admissions/coursework/fees/ay2026-2027coursework-fees.pdf?sfvrsn=a85bcafb_1",
    "coursesUrl": "https://www.ntu.edu.sg/admissions/graduate",
    "note": "School of Art, Design & Media",
    "source": "list"
   },
   {
    "name": "Aalto University",
    "location": "Finland, Uusimaa",
    "type": "Foundation university",
    "rank": "QS World 2027 #126 (joint)",
    "entry": "",
    "web": "https://www.aalto.fi",
    "focus": "engineering; computing; business; economics; architecture; design; arts; information and service management",
    "feeUrl": "https://www.aalto.fi/sites/default/files/2026-03/Certificate-of-required-funds_2026.pdf",
    "coursesUrl": "https://www.aalto.fi",
    "note": "",
    "source": "list"
   },
   {
    "name": "The University of Melbourne",
    "location": "Australia, Victoria",
    "type": "Public",
    "rank": "QS World 2027 #22 (joint)",
    "entry": "",
    "web": "https://www.unimelb.edu.au",
    "focus": "business and economics; engineering; computing; sciences; arts; law; education; architecture; health; fine arts",
    "feeUrl": "https://study.unimelb.edu.au/how-to-apply/fees",
    "coursesUrl": "https://study.unimelb.edu.au/find/",
    "note": "",
    "source": "list"
   },
   {
    "name": "The University of Auckland",
    "location": "New Zealand, Auckland",
    "type": "Public",
    "rank": "QS World 2027 #67",
    "entry": "",
    "web": "https://www.auckland.ac.nz",
    "focus": "engineering; computing; sciences; business; arts; education; law; architecture; creative arts; health",
    "feeUrl": "https://www.auckland.ac.nz/en/study/fees-and-money-matters/tuition-fees/international-student-fees/postgraduate-international-fees.html",
    "coursesUrl": "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option.html",
    "note": "",
    "source": "list"
   },
   {
    "name": "Politecnico di Milano",
    "location": "Italy, Lombardy",
    "type": "Public",
    "rank": "QS World 2027 #87 (joint)",
    "entry": "",
    "web": "https://www.polimi.it",
    "focus": "engineering; computing; architecture; urban planning; industrial, communication and fashion design",
    "feeUrl": "https://www.polimi.it/en/prospective-students/how-much-does-it-cost/laurea-laurea-magistrale-and-single-cycle-programmes",
    "coursesUrl": "https://www.polimi.it",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BA Animation / Digital Media; MA Animation",
   "countries": "Singapore, Finland, Australia, Canada, UK",
   "tests": "IELTS/TOEFL; portfolio"
  },
  "abroadNote": ""
 },
 "Fashion": {
  "india": [
   {
    "name": "NIFT New Delhi",
    "location": "Delhi",
    "type": "National Institute of Fashion Technology",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "NIFT entrance",
    "web": "https://www.nift.ac.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "NIFT Mumbai",
    "location": "Maharashtra",
    "type": "National Institute of Fashion Technology",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "NIFT entrance",
    "web": "https://www.nift.ac.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "NIFT Bengaluru",
    "location": "Karnataka",
    "type": "National Institute of Fashion Technology",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "NIFT entrance",
    "web": "https://www.nift.ac.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "National Institute of Design (NID), Ahmedabad",
    "location": "Gujarat",
    "type": "Institute of National Importance (design)",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "NID DAT",
    "web": "https://www.nid.edu",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Symbiosis International",
    "location": "Maharashtra",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #40",
    "entry": "SEED (Symbiosis Institute of Design)",
    "web": "https://siu.edu.in",
    "focus": "Management, law, computing, health sciences, humanities, design and engineering",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Politecnico di Milano",
    "location": "Italy, Lombardy",
    "type": "Public",
    "rank": "QS World 2027 #87 (joint)",
    "entry": "",
    "web": "https://www.polimi.it",
    "focus": "engineering; computing; architecture; urban planning; industrial, communication and fashion design",
    "feeUrl": "https://www.polimi.it/en/prospective-students/how-much-does-it-cost/laurea-laurea-magistrale-and-single-cycle-programmes",
    "coursesUrl": "https://www.polimi.it",
    "note": "Fashion design programmes",
    "source": "list"
   },
   {
    "name": "Central Saint Martins (UAL)",
    "location": "United Kingdom, London",
    "type": "Public arts university college",
    "rank": "Specialist institution (outside QS list used)",
    "entry": "",
    "web": "",
    "focus": "",
    "feeUrl": "",
    "coursesUrl": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "London College of Fashion (UAL)",
    "location": "United Kingdom, London",
    "type": "Public arts university college",
    "rank": "Specialist institution (outside QS list used)",
    "entry": "",
    "web": "",
    "focus": "",
    "feeUrl": "",
    "coursesUrl": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Parsons School of Design",
    "location": "United States, New York",
    "type": "Private design school",
    "rank": "Specialist institution (outside QS list used)",
    "entry": "",
    "web": "",
    "focus": "",
    "feeUrl": "",
    "coursesUrl": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Fashion Institute of Technology (FIT)",
    "location": "United States, New York",
    "type": "Public (SUNY) college",
    "rank": "Specialist institution (outside QS list used)",
    "entry": "",
    "web": "",
    "focus": "",
    "feeUrl": "",
    "coursesUrl": "",
    "note": "",
    "source": "specialist"
   }
  ],
  "abroadRoute": {
   "courses": "BA Fashion Design / Management; MA Fashion",
   "countries": "UK, USA, Italy, France",
   "tests": "IELTS/TOEFL; portfolio"
  },
  "abroadNote": ""
 },
 "Architecture": {
  "india": [
   {
    "name": "Indian Institute of Technology Roorkee",
    "location": "Uttarakhand",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #7",
    "entry": "JEE Advanced + AAT",
    "web": "https://iitr.ac.in",
    "focus": "Engineering, sciences, architecture and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Kharagpur",
    "location": "West Bengal",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #6",
    "entry": "JEE Advanced + AAT",
    "web": "https://iitkgp.ac.in",
    "focus": "Engineering, sciences, architecture, management, law and medicine",
    "note": "",
    "source": "list"
   },
   {
    "name": "National Institute of Technology Calicut",
    "location": "Kerala",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #45",
    "entry": "JEE Main Paper 2",
    "web": "https://nitc.ac.in",
    "focus": "Engineering, architecture, sciences and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "National Institute of Technology Tiruchirappalli",
    "location": "Tamil Nadu",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #30",
    "entry": "JEE Main Paper 2",
    "web": "https://nitt.edu",
    "focus": "Engineering, architecture, sciences, management and computer applications",
    "note": "",
    "source": "list"
   },
   {
    "name": "Jamia Millia Islamia",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #13",
    "entry": "NATA + Class 12 marks (50:50)",
    "web": "https://jmi.ac.in",
    "focus": "Humanities, social sciences, education, engineering, law and architecture",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Massachusetts Institute of Technology (MIT)",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #1",
    "entry": "",
    "web": "https://www.mit.edu",
    "focus": "engineering; computer science and AI; architecture and planning; physical and life sciences; economics; management",
    "feeUrl": "https://registrar.mit.edu/sites/default/files/2026-03/tuition_26-27.pdf",
    "coursesUrl": "https://oge.mit.edu/graduate-admissions/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Delft University of Technology",
    "location": "Netherlands, South Holland",
    "type": "Public",
    "rank": "QS World 2027 #48",
    "entry": "",
    "web": "https://www.tudelft.nl",
    "focus": "aerospace; civil and mechanical engineering; electrical engineering; computing; applied sciences; architecture; industrial design",
    "feeUrl": "https://www.tudelft.nl/en/student/my-study-me/rules-guidelines-and-participation/enrolment-and-tuition-fee",
    "coursesUrl": "https://www.tudelft.nl/en/education/programmes/masters",
    "note": "",
    "source": "list"
   },
   {
    "name": "ETH Zurich - Swiss Federal Institute of Technology",
    "location": "Switzerland, Canton of Zurich",
    "type": "Public federal",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://ethz.ch",
    "focus": "engineering; computing; mathematics; natural sciences; architecture; earth and environmental sciences; management and technology",
    "feeUrl": "https://ethz.ch/students/en/studies/financial/studiengebuehren.html",
    "coursesUrl": "https://ethz.ch/en/studies/master/degree-programmes.html",
    "note": "",
    "source": "list"
   },
   {
    "name": "UCL",
    "location": "United Kingdom, England, Greater London",
    "type": "Public",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://www.ucl.ac.uk",
    "focus": "engineering; computing and data; arts and humanities; social sciences; law; education; architecture; population health",
    "feeUrl": "https://www.ucl.ac.uk/study/prospective-students/graduate/funding-your-masters/paying-your-degree",
    "coursesUrl": "https://www.ucl.ac.uk/prospective-students/graduate/taught-degrees",
    "note": "The Bartlett",
    "source": "list"
   },
   {
    "name": "Politecnico di Milano",
    "location": "Italy, Lombardy",
    "type": "Public",
    "rank": "QS World 2027 #87 (joint)",
    "entry": "",
    "web": "https://www.polimi.it",
    "focus": "engineering; computing; architecture; urban planning; industrial, communication and fashion design",
    "feeUrl": "https://www.polimi.it/en/prospective-students/how-much-does-it-cost/laurea-laurea-magistrale-and-single-cycle-programmes",
    "coursesUrl": "https://www.polimi.it",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BArch / BSc Architecture; MArch",
   "countries": "USA, Netherlands, Switzerland, UK, Italy",
   "tests": "IELTS/TOEFL; portfolio"
  },
  "abroadNote": ""
 },
 "Media": {
  "india": [
   {
    "name": "Jamia Millia Islamia",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #13",
    "entry": "JMI entrance (AJK MCRC)",
    "web": "https://jmi.ac.in",
    "focus": "Humanities, social sciences, education, engineering, law and architecture",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Mass Communication (IIMC), New Delhi",
    "location": "Delhi",
    "type": "Govt. media institute",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "CUET-PG (PG diploma / MA)",
    "web": "https://iimc.gov.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Symbiosis International",
    "location": "Maharashtra",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #40",
    "entry": "SET (SIMC / SCMC)",
    "web": "https://siu.edu.in",
    "focus": "Management, law, computing, health sciences, humanities, design and engineering",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Hyderabad",
    "location": "Telangana",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #26",
    "entry": "CUET PG",
    "web": "https://uohyd.ac.in",
    "focus": "Sciences, humanities, social sciences, communication, management and computing",
    "note": "",
    "source": "list"
   },
   {
    "name": "Manipal Academy of Higher Education-Manipal",
    "location": "Karnataka",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #14",
    "entry": "MAHE application (Manipal Institute of Communication)",
    "web": "https://manipal.edu",
    "focus": "Medicine, dentistry, engineering, pharmacy, nursing, allied health and management",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Nanyang Technological University, Singapore (NTU)",
    "location": "Singapore, Singapore, city-state",
    "type": "Autonomous publicly funded",
    "rank": "QS World 2027 #12",
    "entry": "",
    "web": "https://www.ntu.edu.sg",
    "focus": "engineering; computing; sciences; business; humanities; social sciences; education; communication; art and design",
    "feeUrl": "https://www.ntu.edu.sg/media/docs/default-source/graduate-admissions/coursework/fees/ay2026-2027coursework-fees.pdf?sfvrsn=a85bcafb_1",
    "coursesUrl": "https://www.ntu.edu.sg/admissions/graduate",
    "note": "Wee Kim Wee School of Communication",
    "source": "list"
   },
   {
    "name": "University of Amsterdam",
    "location": "Netherlands, North Holland",
    "type": "Public",
    "rank": "QS World 2027 #60",
    "entry": "",
    "web": "https://www.uva.nl",
    "focus": "humanities; social sciences; economics and business; law; psychology; natural sciences; computing; health sciences",
    "feeUrl": "https://www.uva.nl/en/education/fees-and-funding/tuition-fees/tuition-fees.html",
    "coursesUrl": "https://www.uva.nl/en/education/master-s/master-s-programmes/masters-programmes.html",
    "note": "",
    "source": "list"
   },
   {
    "name": "The University of Melbourne",
    "location": "Australia, Victoria",
    "type": "Public",
    "rank": "QS World 2027 #22 (joint)",
    "entry": "",
    "web": "https://www.unimelb.edu.au",
    "focus": "business and economics; engineering; computing; sciences; arts; law; education; architecture; health; fine arts",
    "feeUrl": "https://study.unimelb.edu.au/how-to-apply/fees",
    "coursesUrl": "https://study.unimelb.edu.au/find/",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Toronto",
    "location": "Canada, Ontario",
    "type": "Public",
    "rank": "QS World 2027 #32",
    "entry": "",
    "web": "https://www.utoronto.ca",
    "focus": "engineering; computing; humanities; social sciences; business; law; education; public health; architecture",
    "feeUrl": "https://jackmanlaw.utoronto.ca/graduate-programs/fees",
    "coursesUrl": "https://www.sgs.utoronto.ca/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "The University of Sydney",
    "location": "Australia, New South Wales",
    "type": "Public",
    "rank": "QS World 2027 #28",
    "entry": "",
    "web": "https://www.sydney.edu.au",
    "focus": "engineering and computing; sciences; arts and social sciences; business; education; law; architecture; health",
    "feeUrl": "https://www.sydney.edu.au/study/fees-and-loans/international-student-tuition-fees.html",
    "coursesUrl": "https://www.sydney.edu.au/courses/",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BA Media & Communication / Journalism; MA Communication",
   "countries": "Singapore, Netherlands, Australia, Canada, UK",
   "tests": "IELTS/TOEFL; portfolio (some)"
  },
  "abroadNote": ""
 },
 "Research": {
  "india": [
   {
    "name": "Indian Institute of Science",
    "location": "Karnataka",
    "type": "Public deemed-to-be university",
    "rank": "NIRF Overall 2025 #2",
    "entry": "JEE Advanced or IAT (BS); GATE/JEST for PhD",
    "web": "https://iisc.ac.in",
    "focus": "Sciences, engineering and interdisciplinary research",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Science Education & Research Pune",
    "location": "Maharashtra",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #55",
    "entry": "IISER Aptitude Test (IAT)",
    "web": "https://iiserpune.ac.in",
    "focus": "Natural sciences and interdisciplinary scientific research",
    "note": "",
    "source": "list"
   },
   {
    "name": "Homi Bhabha National Institute",
    "location": "Maharashtra",
    "type": "Public deemed-to-be university",
    "rank": "NIRF Overall 2025 #20",
    "entry": "Institute-specific / JEST / GATE",
    "web": "https://hbni.ac.in",
    "focus": "Nuclear science, engineering, physical sciences, life sciences and mathematical sciences",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Science Education & Research Kolkata",
    "location": "West Bengal",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #67",
    "entry": "IISER Aptitude Test (IAT)",
    "web": "https://iiserkol.ac.in",
    "focus": "Natural sciences and interdisciplinary scientific research",
    "note": "",
    "source": "list"
   },
   {
    "name": "Jawaharlal Nehru University",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #9",
    "entry": "CUET PG / PhD entrance",
    "web": "https://jnu.ac.in",
    "focus": "Languages, social sciences, international studies, sciences and engineering",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Massachusetts Institute of Technology (MIT)",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #1",
    "entry": "",
    "web": "https://www.mit.edu",
    "focus": "engineering; computer science and AI; architecture and planning; physical and life sciences; economics; management",
    "feeUrl": "https://registrar.mit.edu/sites/default/files/2026-03/tuition_26-27.pdf",
    "coursesUrl": "https://oge.mit.edu/graduate-admissions/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "California Institute of Technology (Caltech)",
    "location": "United States, California",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #7",
    "entry": "",
    "web": "https://www.caltech.edu",
    "focus": "physics; chemistry; mathematics; computing; engineering; biology; geological and planetary sciences",
    "feeUrl": "https://gradoffice.caltech.edu/financialsupport/budget",
    "coursesUrl": "https://gradoffice.caltech.edu/academics/degrees",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Cambridge",
    "location": "United Kingdom, England, Cambridgeshire",
    "type": "Public / collegiate",
    "rank": "QS World 2027 #6",
    "entry": "",
    "web": "https://www.cam.ac.uk",
    "focus": "arts and humanities; social sciences; engineering and computing; natural sciences; medicine; education; business; law",
    "feeUrl": "https://www.postgraduate.study.cam.ac.uk/finance/fees",
    "coursesUrl": "https://www.postgraduate.study.cam.ac.uk/courses",
    "note": "",
    "source": "list"
   },
   {
    "name": "ETH Zurich - Swiss Federal Institute of Technology",
    "location": "Switzerland, Canton of Zurich",
    "type": "Public federal",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://ethz.ch",
    "focus": "engineering; computing; mathematics; natural sciences; architecture; earth and environmental sciences; management and technology",
    "feeUrl": "https://ethz.ch/students/en/studies/financial/studiengebuehren.html",
    "coursesUrl": "https://ethz.ch/en/studies/master/degree-programmes.html",
    "note": "",
    "source": "list"
   },
   {
    "name": "Harvard University",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #5",
    "entry": "",
    "web": "https://www.harvard.edu",
    "focus": "humanities; social sciences; engineering and computing; business; law; education; public policy; medicine and public health",
    "feeUrl": "https://gsas.harvard.edu/apply/cost-attendance-2026-2027",
    "coursesUrl": "https://www.harvard.edu/programs/",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BS / BSc in your science; integrated or funded PhD",
   "countries": "USA, UK, Germany, Switzerland",
   "tests": "IELTS/TOEFL; GRE (many US PhDs)"
  },
  "abroadNote": ""
 },
 "Psychology": {
  "india": [
   {
    "name": "National Institute of Mental Health & Neuro Sciences, Bangalore",
    "location": "Karnataka",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #60",
    "entry": "NIMHANS entrance (MA / PhD Clinical Psychology)",
    "web": "https://nimhans.ac.in",
    "focus": "Mental health, neuroscience, psychiatry, clinical psychology, nursing and allied disciplines",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Delhi",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #15",
    "entry": "CUET UG",
    "web": "https://du.ac.in",
    "focus": "Arts, humanities, sciences, commerce, management, law and education",
    "note": "",
    "source": "list"
   },
   {
    "name": "Christ University",
    "location": "Karnataka",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #96",
    "entry": "Christ University entrance",
    "web": "https://christuniversity.in",
    "focus": "Humanities, social sciences, sciences, commerce, management, law, engineering and education",
    "note": "",
    "source": "list"
   },
   {
    "name": "Jamia Millia Islamia",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #13",
    "entry": "CUET UG",
    "web": "https://jmi.ac.in",
    "focus": "Humanities, social sciences, education, engineering, law and architecture",
    "note": "",
    "source": "list"
   },
   {
    "name": "Banaras Hindu University",
    "location": "Uttar Pradesh",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #10",
    "entry": "CUET UG",
    "web": "https://bhu.ac.in",
    "focus": "Arts, sciences, commerce, law, agriculture, medicine and performing arts",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Stanford University",
    "location": "United States, California",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #2 (joint)",
    "entry": "",
    "web": "https://www.stanford.edu",
    "focus": "engineering; computer science; natural sciences; humanities and social sciences; business; education; law; medicine",
    "feeUrl": "https://studentservices.stanford.edu/tuition-rates/2026-2027-graduate-and-professional-tuition-rates",
    "coursesUrl": "https://gradadmissions.stanford.edu/explore-programs",
    "note": "",
    "source": "list"
   },
   {
    "name": "Harvard University",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #5",
    "entry": "",
    "web": "https://www.harvard.edu",
    "focus": "humanities; social sciences; engineering and computing; business; law; education; public policy; medicine and public health",
    "feeUrl": "https://gsas.harvard.edu/apply/cost-attendance-2026-2027",
    "coursesUrl": "https://www.harvard.edu/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "UCL",
    "location": "United Kingdom, England, Greater London",
    "type": "Public",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://www.ucl.ac.uk",
    "focus": "engineering; computing and data; arts and humanities; social sciences; law; education; architecture; population health",
    "feeUrl": "https://www.ucl.ac.uk/study/prospective-students/graduate/funding-your-masters/paying-your-degree",
    "coursesUrl": "https://www.ucl.ac.uk/prospective-students/graduate/taught-degrees",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Amsterdam",
    "location": "Netherlands, North Holland",
    "type": "Public",
    "rank": "QS World 2027 #60",
    "entry": "",
    "web": "https://www.uva.nl",
    "focus": "humanities; social sciences; economics and business; law; psychology; natural sciences; computing; health sciences",
    "feeUrl": "https://www.uva.nl/en/education/fees-and-funding/tuition-fees/tuition-fees.html",
    "coursesUrl": "https://www.uva.nl/en/education/master-s/master-s-programmes/masters-programmes.html",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Toronto",
    "location": "Canada, Ontario",
    "type": "Public",
    "rank": "QS World 2027 #32",
    "entry": "",
    "web": "https://www.utoronto.ca",
    "focus": "engineering; computing; humanities; social sciences; business; law; education; public health; architecture",
    "feeUrl": "https://jackmanlaw.utoronto.ca/graduate-programs/fees",
    "coursesUrl": "https://www.sgs.utoronto.ca/programs/",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BSc Psychology; MSc / PhD Psychology",
   "countries": "USA, UK, Netherlands, Canada, Australia",
   "tests": "IELTS/TOEFL; GRE (some US PG)"
  },
  "abroadNote": ""
 },
 "Pharmacy": {
  "india": [
   {
    "name": "Jamia Hamdard",
    "location": "Delhi",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #74",
    "entry": "Jamia Hamdard entrance / merit",
    "web": "https://jamiahamdard.edu",
    "focus": "Pharmacy, medicine, nursing, allied health, sciences, computing and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Institute of Chemical Technology",
    "location": "Maharashtra",
    "type": "Public deemed-to-be university",
    "rank": "NIRF Overall 2025 #64",
    "entry": "MHT CET / GPAT",
    "web": "https://ictmumbai.edu.in",
    "focus": "Chemical engineering, chemical technology, pharmacy, food technology and applied sciences",
    "note": "",
    "source": "list"
   },
   {
    "name": "Manipal Academy of Higher Education-Manipal",
    "location": "Karnataka",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #14",
    "entry": "MET",
    "web": "https://manipal.edu",
    "focus": "Medicine, dentistry, engineering, pharmacy, nursing, allied health and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Birla Institute of Technology & Science -Pilani",
    "location": "Rajasthan",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #16",
    "entry": "BITSAT",
    "web": "https://bits-pilani.ac.in",
    "focus": "Engineering, sciences, pharmacy, management and research",
    "note": "",
    "source": "list"
   },
   {
    "name": "JSS Academy of Higher Education and Research",
    "location": "Karnataka",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #38",
    "entry": "University admission (check jssuni.edu.in)",
    "web": "https://jssuni.edu.in",
    "focus": "Medicine, dentistry, pharmacy, life sciences and health sciences",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Monash University",
    "location": "Australia, Victoria",
    "type": "Public",
    "rank": "QS World 2027 #31",
    "entry": "",
    "web": "https://www.monash.edu",
    "focus": "engineering; IT; sciences; business; arts; education; law; medicine; pharmacy; design and architecture",
    "feeUrl": "https://www.monash.edu/study/fees-scholarships/fees",
    "coursesUrl": "https://www.monash.edu/study/courses",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Copenhagen",
    "location": "Denmark, Capital Region",
    "type": "Public",
    "rank": "QS World 2027 #90 (joint)",
    "entry": "",
    "web": "https://www.ku.dk",
    "focus": "humanities; social sciences; law; natural sciences; theology; health sciences; pharmaceutical sciences",
    "feeUrl": "https://www.ku.dk/studies/admission/application-deposit-fee-and-tuition-fees",
    "coursesUrl": "https://studies.ku.dk/masters/",
    "note": "",
    "source": "list"
   },
   {
    "name": "UCL",
    "location": "United Kingdom, England, Greater London",
    "type": "Public",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://www.ucl.ac.uk",
    "focus": "engineering; computing and data; arts and humanities; social sciences; law; education; architecture; population health",
    "feeUrl": "https://www.ucl.ac.uk/study/prospective-students/graduate/funding-your-masters/paying-your-degree",
    "coursesUrl": "https://www.ucl.ac.uk/prospective-students/graduate/taught-degrees",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Toronto",
    "location": "Canada, Ontario",
    "type": "Public",
    "rank": "QS World 2027 #32",
    "entry": "",
    "web": "https://www.utoronto.ca",
    "focus": "engineering; computing; humanities; social sciences; business; law; education; public health; architecture",
    "feeUrl": "https://jackmanlaw.utoronto.ca/graduate-programs/fees",
    "coursesUrl": "https://www.sgs.utoronto.ca/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "The University of Manchester",
    "location": "United Kingdom, England, Greater Manchester",
    "type": "Public",
    "rank": "QS World 2027 #40 (joint)",
    "entry": "",
    "web": "https://www.manchester.ac.uk",
    "focus": "engineering and computing; sciences; humanities; social sciences; business; education; law; health sciences",
    "feeUrl": "https://www.manchester.ac.uk/study/masters/courses/list/12805/msc-international-business-and-management/",
    "coursesUrl": "https://www.manchester.ac.uk/study/masters/courses/list/",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BPharm / BSc Pharmaceutical Sciences; MS / MSc Pharmacy",
   "countries": "Australia, Denmark, UK, Canada, USA",
   "tests": "IELTS/TOEFL; GRE (some US MS)"
  },
  "abroadNote": ""
 },
 "Biotechnology": {
  "india": [
   {
    "name": "Indian Institute of Science",
    "location": "Karnataka",
    "type": "Public deemed-to-be university",
    "rank": "NIRF Overall 2025 #2",
    "entry": "JEE Advanced or IAT (BS); GATE/JAM for PG",
    "web": "https://iisc.ac.in",
    "focus": "Sciences, engineering and interdisciplinary research",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Madras",
    "location": "Tamil Nadu",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #1",
    "entry": "JEE Advanced",
    "web": "https://iitm.ac.in",
    "focus": "Engineering, technology, sciences, humanities and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Jawaharlal Nehru University",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #9",
    "entry": "CUET PG / GAT-B",
    "web": "https://jnu.ac.in",
    "focus": "Languages, social sciences, international studies, sciences and engineering",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Delhi",
    "location": "Delhi",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #4",
    "entry": "JEE Advanced",
    "web": "https://iitd.ac.in",
    "focus": "Engineering, technology, sciences, design and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Science Education & Research Pune",
    "location": "Maharashtra",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #55",
    "entry": "IISER Aptitude Test (IAT)",
    "web": "https://iiserpune.ac.in",
    "focus": "Natural sciences and interdisciplinary scientific research",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Massachusetts Institute of Technology (MIT)",
    "location": "United States, Massachusetts",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #1",
    "entry": "",
    "web": "https://www.mit.edu",
    "focus": "engineering; computer science and AI; architecture and planning; physical and life sciences; economics; management",
    "feeUrl": "https://registrar.mit.edu/sites/default/files/2026-03/tuition_26-27.pdf",
    "coursesUrl": "https://oge.mit.edu/graduate-admissions/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Cambridge",
    "location": "United Kingdom, England, Cambridgeshire",
    "type": "Public / collegiate",
    "rank": "QS World 2027 #6",
    "entry": "",
    "web": "https://www.cam.ac.uk",
    "focus": "arts and humanities; social sciences; engineering and computing; natural sciences; medicine; education; business; law",
    "feeUrl": "https://www.postgraduate.study.cam.ac.uk/finance/fees",
    "coursesUrl": "https://www.postgraduate.study.cam.ac.uk/courses",
    "note": "",
    "source": "list"
   },
   {
    "name": "Technical University of Denmark",
    "location": "Denmark, Capital Region",
    "type": "Public",
    "rank": "QS World 2027 #105",
    "entry": "",
    "web": "https://www.dtu.dk",
    "focus": "engineering; computing; biotechnology; energy; environmental engineering; mathematical modelling; transport; management",
    "feeUrl": "https://www.dtu.dk/english/education/graduate/fees-and-funding/how-to-pay-tuition-fees/tuition-fees-for-industry-msc",
    "coursesUrl": "https://www.dtu.dk/english/education/graduate",
    "note": "",
    "source": "list"
   },
   {
    "name": "ETH Zurich - Swiss Federal Institute of Technology",
    "location": "Switzerland, Canton of Zurich",
    "type": "Public federal",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://ethz.ch",
    "focus": "engineering; computing; mathematics; natural sciences; architecture; earth and environmental sciences; management and technology",
    "feeUrl": "https://ethz.ch/students/en/studies/financial/studiengebuehren.html",
    "coursesUrl": "https://ethz.ch/en/studies/master/degree-programmes.html",
    "note": "",
    "source": "list"
   },
   {
    "name": "Ruprecht-Karls-Universität Heidelberg",
    "location": "Germany, Baden-Wuerttemberg",
    "type": "Public",
    "rank": "QS World 2027 #86",
    "entry": "",
    "web": "https://www.uni-heidelberg.de",
    "focus": "humanities; social sciences; law; economics; natural sciences; computing; medicine; biosciences",
    "feeUrl": "https://www.uni-heidelberg.de/en/study/international-studies/study-in-heidelberg/financing-your-studies",
    "coursesUrl": "https://www.uni-heidelberg.de/en/study/all-subjects",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BSc Biotechnology / Life Sciences; MS / MSc Biotech",
   "countries": "USA, UK, Denmark, Germany, Switzerland",
   "tests": "IELTS/TOEFL; GRE (some US MS)"
  },
  "abroadNote": ""
 },
 "Environment": {
  "india": [
   {
    "name": "Indian Institute of Technology Bombay",
    "location": "Maharashtra",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #3",
    "entry": "JEE Advanced",
    "web": "https://iitb.ac.in",
    "focus": "Engineering, sciences, design, management and humanities",
    "note": "",
    "source": "list"
   },
   {
    "name": "Jawaharlal Nehru University",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #9",
    "entry": "CUET PG (School of Environmental Sciences)",
    "web": "https://jnu.ac.in",
    "focus": "Languages, social sciences, international studies, sciences and engineering",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Delhi",
    "location": "Delhi",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #4",
    "entry": "JEE Advanced",
    "web": "https://iitd.ac.in",
    "focus": "Engineering, technology, sciences, design and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Indian Institute of Technology Kanpur",
    "location": "Uttar Pradesh",
    "type": "Public autonomous institute",
    "rank": "NIRF Overall 2025 #5",
    "entry": "JEE Advanced",
    "web": "https://iitk.ac.in",
    "focus": "Engineering, sciences, economics, humanities and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Delhi",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #15",
    "entry": "CUET UG / PG",
    "web": "https://du.ac.in",
    "focus": "Arts, humanities, sciences, commerce, management, law and education",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "ETH Zurich - Swiss Federal Institute of Technology",
    "location": "Switzerland, Canton of Zurich",
    "type": "Public federal",
    "rank": "QS World 2027 #8 (joint)",
    "entry": "",
    "web": "https://ethz.ch",
    "focus": "engineering; computing; mathematics; natural sciences; architecture; earth and environmental sciences; management and technology",
    "feeUrl": "https://ethz.ch/students/en/studies/financial/studiengebuehren.html",
    "coursesUrl": "https://ethz.ch/en/studies/master/degree-programmes.html",
    "note": "",
    "source": "list"
   },
   {
    "name": "EPFL",
    "location": "Switzerland, Canton of Vaud",
    "type": "Public federal",
    "rank": "QS World 2027 #22 (joint)",
    "entry": "",
    "web": "https://www.epfl.ch",
    "focus": "engineering; computer science; communication systems; architecture; life sciences; environmental sciences; basic sciences",
    "feeUrl": "https://www.epfl.ch/education/studies/en/rules-and-procedures/study-taxes/tuition-fee-other-fees/",
    "coursesUrl": "https://www.epfl.ch/education/master/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of California, Berkeley (UCB)",
    "location": "United States, California",
    "type": "Public",
    "rank": "QS World 2027 #20 (joint)",
    "entry": "",
    "web": "https://www.berkeley.edu",
    "focus": "engineering and computing; sciences; humanities; social sciences; business; law; public health; environmental design",
    "feeUrl": "https://www.registrar.berkeley.edu/tuition-fees/fee-schedule/",
    "coursesUrl": "https://grad.berkeley.edu/programs/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Yale University",
    "location": "United States, Connecticut",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #16 (joint)",
    "entry": "",
    "web": "https://www.yale.edu",
    "focus": "arts and sciences; engineering; management; law; public health; environment; nursing; architecture; fine arts",
    "feeUrl": "https://catalog.yale.edu/gsas/financing/tuition-fees/",
    "coursesUrl": "https://gsas.yale.edu/programs-of-study",
    "note": "",
    "source": "list"
   },
   {
    "name": "Technical University of Denmark",
    "location": "Denmark, Capital Region",
    "type": "Public",
    "rank": "QS World 2027 #105",
    "entry": "",
    "web": "https://www.dtu.dk",
    "focus": "engineering; computing; biotechnology; energy; environmental engineering; mathematical modelling; transport; management",
    "feeUrl": "https://www.dtu.dk/english/education/graduate/fees-and-funding/how-to-pay-tuition-fees/tuition-fees-for-industry-msc",
    "coursesUrl": "https://www.dtu.dk/english/education/graduate",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BSc Environmental Science; MSc Environmental Engineering / Sustainability",
   "countries": "Switzerland, USA, Netherlands, Denmark, Sweden",
   "tests": "IELTS/TOEFL; GRE (some US MS)"
  },
  "abroadNote": ""
 },
 "Sports": {
  "india": [
   {
    "name": "Lakshmibai National Institute of Physical Education (LNIPE), Gwalior",
    "location": "Madhya Pradesh",
    "type": "Deemed university (physical education)",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "LNIPE entrance + fitness test",
    "web": "https://lnipe.edu.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Netaji Subhas National Institute of Sports (NSNIS), Patiala",
    "location": "Punjab",
    "type": "SAI national sports institute (coaching)",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "NSNIS entrance + skill test",
    "web": "",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Tamil Nadu Physical Education and Sports University",
    "location": "Tamil Nadu",
    "type": "State sports university",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "University admission + fitness test",
    "web": "",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Manipal Academy of Higher Education-Manipal",
    "location": "Karnataka",
    "type": "Private deemed-to-be university",
    "rank": "NIRF Overall 2025 #14",
    "entry": "MET (sports science / physiotherapy)",
    "web": "https://manipal.edu",
    "focus": "Medicine, dentistry, engineering, pharmacy, nursing, allied health and management",
    "note": "",
    "source": "list"
   },
   {
    "name": "Lovely Professional University",
    "location": "Punjab",
    "type": "Private university",
    "rank": "NIRF Overall 2025 #49",
    "entry": "LPUNEST + sports trials",
    "web": "https://lpu.in",
    "focus": "Engineering, management, sciences, humanities, design, law, agriculture and professional studies",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Loughborough University",
    "location": "United Kingdom",
    "type": "Public university (sport science)",
    "rank": "Specialist institution (outside QS list used)",
    "entry": "",
    "web": "",
    "focus": "",
    "feeUrl": "",
    "coursesUrl": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Technical University of Munich",
    "location": "Germany, Bavaria",
    "type": "Public",
    "rank": "QS World 2027 #25",
    "entry": "",
    "web": "https://www.tum.de",
    "focus": "engineering; computing and data; natural sciences; life sciences; management; architecture; health and sport sciences",
    "feeUrl": "https://www.tum.de/en/studies/fees",
    "coursesUrl": "https://www.tum.de/en/studies/degree-programs",
    "note": "",
    "source": "list"
   },
   {
    "name": "Université Paris-Saclay",
    "location": "France, Ile-de-France",
    "type": "Public",
    "rank": "QS World 2027 #76",
    "entry": "",
    "web": "https://www.universite-paris-saclay.fr",
    "focus": "engineering; computing; mathematics; sciences; economics; law; life sciences; health; sport sciences",
    "feeUrl": "https://www.universite-paris-saclay.fr/admission/droits-dinscription-de-luniversite-paris-saclay",
    "coursesUrl": "https://www.universite-paris-saclay.fr/en/education/master",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of British Columbia",
    "location": "Canada, British Columbia",
    "type": "Public",
    "rank": "QS World 2027 #45 (joint)",
    "entry": "",
    "web": "https://www.ubc.ca",
    "focus": "engineering; computing; sciences; arts and social sciences; business; education; law; forestry; health sciences",
    "feeUrl": "https://bog3.sites.olt.ubc.ca/files/2025/11/1.4_2025.12_Tuition-and-Non-Instructional-Fees-for-2026-2027.pdf",
    "coursesUrl": "https://www.grad.ubc.ca/prospective-students/graduate-degree-programs",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Toronto",
    "location": "Canada, Ontario",
    "type": "Public",
    "rank": "QS World 2027 #32",
    "entry": "",
    "web": "https://www.utoronto.ca",
    "focus": "engineering; computing; humanities; social sciences; business; law; education; public health; architecture",
    "feeUrl": "https://jackmanlaw.utoronto.ca/graduate-programs/fees",
    "coursesUrl": "https://www.sgs.utoronto.ca/programs/",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BSc Sport & Exercise Science; MSc Sports Science / Management",
   "countries": "UK, Germany, Australia, Canada",
   "tests": "IELTS/TOEFL"
  },
  "abroadNote": ""
 },
 "Fine Arts": {
  "india": [
   {
    "name": "Banaras Hindu University",
    "location": "Uttar Pradesh",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #10",
    "entry": "CUET UG / BHU UET (Faculty of Visual Arts)",
    "web": "https://bhu.ac.in",
    "focus": "Arts, sciences, commerce, law, agriculture, medicine and performing arts",
    "note": "",
    "source": "list"
   },
   {
    "name": "Jamia Millia Islamia",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #13",
    "entry": "JMI entrance (Faculty of Fine Arts)",
    "web": "https://jmi.ac.in",
    "focus": "Humanities, social sciences, education, engineering, law and architecture",
    "note": "",
    "source": "list"
   },
   {
    "name": "Kala Bhavana, Visva-Bharati, Santiniketan",
    "location": "West Bengal",
    "type": "Central university (fine arts)",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "Visva-Bharati entrance",
    "web": "https://www.visvabharati.ac.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Faculty of Fine Arts, M.S. University of Baroda",
    "location": "Gujarat",
    "type": "State university (fine arts)",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "MSU aptitude test",
    "web": "https://www.msubaroda.ac.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "University of Delhi",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #15",
    "entry": "CUET UG + practical test (College of Art, affiliated to DU)",
    "web": "https://du.ac.in",
    "focus": "Arts, humanities, sciences, commerce, management, law and education",
    "note": "",
    "source": "list"
   }
  ],
  "abroad": [
   {
    "name": "Yale University",
    "location": "United States, Connecticut",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #16 (joint)",
    "entry": "",
    "web": "https://www.yale.edu",
    "focus": "arts and sciences; engineering; management; law; public health; environment; nursing; architecture; fine arts",
    "feeUrl": "https://catalog.yale.edu/gsas/financing/tuition-fees/",
    "coursesUrl": "https://gsas.yale.edu/programs-of-study",
    "note": "Yale School of Art",
    "source": "list"
   },
   {
    "name": "The University of Melbourne",
    "location": "Australia, Victoria",
    "type": "Public",
    "rank": "QS World 2027 #22 (joint)",
    "entry": "",
    "web": "https://www.unimelb.edu.au",
    "focus": "business and economics; engineering; computing; sciences; arts; law; education; architecture; health; fine arts",
    "feeUrl": "https://study.unimelb.edu.au/how-to-apply/fees",
    "coursesUrl": "https://study.unimelb.edu.au/find/",
    "note": "",
    "source": "list"
   },
   {
    "name": "Aalto University",
    "location": "Finland, Uusimaa",
    "type": "Foundation university",
    "rank": "QS World 2027 #126 (joint)",
    "entry": "",
    "web": "https://www.aalto.fi",
    "focus": "engineering; computing; business; economics; architecture; design; arts; information and service management",
    "feeUrl": "https://www.aalto.fi/sites/default/files/2026-03/Certificate-of-required-funds_2026.pdf",
    "coursesUrl": "https://www.aalto.fi",
    "note": "",
    "source": "list"
   },
   {
    "name": "Lund University",
    "location": "Sweden, Skane",
    "type": "Public",
    "rank": "QS World 2027 #71",
    "entry": "",
    "web": "https://www.lunduniversity.lu.se",
    "focus": "humanities; theology; law; economics and management; social sciences; engineering; sciences; medicine; fine arts",
    "feeUrl": "https://www.lunduniversity.lu.se/sites/www.lunduniversity.lu.se/files/2025-08/Lund-university-international-student-prospectus-26-27.pdf",
    "coursesUrl": "https://www.lunduniversity.lu.se/study",
    "note": "",
    "source": "list"
   },
   {
    "name": "The University of Auckland",
    "location": "New Zealand, Auckland",
    "type": "Public",
    "rank": "QS World 2027 #67",
    "entry": "",
    "web": "https://www.auckland.ac.nz",
    "focus": "engineering; computing; sciences; business; arts; education; law; architecture; creative arts; health",
    "feeUrl": "https://www.auckland.ac.nz/en/study/fees-and-money-matters/tuition-fees/international-student-fees/postgraduate-international-fees.html",
    "coursesUrl": "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option.html",
    "note": "",
    "source": "list"
   }
  ],
  "abroadRoute": {
   "courses": "BFA / BA Fine Arts; MFA",
   "countries": "USA, UK, Finland, Australia",
   "tests": "IELTS/TOEFL; portfolio"
  },
  "abroadNote": ""
 },
 "Music": {
  "india": [
   {
    "name": "Banaras Hindu University",
    "location": "Uttar Pradesh",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #10",
    "entry": "CUET UG / BHU UET (Faculty of Performing Arts)",
    "web": "https://bhu.ac.in",
    "focus": "Arts, sciences, commerce, law, agriculture, medicine and performing arts",
    "note": "",
    "source": "list"
   },
   {
    "name": "University of Delhi",
    "location": "Delhi",
    "type": "Central university",
    "rank": "NIRF Overall 2025 #15",
    "entry": "CUET UG / audition (Faculty of Music)",
    "web": "https://du.ac.in",
    "focus": "Arts, humanities, sciences, commerce, management, law and education",
    "note": "",
    "source": "list"
   },
   {
    "name": "Sangit Bhavana, Visva-Bharati, Santiniketan",
    "location": "West Bengal",
    "type": "Central university (music)",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "Visva-Bharati entrance + audition",
    "web": "https://www.visvabharati.ac.in",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Indira Kala Sangit Vishwavidyalaya, Khairagarh",
    "location": "Chhattisgarh",
    "type": "State music & arts university",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "University admission + audition",
    "web": "",
    "focus": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "KM Music Conservatory, Chennai",
    "location": "Tamil Nadu",
    "type": "Private music conservatory",
    "rank": "Specialist institute (outside NIRF Overall list)",
    "entry": "Audition",
    "web": "",
    "focus": "",
    "note": "",
    "source": "specialist"
   }
  ],
  "abroad": [
   {
    "name": "Yale University",
    "location": "United States, Connecticut",
    "type": "Private nonprofit",
    "rank": "QS World 2027 #16 (joint)",
    "entry": "",
    "web": "https://www.yale.edu",
    "focus": "arts and sciences; engineering; management; law; public health; environment; nursing; architecture; fine arts",
    "feeUrl": "https://catalog.yale.edu/gsas/financing/tuition-fees/",
    "coursesUrl": "https://gsas.yale.edu/programs-of-study",
    "note": "Yale School of Music",
    "source": "list"
   },
   {
    "name": "The Juilliard School",
    "location": "United States, New York",
    "type": "Private performing arts conservatory",
    "rank": "Specialist institution (outside QS list used)",
    "entry": "",
    "web": "",
    "focus": "",
    "feeUrl": "",
    "coursesUrl": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Berklee College of Music",
    "location": "United States, Boston",
    "type": "Private music college",
    "rank": "Specialist institution (outside QS list used)",
    "entry": "",
    "web": "",
    "focus": "",
    "feeUrl": "",
    "coursesUrl": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Royal Academy of Music",
    "location": "United Kingdom, London",
    "type": "Conservatoire",
    "rank": "Specialist institution (outside QS list used)",
    "entry": "",
    "web": "",
    "focus": "",
    "feeUrl": "",
    "coursesUrl": "",
    "note": "",
    "source": "specialist"
   },
   {
    "name": "Royal College of Music",
    "location": "United Kingdom, London",
    "type": "Conservatoire",
    "rank": "Specialist institution (outside QS list used)",
    "entry": "",
    "web": "",
    "focus": "",
    "feeUrl": "",
    "coursesUrl": "",
    "note": "",
    "source": "specialist"
   }
  ],
  "abroadRoute": {
   "courses": "BMus; MMus / Master of Music",
   "countries": "USA, UK, Germany, Austria",
   "tests": "IELTS/TOEFL; audition"
  },
  "abroadNote": ""
 }
};
export default CAREER_COLLEGES;
