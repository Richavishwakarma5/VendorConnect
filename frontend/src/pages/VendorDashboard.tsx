import { useState, useEffect, useCallback } from "react";
import {
  User,
  Package,
  CheckCircle,
  IndianRupee,
  Trash2,
  Plus,
  Clock,
  MapPin,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Leaf,
  X,
  Check,
  Search as SearchIcon,
  LayoutDashboard,
  ArrowRight,
} from "lucide-react";
import { DashboardLayout } from "../components/DashboardLayout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";
import { socket } from "../utils/socket";

interface MenuItem {
  _id: string;
  name: string;
  price: number;
  description?: string;
  category?: string;
  isVegetarian: boolean;
  isAvailable: boolean;
  image?: string;
}

interface OrderItem {
  _id: string;
  orderNumber: string;
  user?: { name: string; email: string };
  customerName?: string;
  customerPhone?: string;
  items: Array<{
    item?: { name: string };
    name?: string;
    quantity: number;
    price: number;
  }>;
  totalAmount: number;
  orderStatus: "Pending" | "Accepted" | "Preparing" | "Ready" | "Completed" | "Cancelled";
  paymentStatus: "Pending" | "Paid" | "Failed";
  createdAt: string;
}

interface VendorData {
  _id: string;
  shopName: string;
  category: string;
  isOpen: boolean;
  status: "Pending" | "Active" | "Suspended";
  licenseStatus: "Pending" | "Approved" | "Rejected";
  mobileNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  description?: string;
  rating?: number;
  reviewsCount?: number;
  images?: string[];
  location?: { lat: number; lng: number; address: string };
}

type TabType = "dashboard" | "inventory" | "orders" | "profile";

export function VendorDashboard() {
  const [vendor, setVendor] = useState<VendorData | null>(null);
  const [inventory, setInventory] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [stats, setStats] = useState({
    totalEarnings: 0,
    activeOrdersCount: 0,
    totalItemsCount: 0,
    rating: 4.8,
  });

  const [activeTab, setActiveTab] = useState<TabType>("dashboard");
  const [isLoading, setIsLoading] = useState(true);
  const [isTogglingStatus, setIsTogglingStatus] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // New item form state
  const [newItemName, setNewItemName] = useState("");
  const [newItemPrice, setNewItemPrice] = useState("");
  const [newItemCategory, setNewItemCategory] = useState("Snacks");
  const [newItemDesc, setNewItemDesc] = useState("");
  const [newItemVeg, setNewItemVeg] = useState(true);
  const [isAddingItem, setIsAddingItem] = useState(false);

  // Inventory filtering state
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState("All");
  const [inventorySearchQuery, setInventorySearchQuery] = useState("");

  // Orders filtering state
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");

  // Edit Profile form state
  const [profileForm, setProfileForm] = useState({
    shopName: "",
    category: "",
    mobileNumber: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
    description: "",
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const base = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("authToken");

  // Sync initial hash with active tab if URL has #inventory, #orders, or #profile
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash === "inventory" || hash === "orders" || hash === "profile") {
      setActiveTab(hash as TabType);
    }
  }, []);

  const fetchVendorDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`${base}/api/dashboard/vendor`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || "Failed to load vendor dashboard");
      }

      const data = await res.json();
      setVendor(data.vendor);

      const rawItemList = data.items || data.inventory || [];
      const formattedItems: MenuItem[] = rawItemList.map(
        (it: {
          _id?: string;
          id?: string;
          name: string;
          price: number | string;
          rawPrice?: number;
          category?: string;
          description?: string;
          isVegetarian?: boolean;
          isAvailable?: boolean;
          inStock?: boolean;
          image?: string;
        }) => {
          const numPrice =
            typeof it.price === "string"
              ? parseFloat(it.price.replace(/[^0-9.]/g, "")) || Number(it.rawPrice || 0)
              : Number(it.price || it.rawPrice || 0);

          return {
            _id: it._id || it.id || `item-${Math.random()}`,
            name: it.name,
            price: numPrice,
            category: it.category || "Snacks",
            description: it.description || "",
            isVegetarian: it.isVegetarian !== undefined ? it.isVegetarian : true,
            isAvailable: it.isAvailable !== undefined ? it.isAvailable : it.inStock !== false,
            image: it.image || "",
          };
        }
      );

      setInventory(formattedItems);
      setOrders(data.orders || []);
      setStats({
        totalEarnings: data.stats?.totalEarnings || 0,
        activeOrdersCount: data.stats?.activeOrdersCount || 0,
        totalItemsCount: data.stats?.totalItemsCount || formattedItems.length,
        rating: data.vendor?.rating || 4.8,
      });

      if (data.vendor) {
        setProfileForm({
          shopName: data.vendor.shopName || "",
          category: data.vendor.category || "",
          mobileNumber: data.vendor.mobileNumber || "",
          address: data.vendor.address || "",
          city: data.vendor.city || "",
          state: data.vendor.state || "",
          pinCode: data.vendor.pinCode || "",
          description: data.vendor.description || "",
        });
      }
    } catch (err) {
      console.error("Error fetching vendor dashboard:", err);
    } finally {
      setIsLoading(false);
    }
  }, [base, token]);

  // Load dashboard once on mount and setup real-time socket listeners
  useEffect(() => {
    fetchVendorDashboard();

    const handleNewOrder = (data: { order: OrderItem }) => {
      setNotification(`🔔 New order #${data.order.orderNumber || "incoming"} received for ₹${data.order.totalAmount}!`);
      setOrders((prev) => [data.order, ...prev]);
      setStats((s) => ({
        ...s,
        activeOrdersCount: s.activeOrdersCount + 1,
      }));
      setTimeout(() => setNotification(null), 8000);
    };

    const handleVendorStatusUpdate = (data: { vendorId: string; isOpen: boolean }) => {
      setVendor((prev) => (prev && prev._id === data.vendorId ? { ...prev, isOpen: data.isOpen } : prev));
    };

    socket.on("newOrderReceived", handleNewOrder);
    socket.on("vendorStatusChanged", handleVendorStatusUpdate);

    return () => {
      socket.off("newOrderReceived", handleNewOrder);
      socket.off("vendorStatusChanged", handleVendorStatusUpdate);
    };
  }, [fetchVendorDashboard]);

  const handleToggleShopStatus = async () => {
    if (!vendor) return;
    try {
      setIsTogglingStatus(true);
      let res = await fetch(`${base}/api/dashboard/vendor/toggle-status`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 404 || res.status === 405) {
        res = await fetch(`${base}/api/dashboard/vendor/toggle-status`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }

      const contentType = res.headers.get("content-type");
      let data;
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text().catch(() => "");
        throw new Error(text || "Failed to toggle status");
      }

      if (!res.ok) throw new Error(data?.message || "Failed to toggle status");

      const newOpenState = data.isOpen !== undefined ? data.isOpen : !vendor.isOpen;
      setVendor((prev) => (prev ? { ...prev, isOpen: newOpenState } : null));
      setNotification(
        newOpenState
          ? "🟢 Stall is now OPEN! Diners can now discover your dishes live."
          : "⚫ Stall is now CLOSED to new orders."
      );
      setTimeout(() => setNotification(null), 5000);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to toggle status");
    } finally {
      setIsTogglingStatus(false);
    }
  };

  const handleAddInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim() || !newItemPrice) return;

    try {
      setIsAddingItem(true);
      const payload = {
        name: newItemName.trim(),
        price: Number(newItemPrice),
        category: newItemCategory,
        description: newItemDesc.trim(),
        isVegetarian: newItemVeg,
        isAvailable: true,
        inStock: true,
      };

      // Try /items first, fallback to /inventory if 404
      let res = await fetch(`${base}/api/dashboard/vendor/items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (res.status === 404) {
        res = await fetch(`${base}/api/dashboard/vendor/inventory`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
      }

      const contentType = res.headers.get("content-type");
      let data;
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text().catch(() => "");
        throw new Error(text || `Request failed with status ${res.status}`);
      }

      if (!res.ok) {
        throw new Error(data?.message || "Failed to add item");
      }

      const rawItem = data.item || data;
      const numPrice =
        typeof rawItem.price === "string"
          ? parseFloat(rawItem.price.replace(/[^0-9.]/g, "")) || Number(newItemPrice)
          : Number(rawItem.rawPrice || rawItem.price || newItemPrice);

      const addedItem: MenuItem = {
        _id: rawItem._id || rawItem.id || `item-${Date.now()}`,
        name: rawItem.name || newItemName.trim(),
        price: numPrice,
        category: rawItem.category || newItemCategory,
        description: rawItem.description || newItemDesc.trim(),
        isVegetarian: rawItem.isVegetarian !== undefined ? rawItem.isVegetarian : newItemVeg,
        isAvailable: rawItem.isAvailable !== undefined ? rawItem.isAvailable : true,
        image: rawItem.image || "",
      };

      setInventory((prev) => [addedItem, ...prev]);
      setStats((s) => ({ ...s, totalItemsCount: s.totalItemsCount + 1 }));

      setNewItemName("");
      setNewItemPrice("");
      setNewItemDesc("");
      setNotification(`✓ Added "${addedItem.name}" to menu!`);
      setTimeout(() => setNotification(null), 4000);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Error adding menu item");
    } finally {
      setIsAddingItem(false);
    }
  };

  const handleDeleteInventory = async (itemId: string) => {
    if (!window.confirm("Remove this item from your menu?")) return;

    try {
      let res = await fetch(`${base}/api/dashboard/vendor/items/${itemId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 404) {
        res = await fetch(`${base}/api/dashboard/vendor/inventory/${itemId}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
      }

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(text || "Failed to delete item");
      }

      setInventory((prev) => prev.filter((item) => item._id !== itemId));
      setStats((s) => ({ ...s, totalItemsCount: Math.max(0, s.totalItemsCount - 1) }));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to delete item");
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    newStatus: "Accepted" | "Preparing" | "Ready" | "Completed" | "Cancelled"
  ) => {
    try {
      let res = await fetch(`${base}/api/dashboard/vendor/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.status === 404 || res.status === 405) {
        res = await fetch(`${base}/api/dashboard/vendor/orders/${orderId}/status`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        });
      }

      const contentType = res.headers.get("content-type");
      let data;
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text().catch(() => "");
        throw new Error(text || "Failed to update order status");
      }

      if (!res.ok) throw new Error(data?.message || "Failed to update order status");

      const updatedStatus = data.order?.orderStatus || data.order?.status || data.status || newStatus;
      setOrders((prev) =>
        prev.map((ord) => (ord._id === orderId ? { ...ord, orderStatus: updatedStatus } : ord))
      );

      if (newStatus === "Completed") {
        const completedAmount = data.order?.totalAmount || data.totalAmount || 0;
        setStats((s) => ({
          ...s,
          totalEarnings: s.totalEarnings + completedAmount,
          activeOrdersCount: Math.max(0, s.activeOrdersCount - 1),
        }));
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to update order");
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSavingProfile(true);
      const res = await fetch(`${base}/api/dashboard/vendor/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(profileForm),
      });

      const contentType = res.headers.get("content-type");
      let data;
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text().catch(() => "");
        throw new Error(text || "Failed to update profile");
      }

      if (!res.ok) throw new Error(data?.message || "Failed to update profile");

      setVendor(data.vendor);
      setNotification("✓ Storefront profile updated successfully!");
      setTimeout(() => setNotification(null), 4000);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to save profile");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const activeOrdersCount = orders.filter((o) => o.orderStatus !== "Completed" && o.orderStatus !== "Cancelled").length;

  const links = [
    {
      label: "Dashboard",
      icon: LayoutDashboard,
      active: activeTab === "dashboard",
      onClick: () => {
        setActiveTab("dashboard");
        window.location.hash = "";
      },
    },
    {
      label: "Menu & Inventory",
      icon: Package,
      badge: inventory.length,
      active: activeTab === "inventory",
      onClick: () => {
        setActiveTab("inventory");
        window.location.hash = "inventory";
      },
    },
    {
      label: "Live Orders",
      icon: ShoppingBag,
      badge: activeOrdersCount > 0 ? activeOrdersCount : undefined,
      active: activeTab === "orders",
      onClick: () => {
        setActiveTab("orders");
        window.location.hash = "orders";
      },
    },
    {
      label: "Stall Profile",
      icon: User,
      active: activeTab === "profile",
      onClick: () => {
        setActiveTab("profile");
        window.location.hash = "profile";
      },
    },
  ];

  // Filtered inventory list
  const filteredInventory = inventory.filter((item) => {
    const matchesCat = inventoryCategoryFilter === "All" || item.category?.toLowerCase() === inventoryCategoryFilter.toLowerCase();
    const matchesSearch = !inventorySearchQuery.trim() || item.name.toLowerCase().includes(inventorySearchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  // Filtered orders list
  const filteredOrders = orders.filter((order) => {
    if (orderStatusFilter === "All") return true;
    if (orderStatusFilter === "Active") return order.orderStatus !== "Completed" && order.orderStatus !== "Cancelled";
    return order.orderStatus.toLowerCase() === orderStatusFilter.toLowerCase();
  });

  return (
    <DashboardLayout title="Vendor Panel" links={links}>
      <div className="space-y-6 animate-in fade-in duration-300 pb-12">
        {/* Header & Live Status */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xs">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-700 to-pink-600 dark:from-indigo-400 dark:via-purple-300 dark:to-pink-400 tracking-tight">
                {vendor?.shopName || "Vendor Dashboard"}
              </h1>
              {vendor?.licenseStatus === "Approved" ? (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-200 dark:border-emerald-800">
                  <CheckCircle className="h-3.5 w-3.5" />
                  Verified Partner
                </span>
              ) : (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-bold border border-amber-200 dark:border-amber-800">
                  <Clock className="h-3.5 w-3.5" />
                  Pending Approval
                </span>
              )}
            </div>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-xs sm:text-sm">
              Manage your food stall menu, live stall operating status, and customer orders in real time.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              onClick={fetchVendorDashboard}
              variant="outline"
              disabled={isLoading}
              className="flex items-center gap-2 border-slate-200 dark:border-slate-800 text-xs h-10 px-4 rounded-xl cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin text-indigo-600" : ""}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Tab Navigation Pill Bar */}
        <div className="flex items-center gap-2 p-1.5 bg-slate-200/60 dark:bg-slate-900/80 rounded-2xl overflow-x-auto border border-slate-200/80 dark:border-slate-800">
          <button
            onClick={() => {
              setActiveTab("dashboard");
              window.location.hash = "";
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "dashboard"
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Dashboard Overview</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("inventory");
              window.location.hash = "inventory";
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "inventory"
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Package className="h-4 w-4" />
            <span>Menu & Inventory</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
              {inventory.length}
            </span>
          </button>
          <button
            onClick={() => {
              setActiveTab("orders");
              window.location.hash = "orders";
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "orders"
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Live Orders</span>
            {activeOrdersCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-white font-bold animate-pulse">
                {activeOrdersCount}
              </span>
            )}
          </button>
          <button
            onClick={() => {
              setActiveTab("profile");
              window.location.hash = "profile";
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "profile"
                ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <User className="h-4 w-4" />
            <span>Stall Profile</span>
          </button>
        </div>

        {/* Live Notification Banner */}
        {notification && (
          <div className="p-4 bg-gradient-to-r from-indigo-500/15 via-purple-500/15 to-pink-500/15 border border-indigo-500/30 rounded-2xl flex items-center justify-between shadow-xs animate-in slide-in-from-top duration-300">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span className="font-semibold text-xs sm:text-sm text-slate-800 dark:text-slate-200">{notification}</span>
            </div>
            <button
              onClick={() => setNotification(null)}
              className="p-1 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-slate-500 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* TAB 1: DASHBOARD OVERVIEW */}
        {activeTab === "dashboard" && (
          <div className="space-y-8 animate-in fade-in duration-200">
            {/* Top Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {/* Total Sales */}
              <Card className="bg-gradient-to-br from-indigo-600 to-purple-700 border-none text-white shadow-lg shadow-indigo-500/15">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-indigo-100 text-xs font-bold uppercase tracking-wider">Total Sales</p>
                    <div className="p-2 bg-white/15 rounded-xl backdrop-blur-sm">
                      <IndianRupee className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="mt-3 text-2xl font-extrabold flex items-center">
                    ₹{stats.totalEarnings.toLocaleString()}
                  </div>
                  <p className="mt-1 text-[11px] text-indigo-200">Revenue from fulfilled orders</p>
                </CardContent>
              </Card>

              {/* Live Shop Status Switch */}
              <Card className="dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                      Live Shop Switch
                    </p>
                    <button
                      onClick={handleToggleShopStatus}
                      disabled={isTogglingStatus}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        vendor?.isOpen ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          vendor?.isOpen ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                  <div className="mt-3">
                    <Badge
                      variant={vendor?.isOpen ? "success" : "outline"}
                      className="text-xs px-2.5 py-1 font-bold shadow-xs"
                    >
                      {vendor?.isOpen ? "🟢 Open & Serving" : "⚫ Closed Currently"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Active Orders */}
              <Card className="dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                      Pending Orders
                    </p>
                    <div className="p-2 bg-amber-500/10 rounded-xl">
                      <ShoppingBag className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    </div>
                  </div>
                  <div className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">
                    {activeOrdersCount}
                  </div>
                  <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                    In preparation / waiting
                  </p>
                </CardContent>
              </Card>

              {/* Menu Items Count */}
              <Card className="dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                      Listed Dishes
                    </p>
                    <div className="p-2 bg-blue-500/10 rounded-xl">
                      <Package className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                  <div className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white">{inventory.length}</div>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Available on public storefront</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Overviews Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Latest Orders Preview */}
              <Card className="dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs rounded-2xl">
                <CardHeader className="border-b border-slate-100 dark:border-slate-800/80 pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-bold dark:text-white flex items-center gap-2">
                        <ShoppingBag className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                        <span>Recent Orders Stream</span>
                      </CardTitle>
                      <CardDescription className="text-xs mt-0.5">Latest live customer orders.</CardDescription>
                    </div>
                    <Button
                      onClick={() => {
                        setActiveTab("orders");
                        window.location.hash = "orders";
                      }}
                      variant="ghost"
                      size="sm"
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                    >
                      View All ({orders.length}) <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-3">
                  {orders.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs">No orders placed yet.</div>
                  ) : (
                    orders.slice(0, 3).map((order) => (
                      <div
                        key={order._id}
                        className="p-3.5 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                              #{order.orderNumber || order._id.slice(-6)}
                            </span>
                            <span className="text-xs font-semibold text-slate-800 dark:text-white">
                              {order.customerName || order.user?.name || "Customer"}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {order.items.map((it) => `${it.quantity}x ${it.item?.name || it.name || "Dish"}`).join(", ")}
                          </p>
                        </div>
                        <div className="text-right flex flex-col items-end gap-1">
                          <span className="font-extrabold text-xs text-slate-900 dark:text-white">₹{order.totalAmount}</span>
                          <Badge
                            variant={
                              order.orderStatus === "Completed"
                                ? "success"
                                : order.orderStatus === "Pending"
                                ? "warning"
                                : "outline"
                            }
                            className="text-[9px] px-1.5 py-0 font-bold"
                          >
                            {order.orderStatus}
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Menu Preview Card */}
              <Card className="dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs rounded-2xl">
                <CardHeader className="border-b border-slate-100 dark:border-slate-800/80 pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-bold dark:text-white flex items-center gap-2">
                        <Package className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                        <span>Menu Preview</span>
                      </CardTitle>
                      <CardDescription className="text-xs mt-0.5">Quick look at your specialty items.</CardDescription>
                    </div>
                    <Button
                      onClick={() => {
                        setActiveTab("inventory");
                        window.location.hash = "inventory";
                      }}
                      variant="ghost"
                      size="sm"
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
                    >
                      Manage Menu ({inventory.length}) <ArrowRight className="h-3 w-3 ml-1" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-4 space-y-3">
                  {inventory.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs">
                      No menu items listed. Click "Manage Menu" to add dishes.
                    </div>
                  ) : (
                    inventory.slice(0, 4).map((item) => (
                      <div
                        key={item._id}
                        className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200/60 dark:border-slate-800/80 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-800 dark:text-white">{item.name}</span>
                          {item.isVegetarian && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                              Veg
                            </span>
                          )}
                          <span className="text-[10px] text-slate-400">({item.category})</span>
                        </div>
                        <span className="text-xs font-extrabold text-slate-900 dark:text-white">₹{item.price}</span>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* TAB 2: MENU & INVENTORY */}
        {activeTab === "inventory" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-200">
            {/* Add Dish Form (Col 1) */}
            <div className="lg:col-span-1">
              <Card className="dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs rounded-2xl sticky top-20">
                <CardHeader className="border-b border-slate-100 dark:border-slate-800/80 pb-4">
                  <CardTitle className="text-base font-bold dark:text-white flex items-center gap-2">
                    <Plus className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                    <span>Add New Dish</span>
                  </CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Add new items to show on your public storefront.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-4">
                  <form onSubmit={handleAddInventory} className="space-y-3.5">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Dish Name</label>
                      <input
                        type="text"
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        placeholder="e.g. Special Kadak Chai"
                        required
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Price (₹)</label>
                      <input
                        type="number"
                        value={newItemPrice}
                        onChange={(e) => setNewItemPrice(e.target.value)}
                        placeholder="Price in INR"
                        required
                        min="1"
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Category</label>
                      <select
                        value={newItemCategory}
                        onChange={(e) => setNewItemCategory(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-200"
                      >
                        <option value="Snacks">Snacks & Street Food</option>
                        <option value="Vegetables">Fresh Greens / Fruits</option>
                        <option value="Tea & Coffee">Tea & Beverages</option>
                        <option value="Food">Meals & Fast Food</option>
                        <option value="Bakery">Bakery & Sweets</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Dietary Type</label>
                      <button
                        type="button"
                        onClick={() => setNewItemVeg(!newItemVeg)}
                        className={`w-full flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          newItemVeg
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800"
                            : "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800"
                        }`}
                      >
                        <Leaf className="h-3.5 w-3.5" />
                        <span>{newItemVeg ? "100% Vegetarian" : "Non-Veg / Contains Egg"}</span>
                      </button>
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-1">Description (Optional)</label>
                      <input
                        type="text"
                        value={newItemDesc}
                        onChange={(e) => setNewItemDesc(e.target.value)}
                        placeholder="Brief description / ingredients"
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={isAddingItem}
                      className="w-full h-10 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5 mr-1.5" />
                      {isAddingItem ? "Adding..." : "Add to Live Menu"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Inventory List & Filters (Col 2 & 3) */}
            <div className="lg:col-span-2 space-y-4">
              {/* Filter controls */}
              <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                <div className="relative w-full sm:w-64">
                  <SearchIcon className="h-3.5 w-3.5 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    value={inventorySearchQuery}
                    onChange={(e) => setInventorySearchQuery(e.target.value)}
                    placeholder="Search dishes..."
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-9 pr-3.5 py-2 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
                  {["All", "Snacks", "Tea & Coffee", "Food", "Vegetables", "Bakery"].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setInventoryCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all whitespace-nowrap cursor-pointer ${
                        inventoryCategoryFilter === cat
                          ? "bg-indigo-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Items Grid */}
              <div className="space-y-3">
                {filteredInventory.length === 0 ? (
                  <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                    <Package className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-semibold">No menu dishes found matching filters.</p>
                  </div>
                ) : (
                  filteredInventory.map((item) => (
                    <div
                      key={item._id}
                      className="p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl flex items-center justify-between hover:shadow-xs transition-shadow"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-800 dark:text-white">{item.name}</span>
                          {item.isVegetarian ? (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                              Veg
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                              Non-Veg
                            </span>
                          )}
                          <span className="text-xs text-slate-400 font-medium">{item.category}</span>
                        </div>
                        {item.description && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{item.description}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="font-extrabold text-sm text-slate-900 dark:text-white">₹{item.price}</span>
                        <button
                          onClick={() => handleDeleteInventory(item._id)}
                          className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-xl transition-colors cursor-pointer"
                          title="Delete dish"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LIVE ORDERS */}
        {activeTab === "orders" && (
          <div className="space-y-4 animate-in fade-in duration-200">
            {/* Order filter buttons */}
            <div className="flex items-center gap-2 p-1.5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 w-fit">
              {["All", "Active", "Pending", "Accepted", "Preparing", "Ready", "Completed", "Cancelled"].map((st) => (
                <button
                  key={st}
                  onClick={() => setOrderStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    orderStatusFilter === st
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {/* Orders Feed */}
            <div className="space-y-4">
              {filteredOrders.length === 0 ? (
                <div className="p-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
                  <ShoppingBag className="h-10 w-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                  <p className="text-sm text-slate-600 dark:text-slate-400 font-semibold">No orders under "{orderStatusFilter}" filter.</p>
                  <p className="text-xs text-slate-400 mt-1">Make sure your shop status is set to "Open" to receive incoming diner orders.</p>
                </div>
              ) : (
                filteredOrders.map((order) => (
                  <div
                    key={order._id}
                    className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl space-y-4 shadow-xs"
                  >
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <div>
                        <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-300 px-2.5 py-1 rounded-md">
                          #{order.orderNumber || order._id.slice(-6)}
                        </span>
                        <p className="font-semibold text-slate-500 dark:text-slate-400 text-xs mt-1.5">
                          Customer: <span className="font-bold text-slate-900 dark:text-white">{order.customerName || order.user?.name || "Diner"}</span>
                        </p>
                      </div>
                      <Badge
                        variant={
                          order.orderStatus === "Completed"
                            ? "success"
                            : order.orderStatus === "Pending"
                            ? "warning"
                            : order.orderStatus === "Cancelled"
                            ? "error"
                            : "outline"
                        }
                        className="font-bold text-xs px-2.5 py-1"
                      >
                        {order.orderStatus}
                      </Badge>
                    </div>

                    {/* Items List */}
                    <div className="bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 space-y-1.5">
                      {order.items.map((it, idx) => (
                        <div key={idx} className="flex justify-between text-xs font-medium">
                          <span>{it.quantity}x {it.item?.name || it.name || "Dish"}</span>
                          <span className="font-bold">₹{it.price * it.quantity}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800 flex-wrap gap-2">
                      <span className="text-sm font-extrabold dark:text-white">Total Amount: ₹{order.totalAmount}</span>

                      {/* Workflow Buttons */}
                      <div className="flex gap-2">
                        {order.orderStatus === "Pending" && (
                          <>
                            <Button
                              onClick={() => handleUpdateOrderStatus(order._id, "Accepted")}
                              size="sm"
                              className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                            >
                              <Check className="h-3.5 w-3.5 mr-1" /> Accept
                            </Button>
                            <Button
                              onClick={() => handleUpdateOrderStatus(order._id, "Cancelled")}
                              variant="outline"
                              size="sm"
                              className="h-8 text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 font-bold cursor-pointer"
                            >
                              Decline
                            </Button>
                          </>
                        )}
                        {order.orderStatus === "Accepted" && (
                          <Button
                            onClick={() => handleUpdateOrderStatus(order._id, "Preparing")}
                            size="sm"
                            className="h-8 text-xs bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer"
                          >
                            Start Preparing
                          </Button>
                        )}
                        {order.orderStatus === "Preparing" && (
                          <Button
                            onClick={() => handleUpdateOrderStatus(order._id, "Ready")}
                            size="sm"
                            className="h-8 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
                          >
                            Mark Ready
                          </Button>
                        )}
                        {order.orderStatus === "Ready" && (
                          <Button
                            onClick={() => handleUpdateOrderStatus(order._id, "Completed")}
                            size="sm"
                            className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                          >
                            Complete Order
                          </Button>
                        )}
                        {order.orderStatus === "Completed" && (
                          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5">
                            <CheckCircle className="h-4 w-4" /> Fulfilled
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 4: STALL PROFILE */}
        {activeTab === "profile" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-200">
            <Card className="lg:col-span-2 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs rounded-2xl">
              <form onSubmit={handleSaveProfile}>
                <CardHeader className="border-b border-slate-100 dark:border-slate-800/80 pb-4">
                  <CardTitle className="text-base font-bold dark:text-white">Storefront Profile Information</CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Update your contact details, street address, and stall specialties.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-5 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Stall / Shop Name"
                      value={profileForm.shopName}
                      onChange={(e) => setProfileForm({ ...profileForm, shopName: e.target.value })}
                      required
                    />
                    <Input
                      label="Business Category"
                      value={profileForm.category}
                      onChange={(e) => setProfileForm({ ...profileForm, category: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="Contact Mobile"
                      value={profileForm.mobileNumber}
                      onChange={(e) => setProfileForm({ ...profileForm, mobileNumber: e.target.value })}
                      required
                    />
                    <Input
                      label="Street Address / Landmark"
                      value={profileForm.address}
                      onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Input
                      label="City"
                      value={profileForm.city}
                      onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                      required
                    />
                    <Input
                      label="State"
                      value={profileForm.state}
                      onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                      required
                    />
                    <Input
                      label="PIN Code"
                      value={profileForm.pinCode}
                      onChange={(e) => setProfileForm({ ...profileForm, pinCode: e.target.value })}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Stall Specialties & Description
                    </label>
                    <textarea
                      className="flex w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[90px] resize-none shadow-xs"
                      value={profileForm.description}
                      onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                    />
                  </div>
                </CardContent>
                <CardFooter className="pt-2">
                  <Button
                    type="submit"
                    disabled={isSavingProfile}
                    className="px-6 h-10 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/20 cursor-pointer"
                  >
                    {isSavingProfile ? "Saving..." : "Save Profile Updates"}
                  </Button>
                </CardFooter>
              </form>
            </Card>

            {/* Quick Live info & coordinates */}
            <Card className="dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs rounded-2xl h-fit">
              <CardHeader className="border-b border-slate-100 dark:border-slate-800/80 pb-4">
                <CardTitle className="text-base font-bold dark:text-white">Storefront Status & Geo</CardTitle>
                <CardDescription className="text-xs mt-0.5">Verification details & GPS info.</CardDescription>
              </CardHeader>
              <CardContent className="pt-5 space-y-4 text-xs">
                <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-2.5 border border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">License Status:</span>
                    <Badge
                      variant={vendor?.licenseStatus === "Approved" ? "success" : "warning"}
                      className="font-bold text-[10px]"
                    >
                      {vendor?.licenseStatus || "Pending"}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Operating Status:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {vendor?.isOpen ? "🟢 Open" : "⚫ Closed"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Customer Rating:</span>
                    <span className="font-bold text-amber-600">⭐ {stats.rating.toFixed(1)} / 5.0</span>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 font-semibold flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-indigo-500" />
                      Map Geocode Sync
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 font-bold">
                      PIN: {vendor?.pinCode || profileForm.pinCode || "110001"}
                    </span>
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 font-medium bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 font-mono text-[11px]">
                    Lat: {vendor?.location?.lat || "28.6250"}, Lng: {vendor?.location?.lng || "77.2150"}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    💡 Changing your PIN Code automatically updates your stall's pin on the consumer map.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
