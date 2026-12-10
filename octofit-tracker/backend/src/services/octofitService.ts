import { Activity, Team, User, Workout } from '../models/index.js';

// Keep in sync with the points used by the seed data.
const POINTS_PER_MINUTE = 1;
const OBJECT_ID_PATTERN = /^[0-9a-fA-F]{24}$/;

function badRequest(message: string) {
  return Object.assign(new Error(message), { status: 400 });
}

function notFound(message: string) {
  return Object.assign(new Error(message), { status: 404 });
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function requireString(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') throw badRequest(`${field} is required`);
  return value.trim();
}

function parseObjectId(value: unknown, field: string): string {
  if (typeof value !== 'string' || !OBJECT_ID_PATTERN.test(value)) throw badRequest(`${field} must be a valid ID`);
  return value;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  const body = asRecord(input);
  const userId = parseObjectId(body.userId, 'userId');
  const teamId = parseObjectId(body.teamId, 'teamId');
  const type = requireString(body.type, 'type');
  const minutes = body.minutes;
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) throw badRequest('minutes must be a positive number');

  const [userExists, teamExists] = await Promise.all([User.exists({ _id: userId }), Team.exists({ _id: teamId })]);
  if (!userExists) throw notFound('User not found');
  if (!teamExists) throw notFound('Team not found');

  const activity = await Activity.create({
    user: userId,
    team: teamId,
    type,
    minutes,
    points: minutes * POINTS_PER_MINUTE,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  const body = asRecord(input);
  const name = requireString(body.name, 'name');
  const mascot = requireString(body.mascot, 'mascot');
  if (body.members !== undefined && !Array.isArray(body.members)) throw badRequest('members must be an array of IDs');
  const members = [...new Set(((body.members as unknown[] | undefined) ?? []).map((id) => parseObjectId(id, 'members')))];

  if (members.length > 0) {
    const foundCount = await User.countDocuments({ _id: { $in: members } });
    if (foundCount !== members.length) throw notFound('One or more members not found');
  }

  const team = await Team.create({ name, mascot, members });
  return team.toObject();
}

export async function getLeaderboard() {
  const [teams, totals] = await Promise.all([
    Team.find().select('name').lean(),
    Activity.aggregate<{ _id: unknown; totalPoints: number }>([
      { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    ]),
  ]);
  const pointsByTeam = new Map(totals.map((row) => [String(row._id), row.totalPoints]));

  return teams
    .map((team) => ({ teamName: team.name, totalPoints: pointsByTeam.get(String(team._id)) ?? 0 }))
    .sort((a, b) => b.totalPoints - a.totalPoints || a.teamName.localeCompare(b.teamName))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

const FOCUS_BY_ACTIVITY_TYPE: Record<string, string> = { run: 'endurance', cycle: 'endurance', strength: 'strength' };

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) throw notFound('User not found');

  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const candidates: Array<{ focus: string; reason: string }> = [];
  if (user.fitnessGoal) candidates.push({ focus: user.fitnessGoal, reason: `Matches your fitness goal: ${user.fitnessGoal}.` });
  const activityFocus = recentActivity ? FOCUS_BY_ACTIVITY_TYPE[recentActivity.type] : undefined;
  if (recentActivity && activityFocus) candidates.push({ focus: activityFocus, reason: `Matches your recent ${recentActivity.type} activity.` });

  for (const { focus, reason } of candidates) {
    const workouts = await Workout.find({ focus }).lean();
    if (workouts.length > 0) return workouts.map((workout) => ({ ...workout, reason }));
  }
  return [];
}

export { User };
