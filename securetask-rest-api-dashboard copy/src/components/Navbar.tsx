import React, { useState, useEffect } from "react";
import { User, Shield, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext.js";

interface NavbarProps {
  title: string;
  onMobileOpen?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ title, onMobileOpen }) => {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState("");

  // Running Active UTC clock
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      const stringTime = date.toISOString().replace("T", " ").substring(0, 19) + " UTC";
      setCurrentTime(stringTime);
    };

    updateTime();
    const inv = setInterval(updateTime, 1000);
    return () => clearInterval(inv);
  }, []);

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/60 backdrop-blur-md px-6 flex items-center justify-between z-10 text-slate-200 shrink-0">
      {/* Page Title & Mobile Toggle menu */}
      <div className="flex items-center gap-3">
        {onMobileOpen && (
          <button
            id="mobile-drawer-toggle"
            onClick={onMobileOpen}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-100 transition-all cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <h2 className="text-base font-bold font-sans tracking-tight text-slate-50">
          {title}
        </h2>
      </div>

      {/* UTC Clock & Profiler Meta */}
      <div className="flex items-center gap-6">
        {/* Real-time precision timestamp bar */}
        <div className="hidden lg:flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
          <span className="font-mono text-[11px] font-medium text-slate-400 select-all" title="System synchrony local clock">
            {currentTime}
          </span>
        </div>

        {/* User Identity profile mini-pill */}
        {user && (
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-800/40 border border-slate-800 select-none">
            <div className="p-1 rounded-full bg-slate-800 text-cyan-400">
              <User className="w-3.5 h-3.5" />
            </div>
            <div className="text-left font-sans">
              <p className="text-xs font-semibold text-slate-200 leading-none">
                {user.name}
              </p>
              <span className="text-[10px] text-slate-500 font-medium capitalize mt-0.5 block leading-none">
                {user.role} workspace
              </span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
