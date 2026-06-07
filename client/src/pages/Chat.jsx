import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";

export default function Chat({ user }) {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadData();
  }, [projectId, user?.uid]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const loadData = () => {
    setLoading(true);
    try {
      // Load user's projects (posted as client)
      const myProjects = JSON.parse(localStorage.getItem("myProjects") || "[]");
      
      // Load applications (applied as developer)
      const myApps = JSON.parse(localStorage.getItem("myApplications") || "[]");
      const acceptedApps = myApps.filter(app => app.status === "accepted");
      
      // Combine and dedupe
      const allProjects = [...myProjects];
      acceptedApps.forEach(app => {
        if (app.projectId && !allProjects.find(p => p.id === app.projectId)) {
          allProjects.push({ id: app.projectId, title: app.projectTitle });
        }
      });
      
      setProjects(allProjects);
      
      // Load current project details
      if (projectId) {
        const found = allProjects.find(p => p.id === projectId);
        if (found) setCurrentProject(found);
        
        // Load messages from localStorage
        const chatKey = `chat_${projectId}`;
        const savedMessages = JSON.parse(localStorage.getItem(chatKey) || "[]");
        setMessages(savedMessages);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
    setLoading(false);
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const msg = {
      id: Date.now(),
      text: newMessage,
      senderId: user.uid,
      senderName: user.displayName || user.email?.split("@")[0],
      createdAt: new Date().toISOString(),
    };

    // Save to localStorage
    if (projectId) {
      const chatKey = `chat_${projectId}`;
      const existing = JSON.parse(localStorage.getItem(chatKey) || "[]");
      existing.push(msg);
      localStorage.setItem(chatKey, JSON.stringify(existing));
      setMessages(existing);
    }

    setNewMessage("");
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = new Date(timestamp);
    return date.toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex flex-col">
        <Navbar user={user} />
        <div className="flex-1 flex items-center justify-center flex-col">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600">Loading chat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <Navbar user={user} />
      
      <div className="flex-1 max-w-7xl mx-auto w-full p-4">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden h-[calc(100vh-140px)] flex">
          <div className="w-1/3 border-r border-gray-200 bg-gray-50">
            <div className="p-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
              <h2 className="font-bold text-lg">Messages</h2>
              <p className="text-sm text-blue-100">Your conversations</p>
            </div>
            
            <div className="overflow-y-auto h-full">
              {projects.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  <p>No active projects yet</p>
                </div>
              ) : (
                projects.map(project => (
                  <div
                    key={project.id}
                    onClick={() => navigate(`/chat/${project.id}`)}
                    className={`p-4 cursor-pointer hover:bg-white border-b border-gray-100 transition-colors ${
                      projectId === project.id ? "bg-white border-l-4 border-l-blue-500" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                        {project.title?.charAt(0) || "P"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">{project.title}</h3>
                        <p className="text-sm text-gray-500 truncate">Chat about this project</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="flex-1 flex flex-col">
            {projectId ? (
              <>
                <div className="p-4 border-b border-gray-200 bg-white flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center text-white font-bold">
                    {currentProject?.title?.charAt(0) || "P"}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{currentProject?.title}</h3>
                    <p className="text-sm text-gray-500">Chat</p>
                  </div>
                  <button
                    onClick={() => navigate(`/project/${projectId}`)}
                    className="px-3 py-1.5 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                  >
                    View Project
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-100">
                  {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500">
                      <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                      </div>
                      <p className="text-lg font-medium">No messages yet</p>
                      <p className="text-sm">Start the conversation!</p>
                    </div>
                  ) : (
                    messages.map((msg, index) => {
                      const isMe = msg.senderId === user.uid;
                      const showDate = index === 0 || formatDate(messages[index-1].createdAt) !== formatDate(msg.createdAt);
                      
                      return (
                        <div key={msg.id}>
                          {showDate && (
                            <div className="text-center text-xs text-gray-400 my-4">
                              {formatDate(msg.createdAt)}
                            </div>
                          )}
                          <div className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                            <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 shadow-sm ${
                              isMe 
                                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-sm" 
                                : "bg-white text-gray-800 rounded-bl-sm"
                            }`}>
                              <p className="text-sm">{msg.text}</p>
                              <p className={`text-xs mt-1 ${isMe ? "text-blue-200" : "text-gray-400"}`}>
                                {formatTime(msg.createdAt)}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={sendMessage} className="p-4 border-t border-gray-200 bg-white">
                  <div className="flex items-center gap-3">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-3 bg-gray-100 border-0 rounded-full focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!newMessage.trim()}
                      className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-full hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                </div>
                <p className="text-xl font-medium">Select a conversation</p>
                <p className="text-sm">Choose a project from the left to start messaging</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}