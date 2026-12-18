import { useLocation, Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useSEO } from '../hooks/useSEO';

const NotFound = () => {
  const location = useLocation();

  useSEO({
    title: '404 — Page Not Found | Devansh Datta',
    description: 'The page you requested does not exist. Return to Devansh Datta\'s portfolio.',
    noindex: true,
  });

  useEffect(() => {
    console.error(
      '404 Error: User attempted to access non-existent route:',
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <main className="shell flex min-h-screen flex-col items-start justify-center">
      <h1 className="display text-4xl text-fg sm:text-6xl">This page doesn't exist</h1>
      <p className="mt-5 max-w-[50ch] text-lg text-soft">
        It may have moved, or the link may be wrong. Everything is linked from the home page.
      </p>
      <Link to="/" className="btn btn-primary mt-9">Go to the home page</Link>
    </main>
  );
};

export default NotFound;
