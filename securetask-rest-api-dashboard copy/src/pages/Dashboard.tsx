import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { LayoutDashboard, CheckSquare, Clock, ShieldAlert, BookOpen, ArrowRight, UserCheck, AlertTriangle } from "lucide-react";
import { Navbar } from "../components/Navbar.js";
import { StatCard } from "../components/StatCard.js";
import { useAuth } from "../context/AuthContext.js";
import API from "../api/client.js";
import { Task } from "../types.js";

export const Dashboard: React.FC = () => {
  const { user, dbMode } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch all tasks matching current role to populate metrics
  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await API.get("/tasks");
        if (response.data && response.data.data && response.data.data.tasks) {
          setTasks(response.data.data.tasks);
        }
      } catch (err) {
        console.error("Failed to query task metrics:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  // Compute stats
  const totalCount = tasks.length;
  const completedCount = tasks.filter((t) => t.status === "completed").length;
  const pendingCount = tasks.filter((t) => t.status === "pending").length;
  const completionPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const isFallbackMode = dbMode.includes("In-Memory");

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-100 min-h-screen">
      <Navbar title="Dashboard Executive Summary" />

      {/* Primary Scrollbody */}
      <main className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
        
        {/* Dynamic Database Mode notice system */}
        {isFallbackMode && (
          <div className="p-4 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl flex items-start gap-3 shadow-md">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="flex-1 font-sans text-xs">
              <span className="font-bold block text-sm">Preview Connection Notice</span>
              <p className="mt-1 leading-normal text-slate-300">
                The full-stack server is running with <strong className="text-amber-400">In-Memory Sandboxed Datastorage</strong> fallback because no live database credentials were set in the environment. This makes the REST endpoints immediately play-ready and fully functional!
              </p>
              <div className="mt-3 flex items-center gap-4">
                <span className="block text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                  To bind MongoDB Atlas:
                </span>
                <p className="text-[10px] font-mono select-all text-slate-400 bg-slate-950 px-2 py-0.5 rounded leading-none">
                  Set MONGODB_URI in settings env
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-6 rounded-xl bg-slate-900 border border-slate-800 shadow-sm relative overflow-hidden bg-gradient-to-r from-slate-900 to-slate-950">
          <div className="absolute right-0 bottom-0 pr-10 opacity-5 pointer-events-none">
            <LayoutDashboard className="w-64 h-64 border-none" />
          </div>
          <div className="space-y-1 z-10">
            <h1 className="text-xl lg:text-2xl font-bold font-sans tracking-tight text-slate-50">
              Welcome back, {user?.name}!
            </h1>
            <p className="text-xs text-slate-400 font-medium tracking-tight">
              Access level: <span className="text-cyan-400 font-mono capitalize">{user?.role} clearance</span>. Audit scope maps tasks securely.
            </p>
          </div>
          <div className="z-10 shrink-0">
            <Link
              id="dashboard-cta-tasks"
              to="/tasks"
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-cyan-500 text-white font-semibold text-xs hover:bg-cyan-600 shadow-lg shadow-cyan-500/15 transition-all cursor-pointer"
            >
              Configure Tasks <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Dynamic Metric StatCards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <StatCard
            title="Total Assigned Tasks"
            value={loading ? 0 : totalCount}
            icon={CheckSquare}
            colorClass="text-indigo-400 bg-indigo-400/10 border-indigo-500/20"
            badgeContent={user?.role === "admin" ? "All users aggregated" : "Personal collection"}
            badgeColorClass={user?.role === "admin" ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" : "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"}
          />
          <StatCard
            title="Completed Sprints"
            value={loading ? 0 : completedCount}
            icon={UserCheck}
            colorClass="text-green-400 bg-green-400/10 border-green-500/20"
            badgeContent={`${completionPercentage}% ratio`}
            badgeColorClass="bg-green-500/10 text-green-400 border border-green-500/20"
          />
          <StatCard
            title="Schedules Pending"
            value={loading ? 0 : pendingCount}
            icon={Clock}
            colorClass="text-amber-400 bg-amber-400/10 border-amber-500/20"
            badgeContent="Actions required"
            badgeColorClass="bg-amber-500/10 text-amber-400 border border-amber-500/20"
          />
        </div>

        {/* Progress ratio tracker slider bar */}
        {!loading && totalCount > 0 && (
          <div className="p-6 rounded-xl bg-slate-900 border border-slate-800 shadow-sm space-y-4">
            <div className="flex justify-between items-center text-xs">
              <span className="font-mono text-slate-400 uppercase tracking-widest font-bold">
                Task completion index progress
              </span>
              <span className="font-mono font-extrabold text-cyan-400">
                {completionPercentage}% Standard Ratio
              </span>
            </div>
            <div className="h-2 bg-slate-950 w-full rounded-full overflow-hidden border border-slate-800/80">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full transition-all duration-500"
                style={{ width: `${completionPercentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Two Column Grid layout details list */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Column 1: Workspace Clearances & Rules details */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-500" /> RBAC Clearance Mandates
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                Under active clearance protocols, your profile role handles routing scopes:
              </p>
              
              <div className="space-y-2.5">
                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-950 border border-slate-800/80">
                  <div className="p-1 rounded bg-slate-900 text-slate-500 mt-0.5">
                    <span className="font-mono text-[10px] font-bold">U.0</span>
                  </div>
                  <div>
                    <span className="font-semibold text-xs block text-slate-200">
                      Standard User Clearances
                    </span>
                    <p className="text-[11px] leading-relaxed text-slate-400 mt-1">
                      Enforces profile silos. Users can create, inspect, update status, and destroy only records where their profile matches creator indices.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-950 border border-slate-800/80">
                  <div className="p-1 rounded bg-slate-900 text-rose-400/80 mt-0.5">
                    <span className="font-mono text-[10px] font-bold">A.1</span>
                  </div>
                  <div>
                    <span className="font-semibold text-xs block text-slate-200 flex items-center gap-1.5">
                      Admin Omnibus Scope <span className="text-[9px] px-1 py-0.5 bg-rose-500/15 text-rose-400 rounded-md font-mono font-bold tracking-wider leading-none">System Master</span>
                    </span>
                    <p className="text-[11px] leading-relaxed text-slate-400 mt-1">
                      Overrides ownership restrictions on all routes. Standard users' tasks are aggregated beautifully, displaying creator metadata labels on the Task List.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/80 text-xs text-slate-500 font-mono flex justify-between items-center">
              <span>Authority Shield Standard V1</span>
              <span>Active Encryption</span>
            </div>
          </div>

          {/* Column 2: System API Specification Guide quick links */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-500" /> Rest specifications overview
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed font-light">
                SecureTask integrates native, redressed Swagger OpenAPI endpoint mapping at <code>/api/v1/docs</code>:
              </p>

              <div className="border border-slate-800/80 rounded-lg overflow-hidden text-xs">
                <div className="grid grid-cols-3 p-2 border-b border-slate-800 bg-slate-950 hover:bg-slate-900/40 font-mono">
                  <span className="text-blue-400 font-bold">POST</span>
                  <span className="col-span-2 text-slate-300">/api/v1/auth/login</span>
                </div>
                <div className="grid grid-cols-3 p-2 border-b border-slate-800 bg-slate-950 hover:bg-slate-900/40 font-mono">
                  <span className="text-green-400 font-bold">GET</span>
                  <span className="col-span-2 text-slate-300">/api/v1/tasks</span>
                </div>
                <div className="grid grid-cols-3 p-2 bg-slate-950 hover:bg-slate-900/40 font-mono">
                  <span className="text-amber-500 font-bold">PUT</span>
                  <span className="col-span-2 text-slate-300">/api/v1/tasks/:id</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800/80">
              <a
                id="dashboard-swagger-docs-trigger"
                href="/api/v1/docs"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-between text-xs px-4 py-2.5 rounded-lg border border-slate-800 hover:border-cyan-500 hover:bg-slate-950 transition-all text-slate-300 font-semibold"
              >
                <span>Launch Interactive Swagger API Specs</span>
                <ArrowRight className="w-4 h-4 text-cyan-400" />
              </a>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
};
