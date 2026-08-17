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
import { Store, User, ShieldBan, Upload, Loader2, Clock, CheckCircle2, AlertCircle, KeyRound } from "lucide-react";

export function Auth() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<"user" | "vendor" | "admin">("user");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isPendingVerification, setIsPendingVerification] = useState(false);
  const [logoBase64, setLogoBase64] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    shopName: "",
    mobileNumber: "",
    category: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
    description: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const setDemoCredentials = (targetRole: "admin" | "vendor" | "user") => {
    setRole(targetRole);
    setIsLogin(true);
    setError("");
    setSuccessMessage("");
    setIsPendingVerification(false);

    if (targetRole === "admin") {
      setFormData((prev) => ({
        ...prev,
        email: "admin@vendorconnect.com",
        password: "Admin@12345",
      }));
    } else if (targetRole === "vendor") {
      setFormData((prev) => ({
        ...prev,
        email: "raju@chaat.com",
        password: "Vendor@12345",
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        email: "customer@gmail.com",
        password: "User@12345",
      }));
    }
  };

  const validateForm = () => {
    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address.");
      return false;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return false;
    }

    if (!isLogin) {
      if (!formData.name.trim()) {
        setError("Name is required.");
        return false;
      }

      if (role === "vendor") {
        if (formData.password !== formData.confirmPassword) {
          setError("Passwords do not match.");
          return false;
        }

        const phoneDigits = formData.mobileNumber.replace(/\D/g, "");
        if (phoneDigits.length !== 10) {
          setError("Phone number must be exactly 10 digits.");
          return false;
        }

        if (!formData.shopName.trim()) {
          setError("Shop Name is required.");
          return false;
        }

        if (!formData.category) {
          setError("Please select a Business Category.");
          return false;
        }

        if (!formData.address.trim()) {
          setError("Address is required.");
          return false;
        }

        if (!formData.city.trim()) {
          setError("City is required.");
          return false;
        }

        if (!formData.state.trim()) {
          setError("State is required.");
          return false;
        }

        if (!formData.pinCode.trim()) {
          setError("PIN Code is required.");
          return false;
        }
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setError("");
    setSuccessMessage("");
    setIsPendingVerification(false);
    setIsLoading(true);

    try {
      const base = import.meta.env.VITE_API_URL || "http://localhost:5000";

      if (!isLogin) {
        // SIGNUP: Real API Call
        const res = await fetch(`${base}/api/auth/register`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            role,
            ...(role === "vendor" && {
              shopName: formData.shopName,
              mobileNumber: formData.mobileNumber,
              category: formData.category,
              address: formData.address,
              city: formData.city,
              state: formData.state,
              pinCode: formData.pinCode,
              logo: logoBase64,
              description: formData.description,
            }),
          }),
        });

        let data;
        const contentType = res.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
          data = await res.json();
        } else {
          const text = await res.text();
          throw new Error(`Server returned non-JSON response: ${text.slice(0, 100)}`);
        }

        if (!res.ok) {
          throw new Error(data.message || "Registration failed");
        }

        if (role === "vendor" || data.isPending) {
          setIsPendingVerification(true);
          setSuccessMessage(
            "Vendor application submitted successfully! Your account is now pending Admin Verification before you can log in.",
          );
        } else {
          setSuccessMessage(
            "Account created successfully! Please log in with your credentials.",
          );
        }

        setFormData({
          name: "",
          email: formData.email, // keep email for easier login
          password: "",
          confirmPassword: "",
          shopName: "",
          mobileNumber: "",
          category: "",
          address: "",
          city: "",
          state: "",
          pinCode: "",
          description: "",
        });
        setLogoBase64("");
        setIsLogin(true);
        return;
      }

      // LOGIN: Real API Call
      const res = await fetch(`${base}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          role,
        }),
      });

      let data;
      const contentType = res.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text();
        throw new Error(`Server returned non-JSON response: ${text.slice(0, 100)}`);
      }

      if (!res.ok) {
        if (res.status === 403 && data.status === "Pending") {
          setIsPendingVerification(true);
          throw new Error(data.message || "Your vendor application is pending verification by the admin.");
        }
        throw new Error(data.message || "Invalid email or password");
      }

      // Store persistent token and user profile in localStorage
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("userRole", data.role);
      localStorage.setItem("userName", data.name || "");
      localStorage.setItem("userEmail", data.email || formData.email || "");
      if (data.vendor) {
        localStorage.setItem("vendorId", data.vendor._id);
        localStorage.setItem("vendorName", data.vendor.shopName || "");
      }

      if (data.role === "vendor") navigate("/vendor-dashboard");
      else if (data.role === "admin") navigate("/admin-dashboard");
      else navigate("/user-dashboard");
    } catch (err: unknown) {
      if (import.meta.env.DEV) {
        console.error("Auth error:", err);
      }
      if (err instanceof Error) setError(err.message);
      else setError(String(err) || "An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const roles = [
    { id: "user", icon: User, label: "User / Diner" },
    { id: "vendor", icon: Store, label: "Vendor Partner" },
    { id: "admin", icon: ShieldBan, label: "Admin Portal" },
  ] as const;

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div
        className={`w-full transition-all duration-350 ease-in-out animate-in fade-in slide-in-from-bottom-4 duration-500 ${
          !isLogin && role === "vendor" ? "max-w-2xl" : "max-w-md"
        }`}
      >
        <div className="flex justify-center mb-6">
          <div className="bg-gradient-to-tr from-indigo-600 to-purple-600 p-3 rounded-2xl shadow-lg shadow-indigo-500/20">
            <Store className="h-8 w-8 text-white" />
          </div>
        </div>

        <Card className="dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_8px_30px_rgb(0,0,0,0.08)] backdrop-blur-sm">
          <CardHeader className="space-y-2 text-center pb-4">
            <CardTitle className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {isLogin ? "Welcome back" : role === "vendor" ? "Vendor Registration" : "Create an account"}
            </CardTitle>
            <CardDescription className="text-sm text-slate-500 dark:text-slate-400">
              {isLogin
                ? "Enter your credentials to access your portal"
                : role === "vendor"
                ? "Submit your street food stall application for Admin verification"
                : "Join VendorConnect to discover nearby street food stalls"}
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-5">
              {/* Role Selection */}
              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Select Account Role
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {roles.map(({ id, icon: Icon, label }) => (
                    <button
                      key={id}
                      type="button"
                      disabled={isLoading}
                      onClick={() => {
                        setRole(id);
                        setError("");
                        setSuccessMessage("");
                        setIsPendingVerification(false);
                        setLogoBase64("");
                        setFormData({
                          name: "",
                          email: "",
                          password: "",
                          confirmPassword: "",
                          shopName: "",
                          mobileNumber: "",
                          category: "",
                          address: "",
                          city: "",
                          state: "",
                          pinCode: "",
                          description: "",
                        });
                        if (id === "admin") {
                          setIsLogin(true);
                        }
                      }}
                      className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all duration-200 ${
                        role === id
                          ? "border-indigo-600 bg-indigo-50/70 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 ring-2 ring-indigo-500/20 font-semibold"
                          : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-700"
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5 mb-1.5" />
                      <span className="text-xs">{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Vendor Registration Fields */}
              {!isLogin && role === "vendor" ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      name="shopName"
                      label="Stall / Shop Name *"
                      placeholder="e.g. Raju Chaat Corner"
                      value={formData.shopName}
                      onChange={handleChange}
                      disabled={isLoading}
                      required
                    />
                    <Input
                      name="name"
                      label="Owner / Vendor Name *"
                      placeholder="e.g. Raju Sharma"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={isLoading}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      name="email"
                      label="Email Address *"
                      type="email"
                      placeholder="raju@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      disabled={isLoading}
                      required
                      autoComplete="username"
                    />
                    <Input
                      name="mobileNumber"
                      label="Mobile Number (10 Digits) *"
                      type="tel"
                      placeholder="9876543210"
                      value={formData.mobileNumber}
                      onChange={handleChange}
                      disabled={isLoading}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      name="password"
                      label="Password *"
                      type="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      disabled={isLoading}
                      required
                      autoComplete="new-password"
                    />
                    <Input
                      name="confirmPassword"
                      label="Confirm Password *"
                      type="password"
                      placeholder="••••••••"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      disabled={isLoading}
                      required
                      autoComplete="new-password"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                    <div className="flex flex-col gap-1.5 w-full">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Business Category *
                      </label>
                      <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        disabled={isLoading}
                        required
                        className="flex h-11 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent shadow-sm dark:bg-slate-950 dark:border-slate-800 dark:text-slate-100"
                      >
                        <option value="">Select Category</option>
                        <option value="Snacks">Snacks & Street Food</option>
                        <option value="Vegetables">Vegetables & Fruits</option>
                        <option value="Tea & Coffee">Tea & Coffee (Chai)</option>
                        <option value="Food">Meals & Fast Food</option>
                        <option value="Bakery">Bakery & Sweets</option>
                        <option value="Beverages">Fresh Juices & Beverages</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5 w-full">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                        Shop Logo / Banner
                      </label>
                      <div className="flex items-center gap-3">
                        <label
                          className={`flex h-11 items-center justify-center px-4 border border-slate-200 rounded-xl text-sm font-medium transition-colors bg-white hover:bg-slate-50 cursor-pointer shadow-sm dark:bg-slate-950 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-900 w-full ${
                            isLoading ? "opacity-50 pointer-events-none" : ""
                          }`}
                        >
                          <Upload className="h-4 w-4 mr-2 text-slate-500" />
                          {logoBase64 ? "Change Image" : "Upload Image"}
                          <input
                            type="file"
                            accept="image/*"
                            disabled={isLoading}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                if (!file.type.startsWith("image/")) {
                                  setError("Please upload a valid image file.");
                                  return;
                                }
                                if (file.size > 5 * 1024 * 1024) {
                                  setError("Image size must be less than 5MB.");
                                  return;
                                }
                                setError("");
                                const reader = new FileReader();
                                reader.onloadend = () => {
                                  setLogoBase64(reader.result as string);
                                };
                                reader.readAsDataURL(file);
                              }
                            }}
                            className="hidden"
                          />
                        </label>
                        {logoBase64 && (
                          <div className="h-11 w-11 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 flex-shrink-0">
                            <img src={logoBase64} alt="Preview" className="h-full w-full object-cover" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <Input
                    name="address"
                    label="Stall Location Address *"
                    placeholder="e.g. Sector 14 Market, Opposite Metro Gate 2"
                    value={formData.address}
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      name="city"
                      label="City *"
                      placeholder="e.g. New Delhi"
                      value={formData.city}
                      onChange={handleChange}
                      disabled={isLoading}
                      required
                    />
                    <Input
                      name="state"
                      label="State *"
                      placeholder="e.g. Delhi"
                      value={formData.state}
                      onChange={handleChange}
                      disabled={isLoading}
                      required
                    />
                    <Input
                      name="pinCode"
                      label="PIN Code *"
                      placeholder="e.g. 110001"
                      value={formData.pinCode}
                      onChange={handleChange}
                      disabled={isLoading}
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Short Description / Specialties
                    </label>
                    <textarea
                      name="description"
                      placeholder="Tell customers about your dishes and fresh specialties..."
                      value={formData.description}
                      onChange={handleChange}
                      disabled={isLoading}
                      className="flex w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[80px] resize-none shadow-sm"
                    />
                  </div>
                </>
              ) : (
                <>
                  {!isLogin && (
                    <Input
                      name="name"
                      label="Full Name *"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={isLoading}
                      required
                    />
                  )}

                  <Input
                    name="email"
                    label="Email Address *"
                    type="email"
                    placeholder="name@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                    autoComplete="username"
                  />
                  <Input
                    name="password"
                    label="Password *"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={handleChange}
                    disabled={isLoading}
                    required
                    autoComplete={isLogin ? "current-password" : "new-password"}
                  />
                </>
              )}

              {/* Status & Error Alerts */}
              {isPendingVerification && (
                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-start gap-3 text-amber-800 dark:text-amber-300 animate-in fade-in">
                  <Clock className="h-5 w-5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                  <div className="text-xs space-y-1">
                    <p className="font-bold text-sm">Application Pending Admin Verification</p>
                    <p className="leading-relaxed">
                      Your vendor profile has been submitted and is awaiting verification by the Admin. Once verified, you will be able to log in and manage your shop.
                    </p>
                  </div>
                </div>
              )}

              {successMessage && !isPendingVerification && (
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center gap-3 text-emerald-800 dark:text-emerald-300 text-sm font-medium animate-in fade-in">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{successMessage}</span>
                </div>
              )}

              {error && (
                <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-start gap-3 text-rose-800 dark:text-rose-300 text-sm animate-in fade-in">
                  <AlertCircle className="h-5 w-5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
                  <span>{error}</span>
                </div>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-4 mt-2">
              <Button type="submit" disabled={isLoading} className="w-full h-11 text-base font-semibold shadow-lg shadow-indigo-500/25">
                {isLoading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    {isLogin ? "Signing in..." : "Submitting Application..."}
                  </span>
                ) : isLogin ? (
                  "Sign in to Dashboard"
                ) : role === "vendor" ? (
                  "Submit Vendor Application"
                ) : (
                  "Create Account"
                )}
              </Button>

              {role !== "admin" && (
                <div className="text-center text-sm text-slate-500 dark:text-slate-400">
                  {isLogin ? "Don't have an account? " : "Already registered? "}
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => {
                      setIsLogin(!isLogin);
                      setError("");
                      setSuccessMessage("");
                      setIsPendingVerification(false);
                      setLogoBase64("");
                      setFormData({
                        name: "",
                        email: "",
                        password: "",
                        confirmPassword: "",
                        shopName: "",
                        mobileNumber: "",
                        category: "",
                        address: "",
                        city: "",
                        state: "",
                        pinCode: "",
                        description: "",
                      });
                    }}
                    className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline transition-all disabled:opacity-50 ml-1"
                  >
                    {isLogin ? (role === "vendor" ? "Register as Vendor" : "Sign up") : "Log in"}
                  </button>
                </div>
              )}
            </CardFooter>
          </form>
        </Card>

        {/* Demo Fast Login Helper */}
        <div className="mt-6 p-4 rounded-2xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200 mb-2.5">
            <KeyRound className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Quick Test Accounts:</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setDemoCredentials("admin")}
              className="px-2.5 py-1.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-left transition-all hover:-translate-y-0.5"
            >
              <div className="font-bold text-slate-900 dark:text-white">Admin</div>
              <div className="text-[10px] text-slate-500 truncate">admin@vendorconnect.com</div>
            </button>
            <button
              type="button"
              onClick={() => setDemoCredentials("vendor")}
              className="px-2.5 py-1.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-left transition-all hover:-translate-y-0.5"
            >
              <div className="font-bold text-slate-900 dark:text-white">Vendor</div>
              <div className="text-[10px] text-slate-500 truncate">raju@chaat.com</div>
            </button>
            <button
              type="button"
              onClick={() => setDemoCredentials("user")}
              className="px-2.5 py-1.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-indigo-500 text-left transition-all hover:-translate-y-0.5"
            >
              <div className="font-bold text-slate-900 dark:text-white">User / Diner</div>
              <div className="text-[10px] text-slate-500 truncate">customer@gmail.com</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

