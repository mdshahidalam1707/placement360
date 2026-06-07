import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const JOB_ROLES = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Data Scientist",
  "Machine Learning Engineer",
  "DevOps Engineer",
  "Cloud Engineer",
  "Mobile Developer",
  "UI/UX Designer",
  "Software Engineer"
];

const JOBS_DATA = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "TechFlow",
    location: "Remote",
    salary: "6-8 LPA",
    type: "Full Time",
    requiredSkills: ["react", "javascript", "html", "css", "typescript"],
    description: "Build modern web applications using React and TypeScript"
  },
  {
    id: 2,
    title: "Backend Developer",
    company: "DataPulse",
    location: "Bangalore",
    salary: "8-12 LPA",
    type: "Full Time",
    requiredSkills: ["nodejs", "python", "mongodb", "sql", "api"],
    description: "Develop scalable backend services and APIs"
  },
  {
    id: 3,
    title: "Full Stack Developer",
    company: "InnovateHub",
    location: "Hyderabad",
    salary: "10-15 LPA",
    type: "Full Time",
    requiredSkills: ["react", "nodejs", "mongodb", "javascript", "sql"],
    description: "End-to-end development of web applications"
  },
  {
    id: 4,
    title: "Data Scientist",
    company: "AIInsights",
    location: "Pune",
    salary: "12-18 LPA",
    type: "Full Time",
    requiredSkills: ["python", "machine learning", "tensorflow", "sql", "statistics"],
    description: "Build ML models and analyze data for insights"
  },
  {
    id: 5,
    title: "Machine Learning Engineer",
    company: "NeuralTech",
    location: "Bangalore",
    salary: "15-25 LPA",
    type: "Full Time",
    requiredSkills: ["python", "deep learning", "pytorch", "tensorflow", "computer vision"],
    description: "Develop and deploy ML models at scale"
  },
  {
    id: 6,
    title: "DevOps Engineer",
    company: "CloudScale",
    location: "Chennai",
    salary: "8-14 LPA",
    type: "Full Time",
    requiredSkills: ["docker", "kubernetes", "aws", "jenkins", "linux"],
    description: "Build CI/CD pipelines and manage cloud infrastructure"
  },
  {
    id: 7,
    title: "Cloud Engineer",
    company: "SkyNet",
    location: " Gurgaon",
    salary: "10-16 LPA",
    type: "Full Time",
    requiredSkills: ["aws", "azure", "gcp", "terraform", "python"],
    description: "Design and manage cloud architecture"
  },
  {
    id: 8,
    title: "Mobile Developer",
    company: "AppNation",
    location: "Mumbai",
    salary: "7-12 LPA",
    type: "Full Time",
    requiredSkills: ["react native", "flutter", "dart", "android", "ios"],
    description: "Build cross-platform mobile applications"
  },
  {
    id: 9,
    title: "Software Engineer",
    company: "CodeCraft",
    location: "Bangalore",
    salary: "12-20 LPA",
    type: "Full Time",
    requiredSkills: ["java", "python", "dsa", "system design", "sql"],
    description: "Develop enterprise software solutions"
  },
  {
    id: 10,
    title: "Junior Developer",
    company: "StartupX",
    location: "Remote",
    salary: "4-6 LPA",
    type: "Full Time",
    requiredSkills: ["javascript", "html", "css", "react basics"],
    description: "Great entry-level opportunity for freshers"
  }
];

export default function Jobs({ user }) {
  const [jobs, setJobs] = useState(JOBS_DATA);
  const [filters, setFilters] = useState({
    role: "",
    location: "",
    minSalary: 0
  });
  const [userProfile, setUserProfile] = useState({
    skills: "",
    cgpa: "",
    role: ""
  });
  const [matchedJobs, setMatchedJobs] = useState([]);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = () => {
    const savedProfile = localStorage.getItem("userJobProfile");
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile));
    }
  };

  const calculateMatch = (job) => {
    if (!userProfile.skills) return 0;
    
    const userSkills = userProfile.skills.toLowerCase().split(",").map(s => s.trim()).filter(Boolean);
    const jobSkills = job.requiredSkills.map(s => s.toLowerCase());
    
    let matchCount = 0;
    userSkills.forEach(skill => {
      if (jobSkills.some(js => js.includes(skill) || skill.includes(js))) {
        matchCount++;
      }
    });
    
    return Math.round((matchCount / jobSkills.length) * 100);
  };

  const handleProfileSave = () => {
    localStorage.setItem("userJobProfile", JSON.stringify(userProfile));
    const matched = jobs.map(job => ({
      ...job,
      matchPercent: calculateMatch(job)
    })).sort((a, b) => b.matchPercent - a.matchPercent);
    setMatchedJobs(matched);
  };

  const filteredJobs = jobs.filter(job => {
    if (filters.role && !job.title.toLowerCase().includes(filters.role.toLowerCase())) return false;
    if (filters.location && !job.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
    return true;
  });

  const displayJobs = matchedJobs.length > 0 ? matchedJobs : filteredJobs;

  const getMatchColor = (percent) => {
    if (percent >= 70) return "bg-green-100 text-green-700";
    if (percent >= 40) return "bg-yellow-100 text-yellow-700";
    return "bg-red-100 text-red-700";
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Navbar user={user} />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Job<span className="text-blue-600">Recommendations</span>
          </h1>
          <p className="text-gray-500 mt-2">Find jobs that match your skills and profile</p>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Your Profile</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Your Skills (comma separated)</label>
              <input
                type="text"
                value={userProfile.skills}
                onChange={(e) => setUserProfile({ ...userProfile, skills: e.target.value })}
                placeholder="react, nodejs, python, sql"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Target Role</label>
              <select
                value={userProfile.role}
                onChange={(e) => setUserProfile({ ...userProfile, role: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select role</option>
                {JOB_ROLES.map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Your CGPA</label>
              <input
                type="number"
                step="0.1"
                value={userProfile.cgpa}
                onChange={(e) => setUserProfile({ ...userProfile, cgpa: e.target.value })}
                placeholder="8.5"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <button
            onClick={handleProfileSave}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Get Matched Jobs
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">All Roles</option>
            {JOB_ROLES.map(role => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
          <select
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
            className="px-3 py-2 border border-gray-300 rounded-lg"
          >
            <option value="">All Locations</option>
            <option value="Bangalore">Bangalore</option>
            <option value="Remote">Remote</option>
            <option value="Hyderabad">Hyderabad</option>
            <option value="Pune">Pune</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Chennai">Chennai</option>
          </select>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayJobs.map(job => (
            <div key={job.id} className="bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow p-5">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-semibold text-lg text-gray-800">{job.title}</h3>
                  <p className="text-gray-600 text-sm">{job.company}</p>
                </div>
                {job.matchPercent !== undefined && (
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getMatchColor(job.matchPercent)}`}>
                    {job.matchPercent}% Match
                  </span>
                )}
              </div>
              
              <div className="flex flex-wrap gap-2 mb-3">
                {job.requiredSkills.slice(0, 4).map((skill, i) => (
                  <span key={i} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                    {skill}
                  </span>
                ))}
              </div>
              
              <div className="flex justify-between items-center text-sm text-gray-500 mb-3">
                <span>📍 {job.location}</span>
                <span>💰 {job.salary}</span>
              </div>
              
              <p className="text-gray-600 text-sm mb-4">{job.description}</p>
              
              <button className="w-full py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 font-medium">
                Apply Now
              </button>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}