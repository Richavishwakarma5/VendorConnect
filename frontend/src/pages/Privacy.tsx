export function Privacy() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 bg-white dark:bg-slate-900 shadow-sm rounded-2xl animate-in fade-in duration-500 mt-8">
      <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-6">Privacy Policy</h1>
      <div className="prose prose-slate dark:prose-invert max-w-none space-y-6">
        <p className="text-slate-600 dark:text-slate-400">Last updated: May 2026</p>
        <section>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-3">Information We Collect</h2>
          <p className="text-slate-600 dark:text-slate-400">We collect information you provide directly to us, such as when you create or modify your account, request on-demand services, or contact customer support.</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-3">How We Use Your Information</h2>
          <p className="text-slate-600 dark:text-slate-400">We use the information we collect to provide, maintain, and improve our services, including to facilitate payments, send receipts, and provide customer support.</p>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100 mb-3">Data Security</h2>
          <p className="text-slate-600 dark:text-slate-400">We take reasonable measures to help protect information about you from loss, theft, misuse and unauthorized access.</p>
        </section>
      </div>
    </div>
  );
}
