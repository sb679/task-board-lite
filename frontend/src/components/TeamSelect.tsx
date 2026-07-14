import { useState } from 'react';
import { Team } from '../api';

interface Props {
  teams: Team[];
  selectedTeamId: string;
  onSelect: (id: string) => void;
  onCreateTeam: (name: string) => void;
}

export function TeamSelect({ teams, selectedTeamId, onSelect, onCreateTeam }: Props) {
  const [name, setName] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreateTeam(trimmed);
    setName('');
    setShowCreate(false);
  };

  return (
    <div style={{ marginBottom: 16 }}>
      <label htmlFor="team-select">Team</label>
      <div style={{ display: 'flex', gap: 8 }}>
        <select
          id="team-select"
          value={selectedTeamId}
          onChange={(e) => onSelect(e.target.value)}
        >
          {teams.length === 0 && <option value="" key="empty">No teams yet</option>}
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name}
            </option>
          ))}
        </select>

        {!showCreate && (
          <button onClick={() => setShowCreate(true)}>+ New Team</button>
        )}
      </div>

      {showCreate && (
        <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            placeholder="Team name"
          />
          <button onClick={handleCreate}>Create</button>
          <button onClick={() => setShowCreate(false)}>Cancel</button>
        </div>
      )}
    </div>
  );
}
