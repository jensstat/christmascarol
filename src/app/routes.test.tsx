import { screen } from '@testing-library/react';
import { renderApp } from '../test/render';

describe('ruting', () => {
  it('sender forsiden til Stave I', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { level: 1, name: 'Marley’s Ghost' })).toBeInTheDocument();
  });

  it('viser riktig stave for /stave/:n', () => {
    renderApp('/stave/2');
    expect(
      screen.getByRole('heading', { level: 1, name: 'The First of the Three Spirits' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/coming soon/i, { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'start with Stave I' })).toHaveAttribute('href', '/stave/1');
  });

  it.each(['/finnes-ikke', '/stave/9', '/stave/abc'])('viser 404 for %s', (path) => {
    renderApp(path);
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
  });

  it('gir hvert avsnitt en stabil id det kan lenkes til', () => {
    renderApp('/stave/1#marley-was-dead-2');
    expect(document.getElementById('marley-was-dead-2')).toHaveTextContent(/^Mind!/);
  });
});
