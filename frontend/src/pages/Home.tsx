import { useEffect, useRef, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { Card, CardContent } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import {
  MapPin,
  Search,
  Star,
  Coffee,
  Utensils,
  Carrot,
  Cookie,
  Navigation2,
  Sparkles,
  Filter,
  Check,
  RefreshCw,
  Store,
  Flame,
  Leaf,
  ArrowRight,
  LocateFixed,
  ShieldCheck,
  Crosshair,
} from "lucide-react";
import L from "leaflet";
import { socket } from "../utils/socket";

const CATEGORIES = [
  { id: "Food", label: "Food", icon: Utensils, color: "bg-orange-100 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400" },
  { id: "Vegetables", label: "Vegetables", icon: Carrot, color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400" },
  { id: "Tea & Coffee", label: "Tea & Coffee", icon: Coffee, color: "bg-amber-100 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400" },
  { id: "Snacks", label: "Snacks", icon: Cookie, color: "bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400" },
];

export interface PublicVendor {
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
  city?: string;
  coords: [number, number];
  image: string;
  images?: string[];
  features?: string[];
  itemCount?: number;
  items?: Array<{
    id?: string;
    _id?: string;
    name: string;
    price: number;
    category?: string;
    description?: string;
    isVegetarian?: boolean;
    isAvailable?: boolean;
    image?: string;
  }>;
}

export interface TrendingDishItem {
  id: string;
  _id: string;
  name: string;
  price: number;
  category?: string;
  description?: string;
  isVegetarian?: boolean;
  image?: string;
  vendorId: string;
  vendorName: string;
  vendorRating: number;
  vendorIsOpen: boolean;
  vendorDistance: string;
  vendorDistanceKm?: number;
  vendorPinCode?: string;
  vendorCategory: string;
}

const getDishImage = (dishName: string, _category?: string, fallbackImage?: string) => {
  const name = dishName.toLowerCase();
  if (name.includes("chai") || name.includes("tea")) {
    return "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=600";
  }
  if (name.includes("momo") || name.includes("dumpling")) {
    return "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&q=80&w=600";
  }
  if (name.includes("chaat") || name.includes("puri") || name.includes("golgappe") || name.includes("papdi")) {
    return "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&q=80&w=600";
  }
  if (name.includes("coffee")) {
    return "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&q=80&w=600";
  }
  if (name.includes("bun") || name.includes("maska") || name.includes("bakery") || name.includes("bread") || name.includes("cake")) {
    return "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=600";
  }
  if (name.includes("paneer") || name.includes("curry") || name.includes("thali") || name.includes("rice") || name.includes("roll")) {
    return "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&q=80&w=600";
  }
  if (name.includes("dip") || name.includes("chilli") || name.includes("sauce") || name.includes("chutney")) {
    return "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&q=80&w=600";
  }
  if (name.includes("veg") || name.includes("greens") || name.includes("organic") || name.includes("fruit")) {
    return "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&q=80&w=600";
  }
  if (name.includes("burger") || name.includes("sandwich") || name.includes("snack")) {
    return "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=600";
  }
  return fallbackImage || "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=600";
};

export function Home() {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState<PublicVendor[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [openOnly, setOpenOnly] = useState(false);
  const [sortByRating, setSortByRating] = useState(false);

  // Live Location & PIN Code Reference State
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [userPinCode, setUserPinCode] = useState<string | null>(null);
  const [userLocality, setUserLocality] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  // Trending Food Items Category Filter & View All Toggle (Max 8 cards by default)
  const [dishFilter, setDishFilter] = useState("All");
  const [showAllDishes, setShowAllDishes] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  const base = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const fetchPublicVendors = useCallback(
    async (lat?: number, lng?: number) => {
      try {
        setIsLoading(true);
        const params = new URLSearchParams();
        if (selectedCategory) params.append("category", selectedCategory);
        if (openOnly) params.append("openOnly", "true");
        if (searchQuery) params.append("query", searchQuery);

        const currentLat = lat ?? userCoords?.[0];
        const currentLng = lng ?? userCoords?.[1];

        if (currentLat && currentLng) {
          params.append("lat", currentLat.toString());
          params.append("lng", currentLng.toString());
        }

        const res = await fetch(`${base}/api/vendors?${params.toString()}`);
        if (!res.ok) throw new Error("Failed to fetch vendors");
        const data = await res.json();
        setVendors(data);
      } catch (err) {
        console.error("Error fetching public vendors:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [base, selectedCategory, openOnly, searchQuery, userCoords]
  );

  useEffect(() => {
    fetchPublicVendors();
  }, [fetchPublicVendors]);

  // Request Live Browser Geolocation to find nearest stalls with PIN code reference
  const handleRequestLiveLocation = useCallback(() => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const coords: [number, number] = [lat, lng];
        setUserCoords(coords);

        // Reverse geocode via OpenStreetMap Nominatim to extract local PIN code & locality
        try {
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
          );
          if (geoRes.ok) {
            const geoData = await geoRes.json();
            const postcode = geoData.address?.postcode;
            const suburb = geoData.address?.suburb || geoData.address?.neighbourhood || geoData.address?.road;
            const city = geoData.address?.city || geoData.address?.town || geoData.address?.state_district;

            if (postcode) setUserPinCode(postcode);
            if (suburb || city) {
              setUserLocality([suburb, city].filter(Boolean).join(", "));
            }
          }
        } catch (e) {
          console.warn("Reverse geocode failed, using coordinates:", e);
        }

        // Fetch vendors ordered by live distance
        fetchPublicVendors(lat, lng);

        // Animate map to user coordinates
        if (mapRef.current) {
          mapRef.current.flyTo(coords, 14.5, { animate: true, duration: 1.5 });
        }

        setIsLocating(false);
      },
      (err) => {
        console.warn("Geolocation permission error, falling back to baseline location:", err);
        setIsLocating(false);
        const fallbackCoords: [number, number] = [28.625, 77.215];
        setUserCoords(fallbackCoords);
        setUserPinCode("110001");
        setUserLocality("Central Delhi / Connaught Place");
        fetchPublicVendors(28.625, 77.215);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [fetchPublicVendors]);

  // Real-time socket events for status changes, menu updates, and registrations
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

    const handleInventoryUpdated = () => {
      fetchPublicVendors();
    };

    const handleVendorApproved = () => {
      fetchPublicVendors();
    };

    const handleVendorRegistered = () => {
      fetchPublicVendors();
    };

    const handleVendorDeleted = (data: { vendorId: string }) => {
      setVendors((prev) => prev.filter((v) => v.id !== data.vendorId && v._id !== data.vendorId));
    };

    socket.on("vendorStatusChanged", handleStatusChange);
    socket.on("inventoryUpdated", handleInventoryUpdated);
    socket.on("vendorApproved", handleVendorApproved);
    socket.on("newVendorRegistration", handleVendorRegistered);
    socket.on("vendorDeleted", handleVendorDeleted);

    return () => {
      socket.off("vendorStatusChanged", handleStatusChange);
      socket.off("inventoryUpdated", handleInventoryUpdated);
      socket.off("vendorApproved", handleVendorApproved);
      socket.off("newVendorRegistration", handleVendorRegistered);
      socket.off("vendorDeleted", handleVendorDeleted);
    };
  }, [fetchPublicVendors]);

  // Extract all dishes across all live vendors
  const allTrendingDishes: TrendingDishItem[] = vendors.flatMap((v) =>
    (v.items || []).map((item) => ({
      id: item._id || item.id || `dish-${Math.random()}`,
      _id: item._id || item.id || `dish-${Math.random()}`,
      name: item.name,
      price: item.price,
      category: item.category || v.category,
      description: item.description,
      isVegetarian: item.isVegetarian !== undefined ? item.isVegetarian : true,
      image: item.image,
      vendorId: v.id || v._id,
      vendorName: v.shopName || v.name,
      vendorRating: v.rating || 4.8,
      vendorIsOpen: v.open ?? v.isOpen,
      vendorDistance: v.distance || "0.5 km",
      vendorDistanceKm: v.distanceKm,
      vendorPinCode: v.pinCode,
      vendorCategory: v.category,
    }))
  );

  // Filtered trending dishes
  const filteredDishes = allTrendingDishes.filter((dish) => {
    if (dishFilter === "All") return true;
    if (dishFilter === "Veg Only") return dish.isVegetarian;
    if (dishFilter === "Snacks") return dish.category?.toLowerCase().includes("snack") || dish.vendorCategory?.toLowerCase().includes("snack");
    if (dishFilter === "Tea & Coffee") return dish.category?.toLowerCase().includes("tea") || dish.category?.toLowerCase().includes("coffee");
    if (dishFilter === "Food") return dish.category?.toLowerCase().includes("food") || dish.category?.toLowerCase().includes("momo");
    return true;
  });

  // Filter and sort vendors
  const filteredVendors = vendors
    .filter((vendor) => {
      if (selectedCategory && vendor.category.toLowerCase() !== selectedCategory.toLowerCase()) {
        return false;
      }
      if (openOnly && !vendor.open && !vendor.isOpen) {
        return false;
      }
      return true;
    })
    .sort((a, b) => (sortByRating ? b.rating - a.rating : 0));

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?query=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/search");
    }
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [28.62, 77.215],
        zoom: 13.5,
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

  // Update map markers for vendors and user's live position
  useEffect(() => {
    if (!mapRef.current || !markersLayerRef.current) return;

    markersLayerRef.current.clearLayers();

    // 1. Add User's Live Position Pulse Marker if active
    if (userCoords) {
      const userIcon = L.divIcon({
        html: `
          <div class="relative -translate-x-1/2 -translate-y-1/2">
            <div class="absolute -inset-3.5 bg-blue-500/35 rounded-full animate-ping"></div>
            <div class="relative bg-blue-600 text-white p-2.5 rounded-full shadow-2xl border-2 border-white dark:border-slate-900 flex items-center justify-center">
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M12 2v3"></path>
                <path d="M12 19v3"></path>
                <path d="M2 12h3"></path>
                <path d="M19 12h3"></path>
              </svg>
            </div>
          </div>
        `,
        className: "custom-user-live-pin",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
      }

      userMarkerRef.current = L.marker(userCoords, { icon: userIcon })
        .addTo(markersLayerRef.current)
        .bindPopup(
          `<div class="p-2.5 text-center font-sans">
            <div class="inline-flex items-center gap-1 text-xs font-extrabold text-blue-600 dark:text-blue-400">
              <span>📍 Your Live Location</span>
            </div>
            ${userPinCode ? `<p class="text-[11px] font-bold text-slate-800 dark:text-slate-200 mt-1">PIN Area: <span class="text-indigo-600">${userPinCode}</span></p>` : ""}
            ${userLocality ? `<p class="text-[10px] text-slate-500">${userLocality}</p>` : ""}
          </div>`,
          { offset: [0, -10] }
        );
    }

    // 2. Add Vendor Markers with PIN code and Distance Reference
    filteredVendors.forEach((vendor) => {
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
        <div class="bg-white dark:bg-slate-900 rounded-2xl shadow-xl overflow-hidden border border-slate-200/50 dark:border-slate-800 w-52 font-sans">
          <div class="h-20 w-full relative">
            <img src="${vendor.image}" alt="${vendor.name}" loading="lazy" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400';" class="h-full w-full object-cover" />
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
            <div class="flex items-center gap-1.5 mt-0.5">
              <span class="text-[10px] text-slate-500 dark:text-slate-400">${vendor.category}</span>
              ${vendor.pinCode ? `<span class="text-[9px] font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950 px-1.5 py-0.2 rounded">PIN: ${vendor.pinCode}</span>` : ""}
            </div>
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
            <a href="/vendor/${vendor.id || vendor._id}" class="mt-2.5 block text-center bg-indigo-600 hover:bg-indigo-700 text-white py-1.5 rounded-xl font-bold text-[10px] transition-colors">
              Visit Stall
            </a>
          </div>
        </div>
      `;

      if (markersLayerRef.current && vendor.coords && vendor.coords.length === 2) {
        L.marker(vendor.coords, { icon: customIcon })
          .addTo(markersLayerRef.current)
          .bindPopup(popupContent, {
            className: "custom-leaflet-popup",
            closeButton: false,
            offset: [0, -10],
          });
      }
    });
  }, [filteredVendors, userCoords, userPinCode, userLocality]);

  return (
    <div className="flex flex-col flex-1 w-full gap-8 sm:gap-16 pb-16">
      {/* Hero Section (Compact half-height on mobile, full majestic height on desktop) */}
      <section className="relative w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-indigo-950 via-indigo-900 to-purple-950 px-4 py-7 sm:px-12 sm:py-20 md:py-28 text-center shadow-xl sm:shadow-2xl border border-indigo-800/40">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-15 mix-blend-luminosity"></div>
        <div className="absolute inset-0 bg-radial-gradient from-transparent via-indigo-950/70 to-indigo-950"></div>

        <div className="relative z-10 mx-auto max-w-3xl space-y-4 sm:space-y-8 animate-in fade-in slide-in-from-bottom-4 sm:slide-in-from-bottom-6 duration-700">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-[10px] sm:text-xs font-semibold backdrop-blur-sm shadow-inner">
            <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Live Discovery ({vendors.length} stalls · {allTrendingDishes.length} dishes)
          </div>

          <h1 className="text-2xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Discover Street Food & <br className="hidden sm:inline" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-amber-300 via-pink-300 to-indigo-200">
              Popular Local Carts
            </span>
          </h1>
          <p className="mx-auto max-w-xl text-xs sm:text-base md:text-lg text-indigo-100/80 leading-relaxed">
            Find authentic hot chai, fresh crispy momos, spicy chaat, and local specialties live from verified street vendors.
          </p>

          {/* Location & Search Bar */}
          <div className="space-y-2.5 sm:space-y-3 max-w-2xl mx-auto">
            <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row items-stretch sm:items-center rounded-2xl bg-white dark:bg-slate-900/90 p-1.5 sm:p-2 shadow-xl sm:shadow-2xl backdrop-blur-md border border-slate-200/40 dark:border-slate-800 gap-1.5 sm:gap-0">
              <div className="flex flex-1 items-center px-3 sm:px-4 py-1 sm:py-0">
                <MapPin className="h-4 sm:h-5 w-4 sm:w-5 text-indigo-500 dark:text-indigo-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search dish (chai, momos, chaat) or stall..."
                  className="w-full bg-transparent px-2.5 sm:px-3 py-1.5 sm:py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 text-xs sm:text-base"
                />
              </div>
              <Button type="submit" size="lg" className="h-9 sm:h-12 px-5 sm:px-8 rounded-xl shrink-0 font-bold text-xs sm:text-sm shadow-md cursor-pointer w-full sm:w-auto">
                <Search className="mr-1.5 h-3.5 sm:h-4 w-3.5 sm:w-4" /> Search
              </Button>
            </form>

            {/* ONE-CLICK LIVE LOCATION RADAR BUTTON */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5 sm:pt-1">
              <button
                type="button"
                onClick={handleRequestLiveLocation}
                disabled={isLocating}
                className={`w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:px-4 sm:py-2 rounded-xl sm:rounded-2xl text-[11px] sm:text-xs font-bold transition-all shadow-md cursor-pointer ${
                  userCoords
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white"
                }`}
              >
                <LocateFixed className={`h-3.5 w-3.5 shrink-0 ${isLocating ? "animate-spin" : ""}`} />
                <span className="truncate">
                  {isLocating
                    ? "Detecting PIN code & stalls..."
                    : userPinCode
                    ? `📍 Located in PIN ${userPinCode} (${userLocality || "Nearby Stalls Active"})`
                    : "📍 Use Live Location to Find Nearby Stalls"}
                </span>
              </button>
            </div>
          </div>

          {/* Quick Search Chips */}
          <div className="flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 pt-0.5 text-[11px] sm:text-xs text-indigo-200/90 font-medium">
            <span className="hidden sm:inline">Trending searches:</span>
            {["Kadak Chai", "Momos", "Papdi Chaat", "Bun Maska", "Coffee"].map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => navigate(`/search?query=${encodeURIComponent(tag)}`)}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white backdrop-blur-xs transition-colors cursor-pointer text-[10px] sm:text-xs"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* LIVE PIN CODE & PROXIMITY BANNER */}
      {userPinCode && (
        <section className="bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-indigo-200 dark:border-indigo-900/50 p-5 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-md">
              <Crosshair className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                  Showing Stalls Near PIN <span className="text-indigo-600 dark:text-indigo-400">{userPinCode}</span>
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                  Live Proximity
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {userLocality ? `Area: ${userLocality} · ` : ""}
                Stalls ordered by shortest distance from your current GPS position.
              </p>
            </div>
          </div>

          <button
            onClick={handleRequestLiveLocation}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLocating ? "animate-spin" : ""}`} />
            Refresh Location
          </button>
        </section>
      )}

      {/* SECTION: TRENDING & MOST-LIKED FOOD ITEMS WITH STALL NAMES */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-xl bg-orange-100 dark:bg-orange-950/40 text-orange-600 dark:text-orange-400">
                <Flame className="h-5 w-5 fill-orange-500" />
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                Trending Street Bites & Popular Dishes
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Most loved specialties served fresh by local stall vendors right now.
            </p>
          </div>

          {/* Dish Category Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {["All", "Veg Only", "Snacks", "Tea & Coffee", "Food"].map((f) => (
              <button
                key={f}
                onClick={() => setDishFilter(f)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  dishFilter === f
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Trending Dishes Cards Grid (Max 8 latest cards by default with View All expansion) */}
        {filteredDishes.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
            <Flame className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No dishes match "{dishFilter}".</p>
            <p className="text-xs text-slate-400 mt-1">Select another filter or explore vendors below.</p>
          </div>
        ) : (
          <>
            <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 overflow-x-auto sm:overflow-x-visible pb-4 sm:pb-0 snap-x snap-mandatory scroll-smooth -mx-4 px-4 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {(showAllDishes ? filteredDishes : filteredDishes.slice(0, 8)).map((dish) => {
                const dishImg = getDishImage(dish.name, dish.category, dish.image);
                return (
                  <div
                    key={dish.id}
                    className="w-[260px] sm:w-auto shrink-0 sm:shrink snap-start group bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-xs hover:shadow-xl hover:border-indigo-500/40 transition-all duration-300 flex flex-col justify-between"
                  >
                    <div>
                      {/* Dish Image */}
                      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={dishImg}
                          alt={dish.name}
                          loading="lazy"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src =
                              "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=600";
                          }}
                        />

                        {/* Price Badge Overlay */}
                        <div className="absolute bottom-2.5 left-2.5 bg-slate-950/80 backdrop-blur-md text-white font-extrabold text-xs px-2.5 py-1 rounded-xl shadow-md border border-white/10">
                          ₹{dish.price}
                        </div>

                        {/* Veg / Non-Veg Tag */}
                        <div className="absolute top-2.5 left-2.5">
                          {dish.isVegetarian ? (
                            <span className="flex items-center gap-1 bg-white/95 dark:bg-slate-950/90 backdrop-blur px-2 py-0.5 rounded-lg text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 shadow-xs">
                              <Leaf className="h-3 w-3" /> Veg
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 bg-white/95 dark:bg-slate-950/90 backdrop-blur px-2 py-0.5 rounded-lg text-[10px] font-bold text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 shadow-xs">
                              Non-Veg
                            </span>
                          )}
                        </div>

                        {/* Stall Status */}
                        <div className="absolute top-2.5 right-2.5">
                          {dish.vendorIsOpen ? (
                            <span className="flex items-center gap-1 bg-emerald-500 text-white px-2 py-0.5 rounded-lg text-[10px] font-bold shadow-md">
                              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse"></span>
                              Live
                            </span>
                          ) : (
                            <span className="bg-slate-900/80 backdrop-blur text-slate-300 px-2 py-0.5 rounded-lg text-[10px] font-bold">
                              Stall Closed
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Dish Info */}
                      <div className="p-4 space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-1">
                            {dish.name}
                          </h3>
                        </div>

                        {/* STALL / CART NAME HIGHLIGHT */}
                        <Link
                          to={`/vendor/${dish.vendorId}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline bg-indigo-50/70 dark:bg-indigo-950/40 px-2.5 py-1 rounded-xl border border-indigo-100 dark:border-indigo-900/40 w-fit"
                        >
                          <Store className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate max-w-[170px]">{dish.vendorName}</span>
                        </Link>

                        {dish.description && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 pt-0.5">
                            {dish.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Card Footer: Distance + PIN Reference + View Cart Link */}
                    <div className="p-4 pt-0">
                      <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs">
                        <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-[11px]">
                          <Navigation2 className="h-3 w-3 text-indigo-500 shrink-0" />
                          <span>{dish.vendorDistance}</span>
                          {dish.vendorPinCode && (
                            <span className="text-[10px] text-slate-400">· {dish.vendorPinCode}</span>
                          )}
                        </div>

                        <Link
                          to={`/vendor/${dish.vendorId}`}
                          className="inline-flex items-center gap-1 font-bold text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 group-hover:translate-x-0.5 transition-transform cursor-pointer"
                        >
                          <span>Order Food</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* View All / Show Less Toggle Button */}
            {filteredDishes.length > 8 && (
              <div className="flex justify-center pt-2">
                <Button
                  variant="outline"
                  onClick={() => setShowAllDishes(!showAllDishes)}
                  className="rounded-2xl px-6 py-2 text-xs font-bold border-indigo-200 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <span>
                    {showAllDishes
                      ? "Show Less ↑"
                      : `View All (${filteredDishes.length} Dishes) ↓`}
                  </span>
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Categories */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Explore by Category</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Click a category to filter live vendors instantly.</p>
          </div>
          {selectedCategory && (
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Clear filter
            </button>
          )}
        </div>
        <div className="flex sm:grid sm:grid-cols-4 gap-3 sm:gap-6 overflow-x-auto sm:overflow-x-visible pb-2 sm:pb-0 snap-x snap-mandatory -mx-4 px-4 sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.label;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(isSelected ? null : cat.label)}
                className={`w-[130px] sm:w-auto shrink-0 sm:shrink snap-start group relative flex flex-col items-center gap-3 rounded-3xl border p-4 sm:p-6 transition-all cursor-pointer ${
                  isSelected
                    ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 shadow-md ring-2 ring-indigo-500/50 dark:border-indigo-500"
                    : "border-slate-200/80 bg-white hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800"
                }`}
              >
                {isSelected && (
                  <div className="absolute top-2.5 right-2.5 bg-indigo-600 text-white p-1 rounded-full text-[10px]">
                    <Check className="h-3 w-3" />
                  </div>
                )}
                <div className={`flex h-12 sm:h-14 w-12 sm:w-14 items-center justify-center rounded-2xl transition-transform group-hover:scale-110 ${cat.color}`}>
                  <cat.icon className="h-5 sm:h-6 w-5 sm:w-6" />
                </div>
                <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-100">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Vendor List + Live Map */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Vendor List */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {userPinCode ? `Stalls Near PIN ${userPinCode}` : "Popular Vendors Near You"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {userPinCode
                  ? `Showing nearest stalls to your detected area (${filteredVendors.length} found)`
                  : selectedCategory
                  ? `Showing ${selectedCategory} vendors (${filteredVendors.length})`
                  : `Showing all available vendors (${filteredVendors.length})`}
              </p>
            </div>

            {/* Quick Filter Badges */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setOpenOnly(!openOnly)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                  openOnly
                    ? "bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800"
                }`}
              >
                🟢 Open Now Only
              </button>
              <button
                onClick={() => setSortByRating(!sortByRating)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer flex items-center gap-1 ${
                  sortByRating
                    ? "bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800"
                    : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800"
                }`}
              >
                <Filter className="h-3 w-3" /> Top Rated
              </button>
              <Link to="/search">
                <Button variant="ghost" size="sm" className="text-xs cursor-pointer">
                  View All
                </Button>
              </Link>
            </div>
          </div>

          {isLoading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-3">
              <RefreshCw className="h-7 w-7 text-indigo-600 animate-spin" />
              <p className="text-slate-400 text-xs font-medium">Loading live stalls from database...</p>
            </div>
          ) : filteredVendors.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 shadow-xs">
              <Store className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
              <p className="text-slate-700 dark:text-slate-300 font-semibold text-lg">No vendors matched your current filters.</p>
              <p className="text-slate-400 text-sm mt-1">Try resetting the category filter or disabling "Open Now Only".</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4 cursor-pointer"
                onClick={() => {
                  setSelectedCategory(null);
                  setOpenOnly(false);
                }}
              >
                Reset Filters
              </Button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2">
              {filteredVendors.map((vendor) => {
                const isVendorOpen = vendor.open ?? vendor.isOpen;
                return (
                  <Link to={`/vendor/${vendor.id || vendor._id}`} key={vendor.id || vendor._id}>
                    <Card className="group overflow-hidden border border-slate-200/70 dark:border-slate-800/80 transition-all duration-300 hover:border-indigo-500/40 hover:shadow-[0_12px_30px_-8px_rgba(79,70,229,0.15)] dark:bg-slate-900 dark:hover:border-indigo-500/40 rounded-3xl">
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

                        {/* PIN Code Badge on Card */}
                        {vendor.pinCode && (
                          <div className="absolute bottom-3 left-3 bg-slate-950/80 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-lg border border-white/10">
                            PIN: {vendor.pinCode}
                          </div>
                        )}
                      </div>
                      <CardContent className="p-5">
                        <div className="mb-2 flex items-start justify-between">
                          <div>
                            <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                              {vendor.name || vendor.shopName}
                            </h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{vendor.category}</p>
                          </div>
                          <div className="flex items-center gap-1 rounded-lg bg-amber-50 dark:bg-amber-950/30 px-2 py-1 border border-amber-200/50 dark:border-amber-800/50">
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            <span className="text-sm font-bold text-amber-900 dark:text-amber-300">{vendor.rating}</span>
                          </div>
                        </div>

                        {/* Listed dishes teaser */}
                        {vendor.items && vendor.items.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 my-2.5">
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

                        <div className="mt-3 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">
                          <span className="flex items-center text-indigo-600 dark:text-indigo-400 font-semibold text-xs">
                            <Navigation2 className="mr-1 h-3.5 w-3.5" />
                            {vendor.distance || "0.5 km"} away
                          </span>
                          <span className="text-xs">{vendor.reviews} reviews</span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Map Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Live Map</h2>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleRequestLiveLocation}
                disabled={isLocating}
                className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 border border-indigo-100 dark:border-indigo-900/40 transition-colors cursor-pointer"
                title="Locate me on map"
              >
                <LocateFixed className={`h-3 w-3 ${isLocating ? "animate-spin" : ""}`} />
                <span>Locate Me</span>
              </button>
            </div>
          </div>
          <div className="relative h-[500px] w-full overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 lg:sticky lg:top-24 shadow-sm">
            <div ref={mapContainerRef} className="h-full w-full z-10"></div>
          </div>
        </div>
      </div>

      {/* Features & Why VendorConnect */}
      <section className="relative overflow-hidden rounded-3xl bg-indigo-50/60 dark:bg-indigo-950/20 px-6 py-14 sm:px-12 w-full border border-indigo-100/80 dark:border-indigo-900/30">
        <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center space-y-6">
          <Badge variant="outline" className="bg-white/80 dark:bg-slate-900/80 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 mr-1.5 text-indigo-600 dark:text-indigo-400" /> Local Street Commerce
          </Badge>
          <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
            Why Food Lovers Love <span className="text-indigo-600 dark:text-indigo-400 font-heading">VendorConnect</span>
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl mx-auto">
            Real-time stall availability, authentic food ratings, and direct ordering from local street micro-entrepreneurs.
          </p>
          <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-3xl">
            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 flex flex-col items-center text-center">
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-xl mb-3">
                <Flame className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Fresh & Authentic</h3>
              <p className="text-xs text-slate-500 mt-1">Dishes prepared fresh daily with local recipes.</p>
            </div>
            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 flex flex-col items-center text-center">
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 rounded-xl mb-3">
                <Navigation2 className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Live Stall Tracking</h3>
              <p className="text-xs text-slate-500 mt-1">Know when your favorite cart is open and nearby.</p>
            </div>
            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800 flex flex-col items-center text-center">
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 rounded-xl mb-3">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Verified Vendors</h3>
              <p className="text-xs text-slate-500 mt-1">FSSAI verified street vendors with community reviews.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
