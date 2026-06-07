import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, getDoc, where, getDocs } from "firebase/firestore";
import { db, auth } from "../firebase";
import Navbar from "../components/Navbar";

export default function ChatNew({ user }) {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [currentProject, setCurrentProject] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState([]);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchProjects();
  }, []);

  useEffect(() => {
    if (projectId) {
      fetchProjectDetails();
      const unsubscribe = subscribeToMessages();
      return () => unsubscribe && unsubscribe();
    }
  }, [projectId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchProjects = async () => {
    try {
      const userProjectsQuery = query(collection(db, "projects"), where("userId", "==", user.uid));
      const userProjectsSnap = await getDocs(userProjectsQuery);
      const userProjectIds = userProjectsSnap.docs.map(d => d.id);

      const developerProposalsQuery = query(
        collection(db, "proposals"),
        where("developerId", "==", user.uid),
        where("status", "==", "accepted")
      );
      const developerSnap = await getDocs(developerProposalsQuery);
      const devProjectIds = developerSnap.docs.map(d => d.data().projectId);

      const allProjectIds = [...new Set([...userProjectIds, ...devProjectIds])];
      
      const projectPromises = allProjectIds.map(async (id) => {
        const docRef = doc(db, "projects", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) return { id: docSnap.id, ...docSnap.data() };
        return null;
      });

      const projectsData = await Promise.all(projectPromises);
      setProjects(projectsData.filter(p => p !== null));
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
    setLoading(false);
  };

  const fetchProjectDetails = async () => {
    try {
      const projectDoc = await getDoc(doc(db, "projects", projectId));
      if (projectDoc.exists()) {
        setCurrentProject({ id: projectDoc.id, ...projectDoc.data() });
      }
    } catch (error) {
      console.error("Error fetching project:", error);
    }
  };

  const subscribeToMessages = () => {
    if (!projectId) return null;
    const q = query(collection(db, "chats", projectId, "messages"), orderBy("createdAt", "asc"));
    return onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
    });
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    try {
      await addDoc(collection(db, "chats", projectId, "messages"), {
        text: newMessage,
        senderId: user.uid,
        senderName: user.displayName || user.email?.split("@")[0],
        createdAt: serverTimestamp(),
      });
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp?.toDate) return "";
    return timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getOtherParticipant = (project) => {
    if (!project) return null;
    return project.userId === user.uid ? project.acceptedDeveloperId : project.userId;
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
      <div className="flex-1 max-w-7xl mx-auto w-full p-4">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden h-[calc(100vh-140px)] flex">
          <div className="w-1/3 border-r border-gray-200 bg-gray-50">
            <div className="p-4 border-b border-gray-200 bg-linear-to-r from-green-500 to-emerald-500 text-white">
              <h2 className="font-bold text-lg">💬 Messages</h2>
            </div>
            <div className="overflow-y-auto h-full">
              {projects.length === 0 ? (
                <div className="p-4 text-center text-gray-500">No active chats</div>
              ) : (
                projects.map(project => (
                  <div
                    key={project.id}
                    onClick={() => navigate(`/chat-new/${project.id}`)}
                    className={`p-4 cursor-pointer hover:bg-white border-b border-gray-100 ${
                      projectId === project.id ? "bg-white border-l-4 border-l-green-500" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-linear-to-r from-green-500 to-emerald-500 flex items-center justify-center text-white font-bold">
                        {project.title?.charAt(0) || "P"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 truncate">{project.title}</h3>
                        <p className="text-sm text-gray-500">{project.status || "Active"}</p>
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
                <div className="p-4 border-b border-gray-200 bg-white">
                  <h3 className="font-semibold text-gray-900">{currentProject?.title || "Chat"}</h3>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
                  {messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-gray-500">
                      <p>Start a conversation</p>
                    </div>
                  ) : (
                    messages.map(msg => {
                      const isMe = msg.senderId === user.uid;
                      return (
                        <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                          <div className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                            isMe ? "bg-green-500 text-white rounded-br-md" : "bg-white text-gray-800 rounded-bl-md shadow-sm"
                          }`}>
                            <p className="text-sm">{msg.text}</p>
                            <p className={`text-xs mt-1 ${isMe ? "text-green-100" : "text-gray-400"}`}>
                              {formatTime(msg.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={messagesEndRef} />
                </div>
                <form onSubmit={sendMessage} className="p-4 border-t border-gray-200 bg-white">
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 px-4 py-3 bg-gray-100 rounded-full focus:ring-2 focus:ring-green-500 focus:bg-white outline-none"
                    />
                    <button
                      type="submit"
                      className="w-12 h-12 bg-green-500 text-white rounded-full hover:bg-green-600 flex items-center justify-center"
                    >
                      ➤
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-gray-400">
                Select a conversation
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}