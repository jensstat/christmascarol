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
import { getAudio } from '../../content';
import { useSystemDark } from '../../lib/useSystemDark';
import { resolveTheme, useSettings, type FontSize, type Theme } from '../../store/settings';
import { OfflineAudio } from '../offline/OfflineAudio';
import './settings.css';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export function SettingsMenu() {
  const [open, setOpen] = useState(false);
  const { theme, fontSize, wordHelp, reveal, candle } = useSettings();
  const { setTheme, setFontSize, setWordHelp, setReveal, setCandle } = useSettings();
  const stave = Number(useMatch('/stave/:n')?.params.n);
  const audio = getAudio(stave);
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
            <SegmentedControl<'on' | 'off'>
              label="Word help"
              value={wordHelp ? 'on' : 'off'}
              onChange={(v) => setWordHelp(v === 'on')}
              options={[
                { value: 'on', label: 'On' },
                { value: 'off', label: 'Off' },
              ]}
            />
            <p className="set-note">
              Underlined words give a modern meaning, a Norwegian translation and a little history.
            </p>
            <SegmentedControl<'all' | 'reveal'>
              label="The text appears"
              value={reveal ? 'reveal' : 'all'}
              onChange={(v) => setReveal(v === 'reveal')}
              options={[
                { value: 'all', label: 'All at once' },
                { value: 'reveal', label: 'As you read' },
              ]}
            />
            <SegmentedControl<'on' | 'off'>
              label="A candle that burns down through the stave"
              value={candle ? 'on' : 'off'}
              onChange={(v) => setCandle(v === 'on')}
              options={[
                { value: 'on', label: 'On' },
                { value: 'off', label: 'Off' },
              ]}
            />
            {audio && <OfflineAudio key={stave} audio={audio} label={`Stave ${ROMAN[stave - 1]}`} />}
          </div>
        </FloatingFocusManager>
      )}
    </>
  );
}
