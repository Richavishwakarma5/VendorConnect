import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { MapPin, Search, Star, Coffee, Utensils, Carrot, Cookie, Navigation2 } from 'lucide-react';

const CATEGORIES = [
  { id: 'food', label: 'Food', icon: Utensils, color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' },
  { id: 'vegetables', label: 'Vegetables', icon: Carrot, color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' },
  { id: 'tea', label: 'Tea & Coffee', icon: Coffee, color: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' },
  { id: 'snacks', label: 'Snacks', icon: Cookie, color: 'bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400' },
];

const VENDORS = [
  { id: 1, name: "Raju's Chaat Corner", category: "Snacks", distance: "0.2 km", rating: 4.8, reviews: 124, open: true, image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=400" },
  { id: 2, name: "Fresh Greens Daily", category: "Vegetables", distance: "0.5 km", rating: 4.5, reviews: 89, open: true, image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400" },
  { id: 3, name: "Bombay Cutting Chai", category: "Tea & Coffee", distance: "0.8 km", rating: 4.9, reviews: 342, open: false, image: "https://images.unsplash.com/photo-1576092762791-dd9e2220abd4?auto=format&fit=crop&q=80&w=400" },
  { id: 4, name: "Momos Stop", category: "Food", distance: "1.2 km", rating: 4.6, reviews: 210, open: true, image: "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&q=80&w=400" }
];

export function Home() {
  return (
    <div className="flex flex-col flex-1 w-full gap-16 pb-12">
      {/* Hero Section */}
      <section className="relative w-full overflow-hidden rounded-3xl bg-indigo-900 px-6 py-20 text-center sm:px-12 md:py-32">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-20 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-gradient-to-t from-indigo-900 via-indigo-900/60 to-transparent"></div>
        
        <div className="relative z-10 mx-auto max-w-3xl space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl">
            Find Street Vendors <br className="hidden sm:inline" /> Near You
          </h1>
          <p className="mx-auto max-w-xl text-lg text-indigo-100/80">
            Discover fresh groceries, delicious street food, and your favorite local chai spots—all updated in real-time.
          </p>
          
          <div className="mx-auto flex max-w-2xl items-center rounded-2xl bg-white p-2 shadow-2xl dark:bg-slate-900">
            <div className="flex flex-1 items-center px-4">
              <MapPin className="h-5 w-5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Enter your location..." 
                className="w-full bg-transparent px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
              />
            </div>
            <Button size="lg" className="h-12 px-8 rounded-xl shrink-0">
              <Search className="mr-2 h-4 w-4" /> Search
            </Button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Categories</h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:gap-6">
          {CATEGORIES.map((cat) => (
            <button key={cat.id} className="group flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-900/50">
              <div className={`flex h-14 w-14 items-center justify-center rounded-full transition-transform group-hover:scale-110 ${cat.color}`}>
                <cat.icon className="h-6 w-6" />
              </div>
              <span className="font-semibold text-slate-900 dark:text-slate-100">{cat.label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* About VendorConnect Section */}
      <section className="relative overflow-hidden rounded-3xl bg-indigo-50 dark:bg-indigo-950/20 px-6 py-16 sm:px-12 w-full">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-indigo-200/50 dark:bg-indigo-900/30 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-purple-200/50 dark:bg-purple-900/30 blur-3xl"></div>
        
        <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center">
          <div className="space-y-6">
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
              About <span className="text-indigo-600 dark:text-indigo-400 font-heading">VendorConnect</span>
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl mx-auto">
              We bridge the gap between traditional street vendors and digital convenience. Our mission is to empower local micro-entrepreneurs by making them discoverable in real-time, bringing the bustling charm of the streets straight to your fingertips.
            </p>
            <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl mx-auto">
              Whether you're craving authentic street food, need fresh vegetables, or looking for your favorite roadside chai, VendorConnect ensures you know exactly who is open and nearby.
            </p>
            <div className="pt-6 flex justify-center gap-8">
              <div className="flex flex-col items-center gap-2">
                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/50 rounded-full text-indigo-600 dark:text-indigo-400 mb-1 shadow-sm">
                  <Star className="h-6 w-6" />
                </div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">Community Rated</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="p-3 bg-indigo-100 dark:bg-indigo-900/50 rounded-full text-indigo-600 dark:text-indigo-400 mb-1 shadow-sm">
                  <Navigation2 className="h-6 w-6" />
                </div>
                <span className="font-semibold text-slate-900 dark:text-slate-200">Live Tracking</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Vendor List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Popular Vendors Near You</h2>
            <Button variant="ghost" size="sm">View All</Button>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2">
            {VENDORS.map((vendor) => (
              <Link to={`/vendor/${vendor.id}`} key={vendor.id}>
                <Card className="group overflow-hidden border-transparent transition-all hover:border-indigo-100 hover:shadow-xl dark:bg-slate-900 dark:hover:border-indigo-900">
                  <div className="relative aspect-video overflow-hidden">
                    <img src={vendor.image} alt={vendor.name} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute right-3 top-3">
                      {vendor.open ? (
                        <Badge variant="success" className="shadow-sm">Open Now</Badge>
                      ) : (
                        <Badge variant="outline" className="bg-white/90 backdrop-blur font-medium">Closed</Badge>
                      )}
                    </div>
                  </div>
                  <CardContent className="p-5">
                    <div className="mb-2 flex items-start justify-between">
                      <div>
                        <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{vendor.name}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{vendor.category}</p>
                      </div>
                      <div className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{vendor.rating}</span>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center text-sm text-slate-500 dark:text-slate-400">
                      <Navigation2 className="mr-1 h-4 w-4" />
                      {vendor.distance} away
                      <span className="mx-2">•</span>
                      {vendor.reviews} reviews
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>

        {/* Map Section */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Live Map</h2>
          <div className="relative h-[500px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800 lg:sticky lg:top-24">
            {/* Interactive Map Implementation */}
            <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80')] bg-cover bg-center brightness-110 contrast-75 sepia-[0.2] hue-rotate-[220deg] dark:brightness-50 dark:contrast-100"></div>
            
            {/* Vendor Pins */}
            {VENDORS.map((vendor, index) => {
              // Creating some varied positions for the pins
              const positions = [
                { top: '30%', left: '40%' },
                { top: '60%', left: '20%' },
                { top: '45%', left: '65%' },
                { top: '75%', left: '55%' },
              ];
              const pos = positions[index % positions.length];
              
              return (
                <div key={`map-pin-${vendor.id}`} className="absolute group" style={pos}>
                  {/* Pin Icon */}
                  <div className="relative -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-transform hover:scale-125 z-10">
                    <div className="absolute -inset-2 bg-indigo-500/20 rounded-full animate-ping"></div>
                    <div className="relative bg-indigo-600 text-white p-2 rounded-full shadow-lg shadow-indigo-500/40 border-2 border-white dark:border-slate-800">
                      <MapPin className="h-5 w-5" />
                    </div>
                  </div>
                  
                  {/* Tooltip Card (hidden by default, shown on group hover) */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-48 opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-300 z-50">
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-800">
                      <div className="h-16 w-full relative">
                        <img src={vendor.image} alt={vendor.name} className="h-full w-full object-cover" />
                        <div className="absolute top-1 right-1">
                          {vendor.open ? (
                            <span className="flex h-2.5 w-2.5 relative">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full h-2.5 w-2.5 bg-slate-400"></span>
                          )}
                        </div>
                      </div>
                      <div className="p-3">
                        <h4 className="font-bold text-xs truncate dark:text-slate-100">{vendor.name}</h4>
                        <p className="text-[10px] text-slate-500 mb-1">{vendor.category}</p>
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="font-semibold text-indigo-600 dark:text-indigo-400">{vendor.distance}</span>
                          <span className="flex items-center text-amber-500 font-medium">
                            <Star className="h-3 w-3 fill-amber-500 mr-0.5" /> {vendor.rating}
                          </span>
                        </div>
                      </div>
                    </div>
                    {/* Arrow pointer */}
                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white dark:bg-slate-900 rotate-45 border-r border-b border-slate-200 dark:border-slate-800"></div>
                  </div>
                </div>
              );
            })}
            
            {/* Overlay map controls mockup */}
            <div className="absolute right-4 bottom-4 flex flex-col gap-2">
              <button className="bg-white dark:bg-slate-800 p-2 rounded-lg shadow-md border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition">
                <Navigation2 className="h-4 w-4 text-slate-700 dark:text-slate-300" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
