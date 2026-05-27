export function About() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 shadow-sm rounded-2xl animate-in fade-in duration-500 mt-8">
      <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-6">About Us</h1>
      <div className="prose prose-slate dark:prose-invert max-w-none">
        <p className="text-lg text-slate-700 dark:text-slate-300 mb-6">
          VendorConnect was born out of a simple idea: empowering street vendors with the digital tools they need to thrive in a modern economy.
        </p>
        <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mt-8 mb-4">Our Mission</h2>
        <p className="text-slate-600 dark:text-slate-400 mb-4">
          We aim to bridge the gap between traditional street commerce and the digital world, providing vendors with an easy-to-use platform to manage their business, connect with customers, and grow their presence locally.
        </p>
        <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-100 mt-8 mb-4">What We Do</h2>
        <ul className="list-disc pl-6 text-slate-600 dark:text-slate-400 space-y-2 mb-6">
          <li>Help vendors create a digital storefront.</li>
          <li>Enable customers to easily find and support local street vendors.</li>
          <li>Provide a seamless way to manage products, pricing, and locations.</li>
        </ul>
      </div>
    </div>
  );
}
