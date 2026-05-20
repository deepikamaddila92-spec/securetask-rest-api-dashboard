import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { Shield, Eye, EyeOff, AlertCircle, Sparkles } from "lucide-react";

export const Register: React.FC = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"admin" | "user">("user");
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [successText, setSuccessText] = useState<string | null>(null);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    setSuccessText(null);

    // Dynamic checks
    if (!name.trim() || !email.trim() || !password.trim()) {
      setErrorText("Please fill out all registration fields.");
      return;
    }

    if (password.length < 6) {
      setErrorText("Password must contain at least 6 characters.");
      return;
    }

    setIsSubmitting(true);
    try {
      await register(name, email, password, role);
      setSuccessText("Profile registered successfully! Unlocking your dashboard console...");
      setTimeout(() => {
        navigate("/");
      }, 1000);
    } catch (err: any) {
      console.error("Registration fail:", err);
      const errMsg = err.response?.data?.message || "Email address is already in use.";
      setErrorText(errMsg);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-100">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden p-8">
        
        {/* Branding header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="p-3 bg-gradient-to-tr from-cyan-500 to-indigo-600 rounded-xl text-white shadow-lg shadow-cyan-500/20 mb-3">
            <Shield className="w-6 h-6" />
          </div>
          <h2 className="font-sans font-bold text-2xl tracking-tight text-slate-50">
            Create Security Identity
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-sm">
            Configure passwords, name indices, and select RBAC level
          </p>
        </div>

        {/* Dynamic Alerts */}
        {errorText && (
          <div className="mb-6 p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="font-medium leading-normal">{errorText}</p>
          </div>
        )}

        {successText && (
          <div className="mb-6 p-3.5 bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg text-xs font-semibold">
            {successText}
          </div>
        )}

        {/* Action Form */}
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Full Profile Name
            </label>
            <input
              id="register-name-input"
              type="text"
              required
              placeholder="e.g. Alex Mercer"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-medium transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Secure Email Address
            </label>
            <input
              id="register-email-input"
              type="email"
              required
              placeholder="e.g. alex@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-medium transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Account Password (Min 6 chars)
            </label>
            <div className="relative">
              <input
                id="register-password-input"
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 pr-11 font-medium transition-all"
              />
              <button
                id="register-toggle-password-view"
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-slate-500 hover:text-slate-300 transition-all cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* RBAC ROLES LEVEL TRIGGER */}
          <div>
            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
              Select Role Clearance Level
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                id="select-role-user"
                type="button"
                onClick={() => setRole("user")}
                className={`py-2 px-3.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-2 ${
                  role === "user"
                    ? "bg-cyan-500/10 border-cyan-500/60 text-cyan-400 shadow-sm shadow-cyan-500/5 font-bold"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                Standard (User)
              </button>
              <button
                id="select-role-admin"
                type="button"
                onClick={() => setRole("admin")}
                className={`py-2 px-3.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all flex items-center justify-center gap-2 ${
                  role === "admin"
                    ? "bg-rose-500/10 border-rose-500/60 text-rose-400 shadow-sm shadow-rose-500/5 font-bold"
                    : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 uppercase" /> Admin
              </button>
            </div>
            <p className="text-[10px] text-slate-500 font-mono mt-1.5 leading-tight">
              {role === "admin"
                ? "💡 Admins hold omnibus clearances — they can view, edit, and delete ALL tasks created by other users."
                : "💡 Standard users can create, finish, and manage ONLY tasks created by their own profiles."}
            </p>
          </div>

          <button
            id="register-form-submit"
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white rounded-lg text-sm font-semibold hover:opacity-95 shadow-md shadow-cyan-500/10 transition-all cursor-pointer flex items-center justify-center"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Creating Account...
              </span>
            ) : (
              "Initialize Account Console"
            )}
          </button>
        </form>

        {/* Switch Page */}
        <div className="mt-6 text-center">
          <p className="text-xs text-slate-500 font-light">
            Already have an operating account?{" "}
            <Link
              id="navigate-to-login-page"
              to="/login"
              className="text-cyan-400 font-semibold hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};
