import { useCallback, useEffect, useMemo, useState } from "react";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { taskAPI } from "../services/api";

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

function toDateInput(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function Dashboard() {
  const { user, token } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editDraft, setEditDraft] = useState({ title: "", description: "", dueDate: "" });
  const [editingSaving, setEditingSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await taskAPI.getAll(token);
      setTasks(Array.isArray(data) ? data : (data.tasks || []));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const completedCount = tasks.filter((task) => task.isCompleted).length;
  const remainingCount = tasks.length - completedCount;
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const visibleTasks = useMemo(() => {
    if (filter === "active") return tasks.filter((task) => !task.isCompleted);
    if (filter === "completed") return tasks.filter((task) => task.isCompleted);
    return tasks;
  }, [tasks, filter]);

  const addTask = async (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const newTask = await taskAPI.create({
        title: title.trim(),
        description: description.trim(),
        ...(dueDate ? { dueDate } : {}),
      }, token);
      const task = newTask.task || newTask;
      setTasks((current) => [task, ...current]);
      setTitle("");
      setDescription("");
      setDueDate("");
      setNotice("Task added to your list.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleTask = async (task) => {
    setError("");
    try {
      const updated = await taskAPI.update(task._id, { isCompleted: !task.isCompleted }, token);
      const savedTask = updated.task || updated;
      setTasks((current) => current.map((item) => item._id === task._id ? savedTask : item));
    } catch (err) {
      setError(err.message);
    }
  };

  const startEditing = (task) => {
    setEditingTaskId(task._id);
    setEditDraft({
      title: task.title,
      description: task.description || "",
      dueDate: toDateInput(task.dueDate),
    });
    setError("");
    setNotice("");
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
    setEditDraft({ title: "", description: "", dueDate: "" });
  };

  const saveTask = async (event) => {
    event.preventDefault();
    if (!editDraft.title.trim()) return;

    setEditingSaving(true);
    setError("");
    setNotice("");
    try {
      const updated = await taskAPI.update(editingTaskId, {
        title: editDraft.title.trim(),
        description: editDraft.description.trim(),
        dueDate: editDraft.dueDate || null,
      }, token);
      const savedTask = updated.task || updated;
      setTasks((current) => current.map((task) => task._id === editingTaskId ? savedTask : task));
      cancelEditing();
      setNotice("Task updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setEditingSaving(false);
    }
  };

  const deleteTask = async (taskId) => {
    setError("");
    try {
      await taskAPI.remove(taskId, token);
      setTasks((current) => current.filter((task) => task._id !== taskId));
      setNotice("Task deleted.");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="app-shell">
      <Navbar />
      <main className="dashboard">
        <section className="welcome-row">
          <div>
            <span className="eyebrow">YOUR PERSONAL WORKSPACE</span>
            <h1>Good to see you, {user?.name?.split(" ")[0] || "there"} <span className="wave">✦</span></h1>
            <p className="muted">A little progress each day adds up to big results.</p>
          </div>
          <div className="date-pill">{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</div>
        </section>

        <section className="stats-grid">
          <article className="stat-card">
            <span className="stat-icon lavender">▤</span>
            <div><p>Total tasks</p><strong>{tasks.length}</strong></div>
          </article>
          <article className="stat-card">
            <span className="stat-icon peach">◷</span>
            <div><p>To do</p><strong>{remainingCount}</strong></div>
          </article>
          <article className="stat-card">
            <span className="stat-icon mint">✓</span>
            <div><p>Completed</p><strong>{completedCount}</strong></div>
          </article>
          <article className="stat-card progress-card">
            <div className="progress-top"><p>Your progress</p><strong>{progress}%</strong></div>
            <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
            <small>{completedCount} of {tasks.length} tasks completed</small>
          </article>
        </section>

        <div className="workspace-grid">
          <section className="panel add-panel">
            <div className="panel-heading">
              <div><span className="eyebrow">GET IT OUT OF YOUR HEAD</span><h2>Add a task</h2></div>
              <span className="heading-symbol">＋</span>
            </div>
            <form onSubmit={addTask} className="task-form">
              <label htmlFor="task-title">Task title</label>
              <input id="task-title" value={title} onChange={(e) => setTitle(e.target.value)}
                placeholder="What needs to get done?" maxLength={100} required />
              <label htmlFor="task-description">Description <span className="optional">Optional</span></label>
              <textarea id="task-description" value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a few details..." rows={3} />
              <label htmlFor="task-date">Due date <span className="optional">Optional</span></label>
              <input id="task-date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              <button className="button button-primary button-wide" type="submit" disabled={saving || !title.trim()}>
                {saving ? "Adding task..." : "Add task"} <span aria-hidden="true">＋</span>
              </button>
            </form>
          </section>

          <section className="panel list-panel">
            <div className="list-heading">
              <div><span className="eyebrow">STAY ON TRACK</span><h2>Your tasks <span className="count-badge">{tasks.length}</span></h2></div>
              <div className="filter-tabs" role="group" aria-label="Filter tasks">
                {["all", "active", "completed"].map((item) => (
                  <button key={item} className={filter === item ? "filter-tab selected" : "filter-tab"}
                    onClick={() => setFilter(item)}>{item[0].toUpperCase() + item.slice(1)}</button>
                ))}
              </div>
            </div>

            {error && <div className="alert alert-error" role="alert">{error}</div>}
            {notice && <div className="alert alert-success" role="status">{notice}</div>}

            {loading ? (
              <div className="skeleton-list">
                {[1, 2, 3].map((item) => <div className="skeleton-task" key={item}><span /><div><i /><i /></div></div>)}
              </div>
            ) : visibleTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">✧</div>
                <h3>{filter === "completed" ? "Nothing completed yet" : filter === "active" ? "You're all caught up" : "Your list is a blank canvas"}</h3>
                <p>{filter === "all" ? "Add your first task and make today count." : "Tasks in this view will show up here."}</p>
              </div>
            ) : (
              <div className="task-list">
                {visibleTasks.map((task) => (
                  <article className={`task-item ${task.isCompleted ? "task-done" : ""}`} key={task._id}>
                    {editingTaskId === task._id ? (
                      <form className="edit-task-form" onSubmit={saveTask}>
                        <label htmlFor={`edit-title-${task._id}`}>Task title</label>
                        <input id={`edit-title-${task._id}`} value={editDraft.title}
                          onChange={(e) => setEditDraft((draft) => ({ ...draft, title: e.target.value }))}
                          maxLength={100} required />
                        <label htmlFor={`edit-description-${task._id}`}>Description</label>
                        <textarea id={`edit-description-${task._id}`} value={editDraft.description}
                          onChange={(e) => setEditDraft((draft) => ({ ...draft, description: e.target.value }))}
                          rows={3} />
                        <label htmlFor={`edit-date-${task._id}`}>Due date</label>
                        <input id={`edit-date-${task._id}`} type="date" value={editDraft.dueDate}
                          onChange={(e) => setEditDraft((draft) => ({ ...draft, dueDate: e.target.value }))} />
                        <div className="edit-actions">
                          <button className="button button-primary button-small" type="submit"
                            disabled={editingSaving || !editDraft.title.trim()}>
                            {editingSaving ? "Saving..." : "Save changes"}
                          </button>
                          <button className="button button-ghost button-small" type="button"
                            onClick={cancelEditing} disabled={editingSaving}>Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <button className={`task-check ${task.isCompleted ? "checked" : ""}`}
                          aria-label={task.isCompleted ? "Mark task as active" : "Mark task as completed"}
                          onClick={() => toggleTask(task)}>{task.isCompleted ? "✓" : ""}</button>
                        <div className="task-content">
                          <h3>{task.title}</h3>
                          {task.description && <p>{task.description}</p>}
                          {task.dueDate && <span className="task-due">◷ Due {formatDate(task.dueDate)}</span>}
                        </div>
                        <div className="task-actions">
                          <button className="edit-button" onClick={() => startEditing(task)}
                            aria-label={`Edit ${task.title}`} title="Edit task">✎</button>
                          <button className="delete-button" onClick={() => deleteTask(task._id)}
                            aria-label={`Delete ${task.title}`} title="Delete task">×</button>
                        </div>
                      </>
                    )}
                  </article>
                ))}
              </div>
            )}
            {!loading && tasks.length > 0 && <div className="list-footer">Showing {visibleTasks.length} of {tasks.length} tasks</div>}
          </section>
        </div>
        <footer className="dashboard-footer">Made for focused days <span>✦</span></footer>
      </main>
    </div>
  );
}

export default Dashboard;
