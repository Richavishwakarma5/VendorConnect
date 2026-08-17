import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  Navigation2,
  Star,
  Clock,
  CheckCircle,
  ArrowLeft,
  Send,
  Leaf,
  Utensils,
  RefreshCw,
  Plus,
  Minus,
  ShoppingBag,
  Lock,
  LogIn,
  Check,
  Sparkles,
  X,
  Phone,
  MessageSquare,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import L from "leaflet";
import { socket } from "../utils/socket";

interface MenuItem {
  id?: string;
  _id?: string;
  name: string;
  price: number;
  category?: string;
  inStock?: boolean;
  isVegetarian?: boolean;
  description?: string;
}

interface Review {
  _id?: string;
  id?: string;
  userName?: string;
  user?: string;
  rating: number;
  date: string;
  comment: string;
}

interface VendorProfile {
  id: string;
  _id: string;
  name: string;
  shopName: string;
  category: string;
  location: string;
  address?: string;
  city?: string;
  state?: string;
  mobileNumber?: string;
  description?: string;
  open: boolean;
  isOpen: boolean;
  rating: number;
  reviews: number;
  coords: [number, number];
  images: string[];
  features: string[];
  items: MenuItem[];
  reviewsList: Review[];
}

export function VendorDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState<VendorProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Cart & Order State
  const [cart, setCart] = useState<Record<string, number>>({});
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isAuthRequiredModalOpen, setIsAuthRequiredModalOpen] = useState(false);
  const [orderPhone, setOrderPhone] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [placedOrderData, setPlacedOrderData] = useState<{
    orderId: string;
    totalAmount: number;
  } | null>(null);

  // Dynamic reviews state
  const [userRating, setUserRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [userName, setUserName] = useState("");
  const [userComment, setUserComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  const base = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const fetchVendorDetails = useCallback(async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      const res = await fetch(`${base}/api/vendors/${id}`);
      if (!res.ok) throw new Error("Vendor not found");
      const data = await res.json();
      setVendor(data);
    } catch (err) {
      console.error("Error loading vendor details:", err);
      setVendor(null);
    } finally {
      setIsLoading(false);
    }
  }, [base, id]);

  const handleUpdateCart = (itemId: string, delta: number) => {
    setCart((prev) => {
      const current = prev[itemId] || 0;
      const nextVal = current + delta;
      if (nextVal <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: nextVal };
    });
  };

  const getCartSummary = useCallback(() => {
    if (!vendor || !vendor.items) return { items: [], total: 0, count: 0 };
    const itemsList: Array<{ item: MenuItem; quantity: number }> = [];
    let total = 0;
    let count = 0;

    Object.entries(cart).forEach(([itemId, qty]) => {
      const it = vendor.items.find((i) => (i._id || i.id || i.name) === itemId);
      if (it && qty > 0) {
        itemsList.push({ item: it, quantity: qty });
        total += it.price * qty;
        count += qty;
      }
    });

    return { items: itemsList, total, count };
  }, [cart, vendor]);

  const handleProceedToCheckout = () => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      setIsAuthRequiredModalOpen(true);
      return;
    }
    setIsCheckoutModalOpen(true);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    const summary = getCartSummary();
    if (summary.items.length === 0 || !id) return;

    const token = localStorage.getItem("authToken");
    if (!token) {
      setIsCheckoutModalOpen(false);
      setIsAuthRequiredModalOpen(true);
      return;
    }

    try {
      setIsPlacingOrder(true);
      const res = await fetch(`${base}/api/vendors/${id}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: summary.items.map((i) => ({
            name: i.item.name,
            quantity: i.quantity,
            price: i.item.price,
          })),
          totalAmount: summary.total,
          customerPhone: orderPhone.trim() || undefined,
          notes: orderNotes.trim() || undefined,
        }),
      });

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("authToken");
        setIsCheckoutModalOpen(false);
        setIsAuthRequiredModalOpen(true);
        return;
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to place order");
      }

      const data = await res.json();
      setPlacedOrderData({
        orderId: data.order?._id || "ORD-" + Date.now().toString().slice(-6),
        totalAmount: summary.total,
      });
      setCart({});
      setIsCheckoutModalOpen(false);
    } catch (err: unknown) {
      if (err instanceof Error) alert(err.message);
      else alert("Failed to place order. Please try again.");
    } finally {
      setIsPlacingOrder(false);
    }
  };

  useEffect(() => {
    fetchVendorDetails();

    // Listen for live status toggles and inventory updates for this vendor
    const handleStatusChange = (data: { vendorId: string; isOpen: boolean }) => {
      setVendor((prev) =>
        prev && (prev.id === data.vendorId || prev._id === data.vendorId)
          ? { ...prev, open: data.isOpen, isOpen: data.isOpen }
          : prev
      );
    };

    const handleInventoryUpdated = () => {
      fetchVendorDetails();
    };

    socket.on("vendorStatusChanged", handleStatusChange);
    socket.on("inventoryUpdated", handleInventoryUpdated);

    return () => {
      socket.off("vendorStatusChanged", handleStatusChange);
      socket.off("inventoryUpdated", handleInventoryUpdated);
    };
  }, [fetchVendorDetails]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !userComment.trim()) return;

    try {
      setIsSubmittingReview(true);
      const res = await fetch(`${base}/api/vendors/${id}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName: userName.trim() || "Food Explorer",
          rating: userRating,
          comment: userComment.trim(),
        }),
      });

      if (!res.ok) throw new Error("Failed to submit review");
      const data = await res.json();

      setVendor((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          rating: data.rating,
          reviews: data.reviewsCount,
          reviewsList: [data.review, ...prev.reviewsList],
        };
      });

      setUserComment("");
      setUserName("");
      setReviewSubmitted(true);
      setTimeout(() => setReviewSubmitted(false), 5000);
    } catch (err) {
      alert("Failed to submit review. Please try again.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  // Initialize Map for Vendor Location
  useEffect(() => {
    if (!mapContainerRef.current || !vendor) return;

    if (!mapRef.current) {
      const coords: [number, number] = vendor.coords || [28.625, 77.215];
      const map = L.map(mapContainerRef.current, {
        center: coords,
        zoom: 15,
        zoomControl: false,
      });

      mapRef.current = map;

      L.control.zoom({ position: "bottomright" }).addTo(map);

      const isDark = document.documentElement.classList.contains("dark");
      const tileUrl = isDark
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
      const attribution =
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

      L.tileLayer(tileUrl, { attribution }).addTo(map);

      const customIcon = L.divIcon({
        html: `
          <div class="relative -translate-x-1/2 -translate-y-1/2">
            <div class="absolute -inset-3 bg-indigo-500/30 rounded-full animate-ping"></div>
            <div class="relative bg-indigo-600 text-white p-3 rounded-full shadow-xl border-2 border-white dark:border-slate-800">
              <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
            </div>
          </div>
        `,
        className: "custom-map-pin",
        iconSize: [40, 40],
        iconAnchor: [20, 20],
      });

      L.marker(coords, { icon: customIcon })
        .addTo(map)
        .bindPopup(`<b>${vendor.name || vendor.shopName}</b><br/>${vendor.location}`)
        .openPopup();
    } else if (vendor.coords) {
      mapRef.current.setView(vendor.coords, 15);
    }

    const observer = new MutationObserver(() => {
      if (!mapRef.current) return;
      const isDark = document.documentElement.classList.contains("dark");
      const tileUrl = isDark
        ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

      mapRef.current.eachLayer((layer) => {
        if (layer instanceof L.TileLayer) {
          layer.setUrl(tileUrl);
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      observer.disconnect();
    };
  }, [vendor]);

  if (isLoading) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center py-32 space-y-4">
        <RefreshCw className="h-9 w-9 text-indigo-600 animate-spin" />
        <p className="text-slate-500 font-medium text-sm">Fetching live stall profile...</p>
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="w-full flex-1 flex flex-col items-center justify-center py-32 space-y-4">
        <p className="text-slate-700 dark:text-slate-300 font-bold text-lg">Vendor Profile Not Found</p>
        <Link to="/">
          <Button variant="outline">Return to Discover</Button>
        </Link>
      </div>
    );
  }

  const isVendorOpen = vendor.open ?? vendor.isOpen;

  return (
    <div className="w-full flex-1 bg-slate-50 dark:bg-slate-950 pb-20 pt-4 sm:pt-8 animate-in fade-in duration-500">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center text-sm font-semibold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 mb-6 transition-colors"
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to discovery
        </Link>

        {/* Header Section */}
        <div className="grid lg:grid-cols-12 gap-8 mb-12">
          {/* Images Grid (Col 7) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[16/10] rounded-3xl overflow-hidden shadow-lg border border-slate-200/60 dark:border-slate-800 relative group">
              <img
                src={
                  vendor.images && vendor.images.length > 0
                    ? vendor.images[0]
                    : "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=800"
                }
                alt={vendor.name || vendor.shopName}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src =
                    "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400";
                }}
                className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
              />
              <div className="absolute top-4 right-4">
                {isVendorOpen ? (
                  <Badge variant="success" className="shadow-md text-xs py-1 px-3">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
                    Open Now
                  </Badge>
                ) : (
                  <Badge variant="outline" className="bg-slate-900/90 text-white text-xs py-1 px-3 backdrop-blur">
                    Closed
                  </Badge>
                )}
              </div>
            </div>
            {vendor.images && vendor.images.length > 1 && (
              <div className="grid grid-cols-2 gap-4">
                {vendor.images.slice(1, 3).map((img, idx) => (
                  <div
                    key={idx}
                    className="aspect-[16/10] rounded-2xl overflow-hidden shadow-sm border border-slate-200/50 dark:border-slate-800"
                  >
                    <img
                      src={img}
                      alt={`${vendor.name} gallery ${idx + 1}`}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info & Action Column (Col 5) */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div className="space-y-6">
              <div>
                <Badge
                  variant="outline"
                  className="mb-2.5 font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800"
                >
                  {vendor.category}
                </Badge>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
                  {vendor.name || vendor.shopName}
                </h1>
                {vendor.description && (
                  <p className="text-slate-600 dark:text-slate-300 text-sm mt-2 leading-relaxed">
                    {vendor.description}
                  </p>
                )}
              </div>

              {/* Ratings Summary */}
              <div className="flex items-center gap-3 text-base">
                <div className="flex items-center bg-amber-50 dark:bg-amber-950/40 px-3 py-1 rounded-xl border border-amber-200/60 dark:border-amber-800/40 text-amber-900 dark:text-amber-300 font-bold">
                  <Star className="h-4.5 w-4.5 fill-amber-500 text-amber-500 mr-1.5" />
                  <span>{vendor.rating?.toFixed(1) || "4.8"}</span>
                </div>
                <span className="text-slate-400 dark:text-slate-600">•</span>
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  {vendor.reviews || (vendor.reviewsList ? vendor.reviewsList.length : 0)} community reviews
                </span>
              </div>

              {/* Location & Hours Card */}
              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-start">
                  <MapPin className="h-5 w-5 text-indigo-600 dark:text-indigo-400 mt-0.5 mr-3 shrink-0" />
                  <div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white">Location Address</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {vendor.location || `${vendor.address || ""}, ${vendor.city || ""}`}
                    </p>
                  </div>
                </div>
                <div className="flex items-start pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Clock className="h-5 w-5 text-indigo-600 dark:text-indigo-400 mt-0.5 mr-3 shrink-0" />
                  <div>
                    <p className="font-semibold text-sm text-slate-900 dark:text-white">Operating Hours</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Mon - Sun: 10:00 AM - 11:00 PM</p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${vendor.coords[0]},${vendor.coords[1]}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1"
                >
                  <Button size="lg" className="w-full h-12 text-base rounded-xl font-semibold shadow-md">
                    <Navigation2 className="mr-2 h-4 w-4" /> Get Directions
                  </Button>
                </a>
              </div>

              {/* Features & Badges */}
              <div className="pt-2">
                <h3 className="font-semibold text-slate-900 dark:text-slate-200 mb-2.5 text-xs uppercase tracking-wider">
                  Verified Highlights
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(vendor.features || ["FSSAI Certified", "UPI Accepted", "Freshly Cooked"]).map((f) => (
                    <Badge
                      key={f}
                      variant="outline"
                      className="bg-white dark:bg-slate-900 py-1.5 px-3 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-medium"
                    >
                      <CheckCircle className="h-3.5 w-3.5 mr-1.5 text-emerald-500 shrink-0" /> {f}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Order Placed Success Banner */}
        {placedOrderData && (
          <div className="mb-8 p-6 bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-500/40 rounded-3xl animate-in zoom-in-95 duration-300 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="p-3 bg-emerald-600 text-white rounded-2xl shrink-0 shadow-md">
                <Check className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-base text-emerald-900 dark:text-emerald-200">
                    Order Sent to {vendor.name || vendor.shopName}!
                  </h3>
                  <Badge variant="success" className="text-[10px] uppercase tracking-wider">Live Active</Badge>
                </div>
                <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                  Order ID: <span className="font-mono font-bold text-slate-900 dark:text-white">#{placedOrderData.orderId}</span> • Total: <b className="text-emerald-600 dark:text-emerald-400">₹{placedOrderData.totalAmount}</b>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/user-dashboard">
                <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md">
                  Track in My Dashboard <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              </Link>
              <button
                type="button"
                onClick={() => setPlacedOrderData(null)}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Menu Section */}
        <section className="mb-14 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Utensils className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <span>Street Food Menu & Ordering</span>
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">
                Select your favorite dishes and place a direct takeaway / dining order.
              </p>
            </div>
            {isVendorOpen ? (
              <Badge variant="success" className="font-bold text-xs py-1 px-3 w-fit">
                🟢 Stall Open & Serving Now
              </Badge>
            ) : (
              <Badge variant="outline" className="font-bold text-xs py-1 px-3 w-fit">
                ⚫ Vendor is currently closed
              </Badge>
            )}
          </div>

          {/* Menu Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {!vendor.items || vendor.items.length === 0 ? (
              <div className="col-span-full p-10 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                <p className="text-slate-500 text-sm">No dishes listed yet by this vendor.</p>
              </div>
            ) : (
              vendor.items.map((item) => {
                const itemId = (item._id || item.id || item.name) as string;
                const qty = cart[itemId] || 0;
                return (
                  <Card
                    key={itemId}
                    className="dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between"
                  >
                    <CardContent className="p-5 space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white">{item.name}</h4>
                          {item.category && (
                            <span className="text-[10px] text-slate-400 font-medium">{item.category}</span>
                          )}
                        </div>
                        <span className="font-black text-sm text-indigo-600 dark:text-indigo-400">₹{item.price}</span>
                      </div>

                      {item.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{item.description}</p>
                      )}

                      <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800">
                        <span className="flex items-center text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          <Leaf className="h-3 w-3 mr-1" /> Fresh Daily Prep
                        </span>

                        {isVendorOpen ? (
                          qty > 0 ? (
                            <div className="flex items-center gap-2 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-1 rounded-xl border border-indigo-200 dark:border-indigo-800">
                              <button
                                type="button"
                                onClick={() => handleUpdateCart(itemId, -1)}
                                className="p-1 hover:bg-indigo-200/50 rounded-lg text-indigo-700 dark:text-indigo-300 cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="text-xs font-bold text-indigo-900 dark:text-indigo-100 px-1">{qty}</span>
                              <button
                                type="button"
                                onClick={() => handleUpdateCart(itemId, 1)}
                                className="p-1 hover:bg-indigo-200/50 rounded-lg text-indigo-700 dark:text-indigo-300 cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <Button
                              type="button"
                              onClick={() => handleUpdateCart(itemId, 1)}
                              size="sm"
                              className="h-8 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5 mr-1" /> Add to Cart
                            </Button>
                          )
                        ) : (
                          <span className="text-[11px] text-slate-400">Stall Closed</span>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </section>

        {/* Floating Cart Drawer */}
        {(() => {
          const summary = getCartSummary();
          if (summary.count === 0) return null;
          return (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-11/12 max-w-xl p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 text-white shadow-[0_12px_40px_rgba(79,70,229,0.35)] border border-indigo-400/30 flex items-center justify-between gap-4 animate-in slide-in-from-bottom-6 duration-300">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-white/20 backdrop-blur-md">
                  <ShoppingBag className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-indigo-200">
                    {summary.count} {summary.count === 1 ? "Dish" : "Dishes"} in Cart
                  </p>
                  <p className="text-base sm:text-lg font-black text-white">
                    ₹{summary.total} <span className="text-xs font-normal opacity-80">Total</span>
                  </p>
                </div>
              </div>

              <Button
                type="button"
                onClick={handleProceedToCheckout}
                className="h-10 px-5 sm:px-6 text-xs sm:text-sm font-extrabold bg-white text-indigo-900 hover:bg-indigo-50 shadow-md cursor-pointer rounded-2xl flex items-center gap-1.5"
              >
                <span>Proceed to Order</span>
                <ArrowRight className="h-4 w-4 text-indigo-600" />
              </Button>
            </div>
          );
        })()}

        {/* 🔒 Sign-In Required Modal */}
        {isAuthRequiredModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="relative w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 animate-in zoom-in-95 duration-200">
              <button
                type="button"
                onClick={() => setIsAuthRequiredModalOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="flex flex-col items-center text-center space-y-3 pt-2">
                <div className="p-4 bg-indigo-50 dark:bg-indigo-950/50 rounded-2xl border border-indigo-100 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400">
                  <Lock className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  Sign In Required to Order
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-xs">
                  Please log in or register to send your order directly to <b>{vendor.name || vendor.shopName}</b> and track preparation live.
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <Button
                  type="button"
                  onClick={() => navigate(`/auth?redirect=/vendor/${id}`)}
                  className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  <LogIn className="h-4 w-4" />
                  Sign In / Register Now
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsAuthRequiredModalOpen(false)}
                  className="w-full h-10 text-xs font-semibold rounded-xl"
                >
                  Continue Browsing
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* 🛒 Authenticated Step-by-Step Checkout Modal */}
        {isCheckoutModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="relative w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
              <button
                type="button"
                onClick={() => setIsCheckoutModalOpen(false)}
                className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="success" className="text-[10px]">Verified Account</Badge>
                  <span className="text-xs text-slate-400">Ordering at {vendor.name || vendor.shopName}</span>
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
                  Review & Confirm Order
                </h3>
              </div>

              {/* Step 1: Items List */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Selected Items ({getCartSummary().count})
                </label>
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 divide-y divide-slate-100 dark:divide-slate-800/80 p-3 max-h-48 overflow-y-auto">
                  {getCartSummary().items.map(({ item, quantity }) => (
                    <div key={item._id || item.id || item.name} className="py-2 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-800 dark:text-slate-200">{item.name}</span>
                        <span className="text-slate-400 ml-1.5">x {quantity}</span>
                      </div>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">₹{item.price * quantity}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 2: Contact Phone & Instructions */}
              <form onSubmit={handlePlaceOrder} className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Contact Phone Number (For pickup update)
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      placeholder="e.g. 9876543210"
                      value={orderPhone}
                      onChange={(e) => setOrderPhone(e.target.value)}
                      className="w-full pl-9 pr-3 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Special Preparation Notes (Optional)
                  </label>
                  <div className="relative">
                    <MessageSquare className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <textarea
                      placeholder="e.g. Less spicy, extra chutney, ready in 15 mins"
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      rows={2}
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Total and Submit */}
                <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total Payable Amount</span>
                    <span className="text-lg font-black text-indigo-600 dark:text-indigo-400">₹{getCartSummary().total}</span>
                  </div>

                  <Button
                    type="submit"
                    disabled={isPlacingOrder}
                    className="w-full h-11 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-xl text-sm shadow-lg cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Sparkles className="h-4 w-4" />
                    {isPlacingOrder ? "Placing Order..." : `Confirm & Place Order (₹${getCartSummary().total})`}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Live Location Map */}
        <section className="mb-14 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <MapPin className="h-5 w-5 text-indigo-600 dark:text-indigo-400" /> Location Map
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              GPS: {vendor.coords[0]}, {vendor.coords[1]}
            </span>
          </div>
          <div className="relative h-[320px] w-full overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 shadow-md">
            <div ref={mapContainerRef} className="h-full w-full z-10"></div>
          </div>
        </section>

        {/* Reviews Section */}
        <div className="grid md:grid-cols-12 gap-8 border-t border-slate-200 dark:border-slate-800 pt-12">
          {/* Add Review Form (Col 5) */}
          <div className="md:col-span-5 space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Customer Reviews</h2>
              <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
                Share your real dining experience with the local community.
              </p>
            </div>

            {reviewSubmitted && (
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
                <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Thank you! Your review has been added to {vendor.name || vendor.shopName}.</span>
              </div>
            )}

            <Card className="dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm rounded-2xl">
              <CardContent className="p-6 space-y-4">
                <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">Leave a Review</h3>

                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1.5">
                      Your Rating
                    </label>
                    <div className="flex gap-1.5 py-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setUserRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          className="focus:outline-none"
                        >
                          <Star
                            className={`h-7 w-7 transition-colors cursor-pointer ${
                              (hoverRating || userRating) >= star
                                ? "text-amber-400 fill-amber-400"
                                : "text-slate-200 dark:text-slate-700"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1.5">
                      Your Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Rahul Sharma"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2.5 text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400 block mb-1.5">
                      Your Experience
                    </label>
                    <textarea
                      placeholder="What did you order? How was the taste and hygiene?"
                      value={userComment}
                      onChange={(e) => setUserComment(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      rows={3}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="w-full rounded-xl font-semibold bg-indigo-600 hover:bg-indigo-700"
                  >
                    <Send className="mr-2 h-4 w-4" /> {isSubmittingReview ? "Submitting..." : "Post Review"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Reviews List (Col 7) */}
          <div className="md:col-span-7 space-y-4">
            {!vendor.reviewsList || vendor.reviewsList.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
                <p className="text-slate-500 text-xs">No reviews yet. Be the first to leave a review!</p>
              </div>
            ) : (
              vendor.reviewsList.map((r, idx) => (
                <div
                  key={r._id || r.id || idx}
                  className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 shadow-sm transition-all hover:border-indigo-200 dark:hover:border-indigo-900/50"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold">
                        {(r.userName || r.user || "U").charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                          {r.userName || r.user || "Food Explorer"}
                        </p>
                        <p className="text-xs text-slate-400">{r.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center p-1 px-2.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 text-xs font-bold border border-amber-200/50 dark:border-amber-800/40">
                      <Star className="h-3.5 w-3.5 fill-current mr-1 text-amber-500" /> {r.rating}.0
                    </div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 pl-[52px] text-sm leading-relaxed">
                    "{r.comment}"
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
