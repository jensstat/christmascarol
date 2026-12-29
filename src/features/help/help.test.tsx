import { act, fireEvent, screen, within } from '@testing-library/react';
import { toc } from '../../content';
import { loadHelp } from '../../content/help';
import { useSettings } from '../../store/settings';
import { renderApp } from '../../test/render';

await loadHelp(1);
afterEach(() => act(() => useSettings.setState({ explain: 'none', norwegian: false })));

const NO = /^Marley var død, for å begynne med det/;
const SOME = /^«Good upon ’Change»/;
const MORE = /^Den som sørget mest over Marley/;
const first = () => document.getElementById('marley-was-dead-1')!;

it('viser bare boka når hjelpen er av', () => {
  renderApp('/stave/1');
  fireEvent.click(first());
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  expect(document.querySelector('.help-mark')).toBeNull();
});

it('merker avsnitt med forklaring, og viser den i en popup', async () => {
  act(() => useSettings.setState({ explain: 'some' }));
  const { user } = renderApp('/stave/1');
  const [mark] = await screen.findAllByRole('button', { name: 'Explanation' });
  expect(screen.queryByText(SOME)).not.toBeInTheDocument();
  await user.click(mark!);
  expect(within(screen.getByRole('region', { name: 'Explanation' })).getByText(SOME)).toBeInTheDocument();
  expect(screen.queryByText(MORE)).not.toBeInTheDocument();
  expect(screen.queryByText(NO)).not.toBeInTheDocument();
  await user.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('skiller oversettelsen fra forklaringen', async () => {
  act(() => useSettings.setState({ explain: 'more', norwegian: true }));
  renderApp('/stave/1');
  await screen.findAllByRole('button', { name: 'Explanation' });
  fireEvent.click(first());
  const no = within(await screen.findByRole('region', { name: 'Norwegian translation' }));
  const why = within(screen.getByRole('region', { name: 'Explanation' }));
  expect(no.getByText(NO)).toBeInTheDocument();
  expect(why.getByText(SOME)).toBeInTheDocument();
  expect(why.getByText(MORE)).toBeInTheDocument();
  fireEvent.click(first());
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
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
