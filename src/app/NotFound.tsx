import { useEffect } from 'react';
import { Link } from 'react-router';

export function NotFound() {
  useEffect(() => {
    document.title = 'Page not found · A Christmas Carol';
  }, []);
  return (
    <main id="main" className="reader">
      <div className="head">
        <p>404</p>
        <h1>Page not found</h1>
        <p className="lede">“Spirit, show me no more!” — this page does not exist.</p>
        <p>
          <Link to="/stave/1">Start reading Stave I</Link>
        </p>
      </div>
    </main>
  );
}
