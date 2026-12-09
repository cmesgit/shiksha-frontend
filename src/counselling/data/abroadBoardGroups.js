// Subject-area groups per university, copied verbatim from the design board's
// own vendored dataset (abroad-data.json `groups`), keyed by institution name.
// The board's directory counts, filters, search and card tags all read THIS
// list; areasOf()/chipAreasOf() in abroadFacets.js derive an approximation from
// the free-text subjects and disagree with it on 34 of the 100 cards.
export const BOARD_GROUPS = {
"Massachusetts Institute of Technology (MIT)": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Sciences & Mathematics",
"Architecture & Design"
],
"Stanford University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"Imperial College London": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Medicine & Health",
"Sciences & Mathematics"
],
"University of Oxford": [
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"Harvard University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"University of Cambridge": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"California Institute of Technology (Caltech)": [
"Engineering & Technology",
"Computing, AI & Data",
"Sciences & Mathematics"
],
"UCL": [
"Engineering & Technology",
"Computing, AI & Data",
"Law",
"Medicine & Health",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"ETH Zurich - Swiss Federal Institute of Technology": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Sciences & Mathematics",
"Architecture & Design"
],
"National University of Singapore (NUS)": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design"
],
"The University of Hong Kong": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"Nanyang Technological University, Singapore (NTU)": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"Peking University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"Tsinghua University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design"
],
"University of Pennsylvania": [
"Engineering & Technology",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"Cornell University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Agriculture & Forestry"
],
"Yale University": [
"Engineering & Technology",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Arts & Humanities",
"Architecture & Design"
],
"The Chinese University of Hong Kong (CUHK)": [
"Engineering & Technology",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"The University of New South Wales (UNSW Sydney)": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design"
],
"University of California, Berkeley (UCB)": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design"
],
"The University of Melbourne": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"EPFL": [
"Engineering & Technology",
"Computing, AI & Data",
"Sciences & Mathematics",
"Architecture & Design"
],
"Technical University of Munich": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Medicine & Health",
"Sciences & Mathematics",
"Architecture & Design"
],
"Fudan University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities"
],
"The University of Sydney": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"McGill University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Arts & Humanities",
"Education",
"Agriculture & Forestry"
],
"Monash University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"University of Toronto": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"Université PSL": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design"
],
"The University of Edinburgh": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"Seoul National University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education",
"Agriculture & Forestry"
],
"The University of Tokyo": [
"Engineering & Technology",
"Computing, AI & Data",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Agriculture & Forestry"
],
"The University of Manchester": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"University of British Columbia": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education",
"Agriculture & Forestry"
],
"Delft University of Technology": [
"Engineering & Technology",
"Computing, AI & Data",
"Sciences & Mathematics",
"Architecture & Design"
],
"National Taiwan University (NTU)": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Agriculture & Forestry"
],
"Universiti Malaya (UM)": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"KU Leuven": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities"
],
"University of Amsterdam": [
"Computing, AI & Data",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities"
],
"Ludwig-Maximilians-Universität München": [
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"King Fahd University of Petroleum & Minerals": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Sciences & Mathematics"
],
"Kyoto University": [
"Engineering & Technology",
"Computing, AI & Data",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Agriculture & Forestry"
],
"KAIST - Korea Advanced Institute of Science & Technology": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Sciences & Mathematics"
],
"The University of Auckland": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"Lund University": [
"Engineering & Technology",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities"
],
"Sorbonne University": [
"Engineering & Technology",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities"
],
"Trinity College Dublin, The University of Dublin": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"Université Paris-Saclay": [
"Engineering & Technology",
"Computing, AI & Data",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics"
],
"KTH Royal Institute of Technology": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Sciences & Mathematics",
"Architecture & Design"
],
"Universidad de Buenos Aires (UBA)": [
"Engineering & Technology",
"Computing, AI & Data",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Agriculture & Forestry"
],
"Ruprecht-Karls-Universität Heidelberg": [
"Computing, AI & Data",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities"
],
"Politecnico di Milano": [
"Engineering & Technology",
"Computing, AI & Data",
"Social Sciences & Policy",
"Architecture & Design"
],
"University of Copenhagen": [
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities"
],
"University of Alberta": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Arts & Humanities",
"Education",
"Agriculture & Forestry"
],
"University College Dublin": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Agriculture & Forestry"
],
"Technical University of Denmark": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Sciences & Mathematics"
],
"Qatar University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"Pontificia Universidad Católica de Chile (UC)": [
"Engineering & Technology",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"University of Helsinki": [
"Computing, AI & Data",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education",
"Agriculture & Forestry"
],
"Alma Mater Studiorum - University of Bologna": [
"Engineering & Technology",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education",
"Agriculture & Forestry"
],
"Aalto University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Arts & Humanities",
"Architecture & Design"
],
"University of Oslo": [
"Computing, AI & Data",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"Universidade de São Paulo": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Agriculture & Forestry"
],
"Universiti Putra Malaysia (UPM)": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Education",
"Agriculture & Forestry"
],
"University of Vienna": [
"Computing, AI & Data",
"Economics",
"Law",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"Universidad Nacional Autónoma de México (UNAM)": [
"Engineering & Technology",
"Computing, AI & Data",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design"
],
"Khalifa University of Science and Technology": [
"Engineering & Technology",
"Computing, AI & Data",
"Sciences & Mathematics"
],
"Ghent University": [
"Engineering & Technology",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities"
],
"Universitat de Barcelona": [
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"University of Cape Town": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design"
],
"Tecnológico de Monterrey": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Medicine & Health",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"Universitas Indonesia": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities"
],
"University of Otago": [
"Engineering & Technology",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"Chulalongkorn University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"United Arab Emirates University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education",
"Agriculture & Forestry"
],
"Universidad Autónoma de Madrid": [
"Engineering & Technology",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"Universidad de los Andes": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"University of Lisbon": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design"
],
"Charles University": [
"Computing, AI & Data",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"Universidade Estadual de Campinas (Unicamp)": [
"Engineering & Technology",
"Computing, AI & Data",
"Economics",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"University of Warsaw": [
"Computing, AI & Data",
"Business & Management",
"Economics",
"Law",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"University of Witwatersrand": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design"
],
"Middle East Technical University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Architecture & Design",
"Education"
],
"Koç University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy"
],
"Cairo University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education",
"Agriculture & Forestry"
],
"Quaid-i-Azam University": [
"Computing, AI & Data",
"Business & Management",
"Economics",
"Sciences & Mathematics",
"Social Sciences & Policy"
],
"The American University in Cairo": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Economics",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"National and Kapodistrian University of Athens": [
"Computing, AI & Data",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"University of the Philippines": [
"Engineering & Technology",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education",
"Agriculture & Forestry"
],
"IE University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Social Sciences & Policy",
"Architecture & Design"
],
"Eötvös Loránd University": [
"Computing, AI & Data",
"Economics",
"Law",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"University of Dhaka": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"University of Ghana": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education",
"Agriculture & Forestry"
],
"Université Mohammed V de Rabat": [
"Engineering & Technology",
"Computing, AI & Data",
"Economics",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"University of Colombo": [
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education"
],
"University of Nairobi": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Education",
"Agriculture & Forestry"
],
"University of Lagos": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Law",
"Medicine & Health",
"Sciences & Mathematics",
"Social Sciences & Policy",
"Arts & Humanities",
"Architecture & Design",
"Education"
],
"Babson College": [
"Computing, AI & Data",
"Business & Management"
],
"Bentley University": [
"Engineering & Technology",
"Computing, AI & Data",
"Business & Management",
"Social Sciences & Policy"
],
"Bocconi University": [
"Computing, AI & Data",
"Business & Management",
"Economics",
"Law",
"Social Sciences & Policy"
]
};
