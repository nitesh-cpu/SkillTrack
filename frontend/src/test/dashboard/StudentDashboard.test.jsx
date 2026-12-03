import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StudentDashboardPage } from '../../pages/student/StudentPages';

const fixtures = vi.hoisted(() => ({ data: null, loading: false, error: null }));
vi.mock('../../hooks/useAuth', () => ({
  useAuth: () => ({ user: { id: 'student-1', name: 'Asha Patel', batch: '2028' } }),
}));
vi.mock('../../hooks/useApi', () => ({
  useApi: () => ({ data: fixtures.data, loading: fixtures.loading, error: fixtures.error, reload: vi.fn() }),
}));
vi.mock('../../components/Workspace', () => ({
  PageHeader: ({ title, description }) => <header><h1>{title}</h1><p>{description}</p></header>,
  QueryState: ({ loading, error }) => loading ? <div role="status">Loading dashboard</div> : error ? <div role="alert">{error}</div> : null,
  StatCard: ({ label, value }) => <article><span>{label}</span><strong>{value}</strong></article>,
  EmptyState: ({ title, detail }) => <section><h3>{title}</h3><p>{detail}</p></section>,
  Notice: ({ children }) => <div role="status">{children}</div>,
}));
vi.mock('../../components/Card', () => ({ Card: ({ children }) => <article>{children}</article> }));
vi.mock('../../components/SkillCard', () => ({ SkillCard: ({ skill }) => <div>{skill.name}: {skill.score}</div> }));
vi.mock('../../components/AchievementCard', () => ({ AchievementCard: ({ achievement }) => <div>{achievement.title}</div> }));
vi.mock('./LearningProgressSummary', () => ({ default: () => <div>Learning progress summary</div> }));

describe('StudentDashboardPage', () => {
  beforeEach(() => {
    fixtures.data = null;
    fixtures.loading = false;
    fixtures.error = null;
  });

  it('shows loading and error feedback', () => {
    fixtures.loading = true;
    const { rerender } = render(<StudentDashboardPage />);
    expect(screen.getByRole('status')).toHaveTextContent('Loading dashboard');
    fixtures.loading = false;
    fixtures.error = 'Dashboard API unavailable';
    rerender(<StudentDashboardPage />);
    expect(screen.getByRole('alert')).toHaveTextContent('Dashboard API unavailable');
  });

  it('renders dashboard stats and student-specific data', () => {
    fixtures.data = {
      skills: [{ id: 'skill-1', name: 'Java', score: 80, evidenceCount: 2, calculatedAt: '2026-01-01' }],
      totals: { achievements: 3, verified: 1, pending: 1, rejected: 1, tasks: 2 },
      recommendations: [{ type: 'TASK', message: 'Practice Java collections', skill: 'Java', skillId: 'skill-1' }],
      tasks: [{ id: 'task-1', title: 'Solve arrays', skill: 'DSA', deadline: 'Not set', status: 'Pending', priority: 'High' }],
      achievements: [{ id: 'achievement-1', title: 'Java project', status: 'Verified' }],
    };
    render(<StudentDashboardPage />);
    expect(screen.getByRole('heading', { name: /welcome back, asha/i })).toBeInTheDocument();
    expect(screen.getByText('Overall competency')).toBeInTheDocument();
    expect(screen.getByText('80')).toBeInTheDocument();
    expect(screen.getByText('Practice Java collections')).toBeInTheDocument();
    expect(screen.getByText('Solve arrays')).toBeInTheDocument();
    expect(screen.getByText('Java project')).toBeInTheDocument();
    expect(screen.getByText('Learning progress summary')).toBeInTheDocument();
  });

  it('shows empty states for no skills, recommendations, tasks, or submissions', () => {
    fixtures.data = {
      skills: [], totals: { achievements: 0, verified: 0, pending: 0, rejected: 0, tasks: 0 },
      recommendations: [], tasks: [], achievements: [],
    };
    render(<StudentDashboardPage />);
    expect(screen.getByText('Your skill scores will appear here')).toBeInTheDocument();
    expect(screen.getByText('No recommendations right now')).toBeInTheDocument();
    expect(screen.getByText('Nothing on your task list')).toBeInTheDocument();
    expect(screen.getByText('Your story starts here')).toBeInTheDocument();
  });
});
