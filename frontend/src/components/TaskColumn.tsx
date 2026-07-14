import { useDroppable } from '@dnd-kit/core';
import { Task } from '../api';
import { TaskCard } from './TaskCard';

interface Props {
  status: string;
  label: string;
  tasks: Task[];
  onMove: (taskId: string, status: string, version: number) => void;
}

export function TaskColumn({ status, label, tasks, onMove }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  const style: React.CSSProperties = {
    flex: 1,
    border: `2px solid ${isOver ? '#1890ff' : '#ddd'}`,
    borderRadius: 4,
    padding: 12,
    minHeight: 240,
    background: isOver ? '#f0f7ff' : '#fafafa',
    transition: 'border-color 0.2s, background 0.2s',
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <h3 style={{ margin: 0, textTransform: 'capitalize' }}>{label.replace('_', ' ')}</h3>
        <span style={{ background: '#e8e8e8', padding: '2px 8px', borderRadius: 10, fontSize: 13 }}>
          {tasks.length}
        </span>
      </div>
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onMove={onMove} />
      ))}
    </div>
  );
}
