import React, { useEffect, useRef } from 'react';

export interface InstrumentDef {
  id: string;
  label: string;
  size: number;
  render: () => React.ReactNode;
}

const STROKE = '#996F2E';
const STROKE_LIGHT = '#B98A3E';
const FILL_SOFT = 'rgba(185, 138, 62, 0.14)';

export const INSTRUMENTS: InstrumentDef[] = [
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
  {
    id: 'microscope',
    label: 'Laboratory Microscope',
    size: 58,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Eyepiece & body tube */}
        <path d="M29 8L37 11L32 27L24 24Z" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M30 5L38 8" stroke={STROKE} strokeWidth="2.1" strokeLinecap="round" />
        {/* Objective turret */}
        <path d="M24 24L22 30M29 26L28 31" stroke={STROKE} strokeWidth="1.7" strokeLinecap="round" />
        {/* Curved arm & focus knob */}
        <path d="M34 19C44 21 48 31 45 43C43 48 39 51 35 52" stroke={STROKE} strokeWidth="2.1" strokeLinecap="round" />
        <circle cx="44" cy="34" r="3" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.6" />
        {/* Stage & illuminator */}
        <path d="M16 37H37" stroke={STROKE} strokeWidth="2.1" strokeLinecap="round" />
        <path d="M24 44H30" stroke={STROKE_LIGHT} strokeWidth="1.6" strokeLinecap="round" />
        {/* Base */}
        <path d="M14 55H48C48 51 44 49 38 49H24C18 49 14 51 14 55Z" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'telescope',
    label: 'Scientific Telescope',
    size: 56,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Optical tube */}
        <path d="M11 25L49 11L53 21L14 32Z" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" strokeLinejoin="round" />
        {/* Eyepiece & finder scope */}
        <path d="M7 27L12 25.5L13.5 30.5L8.5 32Z" stroke={STROKE} strokeWidth="1.6" />
        <path d="M27 15L41 10" stroke={STROKE_LIGHT} strokeWidth="1.5" strokeLinecap="round" />
        {/* Mount & tripod legs */}
        <circle cx="32" cy="28" r="3" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" />
        <path d="M32 31L18 56M32 31L32 57M32 31L46 56" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" />
        <path d="M24 45H40" stroke={STROKE_LIGHT} strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'chemical-formula',
    label: 'Chemical Molecular Formula',
    size: 56,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Benzene hexagon */}
        <polygon points="32,14 46,22 46,38 32,46 18,38 18,22" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" strokeLinejoin="round" />
        {/* Double bonds inside ring */}
        <path d="M32 18.5L42 24.3M42 35.8L32 41.5M22 35.8V24.3" stroke={STROKE_LIGHT} strokeWidth="1.4" strokeLinecap="round" />
        {/* Substituent bonds & atom nodes */}
        <path d="M32 14V6M46 22L54 17M18 38L10 43M32 46V54" stroke={STROKE} strokeWidth="1.7" strokeLinecap="round" />
        <circle cx="32" cy="6" r="2.6" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.5" />
        <circle cx="55" cy="16.5" r="2.6" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.5" />
        <circle cx="9.5" cy="43.5" r="2.6" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.5" />
        <circle cx="32" cy="55.5" r="2.6" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    id: 'skeleton',
    label: 'Anatomical Skeleton',
    size: 66,
    render: () => (
      <svg viewBox="0 0 64 96" fill="none" className="h-full w-full">
        {/* Cranium & Jaw */}
        <path
          d="M25.5 11.5C25.5 7.2 28.4 4.5 32 4.5C35.6 4.5 38.5 7.2 38.5 11.5C38.5 14 37.2 15.8 35.8 16.7L35.2 20.5H28.8L28.2 16.7C26.8 15.8 25.5 14 25.5 11.5Z"
          fill={FILL_SOFT}
          stroke={STROKE}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="29.6" cy="12" r="1.45" fill={STROKE} />
        <circle cx="34.4" cy="12" r="1.45" fill={STROKE} />
        <path d="M32 14.3L31.2 16H32.8L32 14.3Z" fill={STROKE} />
        <path d="M29.4 18.4H34.6" stroke={STROKE} strokeWidth="1.1" strokeLinecap="round" />

        {/* Neck & Vertebral Column + Sternum */}
        <path d="M32 20.5V48.5" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M32 25.5V37.5" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />

        {/* Clavicles & Shoulder Joints */}
        <path d="M21 25.5C24.5 23.8 28.5 23.8 32 25C35.5 23.8 39.5 23.8 43 25.5" stroke={STROKE} strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="20.5" cy="26.2" r="1.6" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.3" />
        <circle cx="43.5" cy="26.2" r="1.6" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.3" />

        {/* Ribcage (5 pairs of curved anatomical ribs) */}
        <path d="M24.2 28.2C26.5 27 37.5 27 39.8 28.2C39.8 30.8 37.2 31.6 32 31.6C26.8 31.6 24.2 30.8 24.2 28.2Z" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.35" />
        <path d="M23.5 31.4C26 30.4 38 30.4 40.5 31.4" stroke={STROKE} strokeWidth="1.35" strokeLinecap="round" />
        <path d="M24 34.4C26.5 33.4 37.5 33.4 40 34.4" stroke={STROKE} strokeWidth="1.35" strokeLinecap="round" />
        <path d="M25 37.4C27.5 36.5 36.5 36.5 39 37.4" stroke={STROKE} strokeWidth="1.35" strokeLinecap="round" />
        <path d="M26.5 40.2C28.5 39.6 30 39.6 31.5 39.8M37.5 40.2C35.5 39.6 34 39.6 32.5 39.8" stroke={STROKE_LIGHT} strokeWidth="1.25" strokeLinecap="round" />

        {/* Lumbar Vertebrae */}
        <path d="M30.5 42.5H33.5M30.5 45.2H33.5" stroke={STROKE_LIGHT} strokeWidth="1.2" strokeLinecap="round" />

        {/* Left & Right Arms (Humerus -> Elbow -> Radius/Ulna -> Hands) */}
        <path d="M20 27.8L17.2 40.5L15 52.5" stroke={STROKE} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M18.6 41.2L16.5 52.5" stroke={STROKE_LIGHT} strokeWidth="1.05" strokeLinecap="round" />
        <circle cx="17.2" cy="40.5" r="1.4" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.2" />
        <path d="M14.2 53L12.5 57.5M15.4 53L15.2 58.2M16.6 53L17.6 57.2" stroke={STROKE} strokeWidth="1.1" strokeLinecap="round" />

        <path d="M44 27.8L46.8 40.5L49 52.5" stroke={STROKE} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M45.4 41.2L47.5 52.5" stroke={STROKE_LIGHT} strokeWidth="1.05" strokeLinecap="round" />
        <circle cx="46.8" cy="40.5" r="1.4" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.2" />
        <path d="M49.8 53L51.5 57.5M48.6 53L48.8 58.2M47.4 53L46.4 57.2" stroke={STROKE} strokeWidth="1.1" strokeLinecap="round" />

        {/* Anatomical Pelvis (Ilium wings + Sacrum + Acetabulum) */}
        <path
          d="M23 48.2C24.5 46.2 28.2 46.5 32 48.5C35.8 46.5 39.5 46.2 41 48.2C41.8 51.2 40 54.4 37.2 55C35.2 55.4 33.4 54 32 52.8C30.6 54 28.8 55.4 26.8 55C24 54.4 22.2 51.2 23 48.2Z"
          fill={FILL_SOFT}
          stroke={STROKE}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />

        {/* Left & Right Legs (Femur -> Knee -> Tibia/Fibula -> Feet) */}
        <circle cx="26.5" cy="54.2" r="1.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.2" />
        <path d="M26.5 55.6L28 71.5L27.5 87.5" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M26.2 72.5L25.8 87.2" stroke={STROKE_LIGHT} strokeWidth="1.05" strokeLinecap="round" />
        <circle cx="27.8" cy="71.5" r="1.6" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.2" />
        <path d="M27.5 87.8L22.5 90.5H28.5" stroke={STROKE} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />

        <circle cx="37.5" cy="54.2" r="1.5" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.2" />
        <path d="M37.5 55.6L36 71.5L36.5 87.5" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M37.8 72.5L38.2 87.2" stroke={STROKE_LIGHT} strokeWidth="1.05" strokeLinecap="round" />
        <circle cx="36.2" cy="71.5" r="1.6" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.2" />
        <path d="M36.5 87.8L41.5 90.5H35.5" stroke={STROKE} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: 'wheelchair',
    label: 'Medical Wheelchair',
    size: 56,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Push handle, backrest, seat & footrest */}
        <path d="M16 14H21L24 35H44L49 49H55" stroke={STROKE} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M23 26H39" stroke={STROKE_LIGHT} strokeWidth="1.6" strokeLinecap="round" />
        {/* Large rear wheel + spokes */}
        <circle cx="26" cy="44" r="12" fill={FILL_SOFT} stroke={STROKE} strokeWidth="2" />
        <circle cx="26" cy="44" r="4" stroke={STROKE_LIGHT} strokeWidth="1.4" />
        <path d="M26 32V56M14 44H38" stroke={STROKE_LIGHT} strokeWidth="1.2" />
        {/* Front caster wheel */}
        <circle cx="48" cy="52" r="4" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" />
      </svg>
    ),
  },
  {
    id: 'crutch',
    label: 'Medical Crutch',
    size: 54,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Axillary top pad */}
        <path d="M36 9L52 21" stroke={STROKE} strokeWidth="3.2" strokeLinecap="round" />
        {/* Twin side shafts converging */}
        <path d="M38 11L23 39L14 55" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        <path d="M50 20L27 42L14 55" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
        {/* Handgrip bar */}
        <path d="M28 28L36 34" stroke={STROKE} strokeWidth="2.4" strokeLinecap="round" />
        {/* Rubber tip */}
        <path d="M12 53L16 57" stroke={STROKE} strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'beaker-test-tubes',
    label: 'Beaker & Test Tubes',
    size: 56,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Graduated Beaker */}
        <path d="M10 18H36L34 52C34 54 32 55 30 55H16C14 55 12 54 12 52L10 18Z" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M12 38H34" stroke={STROKE_LIGHT} strokeWidth="1.5" />
        <path d="M15 26H20M15 32H19M15 44H20" stroke={STROKE} strokeWidth="1.4" strokeLinecap="round" />
        {/* Tilted Test Tube */}
        <path d="M44 12L55 18L44 49C43 52 39 53 37 51C35 49 35 46 36 44L44 12Z" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M43 11L56 18" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
        <circle cx="43" cy="37" r="1.4" fill={STROKE} />
        <circle cx="46" cy="31" r="1.1" fill={STROKE_LIGHT} />
      </svg>
    ),
  },
  {
    id: 'earth',
    label: 'Global Earth',
    size: 54,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        <circle cx="32" cy="32" r="21" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.9" />
        {/* Latitude & longitude lines */}
        <ellipse cx="32" cy="32" rx="10" ry="21" stroke={STROKE} strokeWidth="1.4" />
        <path d="M11 32H53M15 22H49M15 42H49" stroke={STROKE_LIGHT} strokeWidth="1.3" strokeLinecap="round" />
        <path d="M32 11V53" stroke={STROKE_LIGHT} strokeWidth="1.2" />
      </svg>
    ),
  },
  {
    id: 'man-in-lab',
    label: 'Scientist Working in Lab',
    size: 58,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Scientist head & safety goggles */}
        <circle cx="26" cy="14" r="6" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.8" />
        <path d="M22 13.5H30" stroke={STROKE} strokeWidth="1.6" strokeLinecap="round" />
        {/* Lab coat torso & arms */}
        <path d="M14 48V31C14 25 19 22 26 22C31 22 35 24 37 28L43 32" stroke={STROKE} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M26 22V48M20 26L26 32L32 26" stroke={STROKE_LIGHT} strokeWidth="1.4" strokeLinecap="round" />
        {/* Lab bench */}
        <path d="M8 49H56" stroke={STROKE} strokeWidth="2.1" strokeLinecap="round" />
        {/* Conical Erlenmeyer flask on bench */}
        <path d="M46 28V35L53 47H40L47 35V28" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" strokeLinejoin="round" />
        <path d="M44 28H49" stroke={STROKE} strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'human-brain',
    label: 'Human Brain',
    size: 56,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Outer cerebral cortex contour */}
        <path
          d="M19 36C13 35 10 30 11 24C12 18 17 14 23 14C26 10 33 9 38 12C44 11 50 15 52 21C55 25 54 32 49 35C48 40 44 43 39 43C36 45 31 45 28 43C23 44 19 41 19 36Z"
          fill={FILL_SOFT}
          stroke={STROKE}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Gyri & sulci folds */}
        <path d="M22 22C25 20 29 21 30 25C31 29 26 31 23 30" stroke={STROKE} strokeWidth="1.4" strokeLinecap="round" />
        <path d="M35 18C38 17 42 19 42 23C42 27 38 29 35 28" stroke={STROKE} strokeWidth="1.4" strokeLinecap="round" />
        <path d="M29 34C33 33 38 35 42 33" stroke={STROKE_LIGHT} strokeWidth="1.4" strokeLinecap="round" />
        {/* Brainstem */}
        <path d="M33 44C33 49 34 53 37 56M38 43C38 48 39 51 42 54" stroke={STROKE} strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: 'hospital-bed',
    label: 'Hospital Bed',
    size: 58,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Headboard, footboard & bed frame */}
        <path d="M9 22V50M53 30V50M9 42H53" stroke={STROKE} strokeWidth="2.1" strokeLinecap="round" />
        {/* Inclined mattress & pillow */}
        <path d="M11 33L22 37H51V42H11V33Z" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.7" strokeLinejoin="round" />
        <rect x="12" y="28" width="9" height="4.5" rx="2" transform="rotate(14 12 28)" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.5" />
        {/* Side safety rail */}
        <path d="M25 33H45V39H25V33Z" stroke={STROKE_LIGHT} strokeWidth="1.4" />
        {/* Wheels */}
        <circle cx="13" cy="52.5" r="2.5" stroke={STROKE} strokeWidth="1.7" />
        <circle cx="49" cy="52.5" r="2.5" stroke={STROKE} strokeWidth="1.7" />
        {/* IV Drip Stand */}
        <path d="M56 12V50M52 12H59" stroke={STROKE_LIGHT} strokeWidth="1.5" strokeLinecap="round" />
        <rect x="52.5" y="15" width="3.5" height="6" rx="1" fill={FILL_SOFT} stroke={STROKE} strokeWidth="1.2" />
      </svg>
    ),
  },
  {
    id: 'dna-helix',
    label: 'DNA Double Helix',
    size: 54,
    render: () => (
      <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
        {/* Intertwined double helix strands */}
        <path d="M20 8C20 20 44 22 44 32C44 42 20 44 20 56" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
        <path d="M44 8C44 20 20 22 20 32C20 42 44 44 44 56" stroke={STROKE} strokeWidth="2" strokeLinecap="round" />
        {/* Base-pair rungs */}
        <path d="M23 13H41M26 19H38M25 27H39M25 37H39M26 45H38M23 51H41" stroke={STROKE_LIGHT} strokeWidth="1.6" strokeLinecap="round" />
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
      const cols = 8;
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
          className="absolute left-0 top-0 opacity-[0.30] will-change-transform"
        >
          {inst.render()}
        </div>
      ))}
    </div>
  );
};
