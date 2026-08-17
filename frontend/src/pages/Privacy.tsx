import { Lock, EyeOff, ShieldCheck, Database, KeyRound, Mail } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';

export function Privacy() {
  const privacyPoints = [
    {
      icon: EyeOff,
      title: '1. Information We Collect',
      desc: 'We collect information you provide directly (such as name, phone number, stall address, shop photos, and reviews) as well as coarse location coordinates when you grant device permission to search for nearby street vendors.',
    },
    {
      icon: Database,
      title: '2. How We Use Location & Data',
      desc: 'GPS coordinates are exclusively used in real-time to compute distance meters between your device and neighborhood vendor stalls. We do not store continuous location history or sell geolocation telemetry to third-party ad networks.',
    },
    {
      icon: Lock,
      title: '3. Data Security & Storage',
      desc: 'All sensitive account data and passwords are encrypted using industry-standard hashing and transmitted over secure TLS/SSL protocols. We implement strict role-based access control across all database layers.',
    },
    {
      icon: KeyRound,
      title: '4. Your Data Rights & Deletion',
      desc: 'You have full autonomy over your information. At any point, you can request an export of your account data or request complete deletion of your vendor profile and customer reviews from our servers.',
    },
    {
      icon: ShieldCheck,
      title: '5. Regulatory & DPDP Act Compliance',
      desc: 'VendorConnect complies with the Digital Personal Data Protection (DPDP) Act of India and international privacy best practices, prioritizing transparent data consent and purpose limitation.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500 pb-16">
      
      {/* Header */}
      <div className="space-y-4 text-center sm:text-left border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/50 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
          <ShieldCheck className="h-3.5 w-3.5" /> Privacy & Data Trust
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Last updated: <span className="font-semibold text-slate-700 dark:text-slate-200">August 2026</span> • Your privacy and trust are our highest priorities.
        </p>
      </div>

      {/* Security Pillars Cards */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-slate-900 border border-indigo-100 dark:border-slate-800 text-center space-y-1">
          <p className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">256-Bit</p>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">End-to-End Encryption</p>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-slate-900 border border-emerald-100 dark:border-slate-800 text-center space-y-1">
          <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">Zero</p>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">Data Monetization / Ads</p>
        </div>
        <div className="p-4 rounded-2xl bg-purple-50/60 dark:bg-slate-900 border border-purple-100 dark:border-slate-800 text-center space-y-1">
          <p className="text-2xl font-extrabold text-purple-600 dark:text-purple-400">100%</p>
          <p className="text-xs font-bold text-slate-800 dark:text-slate-200">User Data Control</p>
        </div>
      </div>

      {/* Structured Sections */}
      <div className="space-y-6">
        {privacyPoints.map((point, idx) => {
          const Icon = point.icon;
          return (
            <Card key={idx} className="border-none shadow-md dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800">
              <CardContent className="p-6 sm:p-8 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                    {point.title}
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed pl-1">
                  {point.desc}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Data Protection Contact */}
      <Card className="border-none shadow-lg bg-gradient-to-br from-slate-900 to-indigo-950 text-white">
        <CardContent className="p-8 space-y-3">
          <h3 className="text-xl font-bold">Data Privacy Inquiries</h3>
          <p className="text-sm text-slate-300">
            If you wish to request data erasure or have questions regarding our data collection practices, contact our Data Protection Officer at:
          </p>
          <div className="flex items-center gap-2 text-sm text-indigo-300 font-semibold pt-1">
            <Mail className="h-4 w-4" />
            <a href="mailto:privacy.vendorconnect@gmail.com" className="hover:underline">
              privacy.vendorconnect@gmail.com
            </a>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}

