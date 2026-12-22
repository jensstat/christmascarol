import { screen, within } from '@testing-library/react';
import { renderApp } from '../../test/render';

describe('søkesiden', () => {
  it('finner tekst på tvers av staves og lenker til avsnittet', async () => {
    const { user } = renderApp('/search');
    await user.type(await screen.findByRole('searchbox'), 'God bless us');
    expect(await screen.findByText(/paragraphs with “God bless us”/)).toBeInTheDocument();
    const stave = screen.getByRole('region', { name: /Stave V/ });
    expect(within(stave).getAllByRole('link')[0]).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/stave\/5\?q=God%20bless%20us#god-bless-us-every-one-\d$/),
    );
  });

  it('finner ordlisteord på norsk', async () => {
    renderApp('/search?q=blindebukk');
    const words = await screen.findByRole('region', { name: 'Words' });
    expect(within(words).getByRole('link', { name: 'blind man’s buff' })).toHaveAttribute(
      'href',
      '/stave/1#only-once-a-year-9',
    );
    expect(screen.getByText('“blindebukk” is not in the text.')).toBeInTheDocument();
  });
});

describe('treff i teksten', () => {
  it('hopper mellom treff, også til en annen stave, og kan lukkes', async () => {
    const { user } = renderApp('/stave/1?q=surplus population#are-there-no-prisons-19');
    const bar = screen.getByRole('region', { name: 'Search results' });
    expect(bar).toHaveTextContent('1 of');
    await user.click(within(bar).getByRole('button', { name: 'Next match' }));
    expect(
      screen.getByRole('heading', { level: 1, name: 'The Second of the Three Spirits' }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close search' }));
    expect(screen.queryByRole('region', { name: 'Search results' })).not.toBeInTheDocument();
  });
});
