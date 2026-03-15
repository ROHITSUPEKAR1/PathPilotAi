import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { 
  Download, ChevronDown, Clock, 
  Map, LayoutList, Target, AlertTriangle
} from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const RoadmapPage = () => {
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedMonth, setExpandedMonth] = useState<number | null>(1);
  const [expandedWeek, setExpandedWeek] = useState<number | null>(1);

  useEffect(() => {
    const fetchRoadmap = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/login");
          return;
        }
        
        // Fetch adaptive roadmap
        const res = await axios.get("http://localhost:5000/api/onboarding/roadmap", {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (res.data.success && res.data.roadmap.length > 0) {
           setRoadmap(res.data.roadmap);
        }
      } catch (error) {
         console.error("Failed to fetch roadmap:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRoadmap();
  }, [navigate]);

  // Group roadmap by month
  const monthsData = roadmap.reduce((acc, curr) => {
    const month = curr.month_number;
    if (!acc[month]) acc[month] = [];
    acc[month].push(curr);
    return acc;
  }, {} as Record<number, any[]>);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-[60vh]">
           <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (roadmap.length === 0) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6">
          <div className="w-24 h-24 rounded-full bg-purple-500/10 flex items-center justify-center">
            <AlertTriangle className="text-purple-400" size={48} />
          </div>
          <div>
            <h2 className="text-3xl font-black mb-2 text-white">No Roadmap Found</h2>
            <p className="text-white/50 max-w-md mx-auto">You haven't generated your personalized adaptive roadmap yet. Head over to onboarding to build one.</p>
          </div>
          <button 
            onClick={() => navigate("/onboarding")}
            className="px-8 py-4 bg-gradient-to-r from-purple-600 to-violet-600 text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all"
          >
            Start Onboarding
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const userStr = localStorage.getItem("user");
  const career = userStr ? JSON.parse(userStr).selected_career : "Your Career";

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto py-4 sm:py-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-8 sm:mb-12 bg-white/[0.03] border border-white/10 p-5 sm:p-8 rounded-2xl sm:rounded-[2.5rem] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 sm:w-64 sm:h-64 bg-purple-500/10 blur-[60px] sm:blur-[100px] rounded-full" />
          <div className="relative z-10 w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center space-y-3 sm:space-y-0 sm:space-x-3 mb-2 sm:mb-4">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
                  <Map size={20} className="sm:w-6 sm:h-6" />
                </div>
                <div>
                  <h1 className="text-xl sm:text-3xl font-black text-white">{career}</h1>
                  <p className="text-white/50 text-xs sm:text-sm font-medium mt-0.5">Personalized AI Roadmap</p>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => window.print()}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white transition-all font-bold group print:hidden shrink-0"
            >
              <Download size={18} className="text-purple-400 group-hover:-translate-y-1 transition-transform" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>

        {/* Roadmap Timeline */}
        <div className="space-y-6">
          {Object.entries(monthsData).map(([month, weeks]) => (
            <div key={month} className="bg-white/[0.02] border border-white/10 rounded-3xl overflow-hidden">
              {/* Month Header */}
              <button 
                onClick={() => setExpandedMonth(expandedMonth === Number(month) ? null : Number(month))}
                className="w-full flex items-center justify-between p-4 sm:p-6 hover:bg-white/[0.02] transition-colors relative"
              >
                <div className="flex items-center space-x-3 sm:space-x-4">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center text-base sm:text-lg font-black transition-colors shrink-0 ${
                    expandedMonth === Number(month) ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/20' : 'bg-white/5 text-white/50'
                  }`}>
                    M{month}
                  </div>
                  <div className="text-left flex-1 min-w-0 pr-8">
                    <h2 className="text-lg sm:text-xl font-bold text-white uppercase tracking-wider truncate">Month {month}</h2>
                    <p className="text-white/50 text-xs sm:text-sm truncate">{(weeks as any[])[0].portfolio_milestone || "Core Foundations"}</p>
                  </div>
                </div>
                <div className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2">
                  <ChevronDown 
                    size={20} 
                    className={`text-white/30 transition-transform duration-300 ${expandedMonth === Number(month) ? 'rotate-180' : ''}`}
                  />
                </div>
              </button>


              {/* Month Content */}
              <AnimatePresence>
                {expandedMonth === Number(month) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden border-t border-white/10"
                  >
                    <div className="p-4 sm:p-6 space-y-4">
                      {(weeks as any[]).map((week, idx) => (
                        <div key={idx} className="bg-[#0B0B0F] border border-white/5 rounded-2xl overflow-hidden">
                          {/* Week Header */}
                          <button
                            onClick={() => setExpandedWeek(expandedWeek === week.week_number ? null : week.week_number)}
                            className="w-full flex items-center justify-between p-4 sm:p-5 hover:bg-white/[0.02] transition-colors gap-3"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center items-start space-y-2 sm:space-y-0 sm:space-x-3 text-left">
                              <span className={`text-xs sm:text-sm font-bold px-2 sm:px-3 py-1 rounded-full shrink-0 ${
                                week.completed ? 'bg-green-500/20 text-green-400' : 'bg-purple-500/10 text-purple-400'
                              }`}>
                                Week {week.week_number}
                              </span>
                              <span className="font-semibold text-white/90 text-sm sm:text-base">{week.concepts}</span>
                            </div>
                            <ChevronDown 
                              size={18} 
                              className={`text-white/30 transition-transform duration-300 ${expandedWeek === week.week_number ? 'rotate-180' : ''}`}
                            />
                          </button>

                          {/* Week Details */}
                          <AnimatePresence>
                            {expandedWeek === week.week_number && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden border-t border-white/5"
                              >
                                <div className="p-4 sm:p-6">
                                  {/* Day Tasks Grid */}
                                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 mb-4 sm:mb-6">
                                    {(week.day_tasks || []).map((day: any, i: number) => (
                                      <div key={i} className="bg-white/[0.03] border border-white/5 p-4 rounded-xl flex flex-col">
                                        <div className="flex items-center justify-between mb-3 text-xs">
                                          <span className="font-bold text-white/50 uppercase tracking-wider">Day {day.day}</span>
                                          <div className="flex items-center space-x-1 text-purple-400">
                                            <Clock size={12} />
                                            <span className="font-bold">{day.duration_hours}h</span>
                                          </div>
                                        </div>
                                        <h4 className="text-sm font-bold text-white hover:text-purple-300 transition-colors mb-2">{day.concept}</h4>
                                        <p className="text-xs text-white/40 leading-relaxed mt-auto">{day.task}</p>
                                      </div>
                                    ))}
                                  </div>

                                  {/* Week Highlights */}
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-blue-500/10 border border-blue-500/20 p-4 rounded-xl flex space-x-4">
                                      <LayoutList className="text-blue-400 flex-shrink-0" size={20} />
                                      <div>
                                        <h5 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-1">Practice Task</h5>
                                        <p className="text-sm text-white/80">{week.practice_tasks || 'No specific task'}</p>
                                      </div>
                                    </div>
                                    {week.mini_project && (
                                      <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-xl flex space-x-4">
                                        <Target className="text-orange-400 flex-shrink-0" size={20} />
                                        <div>
                                          <h5 className="text-xs font-bold text-orange-400 uppercase tracking-widest mb-1">Mini Project</h5>
                                          <p className="text-sm text-white/80">{week.mini_project}</p>
                                        </div>
                                      </div>
                                    )}
                                  </div>

                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default RoadmapPage;
