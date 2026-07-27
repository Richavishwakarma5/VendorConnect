import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Store, MapPin, Navigation2, Star, Loader2 } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

interface Vendor {
  id: number;
  name: string;
  category: string;
  distance: string;
  rating: number;
  reviews: number;
  open: boolean;
  address: string;
  city: string;
  image: string;
}

const VENDORS: Vendor[] = [
  {
    id: 1,
    name: "Raju's Chaat Corner",
    category: "Snacks",
    distance: "0.2 km",
    rating: 4.8,
    reviews: 124,
    open: true,
    address: "Sector 14 Market, near the metro station",
    city: "New Delhi",
    image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: 2,
    name: "Fresh Greens Daily",
    category: "Vegetables",
    distance: "0.5 km",
    rating: 4.5,
    reviews: 89,
    open: true,
    address: "Block C, Sector 18, opposite the public library",
    city: "Noida",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: 3,
    name: "Bombay Cutting Chai",
    category: "Tea & Coffee",
    distance: "0.8 km",
    rating: 4.9,
    reviews: 342,
    open: false,
    address: "Corner of Lane 3, near Central Business Tower",
    city: "Mumbai",
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: 4,
    name: "Momos Stop",
    category: "Food",
    distance: "1.2 km",
    rating: 4.6,
    reviews: 210,
    open: true,
    address: "Main Food Street, opposite PVR Cinemas",
    city: "New Delhi",
    image: "https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?auto=format&fit=crop&q=80&w=400"
  }
];

export function Search() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Vendor[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    setHasSearched(true);

    // Simulate standard network latency for premium app feel
    setTimeout(() => {
      const query = searchQuery.toLowerCase().trim();
      const filtered = VENDORS.filter(
        (vendor) =>
          vendor.name.toLowerCase().includes(query) ||
          vendor.category.toLowerCase().includes(query) ||
          vendor.address.toLowerCase().includes(query) ||
          vendor.city.toLowerCase().includes(query)
      );
      setSearchResults(filtered);
      setIsLoading(false);
    }, 450);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 space-y-12 animate-in fade-in duration-500 mt-8">
      {/* Search Header and Input */}
      <div className="bg-white dark:bg-slate-900 shadow-sm rounded-2xl p-8 md:p-12 text-center border border-slate-100 dark:border-slate-800">
        <div className="flex justify-center mb-6">
          <div className="bg-indigo-600 p-3.5 rounded-2xl shadow-md shadow-indigo-500/20">
            <Store className="h-10 w-10 text-white" />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">Search Vendors</h1>
        <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-2xl mx-auto leading-relaxed">
          Find the best local street vendors near you. Enter a location, cuisine, or vendor name to start exploring.
        </p>
        <form onSubmit={handleSearch} className="flex w-full max-w-xl mx-auto h-13 shadow-sm rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all">
          <input 
            type="text" 
            placeholder="Search for vendors..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-none placeholder:text-slate-400 text-base"
          />
          <button 
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-7 font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer h-full"
          >
            Search
          </button>
        </form>
      </div>

      {/* Results Section */}
      <div className="space-y-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-4">
            <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Searching matching vendors...</p>
          </div>
        ) : hasSearched ? (
          searchResults.length > 0 ? (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 px-1">
                Search Results ({searchResults.length})
              </h2>
              <div className="grid gap-6 sm:grid-cols-2">
                {searchResults.map((vendor) => (
                  <Link to={`/vendor/${vendor.id}`} key={vendor.id} className="block group">
                    <Card className="group overflow-hidden border border-slate-200/60 dark:border-slate-800/80 transition-all duration-300 hover:border-indigo-500/30 hover:shadow-[0_12px_30px_-8px_rgba(79,70,229,0.12)] dark:bg-slate-900 dark:hover:border-indigo-500/30">
                      <div className="relative aspect-video overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img 
                          src={vendor.image} 
                          alt={vendor.name} 
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            e.currentTarget.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400";
                          }}
                        />
                        <div className="absolute right-3 top-3">
                          {vendor.open ? (
                            <Badge variant="success" className="shadow-sm">Open Now</Badge>
                          ) : (
                            <Badge variant="outline" className="bg-white/90 dark:bg-slate-900/90 backdrop-blur font-medium">Closed</Badge>
                          )}
                        </div>
                      </div>
                      <CardContent className="p-5">
                        <div className="mb-2 flex items-start justify-between">
                          <div>
                            <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{vendor.name}</h3>
                            <p className="text-sm text-slate-500 dark:text-slate-400">{vendor.category}</p>
                          </div>
                          <div className="flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                            <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{vendor.rating}</span>
                          </div>
                        </div>
                        
                        <div className="mt-2 flex items-start text-sm text-slate-500 dark:text-slate-400">
                          <MapPin className="mr-1 h-4 w-4 shrink-0 mt-0.5 text-slate-400" />
                          <span>{vendor.address}, {vendor.city}</span>
                        </div>

                        <div className="mt-4 flex items-center text-sm text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">
                          <Navigation2 className="mr-1 h-4 w-4" />
                          {vendor.distance} away
                          <span className="mx-2">•</span>
                          {vendor.reviews} reviews
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm">
              <p className="text-slate-500 dark:text-slate-400 text-lg font-medium">No vendors found.</p>
              <p className="text-slate-400 dark:text-slate-500 text-sm mt-1">Try searching for a different location, cuisine, or vendor name.</p>
            </div>
          )
        ) : null}
      </div>
    </div>
  );
}
