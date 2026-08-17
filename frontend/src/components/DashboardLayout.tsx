import { Link, useLocation } from 'react-router-dom';
import { Store, LogOut } from 'lucide-react';
import type { ReactNode } from 'react';
import { ThemeToggle } from './ThemeToggle';

interface SidebarLink {
  icon: any;
  label: string;
  href?: string;
  active?: boolean;
  onClick?: () => void;
  badge?: string | number;
}

interface DashboardLayoutProps {
  title: string;
  links: SidebarLink[];
  children: ReactNode;
}

export function DashboardLayout({ title, links, children }: DashboardLayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row transition-colors">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col md:min-h-screen sticky top-0 z-40">
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <Store className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white">VendorConnect</span>
          </Link>
          <div className="md:hidden">
            <ThemeToggle />
          </div>
        </div>

        <div className="p-4 py-6 flex-1 flex flex-col">
          <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4 px-3">
            {title}
          </div>
          <nav className="flex-1 space-y-1">
            {links.map((link) => {
              const active = link.active !== undefined 
                ? link.active 
                : (link.href && (location.pathname + location.hash === link.href || (link.href !== '/' && location.pathname === link.href)));

              if (link.onClick) {
                return (
                  <button
                    key={link.label}
                    onClick={link.onClick}
                    className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-xl transition-all text-left cursor-pointer ${
                      active 
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400 font-bold shadow-xs' 
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                  >
                    <div className="flex items-center">
                      <link.icon className={`mr-3 flex-shrink-0 h-5 w-5 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`} />
                      <span>{link.label}</span>
                    </div>
                    {link.badge !== undefined && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        active 
                          ? 'bg-indigo-600 text-white dark:bg-indigo-500' 
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}>
                        {link.badge}
                      </span>
                    )}
                  </button>
                );
              }

              return (
                <Link
                  key={link.label}
                  to={link.href || '#'}
                  className={`flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-xl transition-all ${
                    active 
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400 font-bold shadow-xs' 
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center">
                    <link.icon className={`mr-3 flex-shrink-0 h-5 w-5 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`} />
                    <span>{link.label}</span>
                  </div>
                  {link.badge !== undefined && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      active 
                        ? 'bg-indigo-600 text-white dark:bg-indigo-500' 
                        : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}>
                      {link.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
          
          <div className="mt-8 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <Link
              to="/auth"
              className="flex items-center flex-1 px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 rounded-xl transition-colors"
              onClick={() => localStorage.removeItem('authToken')}
            >
              <LogOut className="mr-3 h-5 w-5 opacity-70" />
              Sign Out
            </Link>
            <div className="hidden md:block">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 pb-10">
        <div className="p-4 sm:p-6 lg:p-8 flex-1 w-full max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
