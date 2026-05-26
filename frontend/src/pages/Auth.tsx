import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Store, User, ShieldBan } from 'lucide-react';

export function Auth() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<'user' | 'vendor' | 'admin'>('user');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setError('');
    // Store token and redirect
    localStorage.setItem('authToken', 'sample_token_xyz');
    localStorage.setItem('userRole', role);

    if (role === 'vendor') navigate('/vendor-dashboard');
    else if (role === 'admin') navigate('/admin-dashboard');
    else navigate('/');
  };

  const roles = [
    { id: 'user', icon: User, label: 'User' },
    { id: 'vendor', icon: Store, label: 'Vendor' },
    { id: 'admin', icon: ShieldBan, label: 'Admin' }
  ] as const;

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex justify-center mb-6">
          <div className="bg-indigo-600 p-2.5 rounded-xl">
            <Store className="h-8 w-8 text-white" />
          </div>
        </div>
        
        <Card className="dark:bg-slate-900 border-none shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
          <CardHeader className="space-y-2 text-center pb-4">
            <CardTitle className="text-2xl font-bold tracking-tight dark:text-slate-100">
              {isLogin ? 'Welcome back' : 'Create an account'}
            </CardTitle>
            <CardDescription className="text-base dark:text-slate-400">
              {isLogin ? 'Enter your credentials to access your account' : 'Start your journey with us today'}
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-5">
              {!isLogin && (
                <>
                  <div className="space-y-3">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Select Role</label>
                    <div className="grid grid-cols-3 gap-3">
                      {roles.map(({ id, icon: Icon, label }) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setRole(id)}
                          className={`flex flex-col items-center justify-center p-3 border rounded-xl transition-all duration-200 ${
                            role === id 
                              ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 ring-1 ring-indigo-600' 
                              : 'border-slate-200 dark:border-slate-800 bg-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                        >
                          <Icon className="h-5 w-5 mb-1.5" />
                          <span className="text-xs font-semibold">{label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <Input name="name" label="Full name" placeholder="John Doe" required />
                </>
              )}
              
              <Input name="email" label="Email address" type="email" placeholder="name@example.com" required />
              <Input name="password" label="Password" type="password" placeholder="••••••••" required />
              
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg text-sm text-red-600 dark:text-red-400">
                  {error}
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-4 mt-2">
              <Button type="submit" className="w-full h-11 text-base">
                {isLogin ? 'Sign in' : 'Create Account'}
              </Button>
              <div className="text-center text-sm text-slate-500 dark:text-slate-400">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  className="font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 hover:underline transition-all"
                >
                  {isLogin ? 'Sign up' : 'Log in'}
                </button>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
