const MOCK_RESPONSES = {
  skills: "Based on current market trends, here are the top skills you should learn:\n\n1. **Cloud Technologies** - AWS, Azure, or GCP\n2. **AI/ML** - Python, TensorFlow, PyTorch\n3. **DevOps** - Docker, Kubernetes, CI/CD\n4. **Web Development** - React, Node.js, TypeScript\n5. **Data Engineering** - SQL, Spark, Big Data\n\nFocus on 2-3 of these based on your interest area!",
  
  google: "To be ready for Google, you should have:\n\n✅ Strong DSA (Data Structures & Algorithms)\n✅ At least 8+ CGPA\n✅ 2-3 good projects\n✅ Internship experience\n✅ Problem-solving skills (LeetCode 300+ problems)\n\nStart with LeetCode Easy/Medium and build projects!",
  
  placement: "For placement preparation:\n\n1. ** DSA** - 200+ problems\n2. **Projects** - 2-3 full-stack projects\n3. **Aptitude** - Practice daily\n4. **Communication** - Prepare for interviews\n5. **Resume** - Keep it to 1 page\n\nStart 6 months before placement season!",
  
  resume: "A good resume should have:\n\n• Contact info at top\n• Summary (2 lines)\n• Education (CGPA, marks)\n• Projects (2-3 with tech stack)\n• Skills (categorized)\n• Achievements\n\nKeep it max 1 page, use ATS-friendly format!",
  
  interview: "Common interview questions:\n\n1. Tell me about yourself\n2. Why this company?\n3. Strengths & weaknesses\n4. Projects explanation\n5. Technical questions on your stack\n\nPractice with friends and record yourself!",
  
  default: "I'm here to help with your career! Ask me about:\n\n• What skills to learn for jobs\n• How to prepare for specific companies\n• Resume tips\n• Interview preparation\n• Placement strategy\n\nWhat would you like to know?"
};

export const sendMessage = async (message) => {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const lowerMsg = message.toLowerCase();
  
  if (lowerMsg.includes("skill") || lowerMsg.includes("learn")) {
    return MOCK_RESPONSES.skills;
  } else if (lowerMsg.includes("google") || lowerMsg.includes("faang")) {
    return MOCK_RESPONSES.google;
  } else if (lowerMsg.includes("placement") || lowerMsg.includes("prepare")) {
    return MOCK_RESPONSES.placement;
  } else if (lowerMsg.includes("resume") || lowerMsg.includes("cv")) {
    return MOCK_RESPONSES.resume;
  } else if (lowerMsg.includes("interview")) {
    return MOCK_RESPONSES.interview;
  }
  
  return MOCK_RESPONSES.default;
};
