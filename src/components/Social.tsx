import { social } from "@/content/site";

const icons: Record<string, React.ReactNode> = {
  Facebook: <path fill="currentColor" d="M13.6 21v-7.6h2.6l.4-3.1h-3V8.4c0-.9.3-1.5 1.5-1.5h1.6V4.1c-.3 0-1.2-.1-2.3-.1-2.4 0-3.9 1.4-3.9 4v2.3H8v3.1h2.5V21z" />,
  Instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="4" y="4" width="16" height="16" rx="4.6" />
      <circle cx="12" cy="12" r="3.7" />
      <circle cx="16.6" cy="7.4" r="0.6" fill="currentColor" />
    </g>
  ),
  LinkedIn: <path fill="currentColor" d="M5 9.4h3V20H5zM6.5 4.2a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5zM10 9.4h2.9v1.5c.5-.9 1.6-1.8 3.2-1.8 3 0 3.9 1.9 3.9 4.6V20h-3v-5.6c0-1.5-.3-2.7-1.8-2.7s-2.2 1.2-2.2 2.7V20h-3z" />,
};

/** Round icon links to our pages. The colour follows the text around them. */
export default function Social({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex gap-3 ${className}`}>
      {social.map((s) => (
        <li key={s.name}>
          <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`India Australs on ${s.name}`} title={s.name} className="grid h-11 w-11 place-items-center rounded-full border border-current transition-colors duration-150 hover:border-gold hover:bg-gold hover:text-ink">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">{icons[s.name]}</svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
