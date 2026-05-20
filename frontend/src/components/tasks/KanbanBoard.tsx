// src/components/tasks/KanbanBoard.tsx
// WHY: Kanban over a flat list — the TZ mentions "канбан из 3 колонок" as the preferred layout.
// Columns are derived from tasks array — no separate state needed.

import { Task, TaskStatus, STATUS_LABELS, STATUS_ORDER } from '../../types';
import { TaskCard } from './TaskCard';

interface Props {
  tasks: Task[];
  onStatusChange: (id: string, status: TaskStatus) => void;
  onEdit: (id: string, title: string, description?: string) => void;
  onDelete: (id: string) => void;
}

export function KanbanBoard({ tasks, onStatusChange, onEdit, onDelete }: Props): JSX.Element {
  const columns = STATUS_ORDER.map((status) => ({
    status,
    label: STATUS_LABELS[status],
    tasks: tasks.filter((t) => t.status === status),
  }));

  return (
    <div style={styles.board}>
      {columns.map(({ status, label, tasks: colTasks }) => (
        <div key={status} style={styles.column}>
          <div style={styles.columnHeader}>
            <span style={styles.columnTitle}>{label}</span>
            <span style={styles.count}>{colTasks.length}</span>
          </div>

          <div style={styles.taskList}>
            {colTasks.length === 0 && (
              <p style={styles.empty}>No tasks</p>
            )}
            {colTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={onStatusChange}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  board: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '1rem',
    alignItems: 'start',
  },
  column: {
    backgroundColor: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: '10px',
    padding: '1rem',
    minHeight: '200px',
  },
  columnHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.875rem',
  },
  columnTitle: { fontWeight: 600, fontSize: '0.875rem', color: '#374151' },
  count: {
    backgroundColor: '#e5e7eb',
    color: '#6b7280',
    borderRadius: '999px',
    padding: '0.1rem 0.5rem',
    fontSize: '0.75rem',
    fontWeight: 600,
  },
  taskList: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  empty: { color: '#9ca3af', fontSize: '0.8125rem', textAlign: 'center', margin: '1rem 0' },
};
