import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { BarChart3, Users, Package, Settings, CreditCard, Bell } from 'lucide-react';
import { useEffect, useState } from 'react';

export function Dashboard() {
  const [role, setRole] = useState<string>('client');

  useEffect(() => {
    const savedRole = localStorage.getItem('userRole');
    if (savedRole) setRole(savedRole);
  }, []);

  const adminStats = [
    { title: 'Total Vendors', value: '142', icon: <Users className="h-5 w-5" /> },
    { title: 'Active Contracts', value: '43', icon: <Package className="h-5 w-5" /> },
    { title: 'Monthly Spend', value: '$124.5k', icon: <CreditCard className="h-5 w-5" /> },
  ];

  const vendorStats = [
    { title: 'Active Clients', value: '12', icon: <Users className="h-5 w-5" /> },
    { title: 'Pending Orders', value: '8', icon: <Package className="h-5 w-5" /> },
    { title: 'Revenue (MTD)', value: '$45.2k', icon: <CreditCard className="h-5 w-5" /> },
  ];

  const stats = role === 'vendor' ? vendorStats : adminStats;

  return (
    <div className="w-full space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
            Dashboard
          </h1>
          <p className="text-slate-500 mt-1">
            Welcome back. Here's what's happening today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="hidden sm:inline-flex">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
          <Button size="sm">
            <Bell className="h-4 w-4 mr-2" />
            Notifications
          </Button>
        </div>
      </div>

      {/* Role Indicator Note */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-4 flex items-center justify-between">
        <p className="text-sm text-indigo-800 font-medium">
          Currently viewing as <span className="font-bold uppercase tracking-wider">{role}</span>
        </p>
        <div className="flex gap-2">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setRole('client')}
            className={role === 'client' ? 'bg-indigo-100' : ''}
          >
            View Client
          </Button>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setRole('vendor')}
            className={role === 'vendor' ? 'bg-indigo-100' : ''}
          >
            View Vendor
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-slate-500">
                {stat.title}
              </CardTitle>
              <div className="h-8 w-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-600">
                {stat.icon}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{stat.value}</div>
              <p className="text-xs text-emerald-600 font-medium mt-1 flex items-center">
                <BarChart3 className="h-3 w-3 mr-1" />
                +12.5% from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col h-[400px]">
          <CardHeader>
            <CardTitle>{role === 'vendor' ? 'Recent Orders' : 'Recent Activity'}</CardTitle>
            <CardDescription>
              You have 3 untouched notifications today.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center">
             <div className="text-center space-y-3">
               <div className="mx-auto h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center">
                 <Package className="h-6 w-6 text-slate-400" />
               </div>
               <p className="text-slate-500 text-sm">No new activity to show.</p>
             </div>
          </CardContent>
        </Card>
        
        <Card className="flex flex-col h-[400px]">
          <CardHeader>
            <CardTitle>Overview</CardTitle>
            <CardDescription>
              Monthly revenue and expenses.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex-1 flex items-center justify-center">
             <div className="text-center space-y-3">
               <div className="mx-auto h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center">
                 <BarChart3 className="h-6 w-6 text-slate-400" />
               </div>
               <p className="text-slate-500 text-sm">Chart data unavailable.</p>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
