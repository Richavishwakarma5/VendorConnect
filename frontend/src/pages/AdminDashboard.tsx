import { useState, useEffect, useCallback } from "react";
import {
  Users,
  FileCheck,
  Search,
  ShieldCheck,
  Store,
  MapPin,
  Phone,
  Mail,
  Check,
  X,
  Trash2,
  ExternalLink,
  RefreshCw,
  Clock,
  Sparkles,
} from "lucide-react";
import { DashboardLayout } from "../components/DashboardLayout";
import { Card, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { socket } from "../utils/socket";

interface VendorItem {
  _id: string;
  shopName: string;
  category: string;
  status: "Pending" | "Active" | "Suspended";
  licenseStatus: "Pending" | "Approved" | "Rejected";
  isOpen: boolean;
  mobileNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  description?: string;
  images?: string[];
  location?: { lat: number; lng: number; address: string };
  user?: { _id: string; name: string; email: string };
  createdAt?: string;
}

interface UserItem {
  _id: string;
  name: string;
  email: string;
  role: string;
  createdAt?: string;
}

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"pending" | "vendors" | "users">("pending");
  const [vendors, setVendors] = useState<VendorItem[]>([]);
  const [pendingVendors, setPendingVendors] = useState<VendorItem[]>([]);
  const [users, setUsers] = useState<UserItem[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [activeVendorsCount, setActiveVendorsCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [selectedVendor, setSelectedVendor] = useState<VendorItem | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const base = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const token = localStorage.getItem("authToken");

  const fetchAdminData = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`${base}/api/dashboard/admin`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to load admin data");

      const data = await res.json();
      setVendors(data.vendors || []);
      setPendingVendors(data.pendingVendors || []);
      setUsers(data.users || []);
      setTotalUsers(data.totalUsers || 0);
      setActiveVendorsCount(data.activeVendorsCount || 0);
    } catch (err) {
      console.error("Admin dashboard fetch error:", err);
    } finally {
      setIsLoading(false);
    }
  }, [base, token]);

  useEffect(() => {
    fetchAdminData();

    // Sync active tab with URL hash if present
    const handleHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (hash === "vendors" || hash === "users" || hash === "pending") {
        setActiveTab(hash as "pending" | "vendors" | "users");
      }
    };
    handleHash();
    window.addEventListener("hashchange", handleHash);

    // Socket.io Real-time event listeners
    const handleNewRegistration = (data: { vendor: VendorItem }) => {
      setNotification(`🎉 New vendor application received: "${data.vendor.shopName}"!`);
      setPendingVendors((prev) => [data.vendor, ...prev]);
      setVendors((prev) => [data.vendor, ...prev]);
      setTimeout(() => setNotification(null), 7000);
    };

    const handleVendorStatusChanged = () => {
      fetchAdminData();
    };

    const handleVendorDeleted = (data: { vendorId: string }) => {
      setVendors((prev) => prev.filter((v) => v._id !== data.vendorId));
      setPendingVendors((prev) => prev.filter((v) => v._id !== data.vendorId));
    };

    socket.on("newVendorRegistration", handleNewRegistration);
    socket.on("vendorStatusChanged", handleVendorStatusChanged);
    socket.on("vendorDeleted", handleVendorDeleted);

    return () => {
      socket.off("newVendorRegistration", handleNewRegistration);
      socket.off("vendorStatusChanged", handleVendorStatusChanged);
      socket.off("vendorDeleted", handleVendorDeleted);
    };
  }, [fetchAdminData]);

  const handleVerifyVendor = async (vendorId: string, action: "approve" | "reject") => {
    try {
      setActionLoadingId(vendorId);
      const res = await fetch(`${base}/api/dashboard/admin/verify-vendor`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ vendorId, action }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to update vendor status");
      }

      setPendingVendors((prev) => prev.filter((v) => v._id !== vendorId));
      setVendors((prev) =>
        prev.map((v) =>
          v._id === vendorId
            ? {
                ...v,
                status: action === "approve" ? "Active" : "Suspended",
                licenseStatus: action === "approve" ? "Approved" : "Rejected",
                isOpen: action === "approve",
              }
            : v
        )
      );

      if (action === "approve") {
        setActiveVendorsCount((c) => c + 1);
        setNotification(`✓ Approved and activated vendor profile!`);
      } else {
        setNotification(`Application rejected.`);
      }
      setTimeout(() => setNotification(null), 5000);
    } catch (err: unknown) {
      console.error("Verification error:", err);
      alert(err instanceof Error ? err.message : "Action failed");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteVendor = async (vendorId: string) => {
    if (!window.confirm("Are you sure you want to permanently remove this vendor and their items?")) {
      return;
    }

    try {
      const res = await fetch(`${base}/api/dashboard/admin/vendor/${vendorId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Failed to delete vendor");

      setVendors((prev) => prev.filter((v) => v._id !== vendorId));
      setPendingVendors((prev) => prev.filter((v) => v._id !== vendorId));
      if (selectedVendor?._id === vendorId) setSelectedVendor(null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Deletion failed");
    }
  };

  const links = [
    {
      label: "Pending Approvals",
      icon: FileCheck,
      badge: pendingVendors.length > 0 ? pendingVendors.length : undefined,
      active: activeTab === "pending",
      onClick: () => {
        setActiveTab("pending");
        window.location.hash = "pending";
      },
    },
    {
      label: "All Vendors",
      icon: Store,
      badge: vendors.length > 0 ? vendors.length : undefined,
      active: activeTab === "vendors",
      onClick: () => {
        setActiveTab("vendors");
        window.location.hash = "vendors";
      },
    },
    {
      label: "Users & Diners",
      icon: Users,
      badge: users.length > 0 ? users.length : undefined,
      active: activeTab === "users",
      onClick: () => {
        setActiveTab("users");
        window.location.hash = "users";
      },
    },
  ];

  const filteredVendors = vendors.filter(
    (v) =>
      v.shopName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.user?.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <DashboardLayout title="Admin Portal" links={links}>
      <div className="space-y-8 animate-in fade-in duration-500 pb-12">
        {/* Header with live refresh */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-700 dark:from-white dark:via-indigo-200 dark:to-slate-300 tracking-tight">
                Admin Control Hub
              </h1>
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold border border-emerald-200 dark:border-emerald-800">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Socket Live
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">
              Review incoming vendor registrations, verify street stalls, and manage platform listings.
            </p>
          </div>
          <Button
            onClick={fetchAdminData}
            variant="outline"
            disabled={isLoading}
            className="flex items-center gap-2 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Refresh Data
          </Button>
        </div>

        {/* Live Notification Banner */}
        {notification && (
          <div className="p-4 bg-gradient-to-r from-indigo-500/15 via-purple-500/15 to-pink-500/15 border border-indigo-500/30 rounded-2xl flex items-center justify-between shadow-sm animate-in slide-in-from-top duration-300">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">{notification}</span>
            </div>
            <button
              onClick={() => setNotification(null)}
              className="p-1 hover:bg-black/5 dark:hover:bg-white/10 rounded-lg text-slate-500"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Platform Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <Card 
            onClick={() => {
              setActiveTab("vendors");
              window.location.hash = "vendors";
            }}
            className={`cursor-pointer bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 border-none text-white shadow-xl shadow-indigo-500/15 hover:-translate-y-1 transition-all ${
              activeTab === "vendors" ? "ring-4 ring-indigo-400/50 scale-[1.02]" : ""
            }`}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <p className="text-indigo-200 text-xs font-bold uppercase tracking-wider">Active Verified Vendors</p>
                <div className="p-2.5 bg-white/15 rounded-xl backdrop-blur-sm">
                  <Store className="h-5 w-5 text-white" />
                </div>
              </div>
              <div className="mt-4 text-3xl font-extrabold">{activeVendorsCount}</div>
              <p className="mt-1 text-xs text-indigo-200">Serving customers live on the platform</p>
            </CardContent>
          </Card>

          <Card 
            onClick={() => {
              setActiveTab("pending");
              window.location.hash = "pending";
            }}
            className={`cursor-pointer dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:-translate-y-1 transition-all ${
              activeTab === "pending" ? "ring-2 ring-amber-500 dark:ring-amber-400 bg-amber-50/20" : ""
            }`}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                  Pending Verification
                </p>
                <div className="p-2.5 bg-amber-500/10 rounded-xl">
                  <Clock className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
              </div>
              <div className="mt-4 text-3xl font-extrabold text-amber-600 dark:text-amber-400">
                {pendingVendors.length}
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Awaiting your approval</p>
            </CardContent>
          </Card>

          <Card 
            onClick={() => {
              setActiveTab("users");
              window.location.hash = "users";
            }}
            className={`cursor-pointer dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:-translate-y-1 transition-all ${
              activeTab === "users" ? "ring-2 ring-indigo-500 dark:ring-indigo-400 bg-indigo-50/20" : ""
            }`}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <p className="text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                  Total Accounts
                </p>
                <div className="p-2.5 bg-blue-500/10 rounded-xl">
                  <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <div className="mt-4 text-3xl font-extrabold text-slate-900 dark:text-white">{totalUsers}</div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Registered users & food lovers</p>
            </CardContent>
          </Card>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-2">
          <button
            onClick={() => {
              setActiveTab("pending");
              window.location.hash = "pending";
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "pending"
                ? "bg-amber-500 text-white shadow-md shadow-amber-500/20"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>Pending Approvals</span>
            {pendingVendors.length > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs bg-white text-amber-600 font-extrabold">
                {pendingVendors.length}
              </span>
            )}
          </button>
          <button
            onClick={() => {
              setActiveTab("vendors");
              window.location.hash = "vendors";
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "vendors"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Store className="h-4 w-4" />
            <span>All Vendors ({vendors.length})</span>
          </button>
          <button
            onClick={() => {
              setActiveTab("users");
              window.location.hash = "users";
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === "users"
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-500/20"
                : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            <Users className="h-4 w-4" />
            <span>Users Directory ({users.length})</span>
          </button>
        </div>

        {/* TAB 1: PENDING APPROVALS QUEUE */}
        {activeTab === "pending" && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <span>Pending Vendor Verification Requests</span>
                  <Badge variant="warning" className="font-bold">
                    {pendingVendors.length} Action Required
                  </Badge>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Verify business details, location coordinates, and grant platform login permission.
                </p>
              </div>
            </div>

            {pendingVendors.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
                <ShieldCheck className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">All Applications Processed</h3>
                <p className="text-slate-500 dark:text-slate-400 text-xs mt-1 max-w-sm mx-auto">
                  There are no pending vendor verification requests at this moment. New registrations will appear here in real-time.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {pendingVendors.map((vendor) => (
                  <Card
                    key={vendor._id}
                    className="dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-md hover:shadow-lg transition-all rounded-2xl overflow-hidden"
                  >
                    <div className="p-5 space-y-4">
                      {/* Stall Header */}
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
                              {vendor.shopName}
                            </span>
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                              {vendor.category}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Owner: <span className="font-semibold text-slate-700 dark:text-slate-300">{vendor.user?.name || "Vendor"}</span>
                          </p>
                        </div>
                        <Badge variant="warning" className="text-[10px] animate-pulse font-bold">
                          Pending Approval
                        </Badge>
                      </div>

                      {/* Contact & Location Details */}
                      <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-2 text-xs border border-slate-100 dark:border-slate-800/80">
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                          <Phone className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                          <span>{vendor.mobileNumber || "N/A"}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
                          <Mail className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                          <span>{vendor.user?.email || "N/A"}</span>
                        </div>
                        <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                          <MapPin className="h-3.5 w-3.5 text-indigo-500 shrink-0 mt-0.5" />
                          <span>
                            {vendor.location?.address || `${vendor.address}, ${vendor.city}, ${vendor.state} - ${vendor.pinCode}`}
                          </span>
                        </div>
                      </div>

                      {vendor.description && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 italic line-clamp-2">
                          "{vendor.description}"
                        </p>
                      )}

                      {/* Action Buttons */}
                      <div className="flex gap-2.5 pt-2">
                        <Button
                          onClick={() => handleVerifyVendor(vendor._id, "approve")}
                          disabled={actionLoadingId === vendor._id}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-10 shadow-md shadow-emerald-600/20"
                        >
                          <Check className="h-4 w-4 mr-1.5" />
                          Approve & Grant Login
                        </Button>
                        <Button
                          onClick={() => handleVerifyVendor(vendor._id, "reject")}
                          disabled={actionLoadingId === vendor._id}
                          variant="outline"
                          className="flex-1 text-rose-600 border-rose-200 dark:border-rose-900/50 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-bold text-xs h-10"
                        >
                          <X className="h-4 w-4 mr-1.5" />
                          Reject
                        </Button>
                        <Button
                          onClick={() => setSelectedVendor(vendor)}
                          variant="ghost"
                          className="px-2.5 h-10 text-slate-500 hover:text-indigo-600"
                          title="View Details"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: ALL REGISTERED VENDORS DIRECTORY */}
        {activeTab === "vendors" && (
          <div className="space-y-5 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm">
              <div className="relative w-full sm:w-96">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by stall name, category, city, or email..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
                />
              </div>
              <div className="text-xs text-slate-500 font-medium">
                Showing {filteredVendors.length} of {vendors.length} vendors
              </div>
            </div>

            <Card className="dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm rounded-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs whitespace-nowrap">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-5 py-4 font-bold">Stall / Vendor</th>
                      <th className="px-5 py-4 font-bold">Category</th>
                      <th className="px-5 py-4 font-bold">Location</th>
                      <th className="px-5 py-4 font-bold">Account Status</th>
                      <th className="px-5 py-4 font-bold">License Status</th>
                      <th className="px-5 py-4 text-right font-bold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                    {filteredVendors.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-8 text-center text-slate-500">
                          No vendors match your search query.
                        </td>
                      </tr>
                    ) : (
                      filteredVendors.map((v) => (
                        <tr key={v._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="px-5 py-4 font-semibold text-slate-900 dark:text-slate-100">
                            <div>
                              <div>{v.shopName}</div>
                              <div className="text-[10px] text-slate-400 font-normal">{v.user?.email || "No email"}</div>
                            </div>
                          </td>
                          <td className="px-5 py-4">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                              {v.category}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-slate-500 dark:text-slate-400">
                            {v.city ? `${v.city}, ${v.state || ""}` : "Unspecified"}
                          </td>
                          <td className="px-5 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 font-bold ${
                                v.status === "Active"
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : v.status === "Pending"
                                  ? "text-amber-600 dark:text-amber-400"
                                  : "text-rose-600 dark:text-rose-400"
                              }`}
                            >
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  v.status === "Active"
                                    ? "bg-emerald-500"
                                    : v.status === "Pending"
                                    ? "bg-amber-500 animate-pulse"
                                    : "bg-rose-500"
                                }`}
                              ></span>
                              <span>{v.status}</span>
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <Badge
                              variant={
                                v.licenseStatus === "Approved"
                                  ? "success"
                                  : v.licenseStatus === "Pending"
                                  ? "warning"
                                  : "error"
                              }
                              className="font-bold text-[10px]"
                            >
                              {v.licenseStatus || "Pending"}
                            </Badge>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {v.status === "Pending" && (
                                <button
                                  onClick={() => handleVerifyVendor(v._id, "approve")}
                                  className="p-1.5 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 rounded-lg hover:bg-emerald-100"
                                  title="Approve"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                              )}
                              <button
                                onClick={() => setSelectedVendor(v)}
                                className="p-1.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-200"
                                title="View Details"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteVendor(v._id)}
                                className="p-1.5 bg-rose-50 dark:bg-rose-500/10 text-rose-600 rounded-lg hover:bg-rose-100"
                                title="Delete Vendor"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* TAB 3: PLATFORM USERS DIRECTORY */}
        {activeTab === "users" && (
          <div className="space-y-5 animate-in fade-in duration-300">
            <Card className="dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm rounded-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs whitespace-nowrap">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-5 py-4 font-bold">User Name</th>
                      <th className="px-5 py-4 font-bold">Email</th>
                      <th className="px-5 py-4 font-bold">Role</th>
                      <th className="px-5 py-4 font-bold">User ID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="px-5 py-4 font-semibold text-slate-900 dark:text-slate-100">{u.name}</td>
                        <td className="px-5 py-4 text-slate-600 dark:text-slate-400">{u.email}</td>
                        <td className="px-5 py-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                              u.role === "admin"
                                ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                                : u.role === "vendor"
                                ? "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300"
                                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-slate-400 font-mono text-[11px]">{u._id}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* Vendor Inspection Modal */}
        {selectedVendor && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">{selectedVendor.shopName}</h3>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold">{selectedVendor.category}</p>
                </div>
                <button
                  onClick={() => setSelectedVendor(null)}
                  className="p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-2 border border-slate-100 dark:border-slate-800">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Owner Name:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {selectedVendor.user?.name || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Contact Number:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {selectedVendor.mobileNumber || "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Account Status:</span>
                    <span className="font-bold text-indigo-600">{selectedVendor.status}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">License Status:</span>
                    <span className="font-bold text-amber-600">{selectedVendor.licenseStatus}</span>
                  </div>
                </div>

                <div>
                  <label className="text-slate-500 font-semibold block mb-1">Stall Location:</label>
                  <p className="text-slate-700 dark:text-slate-300 font-medium">
                    {selectedVendor.location?.address || `${selectedVendor.address}, ${selectedVendor.city}`}
                  </p>
                </div>

                {selectedVendor.description && (
                  <div>
                    <label className="text-slate-500 font-semibold block mb-1">Description:</label>
                    <p className="text-slate-700 dark:text-slate-300">{selectedVendor.description}</p>
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                {selectedVendor.status === "Pending" ? (
                  <>
                    <Button
                      onClick={() => {
                        handleVerifyVendor(selectedVendor._id, "approve");
                        setSelectedVendor(null);
                      }}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                    >
                      Approve & Grant Login
                    </Button>
                    <Button
                      onClick={() => {
                        handleVerifyVendor(selectedVendor._id, "reject");
                        setSelectedVendor(null);
                      }}
                      variant="outline"
                      className="flex-1 text-rose-600 border-rose-200 font-bold text-xs"
                    >
                      Reject
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={() => setSelectedVendor(null)}
                    className="w-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold text-xs"
                  >
                    Close Inspection
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
