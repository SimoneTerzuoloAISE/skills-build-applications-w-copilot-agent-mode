export interface Activity {
  _id: string;
  type: string;
  minutes: number;
  points: number;
  occurredAt: string;
}

export interface Team {
  _id: string;
  name: string;
  mascot: string;
  members: string[];
}

export interface LeaderboardEntry {
  teamName: string;
  totalPoints: number;
  rank: number;
}

export interface WorkoutSuggestion {
  _id: string;
  title: string;
  focus: string;
  minutes: number;
  difficulty: string;
  reason: string;
}
