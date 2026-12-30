import React from 'react';
import { INSTRUMENTS, type InstrumentDef } from '../hero/HeroMedicalCanvas';

const INSTRUMENT_BY_ID: Record<string, InstrumentDef> = Object.fromEntries(
  INSTRUMENTS.map((item) => [item.id, item])
);

interface Placement {
  id: string;
  size: number;
  rotate: number;
}

interface SearchPlacement extends Placement {
  left: string;
  top: string;
  hideOnMobile?: boolean;
}

const SEARCH_BAR_OBJECTS: SearchPlacement[] = [
  { id: 'microscope', left: '1.5%', top: '50%', size: 86, rotate: -10 },
  { id: 'stethoscope', left: '9%', top: '52%', size: 84, rotate: 14, hideOnMobile: true },
  { id: 'beaker-test-tubes', left: '17%', top: '48%', size: 82, rotate: -12, hideOnMobile: true },
  { id: 'dna-helix', left: '25.5%', top: '50%', size: 84, rotate: 18 },
  { id: 'injection', left: '34%', top: '52%', size: 82, rotate: -16, hideOnMobile: true },
  { id: 'chemical-formula', left: '42.5%', top: '50%', size: 84, rotate: 10 },
  { id: 'human-brain', left: '51%', top: '50%', size: 82, rotate: -8, hideOnMobile: true },
  { id: 'thermometer', left: '59.5%', top: '50%', size: 82, rotate: 16, hideOnMobile: true },
  { id: 'skeleton', left: '67.5%', top: '50%', size: 88, rotate: -10 },
  { id: 'tablets', left: '75.5%', top: '50%', size: 78, rotate: 14, hideOnMobile: true },
  { id: 'sphygmomanometer', left: '83.5%', top: '50%', size: 84, rotate: -14, hideOnMobile: true },
  { id: 'telescope', left: '91.5%', top: '50%', size: 86, rotate: 12 },
];

interface SidePlacement extends Placement {
  top: number;
  offsetX: string;
}

const LEFT_MARGIN_OBJECTS: SidePlacement[] = [
  { id: 'microscope', top: 36, size: 112, rotate: -10, offsetX: '50%' },
  { id: 'stethoscope', top: 220, size: 110, rotate: 12, offsetX: '48%' },
  { id: 'dna-helix', top: 410, size: 110, rotate: -14, offsetX: '52%' },
  { id: 'beaker-test-tubes', top: 600, size: 108, rotate: 10, offsetX: '46%' },
  { id: 'skeleton', top: 790, size: 124, rotate: -8, offsetX: '50%' },
  { id: 'chemical-formula', top: 990, size: 110, rotate: 14, offsetX: '48%' },
  { id: 'sphygmomanometer', top: 1185, size: 110, rotate: -12, offsetX: '52%' },
  { id: 'hospital-bed', top: 1380, size: 114, rotate: 8, offsetX: '50%' },
  { id: 'human-brain', top: 1575, size: 108, rotate: -10, offsetX: '48%' },
  { id: 'injection', top: 1770, size: 110, rotate: 15, offsetX: '50%' },
  { id: 'wheelchair', top: 1965, size: 110, rotate: -8, offsetX: '52%' },
  { id: 'telescope', top: 2160, size: 114, rotate: 10, offsetX: '48%' },
  { id: 'kelly-clamps', top: 2355, size: 108, rotate: -14, offsetX: '50%' },
  { id: 'man-in-lab', top: 2550, size: 112, rotate: 8, offsetX: '48%' },
];

const RIGHT_MARGIN_OBJECTS: SidePlacement[] = [
  { id: 'dna-helix', top: 44, size: 112, rotate: 12, offsetX: '50%' },
  { id: 'injection', top: 235, size: 110, rotate: -14, offsetX: '52%' },
  { id: 'human-brain', top: 425, size: 110, rotate: 10, offsetX: '48%' },
  { id: 'telescope', top: 615, size: 114, rotate: -10, offsetX: '50%' },
  { id: 'beaker-test-tubes', top: 805, size: 110, rotate: 14, offsetX: '48%' },
  { id: 'thermometer', top: 1000, size: 108, rotate: -15, offsetX: '52%' },
  { id: 'earth', top: 1190, size: 108, rotate: 10, offsetX: '50%' },
  { id: 'skeleton', top: 1385, size: 124, rotate: 8, offsetX: '50%' },
  { id: 'tablets', top: 1585, size: 104, rotate: -12, offsetX: '48%' },
  { id: 'microscope', top: 1780, size: 112, rotate: 10, offsetX: '52%' },
  { id: 'reflex-hammer', top: 1975, size: 108, rotate: -14, offsetX: '50%' },
  { id: 'crutch', top: 2170, size: 112, rotate: 12, offsetX: '48%' },
  { id: 'allis-forceps', top: 2365, size: 108, rotate: -12, offsetX: '50%' },
  { id: 'hospital-bed', top: 2560, size: 114, rotate: 8, offsetX: '52%' },
];

/**
 * Static large warm-heritage-gold medical & scientific SVG objects placed behind the Header search bar.
 */
export const SearchBarMedicalBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {SEARCH_BAR_OBJECTS.map((item, idx) => {
        const inst = INSTRUMENT_BY_ID[item.id];
        if (!inst) return null;
        return (
          <div
            key={`${item.id}-${idx}`}
            style={{
              left: item.left,
              top: item.top,
              width: `${item.size}px`,
              height: `${item.size}px`,
              transform: `translate(-50%, -50%) rotate(${item.rotate}deg)`,
            }}
            className={`absolute opacity-[0.28] ${item.hideOnMobile ? 'hidden md:block' : ''}`}
          >
            {inst.render()}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Static large warm-heritage-gold medical & scientific SVG objects placed strictly inside
 * the left and right outer page margins (outside container-page).
 */
export const PageSideMedicalMargins: React.FC = () => {
  const railStyle: React.CSSProperties = {
    width: 'max(0px, calc((100% - 77rem) / 2))',
  };

  return (
    <>
      {/* Left Outer Margin Rail */}
      <div
        aria-hidden="true"
        style={railStyle}
        className="pointer-events-none absolute inset-y-0 left-0 z-[5] hidden overflow-hidden select-none xl:block"
      >
        {LEFT_MARGIN_OBJECTS.map((item, idx) => {
          const inst = INSTRUMENT_BY_ID[item.id];
          if (!inst) return null;
          return (
            <div
              key={`left-${item.id}-${idx}`}
              style={{
                top: `${item.top}px`,
                left: item.offsetX,
                width: `${item.size}px`,
                height: `${item.size}px`,
                maxWidth: '92%',
                transform: `translateX(-50%) rotate(${item.rotate}deg)`,
              }}
              className="absolute opacity-[0.30]"
            >
              {inst.render()}
            </div>
          );
        })}
      </div>

      {/* Right Outer Margin Rail */}
      <div
        aria-hidden="true"
        style={railStyle}
        className="pointer-events-none absolute inset-y-0 right-0 z-[5] hidden overflow-hidden select-none xl:block"
      >
        {RIGHT_MARGIN_OBJECTS.map((item, idx) => {
          const inst = INSTRUMENT_BY_ID[item.id];
          if (!inst) return null;
          return (
            <div
              key={`right-${item.id}-${idx}`}
              style={{
                top: `${item.top}px`,
                left: item.offsetX,
                width: `${item.size}px`,
                height: `${item.size}px`,
                maxWidth: '92%',
                transform: `translateX(-50%) rotate(${item.rotate}deg)`,
              }}
              className="absolute opacity-[0.30]"
            >
              {inst.render()}
            </div>
          );
        })}
      </div>
    </>
  );
};
