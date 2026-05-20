import React, { useState, useEffect } from "react";
import { Plus, Trash, Edit2, CheckSquare, Clock, Shield, AlertCircle, FileEdit, Check, ArrowLeft, RefreshCw, Eye } from "lucide-react";
import { Navbar } from "../components/Navbar.js";
import { useAuth } from "../context/AuthContext.js";
import API from "../api/client.js";
import { Task } from "../types.js";

export const Tasks: React.FC = () => {
  const { user } = useAuth();
  
  // States
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Errors and Toasts
  const [errorText, setErrorText] = useState<string | null>(null);
  const [toastText, setToastText] = useState<string | null>(null);

  // Creation State parameters
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  // Edit modal / Panel State parameters
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editStatus, setEditStatus] = useState<"pending" | "completed">("pending");
  const [isUpdating, setIsUpdating] = useState(false);

  // Filter Tasks by status
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "completed">("all");

  const showToast = (msg: string) => {
    setToastText(msg);
    setTimeout(() => {
      setToastText(null);
    }, 4000);
  };

  // Query Backend records
  const fetchTasks = async () => {
    setLoading(true);
    setErrorText(null);
    try {
      const response = await API.get("/tasks");
      if (response.data && response.data.data && response.data.data.tasks) {
        setTasks(response.data.data.tasks);
      }
    } catch (err: any) {
      console.error("Query task records fail:", err);
      setErrorText(err.response?.data?.message || "Failed to retrieve scheduled records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // Create task operation
  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);

    if (!title.trim()) {
      setErrorText("Task title is required.");
      return;
    }

    setIsCreating(true);
    try {
      const response = await API.post("/tasks", {
        title,
        description,
        status: "pending",
      });

      if (response.data && response.data.data && response.data.data.task) {
        // Prepend new record to task list state
        setTasks((prev) => [response.data.data.task, ...prev]);
        setTitle("");
        setDescription("");
        showToast("Task scheduled successfully!");
      }
    } catch (err: any) {
      console.error("Task build fail:", err);
      setErrorText(err.response?.data?.message || "Failed to finalize task creation.");
    } finally {
      setIsCreating(false);
    }
  };

  // Toggle task status inline (Completed <-> Pending)
  const toggleStatus = async (task: Task) => {
    const nextStatus = task.status === "completed" ? "pending" : "completed";
    try {
      const response = await API.put(`/tasks/${task._id}`, {
        status: nextStatus,
      });

      if (response.data && response.data.data && response.data.data.task) {
        setTasks((prev) =>
          prev.map((t) => (t._id === task._id ? response.data.data.task : t))
        );
        showToast(`Task status toggled to '${nextStatus}'`);
      }
    } catch (err: any) {
      console.error("Status check trigger fail:", err);
      setErrorText(err.response?.data?.message || "Failed to alter status.");
    }
  };

  // Load Task parameters into update buffer
  const startEditing = (task: Task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDescription(task.description);
    setEditStatus(task.status);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Update operation
  const handleUpdateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    setErrorText(null);

    if (!editTitle.trim()) {
      setErrorText("Task title cannot be empty.");
      return;
    }

    setIsUpdating(true);
    try {
      const response = await API.put(`/tasks/${editingTask._id}`, {
        title: editTitle,
        description: editDescription,
        status: editStatus,
      });

      if (response.data && response.data.data && response.data.data.task) {
        setTasks((prev) =>
          prev.map((t) => (t._id === editingTask._id ? response.data.data.task : t))
        );
        setEditingTask(null);
        showToast("Task parameters updated.");
      }
    } catch (err: any) {
      console.error("Update task fail:", err);
      setErrorText(err.response?.data?.message || "Failed to submit updates.");
    } finally {
      setIsUpdating(false);
    }
  };

  // Delete operation
  const handleDeleteTask = async (taskId: string) => {
    if (!window.confirm("Are you sure you want to delete this task record? This is secure and irreversible.")) {
      return;
    }

    try {
      await API.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t._id !== taskId));
      showToast("Task record destroyed successfully.");
    } catch (err: any) {
      console.error("Delete task operation fail:", err);
      setErrorText(err.response?.data?.message || "Failed to complete destruction commands.");
    }
  };

  // Filter calculations
  const filteredTasks = tasks.filter((t) => {
    if (statusFilter === "all") return true;
    return t.status === statusFilter;
  });

  return (
    <div className="flex-1 flex flex-col bg-slate-950 text-slate-100 min-h-screen">
      <Navbar title="REST CRUD Tasks Manager" />

      {/* Main Container */}
      <main className="flex-1 overflow-y-auto p-6 lg:p-8 space-y-6 max-w-7xl w-full mx-auto">
        
        {/* Toast Notification HUD */}
        {toastText && (
          <div className="fixed top-20 right-6 bg-slate-900 border border-cyan-500/30 text-cyan-400 py-3 px-5 rounded-lg shadow-xl text-xs font-semibold flex items-center gap-2.5 z-40 transition-all">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
            {toastText}
          </div>
        )}

        {/* Global Error Notice */}
        {errorText && (
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              <span className="font-bold block text-sm">System Operations Error</span>
              <p className="mt-1 leading-normal text-slate-300">{errorText}</p>
            </div>
          </div>
        )}

        {/* Action Panel: Double column on desktop (Edit Form + Tasks list OR Create Form + Tasks list) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: FORM (Creation / Modification panels) */}
          <section className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm">
            {editingTask ? (
              /* UPDATE TASK FORM */
              <form onSubmit={handleUpdateTask} className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800/80">
                  <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                    <FileEdit className="w-4 h-4 text-cyan-400" /> Apply task updates
                  </h3>
                  <button
                    id="cancel-editing-mode"
                    type="button"
                    onClick={() => setEditingTask(null)}
                    className="text-[10px] bg-slate-800 text-slate-400 px-2 py-1 rounded hover:bg-slate-700 hover:text-slate-200 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Task Title Heading
                  </label>
                  <input
                    id="edit-task-title"
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Description parameters
                  </label>
                  <textarea
                    id="edit-task-desc"
                    rows={4}
                    value={editDescription}
                    onChange={(e) => setEditDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Task status index
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      id="edit-status-pending"
                      type="button"
                      onClick={() => setEditStatus("pending")}
                      className={`py-2 px-3 rounded-lg border text-[11px] font-bold cursor-pointer transition-all ${
                        editStatus === "pending"
                          ? "bg-amber-500/10 border-amber-500/60 text-amber-400"
                          : "bg-slate-950 border-slate-800 text-slate-500"
                      }`}
                    >
                      Pending Clock
                    </button>
                    <button
                      id="edit-status-completed"
                      type="button"
                      onClick={() => setEditStatus("completed")}
                      className={`py-2 px-3 rounded-lg border text-[11px] font-bold cursor-pointer transition-all ${
                        editStatus === "completed"
                          ? "bg-green-500/10 border-green-500/60 text-green-400"
                          : "bg-slate-950 border-slate-800 text-slate-500"
                      }`}
                    >
                      Completed
                    </button>
                  </div>
                </div>

                <button
                  id="submit-task-updates"
                  type="submit"
                  disabled={isUpdating}
                  className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white rounded-lg text-xs font-bold hover:opacity-95 transition-all cursor-pointer flex items-center justify-center placeholder-slate-50"
                >
                  {isUpdating ? "Saving modifications..." : "Apply system parameters"}
                </button>
              </form>
            ) : (
              /* CREATE TASK FORM */
              <form onSubmit={handleCreateTask} className="space-y-4">
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300 pb-3 border-b border-slate-800/80 flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-cyan-400" /> Catalog new task
                </h3>

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Task Title Heading
                  </label>
                  <input
                    id="create-task-title"
                    type="text"
                    required
                    placeholder="e.g. Test auth cookies"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-700 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    Description parameters
                  </label>
                  <textarea
                    id="create-task-desc"
                    rows={4}
                    placeholder="Provide specific notes and subgoals about this action item..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3.5 py-2.5 text-xs text-slate-100 placeholder-slate-700 focus:outline-none focus:border-cyan-500 resize-none"
                  />
                </div>

                <button
                  id="submit-create-task"
                  type="submit"
                  disabled={isCreating}
                  className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 text-white rounded-lg text-xs font-semibold hover:opacity-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-cyan-500/10"
                >
                  {isCreating ? "Adding task..." : "Initialize Task Index"}
                </button>
              </form>
            )}
          </section>

          {/* RIGHT: TASK DIRECTORY */}
          <section className="lg:col-span-8 space-y-4">
            
            {/* Direct controls, status filters */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="flex gap-2">
                {(["all", "pending", "completed"] as const).map((filter) => (
                  <button
                    id={`task-filter-${filter}`}
                    key={filter}
                    onClick={() => setStatusFilter(filter)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold leading-none capitalize cursor-pointer transition-all ${
                      statusFilter === filter
                        ? "bg-slate-800 text-cyan-400 border border-slate-700 shadow-sm"
                        : "text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {/* Refresh Database controls */}
                <button
                  id="refresh-tasks-collection"
                  onClick={fetchTasks}
                  className="p-1.5 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 rounded-lg border border-slate-800/80 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                  title="Query database triggers"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-cyan-400" : ""}`} />
                  Refresh
                </button>
              </div>
            </div>

            {/* Rendering task lists panels */}
            {loading ? (
              <div className="py-20 text-center space-y-3">
                <svg className="animate-spin h-6 w-6 text-cyan-500 mx-auto" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <p className="text-xs font-mono text-slate-500">Querying active task datastore...</p>
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="border border-slate-800 border-dashed rounded-xl py-12 px-6 text-center bg-slate-900/30">
                <CheckSquare className="w-8 h-8 text-slate-700 mx-auto mb-3" />
                <p className="text-sm font-semibold text-slate-300">No scheduled tasks found</p>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  There are no {statusFilter !== "all" ? `${statusFilter} ` : ""}tasks to display under active RBAC. Try scheduling a new item.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredTasks.map((task) => {
                  const isCompleted = task.status === "completed";
                  const creatorObj = typeof task.createdBy === "object" ? task.createdBy : null;
                  const creatorName = creatorObj ? creatorObj.name : "System";
                  const creatorRole = creatorObj ? creatorObj.role : "user";
                  
                  return (
                    <article
                      id={`task-card-${task._id}`}
                      key={task._id}
                      className={`p-4 bg-slate-905 border rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:border-slate-700/80 ${
                        isCompleted
                          ? "bg-slate-950/25 border-slate-900"
                          : "bg-slate-900 border-slate-800/80"
                      }`}
                    >
                      <div className="flex items-start gap-3.5 flex-1 min-w-0">
                        {/* Status Toggle Checkbox */}
                        <button
                          id={`toggle-task-${task._id}`}
                          onClick={() => toggleStatus(task)}
                          className={`mt-0.5 p-1 rounded border shrink-0 transition-all cursor-pointer ${
                            isCompleted
                              ? "bg-green-500/10 border-green-500/40 text-green-400"
                              : "bg-slate-950 border-slate-800 text-transparent hover:border-slate-600"
                          }`}
                          title={isCompleted ? "Mark pending" : "Mark completed"}
                        >
                          <Check className="w-3.5 h-3.5 font-extrabold stroke-[3px]" />
                        </button>

                        <div className="space-y-1 flex-1 min-w-0">
                          <h4 className={`text-sm font-semibold leading-tight text-slate-200 transition-all truncate ${
                            isCompleted ? "line-through text-slate-500" : ""
                          }`}>
                            {task.title}
                          </h4>
                          {task.description && (
                            <p className="text-xs text-slate-400 leading-normal line-clamp-2">
                              {task.description}
                            </p>
                          )}

                          {/* Dynamic creator labels and badges (especially for Administrators) */}
                          <div className="flex flex-wrap items-center gap-3 pt-2">
                            <span className={`inline-flex items-center gap-1 text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                              isCompleted
                                ? "bg-green-500/10 text-green-400"
                                : "bg-amber-500/10 text-amber-400"
                            }`}>
                              {isCompleted ? <CheckSquare className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                              {task.status}
                            </span>

                            {/* Creator metadata */}
                            {user?.role === "admin" && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-slate-500">
                                <Shield className="w-2.5 h-2.5 text-rose-400 shrink-0" />
                                Owner: <strong className="text-slate-400 truncate max-w-[100px]">{creatorName}</strong>
                                <span className="text-[9px] font-mono px-1 bg-slate-800 text-slate-400 rounded">
                                  {creatorRole}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Action buttons (Edit & Delete handles) */}
                      <div className="flex items-center gap-2 sm:self-center self-end border-t sm:border-t-0 border-slate-800/80 pt-2.5 sm:pt-0 shrink-0">
                        <button
                          id={`edit-task-trigger-${task._id}`}
                          onClick={() => startEditing(task)}
                          title="Modify task parameters"
                          className="p-1.5 text-slate-400 hover:bg-slate-800 hover:text-cyan-400 rounded-lg transition-all cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id={`delete-task-trigger-${task._id}`}
                          onClick={() => handleDeleteTask(task._id)}
                          title="Destroy task record"
                          className="p-1.5 text-slate-500 hover:bg-slate-800 hover:text-rose-400 rounded-lg transition-all cursor-pointer"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>

                    </article>
                  );
                })}
              </div>
            )}
          </section>

        </div>

      </main>
    </div>
  );
};
