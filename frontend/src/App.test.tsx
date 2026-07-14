import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from './App';

/** Global mock fetch — the app fetches /teams and /board on mount.
 *  Each test gets a fresh mock via beforeEach. */
beforeEach(() => {
  vi.spyOn(globalThis, 'fetch').mockImplementation(
    ((input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const isPost = init?.method === 'POST';

      // GET /teams (list all)
      if (url.endsWith('/teams') && !isPost) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([{ id: 'team-1', name: 'Platform' }]),
        }) as Promise<Response>;
      }

      // POST /teams (create team)
      if (url.endsWith('/teams') && isPost) {
        const body = JSON.parse(init?.body as string || '{}');
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ id: 'team-new', name: body.name, created_at: new Date().toISOString() }),
        }) as Promise<Response>;
      }

      // GET /teams/{id}/board
      if (url.includes('/board')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ team_id: 'team-1', tasks: [] }),
        }) as Promise<Response>;
      }

      // PATCH /tasks/{id}/status
      if (url.includes('/status')) {
        const body = JSON.parse(init?.body as string || '{}');
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              id: 'task-1',
              team_id: 'team-1',
              title: 'Ship MVP',
              status: body.status || 'done',
              version: 2,
            }),
        }) as Promise<Response>;
      }

      // POST /teams/{id}/tasks (create task)
      if (url.includes('/tasks')) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              id: 'task-1',
              team_id: 'team-1',
              title: 'Ship MVP',
              status: 'todo',
              version: 1,
            }),
        }) as Promise<Response>;
      }

      return Promise.reject(new Error(`Unhandled URL: ${url}`));
    }) as typeof fetch,
  );
});

describe('App', () => {
  it('renders the title', async () => {
    render(<App />);
    expect(await screen.findByText('Task Board Lite')).toBeInTheDocument();
  });

  it('renders three columns', async () => {
    render(<App />);
    expect(await screen.findByText('todo')).toBeInTheDocument();
    expect(screen.getByText('in progress')).toBeInTheDocument();
    expect(screen.getByText('done')).toBeInTheDocument();
  });

  it('allows creating a task and shows it on the board', async () => {
    render(<App />);

    await screen.findByText('todo'); // wait for board to render

    const input = screen.getByPlaceholderText('New task title');
    fireEvent.change(input, { target: { value: 'Ship MVP' } });
    fireEvent.click(screen.getByText('Add Task'));

    await waitFor(() => {
      expect(screen.getByText('Ship MVP')).toBeInTheDocument();
    });
  });

  it('shows team create button and can create a new team', async () => {
    render(<App />);

    const newTeamBtn = await screen.findByText('+ New Team');
    expect(newTeamBtn).toBeInTheDocument();

    fireEvent.click(newTeamBtn);

    const nameInput = await screen.findByPlaceholderText('Team name');
    expect(nameInput).toBeInTheDocument();

    fireEvent.change(nameInput, { target: { value: 'Design Team' } });
    fireEvent.click(screen.getByText('Create'));

    await waitFor(() =>
      expect(screen.queryByPlaceholderText('Team name')).not.toBeInTheDocument()
    );
  });
});
