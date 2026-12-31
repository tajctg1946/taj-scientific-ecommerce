import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const INK = '#1C6375';
const INK_SOFT = '#4F6D78';

interface WatermarkSvgProps {
  patternId: string;
  scale?: number;
}

/**
 * Seamless laboratory & scientific line-art watermark inspired by
 * Taj Scientific & Health Support's official Cash Memo stationery pattern.
 * Tiles cleanly across any width/height and zoom level on a pure white background.
 */
const CashMemoPatternSvg: React.FC<WatermarkSvgProps> = ({ patternId, scale = 1 }) => {
  const tileSize = Math.round(420 * scale);

  return (
    <svg
      aria-hidden="true"
      className="h-full w-full"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id={patternId}
          width={tileSize}
          height={tileSize}
          patternUnits="userSpaceOnUse"
        >
          <g
            transform={`scale(${scale})`}
            fill="none"
            stroke={INK}
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.16"
          >
            {/* 1. Lab Monitor with Molecular Chart (top-left) */}
            <g transform="translate(18, 16)">
              <rect x="4" y="6" width="66" height="46" rx="4" />
              <rect x="10" y="12" width="54" height="32" rx="1.5" stroke={INK_SOFT} strokeWidth="1.2" />
              <path d="M27 52V60M47 52V60M20 60H54" />
              <circle cx="24" cy="28" r="5" />
              <circle cx="42" cy="21" r="3.5" />
              <circle cx="46" cy="34" r="3.5" />
              <path d="M28.5 26L38.5 22.5M28 31L42.5 33.5M43 24.5L45 30.5" strokeWidth="1.2" />
            </g>

            {/* 2. Erlenmeyer Conical Flask with Liquid & Bubbles */}
            <g transform="translate(122, 14) rotate(-8 36 38)">
              <path d="M28 8H44M31 8V24L14 58C12 62 15 66 20 66H52C57 66 60 62 58 58L41 24V8" />
              <path d="M20 48C27 45 34 51 41 48C46 46 50 48 53 49" />
              <circle cx="30" cy="56" r="2.4" />
              <circle cx="41" cy="58" r="1.8" />
              <circle cx="36" cy="39" r="2" />
              <circle cx="34" cy="18" r="1.5" />
              <path d="M26 36H31M23 42H29" strokeWidth="1.2" />
            </g>

            {/* 3. Paired Petri Dishes with Cell Colonies */}
            <g transform="translate(218, 16)">
              <circle cx="24" cy="44" r="19" />
              <circle cx="24" cy="44" r="15" stroke={INK_SOFT} strokeWidth="1.1" strokeDasharray="3 2.5" />
              <circle cx="19" cy="39" r="2.4" />
              <circle cx="29" cy="42" r="3" />
              <circle cx="22" cy="50" r="2" />
              <circle cx="56" cy="24" r="16" />
              <circle cx="56" cy="24" r="12" stroke={INK_SOFT} strokeWidth="1.1" />
              <circle cx="52" cy="21" r="2.2" />
              <circle cx="60" cy="26" r="2.5" />
              <circle cx="55" cy="29" r="1.5" />
            </g>

            {/* 4. Test Tube Stand / Rack (4 Test Tubes) */}
            <g transform="translate(318, 16)">
              <rect x="4" y="58" width="72" height="6" rx="1.5" />
              <path d="M10 22V58M70 22V58" />
              <rect x="6" y="21" width="68" height="4" rx="1" />
              <path d="M10 40H70" strokeWidth="1.2" />
              {[20, 33, 47, 60].map((cx, i) => (
                <g key={cx}>
                  <path d={`M${cx - 3.5} 10V50C${cx - 3.5} 52.5 ${cx - 2} 54 ${cx} 54C${cx + 2} 54 ${cx + 3.5} 52.5 ${cx + 3.5} 50V10`} />
                  <path d={`M${cx - 5} 10H${cx + 5}`} />
                  <path d={`M${cx - 3} ${[34, 28, 38, 31][i]}H${cx + 3}`} strokeWidth="1.2" />
                </g>
              ))}
            </g>

            {/* 5. Laboratory Microscope */}
            <g transform="translate(22, 118)">
              <path d="M32 8L41 11L35 30L26 27Z" />
              <path d="M33 5L42 8" strokeWidth="1.8" />
              <path d="M27 27L24 34M33 29L31 35" />
              <path d="M37 22C49 25 53 38 48 52C46 57 42 60 37 61" strokeWidth="1.8" />
              <circle cx="48" cy="40" r="3.5" />
              <path d="M14 44H38" strokeWidth="1.9" />
              <path d="M24 44V49M14 63H56L59 68H11L14 63Z" />
            </g>

            {/* 6. Atomic Orbital Rings & Nucleus */}
            <g transform="translate(122, 122)">
              <ellipse cx="36" cy="36" rx="30" ry="11.5" />
              <ellipse cx="36" cy="36" rx="30" ry="11.5" transform="rotate(60 36 36)" />
              <ellipse cx="36" cy="36" rx="30" ry="11.5" transform="rotate(-60 36 36)" />
              <circle cx="36" cy="36" r="4.5" />
              <circle cx="66" cy="36" r="2.2" fill={INK} />
              <circle cx="21" cy="10" r="2.2" fill={INK} />
              <circle cx="21" cy="62" r="2.2" fill={INK} />
            </g>

            {/* 7. Molecular Chemical Structure Lattice (Hexagons & Bonds) */}
            <g transform="translate(216, 116)">
              <polygon points="36,12 52,21 52,39 36,48 20,39 20,21" />
              <polygon points="36,18 46,24 46,36 36,42 26,36 26,24" stroke={INK_SOFT} strokeWidth="1.1" />
              <path d="M52,21 L67,13 M52,39 L67,48 M36,48 L36,64 M20,21 L7,14 M20,39 L7,47" />
              <circle cx="70" cy="11" r="3.5" />
              <circle cx="70" cy="50" r="3.5" />
              <circle cx="36" cy="68" r="3.5" />
              <circle cx="4" cy="12" r="3.5" />
              <circle cx="4" cy="49" r="3.5" />
            </g>

            {/* 8. Round-Bottom Boiling Flask & Beaker Pair */}
            <g transform="translate(322, 118)">
              <path d="M22 10H34M25 10V24C16 28 11 36 11 45C11 56 19 64 28 64C37 64 45 56 45 45C45 36 40 28 31 24V10" />
              <path d="M13 48C19 45 26 50 32 48C37 46 41 48 44 49" />
              <circle cx="25" cy="55" r="2" />
              <circle cx="33" cy="53" r="1.6" />
              {/* Small graduated beaker beside */}
              <path d="M50 30L53 33V62C53 63.5 54.2 64.5 56 64.5H72C73.8 64.5 75 63.5 75 62V30H50Z" />
              <path d="M53 45H75M56 38H61M56 52H60M56 58H61" strokeWidth="1.2" />
            </g>

            {/* 9. Tripod Stand, Bunsen Burner & Heating Flask */}
            <g transform="translate(20, 224)">
              <path d="M16 42H62M22 42L14 68M56 42L64 68M39 42V66" />
              {/* Flask on tripod */}
              <path d="M33 8H45M36 8V18L26 37C25 39.5 26.8 42 29.5 42H48.5C51.2 42 53 39.5 52 37L42 18V8" />
              <path d="M29 33H49" strokeWidth="1.2" />
              {/* Flame underneath */}
              <path d="M39 47C42.5 51 43 55 39 58C35 55 35.5 51 39 47Z" />
              <path d="M33 66H45" strokeWidth="1.8" />
            </g>

            {/* 10. Two-Pan Laboratory Balance Scale */}
            <g transform="translate(118, 226)">
              <path d="M40 12V60M24 60H56M14 22H66" strokeWidth="1.7" />
              <circle cx="40" cy="14" r="3" />
              {/* Left pan */}
              <path d="M16 22L8 44H24L16 22Z" strokeWidth="1.25" />
              <path d="M7 44C9 49 23 49 25 44Z" />
              {/* Right pan */}
              <path d="M64 22L56 44H72L64 22Z" strokeWidth="1.25" />
              <path d="M55 44C57 49 71 49 73 44Z" />
            </g>

            {/* 11. Magnifying Glass Inspecting Cell Sample */}
            <g transform="translate(226, 226)">
              <circle cx="29" cy="28" r="20" />
              <circle cx="29" cy="28" r="15" stroke={INK_SOFT} strokeWidth="1.1" />
              <path d="M44 43L62 61" strokeWidth="2.4" />
              <circle cx="24" cy="25" r="3.5" />
              <circle cx="34" cy="31" r="2.8" />
              <path d="M27 26.5L31.5 29.5" strokeWidth="1.2" />
            </g>

            {/* 12. Graduated Cylinder & Glass Pipette Dropper */}
            <g transform="translate(328, 222)">
              <path d="M16 10H32V60H16V10Z" />
              <path d="M10 60H38M14 10H34" strokeWidth="1.8" />
              <path d="M16 20H24M16 28H22M16 36H24M16 44H22M16 52H24" strokeWidth="1.2" />
              {/* Angled glass dropper */}
              <g transform="translate(46, 12) rotate(22 12 24)">
                <path d="M8 6C8 2 16 2 16 6V14H8V6Z" />
                <path d="M9 14H15L14 44L12 52L10 44L9 14Z" />
                <circle cx="12" cy="58" r="2" />
              </g>
            </g>

            {/* 13. DNA Double Helix */}
            <g transform="translate(26, 326)">
              <path d="M18 6C42 18 42 32 18 44C42 56 42 66 26 74" />
              <path d="M48 6C24 18 24 32 48 44C24 56 24 66 40 74" />
              <path d="M23 14H43M28 24H38M23 34H43M28 44H38M23 54H43M28 64H38" strokeWidth="1.2" />
            </g>

            {/* 14. Clinical Thermometer & Angled Test Tube */}
            <g transform="translate(122, 328)">
              <g transform="rotate(-35 24 34)">
                <rect x="20" y="6" width="8" height="44" rx="4" />
                <circle cx="24" cy="52" r="7" />
                <path d="M24 20V52" strokeWidth="1.7" />
                <path d="M28 16H32M28 24H32M28 32H32" strokeWidth="1.2" />
              </g>
              <g transform="translate(44, 10) rotate(20 12 28)">
                <path d="M7 6V48C7 51 9.2 53.5 12 53.5C14.8 53.5 17 51 17 48V6" />
                <path d="M5 6H19M7.5 30H16.5" />
                <circle cx="12" cy="40" r="1.8" />
              </g>
            </g>

            {/* 15. Chemical Reaction Beaker with Fizz & Sparkles */}
            <g transform="translate(224, 324)">
              <path d="M14 26L18 30V60C18 63 20.5 65 23.5 65H50.5C53.5 65 56 63 56 60V26H14Z" />
              <path d="M18 45C24 42 32 48 38 45C45 42 50 46 56 44" />
              <path d="M22 35H28M22 42H26M22 50H28M22 57H26" strokeWidth="1.2" />
              <circle cx="32" cy="55" r="2.2" />
              <circle cx="44" cy="53" r="1.8" />
              <circle cx="38" cy="36" r="2.5" />
              <circle cx="30" cy="18" r="2.4" />
              <circle cx="44" cy="14" r="3" />
              <circle cx="36" cy="7" r="1.8" />
            </g>

            {/* 16. Stethoscope & Medical Cross / Capsules */}
            <g transform="translate(324, 326)">
              <path d="M14 10H10C8 10 8 14 10 14H14M38 10H42C44 10 44 14 42 14H38" />
              <path d="M14 12V26C14 33 19.5 38 26 38C32.5 38 38 33 38 26V12" />
              <path d="M26 38V48C26 56 33 61 42 61C51 61 57 55 57 47V36" />
              <circle cx="57" cy="30" r="6.5" />
              <circle cx="57" cy="30" r="2.4" />
              <rect x="6" y="48" width="16" height="8" rx="4" transform="rotate(-30 6 48)" />
            </g>

            {/* Delicate scientific bubbles, mini rings & plus marks bridging negative space */}
            <circle cx="104" cy="34" r="2.5" stroke={INK_SOFT} />
            <circle cx="108" cy="86" r="1.8" stroke={INK_SOFT} />
            <circle cx="204" cy="88" r="2.8" stroke={INK_SOFT} />
            <circle cx="304" cy="84" r="2" stroke={INK_SOFT} />
            <circle cx="404" cy="96" r="2.4" stroke={INK_SOFT} />
            <circle cx="106" cy="196" r="2.6" stroke={INK_SOFT} />
            <circle cx="206" cy="204" r="2" stroke={INK_SOFT} />
            <circle cx="308" cy="198" r="2.5" stroke={INK_SOFT} />
            <circle cx="104" cy="306" r="2.4" stroke={INK_SOFT} />
            <circle cx="208" cy="304" r="2.8" stroke={INK_SOFT} />
            <circle cx="308" cy="308" r="2.2" stroke={INK_SOFT} />
            <circle cx="406" cy="302" r="2" stroke={INK_SOFT} />
            <path d="M98 112H106M102 108V116" stroke={INK_SOFT} strokeWidth="1.2" />
            <path d="M298 112H306M302 108V116" stroke={INK_SOFT} strokeWidth="1.2" />
            <path d="M198 214H206M202 210V218" stroke={INK_SOFT} strokeWidth="1.2" />
            <path d="M398 212H406M402 208V216" stroke={INK_SOFT} strokeWidth="1.2" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
};

export interface ProductsBackdropState {
  mode: 'none' | 'all' | 'category';
  categoryKey?: string;
  imageUrl?: string;
  alt?: string;
}

const BACKDROP_TRANSITION = {
  duration: 0.38,
  ease: [0.22, 1, 0.36, 1] as const,
};

/**
 * Smoothly crossfading Search Bar backdrop:
 * - "all": Cash Memo scientific line-art watermark on white
 * - "category": Selected category's uploaded image on white
 * - "none": Smooth fade out to clean white
 */
export const ProductsSearchBackdrop: React.FC<ProductsBackdropState> = ({
  mode,
  categoryKey = '',
  imageUrl = '',
  alt = '',
}) => {
  const activeKey =
    mode === 'all'
      ? 'search-all-categories'
      : mode === 'category' && imageUrl
      ? `search-cat-${categoryKey || imageUrl}`
      : null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-white select-none"
    >
      <AnimatePresence initial={false}>
        {activeKey && (
          <motion.div
            key={activeKey}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.01 }}
            transition={BACKDROP_TRANSITION}
            className="absolute inset-0 will-change-transform"
          >
            {mode === 'all' ? (
              <CashMemoPatternSvg patternId="taj-cashmemo-search-pattern" scale={0.78} />
            ) : (
              <>
                <img
                  src={imageUrl}
                  alt={alt}
                  className="h-full w-full object-cover object-center opacity-50"
                />
                <div className="absolute inset-0 bg-white/25" />
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/**
 * Smoothly crossfading Left & Right outer side margin backdrops on /products:
 * - "all": Cash Memo scientific line-art watermark on white
 * - "category": Selected category's uploaded image with soft inner white fade
 * - "none": Smooth fade out to clean white
 */
export const ProductsSideBackdrops: React.FC<ProductsBackdropState> = ({
  mode,
  categoryKey = '',
  imageUrl = '',
  alt = '',
}) => {
  const railStyle: React.CSSProperties = {
    width: 'max(0px, calc((100% - 78rem) / 2))',
  };

  const activeKey =
    mode === 'all'
      ? 'side-all-categories'
      : mode === 'category' && imageUrl
      ? `side-cat-${categoryKey || imageUrl}`
      : null;

  return (
    <>
      {/* Left Outer Margin */}
      <div
        aria-hidden="true"
        style={railStyle}
        className="pointer-events-none absolute inset-y-0 left-0 z-[5] hidden overflow-hidden bg-white select-none xl:block"
      >
        <AnimatePresence initial={false}>
          {activeKey && (
            <motion.div
              key={`left-${activeKey}`}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={BACKDROP_TRANSITION}
              className="absolute inset-0 will-change-transform"
            >
              {mode === 'all' ? (
                <CashMemoPatternSvg patternId="taj-cashmemo-left-pattern" scale={0.92} />
              ) : (
                <>
                  <img
                    src={imageUrl}
                    alt={alt}
                    className="h-full w-full object-cover object-center opacity-45"
                  />
                  <div className="absolute inset-0 bg-gradient-to-l from-white via-white/15 to-transparent" />
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right Outer Margin */}
      <div
        aria-hidden="true"
        style={railStyle}
        className="pointer-events-none absolute inset-y-0 right-0 z-[5] hidden overflow-hidden bg-white select-none xl:block"
      >
        <AnimatePresence initial={false}>
          {activeKey && (
            <motion.div
              key={`right-${activeKey}`}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={BACKDROP_TRANSITION}
              className="absolute inset-0 will-change-transform"
            >
              {mode === 'all' ? (
                <CashMemoPatternSvg patternId="taj-cashmemo-right-pattern" scale={0.92} />
              ) : (
                <>
                  <img
                    src={imageUrl}
                    alt={alt}
                    className="h-full w-full object-cover object-center opacity-45"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-white via-white/15 to-transparent" />
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};
