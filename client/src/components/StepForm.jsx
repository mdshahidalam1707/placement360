import { useState } from "react";

export default function StepForm({ currentStep, formData, handleChange, predictorType }) {
  const branches = [
    { value: "CSE", label: "CSE - Computer Science Engineering" },
    { value: "ECE", label: "ECE - Electronics Engineering" },
    { value: "ME", label: "ME - Mechanical Engineering" },
    { value: "CE", label: "CE - Civil Engineering" },
    { value: "EE", label: "EE - Electrical Engineering" },
    { value: "IT", label: "IT - Information Technology" },
  ];

  const categories = ["General", "OBC", "SC", "ST", "EWS"];
  const courses = ["B.Tech", "M.Tech", "BBA", "MBA", "B.Sc", "M.Sc"];
  const locations = ["Delhi/NCR", "Bangalore", "Hyderabad", "Chennai", "Pune", "Mumbai", "Kolkata"];

  if (currentStep === 1) {
    return (
      <div className="space-y-6 animate-fadeIn">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Your Name</label>
          <input
            type="text"
            name="name"
            value={formData.name || ""}
            onChange={handleChange}
            placeholder="Enter your full name"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Select Predictor Type</label>
          <div className="grid md:grid-cols-2 gap-4">
            <label
              className={`cursor-pointer p-6 rounded-xl border-2 transition-all ${
                formData.predictorType === "placement"
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="predictorType"
                value="placement"
                checked={formData.predictorType === "placement"}
                onChange={handleChange}
                className="hidden"
              />
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a4 4 0 00-8 0v2m8 0a4 4 0 008 0M12 4a4 4 0 008 0M12 4v4" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-800">Placement Predictor</h3>
                <p className="text-sm text-gray-500 mt-1">Predict your placement chances</p>
              </div>
            </label>

            <label
              className={`cursor-pointer p-6 rounded-xl border-2 transition-all ${
                formData.predictorType === "college"
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="predictorType"
                value="college"
                checked={formData.predictorType === "college"}
                onChange={handleChange}
                className="hidden"
              />
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-3 bg-purple-100 rounded-full flex items-center justify-center">
                  <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-800">College Predictor</h3>
                <p className="text-sm text-gray-500 mt-1">Find your ideal colleges</p>
              </div>
            </label>
          </div>
        </div>
      </div>
    );
  }

  if (currentStep === 2) {
    if (formData.predictorType === "placement") {
      return (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Your CGPA</label>
            <input
              type="number"
               value={formData.cgpa || ""}
              value={formData.cgpa || "}
              onChange={handleChange}
              step="0.01"
              min="0"
              max="10"
              placeholder="Enter your CGPA (e.g., 8.5)"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Branch</label>
            <select
              name="branch"
              value={formData.branch || "}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
            >
              <option value=">Select your branch</option>
              {branches.map((b) => (
                <option key={b.value} value={b.value}>{b.label}</option>
              ))}
            </select>
          </div>
        </div>
      );
    } else {
      return (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">12th Percentage</label>
            <input
              type="number"
              name="twelfthPercentage"
              value={formData.twelfthPercentage || "}
              onChange={handleChange}
              step="0.01"
              min="0"
              max="100"
              placeholder="Enter your 12th percentage"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Entrance Exam Score</label>
            <input
              type="number"
              name="entranceScore"
              value={formData.entranceScore || "}
              onChange={handleChange}
              placeholder="Enter your JEE/CET score"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              name="category"
              value={formData.category || "}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
            >
              <option value=">Select your category</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>
      );
    }
  }

  if (currentStep === 3) {
    if (formData.predictorType === "placement") {
      return (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Skills</label>
            <input
              type="text"
              name="skills"
              value={formData.skills || "}
              onChange={handleChange}
              placeholder="e.g., Python, JavaScript, React, Machine Learning"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
            <p className="text-xs text-gray-400 mt-1">Separate skills with commas</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Number of Projects</label>
            <input
              type="number"
              name="projects"
              value={formData.projects || "}
              onChange={handleChange}
              min="0"
              placeholder="Enter number of projects"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Number of Internships</label>
            <input
              type="number"
              name="internships"
              value={formData.internships || "}
              onChange={handleChange}
              min="0"
              placeholder="Enter number of internships"
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
            />
          </div>
        </div>
      );
    } else {
      return (
        <div className="space-y-6 animate-fadeIn">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Location</label>
            <select
              name="preferredLocation"
              value={formData.preferredLocation || "}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
            >
              <option value=">Select preferred location</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Course</label>
            <select
              name="preferredCourse"
              value={formData.preferredCourse || "}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-white"
            >
              <option value=">Select preferred course</option>
              {courses.map((course) => (
                <option key={course} value={course}>{course}</option>
              ))}
            </select>
          </div>
        </div>
      );
    }
  }

  return null;
}

