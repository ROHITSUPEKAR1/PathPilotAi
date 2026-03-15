import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  GraduationCap, BookOpen, Brain, Clock, Wallet,
  ArrowRight, ArrowLeft, CheckCircle2, Sparkles, Loader2
} from "lucide-react";

const steps = [
  { id: "academics", title: "Academic Background", icon: GraduationCap },
  { id: "subjects", title: "Subject Strengths", icon: BookOpen },
  { id: "interests", title: "Career Interests", icon: Brain },
  { id: "availability", title: "Study Availability", icon: Clock },
  { id: "financial", title: "Financial Profile", icon: Wallet },
];

const OnboardingPage = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    marks_10: "",
    marks_12: "",
    marks_fy: "",
    marks_sy: "",
    marks_ty: "",
    academic_year: "",
    degree: "",
    strong_subjects: "",
    weak_subjects: "",
    skills: "",
    interests: "",
    career_interests: "",
    weekly_study_hours: "",
    daily_study_time: "",
    financial_condition: "",
  });

  const update = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        "http://localhost:5000/api/onboarding/submit",
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data.success) {
        // Store predictions for next page
        localStorage.setItem("career_predictions", JSON.stringify(res.data.predictions));
        navigate("/career-prediction");
      }
    } catch (err) {
      console.error("Onboarding failed:", err);
      // Fallback redirect if backend fails to save but we still want to show UI
      navigate("/career-prediction");
    } finally {
      setLoading(false);
    }
  };

  const [alreadyCompleted, setAlreadyCompleted] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }
        const res = await axios.get("http://localhost:5000/api/onboarding/status", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.onboarding_complete) {
          setAlreadyCompleted(true);
        }
      } catch (err) {
        console.error("Failed to check status", err);
      } finally {
        setChecking(false);
      }
    };
    checkStatus();
  }, [navigate]);

  const canGoNext = () => {
    switch (currentStep) {
      case 0:
        return formData.marks_10 && formData.marks_12 && formData.academic_year && formData.degree;
      case 1:
        return formData.strong_subjects && formData.weak_subjects;
      case 2:
        return formData.interests && formData.career_interests;
      case 3:
        return formData.weekly_study_hours;
      case 4:
        return formData.financial_condition;
      default:
        return false;
    }
  };

  const inputClass =
    "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-purple-500/50 focus:ring-1 focus:ring-purple-500/30 transition-all";
  const labelClass = "block text-sm font-semibold text-white/70 mb-2";

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div className="space-y-4 sm:space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>10th Marks (%)</label>
                <input type="number" className={inputClass} placeholder="e.g. 85" value={formData.marks_10} onChange={(e) => update("marks_10", e.target.value)} />
              </div>
              <div>
                <label className={labelClass}>12th Marks (%)</label>
                <input type="number" className={inputClass} placeholder="e.g. 78" value={formData.marks_12} onChange={(e) => update("marks_12", e.target.value)} />
              </div>
            </div>
            <div>
              <label className={labelClass}>Degree Name</label>
              <input type="text" className={inputClass} placeholder="e.g. BCA, B.Tech, BSc CS" value={formData.degree} onChange={(e) => update("degree", e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Current Academic Year</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {["FY", "SY", "TY"].map((yr) => (
                  <button
                    key={yr}
                    onClick={() => update("academic_year", yr)}
                    className={`py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg transition-all border ${
                      formData.academic_year === yr
                        ? "bg-purple-600/20 border-purple-500 text-white shadow-lg shadow-purple-500/10"
                        : "bg-white/5 border-white/10 text-white/50 hover:border-white/20"
                    }`}
                  >
                    {yr === "FY" ? "1st Year" : yr === "SY" ? "2nd Year" : "3rd Year"}
                  </button>
                ))}
              </div>
            </div>
            {formData.academic_year && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                {formData.academic_year === "FY" && (
                  <div>
                    <label className={labelClass}>FY Marks (%) <span className="text-white/30 font-normal text-xs ml-1">if available</span></label>
                    <input type="number" className={inputClass} placeholder="e.g. 72" value={formData.marks_fy} onChange={(e) => update("marks_fy", e.target.value)} />
                  </div>
                )}
                {(formData.academic_year === "SY" || formData.academic_year === "TY") && (
                  <>
                    <div>
                      <label className={labelClass}>FY Marks (%)</label>
                      <input type="number" className={inputClass} placeholder="e.g. 72" value={formData.marks_fy} onChange={(e) => update("marks_fy", e.target.value)} />
                    </div>
                    <div>
                      <label className={labelClass}>SY Marks (%)</label>
                      <input type="number" className={inputClass} placeholder="e.g. 68" value={formData.marks_sy} onChange={(e) => update("marks_sy", e.target.value)} />
                    </div>
                  </>
                )}
                {formData.academic_year === "TY" && (
                  <div>
                    <label className={labelClass}>TY Marks (%) <span className="text-white/30 font-normal text-xs ml-1">if available</span></label>
                    <input type="number" className={inputClass} placeholder="e.g. 75" value={formData.marks_ty} onChange={(e) => update("marks_ty", e.target.value)} />
                  </div>
                )}
              </div>
            )}
          </div>
        );
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <label className={labelClass}>Subjects You're Strong In</label>
              <textarea className={inputClass + " min-h-[80px]"} placeholder="e.g. Mathematics, Programming, Data Structures" value={formData.strong_subjects} onChange={(e) => update("strong_subjects", e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Subjects You Struggle With</label>
              <textarea className={inputClass + " min-h-[80px]"} placeholder="e.g. Networking, OS, Theory subjects" value={formData.weak_subjects} onChange={(e) => update("weak_subjects", e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Technical Skills You Already Have</label>
              <textarea className={inputClass + " min-h-[80px]"} placeholder="e.g. Python, HTML/CSS, basic Java" value={formData.skills} onChange={(e) => update("skills", e.target.value)} />
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div>
              <label className={labelClass}>What excites you about technology?</label>
              <textarea className={inputClass + " min-h-[80px]"} placeholder="e.g. Building apps, working with data, designing UIs, solving problems" value={formData.interests} onChange={(e) => update("interests", e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Career Fields You're Interested In</label>
              <textarea className={inputClass + " min-h-[80px]"} placeholder="e.g. Web Development, Data Science, AI/ML, Cybersecurity, App Development" value={formData.career_interests} onChange={(e) => update("career_interests", e.target.value)} />
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <div>
              <label className={labelClass}>Weekly Study Hours Available</label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {["5-10", "10-15", "15-20", "20+"].map((hrs) => (
                  <button
                    key={hrs}
                    onClick={() => update("weekly_study_hours", hrs)}
                    className={`py-4 rounded-xl font-bold transition-all border ${
                      formData.weekly_study_hours === hrs
                        ? "bg-purple-600/20 border-purple-500 text-white"
                        : "bg-white/5 border-white/10 text-white/50 hover:border-white/20"
                    }`}
                  >
                    {hrs} hrs
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelClass}>Preferred Daily Study Time</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {["Morning (6-10 AM)", "Afternoon (12-4 PM)", "Evening (4-8 PM)", "Night (8 PM - 12 AM)"].map((time) => (
                  <button
                    key={time}
                    onClick={() => update("daily_study_time", time)}
                    className={`py-3 rounded-xl text-sm font-medium transition-all border ${
                      formData.daily_study_time === time
                        ? "bg-purple-600/20 border-purple-500 text-white"
                        : "bg-white/5 border-white/10 text-white/50 hover:border-white/20"
                    }`}
                  >
                    {time}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <label className={labelClass}>What best describes your financial situation for learning?</label>
            <div className="grid grid-cols-1 gap-4">
              {[
                { value: "low", label: "Free Resources Only", desc: "I prefer to learn using free platforms like YouTube, free courses, and documentation", icon: "🆓" },
                { value: "moderate", label: "Moderate Budget", desc: "I can occasionally afford cheap courses (under ₹500) but prefer mostly free resources", icon: "💰" },
                { value: "high", label: "Flexible Budget", desc: "I can invest in paid courses, certifications, and premium learning platforms", icon: "💳" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => update("financial_condition", opt.value)}
                  className={`p-4 sm:p-6 rounded-2xl text-left transition-all border min-h-[100px] ${
                    formData.financial_condition === opt.value
                      ? "bg-purple-600/15 border-purple-500 shadow-lg shadow-purple-500/10"
                      : "bg-white/5 border-white/10 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-start space-x-3 sm:space-x-4">
                    <span className="text-2xl sm:text-3xl shrink-0 leading-none pt-1">{opt.icon}</span>
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="font-bold text-white text-base sm:text-lg mb-0.5 sm:mb-1 leading-tight">{opt.label}</p>
                      <p className="text-white/50 text-xs sm:text-sm mt-1 leading-snug">{opt.desc}</p>
                    </div>
                    {formData.financial_condition === opt.value && (
                      <div className="shrink-0 h-full flex items-center justify-center pt-[2px]">
                        <CheckCircle2 className="text-purple-400" size={20} />
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#0B0B0F] flex items-center justify-center">
        <Loader2 className="animate-spin text-purple-500" size={48} />
      </div>
    );
  }

  if (alreadyCompleted) {
    return (
      <div className="min-h-screen bg-[#0B0B0F] text-white flex items-center justify-center p-4">
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 blur-[150px] rounded-full -z-0 pointer-events-none" />
        <div className="w-full max-w-xl relative z-10 bg-white/[0.03] border border-white/10 p-10 rounded-3xl text-center backdrop-blur-xl">
          <div className="w-20 h-20 bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-3xl font-black mb-4">Assessment Complete</h2>
          <p className="text-white/50 mb-8 leading-relaxed">
            You have already completed the AI Career Assessment and set up your personalized roadmap constraint.
            If you want to change your career goal, you can retake the assessment.
          </p>
          <div className="flex space-x-4 justify-center">
            <button
              onClick={() => navigate("/dashboard")}
              className="px-6 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-all font-bold"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => setAlreadyCompleted(false)}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 font-bold hover:shadow-lg hover:shadow-purple-500/20 transition-all"
            >
              Retake Assessment
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-white flex items-center justify-center p-4">
      {/* Background glow */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-600/10 blur-[150px] rounded-full -z-0 pointer-events-none" />

      <div className="w-full max-w-2xl relative z-10">
        {/* Header */}
        <div className="text-center mb-6 sm:mb-10">
          <div className="inline-flex items-center space-x-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/5 border border-white/10 mb-4 sm:mb-6">
            <Sparkles size={14} className="text-purple-400 sm:w-4 sm:h-4" />
            <span className="text-xs sm:text-sm font-medium text-white/60 uppercase tracking-wider">AI Career Setup</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black mb-2 sm:mb-3">Let's Build Your Career Path</h1>
          <p className="text-white/50 text-sm sm:text-lg">Tell us about yourself so our AI can create a personalized mentor plan.</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center space-x-1 sm:space-x-2 mb-6 sm:mb-10">
          {steps.map((step, i) => (
            <div key={step.id} className="flex items-center">
              <div
                className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-bold transition-all ${
                  i < currentStep
                    ? "bg-green-500/20 text-green-400 border border-green-500/30"
                    : i === currentStep
                    ? "bg-purple-600/30 text-white border border-purple-500"
                    : "bg-white/5 text-white/30 border border-white/10"
                }`}
              >
                {i < currentStep ? <CheckCircle2 size={16} className="sm:w-[18px] sm:h-[18px]" /> : i + 1}
              </div>
              {i < steps.length - 1 && (
                <div className={`w-3 sm:w-8 h-0.5 mx-0.5 sm:mx-1 rounded-full ${i < currentStep ? "bg-green-500/30" : "bg-white/10"}`} />
              )}
            </div>
          ))}
        </div>

        {/* Step Card */}
        <div className="bg-white/[0.03] border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-8 backdrop-blur-xl">
          <div className="flex items-center space-x-2 sm:space-x-3 mb-6 sm:mb-8 pb-4 sm:pb-0 border-b sm:border-none border-white/5">
            {(() => {
              const Icon = steps[currentStep].icon;
              return <Icon className="text-purple-400 w-6 h-6 sm:w-7 sm:h-7" />;
            })()}
            <h2 className="text-lg sm:text-2xl font-bold truncate pr-2">{steps[currentStep].title}</h2>
            <span className="ml-auto text-white/30 text-xs sm:text-sm font-medium shrink-0">Step {currentStep + 1} of {steps.length}</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6 sm:mt-8 pb-10 sm:pb-0">
          <button
            onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
            disabled={currentStep === 0}
            className="flex items-center space-x-1 sm:space-x-2 px-4 sm:px-6 py-3 sm:py-3 rounded-xl bg-white/5 border border-white/10 text-white/60 hover:text-white hover:bg-white/10 transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <ArrowLeft size={16} className="sm:w-[18px] sm:h-[18px]" />
            <span className="font-medium text-sm sm:text-base">Back</span>
          </button>

          {currentStep < steps.length - 1 ? (
            <button
              onClick={() => setCurrentStep((s) => s + 1)}
              disabled={!canGoNext()}
              className="flex items-center space-x-2 px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 text-white font-bold shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all disabled:opacity-30 disabled:pointer-events-none"
            >
              <span>Continue</span>
              <ArrowRight size={18} />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!canGoNext() || loading}
              className="flex items-center space-x-2 px-8 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-green-500 text-white font-bold shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all disabled:opacity-30 disabled:pointer-events-none"
            >
              {loading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
              <span>{loading ? "Analyzing Profile..." : "Predict My Career"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
