import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { MapPin, Search, Star, Coffee, Utensils, Carrot, Cookie, Navigation2 } from 'lucide-react';
import L from 'leaflet';

const CATEGORIES = [
  { id: 'food', label: 'Food', icon: Utensils, color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' },
  { id: 'vegetables', label: 'Vegetables', icon: Carrot, color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' },
  { id: 'tea', label: 'Tea & Coffee', icon: Coffee, color: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400' },
  { id: 'snacks', label: 'Snacks', icon: Cookie, color: 'bg-rose-100 text-rose-600 dark:bg-rose-900/30 dark:text-rose-400' },
];

const VENDORS = [
  { id: 1, name: "Raju's Chaat Corner", category: "Snacks", distance: "0.2 km", rating: 4.8, reviews: 124, open: true, coords: [28.625, 77.215] as [number, number], image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=400" },
  { id: 2, name: "Fresh Greens Daily", category: "Vegetables", distance: "0.5 km", rating: 4.5, reviews: 89, open: true, coords: [28.615, 77.208] as [number, number], image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400" },
  { id: 3, name: "Bombay Cutting Chai", category: "Tea & Coffee", distance: "0.8 km", rating: 4.9, reviews: 342, open: false, coords: [28.629, 77.225] as [number, number], image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=400" },
  { id: 4, name: "Momos Stop", category: "Food", distance: "1.2 km", rating: 4.6, reviews: 210, open: true, coords: [28.610, 77.230] as [number, number], image: "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&q=80&w=400" }
];

export function Home() {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize Leaflet Map
    const map = L.map(mapContainerRef.current, {
      center: [28.62, 77.215],
      zoom: 13.5,
      zoomControl: false
    });

    mapRef.current = map;

    // Add zoom control at bottom-right
    L.control.zoom({
      position: 'bottomright'
    }).addTo(map);

    // Add Tile Layer
    const isDark = document.documentElement.classList.contains('dark');
    const tileUrl = isDark 
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png' 
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    const attribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

    L.tileLayer(tileUrl, { attribution }).addTo(map);

    // Add Vendor Pins
    VENDORS.forEach((vendor) => {
      const customIcon = L.divIcon({
        html: `
          <div class="relative -translate-x-1/2 -translate-y-1/2">
            <div class="absolute -inset-2.5 bg-indigo-500/25 rounded-full animate-ping"></div>
            <div class="relative bg-indigo-600 dark:bg-indigo-500 text-white p-2.5 rounded-full shadow-lg shadow-indigo-500/30 border-2 border-white dark:border-slate-800">
              <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
            </div>
          </div>
        `,
        className: 'custom-map-pin',
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      const popupContent = `
        <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-200/50 dark:border-slate-800 w-48 font-sans">
          <div class="h-20 w-full relative">
            <img src="${vendor.image}" alt="${vendor.name}" class="h-full w-full object-cover" />
            <div class="absolute top-1.5 right-1.5">
              ${vendor.open 
                ? '<span class="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 px-2 py-0.5 text-[9px] font-bold shadow-sm">Open</span>' 
                : '<span class="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 text-[9px] font-bold shadow-sm">Closed</span>'
              }
            </div>
          </div>
          <div class="p-3">
            <h4 class="font-bold text-xs m-0 truncate text-slate-900 dark:text-slate-100">${vendor.name}</h4>
            <p class="text-[10px] text-slate-500 dark:text-slate-400 my-1">${vendor.category}</p>
            <div class="flex justify-between items-center text-[10px] mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span class="font-semibold text-indigo-600 dark:text-indigo-400 flex items-center">
                <svg class="h-3 w-3 mr-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>
                ${vendor.distance}
              </span>
              <span class="flex items-center text-amber-500 font-bold">
                <svg class="h-3 w-3 fill-current text-amber-500 mr-0.5" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                ${vendor.rating}
              </span>
            </div>
          </div>
        </div>
      `;

      L.marker(vendor.coords, { icon: customIcon })
        .addTo(map)
        .bindPopup(popupContent, {
          className: 'custom-leaflet-popup',
          closeButton: false,
          offset: [0, -10]
        });
    });

    const observer = new MutationObserver(() => {
      if (!mapRef.current) return;
      const isCurrentlyDark = document.documentElement.classList.contains('dark');
      const newTileUrl = isCurrentlyDark 
        ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png' 
        : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
      
      mapRef.current.eachLayer((layer) => {
        if (layer instanceof L.TileLayer) {
          layer.setUrl(newTileUrl);
        }
      });
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    return () => {
      observer.disconnect();
      map.remove();
    };
  }, []);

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
                <Card className="group overflow-hidden border border-slate-200/60 dark:border-slate-800/80 transition-all duration-300 hover:border-indigo-500/30 hover:shadow-[0_12px_30px_-8px_rgba(79,70,229,0.12)] dark:bg-slate-900 dark:hover:border-indigo-500/30">
                  <div className="relative aspect-video overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img 
                      src={vendor.image} 
                      alt={vendor.name} 
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400";
                      }}
                    />
                    <div className="absolute right-3 top-3">
                      {vendor.open ? (
                        <Badge variant="success" className="shadow-sm">Open Now</Badge>
                      ) : (
                        <Badge variant="outline" className="bg-white/90 dark:bg-slate-900/90 backdrop-blur font-medium">Closed</Badge>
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
          <div className="relative h-[500px] w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 lg:sticky lg:top-24 shadow-sm">
            <div ref={mapContainerRef} className="h-full w-full z-10"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
