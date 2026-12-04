import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';
import App from '../src/App';
import {STORAGE_KEY} from '../src/constants/demoStudent';

describe('PathPilot interactive component flows', () => {
  it('updates assessment progress bar when answering a question', async () => {
    const user = userEvent.setup();
    render(<App />);

    const progressBar = screen.getByRole('progressbar', {name: 'Assessment completion'});
    expect(progressBar).toHaveAttribute('aria-valuenow', '0');

    await user.click(
      screen.getByRole('button', {
        name: 'Designing intuitive interfaces and interactive user experiences',
      }),
    );

    expect(progressBar).toHaveAttribute('aria-valuenow', '25');
    expect(screen.getByTestId('assessment-progress-text')).toHaveTextContent('25% complete');
  });

  it('allows selecting a career and displays skill gap report', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', {name: 'Careers'}));
    const selectButton = await screen.findByRole('button', {
      name: 'Select Frontend Product Engineer',
    });
    await user.click(selectButton);

    expect(
      screen.getByRole('heading', {name: /Skill Gap Report — Frontend Product Engineer/i}),
    ).toBeInTheDocument();
  });

  it('updates roadmap completion progress when ticking a milestone', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', {name: 'Careers'}));
    await user.click(await screen.findByRole('button', {name: 'Select Frontend Product Engineer'}));
    await user.click(screen.getByRole('button', {name: 'Roadmap'}));

    const milestoneCheckbox = await screen.findByRole('checkbox', {
      name: /Master TypeScript Strict Mode/i,
    });
    expect(screen.getByTestId('roadmap-progress-text')).toHaveTextContent('0% complete');

    await user.click(milestoneCheckbox);
    expect(screen.getByTestId('roadmap-progress-text')).toHaveTextContent('25% complete');
    expect(screen.getByTestId('status-roadmap-progress')).toHaveTextContent('25%');
  });

  it('increments the streak when marking a daily task done', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByTestId('status-streak-count')).toHaveTextContent('0 days');
    const taskCheckbox = screen.getByRole('checkbox', {
      name: /Complete 25 minutes of focused skill practice/i,
    });

    await user.click(taskCheckbox);
    expect(screen.getByTestId('status-streak-count')).toHaveTextContent('1 day');
    expect(screen.getByTestId('daily-streak-value')).toHaveTextContent('1d');
  });

  it('filters opportunities by category and search query', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', {name: 'Opportunities'}));
    const categorySelect = await screen.findByLabelText('Category');
    await user.selectOptions(categorySelect, 'hackathon');

    expect(screen.getByText('Applied AI Builders Hackathon')).toBeInTheDocument();
    expect(
      screen.queryByText('Summer Software Engineering Intern (Frontend)'),
    ).not.toBeInTheDocument();

    const searchInput = screen.getByLabelText('Search opportunities');
    await user.type(searchInput, 'Product');
    expect(screen.getByText('Product & Design Sprint Weekend')).toBeInTheDocument();
    expect(screen.queryByText('Applied AI Builders Hackathon')).not.toBeInTheDocument();
  });

  it('loads the demo student when clicking Load Demo Student and clears state on Reset', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', {name: 'Load Demo Student'}));
    expect(screen.getByText('Maya Chen')).toBeInTheDocument();
    expect(screen.getByText('Target: Frontend Product Engineer')).toBeInTheDocument();
    expect(screen.getByTestId('status-streak-count')).toHaveTextContent('4 days');

    await user.click(screen.getByRole('button', {name: 'Reset'}));
    expect(screen.getByText('Student Profile')).toBeInTheDocument();
    expect(screen.getByText('No career selected')).toBeInTheDocument();
    expect(screen.getByTestId('status-streak-count')).toHaveTextContent('0 days');

    const storedRaw = window.localStorage.getItem(STORAGE_KEY);
    expect(storedRaw).toContain('"currentStreak":0');
  });

  it('sends a mentor chat message and renders the mocked AI reply', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        rawText: JSON.stringify({
          reply: 'Start by writing unit tests for your progress utilities.',
          suggestedActions: ['Run npm test locally'],
        }),
      }),
    } as Response);

    render(<App />);

    await user.click(screen.getByRole('button', {name: 'Mentor'}));
    const input = await screen.findByLabelText('Ask your AI career mentor');
    await user.type(input, 'How should I practice testing?');
    await user.click(screen.getByRole('button', {name: 'Send'}));

    await waitFor(() => {
      expect(
        screen.getByText(/Start by writing unit tests for your progress utilities\./i),
      ).toBeInTheDocument();
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
