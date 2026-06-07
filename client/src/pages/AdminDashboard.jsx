import { useState, useEffect } from "react";
import { collection, getDocs, addDoc, deleteDoc, doc, query, orderBy } from "firebase/firestore";
import { db, auth } from "../firebase";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPredictions: 0,
    totalATS: 0,
    avgPredictionScore: 0,
    avgATSScore: 0,
    mostCommonRole: "N/A",
  });
  const [predictions, setPredictions] = useState([]);
  const [atsResults, setAtsResults] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);

  const [showAddCompany, setShowAddCompany] = useState(false);
  const [newCompany, setNewCompany] = useState({
    name: "",
    minCGPA: "",
    requiredSkills: "",
    salary: "",
    category: "Dream",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const predictionsSnap = await getDocs(query(collection(db, "predictions"), orderBy("createdAt", "desc")));
      const predictionsData = predictionsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPredictions(predictionsData);

      const atsSnap = await getDocs(query(collection(db, "ats_results"), orderBy("createdAt", "desc")));
      const atsData = atsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAtsResults(atsData);

      const companiesSnap = await getDocs(collection(db, "companies"));
      const companiesData = companiesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCompanies(companiesData);

      const usersSnap = await getDocs(collection(db, "users"));
      const usersData = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsers(usersData);

      const avgPredScore = predictionsData.length > 0
        ? Math.round(predictionsData.reduce((sum, p) => sum + (p.probability || 0), 0) / predictionsData.length)
        : 0;

      const avgATS = atsData.length > 0
        ? Math.round(atsData.reduce((sum, a) => sum + (a.score || 0), 0) / atsData.length)
        : 0;

      const roleCounts = {};
      atsData.forEach(a => {
        const role = a.jobRole || "Other";
        roleCounts[role] = (roleCounts[role] || 0) + 1;
      });
      const mostCommon = Object.entries(roleCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";

      setStats({
        totalUsers: usersData.length || predictionsData.length,
        totalPredictions: predictionsData.length,
        totalATS: atsData.length,
        avgPredictionScore: avgPredScore,
        avgATSScore: avgATS,
        mostCommonRole: mostCommon,
      });
    } catch (err) {
      console.error("Error fetching data:", err);
    }
    setLoading(false);
  };

  const handleAddCompany = async (e) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, "companies"), {
        name: newCompany.name,
        minCGPA: parseFloat(newCompany.minCGPA) || 7,
        requiredSkills: newCompany.requiredSkills.split(",").map(s => s.trim()).filter(Boolean),
        salary: newCompany.salary,
        category: newCompany.category,
        logo: newCompany.name.charAt(0).toUpperCase(),
        location: "India",
        hiringProcess: "To be updated",
      });
      setShowAddCompany(false);
      setNewCompany({ name: "", minCGPA: "", requiredSkills: "", salary: "", category: "Dream" });
      fetchData();
      alert("Company added successfully!");
    } catch (err) {
      console.error("Error adding company:", err);
      alert("Failed to add company");
    }
  };

  const handleDeleteCompany = async (id) => {
    if (window.confirm("Are you sure you want to delete this company?")) {
      try {
        await deleteDoc(doc(db, "companies", id));
        fetchData();
      } catch (err) {
        console.error("Error deleting company:", err);
      }
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  const getPredictionsByMonth = () => {
    const months = {};
    predictions.forEach(p => {
      if (p.createdAt?.toDate) {
        const date = p.createdAt.toDate();
        const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
        months[key] = (months[key] || 0) + 1;
      }
    });
    return Object.entries(months).map(([month, count]) => ({ month, count })).slice(-6);
  };

  const getRoleDistribution = () => {
    const roleCounts = {};
    atsResults.forEach(a => {
      const role = a.jobRole || "Other";
      roleCounts[role] = (roleCounts[role] || 0) + 1;
    });
    return Object.entries(roleCounts).map(([name, value]) => ({ name, value }));
  };

  const SidebarItem = ({ icon, label, section }) => (
    <button
      onClick={() => setActiveSection(section)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
        activeSection === section
          ? "bg-blue-600 text-white"
          : "text-gray-300 hover:bg-gray-800"
      }`}
    >
      <span className="text-lg">{icon}</span>
      <span>{label}</span>
    </button>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex">
      <aside className="w-64 bg-gray-900 text-white p-4 flex flex-col">
        <div className="text-2xl font-bold text-blue-400 mb-8 px-4">
          Admin<span className="text-white">360</span>
        </div>
        <nav className="flex-1 space-y-2">
          <SidebarItem icon="📊" label="Dashboard" section="dashboard" />
          <SidebarItem icon="👥" label="Users" section="users" />
          <SidebarItem icon="📈" label="Predictions" section="predictions" />
          <SidebarItem icon="📄" label="ATS Results" section="ats" />
          <SidebarItem icon="🏢" label="Companies" section="companies" />
        </nav>
        <button
          onClick={handleLogout}
          className="mt-4 flex items-center gap-2 px-4 py-3 rounded-lg bg-red-600 hover:bg-red-700 transition-colors"
        >
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </aside>

      <main className="flex-1 p-8 overflow-auto">
        {activeSection === "dashboard" && (
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-blue-500">
                <p className="text-gray-500 text-sm">Total Users</p>
                <p className="text-3xl font-bold text-gray-800">{stats.totalUsers}</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-green-500">
                <p className="text-gray-500 text-sm">Total Predictions</p>
                <p className="text-3xl font-bold text-gray-800">{stats.totalPredictions}</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-purple-500">
                <p className="text-gray-500 text-sm">Avg Prediction Score</p>
                <p className="text-3xl font-bold text-gray-800">{stats.avgPredictionScore}%</p>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-6 border-l-4 border-orange-500">
                <p className="text-gray-500 text-sm">Avg ATS Score</p>
                <p className="text-3xl font-bold text-gray-800">{stats.avgATSScore}%</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Predictions Over Time</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={getPredictionsByMonth()}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="count" stroke="#3B82F6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-semibold mb-4">Job Roles Distribution</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={getRoleDistribution()}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {getRoleDistribution().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-semibold mb-4">Most Common Job Role</h3>
              <p className="text-2xl font-bold text-blue-600">{stats.mostCommonRole}</p>
              <p className="text-gray-500 text-sm mt-1">{atsResults.length} total ATS results</p>
            </div>
          </div>
        )}

        {activeSection === "users" && (
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Users</h1>
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan="3" className="px-6 py-4 text-center text-gray-500">No users found</td>
                    </tr>
                  ) : (
                    users.map(user => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-gray-800">{user.name || "N/A"}</td>
                        <td className="px-6 py-4 text-gray-600">{user.email || "N/A"}</td>
                        <td className="px-6 py-4 text-gray-500">
                          {user.createdAt?.toDate ? user.createdAt.toDate().toLocaleDateString() : "N/A"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSection === "predictions" && (
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Predictions</h1>
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">CGPA</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Branch</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Probability</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {predictions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-4 text-center text-gray-500">No predictions found</td>
                    </tr>
                  ) : (
                    predictions.map(p => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-gray-800">{p.userId || "N/A"}</td>
                        <td className="px-6 py-4 text-gray-600">{p.cgpa}</td>
                        <td className="px-6 py-4 text-gray-600">{p.branch}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-sm font-medium ${
                            p.probability >= 75 ? "bg-green-100 text-green-800" :
                            p.probability >= 50 ? "bg-yellow-100 text-yellow-800" :
                            "bg-red-100 text-red-800"
                          }`}>
                            {p.probability}%
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-600">{p.category}</td>
                        <td className="px-6 py-4 text-gray-500">
                          {p.createdAt?.toDate ? p.createdAt.toDate().toLocaleDateString() : "N/A"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSection === "ats" && (
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-8">ATS Results</h1>
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Job Role</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Matched Keywords</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {atsResults.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-4 text-center text-gray-500">No ATS results found</td>
                    </tr>
                  ) : (
                    atsResults.map(a => (
                      <tr key={a.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-gray-800">{a.userId || "N/A"}</td>
                        <td className="px-6 py-4 text-gray-600">{a.jobRole}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-sm font-medium ${
                            a.score >= 70 ? "bg-green-100 text-green-800" :
                            a.score >= 50 ? "bg-yellow-100 text-yellow-800" :
                            "bg-red-100 text-red-800"
                          }`}>
                            {a.score}%
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-600">{a.matchedKeywords?.length || 0}</td>
                        <td className="px-6 py-4 text-gray-500">
                          {a.createdAt?.toDate ? a.createdAt.toDate().toLocaleDateString() : "N/A"}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeSection === "companies" && (
          <div>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold text-gray-800">Companies</h1>
              <button
                onClick={() => setShowAddCompany(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                + Add Company
              </button>
            </div>

            {showAddCompany && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white rounded-xl p-6 w-full max-w-md">
                  <h2 className="text-xl font-bold mb-4">Add New Company</h2>
                  <form onSubmit={handleAddCompany} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                      <input
                        type="text"
                        value={newCompany.name}
                        onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Min CGPA</label>
                      <input
                        type="number"
                        step="0.1"
                        value={newCompany.minCGPA}
                        onChange={(e) => setNewCompany({ ...newCompany, minCGPA: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Skills (comma separated)</label>
                      <input
                        type="text"
                        value={newCompany.requiredSkills}
                        onChange={(e) => setNewCompany({ ...newCompany, requiredSkills: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                        placeholder="dsa, python, java"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Salary</label>
                      <input
                        type="text"
                        value={newCompany.salary}
                        onChange={(e) => setNewCompany({ ...newCompany, salary: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                        placeholder="10-20 LPA"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select
                        value={newCompany.category}
                        onChange={(e) => setNewCompany({ ...newCompany, category: e.target.value })}
                        className="w-full px-3 py-2 border rounded-lg"
                      >
                        <option value="Super Dream">Super Dream</option>
                        <option value="Dream">Dream</option>
                        <option value="Mass Recruiter">Mass Recruiter</option>
                      </select>
                    </div>
                    <div className="flex gap-4">
                      <button
                        type="submit"
                        className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Add
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddCompany(false)}
                        className="flex-1 px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Min CGPA</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Skills</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Salary</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {companies.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-4 text-center text-gray-500">No companies found</td>
                    </tr>
                  ) : (
                    companies.map(c => (
                      <tr key={c.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-gray-800 font-medium">{c.name}</td>
                        <td className="px-6 py-4 text-gray-600">{c.minCGPA}</td>
                        <td className="px-6 py-4 text-gray-600 text-sm">{c.requiredSkills?.slice(0, 3).join(", ")}</td>
                        <td className="px-6 py-4 text-gray-600">{c.salary}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            c.category === "Super Dream" ? "bg-purple-100 text-purple-800" :
                            c.category === "Dream" ? "bg-blue-100 text-blue-800" :
                            "bg-green-100 text-green-800"
                          }`}>
                            {c.category}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => handleDeleteCompany(c.id)}
                            className="text-red-600 hover:text-red-800"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}