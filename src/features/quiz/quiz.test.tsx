import { screen, within } from '@testing-library/react';
import { getStave } from '../../content';
import { renderApp } from '../../test/render';

describe('quiz', () => {
  it('viser riktig og feil svar med tekst, ikke bare farge, og forklaringen', async () => {
    const { user } = renderApp();
    const q = screen.getByRole('group', { name: /’Change” mean/ });
    await user.click(within(q).getByRole('button', { name: /popular with his neighbours/ }));
    expect(within(q).getByRole('button', { name: /popular.*Your answer/ })).toBeInTheDocument();
    expect(
      within(q).getByRole('button', { name: /trusted his signature.*Correct answer/ }),
    ).toBeInTheDocument();
    expect(q).toHaveTextContent('Not quite. ’Change is the Royal Exchange');
  });

  it('teller riktige svar og kan prøves på nytt', async () => {
    const { user } = renderApp();
    const groups = screen.getAllByRole('group');
    const quiz = getStave(1)!.quiz;
    for (const [i, g] of groups.entries())
      await user.click(within(g).getAllByRole('button')[quiz[i]!.answer]!);
    expect(screen.getByText(`You got ${quiz.length} of ${quiz.length} right.`)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.queryByText(/You got/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Correct!/)).not.toBeInTheDocument();
  });
});
