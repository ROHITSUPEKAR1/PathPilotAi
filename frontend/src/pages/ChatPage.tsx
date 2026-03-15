import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Send, User, Sparkles, Plus, Info, BookOpen, Target, Code } from "lucide-react";
import { cn } from "@/lib/utils";
import axios from "axios";

const ChatPage = () => {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  const firstName = user?.name ? user.name.split(" ")[0] : "Student";
  const career = user?.selected_career || "your career goals";

  const [messages, setMessages] = useState([
    { 
      id: 1, 
      role: "assistant", 
      text: `Hello ${firstName}! I'm PathPilotAi, your personal career mentor. I see you're preparing for a career in ${career}. How can I assist you with your learning, projects, or roadmap today?` 
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim()) return;

    const userText = input.trim();
    const userMsg = { id: Date.now(), role: "user", text: userText };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      // Exclude the ID to match expected history format for most APIs, 
      // but the controller maps it anyway.
      const history = messages.map(msg => ({ role: msg.role, content: msg.text }));
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/ai/chat",
        { message: userText, history },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      const assistantMsg = { id: Date.now() + 1, role: "assistant", text: res.data.response || "Sorry, I couldn't process that." };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg = { id: Date.now() + 1, role: "assistant", text: "Sorry, the mentor is offline or an error occurred." };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const sendQuickAction = (text: string) => {
    setInput(text);
    // Use timeout to let state update before sending
    setTimeout(() => {
      // Create a synthetic event or just call handlesend directly but refactor input out.
      // Easiest is to bypass input state and directly process:
      const userMsg = { id: Date.now(), role: "user", text: text };
      setMessages(prev => [...prev, userMsg]);
      setIsTyping(true);
      
      const token = localStorage.getItem("token");
      const history = messages.map(msg => ({ role: msg.role, content: msg.text }));
      axios.post("http://localhost:5000/api/ai/chat", { message: text, history }, { headers: { Authorization: `Bearer ${token}` } })
        .then(res => {
          setMessages(prev => [...prev, { id: Date.now() + 1, role: "assistant", text: res.data.response }]);
        })
        .catch(() => {
          setMessages(prev => [...prev, { id: Date.now() + 1, role: "assistant", text: "Error communicating with mentor." }]);
        })
        .finally(() => setIsTyping(false));
    }, 0);
  };

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-5rem)] sm:h-[calc(100vh-8rem)] flex flex-col xl:flex-row gap-4 sm:gap-6 pb-2">
        {/* Chat Main Area */}
        <div className="flex-1 bg-white/[0.03] rounded-2xl sm:rounded-[2.5rem] border border-white/10 flex flex-col relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-600 via-pink-500 to-green-500 opacity-50" />
          
          {/* Header */}
          <div className="p-4 sm:p-6 border-b border-white/5 flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-violet-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                <Sparkles className="text-white" size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-white">PathPilotAi Mentor</h3>
                <div className="flex items-center text-xs text-green-400 font-bold">
                  <div className="w-2 h-2 rounded-full bg-green-400 mr-2 animate-pulse" />
                  Online & Ready
                </div>
              </div>
            </div>
            <div className="flex space-x-2">
              <button className="p-3 rounded-xl hover:bg-white/5 transition-all text-white/50 hover:text-white border border-white/5">
                <Info size={20} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 scroll-smooth">
            <AnimatePresence initial={false}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={cn(
                    "flex max-w-[90%] sm:max-w-[85%] items-end space-x-2 sm:space-x-4",
                    msg.role === "user" ? "ml-auto flex-row-reverse space-x-reverse" : ""
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex-shrink-0 flex items-center justify-center shadow-lg",
                    msg.role === "assistant" ? "bg-gradient-to-br from-purple-600 to-violet-600" : "bg-white/5 border border-white/10"
                  )}>
                    {msg.role === "assistant" ? <Sparkles size={16} className="text-white sm:w-[18px] sm:h-[18px]" /> : <User size={16} className="text-white/50 sm:w-[18px] sm:h-[18px]" />}
                  </div>
                  
                  {/* Markdown/Raw text support can be added here if needed, keeping simple for now */}
                  <div className={cn(
                    "p-3 sm:p-5 rounded-2xl sm:rounded-3xl text-sm sm:text-[15px] leading-relaxed",
                    msg.role === "assistant" 
                      ? "bg-white/5 border border-white/10 text-white shadow-xl shadow-black/10 rounded-bl-sm" 
                      : "bg-gradient-to-br from-purple-600 to-violet-600 text-white font-medium shadow-xl shadow-purple-500/20 rounded-br-sm"
                  )}>
                    {msg.text.split('\\n').map((line, i) => (
                      <span key={i}>
                        {line}
                        <br />
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-end space-x-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-violet-600 flex items-center justify-center shadow-lg">
                  <Sparkles size={18} className="text-white" />
                </div>
                <div className="bg-white/5 border border-white/10 p-5 rounded-3xl rounded-bl-sm flex space-x-2 items-center">
                  <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-2 h-2 bg-white/40 rounded-full animate-bounce" />
                </div>
              </motion.div>
            )}
          </div>

          {/* Input */}
          <div className="p-4 sm:p-8 pt-0">
            <form onSubmit={handleSend} className="relative group">
              <div className="absolute inset-0 bg-purple-500/10 blur-xl rounded-3xl -z-10 opacity-0 group-focus-within:opacity-100 transition-opacity" />
              <div className="bg-[#0B0B0F] rounded-2xl sm:rounded-[2rem] border border-white/10 group-focus-within:border-purple-500/50 transition-all flex items-center p-1.5 sm:p-2 pl-4 sm:pl-6">
                <input
                  type="text"
                  className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-white/40 text-sm sm:text-base font-medium py-3 sm:py-4 outline-none w-full"
                  placeholder="Ask for help or ideas..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <div className="flex items-center space-x-2 mr-2">
                  <button 
                    type="submit"
                    disabled={!input.trim() || isTyping}
                    className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg focus:outline-none hover:shadow-purple-500/40 transition-all disabled:opacity-50 disabled:hover:shadow-none"
                  >
                    <Send size={18} className="sm:w-5 sm:h-5" />
                  </button>
                </div>
              </div>
            </form>
            <p className="text-[10px] text-center text-white/30 mt-4 uppercase tracking-[0.2em] font-bold">
              Powered by Google Gemini AI · Verify important information
            </p>
          </div>
        </div>

        {/* Info Sidebar */}
        <div className="w-80 space-y-6 hidden xl:block">
          <div className="bg-white/[0.03] border border-white/10 rounded-[2rem] p-8">
            <h4 className="font-bold mb-6 flex items-center text-white">
              <Target className="mr-2 text-purple-400" size={18} />
              Mentor Context
            </h4>
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest mb-1">Current Goal</p>
                <p className="text-sm font-bold text-white">{career}</p>
              </div>
              <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest mb-1">Status</p>
                <p className="text-sm font-bold text-white">Learning Phase</p>
              </div>
            </div>
          </div>

          <div className="bg-white/[0.03] border border-white/10 rounded-[2rem] p-8">
            <h4 className="font-bold mb-6 flex items-center text-white">
              <Plus className="mr-2 text-green-400" size={18} />
              Quick Actions
            </h4>
            <div className="space-y-3">
              {[
                { text: "What should I learn next?", icon: BookOpen },
                { text: "Give me a project idea", icon: Code },
                { text: "Help me review my code", icon: Target },
                { text: "How to prepare for interviews?", icon: Sparkles }
              ].map((action, i) => (
                <button 
                  key={i}
                  onClick={() => sendQuickAction(action.text)}
                  className="w-full text-left p-4 rounded-xl hover:bg-white/10 border border-transparent hover:border-white/10 flex items-center space-x-3 text-white/70 hover:text-white transition-all group"
                >
                  <action.icon size={16} className="text-white/30 group-hover:text-purple-400 transition-colors" />
                  <span className="text-xs font-bold">{action.text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ChatPage;
