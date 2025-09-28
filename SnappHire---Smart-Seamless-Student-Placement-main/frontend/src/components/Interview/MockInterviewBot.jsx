import React, { useState } from "react";

const QUESTIONS = [
  {
    question: "Tell me about yourself.",
    keyword: "yourself",
    tip: "Try to include your background, education, and key skills."
  },
  {
    question: "Why do you want this job?",
    keyword: "why",
    tip: "Relate your answer to the job description and your interests."
  },
  {
    question: "Describe a challenge you faced and how you overcame it.",
    keyword: "challenge",
    tip: "Give a specific example and your problem-solving approach."
  },
  {
    question: "What are your strengths and weaknesses?",
    keyword: "strength",
    tip: "Be honest, and support your answer with examples."
  },
  {
    question: "Where do you see yourself in 5 years?",
    keyword: "years",
    tip: "Show ambition and alignment with the company’s goals."
  }
];

async function getFeedbackAI(question, answer, tip) {
  try {
    const res = await fetch("/api/v1/interviewbot/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, answer })
    });
    if (!res.ok) throw new Error("AI backend error");
    const data = await res.json();
    return data.feedback;
  } catch {
    // fallback to rules-based feedback
    if (!answer || answer.length < 30) {
      return "Try to provide a more detailed answer. " + tip;
    }
    if (answer.toLowerCase().includes("idk") || answer.toLowerCase().includes("don't know")) {
      return "Be confident! Even if unsure, structure your answer positively.";
    }
    if (answer.split(" ").length < 6) {
      return "Try to mention a specific project or experience.";
    }
    return "Good answer! " + tip;
  }
}

const MockInterviewBot = () => {
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleNext = async () => {
    const q = QUESTIONS[step];
    setLoading(true);
    const fb = await getFeedbackAI(q.question, answer, q.tip);
    setLoading(false);
    setHistory([...history, { question: q.question, answer, feedback: fb }]);
    setFeedback(fb);
    setAnswer("");
    setTimeout(() => {
      setStep(step + 1);
      setFeedback("");
    }, 1700);
  };

  if (step >= QUESTIONS.length) {
    return (
      <div className="max-w-lg mx-auto mt-24 bg-white p-6 rounded-xl shadow relative z-10" style={{ maxHeight: '80vh', overflowY: 'auto' }}>
        <h2 className="text-2xl font-bold mb-3">Mock Interview Complete!</h2>
        <ul className="mb-4">
          {history.map((h, i) => (
            <li key={i} className="mb-2">
              <strong>Q:</strong> {h.question}<br />
              <strong>Your answer:</strong> {h.answer}<br />
              <strong>Feedback:</strong> {h.feedback}
            </li>
          ))}
        </ul>
        <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={() => {setStep(0);setHistory([]);}}>Restart</button>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto mt-24 bg-white p-6 rounded-xl shadow relative z-10" style={{ maxHeight: '80vh', overflowY: 'auto' }}>
      <h2 className="text-2xl font-bold mb-3">Mock Interview Bot</h2>
      <div className="mb-4">
        <strong>Question {step + 1}:</strong> {QUESTIONS[step].question}
      </div>
      <textarea
        className="w-full border rounded p-2 mb-2"
        rows={3}
        value={answer}
        onChange={e => setAnswer(e.target.value)}
        placeholder="Type your answer here..."
      />
      <button
        className="px-4 py-2 bg-blue-600 text-white rounded"
        onClick={handleNext}
        disabled={!answer.trim() || loading}
      >
        {loading ? "Getting Feedback..." : "Submit Answer"}
      </button>
      {loading && (
        <div className="mt-3 p-2 bg-blue-100 text-blue-800 rounded animate-pulse">AI is analyzing your answer...</div>
      )}
      {feedback && (
        <div className="mt-3 p-2 bg-yellow-100 text-yellow-800 rounded animate-pulse">{feedback}</div>
      )}
      <div className="mt-6 text-sm text-gray-400">Powered by SnappHire AI</div>
    </div>
  );
};

export default MockInterviewBot;
