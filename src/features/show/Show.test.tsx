import { act, fireEvent, screen, within } from '@testing-library/react';
import { getAudio } from '../../content';
import { usePlayer } from '../../store/player';
import { useSettings } from '../../store/settings';
import { useFire } from '../fire/useFireSound';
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
    expect.stringContaining('maclise-charles-dickens'),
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

describe('slutten på boka', () => {
  const finish = () => {
    renderApp('/stave/5');
    act(() => usePlayer.getState().setShow(true));
    at(getAudio(5)!.starts.length - 1, 1);
    return within(screen.getByRole('dialog', { name: 'Lantern show' }));
  };

  it('lar leseren blåse ut lyset før «The End»', () => {
    const show = finish();
    expect(show.queryByText('The End')).not.toBeInTheDocument();
    fireEvent.click(show.getByRole('button', { name: 'Blow out the candle' }));
    expect(show.getByText('The End')).toBeInTheDocument();
  });

  it('slukker lyset av seg selv når ingen gjør noe', () => {
    vi.useFakeTimers();
    const show = finish();
    act(() => vi.advanceTimersByTime(15_100));
    expect(show.getByText('The End')).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('sier fra når mikrofonen ikke er tilgjengelig', async () => {
    const getUserMedia = vi.fn().mockRejectedValue(new Error('nei'));
    vi.stubGlobal('navigator', Object.assign(Object.create(navigator), { mediaDevices: { getUserMedia } }));
    const show = finish();
    await act(async () => fireEvent.click(show.getByRole('button', { name: 'Use your own breath' })));
    expect(show.getByRole('status')).toHaveTextContent('The microphone is not available');
    expect(show.getByRole('button', { name: 'Blow out the candle' })).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});

it('viser helst bildene til tegneren man velger', async () => {
  const { user } = renderApp('/stave/1');
  await user.click(screen.getByRole('button', { name: 'Lantern show' }));
  const show = within(screen.getByRole('dialog', { name: 'Lantern show' }));
  await user.click(show.getByRole('button', { name: 'Sounds and pictures' }));
  await user.selectOptions(show.getByRole('combobox', { name: 'Pictures by' }), 'Arthur Rackham');
  expect(useSettings.getState().showArtist).toBe('rackham');
  act(() => useSettings.getState().setShowArtist(null));
});

it('viser hvor man er, og kan spole og bytte stave', async () => {
  const { user } = renderApp('/stave/1');
  await user.click(screen.getByRole('button', { name: 'Lantern show' }));
  const show = within(screen.getByRole('dialog', { name: 'Lantern show' }));
  const place = show.getByRole('slider', { name: 'Place in the stave' });
  fireEvent.change(place, { target: { value: '600' } });
  expect(usePlayer.getState().index).toBeGreaterThan(5);
  expect(place).toHaveAttribute('aria-valuetext', expect.stringMatching(/^(9:5\d|10:0\d) of /));
  expect(show.getByText(/^\d+ min left$/)).toBeInTheDocument();
  // Piltastene på skyveknappen flytter ikke også et avsnitt.
  const { index } = usePlayer.getState();
  fireEvent.keyDown(place, { key: 'ArrowRight' });
  expect(usePlayer.getState().index).toBe(index);
  await user.click(show.getByRole('button', { name: /^Stave III,/ }));
  const next = within(await screen.findByRole('dialog', { name: 'Lantern show' }));
  expect(await next.findByRole('heading', { name: 'The Second of the Three Spirits' })).toBeInTheDocument();
  expect(usePlayer.getState()).toMatchObject({ stave: 3, index: 0, playing: true });
});

it('har lydene av til man velger dem, og volumet kan justeres', async () => {
  const { user } = renderApp('/stave/1');
  await user.click(screen.getByRole('button', { name: 'Lantern show' }));
  const show = within(screen.getByRole('dialog', { name: 'Lantern show' }));
  await user.click(show.getByRole('button', { name: 'Sounds and pictures' }));
  for (const name of ['Fire', 'Wind', 'Bells'])
    expect(show.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'false');
  await user.click(show.getByRole('button', { name: 'Wind' }));
  expect(useFire.getState()).toMatchObject({ on: false, wind: true, bells: false });
  fireEvent.change(show.getByRole('slider', { name: 'Volume' }), { target: { value: '20' } });
  expect(useSettings.getState().roomVolume).toBe(0.2);
  act(() => useFire.setState({ wind: false }));
});

it('skjuler alle kontrollene, også på pause og med lydpanelet åpent', () => {
  vi.useFakeTimers();
  renderApp('/stave/1');
  act(() => usePlayer.getState().setShow(true));
  const el = screen.getByRole('dialog', { name: 'Lantern show' });
  const show = within(el);
  fireEvent.keyDown(el, { key: ' ' });
  act(() => usePlayer.getState().pause());
  expect(usePlayer.getState().playing).toBe(false);
  fireEvent.click(show.getByRole('button', { name: 'Sounds and pictures' }));
  expect(el).toHaveClass('awake');
  expect(show.getByRole('button', { name: 'Fire' })).toBeInTheDocument();
  act(() => vi.advanceTimersByTime(8100));
  expect(el).not.toHaveClass('awake');
  expect(show.queryByRole('button', { name: 'Fire' })).not.toBeInTheDocument();
  // Et trykk på bildet henter dem fram, og et til skjuler dem med en gang. Det samme gjør H.
  const tap = () => {
    fireEvent.pointerDown(el);
    fireEvent.click(el);
  };
  tap();
  expect(el).toHaveClass('awake');
  tap();
  expect(el).not.toHaveClass('awake');
  fireEvent.keyDown(el, { key: 'h' });
  expect(el).toHaveClass('awake');
  fireEvent.keyDown(el, { key: 'h' });
  expect(el).not.toHaveClass('awake');
  vi.useRealTimers();
});
