import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  TrendingUp, Briefcase, DollarSign, Zap, ArrowRight, CheckCircle2, Loader2, Star
} from "lucide-react";

interface CareerPrediction {
  title: string;
  suitability: number;
  required_skills: string[];
  demand_level: string;
  salary_range: string;
  description: string;
}

const CareerPredictionPage = () => {
  const navigate = useNavigate();
  const [predictions, setPredictions] = useState<CareerPrediction[]>([]);
  const [selectedCareer, setSelectedCareer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [durationOptions, setDurationOptions] = useState<any[]>([]);
  const [selectedDuration, setSelectedDuration] = useState<string | null>(null);
  const [showDuration, setShowDuration] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("career_predictions");
    if (stored) {
      setPredictions(JSON.parse(stored));
    } else {
      navigate("/onboarding");
    }
  }, [navigate]);

  const handleSelectCareer = async (career: string) => {
    setSelectedCareer(career);
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/onboarding/select-career",
        { career },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        setDurationOptions(res.data.durationOptions);
        setShowDuration(true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectDuration = async (duration: string) => {
    setSelectedDuration(duration);
    setGenerating(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/onboarding/select-duration",
        { duration },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        localStorage.removeItem("career_predictions");
        // Update user info
        const userStr = localStorage.getItem("user");
        if (userStr) {
          const user = JSON.parse(userStr);
          user.selected_career = selectedCareer;
          user.learning_duration = duration;
          user.onboarding_complete = true;
          localStorage.setItem("user", JSON.stringify(user));
        }
        navigate("/dashboard");
      }
    } catch (err) {
      console.error(err);
      alert("Failed to generate roadmap. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  const getDemandColor = (level: string) => {
    if (level === "Very High") return "text-green-400 bg-green-400/10";
    if (level === "High") return "text-yellow-400 bg-yellow-400/10";
    return "text-orange-400 bg-orange-400/10";
  };

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-white p-6">
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 blur-[150px] rounded-full -z-0 pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10 py-10">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-600 to-violet-600 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-purple-500/20">
            <TrendingUp className="text-white" size={32} />
          </div>
          <h1 className="text-4xl font-black mb-3">
            {showDuration ? "Choose Your Learning Duration" : "Your AI Career Analysis"}
          </h1>
          <p className="text-white/50 text-lg max-w-xl mx-auto">
            {showDuration
              ? `You've chosen ${selectedCareer}. Now select how long you want to prepare.`
              : "Based on your profile, our AI recommends these career paths. Choose ONE to commit to."}
          </p>
        </div>

        {!showDuration ? (
          /* Career Cards */
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {predictions.map((career, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }}
                onClick={() => !loading && handleSelectCareer(career.title)}
                className={`relative rounded-3xl p-8 border transition-all cursor-pointer group ${
                  selectedCareer === career.title
                    ? "bg-purple-600/10 border-purple-500 shadow-xl shadow-purple-500/10"
                    : "bg-white/[0.03] border-white/10 hover:border-white/20 hover:bg-white/[0.05]"
                }`}
              >
                {/* Rank badge */}
                <div className={`absolute -top-3 -right-3 w-10 h-10 rounded-full flex items-center justify-center font-black text-sm ${
                  i === 0 ? "bg-gradient-to-br from-yellow-400 to-orange-500 text-black" :
                  i === 1 ? "bg-gradient-to-br from-gray-300 to-gray-400 text-black" :
                  "bg-gradient-to-br from-orange-600 to-orange-700 text-white"
                }`}>
                  #{i + 1}
                </div>

                {/* Suitability score */}
                <div className="text-5xl font-black mb-2 bg-gradient-to-br from-white to-white/40 bg-clip-text text-transparent">
                  {career.suitability}%
                </div>
                <p className="text-xs font-bold text-purple-400 uppercase tracking-widest mb-4">Suitability Match</p>

                {/* Career title */}
                <h3 className="text-2xl font-bold mb-3">{career.title}</h3>
                <p className="text-white/50 text-sm mb-6 leading-relaxed">{career.description}</p>

                {/* Demand & Salary */}
                <div className="flex items-center space-x-3 mb-6">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getDemandColor(career.demand_level)}`}>
                    <Zap size={12} className="inline mr-1" />
                    {career.demand_level} Demand
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-bold text-green-400 bg-green-400/10">
                    <DollarSign size={12} className="inline mr-1" />
                    {career.salary_range}
                  </span>
                </div>

                {/* Required Skills */}
                <div className="mb-6">
                  <p className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2">Required Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {career.required_skills.map((skill, j) => (
                      <span key={j} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-white/70">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Select button */}
                <button className={`w-full py-4 rounded-xl font-bold flex items-center justify-center transition-all ${
                  selectedCareer === career.title
                    ? "bg-purple-600 text-white"
                    : "bg-white/5 border border-white/10 text-white/60 group-hover:bg-white/10 group-hover:text-white"
                }`}>
                  {loading && selectedCareer === career.title ? (
                    <Loader2 size={18} className="animate-spin mr-2" />
                  ) : selectedCareer === career.title ? (
                    <CheckCircle2 size={18} className="mr-2" />
                  ) : (
                    <Star size={18} className="mr-2" />
                  )}
                  {selectedCareer === career.title ? "Selected" : "Choose This Path"}
                </button>
              </motion.div>
            ))}
          </div>
        ) : (
          /* Duration Selection */
          <div className="max-w-2xl mx-auto space-y-4">
            {durationOptions.map((opt: any, i: number) => (
              <motion.button
                key={opt.value}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => !generating && handleSelectDuration(opt.value)}
                disabled={generating}
                className={`w-full p-8 rounded-2xl text-left border transition-all ${
                  selectedDuration === opt.value
                    ? "bg-purple-600/15 border-purple-500"
                    : "bg-white/[0.03] border-white/10 hover:border-white/20"
                } disabled:opacity-50`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold mb-2">{opt.label}</h3>
                    <p className="text-white/50">{opt.description}</p>
                  </div>
                  {generating && selectedDuration === opt.value ? (
                    <Loader2 size={24} className="text-purple-400 animate-spin" />
                  ) : (
                    <ArrowRight size={24} className="text-white/20" />
                  )}
                </div>
              </motion.button>
            ))}

            {generating && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8"
              >
                <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-white/70 font-medium">Generating your personalized adaptive roadmap...</p>
                <p className="text-white/40 text-sm mt-2">This may take a moment as AI prepares your Month→Week→Day plan.</p>
              </motion.div>
            )}
          </div>
        )}

        {!showDuration && (
          <div className="text-center mt-10">
            <button onClick={() => navigate("/onboarding")} className="text-white/40 hover:text-white/70 underline underline-offset-4 transition-colors text-sm">
              ← Retake Profile Assessment
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CareerPredictionPage;
