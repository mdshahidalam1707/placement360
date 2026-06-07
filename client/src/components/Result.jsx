export default function Result({ result, predictorType, onReset }) {
  const getCategoryColor = (category) => {
    switch (category?.toLowerCase()) {
      case "dream":
        return "from-purple-500 to-indigo-600";
      case "average":
        return "from-green-500 to-teal-600";
      case "low":
        return "from-orange-500 to-yellow-500";
      default:
        return "from-gray-500 to-gray-600";
    }
  };

  const getChanceColor = (chance) => {
    switch (chance?.toLowerCase()) {
      case "high":
        return "text-green-600";
      case "medium":
        return "text-yellow-600";
      case "low":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const placementCompanies = [
    "Google", "Amazon", "Microsoft", "Meta", "Apple", "Netflix",
    "Adobe", "Goldman Sachs", "Flipkart", "Paytm", "TCS", "Wipro"
  ];

  const collegeData = [
    { name: "IIT Delhi", location: "Delhi", chances: "High", cutoff: "99.5+" },
    { name: "IIT Bombay", location: "Mumbai", chances: "Medium", cutoff: "99+" },
    { name: "IIT Madras", location: "Chennai", chances: "Medium", cutoff: "98.5+" },
    { name: "NIT Trichy", location: "Tamil Nadu", chances: "High", cutoff: "95+" },
    { name: "NIT Surathkal", location: "Karnataka", chances: "High", cutoff: "96+" },
    { name: "IIIT Hyderabad", location: "Telangana", chances: "High", cutoff: "99+" },
    { name: "BITS Pilani", location: "Rajasthan", chances: "Medium", cutoff: "95+" },
    { name: "VIT Vellore", location: "Tamil Nadu", chances: "High", cutoff: "90+" },
  ];

  const recommendations = [
    "Improve your Data Structures and Algorithms skills",
    "Add more internship experience to boost your profile",
    "Build more real-world projects for practical experience",
    "Practice mock interviews and aptitude tests regularly",
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {predictorType === "placement" ? "Placement Prediction" : "College Prediction"} Results
        </h2>
        <p className="text-gray-500 mt-1">Based on your profile analysis</p>
      </div>

      {predictorType === "placement" ? (
        <>
          {/* Placement Dashboard Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
              <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-2">
                Placement Probability
              </h3>
              <p className="text-5xl font-bold text-blue-600">
                {result?.probability || 78}%
              </p>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
              <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-2">
                Category
              </h3>
              <span className={`inline-block px-6 py-2 rounded-full text-white font-semibold text-lg bg-gradient-to-r ${getCategoryColor(result?.category)}`}>
                {result?.category || "Dream"}
              </span>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
              <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wide mb-2">
                Expected Salary
              </h3>
              <p className="text-3xl font-bold text-green-600">
                ₹{result?.salary || "8-15"} LPA
              </p>
            </div>
          </div>

          {/* Company Suggestions */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Potential Recruiters</h3>
            <div className="flex flex-wrap gap-2">
              {placementCompanies.slice(0, 8).map((company, index) => (
                <span
                  key={index}
                  className="px-4 py-2 bg-blue-100 text-blue-700 font-medium rounded-full text-sm hover:bg-blue-200 transition-colors cursor-default"
                >
                  {company}
                </span>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Recommendations</h3>
            <ul className="space-y-3">
              {recommendations.map((rec, index) => (
                <li key={index} className="flex items-start">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-3 mt-0.5">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span className="text-gray-600">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : (
        <>
          {/* College Results */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Predicted Colleges</h3>
            <div className="space-y-4">
              {collegeData.map((college, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">{college.name}</h4>
                      <p className="text-sm text-gray-500">{college.location}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${getChanceColor(college.chances)}`}>
                      {college.chances} Chance
                    </p>
                    <p className="text-xs text-gray-400">Cutoff: {college.cutoff}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cutoff Insights */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Admission Insights</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 bg-green-50 rounded-xl">
                <h4 className="font-semibold text-green-800 mb-2">Your Strengths</h4>
                <ul className="text-sm text-green-700 space-y-1">
                  <li>✓ Strong academic performance</li>
                  <li>✓ Good entrance exam score</li>
                  <li>✓ Eligible for top institutes</li>
                </ul>
              </div>
              <div className="p-4 bg-yellow-50 rounded-xl">
                <h4 className="font-semibold text-yellow-800 mb-2">Key Insights</h4>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Consider improving JEE score</li>
                  <li>• Explore state-level quotas</li>
                  <li>• Apply to multiple rounds</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Predict Again Button */}
      <button
        onClick={onReset}
        className="w-full bg-gray-800 hover:bg-gray-900 text-white text-lg font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
      >
        Predict Again
      </button>
    </div>
  );
}
