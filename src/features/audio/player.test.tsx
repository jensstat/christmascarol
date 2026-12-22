import { act, screen } from '@testing-library/react';
import { getAudio, getStave } from '../../content';
import { usePlayer } from '../../store/player';
import { renderApp } from '../../test/render';
import { formatTime, paragraphAt, positionAt } from './audiobook';
import { sentences } from './speech';

// Lydboken kan slås av per test, så nettleserstemmen (reserven) også testes.
const flags = vi.hoisted(() => ({ audiobook: true }));
vi.mock('../../content', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../content')>();
  return { ...real, getAudio: (n: number) => (flags.audiobook ? real.getAudio(n) : undefined) };
});

class FakeAudio extends EventTarget {
  static last: FakeAudio;
  currentTime = 0;
  readyState = 1;
  playbackRate = 1;
  volume = 1;
  preload = '';
  src = '';
  play = vi.fn(() => Promise.resolve());
  pause = vi.fn();
  load = vi.fn();
  removeAttribute = vi.fn();
  constructor() {
    super();
    FakeAudio.last = this;
  }
}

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
  flags.audiobook = true;
});

describe('lydbok', () => {
  const audio = getAudio(1)!;

  it('finner avsnittet ut fra tiden', () => {
    expect(paragraphAt([0, 10, 20], 15)).toBe(1);
    expect(paragraphAt([5, 10, 20], 0)).toBe(0);
    expect(positionAt({ ...audio, starts: [0, 10, 20], duration: 30 }, 25)).toEqual({
      index: 2,
      fraction: 0.5,
    });
    expect(formatTime(3725)).toBe('1:02:05');
    expect(formatTime(65)).toBe('1:05');
  });

  it('«lytt herfra» spoler til avsnittet og spiller innlesningen', async () => {
    vi.stubGlobal('Audio', FakeAudio);
    const { user } = renderApp();
    expect(screen.getByRole('region', { name: 'Read-aloud player' })).toHaveTextContent(
      `Read by ${audio.reader}`,
    );
    await user.click(screen.getAllByRole('button', { name: 'Listen from here' })[2]!);
    expect(FakeAudio.last.currentTime).toBe(audio.starts[2]);
    expect(FakeAudio.last.play).toHaveBeenCalled();
    expect(document.getElementById('marley-was-dead-3')).toHaveClass('on');
  });

  it('markerer avsnittet som leses når tiden går', async () => {
    vi.stubGlobal('Audio', FakeAudio);
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Play' }));
    act(() => {
      FakeAudio.last.currentTime = audio.starts[5]! + 0.5;
      FakeAudio.last.dispatchEvent(new Event('timeupdate'));
    });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '6');
    expect(document.getElementById('the-cold-within-him-1')).toHaveClass('on');
  });

  const endStave = () => act(() => void FakeAudio.last.dispatchEvent(new Event('ended')));

  it('går rett videre til neste stave', async () => {
    vi.stubGlobal('Audio', FakeAudio);
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Play' }));
    const element = FakeAudio.last;
    endStave();
    expect(
      screen.getByRole('heading', { level: 1, name: 'The First of the Three Spirits' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument();
    // Samme element, ellers får ikke iPhone lov til å spille videre.
    expect(FakeAudio.last).toBe(element);
    expect(element.src).toBe(getAudio(2)!.src);
  });

  it('stopper etter staven når man har bedt om det, og etter den siste', async () => {
    vi.stubGlobal('Audio', FakeAudio);
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Reading settings' }));
    await user.click(screen.getByRole('button', { name: 'This stave' }));
    await user.click(screen.getByRole('button', { name: 'Play' }));
    endStave();
    expect(screen.getByRole('heading', { level: 1, name: 'Marley’s Ghost' })).toBeInTheDocument();
    expect(usePlayer.getState()).toMatchObject({ playing: false, sleep: null });
  });

  it('blir stående på slutten, og begynner forfra først når man trykker play', async () => {
    vi.stubGlobal('Audio', FakeAudio);
    renderApp('/stave/5');
    const book = getAudio(5)!;
    act(() => usePlayer.getState().play(book.starts.length - 1));
    FakeAudio.last.currentTime = book.duration;
    act(() => void FakeAudio.last.dispatchEvent(new Event('ended')));
    expect(FakeAudio.last.currentTime).toBe(book.duration);
    expect(usePlayer.getState()).toMatchObject({ index: book.starts.length - 1, fraction: 1 });
    act(() => usePlayer.getState().play());
    expect(FakeAudio.last.currentTime).toBe(book.starts[0]);
  });

  it('forestillingen begynner der oppleseren sier tittelen', () => {
    // jsdom har ikke modale dialoger.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    vi.stubGlobal('Audio', FakeAudio);
    renderApp('/stave/1');
    act(() => {
      usePlayer.getState().setShow(true);
      usePlayer.getState().play();
    });
    expect(FakeAudio.last.currentTime).toBe(audio.title);
    act(() => usePlayer.getState().setShow(false));
  });

  it('innsovningstimeren toner ut og stopper', async () => {
    vi.stubGlobal('Audio', FakeAudio);
    const { user } = renderApp();
    await user.click(screen.getByRole('button', { name: 'Play' }));
    const tick = (left: number) =>
      act(() => {
        usePlayer.setState({ sleep: Date.now() + left });
        FakeAudio.last.dispatchEvent(new Event('timeupdate'));
      });
    tick(20 * 60_000);
    expect(screen.getByText(/stops in 20 min/)).toBeInTheDocument();
    tick(7_500);
    expect(FakeAudio.last.volume).toBeCloseTo(0.5, 1);
    tick(-1);
    expect(usePlayer.getState()).toMatchObject({ playing: false, sleep: null });
    expect(FakeAudio.last.volume).toBe(1);
  });
});

describe('sentences', () => {
  it('deler tekst i setninger', () => {
    expect(sentences('Bah! Humbug. Merry Christmas')).toEqual(['Bah!', 'Humbug.', 'Merry Christmas']);
  });
});

describe('spiller med nettleserstemme', () => {
  beforeEach(() => {
    flags.audiobook = false;
  });

  it('sier fra om nytt sted når man hopper, men ikke mens det leses', async () => {
    const { user } = renderApp('/stave/1');
    const total = getStave(1)!.sections.reduce((n, s) => n + s.paragraphs.length, 0);
    await user.click(screen.getByRole('button', { name: 'Next paragraph' }));
    expect(screen.getByText(new RegExp(`^Paragraph 2 of ${total}, `))).toHaveAttribute('aria-live', 'polite');
    act(() => usePlayer.setState({ playing: true }));
    expect(screen.queryByText(new RegExp(`^Paragraph 2 of ${total}, `))).not.toBeInTheDocument();
  });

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
