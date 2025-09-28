import React from "react";

// Mock: Map skills to free course links (can be expanded)
const COURSE_LINKS = {
  Python: "https://www.coursera.org/learn/python",
  SQL: "https://www.youtube.com/watch?v=HXV3zeQKqGY",
  JavaScript: "https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/",
  React: "https://www.codecademy.com/learn/react-101",
  Communication: "https://www.coursera.org/learn/wharton-communication-skills",
  Leadership: "https://www.edx.org/course/leadership",
  Excel: "https://www.youtube.com/watch?v=Vl0H-qTclOg",
};

// For demo: mock student skills (replace with user.skills if available)
const MOCK_STUDENT_SKILLS = ["JavaScript", "React", "Communication"];

function extractSkillsFromJob(job) {
  // Prefer job.skills; else, extract from description (simple demo logic)
  if (Array.isArray(job.skills) && job.skills.length > 0) {
    return job.skills;
  }
  if (job.description) {
    const skillList = Object.keys(COURSE_LINKS);
    return skillList.filter(skill => job.description.toLowerCase().includes(skill.toLowerCase()));
  }
  return [];
}

const SkillGapAnalyzer = ({ job, user }) => {
  const studentSkills = (user && user.skills && user.skills.length > 0) ? user.skills : MOCK_STUDENT_SKILLS;
  const jobSkills = extractSkillsFromJob(job);
  const missing = jobSkills.filter(skill => !studentSkills.includes(skill));

  if (!jobSkills.length) return null;

  return (
    <div className="mb-6 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded">
      <strong className="text-yellow-700">Skill Gap Analyzer:</strong>{" "}
      {missing.length === 0 ? (
        <span className="text-green-700 ml-2">You match all required skills for this job! 🎉</span>
      ) : (
        <span className="text-red-700 ml-2">
          You're missing: {missing.map((skill, i) => (
            <span key={skill}>
              <a href={COURSE_LINKS[skill] || "https://www.google.com/search?q="+encodeURIComponent(skill+" course")}
                 target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-700">{skill}</a>
              {i < missing.length - 1 ? ", " : ""}
            </span>
          ))}
        </span>
      )}
    </div>
  );
};

export default SkillGapAnalyzer;
