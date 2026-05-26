import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Store } from 'lucide-react';
import { useState } from 'react';

export function Signup() {
  const navigate = useNavigate();
  const [role, setRole] = useState<'vendor' | 'client'>('client');

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate signup
    // In a real app, we'd pass the role to the backend
    localStorage.setItem('userRole', role);
    navigate('/dashboard');
  };

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-center mb-8">
          <div className="bg-indigo-600 p-2.5 rounded-xl">
            <Store className="h-8 w-8 text-white" />
          </div>
        </div>
        
        <Card>
          <CardHeader className="space-y-2 text-center">
            <CardTitle className="text-2xl font-bold tracking-tight">Create an account</CardTitle>
            <CardDescription className="text-base">
              Enter your details below to create your account
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSignup}>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <Input label="First name" placeholder="John" required />
                <Input label="Last name" placeholder="Doe" required />
              </div>
              <Input 
                label="Email address" 
                type="email" 
                placeholder="name@example.com"
                required
              />
              <Input 
                label="Password" 
                type="password" 
                placeholder="••••••••"
                required
              />
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Account Type</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setRole('client')}
                    className={`flex items-center justify-center px-4 py-2 border rounded-xl text-sm font-medium transition-colors ${
                      role === 'client' 
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Client
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('vendor')}
                    className={`flex items-center justify-center px-4 py-2 border rounded-xl text-sm font-medium transition-colors ${
                      role === 'vendor' 
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700' 
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Vendor
                  </button>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col space-y-4">
              <Button type="submit" className="w-full h-11 text-base">
                Create Account
              </Button>
              <div className="text-center text-sm text-slate-500">
                Already have an account?{' '}
                <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-500">
                  Log in
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
