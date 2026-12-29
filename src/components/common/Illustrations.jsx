/** Small decorative drawings for stat cards and empty states. All are hidden from screen readers. */

export const SchoolArt = ({ className = 'h-16 w-20' }) => (
  <svg viewBox="0 0 80 64" className={className} aria-hidden="true">
    <path d="M40 3v14" stroke="#4f86f7" strokeWidth="2" strokeLinecap="round" />
    <path d="M41 4h12l-3 4 3 4H41z" fill="#2f74fb" />
    <path d="M12 34h56v24H12z" fill="#c5dbff" />
    <path d="M9 34 14 27h52l5 7z" fill="#6399ff" />
    <path d="M27 28 40 17l13 11v30H27z" fill="#e0ecff" />
    <path d="M23 30 40 15l17 15" fill="none" stroke="#2f74fb" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="40" cy="31" r="4" fill="#fff" stroke="#6399ff" strokeWidth="1.5" />
    <path d="M36 58V46a4 4 0 0 1 8 0v12z" fill="#2f74fb" />
    <path d="M16 39h6v6h-6zM16 48h6v6h-6zM58 39h6v6h-6zM58 48h6v6h-6z" fill="#fff" />
    <path d="M2 58a6 6 0 0 1 6-7 6 6 0 0 1 10 7zM62 58a6 6 0 0 1 10-7 6 6 0 0 1 6 7z" fill="#5ecb95" />
  </svg>
);

export const PeopleArt = ({ className = 'h-16 w-20' }) => (
  <svg viewBox="0 0 80 64" className={className} aria-hidden="true">
    <circle cx="16" cy="28" r="7" fill="#8fdcb6" />
    <path d="M2 58V50c0-7 6-12 14-12s14 5 14 12v8z" fill="#8fdcb6" />
    <circle cx="64" cy="28" r="7" fill="#8fdcb6" />
    <path d="M50 58V50c0-7 6-12 14-12s14 5 14 12v8z" fill="#8fdcb6" />
    <circle cx="40" cy="19" r="10" fill="#35b27c" />
    <path d="M20 58V50c0-9 8-16 20-16s20 7 20 16v8z" fill="#35b27c" stroke="#f3fdf8" strokeWidth="2" />
  </svg>
);

export const ShieldArt = ({ className = 'h-16 w-20' }) => (
  <svg viewBox="0 0 80 64" className={className} aria-hidden="true">
    <g fill="none" stroke="#cfc4fb" strokeWidth="4" strokeLinecap="round">
      <path d="M12 26c-4 12 0 23 10 31" strokeDasharray="1 7" />
      <path d="M68 26c4 12 0 23-10 31" strokeDasharray="1 7" />
    </g>
    <path d="M40 4c6 5 13 7 21 7v19c0 14-9 23-21 29-12-6-21-15-21-29V11c8 0 15-2 21-7z" fill="#8b6cf0" />
    <path d="M40 11c5 3 10 5 15 5v14c0 10-6 17-15 22-9-5-15-12-15-22V16c5 0 10-2 15-5z" fill="#b3a0fa" />
    <path d="m32 31 6 6 11-12" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const BooksArt = ({ className = 'h-16 w-20' }) => (
  <svg viewBox="0 0 80 64" className={className} aria-hidden="true">
    <path d="M14 40h50v14H18a7 7 0 0 1-4-14z" fill="#f28a45" />
    <path d="M18 43h46v8H19a4 4 0 0 1-1-8z" fill="#fff1e4" />
    <path d="M50 51h7v10l-3.5-3-3.5 3z" fill="#e06a1f" />
    <path d="M66 25H20v14h42a7 7 0 0 0 4-14z" fill="#f9a869" />
    <path d="M62 28H20v8h41a4 4 0 0 0 1-8z" fill="#fff7ef" />
    <path d="M14 14 48 8l16 7-34 9z" fill="#f28a45" />
    <path d="M14 14v6l16 9v-5z" fill="#fff1e4" />
    <path d="m30 24 34-9v5l-34 9z" fill="#e06a1f" />
  </svg>
);

/** Wide school scene that sits on the bottom edge of a card. */
export const SchoolScene = ({ className = '' }) => (
  <svg viewBox="0 0 340 130" className={className} aria-hidden="true">
    <path d="M58 30a9 9 0 0 1 17-5 12 12 0 0 1 22 4 8 8 0 0 1 4 1zM262 26a8 8 0 0 1 15-4 11 11 0 0 1 20 3 7 7 0 0 1 4 1z" fill="#bcd6ff" />
    <path d="M0 130c12-14 40-17 74-16h196c36-2 58 2 70 16z" fill="#6fd08d" />
    <path d="M46 86h5v32h-5zM300 82h5v34h-5z" fill="#8a6a55" />
    <ellipse cx="48" cy="74" rx="20" ry="24" fill="#4fbf7a" />
    <ellipse cx="302" cy="68" rx="18" ry="26" fill="#4fbf7a" />
    <path d="M104 62h144v53H104z" fill="#fff" />
    <path d="M98 62l7-10h142l7 10z" fill="#2f74fb" />
    <path d="M142 50 176 26l34 24v65h-68z" fill="#eaf2ff" />
    <path d="M134 53 176 23l42 30" fill="none" stroke="#1257f5" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M176 23V5" stroke="#8aa4d6" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M177 5h18l-5 6 5 6h-18z" fill="#35b27c" />
    <circle cx="176" cy="46" r="6" fill="#98bfff" />
    <rect x="149" y="59" width="54" height="13" rx="3" fill="#1257f5" />
    <text x="176" y="69" textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff" letterSpacing="0.8">SCHOOL</text>
    <path d="M163 82h26v33h-26z" fill="#2f74fb" />
    <path d="M176 82v33" stroke="#eaf2ff" strokeWidth="2" />
    <path d="M112 70h11v13h-11zM127 70h11v13h-11zM214 70h11v13h-11zM229 70h11v13h-11zM112 91h11v13h-11zM127 91h11v13h-11zM214 91h11v13h-11zM229 91h11v13h-11z" fill="#6399ff" />
    <path d="M92 118a10 10 0 0 1 16-9 11 11 0 0 1 19 2 9 9 0 0 1 14 7zM212 118a10 10 0 0 1 16-9 11 11 0 0 1 19 2 9 9 0 0 1 14 7z" fill="#43b36c" />
  </svg>
);

export const EmptyCalendarArt = ({ className = 'h-40 w-64' }) => (
  <svg viewBox="0 0 260 160" className={className} aria-hidden="true">
    <ellipse cx="134" cy="142" rx="98" ry="14" fill="#e0ecff" />
    <path d="M58 122C-6 104 40 44 112 28s136-20 122 18-46 32-52 40" fill="none" stroke="#98bfff" strokeWidth="2.5" strokeDasharray="1 7" strokeLinecap="round" />
    <rect x="66" y="26" width="118" height="110" rx="14" fill="#edf3ff" stroke="#c5dbff" strokeWidth="2.5" />
    <path d="M66 54V40a14 14 0 0 1 14-14h90a14 14 0 0 1 14 14v14z" fill="#7ea9fb" />
    <path d="M97 18v18M153 18v18" stroke="#6399ff" strokeWidth="11" strokeLinecap="round" />
    <path d="M97 18v18M153 18v18" stroke="#e0ecff" strokeWidth="6" strokeLinecap="round" />
    <path d="M86 68h18v18H86zM116 68h18v18h-18zM146 68h18v18h-18zM86 98h18v18H86zM116 98h18v18h-18z" fill="#b4cffc" />
    <circle cx="182" cy="108" r="32" fill="#fff" stroke="#5ecb95" strokeWidth="8" />
    <path d="M182 90v18l11-8" fill="none" stroke="#35b27c" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="m205 60 2-13M214 66l10-10M219 76l13-2" stroke="#98bfff" strokeWidth="5" strokeLinecap="round" />
    <path d="M60 140 42 112" stroke="#35b27c" strokeWidth="3" strokeLinecap="round" />
    <path d="M42 112c-12-6-16-16-12-27 11 5 16 15 12 27zM52 126c-14 3-24-1-30-11 12-3 23 1 30 11zM51 125c-4-12-1-21 8-28 5 11 2 21-8 28z" fill="#5ecb95" />
  </svg>
);
