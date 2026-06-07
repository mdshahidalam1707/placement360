import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { collection, addDoc, query, where, getDocs, orderBy, limit } from "firebase/firestore";
import { db, auth } from "../firebase";
import { colleges } from "../data/colleges";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function CollegePredictor({ user }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [result, setResult] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredColleges, setFilteredColleges] = useState([]);

  const [formData, setFormData] = useState({
    exam: "jee",
    rank: "",
    category: "General",
    branch: "CSE",
  });

  useEffect(() => {
    // Initialize filtered colleges with all colleges
    setFilteredColleges(colleges);
  }, []);

  useEffect(() => {
    // Filter colleges based on search term
    if (!searchTerm) {
      setFilteredColleges(colleges);
      return;
    }
    
    const filtered = colleges.filter(college => 
      college.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      college.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      college.branch.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredColleges(filtered);
  }, [searchTerm]);

  const examOptions = [
    { value: "jee", label: "JEE Main" },
    { value: "gate", label: "GATE" },
    { value: "cuet", label: "CUET" },
  ];

  const branches = [
    { value: "CSE", label: "Computer Science Engineering" },
    { value: "IT", label: "Information Technology" },
    { value: "ECE", label: "Electronics & Communication Engineering" },
    { value: "EE", label: "Electrical Engineering" },
    { value: "Mechanical", label: "Mechanical Engineering" },
    { value: "Civil", label: "Civil Engineering" },
    { value: "Automobile", label: "Automobile Engineering" },
    { value: "Chemical", label: "Chemical Engineering" },
    { value: "Biotechnology", label: "Biotechnology" },
  ];

  const categories = ["General", "OBC", "SC", "ST", "EWS"];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const predictColleges = async (data) => {
    setLoading(true);
    try {
      const rank = parseInt(data.rank) || 0;
      const exam = data.exam;
      const category = data.category;
      const branch = data.branch;

      // Filter colleges based on exam, branch
      let matchingColleges = filteredColleges.filter(college => 
        college.exam.toLowerCase() === exam.toLowerCase() &&
        college.branch.toLowerCase() === branch.toLowerCase()
      );

      // Calculate eligibility and admission chance
      const predictions = matchingColleges.map(college => {
        const { minRank, maxRank, avgPackage, location, name } = college;
        
        let chance = "Very Low";
        let percentage = 0;
        let eligible = false;

        // Check if rank is within the college's range
        if (rank >= minRank && rank <= maxRank) {
          eligible = true;
          // Calculate percentage based on position in range
          const rangeSize = maxRank - minRank;
          if (rangeSize === 0) {
            percentage = 100;
          } else {
            // Better rank (lower number) = higher percentage
            const position = (maxRank - rank) / rangeSize;
            percentage = Math.round(position * 100);
          }
          
          if (percentage >= 80) chance = "Very High";
          else if (percentage >= 60) chance = "High";
          else if (percentage >= 40) chance = "Medium";
          else if (percentage >= 20) chance = "Low";
          else chance = "Very Low";
        } else if (rank < minRank) {
          // Rank is better than minimum (lower number)
          eligible = true;
          percentage = Math.min(95, 100 + ((minRank - rank) * 2)); // Bonus for being better than minimum
          chance = "Very High";
        } else {
          // Rank is worse than maximum (higher number)
          eligible = false;
          const excess = rank - maxRank;
          percentage = Math.max(0, 100 - (excess * 2)); // Penalty for being worse than maximum
          if (percentage >= 80) chance = "Very High";
          else if (percentage >= 60) chance = "High";
          else if (percentage >= 40) chance = "Medium";
          else if (percentage >= 20) chance = "Low";
          else chance = "Very Low";
        }

        return {
          ...college,
          chance,
          percentage,
          eligible,
          yourRank: rank,
          minRank: college.minRank,
          maxRank: college.maxRank,
          avgPackage: college.avgPackage,
          location: college.location,
        };
      });

      // Sort by percentage (descending) and take top 10
      const sorted = predictions
        .filter(p => p.eligible) // Only show eligible colleges
        .sort((a, b) => b.percentage - a.percentage)
        .slice(0, 10);

      return {
        colleges: sorted,
        totalEligible: predictions.filter(p => p.eligible).length,
        totalConsidered: matchingColleges.length,
      };
    } catch (error) {
      console.error("Error predicting colleges:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const prediction = await predictColleges(formData);
      setResult(prediction);
      setShowResult(true);

      // Save to localStorage
      const collegeRecord = {
        id: Date.now(),
        date: new Date().toISOString(),
        examType: formData.exam,
        rank: formData.rank,
        category: formData.category,
        branch: formData.branch,
        result: prediction,
      };
      const existingData = JSON.parse(localStorage.getItem("college_predictions") || "[]}");
      localStorage.setItem("college_predictions", JSON.stringify([collegeRecord, ...existingData].slice(0, 20)));

      // Save to Firestore
      if (auth.currentUser) {
        try {
          await addDoc(collection(db, "college_predictions"), {
            userId: auth.currentUser.uid,
            exam: formData.exam,
            rank: parseInt(formData.rank),
            category: formData.category,
            branch: formData.branch,
            createdAt: serverTimestamp(),
          });
        } catch (e) {
          console.log("Firestore save failed:", e);
        }
      }
    } catch (error) {
      console.error("Prediction error:", error);
      alert("Failed to predict. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      exam: "jee",
      rank: "",
      category: "General",
      branch: "CSE",
    });
    setResult(null);
    setShowResult(false);
    setSearchTerm("");
  };

  const getChanceColor = (chance) => {
    switch (chance) {
      case "Very High": return "text-green-600 bg-green-50";
      case "High": return "text-emerald-600 bg-emerald-50";
      case "Medium": return "text-yellow-600 bg-yellow-50";
      case "Low": return "text-orange-600 bg-orange-50";
      default: return "text-red-600 bg-red-50";
    }
  };

  const renderCollegeList = (colleges) => {
    if (colleges.length === 0) {
      return (
        <div className="text-gray-400 text-center py-8">
          No eligible colleges found for your criteria.
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {colleges.map((college, idx) => (
          <div key={idx} className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-start gap-4">
                  <div className="shrink-0">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 text-sm font-medium">
                      {idx + 1}
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800">{college.name}</h4>
                    <p className="text-sm text-gray-500 truncate">
                      {college.location}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {college.branch} � {college.exam.toUpperCase()}
                    </p>
                  </div>
                </div>
              </div>
              <div className="text-right space-y-2">
                <div className="flex items-center gap-2">
                  <span className={`${getChanceColor(college.chance)} px-3 py-1 rounded-full text-sm font-medium`}>
                    {college.chance}
                  </span>
                  <span className="text-xs text-gray-500">{college.percentage}%</span>
                </div>
                <p className="text-xs text-gray-400">
                  ?{college.avgPackage} LPA
                </p>
                {!college.eligible && (
                  <p className="text-xs text-red-500">
                    Rank {college.yourRank} is {'outside'}{' '}
                    [{college.minRank}-{college.maxRank}] range
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar user={user} />
      
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-6">
          <button onClick={() => navigate("/dashboard")} className="text-gray-500 hover:text-gray-700">
            ?+? Back
          </button>
          <h1 className="text-2xl font-bold text-gray-800">College Predictor</h1>
        </div>

        {!showResult ? (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <h2 className="text-xl font-semibold text-gray-800">Find Your Dream College</h2>
              <p className="text-gray-500 mt-2">
                Enter your rank to predict admission chances
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Exam Type
                  </label>
                  <select
                    name="exam"
                    value={formData.exam}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
                  >
                    {examOptions.map((exam) => (
                      <option key={exam.value} value={exam.value}>
                        {exam.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rank
                  </label>
                  <input
                    type="number"
                    name="rank"
                    value={formData.rank}
                    onChange={handleChange}
                    required
                    min="1"
                    placeholder="Enter your rank"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Branch
                  </label>
                  <select
                    name="branch"
                    value={formData.branch}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
                  >
                    {branches.map((branch) => (
                      <option key={branch.value} value={branch.value}>
                        {branch.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Search Colleges (optional)
                </label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by college name, location, or branch"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-lg font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all"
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
                  "Predict Colleges"
                )}
              </button>
            </form>
          </div>
        ) : (
          <div className="space-y-6 animate-fadeIn">
            <div className="bg-white rounded-xl shadow-lg p-6 text-center">
              <h3 className="text-xl font-semibold text-gray-800">Your Profile</h3>
              <div className="flex justify-center gap-8 mt-4">
                <div>
                  <p className="text-gray-500 text-sm">Exam</p>
                  <p className="text-lg font-semibold text-blue-600">{formData.exam.toUpperCase()}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Rank</p>
                  <p className="text-lg font-semibold text-green-600">{formData.rank}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Category</p>
                  <p className="text-lg font-semibold text-purple-600">{formData.category}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Branch</p>
                  <p className="text-lg font-semibold text-indigo-600">{formData.branch}</p>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Top {result.colleges.length} Matching Colleges
              </h3>
              <p className="text-gray-500 text-sm mb-4">
                Found {result.totalEligible} eligible colleges out of {result.totalConsidered} considered
              </p>
              {renderCollegeList(result.colleges)}
            </div>

            <div className="flex gap-4">
              <button
                onClick={handleReset}
                className="flex-1 bg-gray-800 hover:bg-gray-900 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all"
              >
                Predict Again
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

