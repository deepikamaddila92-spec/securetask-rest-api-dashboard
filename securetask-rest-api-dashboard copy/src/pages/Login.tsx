import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.js";
import { Shield, Eye, EyeOff, AlertCircle, ArrowRight } from "lucide-react";

export const Login: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [successText, setSuccessText] = useState<string | null>(null);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);
    setSuccessText(null);

    // Clientside validations
    if (!email.trim() || !password.trim()) {
      setErrorText("Please fill out all credential fields.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email, password);
      setSuccessText("Authentication success! Initiating system console...");
      setTimeout(() => {
        navigate("/");
      }, 1000);
    } catch (err: any) {
      console.error("Login failure:", err);
      const errMsg = err.response?.data?.message || "Invalid credentials. Try again.";
      setErrorText(errMsg);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-slate-100">
      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-xl overflow-hidden p-8">
        
        {/* Header Title branding */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="p-3 bg-gradient-to-tr from-cyan-500 to-indigo-600 rounded-xl text-white shadow-lg shadow-cyan-500/20 mb-3">
            <Shield className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="font-sans font-bold text-2xl tracking-tight text-slate-50">
            Welcome Back
          </h2>
          <p className="text-sm text-slate-400 mt-1.5 max-w-sm">
            Access secure REST console and RBAC task dashboards
          </p>
        </div>

        {/* Error and Success banners */}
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

        {/* Login Form */}
        <form onSubmit={handleFormSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
              Registered Email Address
            </label>
            <input
              id="login-email-input"
              type="email"
              required
              placeholder="e.g. dev@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 font-medium transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400 mb-2">
              Access Password
            </label>
            <div className="relative">
              <input
                id="login-password-input"
                type={showPassword ? "text" : "password"}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyan-500 pr-11 font-medium transition-all"
              />
              <button
                id="login-toggle-password-view"
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-slate-500 hover:text-slate-300 transition-all cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            id="login-form-submit"
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white rounded-lg text-sm font-semibold hover:opacity-95 shadow-md shadow-cyan-500/10 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Authenticating...
              </span>
            ) : (
              <>
                Unlock Console <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Accounts Quick Pill */}
        <div className="mt-6 pt-5 border-t border-slate-800/80">
          <p className="text-[11px] font-mono font-medium text-slate-500 uppercase tracking-wider text-center">
            Reviewer Demo Sandbox Accounts
          </p>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <button
              id="autofill-admin-account"
              type="button"
              onClick={() => {
                setEmail("admin@example.com");
                setPassword("password123");
              }}
              className="px-3 py-2 rounded-lg bg-slate-950 bg-slate-950 text-[11px] font-mono text-left border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900/30 transition-all text-slate-300"
            >
              <span className="block text-rose-400 font-bold">Admin Level</span>
              admin@example.com
            </button>
            <button
              id="autofill-user-account"
              type="button"
              onClick={() => {
                setEmail("user@example.com");
                setPassword("password123");
              }}
              className="px-3 py-2 rounded-lg bg-slate-950 text-[11px] font-mono text-left border border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900/30 transition-all text-slate-300"
            >
              <span className="block text-cyan-400 font-bold">Standard User</span>
              user@example.com
            </button>
          </div>
        </div>

        {/* Switch Page */}
        <div className="mt-6 text-center">
          <p className="text-xs text-slate-500 font-light">
            Don't have an operating account?{" "}
            <Link
              id="navigate-to-register-page"
              to="/register"
              className="text-cyan-400 font-semibold hover:underline"
            >
              Register here
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};
