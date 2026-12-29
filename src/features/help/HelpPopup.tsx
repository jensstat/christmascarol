import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingPortal,
  limitShift,
  offset,
  shift,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from '@floating-ui/react';
import { useId } from 'react';

/** Avstand til kantene, med plass til toppen og til spilleren nederst. */
const PADDING = { top: 72, left: 12, right: 12, bottom: 80 };

interface Props {
  /** Avsnittet hjelpen gjelder. */
  anchor: Element;
  translation: string | undefined;
  explanations: string[];
  onClose: () => void;
}

/** Norsk oversettelse og forklaring i et eget kort under avsnittet, så det ikke forveksles med boka. */
export function HelpPopup({ anchor, translation, explanations, onClose }: Props) {
  const id = useId();
  const { refs, floatingStyles, context } = useFloating({
    open: true,
    onOpenChange: (open) => !open && onClose(),
    elements: { reference: anchor },
    placement: 'bottom-start',
    middleware: [
      offset(6),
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
          aria-label="Help with this paragraph"
          {...getFloatingProps()}
        >
          <button type="button" className="x" aria-label="Close" onClick={onClose}>
            ×
          </button>
          <div className="help-body">
            {translation && (
              <section aria-labelledby={`${id}-no`}>
                <h2 id={`${id}-no`}>Norwegian translation</h2>
                <p lang="nb">{translation}</p>
              </section>
            )}
            {explanations.length > 0 && (
              <section aria-labelledby={`${id}-why`}>
                <h2 id={`${id}-why`}>Explanation</h2>
                {explanations.map((e) => (
                  <p key={e} lang="nb">
                    {e}
                  </p>
                ))}
              </section>
            )}
          </div>
        </div>
      </FloatingFocusManager>
    </FloatingPortal>
  );
}
