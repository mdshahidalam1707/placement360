import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function ResumeBuilder({ user }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("personal");
  const [formData, setFormData] = useState({
    personal: {
      fullName: "",
      email: "",
      phone: "",
      linkedin: "",
      github: "",
      address: "",
      summary: "",
    },
    education: [
      { degree: "", institution: "", year: "", grade: "" }
    ],
    experience: [
      { company: "", position: "", startDate: "", endDate: "", description: "" }
    ],
    projects: [
      { title: "", description: "", technologies: "" }
    ],
    skills: "",
  });

  const handlePersonalChange = (e) => {
    setFormData({
      ...formData,
      personal: { ...formData.personal, [e.target.name]: e.target.value }
    });
  };

  const handleEducationChange = (index, e) => {
    const updated = [...formData.education];
    updated[index][e.target.name] = e.target.value;
    setFormData({ ...formData, education: updated });
  };

  const addEducation = () => {
    setFormData({
      ...formData,
      education: [...formData.education, { degree: "", institution: "", year: "", grade: "" }]
    });
  };

  const removeEducation = (index) => {
    const updated = formData.education.filter((_, i) => i !== index);
    setFormData({ ...formData, education: updated });
  };

  const handleExperienceChange = (index, e) => {
    const updated = [...formData.experience];
    updated[index][e.target.name] = e.target.value;
    setFormData({ ...formData, experience: updated });
  };

  const addExperience = () => {
    setFormData({
      ...formData,
      experience: [...formData.experience, { company: "", position: "", startDate: "", endDate: "", description: "" }]
    });
  };

  const removeExperience = (index) => {
    const updated = formData.experience.filter((_, i) => i !== index);
    setFormData({ ...formData, experience: updated });
  };

  const handleProjectChange = (index, e) => {
    const updated = [...formData.projects];
    updated[index][e.target.name] = e.target.value;
    setFormData({ ...formData, projects: updated });
  };

  const addProject = () => {
    setFormData({
      ...formData,
      projects: [...formData.projects, { title: "", description: "", technologies: "" }]
    });
  };

  const removeProject = (index) => {
    const updated = formData.projects.filter((_, i) => i !== index);
    setFormData({ ...formData, projects: updated });
  };

  const tabs = [
    { id: "personal", label: "Personal Info", icon: "👤" },
    { id: "education", label: "Education", icon: "🎓" },
    { id: "experience", label: "Experience", icon: "💼" },
    { id: "projects", label: "Projects", icon: "🚀" },
    { id: "skills", label: "Skills", icon: "⚡" },
    { id: "preview", label: "Preview", icon: "👁️" },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar user={user} />

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => navigate("/dashboard")}
            className="text-gray-500 hover:text-gray-700"
          >
            ← Back
          </button>
          <h1 className="text-2xl font-bold text-gray-800">Resume Builder</h1>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="flex border-b overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? "bg-blue-50 text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === "personal" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      name="fullName"
                      value={formData.personal.fullName}
                      onChange={handlePersonalChange}
                      placeholder="John Doe"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.personal.email}
                      onChange={handlePersonalChange}
                      placeholder="john@example.com"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.personal.phone}
                      onChange={handlePersonalChange}
                      placeholder="+91 9876543210"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <input
                      type="text"
                      name="address"
                      value={formData.personal.address}
                      onChange={handlePersonalChange}
                      placeholder="City, State"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">LinkedIn</label>
                    <input
                      type="url"
                      name="linkedin"
                      value={formData.personal.linkedin}
                      onChange={handlePersonalChange}
                      placeholder="https://linkedin.com/in/username"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">GitHub</label>
                    <input
                      type="url"
                      name="github"
                      value={formData.personal.github}
                      onChange={handlePersonalChange}
                      placeholder="https://github.com/username"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Professional Summary</label>
                  <textarea
                    name="summary"
                    value={formData.personal.summary}
                    onChange={handlePersonalChange}
                    rows={4}
                    placeholder="Brief about yourself, your skills and career objectives..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none"
                  />
                </div>
              </div>
            )}

            {activeTab === "education" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Education</h3>
                  <button
                    onClick={addEducation}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    + Add More
                  </button>
                </div>
                {formData.education.map((edu, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg space-y-3">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">Education {index + 1}</span>
                      {formData.education.length > 1 && (
                        <button
                          onClick={() => removeEducation(index)}
                          className="text-red-500 hover:text-red-600 text-sm"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid md:grid-cols-2 gap-3">
                      <input
                        type="text"
                        name="degree"
                        value={edu.degree}
                        onChange={(e) => handleEducationChange(index, e)}
                        placeholder="Degree (e.g., B.Tech in CSE)"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="text"
                        name="institution"
                        value={edu.institution}
                        onChange={(e) => handleEducationChange(index, e)}
                        placeholder="Institution Name"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="text"
                        name="year"
                        value={edu.year}
                        onChange={(e) => handleEducationChange(index, e)}
                        placeholder="Year (e.g., 2024)"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="text"
                        name="grade"
                        value={edu.grade}
                        onChange={(e) => handleEducationChange(index, e)}
                        placeholder="Grade/CGPA (e.g., 8.5)"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "experience" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Work Experience</h3>
                  <button
                    onClick={addExperience}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    + Add More
                  </button>
                </div>
                {formData.experience.map((exp, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg space-y-3">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">Experience {index + 1}</span>
                      {formData.experience.length > 1 && (
                        <button
                          onClick={() => removeExperience(index)}
                          className="text-red-500 hover:text-red-600 text-sm"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid md:grid-cols-2 gap-3">
                      <input
                        type="text"
                        name="company"
                        value={exp.company}
                        onChange={(e) => handleExperienceChange(index, e)}
                        placeholder="Company Name"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="text"
                        name="position"
                        value={exp.position}
                        onChange={(e) => handleExperienceChange(index, e)}
                        placeholder="Position/Role"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="text"
                        name="startDate"
                        value={exp.startDate}
                        onChange={(e) => handleExperienceChange(index, e)}
                        placeholder="Start Date (e.g., Jan 2023)"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                      <input
                        type="text"
                        name="endDate"
                        value={exp.endDate}
                        onChange={(e) => handleExperienceChange(index, e)}
                        placeholder="End Date (e.g., Present)"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <textarea
                      name="description"
                      value={exp.description}
                      onChange={(e) => handleExperienceChange(index, e)}
                      rows={3}
                      placeholder="Describe your responsibilities and achievements..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === "projects" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Projects</h3>
                  <button
                    onClick={addProject}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    + Add More
                  </button>
                </div>
                {formData.projects.map((proj, index) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg space-y-3">
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">Project {index + 1}</span>
                      {formData.projects.length > 1 && (
                        <button
                          onClick={() => removeProject(index)}
                          className="text-red-500 hover:text-red-600 text-sm"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      name="title"
                      value={proj.title}
                      onChange={(e) => handleProjectChange(index, e)}
                      placeholder="Project Title"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                    <textarea
                      name="description"
                      value={proj.description}
                      onChange={(e) => handleProjectChange(index, e)}
                      rows={2}
                      placeholder="Project description..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                    />
                    <input
                      type="text"
                      name="technologies"
                      value={proj.technologies}
                      onChange={(e) => handleProjectChange(index, e)}
                      placeholder="Technologies used (e.g., React, Node.js, MongoDB)"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === "skills" && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Technical Skills</h3>
                <textarea
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                  rows={6}
                  placeholder="Enter your skills separated by commas&#10;e.g., Python, JavaScript, React, Node.js, Machine Learning, SQL, Git, Docker"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none text-base"
                />
                <p className="text-sm text-gray-500">Separate skills with commas</p>
              </div>
            )}

            {activeTab === "preview" && (
              <div className="bg-white border-2 border-gray-200 rounded-lg p-8 max-w-3xl mx-auto">
                <div className="text-center border-b pb-4 mb-4">
                  <h2 className="text-2xl font-bold text-gray-800">{formData.personal.fullName || "Your Name"}</h2>
                  <p className="text-gray-600 text-sm mt-1">
                    {formData.personal.email} {formData.personal.phone && `| ${formData.personal.phone}`}
                  </p>
                  <p className="text-gray-600 text-sm">
                    {formData.personal.linkedin} {formData.personal.github && `| ${formData.personal.github}`}
                  </p>
                </div>

                {formData.personal.summary && (
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 border-b pb-1 mb-2">Summary</h3>
                    <p className="text-gray-600 text-sm">{formData.personal.summary}</p>
                  </div>
                )}

                {formData.education.some(e => e.degree) && (
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 border-b pb-1 mb-2">Education</h3>
                    {formData.education.filter(e => e.degree).map((edu, i) => (
                      <div key={i} className="mb-2">
                        <p className="font-medium text-gray-800">{edu.degree}</p>
                        <p className="text-gray-600 text-sm">{edu.institution} | {edu.year} | Grade: {edu.grade}</p>
                      </div>
                    ))}
                  </div>
                )}

                {formData.experience.some(e => e.company) && (
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 border-b pb-1 mb-2">Experience</h3>
                    {formData.experience.filter(e => e.company).map((exp, i) => (
                      <div key={i} className="mb-2">
                        <p className="font-medium text-gray-800">{exp.position} at {exp.company}</p>
                        <p className="text-gray-600 text-sm">{exp.startDate} - {exp.endDate}</p>
                        <p className="text-gray-600 text-sm mt-1">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                )}

                {formData.projects.some(p => p.title) && (
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-gray-800 border-b pb-1 mb-2">Projects</h3>
                    {formData.projects.filter(p => p.title).map((proj, i) => (
                      <div key={i} className="mb-2">
                        <p className="font-medium text-gray-800">{proj.title}</p>
                        <p className="text-gray-600 text-sm">{proj.description}</p>
                        <p className="text-gray-500 text-sm">Technologies: {proj.technologies}</p>
                      </div>
                    ))}
                  </div>
                )}

                {formData.skills && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 border-b pb-1 mb-2">Skills</h3>
                    <p className="text-gray-600 text-sm">{formData.skills}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Navigation Buttons */}
          <div className="px-6 pb-6">
            <div className="flex justify-between pt-4 border-t">
              <button
                onClick={() => {
                  const currentIndex = tabs.findIndex(t => t.id === activeTab);
                  if (currentIndex > 0) {
                    setActiveTab(tabs[currentIndex - 1].id);
                  }
                }}
                disabled={activeTab === "personal"}
                className={`px-6 py-2.5 rounded-lg font-medium transition-colors ${
                  activeTab === "personal"
                    ? "text-gray-300 cursor-not-allowed"
                    : "text-gray-600 hover:bg-gray-100 border border-gray-300"
                }`}
              >
                ← Previous
              </button>
              <button
                onClick={() => {
                  const currentIndex = tabs.findIndex(t => t.id === activeTab);
                  if (currentIndex < tabs.length - 1) {
                    setActiveTab(tabs[currentIndex + 1].id);
                  }
                }}
                disabled={activeTab === "preview"}
                className={`px-8 py-2.5 rounded-lg font-medium transition-all ${
                  activeTab === "preview"
                    ? "bg-green-500 text-white cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg"
                }`}
              >
                {activeTab === "preview" ? "✓ Completed" : "Save & Continue →"}
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}