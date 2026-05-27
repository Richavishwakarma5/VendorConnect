import { useState } from 'react';
import { Store, User, FileText, Package, Settings, Eye, CheckCircle, Upload, Camera, IndianRupee, Trash2, Plus } from 'lucide-react';
import { DashboardLayout } from '../components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';

export function VendorDashboard() {
  const [isOpen, setIsOpen] = useState(false);
  
  // Dynamic Inventory Management state
  const [inventory, setInventory] = useState([
    { id: 1, name: 'Fresh Samosa (Plate)', price: '₹30', stock: 'In Stock' },
    { id: 2, name: 'Masala Chai', price: '₹15', stock: 'In Stock' },
    { id: 3, name: 'Aloo Tikki', price: '₹40', stock: 'Out of Stock' },
  ]);
  
  const [newItemName, setNewItemName] = useState('');
  const [newItemPrice, setNewItemPrice] = useState('');

  // Dynamic Orders state
  const [orders, setOrders] = useState([
    { id: 'ORD-554', items: '2x Samosa Plate, 1x Chai', total: '₹75', customer: 'Abhishek V.', status: 'Pending' },
    { id: 'ORD-553', items: '1x Aloo Tikki', total: '₹40', customer: 'Rahul S.', status: 'Accepted' },
  ]);

  const links = [
    { label: 'Dashboard', icon: Store, href: '/vendor-dashboard' },
    { label: 'Profile', icon: User, href: '/vendor-dashboard#profile' },
    { label: 'License', icon: FileText, href: '/vendor-dashboard#license' },
    { label: 'Products', icon: Package, href: '/vendor-dashboard#products' },
    { label: 'Settings', icon: Settings, href: '/vendor-dashboard#settings' },
  ];

  const handleAddInventory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName || !newItemPrice) return;
    
    setInventory([
      ...inventory,
      {
        id: Date.now(),
        name: newItemName,
        price: `₹${newItemPrice}`,
        stock: 'In Stock'
      }
    ]);
    setNewItemName('');
    setNewItemPrice('');
  };

  const handleDeleteInventory = (id: number) => {
    setInventory(inventory.filter(item => item.id !== id));
  };

  const handleUpdateOrderStatus = (id: string, newStatus: 'Accepted' | 'Rejected') => {
    setOrders(orders.map(order => 
      order.id === id ? { ...order, status: newStatus } : order
    ));
  };

  return (
    <DashboardLayout title="Vendor Panel" links={links}>
      <div className="space-y-8 animate-in fade-in duration-500 pb-12">
        <div>
          <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 tracking-tight">Overview</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 text-lg">Manage your shop presence and track performance.</p>
        </div>

        {/* Metric Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="dark:bg-slate-900 border-none shadow-lg ring-1 ring-slate-200 dark:ring-slate-800 transition-all hover:-translate-y-0.5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between space-x-2">
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Total Sales</p>
                <div className="p-2 bg-indigo-50 dark:bg-indigo-500/10 rounded-lg">
                  <IndianRupee className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline text-3xl font-bold text-slate-900 dark:text-white">
                ₹12,450
                <span className="ml-2 text-xs font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">+18%</span>
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-slate-900 border-none shadow-lg ring-1 ring-slate-200 dark:ring-slate-800 transition-all hover:-translate-y-0.5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between space-x-2">
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Profile Views</p>
                <div className="p-2 bg-blue-50 dark:bg-blue-500/10 rounded-lg">
                  <Eye className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline text-3xl font-bold text-slate-900 dark:text-white">
                1,248
                <span className="ml-2 text-xs font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded-full">+12%</span>
              </div>
            </CardContent>
          </Card>
          
          <Card className="dark:bg-slate-900 border-none shadow-lg ring-1 ring-slate-200 dark:ring-slate-800 transition-all hover:-translate-y-0.5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between space-x-2">
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">Shop Status</p>
                <button
                  onClick={() => setIsOpen(!isOpen)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2 ${isOpen ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-slate-700'}`}
                >
                  <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isOpen ? 'translate-x-5' : 'translate-x-0'}`} />
                </button>
              </div>
              <div className="mt-4">
                <Badge variant={isOpen ? "success" : "outline"} className="text-sm px-3 py-1 shadow-sm font-bold">
                  {isOpen ? '🟢 Accepting Orders' : '⚫ Closed Currently'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="dark:bg-slate-900 border-none shadow-lg ring-1 ring-slate-200 dark:ring-slate-800 transition-all hover:-translate-y-0.5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between space-x-2">
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">License Status</p>
                <div className="p-2 bg-emerald-50 dark:bg-emerald-500/10 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                </div>
              </div>
              <div className="mt-4">
                <Badge variant="success" className="bg-emerald-100 text-emerald-800 border-emerald-200 dark:border-transparent px-3 py-1 shadow-sm font-bold">Verified</Badge>
                <p className="mt-2 text-xs text-slate-400 font-medium">Valid till Dec 2026</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Dynamic Panels */}
        <div className="grid lg:grid-cols-2 gap-8">
          
          {/* Panel 1: Inventory Management */}
          <Card className="dark:bg-slate-900 border-none shadow-lg ring-1 ring-slate-200 dark:ring-slate-800">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-5">
              <CardTitle className="dark:text-white text-xl">Inventory Management</CardTitle>
              <CardDescription>Add, view, and manage items on your storefront.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              
              {/* Add Item form */}
              <form onSubmit={handleAddInventory} className="flex gap-3">
                <input 
                  type="text" 
                  value={newItemName}
                  onChange={(e) => setNewItemName(e.target.value)}
                  placeholder="Item Name (e.g. Chai)" 
                  className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
                />
                <input 
                  type="number" 
                  value={newItemPrice}
                  onChange={(e) => setNewItemPrice(e.target.value)}
                  placeholder="Price" 
                  className="w-20 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-100"
                />
                <Button type="submit" size="sm" className="shadow-md">
                  <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
              </form>

              {/* Items list */}
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden shadow-inner bg-slate-50/50 dark:bg-slate-950/20">
                {inventory.map(item => (
                  <div key={item.id} className="p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                    <div>
                      <p className="font-bold text-sm text-slate-800 dark:text-white">{item.name}</p>
                      <Badge variant={item.stock === 'In Stock' ? 'success' : 'outline'} className="text-[10px] mt-1 font-bold">
                        {item.stock}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-black text-sm text-slate-900 dark:text-white">{item.price}</span>
                      <button 
                        onClick={() => handleDeleteInventory(item.id)}
                        className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Panel 2: Live Orders Feed */}
          <Card className="dark:bg-slate-900 border-none shadow-lg ring-1 ring-slate-200 dark:ring-slate-800">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800 pb-5">
              <CardTitle className="dark:text-white text-xl">Incoming Orders</CardTitle>
              <CardDescription>Accept or reject requests from users in real-time.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-800/80 rounded-2xl space-y-4 shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-xs font-mono font-bold bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400 px-2 py-0.5 rounded-md">{order.id}</span>
                        <p className="font-semibold text-slate-500 dark:text-slate-400 text-xs mt-1.5">Customer: <span className="font-bold text-slate-800 dark:text-white">{order.customer}</span></p>
                      </div>
                      <Badge variant={order.status === 'Pending' ? 'warning' : order.status === 'Accepted' ? 'success' : 'error'} className="font-bold">
                        {order.status}
                      </Badge>
                    </div>

                    <p className="text-sm font-bold text-slate-700 dark:text-slate-350">{order.items}</p>
                    
                    <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-850">
                      <span className="text-sm font-black dark:text-white">Total: {order.total}</span>
                      
                      {order.status === 'Pending' ? (
                        <div className="flex gap-2">
                          <Button 
                            onClick={() => handleUpdateOrderStatus(order.id, 'Accepted')}
                            size="sm" 
                            className="bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500 text-white font-bold"
                          >
                            Accept
                          </Button>
                          <Button 
                            onClick={() => handleUpdateOrderStatus(order.id, 'Rejected')}
                            variant="outline" 
                            size="sm" 
                            className="text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 font-bold"
                          >
                            Decline
                          </Button>
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-slate-400">Completed Actions</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profile Card */}
        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="dark:bg-slate-900 border-none shadow-lg ring-1 ring-slate-200 dark:ring-slate-800">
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
                  className="flex w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[100px] resize-none"
                  defaultValue="Fresh organic vegetables sourced daily directly from nearby farms. We guarantee the best quality in town!"
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button className="w-full sm:w-auto px-8 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-205 dark:shadow-none">Save Changes</Button>
            </CardFooter>
          </Card>

          <Card className="dark:bg-slate-900 border-none shadow-lg ring-1 ring-slate-200 dark:ring-slate-800">
            <CardHeader>
              <CardTitle className="dark:text-white">Storefront Images</CardTitle>
              <CardDescription>Upload photos of your stall to attract customers.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-indigo-200 dark:border-slate-700 rounded-2xl p-8 flex flex-col items-center justify-center bg-indigo-50/50 dark:bg-slate-800/50 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors cursor-pointer group">
                <div className="p-4 bg-white dark:bg-slate-900 rounded-full shadow-md group-hover:scale-110 transition-transform">
                  <Upload className="h-6 w-6 text-indigo-500" />
                </div>
                <p className="mt-4 font-semibold text-slate-700 dark:text-slate-300">Click to upload or drag and drop</p>
                <p className="text-xs text-slate-500 mt-1 font-medium">SVG, PNG, JPG or GIF (max. 5MB)</p>
              </div>
              
              <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300 mt-6">Current Photos</h3>
              <div className="grid grid-cols-3 gap-3">
                <div className="relative aspect-square rounded-xl overflow-hidden bg-slate-200 group shadow-sm">
                  <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400" alt="stall" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                    <Button variant="ghost" size="sm" className="text-white hover:text-red-400 border border-white/20">Remove</Button>
                  </div>
                </div>
                <div className="relative aspect-square rounded-xl overflow-hidden border-2 border-dashed border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-400 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-indigo-500 transition-colors">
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
