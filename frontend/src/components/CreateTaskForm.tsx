import { useState } from 'react';

interface Props {
  onCreate: (title: string) => void;
  disabled?: boolean;
}

export function CreateTaskForm({ onCreate, disabled }: Props) {
  const [title, setTitle] = useState('');

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    onCreate(trimmed);
    setTitle('');
  };

  return (
    <div style={{ marginBottom: 16, display: 'flex', gap: 8 }}>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        placeholder="New task title"
        disabled={disabled}
      />
      <button onClick={handleSubmit} disabled={disabled}>
        Add Task
      </button>
    </div>
  );
}
