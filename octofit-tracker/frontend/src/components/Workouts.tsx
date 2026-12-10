import { useState, type FormEvent } from 'react';
import { getJson } from '../api/client.js';
import { useJsonResource } from '../api/useJsonResource.js';
import type { WorkoutSuggestion } from '../api/types.js';
import { ResourcePanel } from './ResourcePanel.js';

type WorkoutsResponse = { suggestions: WorkoutSuggestion[] };

const defaultEmail = 'mona@example.com';

export default function Workouts() {
  const [draftEmail, setDraftEmail] = useState(defaultEmail);
  const [email, setEmail] = useState(defaultEmail);
  const path = `/api/workouts/suggestions/${encodeURIComponent(email)}`;
  const { state } = useJsonResource(path, () => getJson<WorkoutsResponse>(path), 'Unable to load workout suggestions right now.');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmail(draftEmail.trim());
  }

  return (
    <>
      <section className="card mb-4">
        <div className="card-body">
          <form className="row g-2 align-items-end" onSubmit={handleSubmit}>
            <div className="col-md-8">
              <label htmlFor="workout-email" className="form-label">User email</label>
              <input id="workout-email" type="email" className="form-control" value={draftEmail} onChange={(event) => setDraftEmail(event.target.value)} required />
            </div>
            <div className="col-md-4">
              <button type="submit" className="btn btn-primary w-100">Show suggestions</button>
            </div>
          </form>
        </div>
      </section>

      <ResourcePanel
        title="Workout suggestions"
        description="Recommend workouts from activity patterns."
        state={state}
        loadingText="Loading workout suggestions…"
        emptyText="No workout suggestions for this user yet."
        isEmpty={(data) => data.suggestions.length === 0}
      >
        {(data) => (
          <ul className="list-group">
            {data.suggestions.map((suggestion, index) => (
              <li key={suggestion._id ?? index} className="list-group-item">
                <strong>{suggestion.title}</strong>
                <div className="small text-muted">{suggestion.focus} · {suggestion.minutes} min · {suggestion.difficulty}</div>
                <div>{suggestion.reason}</div>
              </li>
            ))}
          </ul>
        )}
      </ResourcePanel>
    </>
  );
}
