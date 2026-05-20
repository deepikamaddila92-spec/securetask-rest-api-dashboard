import React from "react";
import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, CheckSquare, FileText, LogOut, Shield, Database } from "lucide-react";
import { useAuth } from "../context/AuthContext.js";

interface SidebarProps {
  onMobileClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onMobileClose }) => {
  const { user, logout, dbMode } = useAuth();
  const location = useLocation();

  const links = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Tasks Manager", path: "/tasks", icon: CheckSquare },
  ];

  const handleLinkClick = () => {
    if (onMobileClose) onMobileClose();
  };

  const isFallbackMode = dbMode.includes("In-Memory");

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col h-screen text-slate-100 shrink-0">
      {/* Brand logo header */}
      <div className="p-6 border-b border-slate-800 flex items-center gap-3">
        <div className="p-2 bg-gradient-to-tr from-cyan-500 to-indigo-600 rounded-lg text-white shadow-md shadow-cyan-500/20">
          <Shield id="logo-icon" className="w-[18px] h-[18px]" />
        </div>
        <div>
          <h1 className="font-sans font-bold text-md tracking-tight leading-none text-slate-50">
            SecureTask
          </h1>
          <span className="text-[10px] font-mono text-cyan-400 tracking-wider uppercase font-medium">
            RBAC v1.0 Enterprise
          </span>
        </div>
      </div>

      {/* Nav Link Lists */}
      <nav className="flex-1 p-4 space-y-1.5 focus:outline-none">
        {links.map((link) => {
          const IconComponent = link.icon;
          const isActive = location.pathname === link.path;

          return (
            <Link
              id={`nav-link-${link.name.toLowerCase().replace(" ", "-")}`}
              key={link.path}
              to={link.path}
              onClick={handleLinkClick}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? "bg-slate-800 text-cyan-400 border-l-2 border-cyan-400 shadow-sm"
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
              }`}
            >
              <IconComponent className="w-[18px] h-[18px]" />
              {link.name}
            </Link>
          );
        })}

        {/* Dynamic link to the Express-rendered interactive Swagger Specs */}
        <a
          id="nav-link-swagger-docs"
          href="/api/v1/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 transition-all"
        >
          <FileText className="w-[18px] h-[18px]" />
          <span>REST API Blueprint</span>
        </a>
      </nav>

      {/* Database Diagnostic Status Alert */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-900/50 border border-slate-800/80">
          <Database className={`w-4 h-4 mt-0.5 ${isFallbackMode ? "text-amber-500" : "text-green-500"}`} />
          <div className="flex-1 min-w-0">
            <span className="block text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider">
              System Core Storage
            </span>
            <p className="text-[11px] leading-tight text-slate-300 font-medium truncate mt-0.5" title={dbMode}>
              {dbMode}
            </p>
          </div>
        </div>
      </div>

      {/* User Context Footer panel */}
      {user && (
        <div className="p-4 border-t border-slate-800 bg-slate-950/65 flex items-center justify-between gap-2.5">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold truncate text-slate-200 leading-none">
                {user.name}
              </p>
              <span
                className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-wider ${
                  user.role === "admin"
                    ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    : "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                }`}
              >
                {user.role}
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate mt-1">
              {user.email}
            </p>
          </div>

          <button
            id="action-sidebar-logout"
            onClick={logout}
            title="Log Out Securely"
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-rose-400 transition-all cursor-pointer"
          >
            <LogOut className="w-[18px] h-[18px]" />
          </button>
        </div>
      )}
    </aside>
  );
};
