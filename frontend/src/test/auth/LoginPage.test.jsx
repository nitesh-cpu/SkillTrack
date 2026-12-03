import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import LoginPage from '../../pages/auth/LoginPage';

const { mockLogin } = vi.hoisted(() => ({ mockLogin: vi.fn() }));
vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({ user: null, login: mockLogin }),
}));

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={['/login']}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/student" element={<h1>Student workspace</h1>} />
        <Route path="/mentor" element={<h1>Mentor workspace</h1>} />
        <Route path="/admin" element={<h1>Admin workspace</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => mockLogin.mockReset());

  it('renders account role tabs and credential inputs', () => {
    renderLogin();
    expect(screen.getByRole('tab', { name: /student/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /mentor/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /admin/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/institution email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
  });

  it('shows email validation feedback and skips authentication for invalid email', async () => {
    renderLogin();
    fireEvent.change(screen.getByLabelText(/institution email/i), { target: { value: 'invalid-email' } });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'password123' } });
    fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form'));
    expect(await screen.findByText('Enter a valid email address.')).toBeInTheDocument();
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('submits selected role credentials and routes to the returned workspace', async () => {
    mockLogin.mockResolvedValueOnce({ role: 'mentor' });
    renderLogin();
    fireEvent.click(screen.getByRole('tab', { name: /mentor/i }));
    fireEvent.change(screen.getByLabelText(/institution email/i), { target: { value: 'mentor@example.com' } });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'password123' } });
    fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form'));
    await waitFor(() => expect(mockLogin).toHaveBeenCalledWith({
      email: 'mentor@example.com', password: 'password123', role: 'mentor',
    }));
    expect(await screen.findByRole('heading', { name: 'Mentor workspace' })).toBeInTheDocument();
  });

  it('displays authentication errors returned by the service', async () => {
    mockLogin.mockRejectedValueOnce(new Error('Invalid credentials'));
    renderLogin();
    fireEvent.change(screen.getByLabelText(/institution email/i), { target: { value: 'student@example.com' } });
    fireEvent.change(screen.getByLabelText(/^password$/i), { target: { value: 'password123' } });
    fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form'));
    expect(await screen.findByText('Invalid credentials')).toBeInTheDocument();
  });
});
