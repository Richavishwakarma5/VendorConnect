import { useState, useEffect, useCallback } from "react";
import { Card, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { ThemeToggle } from "../components/ThemeToggle";
import {
  Store,
  ShoppingBag,
  MapPin,
  Star,
  Heart,
  Search,
  Bell,
  CheckCircle,
  Compass,
  TrendingUp,
  RefreshCw,
  LogOut,
  User,
  ArrowRight,
  Sparkles,
  Package,
  ChefHat,
} from "lucide-react";
import { useNavigate, Link } from "react-router-dom";
import { socket } from "../utils/socket";

interface OrderItem {
  name: string;
  quantity?: number;
  price: number;
}

interface UserOrder {
  id: string;
  _id: string;
  orderNumber: string;
  vendorId?: string;
  vendorName: string;
  vendorCategory?: string;
  vendorRating?: number;
  vendorIsOpen?: boolean;
  vendorPinCode?: string;
  vendorImage?: string;
  items: OrderItem[];
  itemsSummary: string;
  totalAmount: number;
  total: string;
  orderStatus: string;
  status: string;
  paymentStatus: string;
  createdAt: string;
  date: string;
  time: string;
}

interface FavoriteVendor {
  id: string;
  _id: string;
  name: string;
  shopName: string;
  category: string;
  rating: number;
  reviewsCount: number;
  isOpen: boolean;
  open: boolean;
  pinCode: string;
  address: string;
  image: string;
}

interface UserProfile {
  id: string;
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
}

export function UserDashboard() {
  const navigate = useNavigate();

  // Dynamic Dashboard States
  const [activeTab, setActiveTab] = useState<"overview" | "orders" | "favorites" | "profile">("overview");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<UserOrder[]>([]);
  const [favoriteVendors, setFavoriteVendors] = useState<FavoriteVendor[]>([]);
  const [stats, setStats] = useState({
    totalSpent: 0,
    totalOrdersCount: 0,
    activeOrdersCount: 0,
    favoriteVendorsCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filter
  const [orderSearchQuery, setOrderSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");

  // Notifications
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Array<{ id: number; text: string; time: string; read: boolean }>>([
    { id: 1, text: "Welcome to your live VendorConnect Dashboard!", time: "Just now", read: false },
  ]);

  const base = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // Fetch Live User Dashboard Data from MongoDB
  const fetchUserDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const token = localStorage.getItem("authToken");

      if (!token) {
        // If not logged in, redirect to auth
        navigate("/auth");
        return;
      }

      const res = await fetch(`${base}/api/dashboard/user`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("authToken");
        navigate("/auth");
        return;
      }

      if (!res.ok) throw new Error("Failed to load user dashboard data.");

      const data = await res.json();
      setUser(data.user);
      setOrders(data.orders || []);
      setFavoriteVendors(data.favoriteVendors || []);
      if (data.stats) setStats(data.stats);
    } catch (err: any) {
      console.error("Error fetching user dashboard:", err);
      setError(err.message || "Failed to load dashboard data.");
    } finally {
      setIsLoading(false);
    }
  }, [base, navigate]);

  useEffect(() => {
    fetchUserDashboard();
  }, [fetchUserDashboard]);

  // Real-time socket listeners for live order status changes & vendor updates
  useEffect(() => {
    const handleOrderStatusUpdate = (data: { orderId: string; status: string }) => {
      setOrders((prev) =>
        prev.map((ord) =>
          ord.id === data.orderId || ord._id === data.orderId
            ? { ...ord, orderStatus: data.status, status: data.status }
            : ord
        )
      );

      // Add real-time notification
      setNotifications((prev) => [
        {
          id: Date.now(),
          text: `⚡ Order #${data.orderId.slice(-6).toUpperCase()} status updated to: ${data.status}`,
          time: "Just now",
          read: false,
        },
        ...prev,
      ]);
    };

    const handleVendorStatusChanged = (data: { vendorId: string; isOpen: boolean }) => {
      setFavoriteVendors((prev) =>
        prev.map((v) =>
          v.id === data.vendorId || v._id === data.vendorId
            ? { ...v, isOpen: data.isOpen, open: data.isOpen }
            : v
        )
      );
    };

    socket.on("orderStatusUpdated", handleOrderStatusUpdate);
    socket.on("vendorStatusChanged", handleVendorStatusChanged);

    return () => {
      socket.off("orderStatusUpdated", handleOrderStatusUpdate);
      socket.off("vendorStatusChanged", handleVendorStatusChanged);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userName");
    navigate("/auth");
  };

  const markAllNotificationsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  // Filtered orders
  const filteredOrders = orders.filter((ord) => {
    const matchesSearch =
      ord.vendorName.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
      ord.orderNumber.toLowerCase().includes(orderSearchQuery.toLowerCase()) ||
      ord.itemsSummary.toLowerCase().includes(orderSearchQuery.toLowerCase());

    if (orderStatusFilter === "All") return matchesSearch;
    if (orderStatusFilter === "Active") return matchesSearch && ord.orderStatus !== "Completed" && ord.orderStatus !== "Cancelled";
    return matchesSearch && ord.orderStatus.toLowerCase() === orderStatusFilter.toLowerCase();
  });

  const getOrderStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === "completed" || s === "delivered") {
      return <Badge variant="success" className="font-bold">Completed</Badge>;
    }
    if (s === "preparing" || s === "accepted") {
      return <Badge variant="default" className="bg-amber-500 hover:bg-amber-600 text-white font-bold">Preparing</Badge>;
    }
    if (s === "ready") {
      return <Badge variant="default" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold animate-pulse">Ready for Pickup</Badge>;
    }
    if (s === "cancelled" || s === "declined") {
      return <Badge variant="error" className="font-bold">Cancelled</Badge>;
    }
    return <Badge variant="outline" className="font-bold bg-slate-100 dark:bg-slate-800">Pending</Badge>;
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Top Header */}
      <header className="bg-white/85 dark:bg-slate-900/85 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            {/* Logo / Portal Title */}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
              <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-sm hover:bg-indigo-700 transition-colors">
                <Store className="h-5 w-5" />
              </div>
              <div>
                <span className="text-lg font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
                  User Dashboard
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-full text-[9px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                    LIVE
                  </span>
                </span>
              </div>
            </div>

            {/* Top Right Controls */}
            <div className="flex items-center gap-2 sm:gap-3">
              <Link to="/search">
                <Button variant="ghost" size="sm" className="hidden sm:flex items-center gap-1 text-xs font-semibold">
                  <Compass className="h-4 w-4" /> Explore Stalls
                </Button>
              </Link>

              <ThemeToggle />

              {/* Real-time Notifications Bell */}
              <div className="relative">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5 text-slate-600 dark:text-slate-300" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 h-4 w-4 bg-indigo-600 text-white rounded-full text-[10px] flex items-center justify-center font-bold">
                      {unreadCount}
                    </span>
                  )}
                </Button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-100 dark:border-slate-800">
                      <h4 className="font-bold text-xs text-slate-900 dark:text-slate-100">Live Notifications</h4>
                      <button
                        onClick={markAllNotificationsRead}
                        className="text-[10px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                      >
                        Mark all as read
                      </button>
                    </div>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-2.5 rounded-xl text-xs transition-colors ${
                            n.read
                              ? "bg-slate-50 dark:bg-slate-800/40 text-slate-500"
                              : "bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200 font-medium"
                          }`}
                        >
                          <p>{n.text}</p>
                          <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Logout Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 border-rose-200 dark:border-rose-900/50"
              >
                <LogOut className="h-3.5 w-3.5 mr-1" /> Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Dashboard Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center justify-between">
            <span>⚠️ {error}</span>
            <Button size="sm" variant="outline" onClick={fetchUserDashboard} className="text-xs">Retry</Button>
          </div>
        )}
        {/* Welcome & Live Stats Banner */}
        <section className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[url('https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-10 mix-blend-overlay"></div>

          <div className="relative z-10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold backdrop-blur-md mb-2">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" /> User Profile & Live Orders
                </span>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Welcome back, {user?.name || "Street Food Lover"}! 👋
                </h1>
                <p className="text-xs sm:text-sm text-indigo-200/90 mt-1">
                  Track your orders in real time and discover delicious street food bites near you.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  onClick={fetchUserDashboard}
                  variant="outline"
                  size="sm"
                  className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isLoading ? "animate-spin" : ""}`} /> Refresh Data
                </Button>
              </div>
            </div>

            {/* Key Live Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-2">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                <div className="flex items-center justify-between text-indigo-200 text-xs font-medium mb-1">
                  <span>Total Orders</span>
                  <ShoppingBag className="h-4 w-4 text-indigo-300" />
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-white">{stats.totalOrdersCount}</div>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                <div className="flex items-center justify-between text-emerald-200 text-xs font-medium mb-1">
                  <span>Active Live Orders</span>
                  <Package className="h-4 w-4 text-emerald-300 animate-bounce" />
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-emerald-300">{stats.activeOrdersCount}</div>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                <div className="flex items-center justify-between text-amber-200 text-xs font-medium mb-1">
                  <span>Total Spent</span>
                  <TrendingUp className="h-4 w-4 text-amber-300" />
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-white">₹{stats.totalSpent}</div>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/10">
                <div className="flex items-center justify-between text-pink-200 text-xs font-medium mb-1">
                  <span>Saved Stalls</span>
                  <Heart className="h-4 w-4 text-pink-300" />
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-white">{favoriteVendors.length}</div>
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
          {[
            { id: "overview", label: "Dashboard Overview", icon: Sparkles },
            { id: "orders", label: `My Orders (${orders.length})`, icon: ShoppingBag },
            { id: "favorites", label: `Saved Stalls (${favoriteVendors.length})`, icon: Heart },
            { id: "profile", label: "My Profile & Address", icon: User },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                    : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Live Active Orders Tracker */}
            {orders.filter((o) => o.orderStatus !== "Completed" && o.orderStatus !== "Cancelled").length > 0 && (
              <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-indigo-500/10 border border-emerald-200 dark:border-emerald-900/40 rounded-3xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-emerald-600 text-white shadow-sm">
                      <ChefHat className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Active Order in Progress</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Your street food order is being prepared live!</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveTab("orders")}
                    className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <span>View all</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>

                {orders
                  .filter((o) => o.orderStatus !== "Completed" && o.orderStatus !== "Cancelled")
                  .slice(0, 1)
                  .map((ord) => (
                    <div key={ord.id} className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 dark:text-white">Order #{ord.orderNumber}</span>
                          {getOrderStatusBadge(ord.orderStatus)}
                        </div>
                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">{ord.vendorName}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{ord.itemsSummary}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <span className="text-xs text-slate-400">Total</span>
                          <p className="text-base font-extrabold text-slate-900 dark:text-white">{ord.total}</p>
                        </div>
                        <Link to={`/vendor/${ord.vendorId}`}>
                          <Button size="sm" className="text-xs font-bold rounded-xl cursor-pointer">
                            Contact Stall
                          </Button>
                        </Link>
                      </div>
                    </div>
                  ))}
              </div>
            )}

            {/* Quick Favorites Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">Popular & Saved Street Carts</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Top-rated street vendors near your location</p>
                </div>
                <button
                  onClick={() => setActiveTab("favorites")}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  View All
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {favoriteVendors.slice(0, 3).map((v) => (
                  <Link to={`/vendor/${v.id || v._id}`} key={v.id || v._id}>
                    <Card className="group overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 hover:shadow-lg transition-all hover:border-indigo-500/40">
                      <div className="aspect-video relative overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img src={v.image} alt={v.shopName} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        <div className="absolute top-2 right-2">
                          {v.isOpen ? (
                            <Badge variant="success" className="text-[10px]">Open</Badge>
                          ) : (
                            <Badge variant="outline" className="text-[10px] bg-white/90 dark:bg-slate-900/90">Closed</Badge>
                          )}
                        </div>
                        {v.pinCode && (
                          <div className="absolute bottom-2 left-2 bg-slate-950/80 text-white text-[9px] font-bold px-2 py-0.5 rounded-md backdrop-blur">
                            PIN: {v.pinCode}
                          </div>
                        )}
                      </div>
                      <CardContent className="p-4 space-y-1">
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors truncate">
                          {v.shopName || v.name}
                        </h4>
                        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                          <span>{v.category}</span>
                          <span className="flex items-center text-amber-500 font-bold">
                            <Star className="h-3 w-3 fill-amber-500 mr-0.5" />
                            {v.rating}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>

            {/* Recent Orders Overview */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">Recent Order History</h3>
                <button
                  onClick={() => setActiveTab("orders")}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  View All Orders
                </button>
              </div>

              {orders.length === 0 ? (
                <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
                  <ShoppingBag className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No orders placed yet.</p>
                  <p className="text-xs text-slate-400 mt-1">Explore street stalls and place your first food order!</p>
                  <Link to="/search">
                    <Button size="sm" className="mt-3 text-xs font-bold rounded-xl cursor-pointer">
                      Explore Street Food
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.slice(0, 3).map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                            #{ord.orderNumber}
                          </span>
                          <span className="text-xs text-slate-400">· {ord.date}</span>
                          {getOrderStatusBadge(ord.orderStatus)}
                        </div>
                        <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{ord.vendorName}</p>
                        <p className="text-xs text-slate-500 line-clamp-1">{ord.itemsSummary}</p>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
                        <span className="text-sm font-extrabold text-slate-900 dark:text-white">{ord.total}</span>
                        {ord.vendorId && (
                          <Link to={`/vendor/${ord.vendorId}`}>
                            <Button variant="outline" size="sm" className="text-xs font-bold rounded-xl cursor-pointer">
                              Order Again
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MY ORDERS (FULL LIST & LIVE TRACKER) */}
        {activeTab === "orders" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            {/* Search & Filter bar for orders */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by order ID, stall name, or food dish..."
                  value={orderSearchQuery}
                  onChange={(e) => setOrderSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-1.5 text-xs bg-transparent text-slate-900 dark:text-white focus:outline-none placeholder:text-slate-400"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto">
                {["All", "Active", "Completed", "Pending"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setOrderStatusFilter(st)}
                    className={`px-3 py-1 text-xs font-bold rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                      orderStatusFilter === st
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
                <Package className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-base font-bold text-slate-800 dark:text-slate-200">No matching orders found.</p>
                <p className="text-xs text-slate-400 mt-1">Try resetting your search or order status filter.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4 hover:border-indigo-500/30 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-base text-slate-900 dark:text-white">
                            Order #{ord.orderNumber}
                          </h4>
                          {getOrderStatusBadge(ord.orderStatus)}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Placed on {ord.date} at {ord.time}
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="text-[11px] text-slate-400">Total Bill</span>
                        <p className="text-lg font-black text-indigo-600 dark:text-indigo-400">{ord.total}</p>
                      </div>
                    </div>

                    {/* Order Details & Stalls */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <Store className="h-4 w-4 text-indigo-500" />
                          <span className="font-bold text-sm text-slate-900 dark:text-slate-100">{ord.vendorName}</span>
                          {ord.vendorPinCode && (
                            <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded font-semibold text-slate-500">
                              PIN: {ord.vendorPinCode}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 pl-6">
                          <span className="font-semibold text-slate-700 dark:text-slate-300">Items: </span>
                          {ord.itemsSummary}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        {ord.vendorId && (
                          <Link to={`/vendor/${ord.vendorId}`} className="w-full sm:w-auto">
                            <Button size="sm" className="w-full sm:w-auto text-xs font-bold rounded-xl cursor-pointer">
                              Visit Stall & Re-order
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SAVED / FAVORITE STALLS */}
        {activeTab === "favorites" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">Your Saved & Favorite Stalls</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Quickly check if your regular food spots are open</p>
              </div>
              <Link to="/search">
                <Button size="sm" variant="outline" className="text-xs font-bold rounded-xl">
                  Discover More
                </Button>
              </Link>
            </div>

            {favoriteVendors.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
                <Heart className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                <p className="text-base font-bold text-slate-800 dark:text-slate-200">No saved stalls yet.</p>
                <p className="text-xs text-slate-400 mt-1">Explore street stalls and click bookmark to save your favorites!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {favoriteVendors.map((v) => (
                  <Link to={`/vendor/${v.id || v._id}`} key={v.id || v._id}>
                    <Card className="group overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-800 hover:shadow-xl transition-all hover:border-indigo-500/40">
                      <div className="aspect-video relative overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={v.image}
                          alt={v.shopName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src =
                              "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400";
                          }}
                        />
                        <div className="absolute top-3 right-3">
                          {v.isOpen ? (
                            <Badge variant="success" className="text-xs shadow-sm">
                              Open Now
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs bg-white/90 dark:bg-slate-900/90">
                              Closed
                            </Badge>
                          )}
                        </div>
                        {v.pinCode && (
                          <div className="absolute bottom-3 left-3 bg-slate-950/80 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-lg backdrop-blur">
                            PIN: {v.pinCode}
                          </div>
                        )}
                      </div>
                      <CardContent className="p-5 space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">
                              {v.shopName || v.name}
                            </h4>
                            <p className="text-xs text-slate-500">{v.category}</p>
                          </div>
                          <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 rounded-lg border border-amber-200/50 dark:border-amber-800/50">
                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                            <span className="text-xs font-bold text-amber-900 dark:text-amber-300">{v.rating}</span>
                          </div>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                          <MapPin className="inline h-3 w-3 mr-1 text-slate-400" />
                          {v.address}
                        </p>

                        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                          <span className="text-indigo-600 dark:text-indigo-400 font-bold">Visit Storefront →</span>
                          <span className="text-slate-400">{v.reviewsCount} reviews</span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PROFILE & ADDRESS */}
        {activeTab === "profile" && (
          <div className="max-w-2xl mx-auto space-y-6 animate-in fade-in duration-300">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-6">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-extrabold text-2xl shadow-lg shadow-indigo-600/20">
                  {user?.name ? user.name[0].toUpperCase() : "U"}
                </div>
                <div>
                  <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">{user?.name || "User Account"}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
                  <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                    Role: {user?.role ? user.role.toUpperCase() : "CUSTOMER"}
                  </span>
                </div>
              </div>

              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Full Name
                  </label>
                  <div className="mt-1 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white">
                    {user?.name || "Customer"}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Email Address
                  </label>
                  <div className="mt-1 p-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-sm font-semibold text-slate-900 dark:text-white">
                    {user?.email || "customer@vendorconnect.com"}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                    Account Status
                  </label>
                  <div className="mt-1 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-sm font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                    <CheckCircle className="h-4 w-4" /> Verified Customer Account
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="rounded-xl text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/40 border-rose-200 dark:border-rose-900 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5 mr-1.5" /> Sign Out
                </Button>
                <Link to="/">
                  <Button variant="ghost" className="text-xs font-semibold cursor-pointer">
                    Back to Home
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
