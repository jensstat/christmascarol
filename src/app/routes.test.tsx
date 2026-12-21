import { screen } from '@testing-library/react';
import { isAvailable, toc } from '../content';
import { renderApp } from '../test/render';

const missing = toc.find((s) => !isAvailable(s.number));

describe('ruting', () => {
  it('viser tittelsiden med Dickens’ forord på forsiden', async () => {
    const { user } = renderApp('/');
    expect(screen.getByRole('heading', { level: 1, name: 'A Christmas Carol' })).toBeInTheDocument();
    expect(screen.getByText(/I have endeavoured in this Ghostly little book/)).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Begin reading' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Marley’s Ghost' })).toBeInTheDocument();
  });

  it('viser riktig stave for /stave/:n', () => {
    renderApp('/stave/2');
    expect(
      screen.getByRole('heading', { level: 1, name: 'The First of the Three Spirits' }),
    ).toBeInTheDocument();
    expect(document.getElementById('the-hour-itself-1')).toHaveTextContent(/^When Scrooge awoke/);
  });

  it.runIf(missing)('sier fra om staves som ikke er klare ennå', () => {
    renderApp(`/stave/${missing!.number}`);
    expect(screen.getByRole('heading', { level: 1, name: missing!.title })).toBeInTheDocument();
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
