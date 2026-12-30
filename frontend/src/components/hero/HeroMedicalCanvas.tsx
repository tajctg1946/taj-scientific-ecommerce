import React, { useEffect, useRef } from 'react';

interface InstrumentDef {
  id: string;
  label: string;
  size: number;
  render: () => React.ReactNode;
}

const STROKE = '#996F2E';
const STROKE_LIGHT = '#B98A3E';
const FILL_SOFT = 'rgba(185, 138, 62, 0.14)';

const INSTRUMENTS: InstrumentDef[] = [
  {
    id: 'injection',
    label: 'Injection Syringe',
    size: 56,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Plunger */}
        <path d="M9 55L17 47M6 52L12 58" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
        {/* Barrel */}
        <path d="M18 40L39 19L45 25L24 46Z" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" strokeLinejoin="round" />
        {/* Finger flange */}
        <path d="M15 37L27 49" stroke={STROKE} strokeWidth="2.1" strokeLinecap="round" />
        {/* Graduation ticks */}
        <path d="M24 37L27 40M28 33L31 36M32 29L35 32M36 25L38 27" stroke={STROKE} strokeWidth="1.4" strokeLinecap="round" />
        {/* Hub & needle */}
        <path d="M42 22L47 17L49 19L44 24" stroke={STROKE} strokeWidth="1.6" />
        <path d="M48 18L59 7" stroke={STROKE} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'tablets',
    label: 'Tablets & Capsules',
    size: 48,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Capsule */}
        <rect x="11" y="13" width="24" height="12" rx="6" transform="rotate(-35 11 13)" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" />
        <path d="M19 14L26 24" stroke={STROKE} strokeWidth="1.6" />
        {/* Scored round tablet */}
        <circle cx="44" cy="39" r="12" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" />
        <path d="M35 39H53" stroke={STROKE} strokeWidth="1.5" strokeLinecap="round" />
        {/* Small second pill */}
        <circle cx="22" cy="46" r="7.5" fill={FILL_SOFT} stroke={STROKE_LIGHT} strokeWidth="1.6" />
        <path d="M17 42L27 50" stroke={STROKE_LIGHT} strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'stethoscope',
    label: 'Stethoscope',
    size: 58,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Earpieces & binaurals */}
        <path d="M16 10H13C11 10 11 13 13 13H16" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
        <path d="M36 10H39C41 10 41 13 39 13H36" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
        <path d="M16 11V24C16 30 20.5 34 26 34C31.5 34 36 30 36 24V11" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
        {/* Tubing */}
        <path d="M26 34V43C26 50 32 54 39 54C46 54 51 49 51 42V34" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
        {/* Chestpiece */}
        <circle cx="51" cy="29" r="6.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" />
        <circle cx="51" cy="29" r="2.5" stroke={STROKE} strokeWidth="1.4" />
      </svg>
    ),
  },
  {
    id: 'thermometer',
    label: 'Clinical Thermometer',
    size: 54,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <path d="M25 46L48 23C50.5 20.5 50.5 16.5 48 14C45.5 11.5 41.5 11.5 39 14L16 37" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="17" cy="45" r="7.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" />
        <circle cx="17" cy="45" r="3" fill={STROKE} />
        <path d="M20 42L40 22" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
        <path d="M28 28L31 31M33 23L36 26M38 18L41 21" stroke={STROKE} strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'reflex-hammer',
    label: 'Reflex Hammer',
    size: 54,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Classic Taylor triangular rubber head */}
        <path d="M13 20L36 10L29 33L13 20Z" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M23 16L29 22" stroke={STROKE_LIGHT} strokeWidth="1.3" />
        {/* Tapered metallic handle */}
        <path d="M27 25L53 54L50 56L24 27" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'sphygmomanometer',
    label: 'Sphygmomanometer',
    size: 58,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Cuff */}
        <rect x="8" y="13" width="22" height="16" rx="3" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" />
        <path d="M13 13V29M24 13V29" stroke={STROKE_LIGHT} strokeWidth="1.3" />
        {/* Aneroid pressure gauge */}
        <circle cx="46" cy="22" r="10.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" />
        <path d="M46 22L51 17" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="46" cy="22" r="1.6" fill={STROKE} />
        <path d="M40 18L42 19M46 14V16M52 22H54" stroke={STROKE_LIGHT} strokeWidth="1.2" strokeLinecap="round" />
        {/* Tubing & squeeze bulb */}
        <path d="M19 29V44C19 49 23 52 28 52H36C41 52 46 48 46 43V33" stroke={STROKE} strokeWidth="1.7" strokeLinecap="round" />
        <ellipse cx="47" cy="49" rx="5.5" ry="7.5" transform="rotate(28 47 49)" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
      </svg>
    ),
  },
  {
    id: 'tongue-depressor',
    label: 'Tongue Depressor',
    size: 50,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <rect x="10" y="25" width="44" height="14" rx="7" transform="rotate(-32 32 32)" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" />
        <path d="M18 41L46 23" stroke={STROKE_LIGHT} strokeWidth="1.2" strokeDasharray="3 3" strokeLinecap="round" />
        <path d="M22 44L48 28" stroke={STROKE_LIGHT} strokeWidth="1" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'tuning-fork',
    label: 'Tuning Fork',
    size: 54,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <path d="M24 9V31C24 35.5 27.5 39 32 39C36.5 39 40 35.5 40 31V9" stroke={STROKE} strokeWidth="2.3" strokeLinecap="round" />
        <path d="M32 39V53" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="32" cy="54.5" r="3" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        {/* Acoustic resonance waves */}
        <path d="M17 15C15 18 15 22 17 25M47 15C49 18 49 22 47 25" stroke={STROKE_LIGHT} strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'thumb-forceps',
    label: 'Thumb Forceps',
    size: 56,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <path d="M11 53L48 11" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
        <path d="M11 53L53 16" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
        <circle cx="11" cy="53" r="2.2" fill={STROKE} />
        {/* Serrated thumb grip ridges */}
        <path d="M25 36L29 40M28 33L32 37M31 30L35 34" stroke={STROKE} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'adson-forceps',
    label: 'Adson Forceps',
    size: 56,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Wide ergonomic handle tapering to fine micro tips */}
        <path d="M12 52C19 42 26 35 34 30L53 12" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
        <path d="M12 52C22 45 29 38 35 32L55 15" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
        {/* Wide grip pads */}
        <path d="M21 41L27 36M24 44L30 39M27 38L31 35" stroke={STROKE} strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'debakey-forceps',
    label: 'DeBakey Forceps',
    size: 58,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Slender atraumatic vascular forceps */}
        <path d="M10 54L36 27L54 11" stroke={STROKE} strokeWidth="1.7" strokeLinecap="round" />
        <path d="M10 54L39 30L56 14" stroke={STROKE} strokeWidth="1.7" strokeLinecap="round" />
        {/* Fenestrated/ribbed grip section */}
        <rect x="20" y="37" width="13" height="4.5" rx="2" transform="rotate(-43 20 37)" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.3" />
        {/* Fine atraumatic tip markings */}
        <path d="M48 16L50 18M51 13L53 15" stroke={STROKE_LIGHT} strokeWidth="1.2" />
      </svg>
    ),
  },
  {
    id: 'allis-forceps',
    label: 'Allis Tissue Forceps',
    size: 58,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Finger rings */}
        <circle cx="15" cy="44" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <circle cx="24" cy="52" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        {/* Ratchet */}
        <path d="M21 43L25 47" stroke={STROKE} strokeWidth="1.6" />
        {/* Shanks crossing at box joint */}
        <path d="M19 40L44 18" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M27 47L47 21" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="34" cy="31" r="1.8" fill={STROKE} />
        {/* Inward curved Allis toothed tips */}
        <path d="M44 18C47 14 51 13 54 15" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M47 21C51 18 53 16 54 15" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'babcock-forceps',
    label: 'Babcock Forceps',
    size: 58,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Finger rings */}
        <circle cx="15" cy="44" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <circle cx="24" cy="52" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        {/* Shanks */}
        <path d="M19 40L41 21" stroke={STROKE} strokeWidth="1.7" strokeLinecap="round" />
        <path d="M27 47L44 24" stroke={STROKE} strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="33" cy="32" r="1.8" fill={STROKE} />
        {/* Fenestrated looped atraumatic Babcock tips */}
        <path d="M41 21C44 14 52 10 55 14C58 18 52 24 44 24" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="49" cy="17" r="2.2" stroke={STROKE_LIGHT} strokeWidth="1.2" />
      </svg>
    ),
  },
  {
    id: 'kocher-clamps',
    label: 'Kocher Clamps',
    size: 58,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <circle cx="14" cy="43" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" />
        <circle cx="23" cy="51" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" />
        <path d="M20 42L24 46" stroke={STROKE} strokeWidth="1.7" />
        {/* Heavy straight shanks & jaws */}
        <path d="M18 39L53 11" stroke={STROKE} strokeWidth="2.1" strokeLinecap="round" />
        <path d="M26 46L55 14" stroke={STROKE} strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="36" cy="28" r="2" fill={STROKE} />
        {/* Interlocking Kocher tooth at tip */}
        <path d="M52 10L56 12L54 15" stroke={STROKE} strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'towel-clips',
    label: 'Backhaus Towel Clips',
    size: 54,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <circle cx="17" cy="46" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <circle cx="27" cy="53" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <path d="M23 45L28 48" stroke={STROKE} strokeWidth="1.5" />
        <path d="M20 41L37 26" stroke={STROKE} strokeWidth="1.8" />
        <path d="M29 48L40 29" stroke={STROKE} strokeWidth="1.8" />
        <circle cx="36" cy="29" r="1.8" fill={STROKE} />
        {/* Sharply curved inward-pointing perforating jaws */}
        <path d="M37 26C35 16 44 10 51 15" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
        <path d="M40 29C49 27 55 19 49 14" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'mosquito-hemostats',
    label: 'Mosquito Hemostats',
    size: 50,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <circle cx="17" cy="45" r="5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <circle cx="25" cy="52" r="5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <path d="M21 42L41 25" stroke={STROKE} strokeWidth="1.6" />
        <path d="M28 48L43 27" stroke={STROKE} strokeWidth="1.6" />
        <circle cx="38" cy="29" r="1.6" fill={STROKE} />
        {/* Fine petite slender jaws */}
        <path d="M41 25L53 13M43 27L54 15" stroke={STROKE} strokeWidth="1.5" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'kelly-clamps',
    label: 'Kelly Clamps',
    size: 56,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <circle cx="14" cy="44" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <circle cx="23" cy="52" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <path d="M20 43L24 47" stroke={STROKE} strokeWidth="1.6" />
        <path d="M18 40L39 24C44 19 49 17 55 17" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
        <path d="M26 47L41 27C46 22 50 20 55 19" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
        <circle cx="37" cy="27" r="1.9" fill={STROKE} />
        {/* Half-serrated distal jaw ticks */}
        <path d="M47 18V21M50 17V20" stroke={STROKE_LIGHT} strokeWidth="1.3" />
      </svg>
    ),
  },
  {
    id: 'crile-hemostats',
    label: 'Crile Hemostats',
    size: 56,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <circle cx="15" cy="44" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <circle cx="24" cy="52" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <path d="M19 40L52 12" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M27 47L55 15" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="36" cy="29" r="1.9" fill={STROKE} />
        {/* Full-length horizontal jaw serrations */}
        <path d="M40 23L43 26M43 20L46 23M46 17L49 20M49 14L52 17" stroke={STROKE_LIGHT} strokeWidth="1.3" />
      </svg>
    ),
  },
  {
    id: 'bulldog-clamps',
    label: 'Bulldog Vascular Clamps',
    size: 50,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Cross-action spring pads */}
        <rect x="10" y="25" width="16" height="6" rx="3" transform="rotate(-24 10 25)" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <rect x="13" y="37" width="16" height="6" rx="3" transform="rotate(24 13 37)" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        {/* Pivot cross & straight atraumatic jaws */}
        <path d="M24 26L53 34" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
        <path d="M24 38L53 30" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
        <circle cx="34" cy="32" r="2.2" fill={STROKE} />
      </svg>
    ),
  },
  {
    id: 'right-angle-clamps',
    label: 'Right-Angle Mixter Clamps',
    size: 58,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <circle cx="14" cy="45" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <circle cx="23" cy="52" r="5.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <path d="M18 41L41 20" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M26 48L44 23" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="36" cy="28" r="1.8" fill={STROKE} />
        {/* Distinct 90-degree bent right-angle dissecting tip */}
        <path d="M41 20L46 15L55 24" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M44 23L47 19L53 26" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

interface BodyState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vr: number;
  size: number;
}

export const HeroMedicalCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const bodiesRef = useRef<BodyState[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const PADDING = 14;

    const initBodies = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(320, rect.width);
      const height = Math.max(320, rect.height);
      const cols = 5;
      const rows = 4;
      const cellW = (width - PADDING * 2) / cols;
      const cellH = (height - PADDING * 2) / rows;

      bodiesRef.current = INSTRUMENTS.map((inst, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const seed = (idx + 1) * 1.6180339;
        const jitterX = (Math.sin(seed * 7.3) * 0.5 + 0.5) * Math.max(6, cellW - inst.size);
        const jitterY = (Math.cos(seed * 5.1) * 0.5 + 0.5) * Math.max(6, cellH - inst.size);
        const x = Math.min(width - PADDING - inst.size, Math.max(PADDING, PADDING + col * cellW + jitterX));
        const y = Math.min(height - PADDING - inst.size, Math.max(PADDING, PADDING + row * cellH + jitterY));

        // Deterministic pleasant diagonal velocities (~16 to 28 px/sec)
        const dirAngle = ((idx * 53 + 25) % 360) * (Math.PI / 180);
        const speed = 16 + (idx % 4) * 3.5;
        return {
          x,
          y,
          vx: Math.cos(dirAngle) * speed,
          vy: Math.sin(dirAngle) * speed,
          angle: (idx * 37) % 360,
          vr: (idx % 2 === 0 ? 1 : -1) * (5 + (idx % 3) * 2.5),
          size: inst.size,
        };
      });

      bodiesRef.current.forEach((b, i) => {
        const el = itemRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(1)}deg)`;
        }
      });
    };

    initBodies();

    const resizeObserver = new ResizeObserver(() => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(320, rect.width);
      const height = Math.max(320, rect.height);
      bodiesRef.current.forEach((b) => {
        b.x = Math.min(Math.max(PADDING, b.x), Math.max(PADDING, width - PADDING - b.size));
        b.y = Math.min(Math.max(PADDING, b.y), Math.max(PADDING, height - PADDING - b.size));
      });
    });
    resizeObserver.observe(container);

    if (reducedMotion) {
      return () => resizeObserver.disconnect();
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const width = container.clientWidth;
      const height = container.clientHeight;

      if (width > 0 && height > 0) {
        const bodies = bodiesRef.current;
        for (let i = 0; i < bodies.length; i += 1) {
          const b = bodies[i];
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          b.angle = (b.angle + b.vr * dt) % 360;

          const minX = PADDING;
          const maxX = Math.max(minX, width - PADDING - b.size);
          const minY = PADDING;
          const maxY = Math.max(minY, height - PADDING - b.size);

          if (b.x <= minX) {
            b.x = minX;
            b.vx = Math.abs(b.vx);
            b.vr = -b.vr;
          } else if (b.x >= maxX) {
            b.x = maxX;
            b.vx = -Math.abs(b.vx);
            b.vr = -b.vr;
          }

          if (b.y <= minY) {
            b.y = minY;
            b.vy = Math.abs(b.vy);
            b.vr = -b.vr;
          } else if (b.y >= maxY) {
            b.y = maxY;
            b.vy = -Math.abs(b.vy);
            b.vr = -b.vr;
          }

          const el = itemRefs.current[i];
          if (el) {
            el.style.transform = `translate3d(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px, 0) rotate(${b.angle.toFixed(1)}deg)`;
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden rounded-xl select-none"
    >
      {/* Subtle warm heritage gold corner accents */}
      <div className="pointer-events-none absolute inset-2 rounded-lg border border-brand-gold/25" />

      {/* 20 Detailed Bouncing Medical & Surgical Instruments */}
      {INSTRUMENTS.map((inst, idx) => (
        <div
          key={inst.id}
          ref={(el) => {
            itemRefs.current[idx] = el;
          }}
          title={inst.label}
          style={{
            width: `${inst.size}px`,
            height: `${inst.size}px`,
          }}
          className="absolute left-0 top-0 opacity-[0.34] will-change-transform"
        >
          {inst.render()}
        </div>
      ))}
    </div>
  );
};
