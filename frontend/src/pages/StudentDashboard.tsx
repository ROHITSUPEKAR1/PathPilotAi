import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { useNavigate } from "react-router-dom";
import {
  BookOpen, Target, Award, Clock, TrendingUp, Flame,
  CalendarCheck, CheckCircle2, ArrowRight
} from "lucide-react";
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area
} from "recharts";
import axios from "axios";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [roadmap, setRoadmap] = useState<any[]>([]);
  const [consistency, setConsistency] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  const firstName = user?.name ? user.name.split(" ")[0] : "Student";
  const selectedCareer = user?.selected_career || "Your Career";

  useEffect(() => {
    // Check onboarding status
    const checkOnboarding = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) { navigate("/login"); return; }

        const res = await axios.get("http://localhost:5000/api/onboarding/status", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.data.onboarding_complete) {
          navigate("/onboarding");
          return;
        }

        // Update local user data
        const userStr = localStorage.getItem("user");
        if (userStr) {
          const u = JSON.parse(userStr);
          u.selected_career = res.data.selected_career;
          u.learning_duration = res.data.learning_duration;
          u.academic_year = res.data.academic_year;
          localStorage.setItem("user", JSON.stringify(u));
        }

        // Fetch roadmap, consistency
        fetchDashboardData(token);
      } catch {
        navigate("/login");
      }
    };
    checkOnboarding();
  }, [navigate]);

  const fetchDashboardData = async (token: string) => {
    try {
      const [roadmapRes, consistencyRes] = await Promise.all([
        axios.get("http://localhost:5000/api/onboarding/roadmap", { headers: { Authorization: `Bearer ${token}` } }),
        axios.get("http://localhost:5000/api/onboarding/consistency", { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (roadmapRes.data.success) setRoadmap(roadmapRes.data.roadmap);
      if (consistencyRes.data.success) setConsistency(consistencyRes.data.consistency);
    } catch (err) {
      console.error("Dashboard data fetch failed:", err);
    } finally {
      setLoading(false);
    }
  };

  // Find current week (first incomplete week)
  const currentWeek = roadmap.find((w) => !w.completed) || roadmap[0];
  const completedWeeks = roadmap.filter((w) => w.completed).length;
  const totalWeeks = roadmap.length;
  const progressPercent = totalWeeks > 0 ? Math.round((completedWeeks / totalWeeks) * 100) : 0;

  // Chart data from consistency logs
  const chartData = consistency?.logs
    ? consistency.logs.reverse().map((log: any, i: number) => ({
        name: `Day ${i + 1}`,
        tasks: log.tasks_completed || 0,
        hours: parseFloat(log.study_hours) || 0,
      }))
    : [{ name: "Day 1", tasks: 0, hours: 0 }];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-8">
        {/* Welcome + Career Badge */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black mb-2">Hello, {firstName}! 👋</h1>
            <p className="text-sm sm:text-base text-[#A1A1AA]">
              Your {selectedCareer} journey is <span className="text-[#7F5AF0] font-bold">{progressPercent}%</span> complete.
            </p>
          </div>
          <div className="flex space-x-3 w-full md:w-auto">
            <div className="flex-1 md:flex-none bg-white/[0.03] border border-white/10 px-4 py-3 rounded-2xl flex items-center space-x-3">
              <Flame className="text-orange-400 flex-shrink-0" size={18} />
              <div>
                <p className="text-[10px] sm:text-xs text-[#A1A1AA] uppercase font-bold tracking-wider">Streak</p>
                <p className="font-bold text-white text-sm sm:text-base">{consistency?.streak || 0} days</p>
              </div>
            </div>
            <div className="flex-1 md:flex-none bg-white/[0.03] border border-white/10 px-4 py-3 rounded-2xl flex items-center space-x-3">
              <TrendingUp className="text-[#7F5AF0] flex-shrink-0" size={18} />
              <div>
                <p className="text-[10px] sm:text-xs text-[#A1A1AA] uppercase font-bold tracking-wider">Consistency</p>
                <p className="font-bold text-white text-sm sm:text-base">{consistency?.score || 0}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {[
            { icon: BookOpen, label: "Tasks Done", value: consistency?.tasksCompleted?.toString() || "0", color: "text-blue-400", bg: "bg-blue-400/10" },
            { icon: Target, label: "Progress", value: `${progressPercent}%`, color: "text-[#7F5AF0]", bg: "bg-[#7F5AF0]/10" },
            { icon: Award, label: "Tests Taken", value: consistency?.testsTaken?.toString() || "0", color: "text-[#E16BDC]", bg: "bg-[#E16BDC]/10" },
            { icon: Clock, label: "Study Hours", value: `${consistency?.totalHours || 0}h`, color: "text-[#2CB67D]", bg: "bg-[#2CB67D]/10" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white/[0.03] border border-white/10 p-4 sm:p-6 rounded-2xl sm:rounded-3xl hover:border-white/20 transition-all group"
            >
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl ${stat.bg} flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform`}>
                <stat.icon className={stat.color} size={20} />
              </div>
              <p className="text-[#A1A1AA] text-xs sm:text-sm font-medium">{stat.label}</p>
              <p className="text-xl sm:text-2xl font-black mt-1 text-white">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Charts & Current Week */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8">
          {/* Activity Chart */}
          <div className="lg:col-span-2 bg-white/[0.03] border border-white/10 rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-8">
            <h3 className="text-lg sm:text-xl font-bold mb-4 sm:mb-8 text-white">Learning Activity</h3>
            <div className="h-[200px] sm:h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7F5AF0" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7F5AF0" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="#A1A1AA" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#A1A1AA" tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0B0B0F", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff" }}
                  />
                  <Area type="monotone" dataKey="tasks" stroke="#7F5AF0" strokeWidth={3} fillOpacity={1} fill="url(#colorTasks)" name="Tasks" />
                  <Area type="monotone" dataKey="hours" stroke="#2CB67D" strokeWidth={2} fillOpacity={0} name="Hours" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Consistency Panel */}
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-8">
            <h3 className="text-xl font-bold mb-6 text-white">Consistency Score</h3>
            <div className="text-center mb-8">
              <div className="relative w-32 h-32 mx-auto">
                <svg className="w-full h-full transform -rotate-90">
                  <circle cx="64" cy="64" r="56" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                  <circle
                    cx="64" cy="64" r="56" fill="none"
                    stroke={consistency?.score >= 70 ? "#2CB67D" : consistency?.score >= 40 ? "#EAB308" : "#EF4444"}
                    strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={`${(consistency?.score || 0) * 3.52} 352`}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-black text-white">{consistency?.score || 0}%</span>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-[#A1A1AA]">🔥 Login Streak</span>
                <span className="text-white font-bold">{consistency?.streak || 0} days</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#A1A1AA]">✅ Tasks Completed</span>
                <span className="text-white font-bold">{consistency?.tasksCompleted || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#A1A1AA]">📝 Tests Taken</span>
                <span className="text-white font-bold">{consistency?.testsTaken || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#A1A1AA]">⏱ Study Hours</span>
                <span className="text-white font-bold">{consistency?.totalHours || 0}h</span>
              </div>
            </div>
          </div>
        </div>

        {/* Current Week Roadmap */}
        {currentWeek && (
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 sm:mb-8">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white">
                  Month {currentWeek.month_number} · Week {currentWeek.week_number}
                </h3>
                <p className="text-[#A1A1AA] text-xs sm:text-sm mt-1">{currentWeek.concepts}</p>
              </div>
              <button
                onClick={() => navigate("/roadmap")}
                className="flex items-center space-x-2 text-[#7F5AF0] hover:text-white transition-colors font-medium text-sm self-start sm:self-auto"
              >
                <span>Full Roadmap</span>
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
              {(currentWeek.day_tasks || []).map((day: any, i: number) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 hover:border-[#7F5AF0]/30 transition-all"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-[#7F5AF0] uppercase">Day {day.day}</span>
                    <span className="text-xs text-[#A1A1AA]">{day.duration_hours}h</span>
                  </div>
                  <p className="text-sm font-semibold text-white mb-2">{day.concept}</p>
                  <p className="text-xs text-[#A1A1AA] leading-relaxed">{day.task}</p>
                </motion.div>
              ))}
            </div>

            {currentWeek.mini_project && (
              <div className="mt-6 p-4 rounded-xl bg-[#7F5AF0]/10 border border-[#7F5AF0]/20 flex items-center space-x-3">
                <CalendarCheck className="text-[#7F5AF0] flex-shrink-0" size={20} />
                <div>
                  <p className="text-xs font-bold text-[#7F5AF0] uppercase">Mini Project</p>
                  <p className="text-sm text-white">{currentWeek.mini_project}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: "Take Weekly Test", icon: CheckCircle2, path: "/test", color: "from-purple-600 to-violet-600" },
            { label: "Ask AI Mentor", icon: Target, path: "/chat", color: "from-green-600 to-emerald-600" },
            { label: "View Resources", icon: BookOpen, path: "/resources", color: "from-blue-600 to-sky-600" },
            { label: "Track Progress", icon: TrendingUp, path: "/progress", color: "from-orange-500 to-amber-500" },
          ].map((action, i) => (
            <motion.button
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              onClick={() => navigate(action.path)}
              className="p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all text-left group"
            >
              <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform shadow-lg`}>
                <action.icon className="text-white" size={18} />
              </div>
              <p className="font-bold text-white text-xs sm:text-sm">{action.label}</p>
            </motion.button>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
