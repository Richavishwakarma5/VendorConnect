import { Store } from 'lucide-react';

export function Search() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 shadow-sm rounded-2xl animate-in fade-in duration-500 mt-8 text-center">
      <div className="flex justify-center mb-6">
        <div className="bg-indigo-600 p-3 rounded-2xl">
          <Store className="h-10 w-10 text-white" />
        </div>
      </div>
      <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-6">Search Vendors</h1>
      <p className="text-lg text-slate-600 dark:text-slate-400 mb-8 max-w-2xl mx-auto">
        Find the best local street vendors near you. Enter a location, cuisine, or vendor name to start exploring.
      </p>
      <div className="flex w-full max-w-xl mx-auto h-12 shadow-sm rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
        <input 
          type="text" 
          placeholder="Search for vendors..." 
          className="flex-1 px-4 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none"
        />
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 font-semibold transition-colors">
          Search
        </button>
      </div>
    </div>
  );
}
