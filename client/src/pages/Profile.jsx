import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const SKILLS_OPTIONS = [
  "React", "Vue", "Angular", "Node.js", "Express", "Python", "Django", "Flask",
  "Java", "Spring", "Go", "Rust", "C++", "C#", "PHP", "Laravel",
  "MongoDB", "MySQL", "PostgreSQL", "Firebase", "AWS", "Azure", "GCP",
  "Docker", "Kubernetes", "GraphQL", "REST API", "Machine Learning", "TensorFlow",
  "Flutter", "React Native", "Swift", "Kotlin", "UI/UX Design", "Figma"
];

const EXPERIENCE_LEVELS = [
  { value: "beginner", label: "Beginner (0-1 years)", min: 1000, max: 5000 },
  { value: "intermediate", label: "Intermediate (1-2 years)", min: 5000, max: 15000 },
  { value: "advanced", label: "Advanced (2-5 years)", min: 15000, max: 50000 },
  { value: "expert", label: "Expert (5+ years)", min: 50000, max: 200000 },
];

export default function Profile({ user }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    name: "",
    skills: [],
    experience: "beginner",
    minPrice: 1000,
    maxPrice: 5000,
    bio: "",
    available: true,
  });

  useEffect(() => {
    loadProfile();
  }, [user]);

  const loadProfile = () => {
    setLoading(true);
    try {
      const key = `profile_${user?.uid}`;
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved) {
        setProfile(saved);
      } else if (user?.displayName) {
        setProfile(prev => ({ ...prev, name: user.displayName }));
      }
    } catch (error) {
      console.error("Error loading profile:", error);
    }
    setLoading(false);
  };

  const handleSkillToggle = (skill) => {
    setProfile(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const key = `profile_${user.uid}`;
      localStorage.setItem(key, JSON.stringify(profile));
      
      // Also save as global profile
      localStorage.setItem("userProfile", JSON.stringify(profile));
      
      alert("Profile saved successfully!");
    } catch (error) {
      console.error("Error saving profile:", error);
      alert("Failed to save profile");
    }
    setSaving(false);
  };

  const handleExperienceChange = (level) => {
    const exp = EXPERIENCE_LEVELS.find(e => e.value === level);
    if (exp) {
      setProfile(prev => ({
        ...prev,
        experience: level,
        minPrice: exp.min,
        maxPrice: exp.max
      }));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar user={user} />
        <div className="flex items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar user={user} />

      <main className="max-w-4xl mx-auto px-4 py-10">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Developer Profile</h1>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
              <textarea
                value={profile.bio}
                onChange={(e) => setProfile(prev => ({ ...prev, bio: e.target.value }))}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Tell us about yourself..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Experience Level</label>
              <select
                value={profile.experience}
                onChange={(e) => handleExperienceChange(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {EXPERIENCE_LEVELS.map(level => (
                  <option key={level.value} value={level.value}>{level.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Skills</label>
              <div className="flex flex-wrap gap-2">
                {SKILLS_OPTIONS.map(skill => (
                  <button
                    key={skill}
                    onClick={() => handleSkillToggle(skill)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      profile.skills.includes(skill)
                        ? "bg-blue-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hourly Rate (₹)</label>
              <div className="flex items-center gap-4">
                <span className="text-gray-500">₹{profile.minPrice}</span>
                <input
                  type="range"
                  min="1000"
                  max="100000"
                  step="500"
                  value={profile.minPrice}
                  onChange={(e) => setProfile(prev => ({ 
                    ...prev, 
                    minPrice: parseInt(e.target.value),
                    maxPrice: Math.max(prev.maxPrice, parseInt(e.target.value) + 1000)
                  }))}
                  className="flex-1"
                />
                <span className="text-gray-500">₹{profile.maxPrice}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="checkbox"
                id="available"
                checked={profile.available}
                onChange={(e) => setProfile(prev => ({ ...prev, available: e.target.checked }))}
                className="w-5 h-5 text-blue-600 rounded"
              />
              <label htmlFor="available" className="text-gray-700">Available for work</label>
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Profile"}
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}