import { screen, within } from '@testing-library/react';
import { getStave, isAvailable, toc } from '../../content';
import { renderApp } from '../../test/render';

describe('header og navigasjon', () => {
  it('markerer aktiv stave og deaktiverer staves uten innhold', () => {
    renderApp();
    const nav = screen.getByRole('navigation', { name: 'Staves' });
    expect(within(nav).getByRole('link', { name: /Stave I · Marley/ })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const available = toc.filter((s) => isAvailable(s.number));
    expect(within(nav).getAllByRole('link')).toHaveLength(available.length);
    const missing = toc.find((s) => !isAvailable(s.number));
    if (missing)
      expect(
        within(nav)
          .getByText(new RegExp(`Stave ${['I', 'II', 'III', 'IV', 'V'][missing.number - 1]} ·`))
          .closest('[aria-disabled]'),
      ).toHaveAttribute('aria-disabled', 'true');
  });

  it('siste stave slutter med «The End» og lenke til tittelsiden', () => {
    renderApp('/stave/5');
    expect(screen.getByText('The End')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the title page' })).toHaveAttribute('href', '/');
  });

  it('marginnotatene er skjult til leseren slår dem på', async () => {
    const { user } = renderApp();
    const notes = screen.getByRole('button', { name: 'Notes' });
    expect(notes).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('main')).toHaveClass('nonotes');
    await user.click(notes);
    expect(notes).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('main')).not.toHaveClass('nonotes');
  });

  it('viser Leechs illustrasjoner med bildetekst og alt-tekst', () => {
    renderApp();
    const ghost = screen.getByRole('img', { name: /Marley’s Ghost, wrapped in a long chain/ });
    expect(ghost.closest('figure')).toHaveTextContent('Marley’s Ghost · John Leech, 1843');
  });

  it('ordhjelpen kan slås av', async () => {
    const { user } = renderApp();
    expect(screen.getByRole('button', { name: 'flint' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reading settings' }));
    const wordHelp = screen.getByRole('group', { name: 'Word help' });
    await user.click(within(wordHelp).getByRole('button', { name: 'Off' }));
    expect(screen.queryByRole('button', { name: 'flint' })).not.toBeInTheDocument();
    expect(document.getElementById('the-cold-within-him-1')).toHaveTextContent(/Hard and sharp as flint/);
  });

  it('forheng og talglys er av fra starten, og kan slås på', async () => {
    const { user } = renderApp();
    expect(document.querySelector('.curtain, .candle')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Reading settings' }));
    await user.click(screen.getByRole('button', { name: 'As you read' }));
    await user.click(
      within(screen.getByRole('group', { name: /^A candle/ })).getByRole('button', { name: 'On' }),
    );
    expect(document.querySelector('.curtain')).toBeInTheDocument();
    expect(document.querySelector('.candle')).toBeInTheDocument();
    // Teksten bak forhenget er der fortsatt for skjermlesere.
    expect(document.getElementById('phantoms-in-the-air-8')).toBeVisible();
  });

  it('viser seksjoner med notater og drop cap på første avsnitt', () => {
    renderApp();
    expect(screen.getAllByRole('complementary')).toHaveLength(getStave(1)!.sections.length);
    expect(document.querySelector('.para.drop')).toHaveTextContent(/^Marley was dead/);
    expect(document.querySelectorAll('.para.drop')).toHaveLength(1);
  });

  it('notatpanelet kan felles ut', async () => {
    const { user } = renderApp();
    const [toggle] = screen.getAllByRole('button', { name: 'Show notes' });
    await user.click(toggle!);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(document.getElementById(toggle!.getAttribute('aria-controls')!)).toHaveClass('open');
  });
});

describe('innstillinger', () => {
  it('bytter tema og tekststørrelse og lagrer valget', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Reading settings' }));
    const panel = screen.getByRole('dialog', { name: 'Reading settings' });
    await user.click(within(panel).getByRole('button', { name: 'Dark' }));
    await user.click(within(panel).getByRole('button', { name: 'Large' }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.style.getPropertyValue('--fs')).toBe('22px');
    expect(JSON.parse(localStorage.getItem('carol-settings')!).state).toMatchObject({
      theme: 'dark',
      fontSize: 'large',
    });
  });

  it('lukkes med Esc og gir fokus tilbake', async () => {
    const { user } = renderApp();
    const button = screen.getByRole('button', { name: 'Reading settings' });
    await user.click(button);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });

  it('lukkes ved klikk utenfor', async () => {
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Reading settings' }));
    await user.click(screen.getByRole('heading', { level: 1 }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
