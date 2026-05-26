import { useParams, Link } from 'react-router-dom';
import { MapPin, Navigation2, Star, Clock, CheckCircle, ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';

export function VendorDetails() {
  useParams(); // called but ignoring id for mock data

  // Mock data based on id
  const vendor = {
    name: "Raju's Chaat Corner",
    category: "Snacks",
    location: "Sector 14 Market, near the metro station.",
    open: true,
    rating: 4.8,
    reviews: 124,
    images: [
      "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&q=80&w=400",
      "https://images.unsplash.com/photo-1626082929555-83a3fce01a88?auto=format&fit=crop&q=80&w=400"
    ],
    features: ["FSSAI Certified", "Digital Payments", "Hygienic"]
  };

  const reviews = [
    { user: "Aman K.", rating: 5, date: "2 days ago", comment: "Best papdi chaat in the area. Very hygienic!" },
    { user: "Priya S.", rating: 4, date: "1 week ago", comment: "Good taste, usually crowded in the evenings." }
  ];

  return (
    <div className="w-full flex-1 bg-slate-50 dark:bg-slate-950 pb-20 pt-8 sm:pt-12 animate-in fade-in duration-500">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        
        <Link to="/" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 mb-6 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to discovery
        </Link>
        
        {/* Header Section */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Images */}
          <div className="space-y-4">
            <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-md">
              <img src={vendor.images[0]} alt={vendor.name} className="w-full h-full object-cover" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              {vendor.images.slice(1).map((img, idx) => (
                <div key={idx} className="aspect-[4/3] rounded-2xl overflow-hidden">
                  <img src={img} alt="More" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <div className="flex justify-between items-start mb-4">
               <div>
                 <Badge variant="outline" className="mb-3">{vendor.category}</Badge>
                 <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">{vendor.name}</h1>
               </div>
               {vendor.open ? (
                 <Badge variant="success" className="shadow-sm ml-4 shrink-0 text-sm py-1"><div className="h-2 w-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></div>Open Now</Badge>
               ) : (
                 <Badge variant="outline" className="ml-4 shrink-0 px-3">Closed</Badge>
               )}
            </div>

            <div className="flex items-center gap-2 text-lg mb-6">
              <div className="flex items-center text-amber-500">
                <Star className="h-5 w-5 fill-current" />
                <span className="font-bold ml-1.5 text-slate-800 dark:text-slate-200">{vendor.rating}</span>
              </div>
              <span className="text-slate-400 dark:text-slate-600">•</span>
              <span className="text-slate-500 dark:text-slate-400 underline decoration-slate-300 underline-offset-4">{vendor.reviews} reviews</span>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm space-y-4 mb-8">
              <div className="flex items-start">
                <MapPin className="h-5 w-5 text-indigo-500 mt-0.5 mr-3 shrink-0" />
                <p className="text-slate-600 dark:text-slate-300">{vendor.location}</p>
              </div>
              <div className="flex items-start">
                <Clock className="h-5 w-5 text-indigo-500 mt-0.5 mr-3 shrink-0" />
                <p className="text-slate-600 dark:text-slate-300">Mon - Sun: 4:00 PM - 10:30 PM</p>
              </div>
            </div>

            <Button size="lg" className="w-full sm:w-auto h-14 text-base rounded-2xl shadow-indigo-500/20 mb-8 shrink-0">
               <Navigation2 className="mr-2 h-5 w-5" /> Get Directions
            </Button>

            <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-800">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100 mb-3 text-sm uppercase tracking-wider">Features & Badges</h3>
              <div className="flex flex-wrap gap-2">
                {vendor.features.map(f => (
                  <Badge key={f} variant="outline" className="bg-white dark:bg-slate-900 py-1 border-slate-200 dark:border-slate-700">
                    <CheckCircle className="h-3.5 w-3.5 mr-1.5 text-emerald-500" /> {f}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="grid md:grid-cols-3 gap-8 border-t border-slate-200 dark:border-slate-800 pt-12">
          <div className="md:col-span-1 space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Reviews</h2>
              <p className="text-slate-500 mt-1 text-sm">Hear from the community.</p>
            </div>
            
            {/* Add Review Form */}
            <Card className="dark:bg-slate-900 border-none shadow-sm ring-1 ring-slate-200 dark:ring-slate-800">
              <CardContent className="p-5 space-y-4">
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">Leave a review</h3>
                <div className="flex gap-1 py-1">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} className="h-6 w-6 text-slate-200 dark:text-slate-700 cursor-pointer hover:text-amber-400 hover:fill-amber-400 transition-colors" />
                  ))}
                </div>
                <textarea 
                  placeholder="Share your experience..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none dark:text-slate-100"
                  rows={4}
                />
                <Button className="w-full">Submit Review</Button>
              </CardContent>
            </Card>
          </div>
          
          <div className="md:col-span-2 space-y-4">
             {reviews.map((r, i) => (
                <div key={i} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold">
                        {r.user.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 dark:text-slate-100">{r.user}</p>
                        <p className="text-xs text-slate-400">{r.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center p-1 px-2 rounded bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 text-sm font-bold">
                      <Star className="h-3.5 w-3.5 fill-current mr-1 text-amber-500" /> {r.rating}.0
                    </div>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 pl-[52px] leading-relaxed">
                    "{r.comment}"
                  </p>
                </div>
             ))}
          </div>
        </div>

      </div>
    </div>
  );
}
