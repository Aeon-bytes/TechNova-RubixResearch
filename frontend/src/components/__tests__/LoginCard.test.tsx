import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { LoginCard } from '../LoginCard';

describe('LoginCard', () => {
  it('renders header and login form fields', () => {
    const handleSignIn = vi.fn();
    render(<LoginCard onSignIn={handleSignIn} />);

    expect(screen.getByText('Rubix Research')).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /sign in/i }).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
  });

  it('switches to create account mode when tab is clicked', () => {
    render(<LoginCard onSignIn={vi.fn()} />);

    const createAccountTab = screen.getByRole('button', { name: /create account/i });
    fireEvent.click(createAccountTab);

    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/academic role/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/department/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /register & continue/i })).toBeInTheDocument();
  });

  it('opens and submits forgot password modal', () => {
    render(<LoginCard onSignIn={vi.fn()} />);

    const forgotBtn = screen.getByRole('button', { name: /forgot password\?/i });
    fireEvent.click(forgotBtn);

    expect(screen.getByText('Reset Password')).toBeInTheDocument();

    const resetEmailInput = screen.getAllByPlaceholderText('researcher@university.edu')[1];
    fireEvent.change(resetEmailInput, { target: { value: 'user@test.com' } });

    const sendBtn = screen.getByRole('button', { name: /send reset link/i });
    fireEvent.click(sendBtn);

    expect(screen.getByText('Reset Link Sent!')).toBeInTheDocument();
  });
});
