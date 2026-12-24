import type { ReactNode } from 'react';

/** C-PGS-01. Renders the page's only <main>; colours and `lang` live in the root layout. */
export function PageShell({ children }: { children: ReactNode }) {
  return <main className="mx-auto w-full max-w-page px-lg py-xl">{children}</main>;
}
