import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Store, 
  Target, 
  Compass, 
  HeartHandshake, 
  Sparkles, 
  MapPin, 
  ShieldCheck, 
  TrendingUp, 
  Users, 
  ArrowRight, 
  CheckCircle2, 
  Award,
  UtensilsCrossed
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';

export function About() {
  const [activeTab, setActiveTab] = useState<'diners' | 'vendors'>('diners');

  const stats = [
    { label: 'Local Vendors Onboarded', value: '10,000+', change: '+120% this year' },
    { label: 'Monthly Street Foodies', value: '50,000+', change: 'Active across India' },
    { label: 'Cities & Towns Covered', value: '15+', change: 'Expanding rapidly' },
    { label: 'Community Rating Avg', value: '4.8 ★', change: 'Based on 25k+ reviews' },
  ];

  const pillars = [
    {
      icon: MapPin,
      title: 'Hyperlocal Real-Time Discovery',
      description: 'Find elusive carts, hidden chai spots, and seasonal vendors through live GPS pinpointing and active status indicators.',
      color: 'from-blue-500 to-indigo-500',
    },
    {
      icon: TrendingUp,
      title: 'Zero Platform Commission',
      description: 'We believe local micro-entrepreneurs should keep 100% of their earnings. No predatory aggregator cuts or hidden fees.',
      color: 'from-emerald-500 to-teal-500',
    },
    {
      icon: ShieldCheck,
      title: 'Hygiene & Verification Badges',
      description: 'Highlighting FSSAI registrations, clean water certifications, and authentic customer reviews to foster trusted street dining.',
      color: 'from-amber-500 to-orange-500',
    },
    {
      icon: HeartHandshake,
      title: 'Digital & Financial Inclusion',
      description: 'Empowering vendors with digital storefronts, UPI QR integration, and simplified inventory tools to grow their daily business.',
      color: 'from-purple-500 to-pink-500',
    },
  ];

  const dinerSteps = [
    { step: '01', title: 'Search & Explore', desc: 'Browse nearby stalls by dish name, category (Momos, Chaat, Chai), or pinpoint them directly on the interactive map.' },
    { step: '02', title: 'Check Real-Time Status', desc: 'Confirm if the cart is open, check current menu items, pricing, and genuine photos submitted by local patrons.' },
    { step: '03', title: 'Relish & Support', desc: 'Navigate using accurate GPS directions, pay via UPI, and drop a star review to help other food lovers discover great eats.' },
  ];

  const vendorSteps = [
    { step: '01', title: '2-Minute Onboarding', desc: 'Register your cart or stall with basic details, location coordinates, and category with zero registration fees.' },
    { step: '02', title: 'Manage Menu & Stock', desc: 'Add daily specialties, update prices, and toggle your stall status between Open and Closed in real time.' },
    { step: '03', title: 'Multiply Daily Footfall', desc: 'Get discovered by thousands of nearby students, office workers, and food enthusiasts searching for authentic street cuisine.' },
  ];

  return (
    <div className="space-y-16 sm:space-y-24 animate-in fade-in duration-500 pb-16">
      
      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-6 pt-6 sm:pt-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 text-xs sm:text-sm font-bold tracking-wide">
          <Sparkles className="h-4 w-4" /> Empowering India's Street Micro-Commerce
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-tight">
          Connecting Every <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500">Street Corner</span> to the Digital World.
        </h1>

        <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
          India's streets hold rich culinary traditions and vibrant small businesses. VendorConnect bridges the gap with modern location technology, digital discovery, and zero-barrier empowerment.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link to="/search">
            <Button size="lg" className="px-8 py-3.5 rounded-2xl shadow-xl shadow-indigo-600/20 font-bold">
              <Compass className="h-5 w-5 mr-2" /> Explore Local Stalls
            </Button>
          </Link>
          <Link to="/auth">
            <Button variant="outline" size="lg" className="px-8 py-3.5 rounded-2xl font-bold">
              <Store className="h-5 w-5 mr-2" /> Register as a Vendor
            </Button>
          </Link>
        </div>
      </section>

      {/* High-Impact Stats Bar */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((stat, idx) => (
          <Card key={idx} className="border-none shadow-lg dark:bg-slate-900/90 ring-1 ring-slate-200 dark:ring-slate-800 backdrop-blur-sm">
            <CardContent className="p-6 text-center space-y-1.5">
              <p className="text-3xl sm:text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                {stat.value}
              </p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">{stat.label}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Mission & Story Split Section */}
      <section className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 text-xs font-bold">
            <Target className="h-3.5 w-3.5" /> Our Origin & Purpose
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug">
            Why We Started VendorConnect
          </h2>

          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            Millions of hardworking street vendors operate daily across Indian cities, serving authentic recipes and fresh farm produce. Yet, because they lack physical shop signs or costly digital marketing, they remain invisible on modern map apps.
          </p>

          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
            VendorConnect was built to give every chaat wala, chai stall, fruit cart, and sabzi vendor an equal digital presence. Customers discover genuine local flavours with complete trust, while vendors gain the dignity and stability of digital footfall.
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-slate-900/60 border border-indigo-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" /> 100% Free Access
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Zero sign-up cost for local hawkers and carts.</p>
            </div>
            <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-slate-900/60 border border-indigo-100 dark:border-slate-800 space-y-1">
              <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
                <Award className="h-4 w-4 text-indigo-500" /> Community Verified
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Honest feedback from real neighborhood eaters.</p>
            </div>
          </div>
        </div>

        <div className="relative">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl ring-1 ring-slate-200 dark:ring-slate-800 relative bg-slate-100 dark:bg-slate-900">
            <img 
              src="https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&q=80&w=1000" 
              alt="Indian street vendor preparing fresh delicacies"
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=1000";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-6 sm:p-8 text-white">
              <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-semibold w-fit mb-2">Real Stories</span>
              <p className="text-base sm:text-lg font-bold">"Now daily commuters can see when my stall is live and hot samosas are ready."</p>
              <p className="text-xs text-slate-300 mt-1">— Ramesh Gupta, 12 years vending at Sector 110</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Pillars */}
      <section className="space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Our Core Pillars
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base">
            Every feature on VendorConnect is engineered to promote local economic resilience and culinary discovery.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <Card key={idx} className="border-none shadow-lg dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 hover:-translate-y-1 transition-transform">
                <CardContent className="p-6 space-y-4">
                  <div className={`p-3 rounded-2xl bg-gradient-to-br ${pillar.color} w-fit text-white shadow-md`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {pillar.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* How It Works (Dual Tab: Diners vs. Vendors) */}
      <section className="p-8 sm:p-12 rounded-3xl bg-slate-100/80 dark:bg-slate-900/60 ring-1 ring-slate-200 dark:ring-slate-800 space-y-10">
        <div className="text-center space-y-4 max-w-xl mx-auto">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            How VendorConnect Works
          </h2>
          
          {/* Tabs switch */}
          <div className="inline-flex p-1 bg-white dark:bg-slate-800 rounded-2xl ring-1 ring-slate-200 dark:ring-slate-700 shadow-sm">
            <button
              onClick={() => setActiveTab('diners')}
              className={`px-6 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'diners'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <UtensilsCrossed className="h-3.5 w-3.5 inline mr-1.5" /> For Food Lovers
            </button>
            <button
              onClick={() => setActiveTab('vendors')}
              className={`px-6 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'vendors'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Store className="h-3.5 w-3.5 inline mr-1.5" /> For Street Vendors
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {(activeTab === 'diners' ? dinerSteps : vendorSteps).map((step, idx) => (
            <div key={idx} className="p-6 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-md space-y-3 relative group">
              <span className="text-3xl font-black text-indigo-500/20 dark:text-indigo-400/20 group-hover:text-indigo-600 transition-colors">
                {step.step}
              </span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {step.title}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-800 text-white p-8 sm:p-14 shadow-2xl">
        <div className="relative z-10 max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-white text-xs font-bold">
            <Users className="h-3.5 w-3.5" /> Join Our Growing Community
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            Ready to taste the streets or list your business?
          </h2>
          <p className="text-indigo-100 text-sm sm:text-base leading-relaxed">
            Whether you want to explore the tastiest golgappas in town or reach thousands of eager local customers, VendorConnect is your home.
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <Link to="/search">
              <Button size="lg" className="bg-white text-indigo-900 hover:bg-slate-100 font-bold rounded-2xl shadow-xl">
                Explore Vendors <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
            <Link to="/auth">
              <Button size="lg" variant="outline" className="text-white border-white/40 hover:bg-white/10 font-bold rounded-2xl">
                Vendor Sign Up
              </Button>
            </Link>
          </div>
        </div>

        {/* Decorative Circles */}
        <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full bg-white/10 blur-2xl pointer-events-none"></div>
        <div className="absolute -right-10 -bottom-20 w-60 h-60 rounded-full bg-purple-400/20 blur-xl pointer-events-none"></div>
      </section>

    </div>
  );
}

