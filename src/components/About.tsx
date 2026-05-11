import React from 'react';
import { motion } from 'motion/react';
import { 
  BookOpen, 
  Layout, 
  MessageSquare, 
  User, 
  Settings as SettingsIcon, 
  PlusSquare, 
  CheckCircle2, 
  ArrowRight,
  Info,
  HelpCircle,
  ShieldCheck
} from 'lucide-react';

export const About = () => {
  const features = [
    {
      icon: <Layout className="w-6 h-6" />,
      title: "The Feed",
      description: "Your central hub for all activity. See what others are sharing in real-time.",
      instruction: "Scroll through the feed to stay updated. You can like and comment on posts to engage with the community."
    },
    {
      icon: <PlusSquare className="w-6 h-6" />,
      title: "Creating Content",
      description: "Share your thoughts, photos, and updates with the world.",
      instruction: "Click the 'Create Post' button in the sidebar. You can add text and even upload images to make your posts stand out."
    },
    {
      icon: <MessageSquare className="w-6 h-6" />,
      title: "Real-time Chat",
      description: "Connect instantly with other users through our integrated chat system.",
      instruction: "Navigate to the Chat section to start a conversation. Messages are delivered instantly, making communication seamless."
    },
    {
      icon: <User className="w-6 h-6" />,
      title: "Your Profile",
      description: "Manage your personal brand and see your history of activity.",
      instruction: "Visit your profile to see your posts and edit your information. A complete profile helps others get to know you better."
    },
    {
      icon: <SettingsIcon className="w-6 h-6" />,
      title: "Customization",
      description: "Tailor the application to your preferences.",
      instruction: "Use the Settings page to update your account details, change your password, or manage your privacy."
    }
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      {/* Teacher Persona Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 text-primary mb-6">
          <BookOpen className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-bold tracking-tight mb-4">Welcome to SocialConnect Guide</h1>
        <p className="text-xl text-text/60 max-w-2xl mx-auto">
          Hello! I'm your SocialConnect guide. Think of me as your personal teacher, here to help you master every corner of this platform.
        </p>
      </motion.div>

      {/* App Screenshot Mockup */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="relative mb-24 rounded-2xl overflow-hidden border border-border bg-card shadow-2xl"
      >
        <div className="bg-muted/50 px-4 py-2 border-bottom border-border flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/20" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/20" />
            <div className="w-3 h-3 rounded-full bg-green-500/20" />
          </div>
          <div className="mx-auto text-xs font-mono text-text/40">socialconnect.app/feed</div>
        </div>
        
        <div className="aspect-video bg-background p-8 flex gap-6">
          {/* Mock Sidebar */}
          <div className="w-1/4 space-y-4 opacity-40">
            <div className="h-8 w-full bg-muted rounded-lg" />
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-10 w-full bg-muted rounded-lg" />
              ))}
            </div>
          </div>
          
          {/* Mock Feed */}
          <div className="flex-1 space-y-6">
            <div className="h-32 w-full bg-muted rounded-xl border border-dashed border-primary/20 flex items-center justify-center">
              <span className="text-primary/40 font-medium">Main Content Area</span>
            </div>
            <div className="space-y-4">
              {[1, 2].map(i => (
                <div key={i} className="p-4 bg-muted/30 rounded-xl space-y-3">
                  <div className="flex gap-3 items-center">
                    <div className="w-10 h-10 rounded-full bg-muted" />
                    <div className="space-y-1">
                      <div className="h-3 w-24 bg-muted rounded" />
                      <div className="h-2 w-16 bg-muted rounded" />
                    </div>
                  </div>
                  <div className="h-4 w-full bg-muted rounded" />
                  <div className="h-4 w-3/4 bg-muted rounded" />
                </div>
              ))}
            </div>
          </div>
          
          {/* Mock Trends */}
          <div className="w-1/4 space-y-4 opacity-40 hidden md:block">
            <div className="h-48 w-full bg-muted rounded-xl" />
            <div className="h-32 w-full bg-muted rounded-xl" />
          </div>
        </div>

        {/* Floating Instruction Labels */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 p-3 bg-primary text-white rounded-lg shadow-lg text-xs font-bold animate-bounce">
          1. Navigation
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 p-3 bg-primary text-white rounded-lg shadow-lg text-xs font-bold animate-bounce [animation-delay:0.2s]">
          2. Content Feed
        </div>
        <div className="absolute top-1/3 right-1/4 translate-x-1/2 p-3 bg-primary text-white rounded-lg shadow-lg text-xs font-bold animate-bounce [animation-delay:0.4s]">
          3. Trending
        </div>
      </motion.div>

      {/* Instructional Content */}
      <div className="grid md:grid-cols-2 gap-12 mb-24">
        <div className="space-y-6">
          <h2 className="text-3xl font-bold flex items-center gap-3">
            <HelpCircle className="text-primary" />
            How to Use
          </h2>
          <p className="text-text/60 leading-relaxed">
            SocialConnect is designed to be intuitive and powerful. Whether you're here to share your latest project or just to see what your friends are up to, everything is just a click away.
          </p>
          <ul className="space-y-4">
            {[
              "Start by exploring the Feed to see the latest community activity.",
              "Create your first post to introduce yourself to others.",
              "Complete your profile with a bio and avatar to build your presence.",
              "Use the search and trends to find topics that interest you."
            ].map((item, i) => (
              <li key={i} className="flex gap-3 items-start">
                <CheckCircle2 className="w-5 h-5 text-green-500 mt-1 shrink-0" />
                <span className="text-text/80">{item}</span>
              </li>
            ))}
          </ul>
        </div>
        
        <div className="bg-muted/30 p-8 rounded-2xl border border-border">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <ShieldCheck className="text-primary" />
            Safety & Privacy
          </h3>
          <p className="text-text/60 text-sm leading-relaxed mb-6">
            Your safety is our priority. We've built in robust moderation and privacy tools to ensure your experience is positive and secure.
          </p>
          <div className="space-y-4">
            <div className="p-4 bg-background rounded-xl border border-border">
              <div className="font-bold text-sm mb-1">Moderation</div>
              <div className="text-xs text-text/60">Our automated systems and community guidelines keep the platform clean.</div>
            </div>
            <div className="p-4 bg-background rounded-xl border border-border">
              <div className="font-bold text-sm mb-1">Data Control</div>
              <div className="text-xs text-text/60">You have full control over your data and who can see your content.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Breakdown */}
      <div className="space-y-12">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4">Platform Instructions</h2>
          <p className="text-text/60">A detailed breakdown of every feature at your fingertips.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="p-6 bg-card border border-border rounded-2xl hover:border-primary/50 transition-colors group"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
              <p className="text-text/60 text-sm mb-4 leading-relaxed">
                {feature.description}
              </p>
              <div className="pt-4 border-t border-border/50">
                <div className="text-[10px] uppercase tracking-widest font-bold text-primary mb-2">Teacher's Note</div>
                <p className="text-xs text-text/80 italic leading-relaxed">
                  "{feature.instruction}"
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Final Call to Action */}
      <motion.div 
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        className="mt-24 p-12 bg-primary text-white rounded-3xl text-center relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-white rounded-full translate-x-1/2 translate-y-1/2 blur-3xl" />
        </div>
        
        <h2 className="text-3xl font-bold mb-6">Ready to get started?</h2>
        <p className="text-white/80 mb-8 max-w-xl mx-auto">
          Now that you know the ropes, it's time to jump in and start connecting. The community is waiting for you!
        </p>
        <button 
          onClick={() => window.location.href = '/'}
          className="px-8 py-4 bg-white text-primary rounded-full font-bold hover:bg-white/90 transition-colors inline-flex items-center gap-2"
        >
          Go to Feed
          <ArrowRight className="w-5 h-5" />
        </button>
      </motion.div>
    </div>
  );
};
