import { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Button } from './ui/Button';
import { ThemeToggle } from './ThemeToggle';
import { Store, Menu, X, Compass, Info, LayoutDashboard, Search, ArrowRight, Sparkles } from 'lucide-react';
import { Footer } from './Footer';

export function Layout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  const handleMobileSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobileSearchQuery.trim()) return;
    setIsMobileMenuOpen(false);
    navigate(`/search?query=${encodeURIComponent(mobileSearchQuery.trim())}`);
  };

  const navLinks = [
    { label: 'Home', path: '/', icon: Store },
    { label: 'Explore & Map', path: '/search', icon: Compass },
    { label: 'About Us', path: '/about', icon: Info },
  ];

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors selection:bg-indigo-100 selection:text-indigo-900">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-slate-950/80 backdrop-blur-lg transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Brand Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="bg-indigo-600 dark:bg-indigo-500 p-2 rounded-xl group-hover:scale-105 group-hover:bg-indigo-700 dark:group-hover:bg-indigo-600 transition-all shadow-md shadow-indigo-500/20">
              <Store className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-heading font-bold text-xl tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                VendorConnect
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/50">
                  LIVE
                </span>
              </span>
            </div>
          </Link>
          
          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5 bg-slate-100/70 dark:bg-slate-900/60 p-1 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
            {navLinks.map((item) => {
              const active = isActive(item.path);
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          
          {/* Right Actions: Theme Toggle, and Auth / Portals */}
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />

            {localStorage.getItem("authToken") ? (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to={
                    localStorage.getItem("userRole") === "vendor"
                      ? "/vendor-dashboard"
                      : localStorage.getItem("userRole") === "admin"
                      ? "/admin-dashboard"
                      : "/user-dashboard"
                  }
                >
                  <Button variant="outline" size="sm" className="text-xs font-bold rounded-xl border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400">
                    <LayoutDashboard className="h-3.5 w-3.5 mr-1" />
                    {localStorage.getItem("userRole") === "vendor"
                      ? "Vendor Dashboard"
                      : localStorage.getItem("userRole") === "admin"
                      ? "Admin Portal"
                      : "My Dashboard"}
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    localStorage.removeItem("authToken");
                    localStorage.removeItem("userRole");
                    localStorage.removeItem("userName");
                    localStorage.removeItem("userEmail");
                    localStorage.removeItem("vendorId");
                    navigate("/auth");
                  }}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl cursor-pointer"
                >
                  Sign Out
                </Button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/auth">
                  <Button variant="outline" size="sm" className="text-xs font-semibold rounded-xl">
                    Sign In
                  </Button>
                </Link>
                <Link to="/auth">
                  <Button size="sm" className="text-xs font-semibold rounded-xl shadow-xs">
                    <Sparkles className="h-3 w-3 mr-1" /> Get Started
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle Button */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden sticky top-16 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 px-5 py-5 shadow-2xl animate-in slide-in-from-top-4 duration-300 space-y-4">
          
          {/* Mobile Quick Search Form */}
          <form onSubmit={handleMobileSearch} className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Find momos, chai, fresh greens..."
              value={mobileSearchQuery}
              onChange={(e) => setMobileSearchQuery(e.target.value)}
              className="w-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-4 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </form>

          {/* Navigation Links */}
          <div className="space-y-1 pt-1">
            {navLinks.map((item) => {
              const active = isActive(item.path);
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  to={item.path}
                  className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 opacity-50" />
                </Link>
              );
            })}

            {localStorage.getItem("authToken") && (
              <Link
                onClick={() => setIsMobileMenuOpen(false)}
                to={
                  localStorage.getItem("userRole") === "vendor"
                    ? "/vendor-dashboard"
                    : localStorage.getItem("userRole") === "admin"
                    ? "/admin-dashboard"
                    : "/user-dashboard"
                }
                className="flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <LayoutDashboard className="h-4 w-4 text-indigo-500" />
                  <span>
                    {localStorage.getItem("userRole") === "vendor"
                      ? "Vendor Dashboard"
                      : localStorage.getItem("userRole") === "admin"
                      ? "Admin Portal"
                      : "User Dashboard"}
                  </span>
                </div>
                <ArrowRight className="h-3.5 w-3.5 opacity-50" />
              </Link>
            )}
          </div>

          <div className="h-px bg-slate-200 dark:bg-slate-800 w-full my-2"></div>

          {/* Auth Action Buttons */}
          {localStorage.getItem("authToken") ? (
            <Button
              onClick={() => {
                localStorage.removeItem("authToken");
                localStorage.removeItem("userRole");
                localStorage.removeItem("userName");
                localStorage.removeItem("userEmail");
                localStorage.removeItem("vendorId");
                setIsMobileMenuOpen(false);
                navigate("/auth");
              }}
              variant="outline"
              className="w-full justify-center text-xs font-bold rounded-xl text-rose-600 border-rose-200 dark:border-rose-900 cursor-pointer"
            >
              Sign Out
            </Button>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <Link onClick={() => setIsMobileMenuOpen(false)} to="/auth" className="w-full">
                <Button variant="outline" className="w-full justify-center text-xs font-semibold rounded-xl">
                  Sign In
                </Button>
              </Link>
              <Link onClick={() => setIsMobileMenuOpen(false)} to="/auth" className="w-full">
                <Button className="w-full justify-center text-xs font-semibold rounded-xl">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
      
      {/* Page Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10 flex flex-col">
        <Outlet />
      </main>
      
      {/* Enhanced Global Footer */}
      <Footer />
    </div>
  );
}

