import React, { useState, useRef, useEffect } from "react";

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const toggleChat = () => setIsOpen((prev) => !prev);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSend = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput || loading) return;

    const userMessage = { role: "user", content: trimmedInput };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5175/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmedInput }),
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.statusText}`);
      }

      const data = await res.json();
      const botReply = { role: "assistant", content: data.reply || "Sorry, no response" };
      setMessages((prev) => [...prev, botReply]);
    } catch (error) {
      console.error("Error:", error);
      const errorMsg = { role: "assistant", content: "Oops! Something went wrong." };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* Chat Toggle Button */}
      <button
        onClick={toggleChat}
        className="bg-[#8C6E56] text-white p-3 rounded-full shadow-lg hover:bg-[#4a2e1f]"
        aria-label="Toggle Chat"
      >
        💬
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="w-80 h-[400px] bg-white border border-gray-300 rounded-xl shadow-lg p-4 mt-2 flex flex-col">
          <h2 className="text-lg font-semibold text-[#4a2e1f] mb-2">
            🐾 Pet Emergency Assistant
          </h2>
          <div className="flex-1 overflow-y-auto space-y-2 mb-2">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-2 rounded-md ${
                  msg.role === "user"
                    ? "bg-[#e5dcd3] self-end text-right"
                    : "bg-[#f4f1ec] self-start"
                }`}
              >
                {msg.content}
              </div>
            ))}
            {loading && (
              <div className="text-gray-500 italic self-start">Typing...</div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <div className="flex gap-2">
            <input
              ref={inputRef}
              className="flex-1 border border-gray-300 p-2 rounded"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={loading}
              aria-label="Chat input"
            />
            <button
              onClick={handleSend}
              className={`px-3 rounded text-white ${
                loading ? "bg-gray-400 cursor-not-allowed" : "bg-[#8C6E56] hover:bg-[#4a2e1f]"
              }`}
              disabled={loading}
              aria-label="Send message"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatBot;
