import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import Notifications from "./Notifications";

const ADMIN_EMAILS = ["mdshahidalam004@gmail.com"];

export default function Navbar({ user }) {
  const navigate = useNavigate();
  const isAdmin = user && ADMIN_EMAILS.includes(user.email);
  const [showDropdown, setShowDropdown] = useState(null);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/login");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const handleMenuClick = (menu) => {
    if (showDropdown === menu) {
      setShowDropdown(null);
    } else {
      setShowDropdown(menu);
    }
  };

  return (
    <nav className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div 
            className="flex items-center cursor-pointer" 
            onClick={() => navigate("/dashboard")}
          >
            <span className="text-2xl font-bold text-gray-800">
              Placement<span className="text-blue-600">360</span>
            </span>
          </div>

          {user && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate("/dashboard")}
                className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 rounded-lg transition-all"
              >
                🏠 Home
              </button>

              <div className="relative">
                <button
                  onClick={() => handleMenuClick("client")}
                  className="px-3 py-2 text-sm font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1"
                >
                  Client (Student) 👤
                </button>
                {showDropdown === "client" && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                    <button
                      onClick={() => { navigate("/add-project"); setShowDropdown(null); }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                    >
                      ➕ Post New Project
                    </button>
                    <button
                      onClick={() => { navigate("/proposals"); setShowDropdown(null); }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                    >
                      📋 View Proposals
                    </button>
                    <button
                      onClick={() => { navigate("/my-projects"); setShowDropdown(null); }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                    >
                      📁 My Projects
                    </button>
                    <button
                      onClick={() => { navigate("/messages"); setShowDropdown(null); }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                    >
                      💬 Messages
                    </button>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => handleMenuClick("developer")}
                  className="px-3 py-2 text-sm font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1"
                >
                  Developer 💻
                </button>
                {showDropdown === "developer" && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                    <button
                      onClick={() => { navigate("/marketplace"); setShowDropdown(null); }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                    >
                      🛒 Browse Projects
                    </button>
                    <button
                      onClick={() => { navigate("/profile"); setShowDropdown(null); }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                    >
                      👤 My Profile
                    </button>
                    <button
                      onClick={() => { navigate("/my-applications"); setShowDropdown(null); }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                    >
                      📝 My Applications
                    </button>
                  </div>
                )}
              </div>

              <div className="relative">
                <button
                  onClick={() => handleMenuClick("career")}
                  className="px-3 py-2 text-sm font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-1"
                >
                  Career 🎯
                </button>
                {showDropdown === "career" && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-50">
                    <button
                      onClick={() => { navigate("/ai-chat"); setShowDropdown(null); }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                    >
                      🤖 AI Assistant
                    </button>
                    <button
                      onClick={() => { navigate("/jobs"); setShowDropdown(null); }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                    >
                      💼 Job Recommendations
                    </button>
                    <button
                      onClick={() => { navigate("/predict"); setShowDropdown(null); }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                    >
                      📊 Placement Predictor
                    </button>
                    <button
                      onClick={() => { navigate("/college"); setShowDropdown(null); }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                    >
                      🎓 College Predictor
                    </button>
                    <button
                      onClick={() => { navigate("/resume"); setShowDropdown(null); }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                    >
                      📄 Resume Builder
                    </button>
                    <button
                      onClick={() => { navigate("/ats-checker"); setShowDropdown(null); }}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-blue-50"
                    >
                      ✅ ATS Checker
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 ml-2">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt="Profile"
                    className="w-8 h-8 rounded-full object-cover border-2 border-blue-500"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold">
                    {user.displayName?.charAt(0) || user.email?.charAt(0)}
                  </div>
                )}
                <button
                  onClick={handleLogout}
                  className="px-3 py-2 text-sm font-medium text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                >
                  Logout
                </button>
                <Notifications user={user} />
                {isAdmin && (
                  <button
                    onClick={() => navigate("/admin")}
                    className="px-3 py-2 text-sm font-medium text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-lg transition-colors"
                  >
                    Admin
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
