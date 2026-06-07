import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Proposals({ user }) {
  const navigate = useNavigate();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProposals();
  }, []);

  const loadProposals = () => {
    try {
      // Get all applications from marketplace that match user's projects
      const myProjects = JSON.parse(localStorage.getItem("myProjects") || "[]");
      const myProjectIds = myProjects.map(p => p.id);
      
      // Get all applications from marketplace
      const marketplace = JSON.parse(localStorage.getItem("marketplaceProjects") || "[]");
      const allApps = [];
      
      marketplace.forEach(project => {
        // Find proposals for this project
        const proposalsKey = `proposals_${project.id}`;
        const proposals = JSON.parse(localStorage.getItem(proposalsKey) || "[]");
        proposals.forEach(prop => {
          allApps.push({
            ...prop,
            projectTitle: project.title
          });
        });
      });
      
      setProposals(allApps);
    } catch (error) {
      console.error("Error loading proposals:", error);
    }
    setLoading(false);
  };

  const acceptProposal = (proposal) => {
    try {
      // Update proposal status
      const proposalsKey = `proposals_${proposal.projectId}`;
      const proposals = JSON.parse(localStorage.getItem(proposalsKey) || "[]");
      const updated = proposals.map(p => 
        p.id === proposal.id ? { ...p, status: "accepted" } : p
      );
      localStorage.setItem(proposalsKey, JSON.stringify(updated));
      
      // Update project status
      const myProjects = JSON.parse(localStorage.getItem("myProjects") || "[]");
      const updatedProjects = myProjects.map(p => 
        p.id === proposal.projectId ? { ...p, status: "in-progress", acceptedDeveloperId: proposal.developerId } : p
      );
      localStorage.setItem("myProjects", JSON.stringify(updatedProjects));
      
      // Update the application in myApplications (for developer)
      const myApps = JSON.parse(localStorage.getItem("myApplications") || "[]");
      const updatedApps = myApps.map(a => 
        a.id === proposal.id ? { ...a, status: "accepted" } : a
      );
      localStorage.setItem("myApplications", JSON.stringify(updatedApps));
      
      setProposals(updated);
      alert("Proposal accepted! You can now chat with the developer.");
      navigate(`/chat/${proposal.projectId}`);
    } catch (error) {
      console.error("Error accepting proposal:", error);
    }
  };

  const rejectProposal = (proposalId, projectId) => {
    try {
      const proposalsKey = `proposals_${projectId}`;
      const proposals = JSON.parse(localStorage.getItem(proposalsKey) || "[]");
      const updated = proposals.map(p => 
        p.id === proposalId ? { ...p, status: "rejected" } : p
      );
      localStorage.setItem(proposalsKey, JSON.stringify(updated));
      setProposals(updated);
      alert("Proposal rejected.");
    } catch (error) {
      console.error("Error rejecting proposal:", error);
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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 flex flex-col">
      <Navbar user={user} />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-10">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            Project <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Proposals</span>
          </h1>
          <p className="text-gray-600">Review applications from developers</p>
        </div>

        {proposals.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow-lg">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">No proposals yet</h3>
            <p className="text-gray-500 mb-6">Post a project to start receiving applications</p>
            <button
              onClick={() => navigate("/add-project")}
              className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all"
            >
              Post a Project
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {proposals.map(proposal => (
              <div
                key={proposal.id}
                className={`bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden ${
                  proposal.status === "accepted" ? "ring-2 ring-green-500" : ""
                }`}
              >
                <div className="h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
                
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-xl text-gray-900">{proposal.projectTitle}</h3>
                      <p className="text-sm text-gray-500">Applied on {new Date(proposal.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      proposal.status === "accepted" 
                        ? "bg-green-100 text-green-700" 
                        : proposal.status === "rejected"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}>
                      {proposal.status === "accepted" ? "Accepted" : proposal.status === "rejected" ? "Rejected" : "Pending"}
                    </span>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-4 mb-4">
                    <h4 className="font-semibold text-gray-800 mb-2">Developer: {proposal.developerName}</h4>
                    <p className="text-gray-600 text-sm mb-3">{proposal.message || "No message"}</p>
                    {proposal.portfolio && (
                      <a href={proposal.portfolio} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-sm hover:underline">
                        View Portfolio
                      </a>
                    )}
                  </div>

                  <div className="mb-4">
                    <h4 className="font-semibold text-gray-800 mb-2">Proposal</h4>
                    <p className="text-gray-600">{proposal.message}</p>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                    <div>
                      <p className="text-sm text-gray-500">Proposed Price</p>
                      <p className="text-2xl font-bold text-green-600">₹{proposal.proposedPrice || "Negotiable"}</p>
                    </div>
                    
                    {proposal.status === "pending" && (
                      <div className="flex gap-3">
                        <button
                          onClick={() => rejectProposal(proposal.id, proposal.projectId)}
                          className="px-4 py-2 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-100 transition-all"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => acceptProposal(proposal)}
                          className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-lg hover:from-green-600 hover:to-emerald-700 transition-all"
                        >
                          Accept
                        </button>
                      </div>
                    )}
                    
                    {proposal.status === "accepted" && (
                      <button
                        onClick={() => navigate(`/chat/${proposal.projectId}`)}
                        className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all"
                      >
                        Message
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}