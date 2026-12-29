import { act, fireEvent, screen, within } from '@testing-library/react';
import { toc } from '../../content';
import { loadHelp } from '../../content/help';
import { usePlayer } from '../../store/player';
import { useSettings } from '../../store/settings';
import { renderApp } from '../../test/render';

await loadHelp(1);
afterEach(() => act(() => useSettings.setState({ explain: 'none', norwegian: false })));

const NO = /^Marley var død, for å begynne med det/;
const SOME = /^«Good upon ’Change»/;
const MORE = /^Den som sørget mest over Marley/;
const first = () => within(document.getElementById('marley-was-dead-1')!);
const second = () => within(document.getElementById('marley-was-dead-2')!);

it('viser bare boka når hjelpen er av', () => {
  renderApp('/stave/1');
  expect(screen.queryByRole('button', { name: 'Explanation' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Norwegian translation' })).not.toBeInTheDocument();
});

it('viser mer forklaring på det høyeste nivået', async () => {
  act(() => useSettings.setState({ explain: 'some' }));
  const { user } = renderApp('/stave/1');
  await user.click(await first().findByRole('button', { name: 'Explanation' }));
  expect(within(screen.getByRole('dialog', { name: 'Explanation' })).getByText(SOME)).toBeInTheDocument();
  expect(screen.queryByText(MORE)).not.toBeInTheDocument();
  act(() => useSettings.setState({ explain: 'more' }));
  expect(screen.getByText(MORE)).toBeInTheDocument();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('lar leseren velge mellom oversettelse og forklaring', async () => {
  act(() => useSettings.setState({ explain: 'some', norwegian: true }));
  const { user } = renderApp('/stave/1');
  await user.click(await first().findByRole('button', { name: 'Norwegian translation' }));
  expect(screen.getByRole('dialog', { name: 'Norwegian translation' })).toBeInTheDocument();
  expect(screen.getByText(NO)).toBeInTheDocument();
  expect(screen.queryByText(SOME)).not.toBeInTheDocument();
  await user.click(first().getByRole('button', { name: 'Explanation' }));
  expect(screen.getByRole('dialog', { name: 'Explanation' })).toBeInTheDocument();
  expect(screen.queryByText(NO)).not.toBeInTheDocument();
  await user.click(first().getByRole('button', { name: 'Explanation' }));
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

describe('lydboken mens man leser hjelpen', () => {
  const playing = () => usePlayer.getState().playing;
  const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));

  it('venter til hjelpen er lukket, også når man går fra en hjelp til en annen', async () => {
    act(() => useSettings.setState({ explain: 'some', norwegian: true }));
    const { user } = renderApp('/stave/1');
    const button = await first().findByRole('button', { name: 'Norwegian translation' });
    act(() => usePlayer.getState().play(0));
    await user.click(button);
    expect(playing()).toBe(false);
    await user.click(first().getByRole('button', { name: 'Explanation' }));
    await wait(500);
    expect(playing()).toBe(false);
    await user.keyboard('{Escape}');
    await wait(500);
    expect(playing()).toBe(true);
  });

  it('starter ikke av seg selv når leseren hadde stoppet den', async () => {
    act(() => useSettings.setState({ norwegian: true }));
    const { user } = renderApp('/stave/1');
    const button = await first().findByRole('button', { name: 'Norwegian translation' });
    act(() => usePlayer.getState().play(0));
    act(() => usePlayer.getState().pause());
    await user.click(button);
    await user.keyboard('{Escape}');
    await wait(500);
    expect(playing()).toBe(false);
  });

  it('stopper og starter når man trykker på avsnittet som leses, eller på mellomrom', async () => {
    const { user } = renderApp('/stave/1');
    act(() => usePlayer.getState().play(0));
    const p = document.getElementById('marley-was-dead-1')!;
    fireEvent.click(p);
    expect(playing()).toBe(false);
    fireEvent.click(p);
    expect(playing()).toBe(true);
    fireEvent.click(document.getElementById('marley-was-dead-2')!);
    expect(usePlayer.getState()).toMatchObject({ playing: true, index: 0 });
    await user.click(first().getByRole('button', { name: 'Pause the audiobook' }));
    expect(playing()).toBe(false);
    fireEvent.keyDown(document.body, { key: ' ' });
    expect(playing()).toBe(true);
    await user.click(second().getByRole('button', { name: 'Listen from here' }));
    expect(usePlayer.getState()).toMatchObject({ playing: true, index: 1 });
  });
});

it('beholder valget fra da oversettelsen hadde tre nivåer', async () => {
  localStorage.setItem('carol-settings', JSON.stringify({ state: { norwegian: 'always' }, version: 1 }));
  await act(() => useSettings.persist.rehydrate());
  expect(useSettings.getState().norwegian).toBe(true);
  localStorage.setItem('carol-settings', JSON.stringify({ state: { norwegian: 'off' }, version: 1 }));
  await act(() => useSettings.persist.rehydrate());
  expect(useSettings.getState().norwegian).toBe(false);
});

it('finnes i alle stavene', async () => {
  for (const { number } of toc) {
    const help = await loadHelp(number);
    expect(help?.number).toBe(number);
  }
});
