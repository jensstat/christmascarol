import {
  autoUpdate,
  FloatingFocusManager,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from '@floating-ui/react';
import { useState } from 'react';
import { useMatch } from 'react-router';
import { SegmentedControl } from '../../components/SegmentedControl';
import { Switch } from '../../components/Switch';
import { getAudio } from '../../content';
import { hasHelp } from '../../content/help';
import { useSystemDark } from '../../lib/useSystemDark';
import { resolveTheme, useSettings, type Explain, type FontSize, type Theme } from '../../store/settings';
import { usePlayer, type Sleep } from '../../store/player';
import { RoomVolume } from '../fire/RoomVolume';
import { useFire } from '../fire/useFireSound';
import { OfflineAudio } from '../offline/OfflineAudio';
import './settings.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

const sleepFrom = (v: 'book' | 'stave' | 'time'): Sleep =>
  v === 'book' ? null : v === 'stave' ? 'stave' : Date.now() + 30 * 60_000;

export function SettingsMenu() {
  const [open, setOpen] = useState(false);
  const { theme, fontSize, wordHelp, reveal, candle } = useSettings();
  const { setTheme, setFontSize, setWordHelp, setReveal, setCandle } = useSettings();
  const { explain, norwegian, setExplain, setNorwegian } = useSettings();
  const stave = Number(useMatch('/stave/:n')?.params.n);
  const audio = getAudio(stave);
  const sleep = usePlayer((s) => s.sleep);
  const setSleep = usePlayer((s) => s.setSleep);
  const { on: fire, setOn: setFire } = useFire();
  const systemDark = useSystemDark();
  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: 'bottom-end',
    middleware: [offset(8), shift({ padding: 12 })],
    whileElementsMounted: autoUpdate,
  });
  const { setReference, setFloating } = refs;
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useClick(context),
    useDismiss(context),
    useRole(context, { role: 'dialog' }),
  ]);

  return (
    <>
      <button
        ref={setReference}
        type="button"
        className="ib"
        aria-label="Reading settings"
        {...getReferenceProps()}
      >
        <span className="aa" aria-hidden="true">
          Aa
        </span>
      </button>
      {open && (
        <FloatingFocusManager context={context} modal={false} returnFocus>
          <div
            ref={setFloating}
            style={floatingStyles}
            className="popover settings"
            aria-label="Reading settings"
            {...getFloatingProps()}
          >
            <SegmentedControl<FontSize>
              label="Text size"
              value={fontSize}
              onChange={setFontSize}
              options={[
                { value: 'small', label: 'Small' },
                { value: 'medium', label: 'Medium' },
                { value: 'large', label: 'Large' },
              ]}
            />
            <SegmentedControl<Theme>
              label="Page"
              value={resolveTheme(theme, systemDark)}
              onChange={setTheme}
              options={[
                { value: 'light', label: 'Light' },
                { value: 'sepia', label: 'Sepia' },
                { value: 'red', label: 'Red' },
                { value: 'dark', label: 'Dark' },
              ]}
            />
            <Switch
              label="Word help"
              note="Meanings and Norwegian translations for underlined words"
              on={wordHelp}
              onChange={setWordHelp}
            />
            {hasHelp(stave) && (
              <>
                <Switch
                  label="Norwegian translation"
                  note="A button beside each paragraph"
                  on={norwegian}
                  onChange={setNorwegian}
                />
                <SegmentedControl<Explain>
                  label="Explanations in Norwegian"
                  value={explain}
                  onChange={setExplain}
                  options={[
                    { value: 'none', label: 'None' },
                    { value: 'some', label: 'Some' },
                    { value: 'more', label: 'More' },
                  ]}
                />
                {explain !== 'none' && (
                  <p className="seg-note">Tap * beside a paragraph to see the explanation.</p>
                )}
              </>
            )}
            {/* Det man sjelden endrer, ligger sammenslått, så menyen er kort. */}
            <details className="more">
              <summary>More settings</summary>
              <SegmentedControl<'all' | 'reveal'>
                label="The text appears"
                value={reveal ? 'reveal' : 'all'}
                onChange={(v) => setReveal(v === 'reveal')}
                options={[
                  { value: 'all', label: 'All at once' },
                  { value: 'reveal', label: 'As you read' },
                ]}
              />
              <Switch label="Candle" note="Burns down as you read" on={candle} onChange={setCandle} />
              {audio && (
                <>
                  <Switch
                    label="Fireside"
                    note="The sound of a fire while you read"
                    on={fire}
                    onChange={setFire}
                  />
                  {fire && <RoomVolume label="Fireside volume" />}
                  <SegmentedControl<'book' | 'stave' | 'time'>
                    label="The audiobook stops after"
                    value={sleep === null ? 'book' : sleep === 'stave' ? 'stave' : 'time'}
                    onChange={(v) => setSleep(sleepFrom(v))}
                    options={[
                      { value: 'book', label: 'The book' },
                      { value: 'stave', label: 'This stave' },
                      { value: 'time', label: '30 minutes' },
                    ]}
                  />
                </>
              )}
              {audio && <OfflineAudio key={stave} audio={audio} label={`Stave ${ROMAN[stave - 1]}`} />}
            </details>
          </div>
        </FloatingFocusManager>
      )}
    </>
  );
}
