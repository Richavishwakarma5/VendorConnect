import { useState, useEffect, useRef, useCallback, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Store,
  MapPin,
  Navigation2,
  Star,
  Loader2,
  Search as SearchIcon,
  X,
  Utensils,
  Carrot,
  Coffee,
  Cookie,
  RefreshCw,
} from "lucide-react";
import { Card, CardContent } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import L from "leaflet";
import { socket } from "../utils/socket";

interface Vendor {
  id: string;
  _id: string;
  name: string;
  shopName: string;
  category: string;
  distance: string;
  distanceKm?: number;
  pinCode?: string;
  rating: number;
  reviews: number;
  open: boolean;
  isOpen: boolean;
  address: string;
  city: string;
  coords: [number, number];
  image: string;
  items?: Array<{ name: string; price: number }>;
}

const CATEGORIES = [
  { id: "All", label: "All", icon: Store },
  { id: "Food", label: "Food", icon: Utensils },
  { id: "Vegetables", label: "Vegetables", icon: Carrot },
  { id: "Tea & Coffee", label: "Tea & Coffee", icon: Coffee },
  { id: "Snacks", label: "Snacks", icon: Cookie },
];

export function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get("query") || "";

  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [openOnly, setOpenOnly] = useState(false);
  const [minRating, setMinRating] = useState<number | null>(null);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const base = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const fetchSearchResults = useCallback(async () => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory && selectedCategory !== "All") params.append("category", selectedCategory);
      if (openOnly) params.append("openOnly", "true");
      if (minRating) params.append("minRating", minRating.toString());
      if (searchQuery) params.append("query", searchQuery);

      const res = await fetch(`${base}/api/vendors?${params.toString()}`);
      if (!res.ok) throw new Error("Search failed");
      const data = await res.json();
      setVendors(data);
    } catch (err) {
      console.error("Search fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [base, selectedCategory, openOnly, minRating, searchQuery]);

  useEffect(() => {
    fetchSearchResults();
  }, [fetchSearchResults]);

  // Real-time socket updates for status toggles
  useEffect(() => {
    const handleStatusChange = (data: { vendorId: string; isOpen: boolean }) => {
      setVendors((prev) =>
        prev.map((v) =>
          v.id === data.vendorId || v._id === data.vendorId
            ? { ...v, open: data.isOpen, isOpen: data.isOpen }
            : v
        )
      );
    };

    socket.on("vendorStatusChanged", handleStatusChange);
    return () => {
      socket.off("vendorStatusChanged", handleStatusChange);
    };
  }, []);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchParams({ query: searchQuery.trim() });
    } else {
      setSearchParams({});
    }
    fetchSearchResults();
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchParams({});
  };

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [28.62, 77.215],
        zoom: 13,
        zoomControl: false,
      });

      mapRef.current = map;

      L.control
        .zoom({
          position: "bottomright",
        })
        .addTo(map);

      const isDark = document.documentElement.classList.contains("dark");
      const tileUrl = isDark
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
      const attribution =
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

      L.tileLayer(tileUrl, { attribution }).addTo(map);
      markersLayerRef.current = L.layerGroup().addTo(map);
    }

    const observer = new MutationObserver(() => {
      if (!mapRef.current) return;
      const isCurrentlyDark = document.documentElement.classList.contains("dark");
      const newTileUrl = isCurrentlyDark
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

      mapRef.current.eachLayer((layer) => {
        if (layer instanceof L.TileLayer) {
          layer.setUrl(newTileUrl);
        }
      });
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    return () => {
      observer.disconnect();
    };
  }, []);

  // Update map markers
  useEffect(() => {
    if (!mapRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    vendors.forEach((vendor) => {
      const isVendorOpen = vendor.open ?? vendor.isOpen;
      const customIcon = L.divIcon({
        html: `
          <div class="relative -translate-x-1/2 -translate-y-1/2">
            <div class="absolute -inset-2.5 ${isVendorOpen ? "bg-indigo-500/25 animate-ping" : "bg-slate-400/20"} rounded-full"></div>
            <div class="relative ${isVendorOpen ? "bg-indigo-600 dark:bg-indigo-500" : "bg-slate-700 dark:bg-slate-600"} text-white p-2.5 rounded-full shadow-lg shadow-indigo-500/30 border-2 border-white dark:border-slate-800">
              <svg class="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
            </div>
          </div>
        `,
        className: "custom-map-pin",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const popupContent = `
        <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-200/50 dark:border-slate-800 w-48 font-sans">
          <div class="h-20 w-full relative">
            <img src="${vendor.image}" alt="${vendor.name || vendor.shopName}" loading="lazy" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400';" class="h-full w-full object-cover" />
            <div class="absolute top-1.5 right-1.5">
              ${
                isVendorOpen
                  ? '<span class="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 px-2 py-0.5 text-[9px] font-bold shadow-sm">Open</span>'
                  : '<span class="inline-flex items-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 text-[9px] font-bold shadow-sm">Closed</span>'
              }
            </div>
          </div>
          <div class="p-3">
            <h4 class="font-bold text-xs m-0 truncate text-slate-900 dark:text-slate-100">${vendor.name || vendor.shopName}</h4>
            <p class="text-[10px] text-slate-500 dark:text-slate-400 my-1">${vendor.category}</p>
            <div class="flex justify-between items-center text-[10px] mt-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <span class="font-semibold text-indigo-600 dark:text-indigo-400 flex items-center">
                <svg class="h-3 w-3 mr-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"></polygon></svg>
                ${vendor.distance || "0.5 km"}
              </span>
              <span class="flex items-center text-amber-500 font-bold">
                <svg class="h-3 w-3 fill-current text-amber-500 mr-0.5" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
                ${vendor.rating}
              </span>
            </div>
          </div>
        </div>
      `;

      if (vendor.coords && vendor.coords.length === 2) {
        L.marker(vendor.coords, { icon: customIcon })
          .addTo(markersLayerRef.current!)
          .bindPopup(popupContent, {
            className: "custom-leaflet-popup",
            closeButton: false,
            offset: [0, -10],
          });
      }
    });
  }, [vendors]);

  return (
    <div className="flex flex-col flex-1 w-full gap-8 pb-12">
      {/* Search Header */}
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
            Explore & Discover Vendors
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Search live street food, groceries, and local stalls across your city.
          </p>
        </div>

        {/* Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex items-center gap-2 rounded-2xl bg-white dark:bg-slate-900 p-2 shadow-md border border-slate-200/80 dark:border-slate-800"
        >
          <div className="relative flex flex-1 items-center px-3">
            <SearchIcon className="h-5 w-5 text-slate-400 shrink-0 mr-2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by stall name, category, or city..."
              className="w-full bg-transparent py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button type="submit" size="sm" className="h-10 px-6 rounded-xl font-bold bg-indigo-600 hover:bg-indigo-700">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Search"}
          </Button>
        </form>

        {/* Category Pills & Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              const Icon = cat.icon;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                      : "bg-white text-slate-700 border-slate-200 hover:border-slate-300 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800 dark:hover:border-slate-700"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Quick Status Filters */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setOpenOnly(!openOnly)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                openOnly
                  ? "bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800"
              }`}
            >
              🟢 Open Now
            </button>
            <button
              onClick={() => setMinRating(minRating === 4.5 ? null : 4.5)}
              className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                minRating === 4.5
                  ? "bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800"
              }`}
            >
              <Star className="h-3 w-3 fill-amber-500 text-amber-500" /> 4.5+ Rating
            </button>
          </div>
        </div>
      </div>

      {/* Main Results & Map Grid */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left Side: Results List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Found <span className="font-bold text-slate-900 dark:text-white">{vendors.length}</span> active street
              vendors
            </p>
          </div>

          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3">
              <RefreshCw className="h-8 w-8 text-indigo-600 animate-spin" />
              <p className="text-slate-400 text-xs font-medium">Searching live database...</p>
            </div>
          ) : vendors.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
              <Store className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-slate-700 dark:text-slate-300 font-bold text-base">No matching vendors found</p>
              <p className="text-slate-400 text-xs mt-1">Try broadening your search term or adjusting filter options.</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                  setOpenOnly(false);
                  setMinRating(null);
                }}
              >
                Reset All Filters
              </Button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {vendors.map((vendor) => {
                const isVendorOpen = vendor.open ?? vendor.isOpen;
                return (
                  <Link to={`/vendor/${vendor.id || vendor._id}`} key={vendor.id || vendor._id}>
                    <Card className="group overflow-hidden border border-slate-200/70 dark:border-slate-800/80 transition-all duration-300 hover:border-indigo-500/40 hover:shadow-lg dark:bg-slate-900">
                      <div className="relative aspect-video overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={vendor.image}
                          alt={vendor.name || vendor.shopName}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src =
                              "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400";
                          }}
                        />
                        <div className="absolute right-3 top-3">
                          {isVendorOpen ? (
                            <Badge variant="success" className="shadow-sm">
                              Open Now
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-white/90 dark:bg-slate-900/90 backdrop-blur font-medium">
                              Closed
                            </Badge>
                          )}
                        </div>

                        {vendor.pinCode && (
                          <div className="absolute bottom-2.5 left-2.5 bg-slate-950/80 backdrop-blur text-white text-[10px] font-bold px-2 py-0.5 rounded-lg border border-white/10">
                            PIN: {vendor.pinCode}
                          </div>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <div className="mb-2 flex items-start justify-between">
                          <div>
                            <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {vendor.name || vendor.shopName}
                            </h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{vendor.category}</p>
                          </div>
                          <div className="flex items-center gap-1 rounded-lg bg-amber-50 dark:bg-amber-950/30 px-2 py-0.5 border border-amber-200/50 dark:border-amber-800/50">
                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                            <span className="text-xs font-bold text-amber-900 dark:text-amber-300">
                              {vendor.rating}
                            </span>
                          </div>
                        </div>

                        <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mb-2">
                          <MapPin className="inline h-3 w-3 mr-1 text-slate-400" />
                          {vendor.address}
                        </div>

                        {/* Listed dishes teaser */}
                        {vendor.items && vendor.items.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 my-2">
                            {vendor.items.slice(0, 3).map((it, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 text-[10px] font-semibold border border-indigo-100 dark:border-indigo-900/40"
                              >
                                {it.name} (₹{it.price})
                              </span>
                            ))}
                            {vendor.items.length > 3 && (
                              <span className="text-[10px] text-slate-400 font-medium py-0.5">
                                +{vendor.items.length - 3} more
                              </span>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                          <span className="flex items-center text-indigo-600 dark:text-indigo-400 font-semibold">
                            <Navigation2 className="mr-1 h-3.5 w-3.5" />
                            {vendor.distance || "0.5 km"}
                          </span>
                          <span>{vendor.reviews} reviews</span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Side: Map */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Map View</h2>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40">
              Live
            </span>
          </div>
          <div className="relative h-[550px] w-full overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 lg:sticky lg:top-24 shadow-sm">
            <div ref={mapContainerRef} className="h-full w-full z-10"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
