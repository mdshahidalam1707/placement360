import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function MyApplications({ user }) {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = () => {
    try {
      const myApps = JSON.parse(localStorage.getItem("myApplications") || "[]");
      setApplications(myApps);
    } catch (error) {
      console.error("Error loading applications:", error);
    }
    setLoading(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-700";
      case "accepted": return "bg-green-100 text-green-700";
      case "rejected": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col">
        <Navbar user={user} />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Navbar user={user} />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Applications</h1>
          <p className="text-gray-600 mt-1">Projects you've applied to</p>
        </div>

        {applications.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No applications yet</h3>
            <p className="text-gray-500 mb-6">Browse projects and apply to get started</p>
            <button
              onClick={() => navigate("/marketplace")}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700"
            >
              Browse Projects
            </button>
          </div>
        ) : (
          <div className="grid gap-6">
            {applications.map(app => (
              <div
                key={app.id}
                className={`bg-white rounded-xl shadow-md p-6 border-t-4 ${
                  app.status === "accepted" ? "border-green-500" : 
                  app.status === "rejected" ? "border-red-500" : "border-yellow-500"
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">{app.projectTitle}</h3>
                    <p className="text-gray-500 text-sm mt-1">{app.message?.substring(0, 100)}...</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(app.status)}`}>
                    {app.status === "pending" ? "Pending" : app.status === "accepted" ? "Accepted" : "Rejected"}
                  </span>
                </div>

                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex gap-4">
                    {app.proposedPrice && <span>Your Price: ₹{app.proposedPrice}</span>}
                  </div>
                  <span>{new Date(app.createdAt).toLocaleDateString()}</span>
                </div>

                {app.status === "accepted" && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => navigate(`/chat/${app.projectId}`)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Message Client
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}