import {render, screen, waitFor} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {describe, expect, it, vi} from 'vitest';
import App from '../src/App';
import {ErrorBoundary} from '../src/components/ErrorBoundary';

function ThrowingWidget(): never {
  throw new Error('Simulated crash');
}

describe('Edge cases and accessibility checks', () => {
  it('shows empty states for unselected roadmap and unmatched opportunity filters', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', {name: 'Roadmap'}));
    expect(await screen.findByText('No roadmap active yet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', {name: 'Opportunities'}));
    const search = await screen.findByLabelText('Search opportunities');
    await user.type(search, 'zzznonexistentquery');

    expect(screen.getByText('No opportunities match your current filters.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', {name: 'Clear Filters'}));
    expect(screen.getByText('Summer Software Engineering Intern (Frontend)')).toBeInTheDocument();
  });

  it('displays validation error on invalid input and API failure message on chat error', async () => {
    const user = userEvent.setup();
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Service offline'));

    render(<App />);

    // Invalid short skill input
    const skillInput = screen.getByLabelText('Current Skills');
    await user.type(skillInput, 'X');
    await user.click(screen.getByRole('button', {name: 'Add Skill'}));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Skill name must be at least 2 characters.',
    );

    // Empty mentor chat input
    await user.click(screen.getByRole('button', {name: 'Mentor'}));
    await user.click(await screen.findByRole('button', {name: 'Send'}));
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a message before sending.');

    // Valid message with failing API shows user-friendly fallback error notice
    const chatInput = screen.getByLabelText('Ask your AI career mentor');
    await user.type(chatInput, 'Give me internship advice');
    await user.click(screen.getByRole('button', {name: 'Send'}));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Service offline/i);
    });
  });

  it('renders ErrorBoundary fallback UI when a child throws', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <ErrorBoundary>
        <ThrowingWidget />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('button', {name: 'Try again'})).toBeInTheDocument();
    consoleSpy.mockRestore();
  });

  it('ensures buttons have accessible names, inputs have labels, and key elements use ARIA roles', () => {
    render(<App />);

    expect(screen.getByRole('navigation', {name: 'Primary navigation'})).toBeInTheDocument();
    expect(screen.getByLabelText('Your Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Major or Focus')).toBeInTheDocument();
    expect(screen.getByLabelText('Academic Year')).toBeInTheDocument();
    expect(screen.getByLabelText('Current Skills')).toBeInTheDocument();

    const buttons = screen.getAllByRole('button');
    for (const button of buttons) {
      expect(button).toHaveAccessibleName();
    }
  });
});
