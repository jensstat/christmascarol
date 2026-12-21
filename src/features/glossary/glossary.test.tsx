import { screen, within } from '@testing-library/react';
import { renderApp } from '../../test/render';

describe('ordliste-popover', () => {
  it('viser betydning, norsk oversettelse og kontekst', async () => {
    const { user } = renderApp();
    await user.click(screen.getAllByRole('button', { name: 'door-nail' })[0]!);
    const dialog = screen.getByRole('dialog', { name: 'door-nail' });
    expect(within(dialog).getByText('steindød (dead as a door-nail)')).toHaveAttribute('lang', 'no');
    expect(dialog).toHaveTextContent('A large-headed nail');
    expect(dialog).toHaveTextContent('already an old saying');
  });

  it('lukkes med Esc og ×, og fokus går tilbake til ordet', async () => {
    const { user } = renderApp();
    const word = screen.getByRole('button', { name: 'flint' });
    await user.click(word);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(word).toHaveFocus();

    await user.click(word);
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(word).toHaveFocus();
  });

  it('fungerer med tastatur', async () => {
    const { user } = renderApp();
    screen.getByRole('button', { name: 'rime' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('dialog', { name: 'rime' })).toBeInTheDocument();
  });

  it('bare ett oppslag er åpent om gangen', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'flint' }));
    await user.click(screen.getByRole('button', { name: 'rime' }));
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.getByRole('dialog', { name: 'rime' })).toBeInTheDocument();
  });
});
