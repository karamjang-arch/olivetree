const P = {
  photo: '<rect x="22" y="14" width="60" height="50" rx="6"/><path d="M14 30v48a6 6 0 0 0 6 6h52"/><circle cx="66" cy="28" r="6"/><path d="M22 56l18-16 14 12 10-8 18 14"/>',
  play: '<rect x="14" y="24" width="72" height="52" rx="8"/><path d="M44 38l18 12-18 12z"/>',
  book: '<path d="M50 26c-10-8-24-8-34-4v54c10-4 24-4 34 4 10-8 24-8 34-4V22c-10-4-24-4-34 4z"/><path d="M50 26v54"/>',
  doc: '<path d="M28 12h32l16 16v60H28z"/><path d="M60 12v16h16M38 50h28M38 62h28M38 74h18"/>',
  cal: '<rect x="14" y="20" width="72" height="66" rx="8"/><path d="M14 38h72M32 12v14M68 12v14M30 54h8M46 54h8M62 54h8M30 70h8M46 70h8"/>',
  hand: '<path d="M20 56l18-16c4-4 10-4 14 0l4 4 10-8c4-3 9-2 12 2l2 3M20 56v24h44l16-18c3-3 2-8-2-9-3-1-6 0-8 2l-8 7"/><path d="M42 66h14"/>',
  map: '<path d="M50 88s28-26 28-46a28 28 0 0 0-56 0c0 20 28 46 28 46z"/><circle cx="50" cy="42" r="10"/>',
  leaf: '<path d="M22 78c0-34 22-56 60-58-2 38-24 60-58 60"/><path d="M22 78l34-34"/>',
  heart: '<path d="M50 82S16 62 16 38a17 17 0 0 1 34-6 17 17 0 0 1 34 6c0 24-34 44-34 44z"/>',
  pray: '<path d="M50 14v30M38 88l6-38c1-6 6-6 6-6s5 0 6 6l6 38"/><path d="M30 88h40"/>',
  talk: '<path d="M16 22h56v38H40l-16 14V60h-8z"/><path d="M78 40h6v34h-6v10l-12-10H44v-8"/>',
};
export default function ChIcon({ name, size = 28 }) {
  return <svg viewBox="0 0 100 100" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: P[name] || P.doc }} />;
}
