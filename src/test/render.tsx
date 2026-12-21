import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../app/AppRoutes';
import { preloadStavePage } from '../app/stavePageLoader';
import { loadStave, toc } from '../content';

// Stavene og lesesiden lastes ellers når de trengs. I testene er alt lastet på forhånd, så sidene
// tegnes med en gang. (Her og ikke i setup.ts, så testfilenes vi.mock gjelder også for disse.)
await Promise.all([...toc.map((s) => loadStave(s.number)), preloadStavePage()]);

export function renderApp(path = '/stave/1') {
  const user = userEvent.setup();
  return {
    user,
    ...render(
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>,
    ),
  };
}
