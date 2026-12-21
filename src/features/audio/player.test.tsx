import { act, screen } from '@testing-library/react';
import { getStave } from '../../content';
import { renderApp } from '../../test/render';
import { sentences } from './speech';

class FakeUtterance {
  onend: (() => void) | null = null;
  voice = null;
  lang = '';
  rate = 1;
  constructor(public text: string) {}
}

function installSpeech() {
  const spoken: FakeUtterance[] = [];
  const synth = { speak: (u: FakeUtterance) => spoken.push(u), cancel: vi.fn(), getVoices: () => [] };
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance);
  return spoken;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('sentences', () => {
  it('deler tekst i setninger', () => {
    expect(sentences('Bah! Humbug. Merry Christmas')).toEqual(['Bah!', 'Humbug.', 'Merry Christmas']);
  });
});

describe('spiller', () => {
  it('viser en melding når nettleseren mangler stemme', () => {
    renderApp();
    expect(screen.getByRole('status')).toHaveTextContent(/no speech voice/);
    expect(screen.getByRole('button', { name: 'Play' })).toBeDisabled();
  });

  it('«lytt herfra» leser avsnittet og markerer det', async () => {
    const spoken = installSpeech();
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { user } = renderApp();
    const listen = screen.getAllByRole('button', { name: 'Listen from here' });
    await user.click(listen[2]!);
    act(() => void vi.advanceTimersByTime(100));
    expect(spoken[0]?.text).toBe('Scrooge knew he was dead?');
    expect(document.getElementById('marley-was-dead-3')).toHaveClass('on');
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '3');
  });

  it('går videre til neste avsnitt og med tastaturet på spolelinjen', async () => {
    installSpeech();
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Next paragraph' }));
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '2');
    screen.getByRole('slider').focus();
    await user.keyboard('{End}');
    const total = getStave(1)!.sections.reduce((n, s) => n + s.paragraphs.length, 0);
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', String(total));
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', String(total - 1));
  });

  it('bytter fart mellom 1×, 1,25× og 1,5×', async () => {
    const { user } = renderApp();
    const speed = screen.getByRole('button', { name: /Playback speed/ });
    await user.click(speed);
    expect(speed).toHaveTextContent('1.25×');
    await user.click(speed);
    expect(speed).toHaveTextContent('1.5×');
    await user.click(speed);
    expect(speed).toHaveTextContent('1×');
  });
});
