import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Authenticated } from '../../App';

const authState = vi.hoisted(() => ({ user: null, isLoading: false }));
vi.mock('../../hooks/useAuth', () => ({ useAuth: () => authState }));
vi.mock('../../components/Loading', () => ({
  Loading: ({ label }) => <div role="status">{label}</div>,
}));

function renderGuard(user, roles, isLoading = false) {
  authState.user = user;
  authState.isLoading = isLoading;
  return render(
    <MemoryRouter initialEntries={['/protected']}>
      <Routes>
        <Route element={<Authenticated roles={roles} />}>
          <Route path="/protected" element={<h1>Protected workspace</h1>} />
        </Route>
        <Route path="/login" element={<h1>Login page</h1>} />
        <Route path="/student" element={<h1>Student home</h1>} />
        <Route path="/mentor" element={<h1>Mentor home</h1>} />
        <Route path="/admin" element={<h1>Admin home</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('Authenticated route guard', () => {
  it('shows session restoration loading state', () => {
    renderGuard(null, ['student'], true);
    expect(screen.getByRole('status')).toHaveTextContent('Restoring your session');
  });

  it('redirects visitors without a user session to login', () => {
    renderGuard(null, ['student']);
    expect(screen.getByRole('heading', { name: 'Login page' })).toBeInTheDocument();
  });

  it.each(['student', 'mentor', 'admin'])('allows a matching %s role', role => {
    renderGuard({ role }, [role]);
    expect(screen.getByRole('heading', { name: 'Protected workspace' })).toBeInTheDocument();
  });

  it.each([
    ['student', 'Student home'],
    ['mentor', 'Mentor home'],
    ['admin', 'Admin home'],
  ])('redirects a %s from a forbidden route to their home', (role, expectedHeading) => {
    renderGuard({ role }, ['other-role']);
    expect(screen.getByRole('heading', { name: expectedHeading })).toBeInTheDocument();
  });
});
