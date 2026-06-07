import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const CATEGORY_LABELS = {
  web: "Web Development",
  mobile: "Mobile App",
  data: "Data Science/ML",
  design: "UI/UX Design",
  desktop: "Desktop Application",
  other: "Other",
};

export default function ProjectDetails({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [application, setApplication] = useState({
    proposal: "",
    timeline: "",
    portfolio: "",
    proposedPrice: "",
  });

  useEffect(() => {
    loadProject();
    checkApplication();
  }, [id, user]);

  const loadProject = () => {
    try {
      // Try marketplace first
      const marketplace = JSON.parse(localStorage.getItem("marketplaceProjects") || "[]");
      let found = marketplace.find(p => p.id === id);
      
      if (!found) {
        // Try myProjects
        const myProjects = JSON.parse(localStorage.getItem("myProjects") || "[]");
        found = myProjects.find(p => p.id === id);
      }
      
      if (found) {
        setProject(found);
      } else {
        alert("Project not found");
        navigate("/marketplace");
      }
    } catch (error) {
      console.error("Error loading project:", error);
    }
    setLoading(false);
  };

  const checkApplication = () => {
    try {
      const myApps = JSON.parse(localStorage.getItem("myApplications") || "[]");
      const applied = myApps.find(app => app.projectId === id);
      setHasApplied(!!applied);
    } catch (error) {
      console.error("Error checking application:", error);
    }
  };

  const handleApply = (e) => {
    e.preventDefault();
    setApplying(true);

    try {
      const appData = {
        id: `app_${Date.now()}`,
        projectId: id,
        projectTitle: project.title,
        developerId: user.uid,
        developerName: user?.displayName || user?.email?.split("@")[0] || "Anonymous",
        developerEmail: user?.email,
        message: application.proposal,
        timeline: application.timeline,
        portfolio: application.portfolio,
        proposedPrice: application.proposedPrice || project.budget,
        status: "pending",
        createdAt: new Date().toISOString(),
      };

      // Save to myApplications
      const myApps = JSON.parse(localStorage.getItem("myApplications") || "[]");
      myApps.unshift(appData);
      localStorage.setItem("myApplications", JSON.stringify(myApps));

      setHasApplied(true);
      alert("Application submitted successfully!");
      navigate("/my-applications");
    } catch (error) {
      console.error("Error applying:", error);
      alert("Failed to apply. Please try again.");
    }

    setApplying(false);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "open": return "bg-green-100 text-green-700";
      case "in-progress": return "bg-yellow-100 text-yellow-700";
      case "completed": return "bg-blue-100 text-blue-700";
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

  if (!project) return null;

  const isOwner = project.userId === user?.uid;

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Navbar user={user} />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-10">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="flex justify-between items-start mb-6">
            <div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(project.status)}`}>
                {project.status === "open" ? "Open" : project.status === "in-progress" ? "In Progress" : "Completed"}
              </span>
              <h1 className="text-3xl font-bold text-gray-900 mt-3">{project.title}</h1>
              <p className="text-gray-500 mt-1">Posted by {project.userName}</p>
            </div>
            {project.budget && (
              <div className="text-right">
                <p className="text-sm text-gray-500">Budget</p>
                <p className="text-2xl font-bold text-green-600">₹{project.budget}</p>
              </div>
            )}
          </div>

          {project.category && (
            <div className="mb-6">
              <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm">
                {CATEGORY_LABELS[project.category] || project.category}
              </span>
            </div>
          )}

          <div className="prose max-w-none mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-3">Description</h2>
            <p className="text-gray-600">{project.description}</p>

            {project.requirements && (
              <>
                <h2 className="text-xl font-semibold text-gray-800 mt-6 mb-3">Requirements</h2>
                <p className="text-gray-600">{project.requirements}</p>
              </>
            )}

            {project.timeline && (
              <div className="mt-4 text-gray-500">
                <strong>Timeline:</strong> {project.timeline}
              </div>
            )}
          </div>

          {!isOwner && !hasApplied && (
            <div className="border-t pt-8 mt-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-6">Apply for this Project</h2>
              <form onSubmit={handleApply} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Your Proposal</label>
                  <textarea
                    value={application.proposal}
                    onChange={(e) => setApplication({ ...application, proposal: e.target.value })}
                    required
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe your approach and why you're the best fit..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Timeline</label>
                    <input
                      type="text"
                      value={application.timeline}
                      onChange={(e) => setApplication({ ...application, timeline: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="e.g., 1 week"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Your Price (₹)</label>
                    <input
                      type="number"
                      value={application.proposedPrice}
                      onChange={(e) => setApplication({ ...application, proposedPrice: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder={project.budget || "Your price"}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Portfolio Link</label>
                  <input
                    type="url"
                    value={application.portfolio}
                    onChange={(e) => setApplication({ ...application, portfolio: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="https://yourportfolio.com"
                  />
                </div>

                <button
                  type="submit"
                  disabled={applying}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50"
                >
                  {applying ? "Submitting..." : "Submit Application"}
                </button>
              </form>
            </div>
          )}

          {!isOwner && hasApplied && (
            <div className="border-t pt-8 mt-8">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                <p className="text-yellow-800 font-medium">You have already applied to this project</p>
                <button
                  onClick={() => navigate("/my-applications")}
                  className="mt-2 text-blue-600 hover:underline"
                >
                  View your applications
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}