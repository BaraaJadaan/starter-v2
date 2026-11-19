import { ar } from '@app/shared';
import { Link } from '@tanstack/react-router';

export function NotFoundPage() {
  return (
    <section>
      <h1>{ar.notFound.title}</h1>
      <p>{ar.notFound.body}</p>
      <Link to="/">{ar.notFound.homeLink}</Link>
    </section>
  );
}
