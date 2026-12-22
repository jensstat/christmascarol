import { screen } from '@testing-library/react';
import { renderApp } from '../../test/render';
import { wrap } from './drawCard';

it('deler sitatet i linjer uten å miste ord', () => {
  const text = 'Marley was dead: to begin with. There is no doubt whatever about that.';
  const lines = wrap(text, 20, (s) => s.length);
  expect(lines.every((l) => l.length <= 20)).toBe(true);
  expect(lines.join(' ')).toBe(text);
});

it('tilbyr et bilde bare når tekst i boka er merket', async () => {
  renderApp('/stave/1');
  const select = (id: string) => {
    window.getSelection()!.selectAllChildren(document.getElementById(id)!);
    document.dispatchEvent(new Event('selectionchange'));
  };
  select('marley-was-dead-1');
  expect(await screen.findByRole('button', { name: 'Make a picture of this quote' })).toBeInTheDocument();
  select('section-marley-was-dead');
  await vi.waitFor(() =>
    expect(screen.queryByRole('button', { name: 'Make a picture of this quote' })).not.toBeInTheDocument(),
  );
});
