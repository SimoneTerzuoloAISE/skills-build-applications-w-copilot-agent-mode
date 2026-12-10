import { useState, type FormEvent } from 'react';
import { getJson, postJson } from '../api/client.js';
import { useJsonResource } from '../api/useJsonResource.js';
import type { Team } from '../api/types.js';
import { ResourcePanel } from './ResourcePanel.js';

type TeamsResponse = { teams: Team[] };

const path = '/api/teams';

export default function Teams() {
  const { state, reload } = useJsonResource(path, () => getJson<TeamsResponse>(path), 'Unable to load teams right now.');
  const [name, setName] = useState('');
  const [mascot, setMascot] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      await postJson('/api/teams', { name: name.trim(), mascot: mascot.trim() });
      setName('');
      setMascot('');
      reload();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to create the team.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <ResourcePanel
        title="Teams"
        description="Manage teams and members."
        state={state}
        loadingText="Loading teams…"
        emptyText="No teams yet. Create the first one below."
        isEmpty={(data) => data.teams.length === 0}
      >
        {(data) => (
          <ul className="list-group">
            {data.teams.map((team, index) => (
              <li key={team._id ?? index} className="list-group-item">
                <strong>{team.name}</strong>
                {team.mascot && <span className="ms-2 text-muted">{team.mascot}</span>}
                <span className="ms-2 text-muted">({team.members?.length ?? 0} members)</span>
              </li>
            ))}
          </ul>
        )}
      </ResourcePanel>

      <section className="card mt-4">
        <div className="card-body">
          <h2 className="h4">Create a team</h2>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label htmlFor="team-name" className="form-label">Team name</label>
              <input id="team-name" className="form-control" value={name} onChange={(event) => setName(event.target.value)} required />
            </div>
            <div className="mb-3">
              <label htmlFor="team-mascot" className="form-label">Mascot</label>
              <input id="team-mascot" className="form-control" value={mascot} onChange={(event) => setMascot(event.target.value)} required />
            </div>
            {formError && <div role="alert" className="alert alert-danger">{formError}</div>}
            <button type="submit" className="btn btn-primary" disabled={submitting}>Create team</button>
          </form>
        </div>
      </section>
    </>
  );
}
