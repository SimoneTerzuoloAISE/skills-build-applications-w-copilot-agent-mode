import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App.js';

function renderRoute(route: string) {
  return render(<MemoryRouter initialEntries={[route]}><App /></MemoryRouter>);
}

describe('OctoFit form interactions', () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes('/api/workouts/suggestions/')) return new Response(JSON.stringify({ suggestions: [{ title: 'Intervals', reason: 'Build endurance' }] }), { status: 200 });
      return new Response(JSON.stringify({ teams: [] }), { status: 200 });
    }));
  });

  it('requests suggestions for the email entered in the workouts form', async () => {
    renderRoute('/workouts');
    await waitFor(() => expect(screen.getByText(/Intervals/)).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText(/user email/i), { target: { value: 'hubot@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /show suggestions/i }));
    await waitFor(() => expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/workouts\/suggestions\/hubot(%40|@)example\.com$/)));
  });

  it('creates a team from the form and shows the API error message on failure', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method === 'POST') return new Response(JSON.stringify({ error: 'mascot is required' }), { status: 400 });
      return new Response(JSON.stringify({ teams: [] }), { status: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);
    renderRoute('/teams');
    await waitFor(() => expect(screen.getByText(/no teams/i)).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText(/team name/i), { target: { value: 'Octocats' } });
    fireEvent.change(screen.getByLabelText(/mascot/i), { target: { value: 'Mona' } });
    fireEvent.click(screen.getByRole('button', { name: /create team/i }));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('mascot is required'));
    expect(fetchMock).toHaveBeenCalledWith('/api/teams', expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({ name: 'Octocats', mascot: 'Mona' }),
    }));
  });
});
