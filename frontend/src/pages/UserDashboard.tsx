import { useState } from "react";
import { Card, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import {
  Store,
  ShoppingBag,
  MapPin,
  Star,
  Heart,
  Search,
  Bell,
  Clock,
  CheckCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export function UserDashboard() {
  const navigate = useNavigate();

  // Real-time states for interactivity
  const [favoriteVendors, setFavoriteVendors] = useState([
    {
      id: 1,
      name: "Samosa Corner",
      type: "Food",
      rating: 4.8,
      distance: "0.2 km",
      image:
        "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?auto=format&fit=crop&q=80&w=400",
    },
    {
      id: 2,
      name: "Fresh Veggies",
      type: "Groceries",
      rating: 4.5,
      distance: "1.2 km",
      image:
        "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400",
    },
    {
      id: 3,
      name: "Kullhad Chai",
      type: "Beverages",
      rating: 4.9,
      distance: "0.5 km",
      image:
        "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=400",
    },
  ]);

  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      text: "Raju's Chaat Corner is now open near you!",
      time: "5 mins ago",
      read: false,
    },
    {
      id: 2,
      text: "Your order from Samosa Corner has been accepted!",
      time: "1 hr ago",
      read: true,
    },
  ]);

  const [purchases] = useState([
    {
      id: "TXN-9021",
      vendor: "Samosa Corner",
      date: "Today, 12:30 PM",
      items: "2x Samosa, 1x Chai",
      amount: "₹50",
      status: "Delivered",
    },
    {
      id: "TXN-8841",
      vendor: "Kullhad Chai",
      date: "Yesterday",
      items: "3x Special Chai",
      amount: "₹45",
      status: "Delivered",
    },
    {
      id: "TXN-7731",
      vendor: "Fresh Veggies",
      date: "25 May 2026",
      items: "1kg Tomatoes, 500g Potatoes",
      amount: "₹90",
      status: "Delivered",
    },
  ]);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userRole");
    navigate("/auth");
  };

  const toggleFavorite = (id: number) => {
    setFavoriteVendors(favoriteVendors.filter((v) => v.id !== id));
  };

  const markAllNotificationsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const filteredVendors = favoriteVendors.filter(
    (vendor) =>
      vendor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      vendor.type.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Navbar */}
      <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div
              className="flex items-center group cursor-pointer"
              onClick={() => navigate("/")}
            >
              <div className="bg-indigo-600 p-2 rounded-xl group-hover:bg-indigo-700 transition-colors shadow-sm">
                <Store className="h-6 w-6 text-white" />
              </div>
              <span className="ml-3 text-xl font-bold dark:text-white tracking-tight">
                User Portal
              </span>
            </div>

            <div className="flex items-center gap-4">
              {/* Notification Bell with Dynamic Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors relative"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 h-2.5 w-2.5 rounded-full bg-rose-500 border-2 border-white dark:border-slate-900 animate-pulse"></span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/50">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        Notifications
                      </span>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllNotificationsRead}
                          className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-4 text-xs transition-colors ${!n.read ? "bg-indigo-50/30 dark:bg-indigo-950/20" : "bg-transparent"}`}
                        >
                          <p className="text-slate-800 dark:text-slate-200 font-medium">
                            {n.text}
                          </p>
                          <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 block font-medium">
                            {n.time}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Button
                variant="outline"
                onClick={handleLogout}
                className="border-slate-200 dark:border-slate-700"
              >
                Log out
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="space-y-8 animate-in fade-in duration-500">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Welcome back, User!
              </h1>
              <p className="text-slate-500 dark:text-slate-400 mt-1 text-lg">
                Here's what is happening with your favorite street vendors.
              </p>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search favorite vendors..."
                className="w-full md:w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-slate-100 shadow-sm"
              />
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="border-none shadow-lg dark:bg-slate-900 transition-all hover:-translate-y-0.5">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                    Favorite Vendors
                  </p>
                  <h2 className="mt-2 text-4xl font-black text-slate-900 dark:text-white">
                    {favoriteVendors.length}
                  </h2>
                </div>
                <div className="p-3.5 bg-rose-50 dark:bg-rose-500/10 rounded-2xl">
                  <Heart className="h-6 w-6 text-rose-500 fill-rose-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg dark:bg-slate-900 transition-all hover:-translate-y-0.5">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                    Total Orders
                  </p>
                  <h2 className="mt-2 text-4xl font-black text-slate-900 dark:text-white">
                    {purchases.length}
                  </h2>
                </div>
                <div className="p-3.5 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl">
                  <ShoppingBag className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg dark:bg-slate-900 transition-all hover:-translate-y-0.5">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                    Saved Locations
                  </p>
                  <h2 className="mt-2 text-4xl font-black text-slate-900 dark:text-white">
                    3
                  </h2>
                </div>
                <div className="p-3.5 bg-emerald-50 dark:bg-emerald-500/10 rounded-2xl">
                  <MapPin className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Dynamic Grid Layout */}
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left side: Favorites List */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Your Favorite Vendors
                </h2>
                <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-900 px-2.5 py-1 rounded-full">
                  Showing {filteredVendors.length}
                </span>
              </div>

              {filteredVendors.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                  <Store className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
                  <p className="text-slate-500 dark:text-slate-400 font-medium">
                    No favorite vendors found matching "{searchQuery}"
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {filteredVendors.map((vendor) => (
                    <Card
                      key={vendor.id}
                      className="border-none shadow-md hover:shadow-xl dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800 transition-all overflow-hidden group"
                    >
                      <div className="h-32 relative overflow-hidden">
                        <img
                          src={vendor.image}
                          alt={vendor.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                      </div>

                      <CardContent className="relative pt-0 px-6 pb-6">
                        <div className="absolute -top-6 right-6 bg-white dark:bg-slate-800 p-1.5 rounded-full shadow-lg border border-slate-100 dark:border-slate-700">
                          <button
                            onClick={() => toggleFavorite(vendor.id)}
                            className="bg-rose-50 dark:bg-rose-500/20 p-2 rounded-full hover:scale-110 transition-transform group/btn"
                            title="Remove from favorites"
                          >
                            <Heart className="h-4 w-4 text-rose-500 fill-rose-500 group-hover/btn:fill-transparent" />
                          </button>
                        </div>

                        <div className="pt-4">
                          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                            {vendor.name}
                          </h3>
                          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 font-medium bg-slate-100 dark:bg-slate-850 w-fit px-2 py-0.5 rounded-md inline-block">
                            {vendor.type}
                          </span>

                          <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 text-yellow-400 fill-yellow-400" />
                              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                                {vendor.rating}
                              </span>
                            </div>
                            <div className="flex items-center text-xs font-semibold text-slate-400 dark:text-slate-500">
                              <MapPin className="h-3.5 w-3.5 mr-1" />
                              {vendor.distance}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Right side: Recent Purchases */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                Recent Purchases
              </h2>
              <Card className="border-none shadow-lg dark:bg-slate-900 ring-1 ring-slate-200 dark:ring-slate-800">
                <CardContent className="p-6 space-y-4">
                  {purchases.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl space-y-2 hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-sm text-slate-900 dark:text-white">
                            {p.vendor}
                          </p>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {p.id}
                          </span>
                        </div>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {p.amount}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                        {p.items}
                      </p>

                      <div className="flex justify-between items-center pt-2 text-[10px] text-slate-400 font-semibold border-t border-slate-100/50 dark:border-slate-800/50">
                        <span className="flex items-center">
                          <Clock className="h-3 w-3 mr-1" /> {p.date}
                        </span>
                        <span className="flex items-center text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">
                          <CheckCircle className="h-3 w-3 mr-1" /> {p.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
