import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Button } from './ui/Button';
import { Store, Menu, X } from 'lucide-react';
import { Footer } from './Footer';

export function Layout() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors selection:bg-indigo-100 selection:text-indigo-900">
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md">
        <div className="container mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-indigo-600 p-1.5 rounded-lg group-hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-500/20">
              <Store className="h-5 w-5 text-white" />
            </div>
            <span className="font-heading font-medium text-2xl tracking-tight text-slate-900 dark:text-white">VendorConnect</span>
          </Link>
          
          <div className="flex items-center gap-6">
            <nav className="hidden md:flex items-center gap-6">
              <Link to="/" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Home Page</Link>
              <Link to="/about" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">About Us</Link>
              <Link to="/vendor/1" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Vendor</Link>
              <Link to="/search" className="text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Search</Link>
            </nav>
            
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 hidden md:block"></div>
            
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-3">
                <Link to="/auth">
                  <Button variant="ghost" size="sm">Log in</Button>
                </Link>
                <Link to="/auth">
                  <Button size="sm">Get Started</Button>
                </Link>
              </div>
              <button 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden sticky top-16 z-40 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-4 flex flex-col gap-4 shadow-lg animate-in slide-in-from-top-2">
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/" className="text-base font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400">Home Page</Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/about" className="text-base font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400">About Us</Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/vendor/1" className="text-base font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400">Vendor</Link>
          <Link onClick={() => setIsMobileMenuOpen(false)} to="/search" className="text-base font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400">Search</Link>
          
          <div className="h-px bg-slate-200 dark:bg-slate-800 w-full my-2"></div>
          
          <div className="flex flex-col gap-3">
            <Link onClick={() => setIsMobileMenuOpen(false)} to="/auth" className="w-full">
              <Button variant="outline" className="w-full justify-center">Log in</Button>
            </Link>
            <Link onClick={() => setIsMobileMenuOpen(false)} to="/auth" className="w-full">
              <Button className="w-full justify-center">Get Started</Button>
            </Link>
          </div>
        </div>
      )}
      
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 flex flex-col">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
