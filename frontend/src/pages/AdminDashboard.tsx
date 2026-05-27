import { useState } from "react";
import {
  Users,
  FileCheck,
  FileSpreadsheet,
  Search,
  Filter,
  ShieldCheck,
  MoreVertical,
  TrendingUp,
  Store,
} from "lucide-react";
import { DashboardLayout } from "../components/DashboardLayout";
import { Card, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";

export function AdminDashboard() {
  // Interactive Vendors list state
  const [vendors, setVendors] = useState([
    {
      id: "1",
      name: "Raju's Chaat Corner",
      category: "Snacks",
      status: "Active",
      license: "Approved",
    },
    {
      id: "2",
      name: "Fresh Greens Daily",
      category: "Vegetables",
      status: "Active",
      license: "Approved",
    },
    {
      id: "3",
      name: "Bombay Cutting Chai",
      category: "Tea & Coffee",
      status: "Inactive",
      license: "Pending",
    },
    {
      id: "4",
      name: "Momos Stop",
      category: "Food",
      status: "Active",
      license: "Rejected",
    },
  ]);

  // Interactive Requests list state
  const [requests, setRequests] = useState([
    {
      id: "REQ-102",
      vendor: "Bombay Cutting Chai",
      submitted: "2 hrs ago",
      type: "FSSAI License",
    },
    {
      id: "REQ-103",
      vendor: "Momos Stop",
      submitted: "1 day ago",
      type: "Municipal Permit",
    },
  ]);

  const [searchQuery, setSearchQuery] = useState("");

  const links = [
    { label: "Vendors", icon: Users, href: "/admin-dashboard" },
    {
      label: "License Requests",
      icon: FileCheck,
      href: "/admin-dashboard#requests",
    },
    {
      label: "Schemes",
      icon: FileSpreadsheet,
      href: "/admin-dashboard#schemes",
    },
  ];

  const handleApprove = (reqId: string, vendorName: string) => {
    // 1. Remove request
    setRequests(requests.filter((req) => req.id !== reqId));
    // 2. Update/Add vendor state to Approved
    setVendors(
      vendors.map((v) =>
        v.name === vendorName
          ? { ...v, status: "Active", license: "Approved" }
          : v,
      ),
    );
  };

  const handleReject = (reqId: string, vendorName: string) => {
    // 1. Remove request
    setRequests(requests.filter((req) => req.id !== reqId));
    // 2. Update/Add vendor state to Rejected
    setVendors(
      vendors.map((v) =>
        v.name === vendorName ? { ...v, license: "Rejected" } : v,
      ),
    );
  };

  const filteredVendors = vendors.filter(
    (v) =>
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.category.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <DashboardLayout title="Admin Control" links={links}>
      <div className="space-y-8 animate-in fade-in duration-500 pb-12">
        <div>
          <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 tracking-tight">
            System Overview
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-lg">
            Monitor platform activity, vendor growth, and handle approvals.
          </p>
        </div>

        {/* Dynamic Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-indigo-500 to-purple-600 border-none text-white shadow-xl shadow-indigo-200 dark:shadow-none hover:-translate-y-0.5 transition-transform">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <p className="text-indigo-100 font-medium">
                  Total Active Vendors
                </p>
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <Store className="h-5 w-5 text-white" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline text-4xl font-bold">
                {vendors.filter((v) => v.status === "Active").length}
              </div>
              <p className="mt-1 text-sm text-indigo-100">
                Live platform count
              </p>
            </CardContent>
          </Card>

          <Card className="dark:bg-slate-900 border-none shadow-lg ring-1 ring-slate-200 dark:ring-slate-800 hover:-translate-y-0.5 transition-transform">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <p className="text-slate-500 dark:text-slate-400 font-medium">
                  Total App Users
                </p>
                <div className="p-2 bg-blue-50 dark:bg-blue-500/10 rounded-lg">
                  <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline text-4xl font-bold text-slate-900 dark:text-white">
                45.2k
              </div>
              <p className="mt-1 text-sm text-emerald-600 font-medium flex items-center">
                <TrendingUp className="h-4 w-4 mr-1" /> +24% from last month
              </p>
            </CardContent>
          </Card>

          <Card className="dark:bg-slate-900 border-none shadow-lg ring-1 ring-slate-200 dark:ring-slate-800 hover:-translate-y-0.5 transition-transform">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <p className="text-slate-500 dark:text-slate-400 font-medium">
                  Pending Approvals
                </p>
                <div className="p-2 bg-amber-50 dark:bg-amber-500/10 rounded-lg">
                  <FileCheck className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline text-4xl font-bold text-slate-900 dark:text-white">
                {requests.length}
              </div>
              <p className="mt-1 text-sm text-amber-600 font-medium">
                Requires immediate action
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 space-y-6">
            {/* Vendor Management Panel with Interactive Search */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-2xl ring-1 ring-slate-200 dark:ring-slate-800 shadow-md">
              <div className="relative w-full sm:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search vendors by name or category..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border-none rounded-xl pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-slate-100 font-medium"
                />
              </div>
              <Button
                variant="outline"
                className="w-full sm:w-auto shrink-0 bg-transparent border-slate-300 dark:border-slate-700"
              >
                <Filter className="mr-2 h-4 w-4" /> Filter
              </Button>
            </div>

            <Card className="dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-800 overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-6 py-5 font-semibold">Vendor</th>
                      <th className="px-6 py-5 font-semibold">Category</th>
                      <th className="px-6 py-5 font-semibold">
                        Account Status
                      </th>
                      <th className="px-6 py-5 font-semibold">License</th>
                      <th className="px-6 py-5 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                    {filteredVendors.map((v) => (
                      <tr
                        key={v.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors group"
                      >
                        <td className="px-6 py-5 font-medium dark:text-slate-200">
                          {v.name}
                        </td>
                        <td className="px-6 py-5">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-850 dark:bg-slate-800 dark:text-slate-300">
                            {v.category}
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex items-center gap-1.5 ${v.status === "Active" ? "text-emerald-600 dark:text-emerald-400" : "text-slate-500"}`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full shadow-sm ${v.status === "Active" ? "bg-emerald-500 shadow-emerald-500/50" : "bg-slate-400"}`}
                            ></span>
                            <span className="font-semibold">{v.status}</span>
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <Badge
                            variant={
                              v.license === "Approved"
                                ? "success"
                                : v.license === "Pending"
                                  ? "warning"
                                  : "error"
                            }
                            className="shadow-sm font-bold"
                          >
                            {v.license}
                          </Badge>
                        </td>
                        <td className="px-6 py-5 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 px-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>

          {/* Action items request panel */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center">
              Action Items
              <Badge
                variant="warning"
                className="ml-3 px-2 py-0.5 rounded-full font-bold"
              >
                {requests.length}
              </Badge>
            </h2>
            <div className="space-y-4">
              {requests.length === 0 ? (
                <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl ring-1 ring-slate-200 dark:ring-slate-800 shadow-md">
                  <ShieldCheck className="h-10 w-10 text-emerald-500 mx-auto mb-3" />
                  <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">
                    All requests processed!
                  </p>
                </div>
              ) : (
                requests.map((req) => (
                  <Card
                    key={req.id}
                    className="dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-800 shadow-lg hover:shadow-xl hover:ring-indigo-400 dark:hover:ring-indigo-500 transition-all cursor-default"
                  >
                    <CardContent className="p-5 space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-slate-900 dark:text-slate-100 text-base">
                            {req.vendor}
                          </p>
                          <p className="text-xs text-slate-500 mt-1 font-medium bg-slate-100 dark:bg-slate-800 inline-block px-2 py-1 rounded-md">
                            {req.id} • {req.type}
                          </p>
                        </div>
                        <Badge
                          variant="warning"
                          className="text-[10px] animate-pulse font-bold"
                        >
                          Review Required
                        </Badge>
                      </div>

                      <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl flex items-center justify-between group cursor-pointer hover:bg-white dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-inner transition-colors">
                        <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 flex items-center">
                          <FileCheck className="h-5 w-5 mr-2 text-indigo-500" />{" "}
                          View Submitted Document
                        </span>
                      </div>

                      <div className="flex gap-3 pt-2">
                        <Button
                          onClick={() => handleApprove(req.id, req.vendor)}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 shadow-lg shadow-emerald-600/20 text-white transition-all hover:-translate-y-0.5 font-bold"
                        >
                          Approve
                        </Button>
                        <Button
                          onClick={() => handleReject(req.id, req.vendor)}
                          variant="outline"
                          className="flex-1 text-red-600 font-bold hover:text-white hover:bg-red-600 hover:border-red-600 shadow-sm transition-all hover:-translate-y-0.5"
                        >
                          Reject
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
