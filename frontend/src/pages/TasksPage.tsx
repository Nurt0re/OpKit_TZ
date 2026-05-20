// src/pages/TasksPage.tsx
import { useEffect } from 'react';
import { useTasksStore } from '../store/tasks.store';
import { useAuthStore } from '../store/auth.store';
import { useSocket } from '../hooks/useSocket';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { CreateTaskForm } from '../components/tasks/CreateTaskForm';
import { TaskStatus } from '../types';

export function TasksPage(): JSX.Element {
  const { tasks, isLoading, error, fetchTasks, updateTaskStatus, editTask, deleteTask } = useTasksStore();
  const { user, logout } = useAuthStore();

  // WHY: useSocket is called here (top-level authenticated page) not in App.tsx.
  // It connects when this page mounts and cleans up when it unmounts.
  // If we need socket in multiple pages, move it to a layout component.
  useSocket();

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleStatusChange = (id: string, status: TaskStatus): void => {
    void updateTaskStatus(id, status);
  };

  const handleEdit = (id: string, title: string, description?: string): void => {
    void editTask(id, title, description);
  };

  const handleDelete = (id: string): void => {
    void deleteTask(id);
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <span style={styles.logo}>OpKit CRM</span>
        <div style={styles.userArea}>
          <span style={styles.email}>{user?.email}</span>
          <button onClick={logout} style={styles.logoutBtn}>
            Sign out
          </button>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.topBar}>
          <h1 style={styles.pageTitle}>My Tasks</h1>
          <span style={styles.liveIndicator}>● Live</span>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <CreateTaskForm />

        {isLoading ? (
          <p style={styles.loading}>Loading tasks…</p>
        ) : (
          <KanbanBoard
            tasks={tasks}
            onStatusChange={handleStatusChange}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        )}
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: { minHeight: '100vh', backgroundColor: '#f3f4f6', fontFamily: 'system-ui, sans-serif' },
  header: {
    backgroundColor: '#fff',
    borderBottom: '1px solid #e5e7eb',
    padding: '0.875rem 2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'sticky',
    top: 0,
    zIndex: 10,
  },
  logo: { fontWeight: 700, fontSize: '1.1rem', color: '#111827' },
  userArea: { display: 'flex', alignItems: 'center', gap: '1rem' },
  email: { fontSize: '0.875rem', color: '#6b7280' },
  logoutBtn: {
    fontSize: '0.8125rem',
    color: '#6b7280',
    background: 'none',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    padding: '0.35rem 0.75rem',
    cursor: 'pointer',
  },
  main: { maxWidth: '1100px', margin: '0 auto', padding: '2rem 1.5rem' },
  topBar: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' },
  pageTitle: { margin: 0, fontSize: '1.5rem', fontWeight: 700, color: '#111827' },
  liveIndicator: { fontSize: '0.75rem', color: '#16a34a', fontWeight: 600 },
  error: { color: '#c0392b', marginBottom: '1rem', fontSize: '0.875rem' },
  loading: { textAlign: 'center', color: '#6b7280', padding: '3rem 0' },
};
