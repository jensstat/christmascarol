import { useEffect, useRef, useState } from 'react';
import { drawCard, SIZE } from './drawCard';
import './quote.css';

/** Lengre sitater blir for små til å leses på et kort. */
const MAX = 420;

/** Den merkede teksten, hvis den ligger i boka og er passe lang. */
function selectedQuote(): string {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return '';
  const inText = (n: Node | null) =>
    (n instanceof Element ? n : n?.parentElement)?.closest('.reader .para') != null;
  if (!inText(sel.anchorNode) || !inText(sel.focusNode)) return '';
  const text = sel.toString().replace(/\s+/g, ' ').trim();
  return text.length >= 3 && text.length <= MAX ? text : '';
}

/** Merk en setning i boka, og få den som et bilde til å laste ned eller dele. */
export function QuoteCard({ staveLabel }: { staveLabel: string }) {
  const [selected, setSelected] = useState('');
  const [quote, setQuote] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onChange = () => {
      clearTimeout(timer);
      timer = setTimeout(() => setSelected(selectedQuote()), 200);
    };
    document.addEventListener('selectionchange', onChange);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('selectionchange', onChange);
    };
  }, []);

  useEffect(() => {
    if (!quote) return;
    let current = true;
    // Skriften må være lastet før den kan tegnes.
    void Promise.resolve(document.fonts?.load('400 40px Lora')).finally(() => {
      if (current && canvas.current) drawCard(canvas.current, quote, staveLabel);
    });
    return () => {
      current = false;
    };
  }, [quote, staveLabel]);

  const open = () => {
    setQuote(selected);
    dialog.current?.showModal();
  };
  const save = (share: boolean) =>
    canvas.current?.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], 'a-christmas-carol.png', { type: 'image/png' });
      if (share) {
        // Avbryter leseren delingen, er det ikke en feil.
        navigator.share({ files: [file] }).catch(() => {});
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }, 'image/png');
  const canShare =
    typeof navigator.canShare === 'function' &&
    navigator.canShare({ files: [new File([], 'a.png', { type: 'image/png' })] });

  return (
    <>
      {selected && (
        // Uten preventDefault ville trykket fjernet markeringen før klikket kom.
        <button type="button" className="quote-open" onPointerDown={(e) => e.preventDefault()} onClick={open}>
          Make a picture of this quote
        </button>
      )}
      <dialog
        ref={dialog}
        className="quote-dialog"
        aria-label="Quote as a picture"
        onClose={() => setQuote('')}
      >
        <canvas ref={canvas} width={SIZE} height={SIZE} role="img" aria-label={quote} />
        <div className="quote-actions">
          <button type="button" onClick={() => save(false)}>
            Download
          </button>
          {canShare && (
            <button type="button" onClick={() => save(true)}>
              Share
            </button>
          )}
          <button type="button" onClick={() => dialog.current?.close()}>
            Close
          </button>
        </div>
      </dialog>
    </>
  );
}
