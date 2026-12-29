import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingPortal,
  limitShift,
  offset,
  shift,
  size,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from '@floating-ui/react';
import { useId } from 'react';
import { useHoldAudio } from '../audio/holdAudio';
import './help.css';

/** Avstand til kantene, med plass til toppen og til spilleren nederst. */
const PADDING = { top: 72, left: 0, right: 0, bottom: 80 };

interface Props {
  /** Avsnittet hjelpen gjelder. */
  anchor: Element;
  title: string;
  /** Teksten, på norsk. */
  text: string[];
  onClose: () => void;
}

/** Oversettelsen eller forklaringen i et eget kort under avsnittet, så den ikke forveksles med boka. */
export function HelpPopup({ anchor, title, text, onClose }: Props) {
  const headingId = useId();
  useHoldAudio(true);
  const { refs, floatingStyles, context } = useFloating({
    open: true,
    onOpenChange: (open) => !open && onClose(),
    elements: { reference: anchor },
    placement: 'bottom-start',
    middleware: [
      offset(6),
      // Like bredt som avsnittet. Må stå før flip og shift, for bredden avgjør høyden.
      size({
        apply: ({ rects, elements }) => {
          elements.floating.style.width = `${rects.reference.width}px`;
        },
      }),
      flip({ padding: PADDING, fallbackStrategy: 'initialPlacement' }),
      // Er avsnittet høyere enn skjermen, legger kortet seg nederst i det man ser.
      shift({ padding: PADDING, crossAxis: true, limiter: limitShift() }),
    ],
    whileElementsMounted: autoUpdate,
  });
  const { setFloating } = refs;
  const { getFloatingProps } = useInteractions([useDismiss(context), useRole(context, { role: 'dialog' })]);
  return (
    <FloatingPortal>
      <FloatingFocusManager context={context} modal={false} returnFocus>
        <div
          ref={setFloating}
          style={floatingStyles}
          className="popover help"
          aria-labelledby={headingId}
          {...getFloatingProps()}
        >
          <button type="button" className="x" aria-label="Close" onClick={onClose}>
            ×
          </button>
          <div className="help-body">
            <h2 id={headingId}>{title}</h2>
            {text.map((t) => (
              <p key={t} lang="nb">
                {t}
              </p>
            ))}
          </div>
        </div>
      </FloatingFocusManager>
    </FloatingPortal>
  );
}
