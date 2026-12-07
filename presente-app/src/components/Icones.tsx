import type { Ocasiao } from '../lib/tipos'

const P: Record<Ocasiao, JSX.Element> = {
  namoro: <path d="M12 20.5S3 14.8 3 8.9A4.9 4.9 0 0112 6.2a4.9 4.9 0 019 2.7c0 5.9-9 11.6-9 11.6z" />,
  mae: <><circle cx="12" cy="9" r="2.6" /><path d="M12 6.4V3.6M12 11.6V21M9.4 9H6.6M17.4 9h-2.8M10.2 7.2L8.2 5.2M13.8 10.8l2 2M10.2 10.8l-2 2M13.8 7.2l2-2" /><path d="M12 16c-2.5 0-4-1.4-4-1.4M12 18c2.5 0 4-1.4 4-1.4" /></>,
  pai: <><path d="M9 3h6l-1.2 3h-3.6z" /><path d="M10.2 6L8 17l4 4 4-4-2.2-11" /></>,
  amizade: <><circle cx="8" cy="8" r="3" /><circle cx="16.5" cy="8" r="3" /><path d="M2.5 20c0-3.3 2.5-6 5.5-6 1.6 0 3 .7 4 1.8M10 20c0-3.3 2.9-6 6.5-6S23 16.7 23 20" /></>,
  aniversario: <><path d="M4 21V13h16v8M3 21h18M4 16.5c2.7 1.4 5.3 1.4 8 0s5.3-1.4 8 0" /><path d="M8 13V10M12 13V10M16 13V10" /><path d="M8 7.5c-.8-.9 0-2 0-2.5.6.5 1 1.4 0 2.5zM12 7.5c-.8-.9 0-2 0-2.5.6.5 1 1.4 0 2.5zM16 7.5c-.8-.9 0-2 0-2.5.6.5 1 1.4 0 2.5z" /></>,
  natal: <><path d="M12 2.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2L8.8 4.8 11 4.5z" /><path d="M12 8.5l-5 6h3l-4 5h12l-4-5h3z" /><path d="M12 19.5V22" /></>,
}

export function IconeOcasiao({ o }: { o: Ocasiao }) {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{P[o]}</svg>
}
