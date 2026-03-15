import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Timer, CheckCircle, Award, RefreshCcw, ArrowRight, BrainCircuit, Loader2 } from "lucide-react";
import axios from "axios";

const TestPage = () => {
  const [testQuestions, setTestQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [currentTopic, setCurrentTopic] = useState("Your Subject area");

  useEffect(() => {
    // Determine the current topic from roadmap
    const fetchCurrentTopic = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const res = await axios.get("http://localhost:5000/api/onboarding/roadmap", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success && res.data.roadmap.length > 0) {
          const currentWeek = res.data.roadmap.find((w: any) => !w.completed) || res.data.roadmap[0];
          if (currentWeek.concepts) {
            setCurrentTopic(currentWeek.concepts);
          }
        }
      } catch (err) {
        console.error("Failed to fetch roadmap for test topic", err);
      }
    };
    fetchCurrentTopic();
  }, []);

  useEffect(() => {
    let timer: any;
    if (started && !showResult && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0 && started && !showResult) {
      setShowResult(true);
      logTestComplete();
    }
    return () => clearInterval(timer);
  }, [started, showResult, timeLeft]);

  const logTestComplete = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "http://localhost:5000/api/onboarding/log-activity",
        { tasks_completed: 1, study_hours: 0.5 }, // approximate credit for test
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch(err) {
      console.error(err);
    }
  };

  const handleNext = () => {
    if (selected === testQuestions[currentQ].correct) {
      setScore(score + 1);
    }
    
    if (currentQ < testQuestions.length - 1) {
      setCurrentQ(currentQ + 1);
      setSelected(null);
    } else {
      setShowResult(true);
      logTestComplete();
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const passScore = Math.ceil(testQuestions.length * 0.8);

  const startAssessment = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const userStr = localStorage.getItem("user");
      const user = userStr ? JSON.parse(userStr) : {};
      
      // We pass the adaptive topic and the career info to generate a very specific test
      const fullTopic = `${user.selected_career || user.course || 'Web Development'} - ${currentTopic}`;

      const res = await axios.post(
        "http://localhost:5000/api/ai/generate-test",
        { topic: fullTopic },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success && res.data.questions && res.data.questions.length > 0) {
        setTestQuestions(res.data.questions);
        setStarted(true);
        setTimeLeft(300);
      }
    } catch (err) {
      console.error("Failed to generate test", err);
      alert("Failed to generate test. Make sure you are under quota.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto py-6 sm:py-10">
        {!started && !showResult ? (
          <div className="text-center space-y-6 sm:space-y-8 bg-white/[0.03] border border-white/10 rounded-3xl sm:rounded-[3rem] p-6 sm:p-16 relative overflow-hidden backdrop-blur-md">
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-600 to-violet-600 opacity-50" />
             <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl sm:rounded-3xl bg-purple-600/20 flex items-center justify-center mx-auto mb-6 sm:mb-10 shadow-xl shadow-purple-500/20 border border-purple-500/30 text-purple-400">
               <BrainCircuit size={40} className="sm:w-12 sm:h-12" />
             </div>
             <h1 className="text-3xl sm:text-5xl font-black text-white">Weekly Assessment</h1>
             <p className="text-white/50 text-base sm:text-xl max-w-xl mx-auto">
               Challenge your knowledge on your current week's topic: <br className="block sm:hidden" /> <strong className="text-white">{currentTopic}</strong>
             </p>
             <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-lg mx-auto py-4 sm:py-8">
               <div className="space-y-1">
                 <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Questions</p>
                 <p className="text-xl font-bold text-white">05</p>
               </div>
               <div className="space-y-1">
                 <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Time Limit</p>
                 <p className="text-xl font-bold text-white">5m</p>
               </div>
               <div className="space-y-1">
                 <p className="text-xs font-bold text-white/40 uppercase tracking-widest">Passing Score</p>
                 <p className="text-xl font-bold text-white">80%</p>
               </div>
             </div>
             <button 
               onClick={startAssessment}
               disabled={loading}
               className="w-full sm:w-auto px-8 sm:px-12 py-4 sm:py-5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-purple-600 to-violet-600 text-white font-black text-lg sm:text-xl shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 transition-all flex items-center justify-center mx-auto group disabled:opacity-50"
             >
               {loading ? <Loader2 className="animate-spin mr-3" /> : null}
               {loading ? "Generating Assessment..." : "Start Assessment"}
               {!loading && <ArrowRight className="ml-3 group-hover:translate-x-1 transition-transform" />}
             </button>
          </div>
        ) : (!started && showResult) || (started && showResult) ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6 sm:space-y-8 bg-white/[0.03] border border-white/10 rounded-3xl sm:rounded-[3rem] p-6 sm:p-16 relative overflow-hidden backdrop-blur-md"
          >
            <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 ${score >= passScore ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
              <Award size={40} className="sm:w-12 sm:h-12" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white">{score >= passScore ? 'Congratulations!' : 'Keep Practicing!'}</h2>
            <p className="text-white/50 text-lg sm:text-xl">You scored <span className="text-white font-bold">{score}/{testQuestions.length}</span></p>
            <div className="text-5xl sm:text-7xl font-black py-4 text-white">{(score / testQuestions.length) * 100}%</div>
            
            <div className="text-sm sm:text-base px-2 sm:px-0">
              <CurrentPerformanceFeedback score={score} total={testQuestions.length} />
            </div>

            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6 mt-8">
              <button 
                onClick={() => { setStarted(false); setShowResult(false); setCurrentQ(0); setScore(0); setSelected(null); setTimeLeft(300); setTestQuestions([]); }}
                className="w-full sm:w-auto px-8 sm:px-10 py-4 rounded-xl bg-white/5 border border-white/10 text-white font-bold flex justify-center items-center space-x-2 hover:bg-white/10 transition-all"
              >
                <RefreshCcw size={20} />
                <span>Retry Quiz</span>
              </button>
              {score >= passScore && (
                <button className="w-full sm:w-auto px-8 sm:px-10 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 text-white font-bold hover:shadow-lg hover:shadow-purple-500/20 transition-all">
                  Next Module
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          <div className="space-y-6 sm:space-y-8 pb-20 sm:pb-0">
            <div className="flex items-center justify-between p-4 sm:p-6 bg-white/[0.03] rounded-2xl border border-white/10">
              <div className="flex items-center space-x-4 flex-1">
                <span className="text-sm font-bold text-white/40 uppercase tracking-widest whitespace-nowrap">Q {currentQ + 1}/{testQuestions.length}</span>
                <div className="w-full max-w-sm h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${((currentQ + 1) / testQuestions.length) * 100}%` }}
                    className="h-full bg-gradient-to-r from-purple-500 to-indigo-500"
                  />
                </div>
              </div>
              <div className={`flex items-center space-x-2 font-bold ${timeLeft < 60 ? 'text-red-400 animate-pulse' : 'text-purple-400'}`}>
                <Timer size={20} />
                <span>{formatTime(timeLeft)}</span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div 
                key={currentQ}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white/[0.03] rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-12 border border-white/10"
              >
                <h3 className="text-xl sm:text-2xl font-bold mb-6 sm:mb-10 leading-relaxed text-white">{testQuestions[currentQ].question}</h3>
                <div className="grid grid-cols-1 gap-3 sm:gap-4">
                  {testQuestions[currentQ].options.map((option: string, i: number) => (
                    <button
                      key={i}
                      onClick={() => setSelected(i)}
                      className={`p-4 sm:p-6 rounded-xl sm:rounded-2xl text-left font-medium transition-all border flex items-center justify-between group min-h-[64px] ${selected === i ? 'bg-purple-600/20 border-purple-500 shadow-lg shadow-purple-500/10' : 'bg-white/5 border-white/10 hover:border-white/20'}`}
                    >
                      <span className={`text-sm sm:text-base mr-3 ${selected === i ? 'text-white' : 'text-white/60 group-hover:text-white'}`}>{option}</span>
                      {selected === i && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><CheckCircle size={20} className="text-purple-400" /></motion.div>}
                    </button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="fixed sm:static bottom-0 left-0 w-full sm:w-auto p-4 sm:p-0 bg-[#0B0B0F]/90 sm:bg-transparent backdrop-blur-md sm:backdrop-blur-none border-t sm:border-none border-white/10 flex justify-end z-20">
              <button
                disabled={selected === null}
                onClick={handleNext}
                className="w-full sm:w-auto px-8 sm:px-12 py-4 sm:py-5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-purple-600 to-violet-600 text-white font-black text-lg sm:text-xl shadow-lg hover:shadow-purple-500/30 transition-all flex items-center justify-center group disabled:opacity-30 disabled:hover:shadow-none"
              >
                {currentQ < testQuestions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                <ArrowRight className="ml-3 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

const CurrentPerformanceFeedback = ({score, total}: {score: number, total: number}) => {
  const percentage = (score / total) * 100;
  if (percentage >= 80) return <p className="text-green-400">Excellent grasp of the weekly concepts. You are ready to move on to the next module.</p>;
  if (percentage >= 60) return <p className="text-yellow-400">Good effort, but you should review some of the core areas before progressing.</p>;
  return <p className="text-red-400">You need to study this week's material again. Ask the AI Mentor for help on concepts you struggled with.</p>;
};

export default TestPage;
