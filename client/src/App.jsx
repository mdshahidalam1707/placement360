import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Predictor from "./pages/Predictor";
import CollegePredictor from "./pages/CollegePredictor";
import ResumeBuilder from "./pages/ResumeBuilder";
import ATSChecker from "./pages/ATSChecker";
import AdminDashboard from "./pages/AdminDashboard";
import AIChat from "./pages/AIChat";
import Jobs from "./pages/Jobs";
import PostProject from "./pages/PostProject";
import Marketplace from "./pages/Marketplace";
import ProjectDetails from "./pages/ProjectDetails";
import Profile from "./pages/Profile";
import Chat from "./pages/Chat";
import ChatNew from "./pages/ChatNew";
import Proposals from "./pages/Proposals";
import MyProjects from "./pages/MyProjects";
import MyApplications from "./pages/MyApplications";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (isMounted) {
        setUser(currentUser);
        setLoading(false);
      }
    }, (authError) => {
      if (isMounted) {
        console.log("Auth error:", authError);
        setLoading(false);
      }
    });

    const timeout = setTimeout(() => {
      if (isMounted) {
        setLoading(false);
      }
    }, 5000);

    return () => {
      isMounted = false;
      unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  const handlePredictionMade = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center p-8">
          <p className="text-red-600 mb-4">Something went wrong</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login user={user} />} />
        
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user}>
              <Dashboard user={user} refreshKey={refreshKey} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/predict"
          element={
            <ProtectedRoute user={user}>
              <Predictor user={user} onPredictionMade={handlePredictionMade} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/college"
          element={
            <ProtectedRoute user={user}>
              <CollegePredictor user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/resume"
          element={
            <ProtectedRoute user={user}>
              <ResumeBuilder user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/ats-checker"
          element={
            <ProtectedRoute user={user}>
              <ATSChecker user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/admin"
          element={
            <AdminRoute user={user}>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        
        <Route
          path="/ai-chat"
          element={
            <ProtectedRoute user={user}>
              <AIChat user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/jobs"
          element={
            <ProtectedRoute user={user}>
              <Jobs user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/add-project"
          element={
            <ProtectedRoute user={user}>
              <PostProject user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/marketplace"
          element={
            <ProtectedRoute user={user}>
              <Marketplace user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/project/:id"
          element={
            <ProtectedRoute user={user}>
              <ProjectDetails user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/profile"
          element={
            <ProtectedRoute user={user}>
              <Profile user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/chat"
          element={
            <ProtectedRoute user={user}>
              <Chat user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/chat/:projectId"
          element={
            <ProtectedRoute user={user}>
              <Chat user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/messages"
          element={
            <ProtectedRoute user={user}>
              <Chat user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/chat-new"
          element={
            <ProtectedRoute user={user}>
              <ChatNew user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/proposals"
          element={
            <ProtectedRoute user={user}>
              <Proposals user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/my-projects"
          element={
            <ProtectedRoute user={user}>
              <MyProjects user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route
          path="/my-applications"
          element={
            <ProtectedRoute user={user}>
              <MyApplications user={user} />
            </ProtectedRoute>
          }
        />
        
        <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
        <Route path="*" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
