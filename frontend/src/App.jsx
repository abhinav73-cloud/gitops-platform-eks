import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, CheckSquare, CalendarDays, BarChart3,
  Settings, Search, Bell, Plus, ChevronDown, MoreHorizontal,
  Clock3, CheckCircle2, Circle, CircleHelp, Zap, Target,
  TrendingUp, Menu, X, Filter, ArrowUpRight, LogOut
} from "lucide-react";

import "./App.css";
import Auth from "./Auth";
import {
  getToken,
  removeToken,
  getCurrentUser,
  getTasks,
  getTaskStats,
  createTask,
  updateTask,
  deleteTask,
} from "./api";

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "My Tasks", icon: CheckSquare },
  { label: "Calendar", icon: CalendarDays },
  { label: "Reports", icon: BarChart3 },
];

function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    in_progress: 0,
  });

  const [activeNav, setActiveNav] = useState("Overview");
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newPriority, setNewPriority] = useState("Medium");
  const [newDueDate, setNewDueDate] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Restore the signed-in user when the page is refreshed.
  useEffect(() => {
    async function restoreSession() {
      if (!getToken()) {
        setAuthReady(true);
        return;
      }

      try {
        const data = await getCurrentUser();
        setUser(data.user);
      } catch {
        removeToken();
      } finally {
        setAuthReady(true);
      }
    }

    restoreSession();
  }, []);

  // Load tasks and statistics from the Flask API.
  async function refreshDashboard() {
    setLoading(true);
    setError("");

    try {
      const [taskData, statsData] = await Promise.all([
        getTasks(),
        getTaskStats(),
      ]);

      setTasks(taskData.tasks || []);
      setStats(statsData);
    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (user) {
      refreshDashboard();
    }
  }, [user]);

  const completed = stats.completed || 0;
  const inProgress = stats.in_progress || 0;
  const pending = stats.pending || 0;
  const total = stats.total || 0;
  const progress = total ? Math.round((completed / total) * 100) : 0;

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesFilter = filter === "All" || task.status === filter;
      const matchesSearch =
        `${task.title} ${task.description || ""}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [tasks, filter, search]);

  async function toggleTask(task) {
    const nextStatus =
      task.status === "Completed" ? "Pending" : "Completed";

    try {
      setError("");
      await updateTask(task.id, { status: nextStatus });
      await refreshDashboard();
    } catch (err) {
      setError(err.message || "Unable to update task.");
    }
  }

  async function handleAddTask(event) {
    event.preventDefault();

    if (!newTitle.trim()) return;

    setSaving(true);
    setError("");

    try {
      await createTask({
        title: newTitle.trim(),
        description: newDescription.trim(),
        priority: newPriority,
        status: "Pending",
        due_date: newDueDate || null,
      });

      setNewTitle("");
      setNewDescription("");
      setNewPriority("Medium");
      setNewDueDate("");
      setShowModal(false);

      await refreshDashboard();
    } catch (err) {
      setError(err.message || "Unable to create task.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteTask(taskId) {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      setError("");
      await deleteTask(taskId);
      await refreshDashboard();
    } catch (err) {
      setError(err.message || "Unable to delete task.");
    }
  }

  function handleLogout() {
    removeToken();
    setUser(null);
    setTasks([]);
    setStats({
      total: 0,
      completed: 0,
      pending: 0,
      in_progress: 0,
    });
  }

  function formatDueDate(date) {
    if (!date) return "No date";

    const parsed = new Date(`${date}T00:00:00`);

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  }

  if (!authReady) {
    return <div className="auth-page">Loading TaskFlow...</div>;
  }

  if (!user) {
    return (
      <Auth
        onAuthenticated={(authenticatedUser) => setUser(authenticatedUser)}
      />
    );
  }

  return (
    <div className="app-shell">
      {mobileMenu && (
        <div
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Zap size={21} fill="currentColor" />
          </div>
          <span>taskflow<span className="brand-dot">.</span></span>
          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <button className="workspace-switch">
          <div className="workspace-avatar">
            {(user.username || "U").charAt(0).toUpperCase()}
          </div>
          <span>
            <strong>{user.username || "My workspace"}</strong>
            <small>Personal workspace</small>
          </span>
          <ChevronDown size={16} />
        </button>

        <div className="nav-label">MENU</div>

        <nav className="main-nav">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${activeNav === label ? "active" : ""}`}
              onClick={() => {
                setActiveNav(label);
                setMobileMenu(false);
              }}
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === "My Tasks" && (
                <span className="nav-count">{total}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="nav-label projects-label">
          PROJECTS
          <button onClick={() => setShowModal(true)}>
            <Plus size={15} />
          </button>
        </div>

        <div className="project-link">
          <span className="project-dot purple" /> TaskFlow
        </div>
        <div className="project-link">
          <span className="project-dot blue" /> Infrastructure
        </div>
        <div className="project-link">
          <span className="project-dot orange" /> Application
        </div>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Zap size={17} /></div>
            <strong>Level up your workflow</strong>
            <p>Keep your projects organized and achieve more.</p>
            <button onClick={() => setShowModal(true)}>
              Create a task <ArrowUpRight size={14} />
            </button>
          </div>

          <button
            className="nav-item settings-link"
            onClick={() => setActiveNav("Settings")}
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>

          <div className="profile">
            <div className="profile-avatar">
              {(user.username || "U").charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user.username}</strong>
              <small>{user.email}</small>
            </div>
            <button
              className="row-more"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign out"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setMobileMenu(true)}
          >
            <Menu size={21} />
          </button>

          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activeNav}</strong>
          </div>

          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search tasks..."
              />
              <kbd>⌘ K</kbd>
            </label>

            <button
              className="icon-button notification-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
              <i />
            </button>

            <div className="top-avatar">
              {(user.username || "U").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow">
                <span className="live-dot" /> YOUR WORKSPACE
              </div>
              <h1>
                Welcome, {user.username} <span className="wave">✦</span>
              </h1>
              <p>Here's what's happening with your projects today.</p>
            </div>

            <button
              className="primary-button"
              onClick={() => setShowModal(true)}
            >
              <Plus size={18} /> Create task
            </button>
          </section>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-top">
                <span>Total tasks</span>
                <div className="stat-icon violet">
                  <CheckSquare size={18} />
                </div>
              </div>
              <div className="stat-value">
                {total.toString().padStart(2, "0")}
              </div>
              <div className="stat-foot">
                <span className="trend">
                  <TrendingUp size={14} /> Active workspace
                </span>
                <span>All tasks</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>In progress</span>
                <div className="stat-icon blue"><Clock3 size={18} /></div>
              </div>
              <div className="stat-value">
                {inProgress.toString().padStart(2, "0")}
              </div>
              <div className="stat-foot">
                <span className="stat-muted">Currently working on</span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Completed</span>
                <div className="stat-icon green">
                  <CheckCircle2 size={18} />
                </div>
              </div>
              <div className="stat-value">
                {completed.toString().padStart(2, "0")}
              </div>
              <div className="stat-foot">
                <span className="trend">
                  <CheckCircle2 size={14} /> Nice progress
                </span>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Pending</span>
                <div className="stat-icon orange"><Target size={18} /></div>
              </div>
              <div className="stat-value">
                {pending.toString().padStart(2, "0")}
              </div>
              <div className="stat-foot">
                <span className="stat-muted">Waiting to get started</span>
              </div>
            </div>
          </section>

          <section className="content-grid">
            <div className="panel tasks-panel">
              <div className="panel-heading">
                <div>
                  <h2>{activeNav === "Overview" ? "My tasks" : activeNav}</h2>
                  <p>Stay on top of your work</p>
                </div>
                <button
                  className="text-button"
                  onClick={() => setFilter("All")}
                >
                  View all <ArrowUpRight size={15} />
                </button>
              </div>

              <div className="task-toolbar">
                <div className="filter-tabs">
                  {["All", "Pending", "In Progress", "Completed"].map((item) => (
                    <button
                      key={item}
                      className={filter === item ? "selected" : ""}
                      onClick={() => setFilter(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <button
                  className="filter-button"
                  onClick={() => setFilter("All")}
                >
                  <Filter size={15} /> Filter
                </button>
              </div>

              <div className="task-list">
                {loading ? (
                  <div className="empty-state">Loading your tasks...</div>
                ) : filteredTasks.length === 0 ? (
                  <div className="empty-state">
                    <CircleHelp size={28} />
                    <strong>No tasks found</strong>
                    <span>Try changing your search or create a task.</span>
                  </div>
                ) : (
                  filteredTasks.map((task) => (
                    <div
                      className={`task-row ${
                        task.status === "Completed" ? "task-done" : ""
                      }`}
                      key={task.id}
                    >
                      <button
                        className="task-check"
                        onClick={() => toggleTask(task)}
                        aria-label="Toggle task completion"
                      >
                        {task.status === "Completed" ? (
                          <CheckCircle2 size={20} />
                        ) : (
                          <Circle size={20} />
                        )}
                      </button>

                      <div className="task-details">
                        <strong>{task.title}</strong>
                        <span>{task.description || "TaskFlow workspace"}</span>
                      </div>

                      <span
                        className={`priority priority-${task.priority.toLowerCase()}`}
                      >
                        {task.priority}
                      </span>

                      <span
                        className={`status status-${task.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {task.status}
                      </span>

                      <span className="task-date">
                        <CalendarDays size={14} />
                        {formatDueDate(task.due_date)}
                      </span>

                      <button
                        className="row-more"
                        aria-label="Delete task"
                        title="Delete task"
                        onClick={() => handleDeleteTask(task.id)}
                      >
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="panel-footer">
                <span>
                  Showing {filteredTasks.length} of {tasks.length} tasks
                </span>
                <button onClick={() => setShowModal(true)}>
                  + Add a task
                </button>
              </div>
            </div>

            <div className="right-column">
              <div className="panel progress-panel">
                <div className="panel-heading">
                  <div>
                    <h2>Task progress</h2>
                    <p>Your productivity snapshot</p>
                  </div>
                  <MoreHorizontal size={20} />
                </div>

                <div
                  className="progress-circle"
                  style={{ "--progress": `${progress}%` }}
                >
                  <div>
                    <strong>{progress}%</strong>
                    <span>Completed</span>
                  </div>
                </div>

                <div className="progress-legend">
                  <div>
                    <span className="legend-dot green-bg" />
                    <span>Completed</span>
                    <strong>{completed}</strong>
                  </div>
                  <div>
                    <span className="legend-dot blue-bg" />
                    <span>In progress</span>
                    <strong>{inProgress}</strong>
                  </div>
                  <div>
                    <span className="legend-dot gray-bg" />
                    <span>Pending</span>
                    <strong>{pending}</strong>
                  </div>
                </div>
              </div>

              <div className="focus-card">
                <div className="focus-top">
                  <div className="focus-icon"><Zap size={18} /></div>
                  <span>DAILY FOCUS</span>
                </div>
                <h3>Make today count.</h3>
                <p>
                  Small steps every day lead to big results. Keep moving forward.
                </p>
                <div className="focus-progress">
                  <span style={{ width: `${progress}%` }} />
                </div>
                <div className="focus-bottom">
                  <span>Task completion</span>
                  <strong>{progress}%</strong>
                </div>
              </div>
            </div>
          </section>

          <footer className="app-footer">
            <span>© 2026 TaskFlow. Built for focused work.</span>
            <span><i /> Connected to TaskFlow API</span>
          </footer>
        </div>
      </main>

      {showModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowModal(false)}
        >
          <form
            className="task-modal"
            onSubmit={handleAddTask}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <h2>Create a task</h2>
                <p>Add something you want to get done.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
              >
                <X size={19} />
              </button>
            </div>

            <label>
              Task title
              <input
                autoFocus
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="What needs to be done?"
                maxLength={200}
                required
              />
            </label>

            <label>
              Description
              <input
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Add a short description"
              />
            </label>

            <label>
              Priority
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value)}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </label>

            <label>
              Due date
              <input
                type="date"
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
              />
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>
              <button
                className="primary-button"
                type="submit"
                disabled={saving}
              >
                <Plus size={16} />
                {saving ? "Creating..." : "Create task"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
