import { render, screen } from '@testing-library/react';
import { App } from './App';

describe('App', () => {
  it('viser tittelen', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'A Christmas Carol' })).toBeInTheDocument();
  });
});
