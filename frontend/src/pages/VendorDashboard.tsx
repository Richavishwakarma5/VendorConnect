import { useState } from 'react';
import { Store, User, FileText, Package, Settings, Eye, CheckCircle, Upload, Camera } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';

export function VendorDashboard() {
  const [isOpen, setIsOpen] = useState(false);

  const links = [
    { label: 'Dashboard', icon: Store, href: '/vendor-dashboard' },
    { label: 'Profile', icon: User, href: '/vendor-dashboard#profile' },
    { label: 'License', icon: FileText, href: '/vendor-dashboard#license' },
    { label: 'Products', icon: Package, href: '/vendor-dashboard#products' },
    { label: 'Settings', icon: Settings, href: '/vendor-dashboard#settings' },
  ];

  return (
    <DashboardLayout title="Vendor Panel" links={links}>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Overview</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Manage your shop presence and inventory.</p>
        </div>

        <div className="grid sm:grid-cols-3 gap-6">
          <Card className="dark:bg-slate-900 border-none shadow-sm ring-1 ring-slate-200 dark:ring-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between space-x-2">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Profile Views</p>
                <Eye className="h-4 w-4 text-slate-400" />
              </div>
              <div className="mt-4 flex items-baseline text-3xl font-bold dark:text-white">
                1,248
                <span className="ml-2 text-sm font-medium text-emerald-600">+12%</span>
              </div>
            </CardContent>
          </Card>
          
          <Card className="dark:bg-slate-900 border-none shadow-sm ring-1 ring-slate-200 dark:ring-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between space-x-2">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Shop Status</p>
                <button
                  onClick={() => setIsOpen(!isOpen)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 ${isOpen ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`}
                >
                  <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isOpen ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
              <div className="mt-4">
                <Badge variant={isOpen ? "success" : "outline"} className="text-sm px-3 py-1">
                  {isOpen ? 'Accepting Orders' : 'Closed Currently'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-slate-900 border-none shadow-sm ring-1 ring-slate-200 dark:ring-slate-800">
            <CardContent className="p-6">
              <div className="flex items-center justify-between space-x-2">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400">License Status</p>
                <CheckCircle className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="mt-4">
                <Badge variant="success" className="bg-emerald-100 text-emerald-800 border-emerald-200 dark:border-transparent">Approved</Badge>
                <p className="mt-2 text-xs text-slate-500">Valid till Dec 2026</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-800">
            <CardHeader>
              <CardTitle className="dark:text-white">Shop Profile Details</CardTitle>
              <CardDescription>Update your public-facing information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input label="Shop Name" defaultValue="Fresh Greens Daily" />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Category" defaultValue="Vegetables" />
                <Input label="Contact" defaultValue="+91 98765 43210" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
                <textarea 
                  className="flex w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[100px] resize-none"
                  defaultValue="Fresh organic vegetables sourced daily directly from nearby farms."
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button>Save Changes</Button>
            </CardFooter>
          </Card>

          <Card className="dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-800">
            <CardHeader>
              <CardTitle className="dark:text-white">Storefront Images</CardTitle>
              <CardDescription>Upload photos of your stall to attract customers.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-8 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer group">
                <div className="p-4 bg-white dark:bg-slate-900 rounded-full shadow-sm group-hover:scale-110 transition-transform">
                  <Upload className="h-6 w-6 text-indigo-500" />
                </div>
                <p className="mt-4 font-medium text-slate-700 dark:text-slate-300">Click to upload or drag and drop</p>
                <p className="text-xs text-slate-500 mt-1">SVG, PNG, JPG or GIF (max. 5MB)</p>
              </div>
              
              <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300 mt-6">Current Photos</h3>
              <div className="grid grid-cols-3 gap-3">
                <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-200 group">
                  <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=200" alt="stall" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button variant="ghost" size="sm" className="text-white hover:text-red-400">Remove</Button>
                  </div>
                </div>
                <div className="relative aspect-square rounded-xl overflow-hidden border-2 border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                  <Camera className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
