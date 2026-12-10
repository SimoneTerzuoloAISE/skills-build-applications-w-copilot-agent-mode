import { getJson } from '../api/client.js';
import { useJsonResource } from '../api/useJsonResource.js';
import type { LeaderboardEntry } from '../api/types.js';
import { ResourcePanel } from './ResourcePanel.js';

type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };

const path = '/api/leaderboard';

export default function Leaderboard() {
  const { state } = useJsonResource(path, () => getJson<LeaderboardResponse>(path), 'Unable to load the leaderboard right now.');

  return (
    <ResourcePanel
      title="Leaderboard"
      description="Compare team point totals."
      state={state}
      loadingText="Loading leaderboard…"
      emptyText="No leaderboard entries yet."
      isEmpty={(data) => data.leaderboard.length === 0}
    >
      {(data) => (
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">Team</th>
                <th scope="col">Points</th>
              </tr>
            </thead>
            <tbody>
              {data.leaderboard.map((entry) => (
                <tr key={entry.teamName}>
                  <td>{entry.rank}</td>
                  <td>{entry.teamName}</td>
                  <td>{entry.totalPoints}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ResourcePanel>
  );
}
