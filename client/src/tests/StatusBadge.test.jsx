import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge, PriorityBadge } from '../components/StatusBadge';

describe('StatusBadge & PriorityBadge', () => {
  it('renders status text correctly', () => {
    render(<StatusBadge status="Resolved" />);
    expect(screen.getByText('Resolved')).toBeTruthy();
  });

  it('renders priority text correctly', () => {
    render(<PriorityBadge priority="Critical" />);
    expect(screen.getByText('Critical')).toBeTruthy();
  });
});
