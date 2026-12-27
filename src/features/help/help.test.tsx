import { act, fireEvent, screen } from '@testing-library/react';
import { getStave } from '../../content';
import { loadHelp } from '../../content/help';
import { useSettings } from '../../store/settings';
import { renderApp } from '../../test/render';

await loadHelp(1);
afterEach(() => act(() => useSettings.setState({ explain: 'none', norwegian: 'off' })));

const NO = /^Marley var død, for å begynne med det/;
const SOME = /^«Good upon ’Change»/;
const MORE = /^Den som sørget mest over Marley/;

it('viser bare boka når hjelpen er av', () => {
  renderApp('/stave/1');
  for (const t of [NO, SOME, MORE]) expect(screen.queryByText(t)).not.toBeInTheDocument();
});

it('viser mer forklaring for hvert nivå', async () => {
  const { user } = renderApp('/stave/1');
  await user.click(screen.getByRole('button', { name: 'Reading settings' }));
  await user.click(screen.getByRole('button', { name: 'Some' }));
  expect(await screen.findByText(SOME)).toBeInTheDocument();
  expect(screen.queryByText(MORE)).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'More' }));
  expect(screen.getByText(MORE)).toBeInTheDocument();
  expect(screen.queryByText(NO)).not.toBeInTheDocument();
});

it('oversetter avsnittet man trykker på, og skjuler det igjen', async () => {
  act(() => useSettings.setState({ norwegian: 'tap' }));
  const { user } = renderApp('/stave/1');
  const [button] = await screen.findAllByRole('button', { name: 'Norwegian translation' });
  const p = document.getElementById('marley-was-dead-1')!;
  fireEvent.click(p);
  expect(screen.getByText(NO)).toHaveAttribute('class', 'help-no');
  expect(button).toHaveAttribute('aria-expanded', 'true');
  await user.click(button!);
  expect(screen.queryByText(NO)).not.toBeInTheDocument();
});

it('har hele staven på norsk når man vil ha det', async () => {
  act(() => useSettings.setState({ norwegian: 'always' }));
  renderApp('/stave/1');
  expect(await screen.findByText(NO)).toBeInTheDocument();
  const count = getStave(1)!.sections.reduce((n, s) => n + s.paragraphs.length, 0);
  expect(document.querySelectorAll('.help-no')).toHaveLength(count);
});

it('tilbyr ikke hjelp i staver som ikke har fått den ennå', async () => {
  const { user } = renderApp('/stave/2');
  await user.click(screen.getByRole('button', { name: 'Reading settings' }));
  expect(screen.queryByText('Norwegian translation')).not.toBeInTheDocument();
});
