/* SVG sprite + small icon helpers (server-safe) */

export function IconSprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <symbol id="i-ast" viewBox="0 0 100 100"><g stroke="currentColor" strokeWidth="15"><line x1="50" y1="2" x2="50" y2="98" /><line x1="8" y1="26" x2="92" y2="74" /><line x1="8" y1="74" x2="92" y2="26" /></g></symbol>
      <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M6 18 18 6M8 6h10v10" fill="none" stroke="currentColor" strokeWidth="2" /></symbol>
      <symbol id="i-right" viewBox="0 0 24 24"><path d="M3 12h17M14 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.4" /></symbol>
      <symbol id="i-chev" viewBox="0 0 24 24"><path d="m8 3 9 9-9 9" fill="none" stroke="currentColor" strokeWidth="2" /></symbol>
      <symbol id="i-play" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" /></symbol>
      <symbol id="i-pause" viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" /></symbol>
      <symbol id="i-prev" viewBox="0 0 24 24"><path d="M7 6h2v12H7zM18 6v12l-8-6z" fill="currentColor" /></symbol>
      <symbol id="i-next" viewBox="0 0 24 24"><path d="M15 6h2v12h-2zM6 6v12l8-6z" fill="currentColor" /></symbol>
      <symbol id="i-star" viewBox="0 0 24 24"><path d="m12 2 2.9 6.6 7.1.6-5.4 4.7 1.6 7.1L12 17.3 5.8 21l1.6-7.1L2 9.2l7.1-.6z" fill="currentColor" /></symbol>
      <symbol id="i-down" viewBox="0 0 24 24"><path d="M12 4v15M5 12l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2" /></symbol>
      <symbol id="i-check" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="m8 12 3 3 5-6" fill="none" stroke="currentColor" strokeWidth="1.6" /></symbol>
    </svg>
  );
}

export type IconId = "ast" | "arrow" | "right" | "chev" | "play" | "pause" | "prev" | "next" | "star" | "down" | "check";

export function Icon({ id, className }: { id: IconId; className?: string }) {
  return (
    <svg className={className} aria-hidden="true">
      <use href={`#i-${id}`} />
    </svg>
  );
}

export function Stars({ n = 5, className = "stars" }: { n?: number; className?: string }) {
  return (
    <span className={className} aria-label={`${n} out of 5`}>
      {Array.from({ length: n }, (_, i) => <Icon key={i} id="star" />)}
    </span>
  );
}
