import { useState } from 'react';
import { Cookie as CookieIcon, CheckCircle2, Sliders, Info, Save } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

export function Cookie() {
  const [preferences, setPreferences] = useState({
    essential: true, // Always required
    functional: true,
    analytics: false,
  });

  const [saved, setSaved] = useState(false);

  const handleSavePreferences = () => {
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
    }, 3000);
  };

  const cookieList = [
    { name: 'theme-mode', provider: 'VendorConnect', duration: '1 Year', purpose: 'Remembers your light/dark mode preference across sessions.' },
    { name: 'auth-session', provider: 'VendorConnect', duration: '30 Days', purpose: 'Maintains secure logged-in state for user and vendor portals.' },
    { name: 'map-pref', provider: 'VendorConnect / Leaflet', duration: 'Session', purpose: 'Remembers last searched coordinates for quick map centering.' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500 pb-16">
      
      {/* Header */}
      <div className="space-y-4 text-center sm:text-left border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200/50 dark:border-amber-800/50 text-amber-600 dark:text-amber-400 text-xs font-bold">
          <CookieIcon className="h-3.5 w-3.5" /> Cookie Policy & Controls
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Cookie Policy
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Last updated: <span className="font-semibold text-slate-700 dark:text-slate-200">August 2026</span> • Understand how we use cookies to deliver a fast, seamless experience.
        </p>
      </div>

      {/* Interactive Cookie Preference Center */}
      <Card className="border-none shadow-xl bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800">
        <CardContent className="p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Sliders className="h-5 w-5 text-indigo-500" />
                Customize Cookie Preferences
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Choose which categories of cookies you allow us to store on your browser.
              </p>
            </div>
          </div>

          <div className="space-y-4 divide-y divide-slate-100 dark:divide-slate-800">
            {/* Essential */}
            <div className="pt-4 first:pt-0 flex items-center justify-between gap-4">
              <div className="space-y-1 pr-4">
                <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  Strictly Essential Cookies
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold">Required</span>
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Necessary for website security, account authentication, and core functionality. Cannot be disabled.
                </p>
              </div>
              <div className="h-6 w-11 rounded-full bg-indigo-600 flex items-center justify-end px-1 cursor-not-allowed opacity-80">
                <span className="h-4 w-4 rounded-full bg-white shadow-xs"></span>
              </div>
            </div>

            {/* Functional */}
            <div className="pt-4 flex items-center justify-between gap-4">
              <div className="space-y-1 pr-4">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Functional & Theme Cookies
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Allows the website to remember your preferred dark/light theme and recent map zoom coordinates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreferences({ ...preferences, functional: !preferences.functional })}
                className={`h-6 w-11 rounded-full flex items-center transition-colors px-1 cursor-pointer ${
                  preferences.functional ? 'bg-indigo-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                }`}
              >
                <span className="h-4 w-4 rounded-full bg-white shadow-xs"></span>
              </button>
            </div>

            {/* Analytics */}
            <div className="pt-4 flex items-center justify-between gap-4">
              <div className="space-y-1 pr-4">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Performance & Telemetry Cookies
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Helps us monitor server latency and map rendering speed to continuously improve page responsiveness.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreferences({ ...preferences, analytics: !preferences.analytics })}
                className={`h-6 w-11 rounded-full flex items-center transition-colors px-1 cursor-pointer ${
                  preferences.analytics ? 'bg-indigo-600 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                }`}
              >
                <span className="h-4 w-4 rounded-full bg-white shadow-xs"></span>
              </button>
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-100 dark:border-slate-800">
            {saved ? (
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400 animate-in fade-in">
                <CheckCircle2 className="h-4 w-4" /> Preferences saved successfully!
              </div>
            ) : (
              <div className="text-xs text-slate-400 flex items-center gap-1.5">
                <Info className="h-3.5 w-3.5" /> Changes apply to this browser instantly.
              </div>
            )}
            
            <Button onClick={handleSavePreferences} className="w-full sm:w-auto px-6 font-bold shadow-md">
              <Save className="h-4 w-4 mr-1.5" /> Save Preferences
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Cookies Table */}
      <Card className="border-none shadow-md bg-white dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 overflow-hidden">
        <CardContent className="p-0">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Cookies Used on VendorConnect
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Below is a complete index of browser cookies deployed across our application.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-4 font-bold">Cookie Name</th>
                  <th className="px-6 py-4 font-bold">Provider</th>
                  <th className="px-6 py-4 font-bold">Duration</th>
                  <th className="px-6 py-4 font-bold">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {cookieList.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                      {item.name}
                    </td>
                    <td className="px-6 py-4">{item.provider}</td>
                    <td className="px-6 py-4">{item.duration}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{item.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}

