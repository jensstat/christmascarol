import { act, fireEvent, screen, within } from '@testing-library/react';
import { getAudio } from '../../content';
import { usePlayer } from '../../store/player';
import { renderApp } from '../../test/render';

beforeEach(() => {
  // jsdom har verken modale dialoger eller lyd.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  vi.spyOn(window.HTMLMediaElement.prototype, 'play').mockResolvedValue();
});
afterEach(() => vi.restoreAllMocks());

const at = (index: number, fraction = 0) => act(() => usePlayer.setState({ index, fraction }));

it('viser tittelen først, så bildet og teksten som hører til avsnittet', async () => {
  const { user } = renderApp('/stave/1');
  await user.click(screen.getByRole('button', { name: 'Lantern show' }));
  const show = screen.getByRole('dialog', { name: 'Lantern show' });
  expect(within(show).getByRole('heading', { name: 'Marley’s Ghost' })).toBeInTheDocument();
  expect(show.querySelector('.line')).toBeEmptyDOMElement();
  at(1, 0.01);
  expect(show.querySelector('.line')).toHaveTextContent(/^Mind! I don’t mean to say/);
  expect(show.querySelector('.shot.on img')).toHaveAttribute(
    'src',
    expect.stringContaining('manuscript-page-01'),
  );
});

it('styres med tastaturet og kan lukkes', async () => {
  const { user } = renderApp('/stave/1');
  await user.click(screen.getByRole('button', { name: 'Lantern show' }));
  const show = screen.getByRole('dialog', { name: 'Lantern show' });
  fireEvent.keyDown(show, { key: 'ArrowRight' });
  expect(usePlayer.getState().index).toBe(1);
  fireEvent.keyDown(show, { key: ' ' });
  expect(usePlayer.getState().playing).toBe(false);
  await user.click(within(show).getByRole('button', { name: 'Close the show' }));
  expect(screen.queryByRole('dialog', { name: 'Lantern show' })).not.toBeInTheDocument();
});

it('slutter med «The End» etter siste stave', () => {
  renderApp('/stave/5');
  act(() => usePlayer.getState().setShow(true));
  at(getAudio(5)!.starts.length - 1, 1);
  expect(screen.getByRole('dialog', { name: 'Lantern show' })).toHaveTextContent('The End');
});
