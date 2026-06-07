export const jobRoles = [
  {
    name: "Software Developer",
    requiredSkills: ["java", "python", "c++", "data structures", "algorithms", "oop", "dbms", "sql"],
    minCGPA: 7.5,
    preferredProjects: 2,
    internshipWeightage: 15,
    targetCompanies: ["Google", "Microsoft", "Amazon", "TCS", "Infosys", "Wipro"],
    expectedSalaryRange: "6-12 LPA"
  },
  {
    name: "Frontend Developer",
    requiredSkills: ["html", "css", "javascript", "react", "angular", "vue", "typescript", "webpack"],
    minCGPA: 7.0,
    preferredProjects: 3,
    internshipWeightage: 10,
    targetCompanies: ["Adobe", "Salesforce", "Zoom", "TCS", "Tech Mahindra", "Cognizant"],
    expectedSalaryRange: "5-10 LPA"
  },
  {
    name: "Backend Developer",
    requiredSkills: ["java", "python", "node.js", "express", "django", "spring boot", "rest api", "microservices", "docker", "kubernetes"],
    minCGPA: 7.5,
    preferredProjects: 2,
    internshipWeightage: 15,
    targetCompanies: ["Amazon", "Netflix", "Uber", "Oracle", "IBM", "Persistent"],
    expectedSalaryRange: "7-14 LPA"
  },
  {
    name: "Full Stack Developer",
    requiredSkills: ["html", "css", "javascript", "react", "node.js", "express", "mongodb", "sql", "git", "rest api"],
    minCGPA: 7.5,
    preferredProjects: 3,
    internshipWeightage: 12,
    targetCompanies: ["Flipkart", "Paytm", "Swiggy", "Zomato", "BYJU'S", "Capgemini"],
    expectedSalaryRange: "8-15 LPA"
  },
  {
    name: "Data Analyst",
    requiredSkills: ["sql", "excel", "power bi", "tableau", "python", "statistics", "data visualization", "powerpoint"],
    minCGPA: 7.0,
    preferredProjects: 2,
    internshipWeightage: 10,
    targetCompanies: ["Deloitte", "EY", "PwC", "KPMG", "Accenture", "IBM"],
    expectedSalaryRange: "5-10 LPA"
  },
  {
    name: "Data Scientist",
    requiredSkills: ["python", "r", "machine learning", "deep learning", "statistics", "sql", "spark", "hadoop", "nlp", "computer vision"],
    minCGPA: 8.0,
    preferredProjects: 3,
    internshipWeightage: 20,
    targetCompanies: ["Google", "Microsoft", "Amazon", "Facebook", "Twitter", "Netflix"],
    expectedSalaryRange: "10-20 LPA"
  },
  {
    name: "Machine Learning Engineer",
    requiredSkills: ["python", "machine learning", "deep learning", "tensorflow", "pytorch", "keras", "scikit-learn", "sql", "aws", "gcp"],
    minCGPA: 8.0,
    preferredProjects: 3,
    internshipWeightage: 20,
    targetCompanies: ["Google", "Microsoft", "Amazon", "Facebook", "Apple", "NVIDIA"],
    expectedSalaryRange: "12-25 LPA"
  },
  {
    name: "DevOps Engineer",
    requiredSkills: ["linux", "docker", "kubernetes", "aws", "azure", "gcp", "jenkins", "git", "bash", "python", "terraform", "ansible"],
    minCGPA: 7.5,
    preferredProjects: 2,
    internshipWeightage: 15,
    targetCompanies: ["Amazon", "Microsoft", "Google", "IBM", "Oracle", "TCS"],
    expectedSalaryRange: "8-16 LPA"
  },
  {
    name: "Cloud Engineer",
    requiredSkills: ["aws", "azure", "gcp", "docker", "kubernetes", "terraform", "ansible", "linux", "networking", "python", "java"],
    minCGPA: 7.5,
    preferredProjects: 2,
    internshipWeightage: 15,
    targetCompanies: ["Amazon", "Microsoft", "Google", "IBM", "Oracle", "Accenture"],
    expectedSalaryRange: "8-18 LPA"
  },
  {
    name: "Cyber Security Analyst",
    requiredSkills: ["networking", "linux", "wireshark", "metasploit", "nmap", "python", "cryptography", "web security", "cloud security", "incident response"],
    minCGPA: 7.0,
    preferredProjects: 2,
    internshipWeightage: 10,
    targetCompanies: ["Palo Alto Networks", "Cisco", "Symantec", "McAfee", "KPMG", "PwC"],
    expectedSalaryRange: "6-12 LPA"
  },
  {
    name: "QA Engineer",
    requiredSkills: ["manual testing", "automation testing", "selenium", "junit", "testng", "qa fundamentals", "sql", "java", "python"],
    minCGPA: 6.5,
    preferredProjects: 1,
    internshipWeightage: 10,
    targetCompanies: ["TCS", "Infosys", "Wipro", "HCLTech", "Tech Mahindra", "Capgemini"],
    expectedSalaryRange: "4-8 LPA"
  },
  {
    name: "Mobile App Developer",
    requiredSkills: ["java", "kotlin", "swift", "react native", "flutter", "android", "ios", "mobile ui/ux", "rest api", "firebase"],
    minCGPA: 7.0,
    preferredProjects: 2,
    internshipWeightage: 12,
    targetCompanies: ["Google", "Facebook", "Amazon", "Swiggy", "Zomato", "Paytm"],
    expectedSalaryRange: "6-14 LPA"
  },
  {
    name: "UI/UX Designer",
    requiredSkills: ["figma", "adobe xd", "sketch", "photoshop", "illustrator", "wireframing", "prototyping", "user research", "usability testing", "html", "css"],
    minCGPA: 6.5,
    preferredProjects: 3,
    internshipWeightage: 10,
    targetCompanies: ["Adobe", "Google", "Microsoft", "Amazon", "Flipkart", "Myntra"],
    expectedSalaryRange: "5-12 LPA"
  },
  {
    name: "Business Analyst",
    requiredSkills: ["excel", "powerpoint", "sql", "tableau", "power bi", "requirement gathering", "stakeholder management", "documentation", "agile", "scrum"],
    minCGPA: 7.0,
    preferredProjects: 2,
    internshipWeightage: 10,
    targetCompanies: ["Deloitte", "EY", "PwC", "KPMG", "Accenture", "TCS"],
    expectedSalaryRange: "5-10 LPA"
  }
];

export const getJobRoleByName = (name) => {
  return jobRoles.find(role => role.name === name) || null;
};
