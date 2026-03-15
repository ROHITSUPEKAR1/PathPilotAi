import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { BookOpen, Target, Clock, Flame, Loader2 } from "lucide-react";
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar } from "recharts";
import axios from "axios";

const ProgressPage = () => {
  const [consistency, setConsistency] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get("http://localhost:5000/api/onboarding/consistency", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.data.success) {
          setConsistency(res.data.consistency);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, []);

  const chartData = consistency?.logs
    ? [...consistency.logs].reverse().map((log: any, i: number) => ({
        name: `Day ${i + 1}`,
        score: Math.min((log.tasks_completed || 0) * 20, 100), // Fake score based on tasks
        hours: parseFloat(log.study_hours) || 0,
      }))
    : [{ name: "Day 1", score: 0, hours: 0 }];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="w-12 h-12 text-purple-500 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto py-4 sm:py-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black mb-1 sm:mb-2 text-white">Detailed Progress Tracker</h1>
          <p className="text-white/50 text-sm sm:text-base">Analyze your learning history and assessment milestones over the last 30 days.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            { icon: BookOpen, label: "Tasks Completed", value: consistency?.tasksCompleted || "0", color: "text-blue-400", bg: "bg-blue-400/10" },
            { icon: Target, label: "Consistency Score", value: `${consistency?.score || 0}%`, color: "text-purple-400", bg: "bg-purple-500/10" },
            { icon: Flame, label: "Login Streak", value: `${consistency?.streak || 0} Days`, color: "text-orange-400", bg: "bg-orange-500/10" },
            { icon: Clock, label: "Total Hours", value: `${consistency?.totalHours || 0}h`, color: "text-green-400", bg: "bg-green-500/10" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white/[0.03] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-white/10 hover:border-white/20 transition-all group"
            >
              <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl ${stat.bg} flex items-center justify-center mb-3 sm:mb-4 group-hover:scale-110 transition-transform`}>
                <stat.icon className={`${stat.color} sm:w-6 sm:h-6 w-5 h-5`} />
              </div>
              <p className="text-white/50 text-xs sm:text-sm font-medium">{stat.label}</p>
              <p className="text-xl sm:text-2xl font-black mt-1 text-white">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8 pb-10 sm:pb-0">
          <div className="bg-white/[0.03] rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-8 border border-white/10">
            <h3 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 text-white">Activity Score</h3>
            <div className="h-[250px] sm:h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" tick={{fontSize: 12}} />
                  <YAxis stroke="rgba(255,255,255,0.3)" tick={{fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0B0B0F", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff" }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} fillOpacity={1} fill="url(#colorScore)" name="Activity Score" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white/[0.03] rounded-2xl sm:rounded-[2.5rem] p-4 sm:p-8 border border-white/10">
            <h3 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 text-white">Time Investment (Hours)</h3>
            <div className="h-[250px] sm:h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" stroke="rgba(255,255,255,0.3)" tick={{fontSize: 12}} />
                  <YAxis stroke="rgba(255,255,255,0.3)" tick={{fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#0B0B0F", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff" }}
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                  />
                  <Bar dataKey="hours" fill="#10b981" radius={[4, 4, 0, 0]} name="Hours Spent" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProgressPage;
