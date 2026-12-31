import React, { useEffect, useMemo, useRef, useState } from 'react';
import { INSTRUMENTS, type InstrumentDef } from '../hero/HeroMedicalCanvas';

// Curated order so the most recognizable, detailed instruments appear first & evenly spaced
const CURATED_IDS: string[] = [
  'human-heart',
  'microscope',
  'beaker-reaction',
  'atom-neutron',
  'test-tube-stand',
  'dna-helix',
  'stethoscope',
  'skeleton',
  'ecg-monitor',
  'analytical-scale',
  'human-brain',
  'reagent-bottle',
  'agricultural-science',
  'telescope',
  'injection',
  'bunsen-burner',
  'hearing-care',
  'chemical-formula',
  'safety-goggles',
  'hospital-bed',
  'orthopedic-brace',
  'thermometer',
  'sphygmomanometer',
  'wheelchair',
  'tablets',
  'earth',
  'beaker-test-tubes',
  'man-in-lab',
  'crutch',
  'reflex-hammer',
  'tuning-fork',
  'kelly-clamps',
  'thumb-forceps',
];

const INSTRUMENT_BY_ID: Record<string, InstrumentDef> = Object.fromEntries(
  INSTRUMENTS.map((item) => [item.id, item])
);

const CURATED_INSTRUMENTS: InstrumentDef[] = CURATED_IDS.map((id) => INSTRUMENT_BY_ID[id]).filter(
  (item): item is InstrumentDef => Boolean(item)
);

const ANGLES = [-12, 14, -10, 12, -15, 9, -8, 15, -14, 10, -11, 13];

function useElementSize(ref: React.RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const nextW = Math.round(el.clientWidth);
      const nextH = Math.round(el.clientHeight);
      setSize((prev) => (prev.width === nextW && prev.height === nextH ? prev : { width: nextW, height: nextH }));
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener('resize', update);

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [ref]);

  return size;
}

/**
 * Static large warm-heritage-gold medical & scientific SVG objects placed behind the Header search bar.
 * Dynamically adds more objects as the viewport widens or the user zooms out.
 */
export const SearchBarMedicalBackdrop: React.FC = () => {
  const stripRef = useRef<HTMLDivElement>(null);
  const { width } = useElementSize(stripRef);

  const items = useMemo(() => {
    const effectiveWidth = width || 1440;
    const cellWidth = effectiveWidth < 768 ? 115 : 138;
    const count = Math.max(6, Math.ceil(effectiveWidth / cellWidth));
    const step = effectiveWidth / count;

    return Array.from({ length: count }, (_, idx) => {
      const inst = CURATED_INSTRUMENTS[idx % CURATED_INSTRUMENTS.length];
      const rotate = ANGLES[idx % ANGLES.length];
      const size = inst.id === 'skeleton' ? 90 : 84;
      const leftPx = Math.round((idx + 0.5) * step);
      return { inst, rotate, size, leftPx, key: `sb-${idx}-${inst.id}` };
    });
  }, [width]);

  return (
    <div
      ref={stripRef}
      aria-hidden="true"
      style={{
        background:
          'linear-gradient(135deg, #FFFDF5 0%, #FBF3DC 24%, #E8C984 50%, #FBF3DC 76%, #FFFDF5 100%)',
      }}
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {items.map((item) => (
        <div
          key={item.key}
          style={{
            left: `${item.leftPx}px`,
            top: '50%',
            width: `${item.size}px`,
            height: `${item.size}px`,
            transform: `translate(-50%, -50%) rotate(${item.rotate}deg)`,
          }}
          className="absolute opacity-[0.28]"
        >
          {item.inst.render()}
        </div>
      ))}
    </div>
  );
};

interface SideRailProps {
  side: 'left' | 'right';
  seedOffset: number;
}

const SideMarginRail: React.FC<SideRailProps> = ({ side, seedOffset }) => {
  const railRef = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(railRef);

  const placements = useMemo(() => {
    if (width < 56 || height < 80) return [];

    // Dynamically expand columns as the margin widens (e.g., ultrawide screens or browser zoom-out)
    const targetColWidth = 158;
    const cols = Math.max(1, Math.floor(width / targetColWidth));
    const colWidth = width / cols;

    const rowHeight = 182;
    const rows = Math.max(1, Math.ceil((height + rowHeight) / rowHeight));

    // Scale object size cleanly so it stays big & legible in narrow and wide gutters alike
    const baseSize = Math.min(118, Math.max(84, Math.floor(colWidth * 0.72)));

    const list: Array<{
      key: string;
      inst: InstrumentDef;
      leftPx: number;
      topPx: number;
      size: number;
      rotate: number;
    }> = [];

    let counter = 0;
    for (let c = 0; c < cols; c += 1) {
      // Stagger alternate columns vertically so objects create a balanced organic pattern
      const staggerY = c % 2 === 1 ? Math.round(rowHeight * 0.48) : 0;
      const centerX = (c + 0.5) * colWidth;

      for (let r = 0; r < rows; r += 1) {
        const topPx = 28 + r * rowHeight + staggerY;
        if (topPx > height + 40) break;

        // Deterministic spread so adjacent cells don't repeat the same icon
        const instIdx = (seedOffset + r * 5 + c * 7 + counter) % CURATED_INSTRUMENTS.length;
        const inst = CURATED_INSTRUMENTS[instIdx];
        const size = inst.id === 'skeleton' ? Math.round(baseSize * 1.1) : baseSize;
        const rotate = ANGLES[(seedOffset + r * 3 + c * 5) % ANGLES.length];

        // Subtle horizontal offset within the column cell for organic rhythm
        const jitterX = ((r + c) % 2 === 0 ? -1 : 1) * Math.min(8, Math.floor(colWidth * 0.05));

        list.push({
          key: `${side}-${c}-${r}-${inst.id}`,
          inst,
          leftPx: Math.round(centerX + jitterX),
          topPx,
          size,
          rotate,
        });
        counter += 1;
      }
    }

    return list;
  }, [width, height, side, seedOffset]);

  return (
    <div
      ref={railRef}
      aria-hidden="true"
      style={{
        width: 'max(0px, calc((100% - 78rem) / 2))',
        background:
          'linear-gradient(135deg, #FFFDF5 0%, #FBF3DC 24%, #E8C984 50%, #FBF3DC 76%, #FFFDF5 100%)',
      }}
      className={`pointer-events-none absolute inset-y-0 ${
        side === 'left'
          ? 'left-0 border-r border-brand-gold/45'
          : 'right-0 border-l border-brand-gold/45'
      } z-[5] hidden overflow-hidden select-none xl:block`}
    >
      {placements.map((item) => (
        <div
          key={item.key}
          style={{
            top: `${item.topPx}px`,
            left: `${item.leftPx}px`,
            width: `${item.size}px`,
            height: `${item.size}px`,
            maxWidth: '92%',
            transform: `translateX(-50%) rotate(${item.rotate}deg)`,
          }}
          className="absolute opacity-[0.30]"
        >
          {item.inst.render()}
        </div>
      ))}
    </div>
  );
};

/**
 * Static large warm-heritage-gold medical & scientific SVG objects placed strictly inside
 * the left and right outer page margins (outside container-page).
 * Automatically adds columns and rows to cover the full side margins even when zooming out.
 */
export const PageSideMedicalMargins: React.FC = () => {
  return (
    <>
      <SideMarginRail side="left" seedOffset={0} />
      <SideMarginRail side="right" seedOffset={11} />
    </>
  );
};
