import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const CATEGORIES = [
  { value: "all", label: "All Categories" },
  { value: "web", label: "Web Development" },
  { value: "mobile", label: "Mobile App" },
  { value: "data", label: "Data Science/ML" },
  { value: "design", label: "UI/UX Design" },
  { value: "desktop", label: "Desktop Application" },
  { value: "other", label: "Other" },
];

const CATEGORY_LABELS = {
  web: "Web Development",
  mobile: "Mobile App",
  data: "Data Science/ML",
  design: "UI/UX Design",
  desktop: "Desktop Application",
  other: "Other",
};

const CATEGORY_COLORS = {
  web: "from-blue-500 to-blue-600",
  mobile: "from-purple-500 to-purple-600",
  data: "from-green-500 to-green-600",
  design: "from-pink-500 to-pink-600",
  desktop: "from-orange-500 to-orange-600",
  other: "from-gray-500 to-gray-600",
};

export default function Marketplace({ user }) {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: "all",
    search: "",
  });

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = () => {
    try {
      const localProjects = JSON.parse(localStorage.getItem("marketplaceProjects") || "[]");
      setProjects(localProjects);
    } catch (error) {
      console.error("Error loading projects:", error);
      setProjects([]);
    }
    setLoading(false);
  };

  const filteredProjects = projects.filter(project => {
    if (filters.category !== "all" && project.category !== filters.category) return false;
    if (filters.search && !project.title?.toLowerCase().includes(filters.search.toLowerCase()) &&
        !project.description?.toLowerCase().includes(filters.search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col">
      <Navbar user={user} />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-10">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-1.5 rounded-full text-sm font-medium mb-4">
            <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
            Freelance Projects Platform
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Project <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Marketplace</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Find exciting projects or post your own. Connect with talented developers and bring your ideas to life.
          </p>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl border border-white/50 p-4 mb-10">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search projects by title or description..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-full pl-12 pr-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all outline-none"
              />
            </div>
            <select
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="px-5 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition-all outline-none cursor-pointer"
            >
              {CATEGORIES.map(cat => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
            <button
              onClick={() => navigate("/add-project")}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25 hover:shadow-xl transition-all duration-300 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Post Project
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-200 rounded-full"></div>
              <div className="absolute top-0 left-0 w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="text-gray-500 mt-6 text-lg">Loading amazing projects...</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
              <svg className="w-16 h-16 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">No projects yet</h3>
            <p className="text-gray-500 mb-8 max-w-md mx-auto">
              Be the first to post a project and start connecting with talented developers!
            </p>
            <button
              onClick={() => navigate("/add-project")}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/25 hover:shadow-xl transition-all duration-300"
            >
              Post Your First Project
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                Showing <span className="font-semibold text-gray-900">{filteredProjects.length}</span> projects
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project, index) => (
                <div
                  key={project.id}
                  onClick={() => navigate(`/project/${project.id}`)}
                  className="group bg-white rounded-2xl shadow-sm hover:shadow-2xl border border-gray-100 hover:border-blue-200 transition-all duration-300 cursor-pointer overflow-hidden"
                >
                  <div className="h-2 bg-gradient-to-r from-blue-500 to-indigo-500 group-hover:h-3 transition-all duration-300"></div>
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <span className={`px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-r ${CATEGORY_COLORS[project.category] || CATEGORY_COLORS.other}`}>
                        {CATEGORY_LABELS[project.category] || project.category}
                      </span>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        project.status === "open" 
                          ? "bg-green-100 text-green-700" 
                          : "bg-gray-100 text-gray-600"
                      }`}>
                        {project.status === "open" ? "● Open" : "○ Closed"}
                      </span>
                    </div>

                    <h3 className="font-bold text-xl text-gray-900 mb-3 group-hover:text-blue-600 transition-colors line-clamp-2">
                      {project.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-5 line-clamp-3 leading-relaxed">
                      {project.description}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Budget</p>
                        <p className="text-xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
                          ₹{project.budget}
                        </p>
                      </div>
                      <button className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200">
                        Apply Now
                      </button>
                    </div>

                    {project.createdAt?.toDate && (
                      <p className="text-xs text-gray-400 mt-4 text-center">
                        Posted {project.createdAt.toDate().toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}