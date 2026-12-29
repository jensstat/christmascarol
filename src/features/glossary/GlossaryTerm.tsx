import {
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingPortal,
  offset,
  shift,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from '@floating-ui/react';
import { useId, useState } from 'react';
import { useHoldAudio } from '../audio/holdAudio';
import { glossary } from '../../content/glossary';
import './glossary.css';

/** Avstand til kantene, med plass til spilleren nederst. */
const PADDING = { top: 12, left: 12, right: 12, bottom: 110 };

export function GlossaryTerm({ termKey, text }: { termKey: string; text: string }) {
  const entry = glossary[termKey];
  const [open, setOpen] = useState(false);
  const headingId = useId();
  useHoldAudio(open);
  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: 'bottom',
    middleware: [offset(8), flip({ padding: PADDING }), shift({ padding: PADDING })],
    whileElementsMounted: autoUpdate,
  });
  const { setReference, setFloating } = refs;
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useClick(context),
    useDismiss(context),
    useRole(context, { role: 'dialog' }),
  ]);

  if (!entry) return <>{text}</>;

  return (
    <>
      <button ref={setReference} type="button" className="g" {...getReferenceProps()}>
        {text}
      </button>
      {open && (
        <FloatingPortal>
          <FloatingFocusManager context={context} modal={false} returnFocus>
            <div
              ref={setFloating}
              style={floatingStyles}
              className="popover gloss"
              aria-labelledby={headingId}
              {...getFloatingProps()}
            >
              <button type="button" className="x" aria-label="Close" onClick={() => setOpen(false)}>
                ×
              </button>
              <h2 id={headingId}>{entry.term}</h2>
              <p className="no">
                Norsk: <span lang="no">{entry.no}</span>
              </p>
              <p>{entry.definition}</p>
              {entry.context && <p className="ctx">{entry.context}</p>}
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </>
  );
}
