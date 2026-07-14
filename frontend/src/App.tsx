import { useEffect, useState, useCallback } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { api, Team, Task } from './api';
import { TeamSelect } from './components/TeamSelect';
import { CreateTaskForm } from './components/CreateTaskForm';
import { TaskColumn } from './components/TaskColumn';

const STATUSES = ['todo', 'in_progress', 'done'] as const;

function App() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  // ----- Data fetching -----

  useEffect(() => {
    api.listTeams()
      .then((data) => {
        setTeams(data);
        if (data.length > 0 && !selectedTeamId) {
          setSelectedTeamId(data[0].id);
        }
      })
      .catch((e) => setError(`Failed to load teams: ${e.message}`));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedTeamId) return;
    setLoading(true);
    api.getBoard(selectedTeamId)
      .then((data) => setTasks(data.tasks))
      .catch((e) => setError(`Failed to load board: ${e.message}`))
      .finally(() => setLoading(false));
  }, [selectedTeamId]);

  // ----- Team -----

  const handleCreateTeam = useCallback(async (name: string) => {
    try {
      const team = await api.createTeam(name);
      setTeams((prev) => [...prev, team]);
      setSelectedTeamId(team.id);
      setError('');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to create team');
    }
  }, []);

  // ----- Task -----

  const handleCreateTask = useCallback(async (title: string) => {
    if (!selectedTeamId) return;
    try {
      const task = await api.createTask(selectedTeamId, title);
      setTasks((prev) => [...prev, task]);
      setError('');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to create task');
    }
  }, [selectedTeamId]);

  const handleMoveTask = useCallback(async (taskId: string, status: string, version: number) => {
    try {
      const updated = await api.updateTaskStatus(taskId, status, version);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? updated : t)));
      setError('');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to move task');
    }
  }, []);

  // ----- Drag & Drop -----

  const handleDragStart = useCallback((event: DragStartEvent) => {
    // Optional: visual feedback while dragging
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const taskId = String(active.id);
    const newStatus = String(over.id); // droppable column id == status
    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === newStatus) return;

    handleMoveTask(taskId, newStatus, task.version);
  }, [tasks, handleMoveTask]);

  // ----- Derived -----

  const filteredTasks = tasks.filter((t) => STATUSES.includes(t.status as typeof STATUSES[number]));

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 24 }}>
      <h1>Task Board Lite</h1>

      {error && (
        <div style={{ background: '#fff2f0', border: '1px solid #ffccc7', padding: '8px 12px', borderRadius: 4, marginBottom: 12, color: '#cf1322' }}>
          {error}
          <button style={{ marginLeft: 12 }} onClick={() => setError('')}>Dismiss</button>
        </div>
      )}

      <TeamSelect
        teams={teams}
        selectedTeamId={selectedTeamId}
        onSelect={setSelectedTeamId}
        onCreateTeam={handleCreateTeam}
      />

      <CreateTaskForm
        onCreate={handleCreateTask}
        disabled={!selectedTeamId || loading}
      />

      {loading && <p>Loading board...</p>}

      <DndContext
        sensors={sensors}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div style={{ display: 'flex', gap: 16 }}>
          {STATUSES.map((status) => (
            <TaskColumn
              key={status}
              status={status}
              label={status.replace('_', ' ')}
              tasks={filteredTasks.filter((t) => t.status === status)}
              onMove={handleMoveTask}
            />
          ))}
        </div>
      </DndContext>
    </div>
  );
}

export default App;
