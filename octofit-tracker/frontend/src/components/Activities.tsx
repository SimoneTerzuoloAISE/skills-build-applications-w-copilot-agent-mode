import { getJson } from '../api/client.js';
import { useJsonResource } from '../api/useJsonResource.js';
import type { Activity } from '../api/types.js';
import { ResourcePanel } from './ResourcePanel.js';

type ActivitiesResponse = { activities: Activity[] };

const path = '/api/activities';

export default function Activities() {
  const { state } = useJsonResource(path, () => getJson<ActivitiesResponse>(path), 'Unable to load activities right now.');

  return (
    <ResourcePanel
      title="Activities"
      description="Track student activity minutes and points."
      state={state}
      loadingText="Loading activities…"
      emptyText="No activities recorded yet."
      isEmpty={(data) => data.activities.length === 0}
    >
      {(data) => (
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Type</th>
                <th scope="col">Minutes</th>
                <th scope="col">Points</th>
              </tr>
            </thead>
            <tbody>
              {data.activities.map((activity, index) => (
                <tr key={activity._id ?? index}>
                  <td>{activity.type}</td>
                  <td>{activity.minutes}</td>
                  <td>{activity.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ResourcePanel>
  );
}
