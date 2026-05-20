// src/components/tasks/TaskCard.tsx
import { useState } from 'react';
import { Task, STATUS_LABELS, STATUS_ORDER } from '../../types';

interface Props {
  task: Task;
  onStatusChange: (id: string, status: Task['status']) => void;
  onEdit: (id: string, title: string, description?: string) => void;
  onDelete: (id: string) => void;
}

export function TaskCard({ task, onStatusChange, onEdit, onDelete }: Props): JSX.Element {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description || '');
  
  const currentIdx = STATUS_ORDER.indexOf(task.status);
  const canGoBack = currentIdx > 0;
  const canGoForward = currentIdx < STATUS_ORDER.length - 1;
  const prevStatus = canGoBack ? STATUS_ORDER[currentIdx - 1] : null;
  const nextStatus = canGoForward ? STATUS_ORDER[currentIdx + 1] : null;

  const handleSaveEdit = () => {
    if (editTitle.trim()) {
      onEdit(task.id, editTitle.trim(), editDescription.trim() || undefined);
      setIsEditing(false);
    }
  };

  const handleCancelEdit = () => {
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setIsEditing(false);
  };

  if (isEditing) {
    return (
      <div style={styles.card}>
        <div style={styles.editForm}>
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Task title"
            style={styles.editInput}
            autoFocus
          />
          <textarea
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            placeholder="Description (optional)"
            style={styles.editTextarea}
            rows={3}
          />
          <div style={styles.editButtons}>
            <button onClick={handleSaveEdit} style={styles.saveBtn}>
              Save
            </button>
            <button onClick={handleCancelEdit} style={styles.cancelBtn}>
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <div style={styles.statusControls}>
          {canGoBack && (
            <button
              onClick={() => prevStatus && onStatusChange(task.id, prevStatus)}
              style={styles.backBtn}
              aria-label={`Move to ${prevStatus ? STATUS_LABELS[prevStatus] : ''}`}
              title={`← ${prevStatus ? STATUS_LABELS[prevStatus] : ''}`}
            >
              ←
            </button>
          )}
          <span style={{ ...styles.badge, ...statusColors[task.status] }}>
            {STATUS_LABELS[task.status]}
          </span>
          {canGoForward && (
            <button
              onClick={() => nextStatus && onStatusChange(task.id, nextStatus)}
              style={styles.forwardBtn}
              aria-label={`Move to ${nextStatus ? STATUS_LABELS[nextStatus] : ''}`}
              title={`${nextStatus ? STATUS_LABELS[nextStatus] : ''} →`}
            >
              →
            </button>
          )}
        </div>
        <div style={styles.actionButtons}>
          <button
            onClick={() => setIsEditing(true)}
            style={styles.editBtn}
            aria-label="Edit task"
            title="Edit"
          >
            ✎
          </button>
          <button
            onClick={() => onDelete(task.id)}
            style={styles.deleteBtn}
            aria-label="Delete task"
            title="Delete"
          >
            ✕
          </button>
        </div>
      </div>

      <p style={styles.title}>{task.title}</p>

      {task.description && (
        <p style={styles.description}>{task.description}</p>
      )}

      <div style={styles.footer}>
        <span style={styles.date}>
          {new Date(task.createdAt).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}

const statusColors: Record<Task['status'], React.CSSProperties> = {
  TODO: { backgroundColor: '#eff6ff', color: '#1d4ed8' },
  IN_PROGRESS: { backgroundColor: '#fff7ed', color: '#c2410c' },
  DONE: { backgroundColor: '#f0fdf4', color: '#15803d' },
};

const styles: Record<string, React.CSSProperties> = {
  card: {
    backgroundColor: '#fff',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' },
  statusControls: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  badge: {
    fontSize: '0.7rem',
    fontWeight: 600,
    padding: '0.2rem 0.5rem',
    borderRadius: '999px',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    border: 'none',
  },
  backBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#6b7280',
    fontSize: '0.875rem',
    padding: '0.25rem 0.35rem',
    lineHeight: 1,
    transition: 'color 0.2s',
  },
  forwardBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#6b7280',
    fontSize: '0.875rem',
    padding: '0.25rem 0.35rem',
    lineHeight: 1,
    transition: 'color 0.2s',
  },
  actionButtons: { display: 'flex', gap: '0.5rem', alignItems: 'center' },
  editBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#9ca3af',
    fontSize: '0.875rem',
    padding: '0.25rem',
    lineHeight: 1,
  },
  deleteBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#9ca3af',
    fontSize: '0.875rem',
    padding: '0.25rem',
    lineHeight: 1,
  },
  title: { margin: 0, fontWeight: 600, fontSize: '0.9375rem', color: '#111827' },
  description: { margin: 0, fontSize: '0.8125rem', color: '#6b7280', lineHeight: 1.5 },
  footer: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' },
  date: { fontSize: '0.75rem', color: '#9ca3af' },
  editForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  editInput: {
    padding: '0.5rem',
    fontSize: '0.9375rem',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    fontFamily: 'inherit',
  },
  editTextarea: {
    padding: '0.5rem',
    fontSize: '0.8125rem',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  editButtons: {
    display: 'flex',
    gap: '0.5rem',
  },
  saveBtn: {
    flex: 1,
    padding: '0.5rem',
    backgroundColor: '#10b981',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 500,
  },
  cancelBtn: {
    flex: 1,
    padding: '0.5rem',
    backgroundColor: '#6b7280',
    color: '#fff',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 500,
  },
};
