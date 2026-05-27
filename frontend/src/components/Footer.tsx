import { Link } from 'react-router-dom';
import { Store, MessageSquare } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#9d78b2] text-slate-900 w-full relative pt-12">
      <div className="max-w-7xl mx-auto px-6 md:px-8 lg:px-12 pb-16">
        {/* Logo Section */}
        <div className="mb-10">
          <Link to="/" className="flex items-center gap-2 mb-1">
            <div className="bg-transparent border border-slate-900 p-1 rounded-lg">
              <Store className="h-6 w-6 text-slate-900" />
            </div>
            <span className="font-heading font-medium text-4xl tracking-tight text-slate-900">VendorConnect</span>
          </Link>
          <p className="text-sm text-slate-900">Bhaiya! VendorConnect Pe Ho Kya?</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
          {/* Column 1: Contact */}
          <div className="md:col-span-3 space-y-6">
            <h3 className="font-semibold text-lg text-slate-900">Contact</h3>
            
            <div className="text-sm space-y-1">
              <p>#1447 D, Sector 110, Mohali,</p>
              <p>Punjab, India</p>
            </div>
            
            <div className="text-sm">
              <p className="mb-1">General Inquiries:</p>
              <a href="mailto:app.vendorconnect@gmail.com" className="hover:underline">app.vendorconnect@gmail.com</a>
            </div>
            
            <div className="text-sm">
              <p className="mb-1">Call us on:</p>
              <a href="tel:+918847240769" className="hover:underline">+91-8847240769</a>
            </div>
          </div>
          
          {/* Column 2: Quick Links */}
          <div className="md:col-span-5 space-y-6">
            <h3 className="font-semibold text-lg text-slate-900">Quick Links</h3>
            
            <div className="flex flex-col gap-3 text-sm underline decoration-slate-900/40 underline-offset-4 pointer-events-auto">
              <Link to="/terms" className="hover:text-black w-fit">Terms & Conditions</Link>
              <div className="flex gap-6">
                <Link to="/privacy" className="hover:text-black">Privacy Policy</Link>
                <Link to="/cookie" className="hover:text-black">Cookie Policy</Link>
              </div>
              <Link to="#" className="hover:text-black w-fit">Instagram</Link>
            </div>
            
            <div className="pt-6 space-y-3">
              <p className="text-sm">Sign up to get the latest news on our app.</p>
              <p className="text-sm">Email *</p>
              <div className="flex w-full max-w-sm h-10">
                <input 
                  type="email" 
                  className="bg-transparent border border-slate-900 px-3 w-full focus:outline-none focus:bg-white/10 transition-colors" 
                />
                <button className="bg-black text-white px-6 font-semibold text-sm hover:bg-slate-800 transition-colors whitespace-nowrap">
                  Subscribe
                </button>
              </div>
            </div>
          </div>

          {/* Column 3: Illustration (SVG Art) */}
          <div className="md:col-span-4 flex justify-center items-end relative">
            <div className="w-full max-w-xs relative bg-white rounded-2xl shadow-xl overflow-hidden p-2 transform rotate-2 hover:rotate-0 transition-transform duration-300">
              <img src="/vendor-cart.png" alt="Man pushing cart illustration" className="w-full h-auto object-contain rounded-xl mix-blend-multiply" />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal bar */}
      <div className="bg-black text-white text-xs md:text-sm py-4 text-center">
        © 2026 by VendorConnect Infotech Private Limited. All rights reserved.
      </div>

      {/* Floating Chat Button */}
      <button className="absolute bottom-[3rem] right-4 md:right-8 bg-[#c4abdb] p-3.5 rounded-[1.25rem] shadow-lg border border-black/10 hover:bg-[#d5bee8] transition-colors focus:ring-2 focus:ring-black focus:outline-none">
        <MessageSquare className="w-6 h-6 text-slate-900" />
      </button>
    </footer>
  );
}
