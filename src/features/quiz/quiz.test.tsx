import { screen, within } from '@testing-library/react';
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
    for (const g of groups) await user.click(within(g).getAllByRole('button')[1]!);
    expect(screen.getByText('You got 3 of 3 right.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.queryByText(/You got/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Correct!/)).not.toBeInTheDocument();
  });
});
