import { FileText, Shield, CheckCircle2, Mail } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';

export function Terms() {
  const sections = [
    {
      id: 'acceptance',
      title: '1. Acceptance of Terms',
      content:
        'By accessing, browsing, or using the VendorConnect application, websites, and associated APIs, you agree to comply with and be bound by these Terms of Service. If you do not agree with any part of these terms, you must refrain from using the platform.',
    },
    {
      id: 'accounts',
      title: '2. User Accounts & Verification',
      content:
        'To access features like vendor registration, submitting reviews, and bookmarking favorite stalls, you must create an account. You are responsible for safeguarding your credentials and all activity under your account. You must provide true, accurate, and current information.',
    },
    {
      id: 'vendors',
      title: '3. Vendor Obligations & Food Standards',
      content:
        'Street vendors registered on VendorConnect represent independent micro-businesses. Vendors agree to adhere to local municipal guidelines, maintain hygienic food preparation practices, upload authentic photos of their stalls, and keep their live status and pricing accurate.',
    },
    {
      id: 'fees',
      title: '4. Zero Commission & Financial Transactions',
      content:
        'VendorConnect does not levy aggregator commission fees on customer transactions. Direct payments made via UPI QR codes take place between the customer and vendor. VendorConnect is not an intermediary financial escrow and holds no liability for failed bank UPI transfers.',
    },
    {
      id: 'reviews',
      title: '5. Community Reviews & Content Guidelines',
      content:
        'Users are encouraged to post genuine, constructive reviews. We prohibit defamatory, abusive, fraudulent, or paid reviews. VendorConnect reserves the right to moderate, hide, or remove reviews that violate community standards.',
    },
    {
      id: 'liability',
      title: '6. Limitation of Liability & Food Safety',
      content:
        'VendorConnect acts solely as a discovery and digital enablement platform. We do not manufacture or prepare food items. Customers should exercise personal discretion regarding allergens, food temperature, and personal dietary requirements.',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-500 pb-16">
      
      {/* Header */}
      <div className="space-y-4 text-center sm:text-left border-b border-slate-200 dark:border-slate-800 pb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/50 dark:border-indigo-800/50 text-indigo-600 dark:text-indigo-400 text-xs font-bold">
          <FileText className="h-3.5 w-3.5" /> Legal & Governance
        </div>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight">
          Terms & Conditions
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Last updated: <span className="font-semibold text-slate-700 dark:text-slate-200">August 2026</span> • Effective across all VendorConnect platforms.
        </p>
      </div>

      {/* Highlights / Alert */}
      <div className="p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200/60 dark:border-indigo-800/50 flex gap-4 items-start">
        <Shield className="h-6 w-6 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          <p className="font-bold text-slate-900 dark:text-white">Summary of Core Principles:</p>
          <p>
            VendorConnect provides free digital discovery for local street vendors and food lovers. We never charge foodies booking fees or take cuts from street vendor sales.
          </p>
        </div>
      </div>

      {/* Sections */}
      <div className="space-y-8">
        {sections.map((sec) => (
          <Card key={sec.id} className="border-none shadow-md dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800">
            <CardContent className="p-6 sm:p-8 space-y-3">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-indigo-500" />
                {sec.title}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {sec.content}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Legal Inquiries Card */}
      <Card className="border-none shadow-lg bg-gradient-to-br from-slate-900 to-indigo-950 text-white">
        <CardContent className="p-8 sm:p-10 space-y-4">
          <h3 className="text-xl font-bold">Have Questions About Our Terms?</h3>
          <p className="text-sm text-slate-300 max-w-xl">
            For legal inquiries, dispute resolutions, or questions regarding municipal vendor policies, please contact our compliance division.
          </p>
          <div className="flex items-center gap-2 text-sm text-indigo-300 font-semibold pt-2">
            <Mail className="h-4 w-4" />
            <a href="mailto:app.vendorconnect@gmail.com" className="hover:underline">
              legal.vendorconnect@gmail.com
            </a>
          </div>
        </CardContent>
      </Card>

    </div>
  );
}

