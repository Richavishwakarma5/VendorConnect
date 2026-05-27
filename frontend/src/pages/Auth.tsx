import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Store, User, ShieldBan } from "lucide-react";

export function Auth() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<"user" | "vendor" | "admin">("user");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const name = formData.get("name") as string;

    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setError("");
    setSuccessMessage("");

    try {
      if (!isLogin) {
        // SIGNUP: Real API Call
        const base = import.meta.env.VITE_API_URL ?? "http://localhost:5000";
        const res = await fetch(`${base}/api/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, password, role }),
        });

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Registration failed");
        }

        setSuccessMessage(
          "Account created successfully! Please log in with your credentials.",
        );
        setIsLogin(true);
        return;
      }

      // LOGIN: Real API Call
      const base = import.meta.env.VITE_API_URL ?? "http://localhost:5000";
      const res = await fetch(`${base}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Invalid email or password");
      }

      // Store real token and redirect based on backend user role
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("userRole", data.role);

      if (data.role === "vendor") navigate("/vendor-dashboard");
      else if (data.role === "admin") navigate("/admin-dashboard");
      else navigate("/user-dashboard");
    } catch (err: unknown) {
      if (err instanceof Error) setError(err.message);
      else setError(String(err) || "An error occurred. Please try again.");
    }
  };

  const roles = [
    { id: "user", icon: User, label: "User" },
    { id: "vendor", icon: Store, label: "Vendor" },
    { id: "admin", icon: ShieldBan, label: "Admin" },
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
              {isLogin ? "Welcome back" : "Create an account"}
            </CardTitle>
            <CardDescription className="text-base dark:text-slate-400">
              {isLogin
                ? "Enter your credentials to access your account"
                : "Start your journey with us today"}
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-5">
              <div className="space-y-3">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Select Role
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {roles.map(({ id, icon: Icon, label }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setRole(id);
                        if (id === "admin") {
                          setIsLogin(true);
                          setError("");
                          setSuccessMessage("");
                        }
                      }}
                      className={`flex flex-col items-center justify-center p-3 border rounded-xl transition-all duration-200 ${
                        role === id
                          ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 ring-1 ring-indigo-600"
                          : "border-slate-200 dark:border-slate-800 bg-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <Icon className="h-5 w-5 mb-1.5" />
                      <span className="text-xs font-semibold">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
              {!isLogin && (
                <Input
                  name="name"
                  label="Full name"
                  placeholder="John Doe"
                  required
                />
              )}

              <Input
                name="email"
                label="Email address"
                type="email"
                placeholder="name@example.com"
                required
                autoComplete="username"
              />
              <Input
                name="password"
                label="Password"
                type="password"
                placeholder="••••••••"
                required
                autoComplete={isLogin ? "current-password" : "new-password"}
              />

              {successMessage && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-700 font-medium">
                  ✓ {successMessage}
                </div>
              )}

              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                  {error}
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-4 mt-2">
              <Button type="submit" className="w-full h-11 text-base">
                {isLogin ? "Sign in" : "Create Account"}
              </Button>
              {role !== "admin" && (
                <div className="text-center text-sm text-slate-500 dark:text-slate-400">
                  {isLogin
                    ? "Don't have an account? "
                    : "Already have an account? "}
                  <button
                    type="button"
                    onClick={() => {
                      setIsLogin(!isLogin);
                      setError("");
                      setSuccessMessage("");
                    }}
                    className="font-semibold text-indigo-600 hover:text-indigo-500 hover:underline transition-all"
                  >
                    {isLogin ? "Sign up" : "Log in"}
                  </button>
                </div>
              )}
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
