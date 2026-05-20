// src/components/tasks/CreateTaskForm.tsx
import { useState, FormEvent } from 'react';
import { useTasksStore } from '../../store/tasks.store';

export function CreateTaskForm(): JSX.Element {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { createTask } = useTasksStore();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSubmitting(true);
    setError(null);

    try {
      await createTask({ title: title.trim(), description: description.trim() || undefined });
      setTitle('');
      setDescription('');
    } catch {
      setError('Failed to create task. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <h3 style={styles.heading}>New Task</h3>

      {error && <p style={styles.error}>{error}</p>}

      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Task title *"
        required
        style={styles.input}
      />

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        rows={2}
        style={{ ...styles.input, resize: 'vertical' }}
      />

      <button type="submit" disabled={isSubmitting || !title.trim()} style={styles.button}>
        {isSubmitting ? 'Creating…' : '+ Add Task'}
      </button>
    </form>
  );
}

const styles: Record<string, React.CSSProperties> = {
  form: {
    backgroundColor: '#fff',
    border: '1px solid #e5e7eb',
    borderRadius: '8px',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    marginBottom: '1.5rem',
  },
  heading: { margin: 0, fontSize: '0.9375rem', fontWeight: 600, color: '#111827' },
  error: { color: '#c0392b', fontSize: '0.8125rem', margin: 0 },
  input: {
    padding: '0.6rem 0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    fontSize: '0.9375rem',
    fontFamily: 'inherit',
    outline: 'none',
  },
  button: {
    padding: '0.6rem 1rem',
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    fontWeight: 600,
    cursor: 'pointer',
    fontSize: '0.875rem',
    alignSelf: 'flex-start',
  },
};
