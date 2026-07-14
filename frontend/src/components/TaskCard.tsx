import { useDraggable } from '@dnd-kit/core';
import { Task } from '../api';

interface Props {
  task: Task;
  onMove: (taskId: string, status: string, version: number) => void;
}

const STATUSES = ['todo', 'in_progress', 'done'] as const;

export function TaskCard({ task, onMove }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });

  const style: React.CSSProperties = {
    border: '1px solid #ccc',
    padding: 8,
    marginTop: 8,
    borderRadius: 4,
    background: isDragging ? '#e0f0ff' : '#fff',
    boxShadow: isDragging ? '0 2px 8px rgba(0,0,0,0.15)' : undefined,
    cursor: 'grab',
    transform: transform
      ? `translate(${transform.x}px, ${transform.y}px)`
      : undefined,
    opacity: isDragging ? 0.9 : 1,
    zIndex: isDragging ? 1000 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      <div style={{ fontWeight: 500, marginBottom: 4 }}>{task.title}</div>
      <div style={{ fontSize: 12, color: '#888' }}>
        {STATUSES.filter((s) => s !== task.status).map((s) => (
          <button
            key={s}
            style={{ marginRight: 4, fontSize: 11 }}
            onClick={(e) => {
              e.stopPropagation();
              onMove(task.id, s, task.version);
            }}
          >
            → {s.replace('_', ' ')}
          </button>
        ))}
      </div>
    </div>
  );
}
