import React, { useState } from "react";

export default function AIChatWidget({ resumeText, jobRole, score, missingSkills }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hi 👋 I'm your ResumeIQ Career Agent. How can I help you?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", content: input };
    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await fetch("http://localhost:8000/ai-agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: input,
          resumeText,
          jobRole,
          score,
          missingSkills
        })
      });

      const data = await response.json();

      setMessages(prev => [
        ...prev,
        { role: "assistant", content: data.reply }
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { role: "assistant", content: "⚠️ Backend connection error." }
      ]);
    }

    setLoading(false);
    setInput("");
  };

  return (
    <>
      {/* Floating Button */}
      <div
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 bg-cyber-blue p-4 rounded-full cursor-pointer shadow-xl z-50"
      >
        💬
      </div>

      {/* Chat Window */}
      {open && (
        <div className="fixed bottom-24 right-6 w-96 h-[500px] bg-cyber-dark border border-cyber-blue rounded-xl shadow-2xl flex flex-col z-50">

          <div className="p-4 border-b border-gray-700 font-bold">
            ResumeIQ AI Agent
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-sm">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg ${
                  msg.role === "user"
                    ? "bg-cyber-blue text-black ml-auto"
                    : "bg-gray-800"
                }`}
              >
                {msg.content}
              </div>
            ))}

            {loading && <div className="text-gray-400">Thinking...</div>}
          </div>

          <div className="p-3 border-t border-gray-700 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-black border border-gray-600 rounded-lg px-3 py-2 text-sm"
              placeholder="Ask anything..."
            />
            <button
              onClick={sendMessage}
              className="bg-cyber-blue px-4 rounded-lg text-black font-bold"
            >
              Send
            </button>
          </div>

        </div>
      )}
    </>
  );
}