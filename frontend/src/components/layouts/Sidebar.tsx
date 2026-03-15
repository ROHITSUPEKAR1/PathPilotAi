import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, GraduationCap, Map, BookOpen, BarChart2, CheckCircle, MessageSquare, Settings, LogOut, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

const Sidebar = ({ isOpen, onToggle }: SidebarProps) => {
  const location = useLocation();

  // Close sidebar on route change (mobile)
  useEffect(() => {
    if (window.innerWidth < 1024) {
      onToggle && isOpen && onToggle();
    }
  }, [location.pathname]);

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard" },
    { icon: GraduationCap, label: "Career Assessment", path: "/onboarding" },
    { icon: Map, label: "AI Roadmap", path: "/roadmap" },
    { icon: BookOpen, label: "Resources", path: "/resources" },
    { icon: BarChart2, label: "Progress", path: "/progress" },
    { icon: CheckCircle, label: "Weekly Test", path: "/test" },
    { icon: MessageSquare, label: "AI Mentor", path: "/chat" },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed top-0 left-0 h-screen bg-[#0B0B0F]/95 backdrop-blur-xl border-r border-white/10 flex flex-col z-50 transition-transform duration-300 ease-in-out",
          "w-[280px] lg:w-64",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo + Close for mobile */}
        <div className="p-5 flex items-center justify-between">
          <h1 className="text-xl font-black bg-gradient-to-r from-purple-400 to-green-400 bg-clip-text text-transparent">
            PathPilotAi
          </h1>
          <button
            onClick={onToggle}
            className="lg:hidden p-2 rounded-lg hover:bg-white/10 text-white/60 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 font-bold text-sm",
                location.pathname === item.path
                  ? "bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg shadow-purple-500/20"
                  : "text-white/50 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon size={18} className={location.pathname === item.path ? "text-white" : "text-white/40"} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="p-3 border-t border-white/10 space-y-1">
          <Link
            to="/profile"
            className={cn(
              "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all font-bold text-sm",
              location.pathname === "/profile"
                ? "bg-white/10 text-white"
                : "text-white/50 hover:text-white hover:bg-white/5"
            )}
          >
            <Settings size={18} className="text-white/40" />
            <span>Settings</span>
          </Link>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              localStorage.removeItem("career_predictions");
              window.location.href = "/login";
            }}
            className="w-full flex items-center space-x-3 px-4 py-3 text-red-400/80 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all font-bold text-sm"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
