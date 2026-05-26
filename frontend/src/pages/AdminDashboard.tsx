import { Users, FileCheck, BarChart, FileSpreadsheet, Search, Filter, ShieldCheck, XCircle, MoreVertical } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

const MOCK_VENDORS = [
  { id: '1', name: "Raju's Chaat Corner", category: "Snacks", status: "Active", license: "Approved" },
  { id: '2', name: "Fresh Greens Daily", category: "Vegetables", status: "Active", license: "Approved" },
  { id: '3', name: "Bombay Cutting Chai", category: "Tea & Coffee", status: "Inactive", license: "Pending" },
  { id: '4', name: "Momos Stop", category: "Food", status: "Active", license: "Rejected" },
];

const MOCK_REQUESTS = [
  { id: 'REQ-102', vendor: "Bombay Cutting Chai", submitted: "2 hrs ago", type: "FSSAI License" },
  { id: 'REQ-103', vendor: "Momos Stop", submitted: "1 day ago", type: "Municipal Permit" },
];

export function AdminDashboard() {
  const links = [
    { label: 'Vendors', icon: Users, href: '/admin-dashboard' },
    { label: 'License Requests', icon: FileCheck, href: '/admin-dashboard#requests' },
    { label: 'Analytics', icon: BarChart, href: '/admin-dashboard#analytics' },
    { label: 'Schemes', icon: FileSpreadsheet, href: '/admin-dashboard#schemes' },
  ];

  return (
    <DashboardLayout title="Admin Control" links={links}>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Vendors Management</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Review licenses and manage vendor accounts.</p>
        </div>

        <div className="grid xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-2xl ring-1 ring-slate-200 dark:ring-slate-800 shadow-sm">
              <div className="relative w-full sm:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Search vendors by name or ID..." 
                  className="w-full bg-slate-50 dark:bg-slate-950 border-none rounded-xl pl-10 pr-4 py-2.5 text-sm focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
                />
              </div>
              <Button variant="outline" className="w-full sm:w-auto shrink-0 bg-transparent">
                <Filter className="mr-2 h-4 w-4" /> Filter
              </Button>
            </div>

            <Card className="dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 dark:text-slate-400">
                    <tr>
                      <th className="px-6 py-4 font-medium">Vendor</th>
                      <th className="px-6 py-4 font-medium">Category</th>
                      <th className="px-6 py-4 font-medium">Account Status</th>
                      <th className="px-6 py-4 font-medium">License</th>
                      <th className="px-6 py-4 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                    {MOCK_VENDORS.map((v) => (
                      <tr key={v.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/25 transition-colors">
                        <td className="px-6 py-4 font-medium dark:text-slate-200">{v.name}</td>
                        <td className="px-6 py-4">{v.category}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 ${v.status === 'Active' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${v.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
                            {v.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <Badge 
                            variant={v.license === 'Approved' ? 'success' : v.license === 'Pending' ? 'warning' : 'error'}
                          >
                            {v.license}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                           <Button variant="ghost" size="sm" className="h-8 w-8 p-0 px-0">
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

          <div className="space-y-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">License Requests</h2>
            <div className="space-y-4">
              {MOCK_REQUESTS.map((req) => (
                <Card key={req.id} className="dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-800 hover:ring-indigo-300 transition-all cursor-default">
                  <CardContent className="p-4 space-y-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm">{req.vendor}</p>
                        <p className="text-xs text-slate-500 mt-1 font-mono">{req.id} • {req.type}</p>
                      </div>
                      <Badge variant="warning" className="text-[10px]">New Review</Badge>
                    </div>
                    
                    <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-lg flex items-center justify-between group cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-100 dark:border-slate-800">
                       <span className="text-sm font-medium text-slate-600 dark:text-slate-400 group-hover:text-indigo-600 flex items-center">
                         <FileCheck className="h-4 w-4 mr-2" /> View Document
                       </span>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1 bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-500 shadow-emerald-500/20 text-white">
                        <ShieldCheck className="mr-1.5 h-4 w-4" /> Approve
                      </Button>
                      <Button variant="outline" size="sm" className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50 dark:border-slate-800 dark:hover:bg-red-500/10">
                        <XCircle className="mr-1.5 h-4 w-4" /> Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
