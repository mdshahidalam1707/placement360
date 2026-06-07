import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

export default function Dashboard({ user, refreshKey = 0 }) {
  const navigate = useNavigate();
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadPredictions = () => {
    if (!user) {
      console.log("No user, returning");
      return;
    }
    
    setLoading(true);
    console.log("Loading predictions for user:", user.uid);
    
    // Use localStorage only for now
    try {
      const localData = JSON.parse(localStorage.getItem("predictions") || "[]");
      const userData = localData.filter(p => p.formData && p.result);
      console.log("Loaded from localStorage:", userData);
      setPredictions(userData);
    } catch (error) {
      console.error("Error loading from localStorage:", error);
      setPredictions([]);
    }
    setLoading(false);
  };

  const deletePrediction = async (predId) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this prediction?");
    if (!confirmDelete) return;

    try {
      // Delete from localStorage only
      const localData = JSON.parse(localStorage.getItem("predictions") || "[]");
      const updatedLocal = localData.filter(p => p.id !== predId);
      localStorage.setItem("predictions", JSON.stringify(updatedLocal));

      // Update state
      setPredictions(prev => prev.filter(p => p.id !== predId));
      
      alert("Prediction deleted successfully!");
    } catch (error) {
      console.error("Error deleting prediction:", error);
      alert("Failed to delete prediction.");
    }
  };

  useEffect(() => {
    loadPredictions();
  }, [user, refreshKey]);

  const latestPrediction = predictions[0];
  const avgScore = predictions.length > 0
    ? Math.round(predictions.reduce((acc, p) => acc + (p.probability || p.result?.probability || 0), 0) / predictions.length)
    : 0;

  const features = [
    {
      title: "Project Marketplace",
      description: "Find freelance projects or hire developers",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
      color: "bg-cyan-100 text-cyan-600",
      path: "/marketplace",
    },
    {
      title: "Placement Predictor",
      description: "Predict your placement chances based on your profile",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
      color: "bg-blue-100 text-blue-600",
      path: "/predict",
    },
    {
      title: "College Predictor",
      description: "Find best colleges based on JEE, GATE, CUET scores",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
      color: "bg-purple-100 text-purple-600",
      path: "/college",
    },
    {
      title: "Resume Builder",
      description: "Create a professional resume in minutes",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: "bg-green-100 text-green-600",
      path: "/resume",
    },
    {
      title: "ATS Resume Checker",
      description: "Check your resume ATS score and get improvements",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: "bg-orange-100 text-orange-600",
      path: "/ats-checker",
    },
    {
      title: "Job Recommendations",
      description: "Find jobs that match your skills and profile",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
      color: "bg-teal-100 text-teal-600",
      path: "/jobs",
    },
    {
      title: "AI Career Assistant",
      description: "Get instant career guidance and advice from AI",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      ),
      color: "bg-indigo-100 text-indigo-600",
      path: "/ai-chat",
    },
    {
      title: "PDF Report Generator",
      description: "Download your placement prediction as PDF",
      icon: (
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
      color: "bg-red-100 text-red-600",
      path: "/predict",
    },
  ];

  const barData = {
    labels: ["DSA", "Projects", "Internships", "Skills", "CGPA"],
    datasets: [
      {
        label: "Your Score",
        data: latestPrediction ? [
          Math.min(100, (latestPrediction.projects || latestPrediction.formData?.projects || 0) * 25),
          Math.min(100, (latestPrediction.projects || latestPrediction.formData?.projects || 0) * 30),
          Math.min(100, (latestPrediction.internships || latestPrediction.formData?.internships || 0) * 40),
          Math.min(100, (latestPrediction.skillsCount || latestPrediction.formData?.skills?.split(",").filter(Boolean).length || 0) * 20),
          Math.min(100, (latestPrediction.cgpa || latestPrediction.formData?.cgpa || 0) * 10),
        ] : [0, 0, 0, 0, 0],
        backgroundColor: "rgba(59, 130, 246, 0.8)",
        borderColor: "rgba(59, 130, 246, 1)",
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: { color: "rgba(0,0,0,0.05)" },
      },
      x: {
        grid: { display: false },
      },
    },
  };

  const pieData = {
    labels: ["Dream", "Average", "Low"],
    datasets: [
      {
        data: predictions.length > 0
          ? [
              predictions.filter(p => (p.category || p.result?.category) === "Dream").length,
              predictions.filter(p => (p.category || p.result?.category) === "Average").length,
              predictions.filter(p => (p.category || p.result?.category) === "Low").length,
            ]
          : [1, 0, 0],
        backgroundColor: [
          "rgba(147, 51, 234, 0.8)",
          "rgba(16, 185, 129, 0.8)",
          "rgba(245, 158, 11, 0.8)",
        ],
        borderColor: [
          "rgba(147, 51, 234, 1)",
          "rgba(16, 185, 129, 1)",
          "rgba(245, 158, 11, 1)",
        ],
        borderWidth: 2,
      },
    ],
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: { padding: 20, usePointStyle: true },
      },
    },
    cutout: "60%",
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getCategoryColor = (category) => {
    switch (category?.toLowerCase()) {
      case "dream": return "bg-purple-100 text-purple-700";
      case "average": return "bg-green-100 text-green-700";
      case "low": return "bg-yellow-100 text-yellow-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar user={user} />
        <main className="max-w-6xl mx-auto px-4 py-20 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-500">Loading predictions...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar user={user} />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">Welcome Back, <span className="text-blue-600">{user?.displayName || user?.email?.split('@')[0] || 'User'}</span></h1>
          <p className="text-gray-500 mt-1">Track your placement progress</p>
        </div>

        <h2 className="text-xl font-semibold text-gray-800 mb-4">Explore Features</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {features.map((feature, index) => (
            <div
              key={index}
              onClick={() => navigate(feature.path)}
              className="bg-white rounded-xl shadow-lg p-6 cursor-pointer hover:shadow-xl hover:transform hover:scale-[1.02] transition-all duration-200"
            >
              <div className={`w-14 h-14 rounded-xl ${feature.color} flex items-center justify-center mb-4`}>
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-800">{feature.title}</h3>
              <p className="text-gray-500 text-sm mt-2">{feature.description}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-4">
            <p className="text-gray-500 text-sm font-medium">Latest Placement Score</p>
            <p className="text-3xl font-bold text-blue-600 mt-2">
              {latestPrediction ? `${latestPrediction.probability || latestPrediction.result?.probability}%` : "No data"}
            </p>
            <p className="text-xs text-gray-400 mt-1">Based on your latest prediction</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4">
            <p className="text-gray-500 text-sm font-medium">Category</p>
            <div className="mt-2">
              {latestPrediction ? (
                <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-semibold ${getCategoryColor(latestPrediction.category || latestPrediction.result?.category)}`}>
                  {latestPrediction.category || latestPrediction.result?.category}
                </span>
              ) : (
                <span className="text-gray-400">No data</span>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-1">Current placement tier</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4">
            <p className="text-gray-500 text-sm font-medium">Expected Salary</p>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {latestPrediction ? `₹${latestPrediction.salary || latestPrediction.result?.salary} LPA` : "No data"}
            </p>
            <p className="text-xs text-gray-400 mt-1">Based on your profile</p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Skill Analysis</h3>
            <div className="h-64">
              <Bar data={barData} options={barOptions} />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Placement Distribution</h3>
            <div className="h-64">
              <Doughnut data={pieData} options={pieOptions} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Prediction History</h3>
            <button
              onClick={() => navigate("/predict")}
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              + New Prediction
            </button>
          </div>

          {predictions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">CGPA</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Branch</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Score</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Category</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Salary</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {predictions.slice(0, 10).map((pred) => (
                    <tr key={pred.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {formatDate(pred.createdAt || pred.date)}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {pred.cgpa || pred.formData?.cgpa}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-600">
                        {pred.branch || pred.formData?.branch}
                      </td>
                      <td className="py-3 px-4 text-sm font-semibold text-blue-600">
                        {pred.probability || pred.result?.probability}%
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(pred.category || pred.result?.category)}`}>
                          {pred.category || pred.result?.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-green-600">
                        ₹{pred.salary || pred.result?.salary} LPA
                      </td>
                      <td className="py-3 px-4">
                        <button
                          onClick={() => deletePrediction(pred.id)}
                          className="text-red-500 hover:text-red-700 text-sm font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400">
              <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <p>No predictions yet</p>
              <button
                onClick={() => navigate("/predict")}
                className="mt-4 text-blue-600 hover:text-blue-700 font-medium"
              >
                Make your first prediction →
              </button>
            </div>
          )}
        </div>

        {predictions.length > 1 && (
          <div className="mt-6 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">Your Average Score</h3>
                <p className="text-sm opacity-90">Based on {predictions.length} predictions</p>
              </div>
              <div className="text-4xl font-bold">{avgScore}%</div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
