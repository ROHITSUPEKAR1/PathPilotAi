import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, Target, Rocket, Shield, Map, MessageSquare, BarChart2, CheckCircle } from "lucide-react";

const LandingPage = () => {
  return (
    <div className="bg-background min-h-screen text-foreground selection:bg-primary/30">
      {/* Navigation */}
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto border-b border-border/50">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center shadow-lg">
            <Rocket className="text-white" size={24} />
          </div>
          <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            PathPilotAi
          </span>
        </div>
        <div className="hidden md:flex space-x-8 text-muted font-medium">
          <a href="#features" className="hover:text-foreground transition-colors">Features</a>
          <a href="#how-it-works" className="hover:text-foreground transition-colors">How it works</a>
          <a href="#testimonials" className="hover:text-foreground transition-colors">Testimonials</a>
        </div>
        <div className="flex space-x-4">
          <Link to="/login" className="px-6 py-2 rounded-xl text-muted hover:text-foreground transition-all">
            Login
          </Link>
          <Link to="/signup" className="px-6 py-2 rounded-xl gradient-primary text-white font-semibold shadow-lg hover:shadow-primary/20 transition-all transform hover:-translate-y-0.5">
            Sign Up
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-20 pb-32 px-6 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/20 blur-[120px] rounded-full -z-10 animate-pulse" />
        
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full glass border-border mb-8">
              <Sparkles className="text-accent" size={16} />
              <span className="text-sm font-medium text-muted uppercase tracking-wider">AI-Powered Career Guidance</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black mb-8 leading-tight">
              Design Your <br />
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                Dream Career
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-muted max-w-3xl mx-auto mb-12 leading-relaxed">
              Discover your path, generate AI roadmaps, and track your progress toward professional excellence with our intelligent career assistant.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <Link to="/signup" className="px-10 py-4 rounded-2xl gradient-primary text-white font-bold text-lg shadow-xl hover:shadow-primary/30 transition-all flex items-center group">
                Start Your Journey
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a href="#features" className="px-10 py-4 rounded-2xl glass font-bold text-lg hover:bg-white/10 transition-all border-border">
                Explore Features
              </a>
            </div>
          </motion.div>

          {/* Animated Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="mt-24 relative max-w-5xl mx-auto"
          >
            <div className="glass rounded-[2rem] p-4 shadow-2xl border-white/10 relative overflow-hidden">
              <div className="bg-background rounded-2xl overflow-hidden aspect-video relative flex items-center justify-center p-8">
                {/* Mock UI elements */}
                <div className="absolute inset-0 grid grid-cols-12 gap-4 p-6">
                  <div className="col-span-3 space-y-4">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className="h-10 glass rounded-xl" />
                    ))}
                  </div>
                  <div className="col-span-9 space-y-6">
                    <div className="h-20 gradient-primary-soft rounded-2xl glass" />
                    <div className="grid grid-cols-2 gap-4">
                      <div className="h-40 glass rounded-2xl" />
                      <div className="h-40 glass rounded-2xl" />
                    </div>
                  </div>
                </div>
                <div className="text-center z-10">
                  <Target size={64} className="text-primary mx-auto mb-4 animate-bounce" />
                  <p className="text-2xl font-bold">Interactive Dashboard</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32 px-6 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Built for Modern Students</h2>
            <p className="text-muted text-lg max-w-2xl mx-auto">Everything you need to go from curiosity to career-ready.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Target, title: "AI Recommendations", desc: "Interactive questionnaires that analyze your skills and interests." },
              { icon: Map, title: "Custom Roadmaps", desc: "Step-by-step learning paths tailored to your specific career goals." },
              { icon: MessageSquare, title: "AI Mentor", desc: "24/7 access to an intelligent assistant for all your career queries." },
              { icon: BarChart2, title: "Progress Tracking", desc: "Visual analytics to monitor your learning journey and milestones." },
              { icon: CheckCircle, title: "Skill Assessments", desc: "Weekly tests to validate your knowledge as you progress." },
              { icon: Shield, title: "Resource Library", desc: "Curated learning materials from around the web, filtered by price and difficulty." }
            ].map((feature, i) => (
              <div key={i} className="p-8 glass rounded-3xl border-border hover:border-primary transition-colors group">
                <div className="w-16 h-16 rounded-2xl gradient-secondary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg">
                  <feature.icon className="text-white" size={32} />
                </div>
                <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                <p className="text-muted leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 border-t border-border/50">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-2 mb-8 md:mb-0">
            <Rocket className="text-primary" size={24} />
            <span className="text-2xl font-bold">PathPilotAi</span>
          </div>
          <p className="text-muted">&copy; 2026 PathPilotAi. All rights reserved.</p>
          <div className="flex space-x-6 mt-8 md:mt-0">
            <a href="#" className="text-muted hover:text-foreground transition-colors">Twitter</a>
            <a href="#" className="text-muted hover:text-foreground transition-colors">LinkedIn</a>
            <a href="#" className="text-muted hover:text-foreground transition-colors">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
