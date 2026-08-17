import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Store, 
  MessageSquare, 
  Send, 
  Heart, 
  ArrowUp, 
  CheckCircle2, 
  Mail, 
  Phone, 
  MapPin, 
  Sparkles, 
  X,
  Globe,
  Share2
} from 'lucide-react';
import { Button } from './ui/Button';

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [subscribing, setSubscribing] = useState(false);
  
  // Feedback / Chat Modal State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setSubscribing(true);
    setTimeout(() => {
      setSubscribing(false);
      setSubscribed(true);
      setEmail('');
    }, 600);
  };

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackMsg.trim()) return;
    setFeedbackSent(true);
    setTimeout(() => {
      setFeedbackMsg('');
      setTimeout(() => {
        setFeedbackSent(false);
        setIsChatOpen(false);
      }, 1500);
    }, 800);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative bg-slate-900 text-slate-300 dark:bg-slate-950 border-t border-slate-800 transition-colors">
      
      {/* Top Banner / Newsletter Highlight */}
      <div className="border-b border-slate-800/80 bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-slate-900/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5" /> Stay in the Loop
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Discover the best street tastes first
              </h3>
              <p className="text-sm text-slate-400 max-w-lg">
                Join 25,000+ street food lovers getting weekly updates on top-rated local stalls, seasonal delights, and vendor stories.
              </p>
            </div>

            <div className="lg:col-span-6">
              {subscribed ? (
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-semibold animate-in fade-in">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span>Thank you for subscribing! Check your inbox soon for local street food recommendations.</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                    <input
                      type="email"
                      required
                      placeholder="Enter your email address..."
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-850 dark:bg-slate-900 border border-slate-700/80 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    disabled={subscribing}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-500/20 whitespace-nowrap"
                  >
                    {subscribing ? 'Subscribing...' : 'Subscribe'}
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12">
          
          {/* Col 1: Brand & Bio */}
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="bg-indigo-600 p-2 rounded-xl group-hover:scale-105 transition-transform shadow-md shadow-indigo-500/30">
                <Store className="h-5 w-5 text-white" />
              </div>
              <span className="font-heading font-extrabold text-2xl tracking-tight text-white">
                VendorConnect
              </span>
            </Link>
            
            <p className="text-indigo-300/90 font-medium text-sm">
              "Bhaiya! VendorConnect Pe Ho Kya?" 🚀
            </p>
            
            <p className="text-sm text-slate-400 leading-relaxed pr-4">
              Digitizing India's vibrant street commerce. We help neighborhood food carts, tea stalls, and local growers get discovered and loved by thousands.
            </p>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
              All Systems Operational
            </div>
          </div>

          {/* Col 2: Explore */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-sm font-bold tracking-wider uppercase text-white">
              Discover
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/search" className="text-slate-400 hover:text-indigo-400 transition-colors">
                  All Street Vendors
                </Link>
              </li>
              <li>
                <Link to="/search?category=Food" className="text-slate-400 hover:text-indigo-400 transition-colors">
                  Street Food & Momos
                </Link>
              </li>
              <li>
                <Link to="/search?category=Snacks" className="text-slate-400 hover:text-indigo-400 transition-colors">
                  Chaat & Snacks
                </Link>
              </li>
              <li>
                <Link to="/search?category=Tea+%26+Coffee" className="text-slate-400 hover:text-indigo-400 transition-colors">
                  Chai & Coffee
                </Link>
              </li>
              <li>
                <Link to="/search?category=Vegetables" className="text-slate-400 hover:text-indigo-400 transition-colors">
                  Fresh Farm Greens
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Portals & Company */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-bold tracking-wider uppercase text-white">
              Platform & Hubs
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="text-slate-400 hover:text-indigo-400 transition-colors">
                  About Us & Story
                </Link>
              </li>
              <li>
                <Link to="/user-dashboard" className="text-slate-400 hover:text-indigo-400 transition-colors">
                  User Dashboard
                </Link>
              </li>
              <li>
                <Link to="/vendor-dashboard" className="text-slate-400 hover:text-indigo-400 transition-colors">
                  Vendor Partner Hub
                </Link>
              </li>
              <li>
                <Link to="/admin-dashboard" className="text-slate-400 hover:text-indigo-400 transition-colors">
                  Admin Control Panel
                </Link>
              </li>
              <li>
                <Link to="/auth" className="text-slate-400 hover:text-indigo-400 transition-colors">
                  Register as a Vendor
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Contact & Legal */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="text-sm font-bold tracking-wider uppercase text-white">
              Contact & Help
            </h4>
            
            <div className="space-y-2 text-sm text-slate-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                <span>#1447 D, Sector 110, Mohali, Punjab, India</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-indigo-400 shrink-0" />
                <a href="mailto:app.vendorconnect@gmail.com" className="hover:text-white transition-colors">
                  app.vendorconnect@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-indigo-400 shrink-0" />
                <a href="tel:+918847240769" className="hover:text-white transition-colors">
                  +91-8847240769
                </a>
              </div>
            </div>

            {/* Social Links */}
            <div className="pt-2 flex items-center gap-2.5">
              <a href="#" className="p-2 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-400 hover:text-white transition-colors" aria-label="Website">
                <Globe className="h-4 w-4" />
              </a>
              <a href="#" className="p-2 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-400 hover:text-white transition-colors" aria-label="Instagram">
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
              <a href="#" className="p-2 rounded-xl bg-slate-800 hover:bg-indigo-600 text-slate-400 hover:text-white transition-colors" aria-label="Community">
                <Share2 className="h-4 w-4" />
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Legal & Copyright Bar */}
      <div className="border-t border-slate-800/80 bg-slate-950/60 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-1.5 text-center sm:text-left">
            <span>© 2026 VendorConnect Infotech Pvt. Ltd. Crafted with</span>
            <Heart className="h-3.5 w-3.5 text-rose-500 inline fill-rose-500" />
            <span>for Indian Street Commerce.</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-slate-400">
            <Link to="/terms" className="hover:text-indigo-400 transition-colors">
              Terms & Conditions
            </Link>
            <Link to="/privacy" className="hover:text-indigo-400 transition-colors">
              Privacy Policy
            </Link>
            <Link to="/cookie" className="hover:text-indigo-400 transition-colors">
              Cookie Policy
            </Link>
            <button 
              onClick={scrollToTop} 
              className="flex items-center gap-1 hover:text-white text-indigo-400 transition-colors font-semibold"
            >
              <ArrowUp className="h-3.5 w-3.5" /> Top
            </button>
          </div>
        </div>
      </div>

      {/* Floating Interactive Live Support / Feedback Button */}
      <button 
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="fixed bottom-6 right-6 z-40 p-3.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-xl shadow-indigo-600/30 hover:scale-105 transition-all focus:outline-none focus:ring-4 focus:ring-indigo-400/30"
        aria-label="Open Instant Support"
      >
        <MessageSquare className="w-6 h-6" />
      </button>

      {/* Interactive Support Modal Popup */}
      {isChatOpen && (
        <div className="fixed bottom-22 right-6 z-50 w-80 sm:w-96 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-5 animate-in slide-in-from-bottom-5 duration-300">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                <MessageSquare className="h-4 w-4" />
              </div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">VendorConnect Support</h4>
            </div>
            <button 
              onClick={() => setIsChatOpen(false)} 
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="py-4 text-xs text-slate-600 dark:text-slate-300 space-y-3">
            <p>
              Hi there! 👋 Need assistance finding a stall, onboarding your cart, or reporting a bug? Leave a message below:
            </p>
            
            {feedbackSent ? (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                Message received! Our team will respond shortly.
              </div>
            ) : (
              <form onSubmit={handleSendFeedback} className="space-y-3">
                <textarea
                  rows={3}
                  required
                  value={feedbackMsg}
                  onChange={(e) => setFeedbackMsg(e.target.value)}
                  placeholder="Type your message or inquiry..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
                <Button type="submit" size="sm" className="w-full justify-center text-xs font-semibold">
                  <Send className="h-3 w-3 mr-1.5" /> Send Message
                </Button>
              </form>
            )}
          </div>
        </div>
      )}

    </footer>
  );
}

