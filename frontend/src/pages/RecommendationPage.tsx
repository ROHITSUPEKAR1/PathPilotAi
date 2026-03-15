import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Sparkles, Brain, Code2, Palette, Database, ArrowRight, CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const questions = [
  { id: 1, text: "Do you enjoy building user interfaces and visual designs?", icon: Palette, category: "creative" },
  { id: 2, text: "Do you enjoy solving complex logical puzzles and algorithms?", icon: Code2, category: "logic" },
  { id: 3, text: "Are you interested in how data is stored and managed?", icon: Database, category: "data" },
  { id: 4, text: "Do you like understanding human psychology and behavior?", icon: Brain, category: "creative" },
  { id: 5, text: "Do you prefer working with hardware and low-level systems?", icon: Sparkles, category: "logic" },
];

const RecommendationPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleAnswer = async (answer: boolean) => {
    const newAnswers = { ...answers, [questions[step].id]: answer };
    setAnswers(newAnswers);
    
    if (step < questions.length - 1) {
      setStep(step + 1);
    } else {
      setLoading(true);
      setShowResults(true);
      try {
        const userStr = localStorage.getItem("user");
        const user = userStr ? JSON.parse(userStr) : {};
        const token = localStorage.getItem("token");

        // Convert answers to interests string
        const interestsArr: string[] = [];
        Object.keys(newAnswers).forEach((qId) => {
          if (newAnswers[Number(qId)]) {
            const q = questions.find(x => x.id === Number(qId));
            if (q) interestsArr.push(q.category);
          }
        });

        const res = await axios.post(
          "http://localhost:5000/api/ai/career-recommendation",
          {
            interests: interestsArr.length > 0 ? interestsArr.join(", ") : "General",
            skills: "Critical thinking",
            year: user.year || "1st Year",
            course: user.course || "B.Tech"
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (res.data.success && res.data.recommendations) {
          const colors = ["gradient-primary", "gradient-secondary", "bg-accent"];
          const formattedRes = res.data.recommendations.map((r: any, idx: number) => ({
             title: r.title,
             score: r.score || r.match_score || 70,
             desc: r.description || "A great career path based on your profile.",
             bg: colors[idx % colors.length]
          }));
          setResults(formattedRes);
        }
      } catch (error) {
        console.error(error);
        // Fallback
        setResults([
          { title: "Software Engineer", score: 80, desc: "Building software systems.", bg: "gradient-primary" },
          { title: "Product Manager", score: 75, desc: "Managing product lifecycle.", bg: "gradient-secondary" }
        ]);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto py-10">
        {!showResults ? (
          <div className="space-y-12">
            <div className="text-center">
              <h1 className="text-4xl font-black mb-4">Discover Your Path</h1>
              <p className="text-muted text-lg">Answer a few questions to find your perfect career match.</p>
              
              <div className="mt-8 flex justify-center space-x-2">
                {questions.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1 rounded-full transition-all duration-500 ${i === step ? 'w-12 bg-primary' : i < step ? 'w-4 bg-secondary' : 'w-4 bg-white/10'}`} 
                  />
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="glass rounded-[3rem] p-12 border-border text-center relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-2 gradient-primary opacity-50" />
                <div className="w-20 h-20 rounded-3xl bg-primary/10 flex items-center justify-center mx-auto mb-10 shadow-xl border border-primary/20">
                  {questions[step].icon && (
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                      {(() => {
                        const Icon = questions[step].icon;
                        return <Icon className="text-primary" size={40} />;
                      })()}
                    </motion.div>
                  )}
                </div>
                <h3 className="text-3xl font-bold mb-12 px-4 leading-normal">{questions[step].text}</h3>
                
                <div className="grid grid-cols-2 gap-6 max-w-md mx-auto">
                  <button
                    onClick={() => handleAnswer(true)}
                    className="py-6 rounded-2xl glass hover:bg-white/10 border-border hover:border-primary transition-all font-bold text-xl group"
                  >
                    <span className="group-hover:text-primary transition-colors">Yes, Absolutely</span>
                  </button>
                  <button
                    onClick={() => handleAnswer(false)}
                    className="py-6 rounded-2xl glass hover:bg-white/10 border-border hover:border-red-500/50 transition-all font-bold text-xl group"
                  >
                    <span className="group-hover:text-red-400 transition-colors">Not Really</span>
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
            
            <p className="text-center text-muted text-sm italic">Question {step + 1} of {questions.length}</p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-12"
          >
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-secondary/20 flex items-center justify-center mx-auto mb-6 text-secondary animate-pulse">
                <CheckCircle2 size={32} />
              </div>
              <h1 className="text-4xl font-black mb-4">
                {loading ? "Analyzing Your Profile..." : "Your Analysis is Ready!"}
              </h1>
              <p className="text-muted text-lg">
                {loading ? "Please wait while our AI finds the best paths for you." : "Based on your answers, we recommend these paths."}
              </p>
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-20">
                 <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {results.map((res, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="glass rounded-[2rem] p-8 border-border flex flex-col relative overflow-hidden group hover:border-primary/50 transition-all cursor-pointer"
                >
                  <div className={`absolute -right-12 -top-12 w-32 h-32 blur-[60px] opacity-20 rounded-full group-hover:opacity-40 transition-opacity ${res.bg}`} />
                  <div className="flex-1">
                    <div className="text-5xl font-black mb-4 bg-gradient-to-br from-white to-white/40 bg-clip-text text-transparent">{res.score}%</div>
                    <h3 className="text-xl font-bold mb-4">{res.title}</h3>
                    <p className="text-muted text-sm leading-relaxed mb-8">{res.desc}</p>
                  </div>
                  <button
                    className="w-full py-4 rounded-xl gradient-primary text-white font-bold flex items-center justify-center group/btn"
                    onClick={() => navigate(`/roadmap?career=${encodeURIComponent(res.title)}`)}
                  >
                    Generate Roadmap
                    <ArrowRight className="ml-2 group-hover/btn:translate-x-1 transition-transform" size={18} />
                  </button>
                </motion.div>
              ))}
            </div>
            )}
            
            <div className="text-center mt-12">
              <button 
                onClick={() => { setStep(0); setShowResults(false); setAnswers({}); setResults([]); }}
                className="text-muted hover:text-white transition-colors underline underline-offset-4"
              >
                Retake Assessment
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default RecommendationPage;
