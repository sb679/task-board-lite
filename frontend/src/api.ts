/** Centralized API client for the Task Board Lite backend. */

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000';

export interface Team {
  id: string;
  name: string;
  created_at?: string;
}

export interface Task {
  id: string;
  team_id: string;
  title: string;
  status: string;
  created_at?: string;
  updated_at?: string;
  version: number;
}

export interface Board {
  team_id: string;
  tasks: Task[];
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const detail = (body as { detail?: string }).detail || res.statusText;
    throw new Error(detail);
  }
  return res.json() as Promise<T>;
}

export const api = {
  listTeams: () => request<Team[]>('/teams'),

  createTeam: (name: string) => request<Team>('/teams', {
    method: 'POST',
    body: JSON.stringify({ name }),
  }),

  createTask: (teamId: string, title: string, status = 'todo') =>
    request<Task>(`/teams/${teamId}/tasks`, {
      method: 'POST',
      body: JSON.stringify({ title, status }),
    }),

  updateTaskStatus: (taskId: string, status: string, version: number) =>
    request<Task>(`/tasks/${taskId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, version }),
    }),

  getBoard: (teamId: string) => request<Board>(`/teams/${teamId}/board`),
};
