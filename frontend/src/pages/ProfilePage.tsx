import DashboardLayout from "@/components/layouts/DashboardLayout";
import { User, Mail, Building2, GraduationCap, Camera } from "lucide-react";
import { motion } from "framer-motion";

const ProfilePage = () => {
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  const fullName = user?.name || "Student";
  const email = user?.email || "student@example.com";
  const course = user?.selected_career || user?.course || "Learning Web Development";
  const college = user?.college || "Self Taught";

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6 sm:space-y-8 py-4 sm:py-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black mb-1 sm:mb-2 text-white">Account Settings</h1>
          <p className="text-white/50 text-sm sm:text-base">Manage your profile information and preferences.</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/[0.03] border border-white/10 rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-8 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-40 h-40 sm:w-64 sm:h-64 bg-purple-500/10 blur-[60px] sm:blur-[80px] rounded-full pointer-events-none" />
          
          <div className="flex flex-col md:flex-row gap-8 sm:gap-10 items-center md:items-start relative z-10">
            <div className="relative group cursor-pointer flex-shrink-0">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-purple-600 to-violet-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                <span className="text-4xl sm:text-5xl font-black text-white">{fullName.charAt(0)}</span>
              </div>
              <div className="absolute inset-0 bg-black/60 rounded-2xl sm:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                <Camera className="text-white w-6 h-6 sm:w-8 sm:h-8" />
              </div>
            </div>

            <div className="flex-1 w-full space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-white/40 ml-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                    <input
                      type="text"
                      readOnly
                      className="w-full bg-[#0B0B0F]/50 border border-white/5 rounded-xl py-3 sm:py-4 pl-12 pr-4 text-white/70 cursor-not-allowed focus:outline-none text-sm sm:text-base"
                      value={fullName}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-white/40 ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                    <input
                      type="email"
                      readOnly
                      className="w-full bg-[#0B0B0F]/50 border border-white/5 rounded-xl py-3 sm:py-4 pl-12 pr-4 text-white/70 cursor-not-allowed focus:outline-none text-sm sm:text-base"
                      value={email}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-white/40 ml-1">College/University</label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                    <input
                      type="text"
                      className="w-full bg-[#0B0B0F] border border-white/10 rounded-xl py-3 sm:py-4 pl-12 pr-4 focus:outline-none focus:border-purple-500 transition-colors text-white text-sm sm:text-base"
                      defaultValue={college}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-white/40 ml-1">Career Goal</label>
                  <div className="relative">
                    <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
                    <input
                      type="text"
                      className="w-full bg-[#0B0B0F] border border-white/10 rounded-xl py-3 sm:py-4 pl-12 pr-4 focus:outline-none focus:border-purple-500 transition-colors text-white text-sm sm:text-base"
                      defaultValue={course}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 sm:pt-8 border-t border-white/5 flex flex-col-reverse sm:flex-row justify-end space-y-4 space-y-reverse sm:space-y-0 sm:space-x-4">
                <button className="w-full sm:w-auto px-6 py-3.5 sm:py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition-all mt-4 sm:mt-0">
                  Cancel
                </button>
                <button className="w-full sm:w-auto px-6 py-3.5 sm:py-3 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 text-white font-bold shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all">
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
