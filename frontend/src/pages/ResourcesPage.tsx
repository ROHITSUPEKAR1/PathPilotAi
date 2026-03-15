import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import { Search, Filter, Play, Code, Star, X, Loader2, Sparkles } from "lucide-react";
import axios from "axios";

interface VideoResource {
  id: number;
  title: string;
  platform: string;
  type: string;
  level: string;
  price: string;
  rating: number;
  link: string;
  thumbnail: string;
  description?: string;
}

const ResourcesPage = () => {
  const [filter, setFilter] = useState("all");
  const [level, setLevel] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeVideo, setActiveVideo] = useState<string | null>(null);
  const [resources, setResources] = useState<VideoResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [careerGoal, setCareerGoal] = useState("Your Career");

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;

        const res = await axios.get("http://localhost:5000/api/ai/resources", {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data.success) {
          setResources(res.data.resources);
          setCareerGoal(res.data.career || "Your Career");
        }
      } catch (err) {
        console.error("Failed to fetch resources:", err);
        // Fallback: use user's career from localStorage for display
        const userStr = localStorage.getItem("user");
        if (userStr) {
          const user = JSON.parse(userStr);
          setCareerGoal(user.selected_career || "Your Career");
        }
      } finally {
        setLoading(false);
      }
    };
    fetchResources();
  }, []);

  const filtered = resources.filter(res =>
    (filter === "all" || res.type === filter) &&
    (level === "all" || res.level === level) &&
    (res.title.toLowerCase().includes(searchQuery.toLowerCase()) || res.platform.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
          <Loader2 className="animate-spin text-purple-500" size={48} />
          <p className="text-white/50 font-medium">Loading personalized resources for your career...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-10">
        <div>
          <div className="flex items-center space-x-3 mb-3">
            <Sparkles className="text-purple-400" size={18} />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-purple-400">Personalized for {careerGoal}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black mb-3 sm:mb-4 text-white">Learning Resources</h1>
          <p className="text-white/50 text-sm sm:text-base">AI-curated video materials tailored to your <span className="text-purple-400 font-bold">{careerGoal}</span> journey.</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-between items-stretch sm:items-center bg-white/[0.03] p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] border border-white/10">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50" size={18} />
            <input
              type="text"
              placeholder="Search video resources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0B0B0F] border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-purple-500 text-white placeholder-white/30 transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-4 w-full md:w-auto">
            <div className="flex items-center space-x-2">
              <Filter size={16} className="text-white/50" />
              <select
                className="bg-[#0B0B0F] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500 text-white"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Prices</option>
                <option value="free">Free</option>
                <option value="paid">Paid</option>
              </select>
            </div>

            <select
              className="bg-[#0B0B0F] border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-purple-500 text-white"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
            >
              <option value="all">All Levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        {/* Video Player Modal */}
        {activeVideo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-sm">
            <div className="w-full max-w-5xl bg-[#0B0B0F] border border-white/10 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl relative">
              <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                <h3 className="font-bold text-lg text-white">Video Player</h3>
                <button
                  onClick={() => setActiveVideo(null)}
                  className="p-2 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="aspect-video w-full">
                <iframe
                  width="100%"
                  height="100%"
                  src={activeVideo}
                  title="Video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          </div>
        )}

        {/* Resource Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8">
          {filtered.map((res) => (
            <div
              key={res.id}
              className="bg-white/[0.03] rounded-2xl sm:rounded-[2rem] border border-white/10 group hover:border-purple-500/50 hover:shadow-lg hover:shadow-purple-500/10 transition-all flex flex-col relative overflow-hidden"
            >
              {/* Thumbnail Container */}
              <div
                className="w-full h-40 sm:h-48 bg-white/5 relative cursor-pointer"
                onClick={() => setActiveVideo(res.link)}
              >
                <img
                  src={res.thumbnail}
                  alt={res.title}
                  className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://placehold.co/640x360/1a1a2e/7F5AF0?text=${encodeURIComponent(res.title.slice(0, 20))}`;
                  }}
                />
                {/* Play Button Overlay */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-16 h-16 bg-purple-600/90 rounded-full flex items-center justify-center pl-1 backdrop-blur-sm shadow-xl">
                    <Play fill="currentColor" className="text-white" size={28} />
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    <span className={`text-[10px] uppercase font-black tracking-widest px-3 py-1 rounded-full ${res.level === 'beginner' ? 'bg-green-500/20 text-green-400' : res.level === 'advanced' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                      {res.level}
                    </span>
                  </div>
                  <div className="flex items-center space-x-1 text-yellow-400 font-bold text-sm bg-yellow-400/10 px-3 py-1 rounded-full">
                    <Star size={12} fill="currentColor" />
                    <span>{res.rating}</span>
                  </div>
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-bold mb-2 group-hover:text-purple-400 transition-colors leading-snug">{res.title}</h3>
                  {res.description && (
                    <p className="text-white/40 text-xs mb-3 leading-relaxed">{res.description}</p>
                  )}
                  <p className="text-white/50 text-sm mb-6 flex items-center space-x-2">
                    <Code size={14} />
                    <span>{res.platform}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-auto">
                  <div>
                    <p className="text-[10px] text-white/40 uppercase font-bold tracking-widest mb-1">Access</p>
                    <p className="font-bold text-green-400">{res.price}</p>
                  </div>
                  <button
                    onClick={() => setActiveVideo(res.link)}
                    className="flex items-center space-x-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-xs sm:text-sm border border-white/10 transition-all group-hover:bg-purple-600 group-hover:border-purple-500"
                  >
                    <span>Watch Now</span>
                    <Play size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12 sm:py-20 bg-white/[0.03] border border-white/10 rounded-2xl sm:rounded-[2rem]">
            <Search className="text-white/20 mx-auto mb-4" size={48} />
            <h3 className="text-xl font-bold text-white mb-2">No resources found</h3>
            <p className="text-white/50">Try adjusting your search criteria or filters.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ResourcesPage;
