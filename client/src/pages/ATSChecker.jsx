import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import * as pdfjsLib from "pdfjs-dist";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db, auth } from "../firebase";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const jobKeywords = {
  "Frontend Developer": ["react", "javascript", "html", "css", "redux", "typescript", "api", "responsive", "ui", "framework", "bootstrap", "tailwind", "vue", "angular"],
  "Backend Developer": ["node", "express", "mongodb", "sql", "api", "python", "java", "rest", "database", "authentication", "jwt", "aws", "docker"],
  "Data Analyst": ["python", "sql", "excel", "powerbi", "statistics", "analysis", "tableau", "pandas", "numpy", "visualization", "dashboard", "reporting"],
  "Full Stack Developer": ["react", "node", "mongodb", "javascript", "html", "css", "api", "sql", "express", "typescript", "git", "docker"],
  "Data Scientist": ["python", "machine learning", "tensorflow", "pandas", "numpy", "statistics", "deep learning", "ai", "nlp", " sklearn", "keras", "analytics"],
  "DevOps Engineer": ["docker", "kubernetes", "aws", "azure", "ci/cd", "jenkins", "terraform", "linux", "cloud", "devops", "ansible", "git"],
  "Software Developer": ["java", "python", "javascript", "sql", "git", "api", "testing", "debugging", "agile", "oops", "data structures"],
  "UI/UX Designer": ["figma", "sketch", "adobe xd", "prototyping", "wireframing", "ui design", "ux design", "user research", "typography", "color theory"],
};

const jobRoles = Object.keys(jobKeywords);

export default function ATSChecker({ user }) {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [loading, setLoading] = useState(false);
  const [resumeText, setResumeText] = useState("");
  const [jobRole, setJobRole] = useState("Frontend Developer");
  const [result, setResult] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const extractTextFromPDF = async (file) => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      
      let fullText = "";
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(" ");
        fullText += pageText + " ";
      }
      
      return fullText;
    } catch (error) {
      console.error("Error extracting PDF text:", error);
      throw new Error("Failed to extract text from PDF");
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Please upload a PDF file");
      return;
    }

    setLoading(true);
    try {
      const text = await extractTextFromPDF(file);
      setResumeText(text);
    } catch (error) {
      alert("Failed to read PDF. Please try another file.");
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setDragOver(false);
    
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      alert("Please upload a PDF file");
      return;
    }

    setLoading(true);
    try {
      const text = await extractTextFromPDF(file);
      setResumeText(text);
    } catch (error) {
      alert("Failed to read PDF. Please try another file.");
    } finally {
      setLoading(false);
    }
  };

  const analyzeResume = async () => {
    if (!resumeText) {
      alert("Please upload a resume first");
      return;
    }

    setLoading(true);

    try {
      const keywords = jobKeywords[jobRole];
      const resumeLower = resumeText.toLowerCase();
      
      const matched = [];
      const missing = [];

      keywords.forEach(keyword => {
        if (resumeLower.includes(keyword.toLowerCase())) {
          matched.push(keyword);
        } else {
          missing.push(keyword);
        }
      });

      const score = Math.round((matched.length / keywords.length) * 100);

      const analysisResult = {
        score,
        matched,
        missing,
        jobRole,
        timestamp: new Date().toISOString()
      };

      setResult(analysisResult);

      // Save to Firestore
      if (auth.currentUser) {
        try {
          await addDoc(collection(db, "ats_results"), {
            userId: auth.currentUser.uid,
            jobRole,
            score,
            matchedKeywords: matched,
            missingSkills: missing,
            createdAt: serverTimestamp(),
          });
        } catch (e) {
          console.log("Failed to save to Firestore:", e);
        }
      }

      // Save to localStorage as backup
      const atsHistory = JSON.parse(localStorage.getItem("ats_results") || "[]");
      localStorage.setItem("ats_results", JSON.stringify([{
        id: Date.now(),
        ...analysisResult
      }, ...atsHistory].slice(0, 20)));

    } catch (error) {
      console.error("Analysis error:", error);
      alert("Failed to analyze resume. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBg = (score) => {
    if (score >= 80) return "from-green-400 to-green-600";
    if (score >= 60) return "from-yellow-400 to-orange-500";
    return "from-red-400 to-red-600";
  };

  const getScoreMessage = (score) => {
    if (score >= 80) return "Excellent! Your resume is well-optimized.";
    if (score >= 60) return "Good! Some improvements needed.";
    return "Needs work. Add more relevant keywords.";
  };

  const suggestions = result ? [
    `Add these missing skills: ${result.missing.slice(0, 3).join(", ")}`,
    "Include quantifiable achievements in your experience",
    "Add relevant keywords from job descriptions",
    "Keep your resume concise and well-formatted",
    "Highlight projects using the missing technologies"
  ] : [];

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar user={user} />

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => navigate("/dashboard")}
            className="text-gray-500 hover:text-gray-700"
          >
            ← Back
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Resume ATS Checker</h1>
        </div>

        {!result ? (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <h2 className="text-xl font-semibold text-gray-800">Upload Your Resume</h2>
              <p className="text-gray-500 mt-2">Upload a PDF resume to analyze ATS compatibility</p>
            </div>

            {/* Upload Section */}
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all ${
                dragOver
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300 hover:border-gray-400"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileSelect}
                className="hidden"
              />
              
              {loading ? (
                <div className="py-8">
                  <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-500">Processing resume...</p>
                </div>
              ) : resumeText ? (
                <div className="py-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-green-600 font-medium">Resume uploaded successfully!</p>
                  <p className="text-gray-400 text-sm mt-1">{resumeText.length} characters extracted</p>
                  <button
                    onClick={(e) => { e.stopPropagation(); setResumeText(""); }}
                    className="mt-4 text-sm text-red-500 hover:text-red-700"
                  >
                    Upload different file
                  </button>
                </div>
              ) : (
                <div className="py-8">
                  <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-gray-600 font-medium">Drag & drop your PDF here</p>
                  <p className="text-gray-400 text-sm mt-1">or click to browse</p>
                </div>
              )}
            </div>

            {/* Job Role Selection */}
            <div className="mt-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Target Job Role
              </label>
              <select
                value={jobRole}
                onChange={(e) => setJobRole(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
              >
                {jobRoles.map((role) => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>

            {/* Analyze Button */}
            <button
              onClick={analyzeResume}
              disabled={!resumeText || loading}
              className={`w-full mt-8 py-4 rounded-xl font-semibold text-lg transition-all ${
                resumeText && !loading
                  ? "bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing...
                </span>
              ) : (
                "Analyze Resume"
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-6 animate-fadeIn">
            {/* Score Card */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="flex flex-col md:flex-row items-center gap-8">
                {/* Circular Progress */}
                <div className="relative">
                  <svg className="w-40 h-40 transform -rotate-90">
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke="currentColor"
                      strokeWidth="10"
                      fill="transparent"
                      className="text-gray-200"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke="currentColor"
                      strokeWidth="10"
                      fill="transparent"
                      strokeDasharray={440}
                      strokeDashoffset={440 - (440 * result.score) / 100}
                      className={`${getScoreColor(result.score)} transition-all duration-1000`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center">
                    <span className={`text-4xl font-bold ${getScoreColor(result.score)}`}>
                      {result.score}%
                    </span>
                  </div>
                </div>

                {/* Score Details */}
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-2xl font-bold text-gray-800">ATS Score</h3>
                  <p className="text-gray-500 mt-2">{getScoreMessage(result.score)}</p>
                  <p className="text-sm text-gray-400 mt-1">Target: {result.jobRole}</p>
                </div>
              </div>
            </div>

            {/* Keywords Section */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Matched Skills */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                  Matched Skills ({result.matched.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.matched.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-sm font-medium"
                    >
                      {skill} ✓
                    </span>
                  ))}
                  {result.matched.length === 0 && (
                    <p className="text-gray-400">No skills matched</p>
                  )}
                </div>
              </div>

              {/* Missing Skills */}
              <div className="bg-white rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-3 h-3 bg-red-500 rounded-full"></span>
                  Missing Skills ({result.missing.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {result.missing.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-sm font-medium"
                    >
                      {skill} ✗
                    </span>
                  ))}
                  {result.missing.length === 0 && (
                    <p className="text-gray-400">All skills matched!</p>
                  )}
                </div>
              </div>
            </div>

            {/* Suggestions */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">💡 Improvement Suggestions</h3>
              <ul className="space-y-3">
                {suggestions.map((suggestion, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-sm">
                      {idx + 1}
                    </span>
                    <span className="text-gray-600">{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => { setResult(null); setResumeText(""); }}
                className="flex-1 bg-gray-800 hover:bg-gray-900 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all"
              >
                Check Another Resume
              </button>
              <button
                onClick={() => navigate("/dashboard")}
                className="flex-1 bg-white border-2 border-gray-300 hover:border-gray-400 text-gray-700 font-semibold py-4 rounded-xl transition-all"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}