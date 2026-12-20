import { BodyArchetype } from '../data/arenaCatalog';

interface Props {
  archetype: BodyArchetype;
  name: string;
  paintHex?: string;
  className?: string;
}

/**
 * High-contrast architectural studio render for models outside the 6-photo batch
 * (Celerio, S-Presso, Eeco), matched to the pure gallery-white cyclorama lighting.
 */
export function StudioCarIllustration({ archetype, name, paintHex = '#CBD0D6', className = '' }: Props) {
  const isVan = archetype === 'van';
  const isMicro = archetype === 'micro-suv';

  // Derive shade tones from base hex
  const shade = (hex: string, factor: number) => {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * factor)));
    const b = Math.min(255, Math.max(0, Math.round((num & 255) * factor)));
    return `rgb(${r}, ${g}, ${b})`;
  };

  const lightPaint = shade(paintHex, 1.14);
  const darkPaint = shade(paintHex, 0.72);
  const midPaint = paintHex;
  const uid = `sci-${archetype}-${name.replace(/\s+/g, '').toLowerCase()}`;

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-b from-[#F5F5F3] via-[#FFFFFF] to-[#F3F2EE] ${className}`}
    >
      {/* Subtle studio overhead softbox reflection glow */}
      <div
        className="pointer-events-none absolute top-0 left-1/2 h-24 w-4/5 -translate-x-1/2 rounded-b-[100%]"
        style={{ background: 'radial-gradient(ellipse at top, rgba(255,255,255,0.95), rgba(240,240,236,0) 75%)' }}
      />

      <svg
        viewBox="0 0 640 420"
        className="h-full w-full select-none"
        role="img"
        aria-label={`${name} studio view`}
      >
        <defs>
          <linearGradient id={`${uid}-body`} x1="0%" y1="0%" x2="100%" y2="85%">
            <stop offset="0%" stopColor={lightPaint} />
            <stop offset="48%" stopColor={midPaint} />
            <stop offset="100%" stopColor={darkPaint} />
          </linearGradient>
          <linearGradient id={`${uid}-glass`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DCE4EE" stopOpacity="0.95" />
            <stop offset="42%" stopColor="#7C8B9E" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#2E3642" stopOpacity="0.95" />
          </linearGradient>
          <radialGradient id={`${uid}-shadow`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#111318" stopOpacity="0.28" />
            <stop offset="62%" stopColor="#111318" stopOpacity="0.11" />
            <stop offset="100%" stopColor="#111318" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={`${uid}-wheel`} cx="45%" cy="35%" r="60%">
            <stop offset="0%" stopColor="#E6E9EE" />
            <stop offset="55%" stopColor="#9FA6B2" />
            <stop offset="100%" stopColor="#3B4049" />
          </radialGradient>
          <linearGradient id={`${uid}-headlamp`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="60%" stopColor="#DCEAFE" />
            <stop offset="100%" stopColor="#93C5FD" />
          </linearGradient>
          <linearGradient id={`${uid}-floor`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#EFEFED" stopOpacity="0" />
            <stop offset="100%" stopColor="#E7E5E0" stopOpacity="0.65" />
          </linearGradient>
        </defs>

        {/* Soft Studio Floor Horizon */}
        <rect x="0" y="295" width="640" height="125" fill={`url(#${uid}-floor)`} />

        {/* Contact Shadow beneath tires */}
        <ellipse cx="322" cy="318" rx={isVan ? 215 : 206} ry="22" fill={`url(#${uid}-shadow)`} />
        <ellipse cx="186" cy="315" rx="48" ry="11" fill="rgba(17,19,24,0.22)" />
        <ellipse cx="458" cy="310" rx="44" ry="10" fill="rgba(17,19,24,0.20)" />

        {isVan ? (
          /* EECO — Clean upright multi-purpose studio profile */
          <g>
            {/* Rear shadow tire */}
            <ellipse cx="118" cy="296" rx="18" ry="30" fill="#17191E" />
            {/* Main body shell */}
            <path
              d="M96 276 L98 206 C100 174 114 148 134 128 L174 112 L486 108 C508 109 522 126 526 154 L530 264 C530 278 522 288 504 290 L118 298 C102 298 96 290 96 276 Z"
              fill={`url(#${uid}-body)`}
              stroke="#C9C8C3"
              strokeWidth="1.2"
            />
            {/* Upper subtle highlight ridge */}
            <path
              d="M174 116 L486 112 C498 113 506 118 510 126 L160 132 Z"
              fill="#FFFFFF"
              opacity="0.45"
            />
            {/* Windshield front three-quarter */}
            <path
              d="M112 198 L138 134 L224 130 L214 202 Z"
              fill={`url(#${uid}-glass)`}
            />
            {/* Side cabin windows (airy tall sliding-door glasshouse) */}
            <path d="M236 130 L328 128 L328 198 L228 200 Z" fill={`url(#${uid}-glass)`} />
            <path d="M338 128 L428 127 L428 194 L338 197 Z" fill={`url(#${uid}-glass)`} />
            <path d="M438 127 L502 126 C510 136 512 152 512 188 L438 193 Z" fill={`url(#${uid}-glass)`} />
            {/* Sliding door track & panel line */}
            <line x1="333" y1="202" x2="333" y2="286" stroke="#8C9099" strokeWidth="1.2" opacity="0.6" />
            <line x1="433" y1="215" x2="508" y2="213" stroke="#5A606A" strokeWidth="2.5" strokeLinecap="round" opacity="0.5" />
            {/* Body graphic crease */}
            <path d="M214 244 L518 232" stroke="#FFFFFF" strokeWidth="2" opacity="0.6" />
            <path d="M214 247 L518 235" stroke="#646B76" strokeWidth="1.2" opacity="0.35" />
            {/* Front grille & bumper */}
            <path d="M98 228 L178 228 L182 250 L97 252 Z" fill="#1F232B" />
            <line x1="104" y1="236" x2="174" y2="236" stroke="#9AA1AC" strokeWidth="2" />
            <line x1="104" y1="244" x2="174" y2="244" stroke="#9AA1AC" strokeWidth="1.5" />
            {/* Headlamps */}
            <path d="M100 212 L134 212 L132 228 L99 227 Z" fill={`url(#${uid}-headlamp)`} stroke="#94A3B8" strokeWidth="0.8" />
            <path d="M168 210 L216 208 L214 227 L170 227 Z" fill={`url(#${uid}-headlamp)`} stroke="#94A3B8" strokeWidth="0.8" />
            {/* Lower black bumper air dam */}
            <path d="M96 266 L194 266 L202 292 L106 294 C98 292 96 282 96 266 Z" fill="#1A1D24" />
            <rect x="116" y="274" width="60" height="10" rx="2" fill="#2F343E" />
            {/* Door handles */}
            <rect x="296" y="220" width="18" height="5" rx="2" fill="#242830" />
            <rect x="348" y="218" width="18" height="5" rx="2" fill="#242830" />
            {/* Side mirror */}
            <path d="M214 188 L236 184 L239 201 L214 202 Z" fill="#1E222A" />
            {/* Wheels */}
            <g transform="translate(222, 286)">
              <circle r="35" fill="#17191E" />
              <circle r="24" fill={`url(#${uid}-wheel)`} />
              <circle r="8" fill="#2E333C" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <line key={a} x1="0" y1="-8" x2="0" y2="-22" stroke="#2D323B" strokeWidth="3" transform={`rotate(${a})`} />
              ))}
            </g>
            <g transform="translate(468, 278)">
              <circle r="32" fill="#17191E" />
              <circle r="21" fill={`url(#${uid}-wheel)`} />
              <circle r="7" fill="#2E333C" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                <line key={a} x1="0" y1="-7" x2="0" y2="-19" stroke="#2D323B" strokeWidth="2.8" transform={`rotate(${a})`} />
              ))}
            </g>
            {/* Front far plate area (blank luxury) */}
            <rect x="112" y="254" width="52" height="12" rx="2" fill="#E5E7EB" opacity="0.9" />
          </g>
        ) : isMicro ? (
          /* S-PRESSO — High-stance bold Micro-SUV studio profile */
          <g>
            {/* Far tire */}
            <ellipse cx="116" cy="295" rx="18" ry="29" fill="#16181D" />
            {/* Body */}
            <path
              d="M90 274 C88 242 92 214 108 198 L178 184 L224 132 C240 116 264 112 310 110 L446 112 C474 114 494 128 510 158 L528 214 C534 242 532 268 518 282 L108 294 C94 294 90 286 90 274 Z"
              fill={`url(#${uid}-body)`}
              stroke="#5A606B"
              strokeWidth="0.9"
            />
            {/* SUV Cladding lower skirt & wheel arches */}
            <path
              d="M90 264 L182 262 L212 248 L272 252 L288 278 L420 274 L442 244 L498 242 L528 262 L520 284 L106 294 C94 294 89 282 90 264 Z"
              fill="#1E222A"
            />
            {/* Windshield */}
            <path d="M188 184 L234 134 L318 128 L286 188 Z" fill={`url(#${uid}-glass)`} />
            {/* Side Windows */}
            <path d="M300 184 L328 128 L402 127 L400 184 Z" fill={`url(#${uid}-glass)`} />
            <path d="M412 128 L468 128 C484 132 496 148 504 176 L412 183 Z" fill={`url(#${uid}-glass)`} />
            {/* Strong SUV grille (4 vertical chrome slots) */}
            <path d="M104 208 L188 206 L186 226 L102 228 Z" fill="#17191F" />
            {[118, 136, 154, 172].map((x) => (
              <rect key={x} x={x} y="210" width="7" height="14" rx="1.5" fill="#CBD5E1" />
            ))}
            {/* Sculpted boxy headlamps */}
            <path d="M192 204 L238 200 L236 224 L192 226 Z" fill={`url(#${uid}-headlamp)`} />
            <path d="M95 208 L108 208 L106 226 L94 226 Z" fill={`url(#${uid}-headlamp)`} />
            {/* Brushed silver skid plate */}
            <path d="M106 276 L176 274 L172 288 L112 290 Z" fill="#B9C0CB" />
            {/* Gloss hood reflection */}
            <path d="M126 196 L220 184 L244 190 L132 202 Z" fill="#FFFFFF" opacity="0.28" />
            {/* Side body crease */}
            <path d="M276 222 L506 212" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.3" />
            {/* Side Mirror */}
            <path d="M286 174 L308 170 L310 186 L286 188 Z" fill="#1D2028" />
            {/* Door handles */}
            <rect x="366" y="206" width="18" height="5" rx="2" fill="#1B1E25" />
            <rect x="442" y="204" width="16" height="5" rx="2" fill="#1B1E25" />
            {/* Wheels */}
            <g transform="translate(232, 282)">
              <circle r="38" fill="#15171C" />
              <circle r="24" fill={`url(#${uid}-wheel)`} />
              <circle r="8" fill="#1F242D" />
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <path key={a} d="M-3 -8 L3 -8 L5 -22 L-5 -22 Z" fill="#2A2F38" transform={`rotate(${a})`} />
              ))}
            </g>
            <g transform="translate(468, 274)">
              <circle r="34" fill="#15171C" />
              <circle r="21" fill={`url(#${uid}-wheel)`} />
              <circle r="7" fill="#1F242D" />
              {[0, 60, 120, 180, 240, 300].map((a) => (
                <path key={a} d="M-2.5 -7 L2.5 -7 L4.5 -19 L-4.5 -19 Z" fill="#2A2F38" transform={`rotate(${a})`} />
              ))}
            </g>
          </g>
        ) : (
          /* CELERIO — Fluid aerodynamic hatchback studio profile */
          <g>
            <ellipse cx="118" cy="296" rx="17" ry="27" fill="#15171C" />
            {/* Body */}
            <path
              d="M90 276 C88 242 98 214 126 198 L206 178 C236 144 274 126 322 122 L438 122 C476 124 504 146 522 184 L536 232 C540 256 534 274 516 284 L112 296 C98 296 90 288 90 276 Z"
              fill={`url(#${uid}-body)`}
              stroke="#B4BAC4"
              strokeWidth="0.9"
            />
            {/* Roof specular ribbon */}
            <path d="M268 128 C320 124 388 124 446 127 C462 129 472 136 474 140 L264 142 Z" fill="#FFFFFF" opacity="0.52" />
            {/* Hood highlight */}
            <path d="M138 196 L216 180 L254 190 L144 206 Z" fill="#FFFFFF" opacity="0.38" />
            {/* Windshield */}
            <path d="M214 180 C244 146 276 132 326 130 L306 188 Z" fill={`url(#${uid}-glass)`} />
            {/* Side glasshouse */}
            <path d="M318 186 L342 132 L416 132 L412 184 Z" fill={`url(#${uid}-glass)`} />
            <path d="M424 133 L468 135 C486 142 498 158 506 180 L422 183 Z" fill={`url(#${uid}-glass)`} />
            {/* Sleek oval front grille */}
            <path d="M108 220 C128 214 170 214 192 220 L186 240 C164 244 130 244 110 238 Z" fill="#1B1F27" />
            <path d="M112 228 L188 228" stroke="#D1D5DB" strokeWidth="2.5" />
            {/* Swept teardrop headlamps */}
            <path d="M196 212 C216 198 242 194 256 198 C252 214 232 226 198 226 Z" fill={`url(#${uid}-headlamp)`} stroke="#94A3B8" strokeWidth="0.9" />
            <path d="M98 210 L114 214 L112 232 L95 228 Z" fill={`url(#${uid}-headlamp)`} />
            {/* Lower sport bumper intake */}
            <path d="M108 266 C132 260 182 260 202 268 L194 286 L112 288 Z" fill="#1D2129" />
            {/* Sculpted flank crease */}
            <path d="M262 234 C336 226 420 220 510 212" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.55" />
            <path d="M262 237 C336 229 420 223 510 215" stroke="#646B76" strokeWidth="1.1" opacity="0.3" />
            {/* Side mirror */}
            <path d="M292 178 L316 174 L318 190 L292 192 Z" fill={darkPaint} />
            {/* Door handles */}
            <rect x="372" y="206" width="18" height="4.5" rx="2" fill="#4B5563" />
            <rect x="448" y="204" width="16" height="4.5" rx="2" fill="#4B5563" />
            {/* Alloy Wheels */}
            <g transform="translate(234, 282)">
              <circle r="36" fill="#15171C" />
              <circle r="24" fill={`url(#${uid}-wheel)`} />
              <circle r="7.5" fill="#1E232B" />
              {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a) => (
                <line key={a} x1="0" y1="-7" x2="0" y2="-22" stroke="#22262E" strokeWidth="2.6" transform={`rotate(${a})`} />
              ))}
            </g>
            <g transform="translate(470, 274)">
              <circle r="33" fill="#15171C" />
              <circle r="21" fill={`url(#${uid}-wheel)`} />
              <circle r="6.5" fill="#1E232B" />
              {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((a) => (
                <line key={a} x1="0" y1="-6.5" x2="0" y2="-19" stroke="#22262E" strokeWidth="2.4" transform={`rotate(${a})`} />
              ))}
            </g>
          </g>
        )}
      </svg>
    </div>
  );
}
