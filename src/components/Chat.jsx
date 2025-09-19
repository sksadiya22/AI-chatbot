import React, { useState, useRef, useEffect } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { Bot, User, Send, Moon, Sun, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const API_KEY = "AIzaSyAxbbWe15k0jfvtwwoOabgOvcSNbHV-R2M"; // Replace with your real key
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "models/gemini-1.5-flash" });

const Chat = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const chatRef = useRef(null);
  const chatBoxRef = useRef(null);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessage = {
      sender: "You",
      text: input,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, newMessage]);
    setInput("");
    setIsTyping(true);

    try {
      if (!chatRef.current) {
        chatRef.current = await model.startChat({ history: [] });
      }

      const result = await chatRef.current.sendMessage(input);
      const text = await result.response.text();

      const botMessage = {
        sender: "Gemini",
        text,
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setTimeout(() => {
        setMessages((prev) => [...prev, botMessage]);
        setIsTyping(false);
      }, 800); // delay for natural typing feel
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { sender: "AI", text: "⚠️ Error fetching response.", time: "now" },
      ]);
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div
      className={`flex items-center justify-center min-h-screen p-4 transition-colors ${
        darkMode
          ? "bg-gradient-to-br from-slate-900 via-purple-900 to-slate-800"
          : "bg-gradient-to-br from-gray-100 via-white to-gray-200"
      }`}
    >
      <div
        className={`${
          darkMode ? "bg-white/10 border-white/20" : "bg-white border-gray-200"
        } backdrop-blur-xl border shadow-2xl rounded-2xl w-full max-w-3xl flex flex-col h-[90vh] overflow-hidden`}
      >
        {/* Header */}
        <div
          className={`px-6 py-4 flex items-center justify-between ${
            darkMode
              ? "bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white"
              : "bg-gradient-to-r from-indigo-500 to-blue-400 text-white"
          }`}
        >
          <div className="flex items-center gap-2">
            <Bot className="w-7 h-7" />
            <h1 className="text-lg md:text-xl font-semibold tracking-wide">
              AI Chatbot
            </h1>
          </div>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full hover:bg-white/20 transition"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>

        {/* Chat Messages */}
        <div
          ref={chatBoxRef}
          className={`flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin ${
            darkMode
              ? "bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 scrollbar-thumb-purple-400/40"
              : "bg-gradient-to-b from-white via-gray-100 to-white scrollbar-thumb-gray-300"
          }`}
        >
          <AnimatePresence>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex ${
                  msg.sender === "You" ? "justify-end" : "justify-start"
                }`}
              >
                <div className="flex items-end gap-2 max-w-[75%]">
                  {msg.sender !== "You" && (
                    <div
                      className={`${
                        darkMode ? "bg-purple-600" : "bg-indigo-500"
                      } text-white w-9 h-9 flex items-center justify-center rounded-full shadow-md`}
                    >
                      <Bot size={16} />
                    </div>
                  )}
                  <div
                    className={`px-4 py-3 rounded-2xl text-sm md:text-base shadow-md group relative ${
                      msg.sender === "You"
                        ? "bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-br-none"
                        : `${
                            darkMode ? "bg-white/80" : "bg-gray-100"
                          } text-gray-900 rounded-bl-none`
                    }`}
                  >
                    {msg.text}
                    <span className="absolute -bottom-4 right-2 text-xs opacity-60">
                      {msg.time}
                    </span>
                  </div>
                  {msg.sender === "You" && (
                    <div
                      className={`${
                        darkMode ? "bg-blue-500" : "bg-blue-400"
                      } text-white w-9 h-9 flex items-center justify-center rounded-full shadow-md`}
                    >
                      <User size={16} />
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-center gap-2 text-gray-400 text-sm">
              <Bot size={16} className="animate-pulse" />
              <span className="animate-pulse">AI is thinking...</span>
            </div>
          )}
        </div>

        {/* Input Box */}
        <div
          className={`p-4 border-t flex items-center gap-3 ${
            darkMode ? "bg-slate-950/70 border-white/20" : "bg-white border-gray-200"
          }`}
        >
          <textarea
            rows={1}
            className={`flex-1 resize-none rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 ${
              darkMode
                ? "bg-slate-900/70 text-white placeholder-gray-400 border border-gray-700 focus:ring-purple-500"
                : "bg-gray-100 text-gray-900 placeholder-gray-500 border border-gray-300 focus:ring-indigo-400"
            }`}
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
          />
          <button
            onClick={sendMessage}
            className={`flex items-center gap-1 px-4 py-2 rounded-xl shadow-md transition transform hover:scale-105 ${
              darkMode
                ? "bg-gradient-to-r from-purple-600 to-fuchsia-500 text-white"
                : "bg-gradient-to-r from-indigo-500 to-blue-500 text-white"
            }`}
          >
            <Send size={16} />
            <span className="hidden md:inline">Send</span>
          </button>
        </div>

        {/* Scroll to Bottom Button */}
        <button
          onClick={() =>
            chatBoxRef.current?.scrollTo({
              top: chatBoxRef.current.scrollHeight,
              behavior: "smooth",
            })
          }
          className="absolute bottom-24 right-6 p-3 rounded-full bg-purple-600 text-white shadow-lg hover:bg-purple-700 transition"
        >
          <ChevronDown size={18} />
        </button>
      </div>
    </div>
  );
};

export default Chat;
