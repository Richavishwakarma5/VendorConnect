import { Link, useLocation } from 'react-router-dom';
import { Store, LogOut } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import type { ReactNode } from 'react';

interface SidebarLink {
  icon: any;
  label: string;
  href: string;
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
              const active = location.pathname.includes(link.href) || (link.href !== '/' && location.pathname === link.href);
              return (
                <Link
                  key={link.label}
                  to={link.href}
                  className={`flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all ${
                    active 
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400' 
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white'
                  }`}
                >
                  <link.icon className={`mr-3 flex-shrink-0 h-5 w-5 ${active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-500'}`} />
                  {link.label}
                </Link>
              );
            })}
          </nav>
          
          <div className="mt-8 pt-4 border-t border-slate-200 dark:border-slate-800">
            <Link
              to="/auth"
              className="flex items-center w-full px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400 rounded-xl transition-colors"
              onClick={() => localStorage.removeItem('authToken')}
            >
              <LogOut className="mr-3 h-5 w-5 opacity-70" />
              Sign Out
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 pb-10">
        <header className="h-16 hidden md:flex items-center justify-end px-8 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur shrink-0 sticky top-0 z-30">
           <ThemeToggle />
        </header>
        <div className="p-4 sm:p-6 lg:p-8 flex-1 w-full max-w-6xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
