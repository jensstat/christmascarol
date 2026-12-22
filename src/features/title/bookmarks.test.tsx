import { act, screen, waitFor, within } from '@testing-library/react';
import { useReading } from '../../store/reading';
import { renderApp } from '../../test/render';

describe('fortsett der du slapp', () => {
  it('tilbyr å begynne når man ikke har lest noe', () => {
    renderApp('/');
    expect(screen.getByRole('link', { name: 'Begin reading' })).toHaveAttribute('href', '/stave/1');
    expect(screen.queryByRole('link', { name: 'Continue reading' })).not.toBeInTheDocument();
  });

  it('lenker til avsnittet man sist var ved', async () => {
    useReading.getState().setLast({ stave: 2, id: 'the-hour-itself-3' });
    const { user } = renderApp('/');
    const link = screen.getByRole('link', { name: 'Continue reading' });
    expect(link).toHaveAttribute('href', '/stave/2#the-hour-itself-3');
    expect(screen.getByRole('link', { name: 'start from the beginning' })).toHaveAttribute(
      'href',
      '/stave/1',
    );
    await user.click(link);
    expect(
      screen.getByRole('heading', { level: 1, name: 'The First of the Three Spirits' }),
    ).toBeInTheDocument();
  });

  it('hopper over et lagret sted som ikke finnes lenger', () => {
    useReading.getState().setLast({ stave: 2, id: 'finnes-ikke-1' });
    renderApp('/');
    expect(screen.getByRole('link', { name: 'Begin reading' })).toBeInTheDocument();
  });
});

describe('bokmerker', () => {
  it('settes fra headeren for avsnittet man er ved, og merkes i teksten', async () => {
    const { user } = renderApp('/stave/1');
    // Vent til siden selv har målt stedet én gang, så målingen ikke overstyrer det vi setter her.
    await waitFor(() => expect(useReading.getState().last).not.toBeNull());
    act(() => useReading.getState().setLast({ stave: 1, id: 'marley-was-dead-2' }));
    const button = screen.getByRole('button', { name: 'Bookmark' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    await user.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(
      within(document.getElementById('marley-was-dead-2')!).getByRole('img', { name: 'Bookmarked' }),
    ).toBeInTheDocument();
    await user.click(button);
    expect(useReading.getState().bookmarks).toEqual([]);
  });

  it('listes på tittelsiden i lesorden og kan fjernes', async () => {
    useReading.getState().toggleBookmark({ stave: 3, id: 'tiny-tim-1' });
    useReading.getState().toggleBookmark({ stave: 1, id: 'marley-was-dead-4' });
    useReading.getState().toggleBookmark({ stave: 1, id: 'marley-was-dead-1' });
    const { user } = renderApp('/');
    const list = screen.getByRole('region', { name: 'Bookmarks' });
    const links = within(list).getAllByRole('link');
    expect(links.map((l) => l.getAttribute('href'))).toEqual([
      '/stave/1#marley-was-dead-1',
      '/stave/1#marley-was-dead-4',
      '/stave/3#tiny-tim-1',
    ]);
    expect(links[0]).toHaveTextContent(/Marley was dead: to begin with/);
    await user.click(within(list).getAllByRole('button', { name: /Remove bookmark/ })[0]!);
    expect(within(list).getAllByRole('link')).toHaveLength(2);
  });

  it('lagres i localStorage', () => {
    useReading.getState().toggleBookmark({ stave: 1, id: 'marley-was-dead-1' });
    const saved = JSON.parse(localStorage.getItem('carol-reading')!);
    expect(saved.state.bookmarks).toMatchObject([{ stave: 1, id: 'marley-was-dead-1' }]);
  });
});
