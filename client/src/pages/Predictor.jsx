import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../firebase";
import { companies, getCategoryColor } from "../data/companies";
import { generatePlacementReport } from "../services/reportService";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Predictor({ user, onPredictionMade }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);
const [formData, setFormData] = useState({
      cgpa: "",
      branch: "CSE",
      skills: "",
      jobRole: "",
      projects: "",
      internships: "",
    });
  const branches = [
    { value: "CSE", label: "Computer Science Engineering" },
    { value: "ECE", label: "Electronics & Communication" },
    { value: "ME", label: "Mechanical Engineering" },
    { value: "CE", label: "Civil Engineering" },
    { value: "EE", label: "Electrical Engineering" },
    { value: "IT", label: "Information Technology" },
  ];

  const jobRoles = [
    { value: "", label: "Select Target Job Role (Optional)" },
    { value: "Software Engineer", label: "Software Engineer" },
    { value: "Frontend Developer", label: "Frontend Developer" },
    { value: "Backend Developer", label: "Backend Developer" },
    { value: "Full Stack Developer", label: "Full Stack Developer" },
    { value: "Java Developer", label: "Java Developer" },
    { value: "Python Developer", label: "Python Developer" },
    { value: "Data Analyst", label: "Data Analyst" },
    { value: "Data Scientist", label: "Data Scientist" },
    { value: "Machine Learning Engineer", label: "Machine Learning Engineer" },
    { value: "AI Engineer", label: "AI Engineer" },
    { value: "Cloud Engineer", label: "Cloud Engineer" },
    { value: "DevOps Engineer", label: "DevOps Engineer" },
    { value: "Cyber Security Analyst", label: "Cyber Security Analyst" },
    { value: "Business Analyst", label: "Business Analyst" },
    { value: "UI/UX Designer", label: "UI/UX Designer" },
    { value: "Mobile App Developer", label: "Mobile App Developer" },
  ];

  const roleToSkillsMap = {
    "Software Engineer": ["dsa", "algorithms", "system design", "java", "python", "c++"],
    "Frontend Developer": ["react", "javascript", "html", "css", "api"],
    "Backend Developer": ["nodejs", "express", "sql", "mongodb", "api"],
    "Full Stack Developer": ["react", "nodejs", "mongodb", "sql", "api"],
    "Java Developer": ["java", "spring", "sql", "hibernate", "maven"],
    "Python Developer": ["python", "django", "flask", "sql", "pandas"],
    "Data Analyst": ["python", "sql", "excel", "powerbi", "tableau"],
    "Data Scientist": ["python", "ml", "statistics", "sql", "tensorflow"],
    "Machine Learning Engineer": ["python", "machine learning", "deep learning", "tensorflow", "pytorch"],
    "AI Engineer": ["python", "machine learning", "deep learning", "nlp", "computer vision"],
    "Cloud Engineer": ["aws", "azure", "gcp", "linux", "cloud"],
    "DevOps Engineer": ["docker", "kubernetes", "cicd", "linux", "jenkins"],
    "Cyber Security Analyst": ["networking", "security", "linux", "ethical hacking", "siem"],
    "Business Analyst": ["sql", "excel", "powerbi", "tableau", "communication"],
    "UI/UX Designer": ["figma", "sketch", "adobexd", "prototyping", "wireframing"],
    "Mobile App Developer": ["react native", "flutter", "android", "ios", "kotlin"],
  };

  const highTierCompanies = [
    { name: "Google", logo: "G" },
    { name: "Amazon", logo: "A" },
    { name: "Microsoft", logo: "M" },
    { name: "Meta", logo: "F" },
    { name: "Apple", logo: "🍎" },
  ];

  const midTierCompanies = [
    { name: "Flipkart", logo: "F" },
    { name: "Paytm", logo: "P" },
    { name: "Adobe", logo: "A" },
    { name: "Goldman Sachs", logo: "GS" },
  ];

  const serviceCompanies = [
    { name: "TCS", logo: "T" },
    { name: "Infosys", logo: "I" },
    { name: "Wipro", logo: "W" },
    { name: "Accenture", logo: "A" },
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

const calculateCompanyMatches = (formData) => {
    const userSkills = (formData.skills || "").toLowerCase().split(",").map(s => s.trim()).filter(Boolean);
    const userCGPA = parseFloat(formData.cgpa) || 0;
    const userProjects = parseInt(formData.projects) || 0;
    const userInternships = parseInt(formData.internships) || 0;
    const selectedRole = formData.jobRole;

    let combinedSkills = [...userSkills];
    if (selectedRole && roleToSkillsMap[selectedRole]) {
      combinedSkills = [...userSkills, ...roleToSkillsMap[selectedRole].map(s => s.toLowerCase())];
    }

    const matchedCompanies = companies
      .filter(company => {
        const eligible = userCGPA >= company.minCGPA;
        return eligible;
      })
      .map(company => {
        let matchedSkills = 0;
        company.requiredSkills.forEach(skill => {
          if (combinedSkills.some(userSkill => 
            userSkill.toLowerCase().includes(skill.toLowerCase()) || 
            skill.toLowerCase().includes(userSkill.toLowerCase())
          )) {
            matchedSkills++;
          }
        });

        let skillMatch = Math.round((matchedSkills / company.requiredSkills.length) * 100);
        
        let roleBonus = 0;
        if (selectedRole) {
          const roleSkills = roleToSkillsMap[selectedRole] || [];
          const roleSkillMatches = company.requiredSkills.filter(skill => 
            roleSkills.some(rs => rs.toLowerCase() === skill.toLowerCase())
          ).length;
          roleBonus = Math.round((roleSkillMatches / Math.max(roleSkills.length, 1)) * 15);
        }

        let profileBonus = 0;
        if (userProjects >= 3) profileBonus += 10;
        if (userInternships >= 2) profileBonus += 10;
        
        const finalMatch = Math.min(95, skillMatch + roleBonus + profileBonus);
        
        return {
          ...company,
          match: finalMatch,
          matchedSkills: matchedSkills,
          totalRequired: company.requiredSkills.length,
        };
      })
      .sort((a, b) => b.match - a.match);

    if (selectedRole) {
      matchedCompanies.sort((a, b) => {
        const aRoleMatch = a.role.toLowerCase().includes(selectedRole.toLowerCase()) || 
                          selectedRole.toLowerCase().includes(a.role.toLowerCase());
        const bRoleMatch = b.role.toLowerCase().includes(selectedRole.toLowerCase()) || 
                          selectedRole.toLowerCase().includes(b.role.toLowerCase());
        if (aRoleMatch && !bRoleMatch) return -1;
        if (!aRoleMatch && bRoleMatch) return 1;
        return b.match - a.match;
      });
    }

    const highMatch = matchedCompanies.filter(c => c.match >= 70).slice(0, 4);
    const mediumMatch = matchedCompanies.filter(c => c.match >= 40 && c.match < 70).slice(0, 4);
    const lowMatch = matchedCompanies.filter(c => c.match < 40).slice(0, 4);

    return { highMatch, mediumMatch, lowMatch, allMatched: matchedCompanies.slice(0, 10) };
  };

  const predictPlacement = (data) => {
    const cgpaScore = (parseFloat(data.cgpa) || 0) * 10;
    const userSkills = (data.skills || "").split(",").filter(Boolean);
    const skillsCount = userSkills.length * 5;
    
    let roleSkillsCount = 0;
    const selectedRole = data.jobRole;
    if (selectedRole && roleToSkillsMap[selectedRole]) {
      const existingRoleSkills = roleToSkillsMap[selectedRole].filter(skill => 
        userSkills.some(userSkill => userSkill.toLowerCase().includes(skill.toLowerCase()))
      );
      roleSkillsCount = (roleToSkillsMap[selectedRole].length - existingRoleSkills.length) * 2;
    }
    
    const projectsScore = (parseInt(data.projects) || 0) * 10;
    const internshipScore = (parseInt(data.internships) || 0) * 15;

    const totalScore = cgpaScore + skillsCount + roleSkillsCount + projectsScore + internshipScore;
    const probability = Math.min(Math.round(totalScore / 2.5), 99);

    let category = "Average";
    if (probability >= 75) category = "Dream";
    else if (probability >= 50) category = "Average";
    else category = "Low";

    const salaryBase = probability >= 75 ? 12 : probability >= 50 ? 8 : 5;
    const salary = `${salaryBase}-${salaryBase + 4}`;

    const companyMatches = calculateCompanyMatches(data);
    const companyPredictions = generateCompanyProbabilities(probability);
    const explanation = generateExplanation(data);
    const suggestions = generateSuggestions(data, probability);

    return { probability, category, salary, companyMatches, companyPredictions, explanation, suggestions };
  };

  const generateCompanyProbabilities = (probability) => {
    const getProb = (base, variance) => {
      const p = Math.min(100, Math.max(0, base + (Math.random() - 0.5) * variance));
      return Math.round(p);
    };

    return {
      highTier: highTierCompanies.map(c => ({
        name: c.name,
        logo: c.logo,
        probability: getProb(probability * 0.4, 15)
      })),
      midTier: midTierCompanies.map(c => ({
        name: c.name,
        logo: c.logo,
        probability: getProb(probability * 0.7, 10)
      })),
      service: serviceCompanies.map(c => ({
        name: c.name,
        logo: c.logo,
        probability: getProb(probability * 0.9 + 5, 5)
      }))
    };
  };

  const generateExplanation = (data) => {
    const cgpa = parseFloat(data.cgpa) || 0;
    const skills = data.skills?.split(",").filter(Boolean).length || 0;
    const projects = parseInt(data.projects) || 0;
    const internships = parseInt(data.internships) || 0;
    const selectedRole = data.jobRole;

    let points = [];

    if (cgpa >= 8) {
      points.push("Your CGPA is excellent, which significantly boosts your placement chances.");
    } else if (cgpa >= 7) {
      points.push("Your CGPA is good and provides a solid foundation for placements.");
    } else if (cgpa >= 6) {
      points.push("Your CGPA is average - consider improving it to increase your chances.");
    } else {
      points.push("Your CGPA needs improvement. Focus on academics to boost your profile.");
    }

    if (selectedRole) {
      points.push(`Your target role as ${selectedRole} helps focus predictions on relevant opportunities.`);
    }

    if (skills >= 5) {
      points.push("You have a diverse skill set, making you suitable for multiple roles.");
    } else if (skills >= 3) {
      points.push("Your skills are decent but adding more technologies would help.");
    } else {
      points.push("Consider learning more technologies to make your profile stronger.");
    }

    if (internships >= 2) {
      points.push("Your internship experience demonstrates practical knowledge.");
    } else if (internships === 1) {
      points.push("One internship is good, but more would significantly improve your chances.");
    } else {
      points.push("Adding internship experience would greatly enhance your placement probability.");
    }

    if (projects >= 3) {
      points.push("Your project portfolio showcases strong practical skills.");
    } else if (projects >= 1) {
      points.push("You have some projects - adding more would strengthen your profile.");
    } else {
      points.push("Building more projects is essential to demonstrate your skills.");
    }

    if (selectedRole && skills === 0) {
      points.push(`Your ${selectedRole} target role alignment improves match percentage for relevant companies.`);
    }

    return points;
  };

  const generateSuggestions = (data, probability) => {
    const suggestions = [];
    const cgpa = parseFloat(data.cgpa) || 0;
    const skills = data.skills?.split(",").filter(Boolean).length || 0;
    const projects = parseInt(data.projects) || 0;
    const internships = parseInt(data.internships) || 0;
    const selectedRole = data.jobRole;

    if (cgpa < 8) {
      suggestions.push("Focus on improving your CGPA to at least 8.0 for top companies");
    }

    if (selectedRole) {
      const roleSkills = roleToSkillsMap[selectedRole] || [];
      const userSkillsText = (data.skills || "").toLowerCase();
      const missingSkills = roleSkills.filter(skill => 
        !userSkillsText.includes(skill.toLowerCase())
      );
      if (missingSkills.length > 0) {
        suggestions.push(`For ${selectedRole}, focus on: ${missingSkills.slice(0, 3).join(", ")}`);
      }
    } else if (skills < 5) {
      suggestions.push("Learn additional technologies like AWS, Docker, or Kubernetes");
    }

    if (internships < 2) {
      suggestions.push("Secure at least 2 internships to boost your practical experience");
    }
    if (projects < 3) {
      suggestions.push("Build 2-3 more real-world projects for a strong portfolio");
    }
    if (probability < 50) {
      suggestions.push("Practice DSA and system design for better placement preparation");
    }
    if (probability >= 75) {
      suggestions.push("Apply to premium companies - you're in the dream category!");
    } else {
      suggestions.push("Target service-based companies as backup while improving skills");
    }

    return suggestions;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const hasSkills = (formData.skills || "").trim().length > 0;
    const hasJobRole = (formData.jobRole || "").trim().length > 0;
    
    if (!hasSkills && !hasJobRole) {
      alert("Please enter Skills or select a Job Role.");
      return;
    }
    
    setLoading(true);

    try {
      const prediction = predictPlacement(formData);
      console.log("Prediction result:", prediction);
      
      const predictionRecord = {
        id: Date.now(),
        date: new Date().toISOString(),
        formData: { ...formData },
        result: prediction
      };
      
      const existingPredictions = JSON.parse(localStorage.getItem("predictions") || "[]");
      localStorage.setItem("predictions", JSON.stringify([predictionRecord, ...existingPredictions]));
      console.log("Saved to localStorage");
      
      if (auth.currentUser) {
        try {
          console.log("Saving to Firestore with userId:", auth.currentUser.uid);
          await addDoc(collection(db, "predictions"), {
            userId: auth.currentUser.uid,
            type: "placement",
            cgpa: parseFloat(formData.cgpa),
            branch: formData.branch,
            skills: formData.skills,
            jobRole: formData.jobRole,
            skillsCount: hasSkills ? formData.skills.split(",").filter(Boolean).length : 0,
            projects: parseInt(formData.projects),
            internships: parseInt(formData.internships),
            probability: prediction.probability,
            category: prediction.category,
            salary: prediction.salary,
            createdAt: serverTimestamp(),
          });
          console.log("Saved to Firestore successfully!");
        } catch (firestoreError) {
          console.error("Firestore save failed:", firestoreError);
        }
      }

      if (onPredictionMade) {
        onPredictionMade();
      }
      
      setResult(prediction);
      setShowResult(true);
    } catch (error) {
      console.error("Error in prediction:", error);
      alert("Failed to make prediction. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      cgpa: "",
      branch: "CSE",
      skills: "",
      jobRole: "",
      projects: "",
      internships: "",
    });
    setResult(null);
    setShowResult(false);
  };

  const getCategoryGradient = (category) => {
    switch (category?.toLowerCase()) {
      case "dream": return "from-purple-500 to-indigo-600";
      case "average": return "from-green-500 to-teal-600";
      case "low": return "from-orange-500 to-yellow-500";
      default: return "from-gray-500 to-gray-600";
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar user={user} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Placement<span className="text-blue-600">360</span> Predictor
          </h1>
          <p className="text-gray-500 mt-2">Enter your details to predict placement success</p>
        </div>

        {!showResult ? (
          <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CGPA <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="cgpa"
                    value={formData.cgpa}
                    onChange={handleChange}
                    step="0.01"
                    min="0"
                    max="10"
                    required
                    placeholder="Enter your CGPA (e.g., 8.5)"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Branch <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                  >
                    {branches.map((branch) => (
                      <option key={branch.value} value={branch.value}>
                        {branch.label}
                      </option>
                    ))}
                  </select>
                </div>

<div className="md:col-span-2">
                   <label className="block text-sm font-medium text-gray-700 mb-2">
                     Skills (Optional)
                   </label>
                   <input
                     type="text"
                     name="skills"
                     value={formData.skills}
                     onChange={handleChange}
                     placeholder="e.g., Python, JavaScript, React, Machine Learning, Node.js"
                     className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                   />
                   <p className="text-xs text-gray-400 mt-1">Separate skills with commas (or select a Target Job Role)</p>
                 </div>

                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">
                     Target Job Role
                   </label>
                   <select
                     name="jobRole"
                     value={formData.jobRole}
                     onChange={handleChange}
                     className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
                   >
                     {jobRoles.map((role) => (
                       <option key={role.value} value={role.value}>
                         {role.label}
                       </option>
                     ))}
                   </select>
                 </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Projects <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="projects"
                    value={formData.projects}
                    onChange={handleChange}
                    min="0"
                    required
                    placeholder="Enter number of projects"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Internships <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    name="internships"
                    value={formData.internships}
                    onChange={handleChange}
                    min="0"
                    required
                    placeholder="Enter number of internships"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-lg font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Analyzing your profile...
                  </span>
                ) : (
                  "Predict My Placement"
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6 animate-fadeIn">
            {/* Dashboard Cards */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-2">
                  Placement Probability
                </h3>
                <p className="text-5xl font-bold text-blue-600">
                  {result?.probability}%
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-2">
                  Category
                </h3>
                <span className={`inline-block px-6 py-2 rounded-full text-white font-semibold text-lg bg-linear-to-r ${getCategoryGradient(result?.category)}`}>
                  {result?.category}
                </span>
              </div>

              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-2">
                  Expected Salary
                </h3>
                <p className="text-3xl font-bold text-green-600">
                  ₹{result?.salary} LPA
                </p>
              </div>
            </div>

            {/* Targeted Companies Section */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">🎯 Companies You Can Target</h3>
              <p className="text-gray-500 text-sm mb-6">Based on your profile (CGPA, Skills, Projects, Internships)</p>
              
              {/* High Match Companies */}
              {result?.companyMatches?.highMatch?.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-green-600 uppercase mb-3">✅ High Match (70%+)</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    {result.companyMatches.highMatch.map((company, idx) => (
                      <div key={idx} className="p-4 border-2 border-green-200 rounded-xl hover:border-green-400 transition-all hover:shadow-md">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-linear-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center text-white font-bold">
                              {company.logo}
                            </div>
                            <div>
                              <h5 className="font-semibold text-gray-800">{company.name}</h5>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${getCategoryColor(company.category)}`}>
                                {company.category}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-2xl font-bold text-green-600">{company.match}%</span>
                            <p className="text-xs text-gray-500">match</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">💰 {company.salary}</span>
                          <span className="text-gray-500">📍 {company.location}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Medium Match Companies */}
              {result?.companyMatches?.mediumMatch?.length > 0 && (
                <div className="mb-6">
                  <h4 className="text-sm font-medium text-yellow-600 uppercase mb-3">⚡ Medium Match (40-70%)</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    {result.companyMatches.mediumMatch.map((company, idx) => (
                      <div key={idx} className="p-4 border-2 border-yellow-200 rounded-xl hover:border-yellow-400 transition-all hover:shadow-md">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-linear-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center text-white font-bold">
                              {company.logo}
                            </div>
                            <div>
                              <h5 className="font-semibold text-gray-800">{company.name}</h5>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${getCategoryColor(company.category)}`}>
                                {company.category}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-2xl font-bold text-yellow-600">{company.match}%</span>
                            <p className="text-xs text-gray-500">match</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">💰 {company.salary}</span>
                          <span className="text-gray-500">📍 {company.location}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Low Match Companies */}
              {result?.companyMatches?.lowMatch?.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium text-red-600 uppercase mb-3">🎯 Reach Companies (&lt;40%)</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    {result.companyMatches.lowMatch.map((company, idx) => (
                      <div key={idx} className="p-4 border-2 border-red-200 rounded-xl hover:border-red-400 transition-all hover:shadow-md">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-linear-to-br from-red-400 to-red-600 rounded-lg flex items-center justify-center text-white font-bold">
                              {company.logo}
                            </div>
                            <div>
                              <h5 className="font-semibold text-gray-800">{company.name}</h5>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${getCategoryColor(company.category)}`}>
                                {company.category}
                              </span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-2xl font-bold text-red-600">{company.match}%</span>
                            <p className="text-xs text-gray-500">match</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">💰 {company.salary}</span>
                          <span className="text-gray-500">📍 {company.location}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 Profile Analysis</h3>
              <div className="space-y-3">
                {result?.explanation.map((point, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <span className="shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm">
                      {idx + 1}
                    </span>
                    <p className="text-gray-600">{point}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">💡 Recommendations</h3>
              <ul className="space-y-3">
                {result?.suggestions.map((suggestion, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mt-0.5">
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    <span className="text-gray-600">{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => generatePlacementReport(user, { ...formData, ...result })}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white text-lg font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
              >
                📥 Download Report
              </button>
              <button
                onClick={handleReset}
                className="flex-1 bg-gray-800 hover:bg-gray-900 text-white text-lg font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
              >
                Predict Again
              </button>
              <button
                onClick={() => navigate("/dashboard")}
                className="flex-1 bg-white border-2 border-gray-300 hover:border-gray-400 text-gray-700 text-lg font-semibold py-4 rounded-xl transition-all duration-300"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        )}

        <div className="text-center mt-8">
          <button
            onClick={() => navigate("/dashboard")}
            className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            ← Back to Dashboard
          </button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
