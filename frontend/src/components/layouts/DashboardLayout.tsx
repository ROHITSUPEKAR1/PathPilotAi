import { useState } from "react";
import Sidebar from "./Sidebar";
import { User, Menu } from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  const fullName = user?.name || "John Doe";
  const userCourse = user?.course || "College Student";

  return (
    <div className="flex min-h-screen bg-[#0B0B0F] text-white overflow-hidden">
      <Sidebar isOpen={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />

      {/* Main content — offset on large screens only */}
      <div className="flex-1 lg:ml-64 relative bg-[#0B0B0F] h-screen overflow-y-auto w-full">
        {/* Subtle Background Glow */}
        <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[250px] bg-purple-600/10 blur-[150px] rounded-full pointer-events-none -z-0" />

        {/* Header */}
        <header className="h-16 lg:h-20 border-b border-white/5 px-4 sm:px-6 lg:px-8 flex items-center justify-between sticky top-0 bg-[#0B0B0F]/90 backdrop-blur-xl z-30">
          {/* Left: Hamburger + Title */}
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-xl hover:bg-white/10 text-white/60 transition-colors"
              aria-label="Toggle menu"
            >
              <Menu size={22} />
            </button>
            <h2 className="text-base sm:text-lg lg:text-xl font-black bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent truncate">
              PathPilotAi
            </h2>
          </div>

          {/* Right: User info */}
          <div className="flex items-center space-x-3">
            <div className="text-right mr-1 hidden sm:block">
              <p className="text-sm font-bold text-white truncate max-w-[120px] lg:max-w-none">{fullName}</p>
              <p className="text-[10px] uppercase tracking-widest font-bold text-white/40">{userCourse}</p>
            </div>
            <div className="w-9 h-9 lg:w-10 lg:h-10 rounded-xl bg-gradient-to-br from-purple-600 to-violet-600 flex items-center justify-center border border-purple-500/30 shadow-lg shadow-purple-500/20 flex-shrink-0">
              <User size={16} className="text-white" />
            </div>
          </div>
        </header>

        {/* Main content area */}
        <main className="p-4 sm:p-6 lg:p-8 pb-24 relative z-10 w-full overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
