"use client";

import type { BotanicalSpecies } from "@/types/meditative";

interface BotanicalArtworkProps {
  species: BotanicalSpecies;
  size?: number;
  className?: string;
}

export const BotanicalArtwork: React.FC<BotanicalArtworkProps> = ({
  species,
  size = 76,
  className = '',
}) => {
  if (species === 'Sakura') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <ellipse cx="40" cy="70" rx="18" ry="4" fill="#5A4B3C" fillOpacity="0.14" />
        <path d="M40 69C40 57 39 48 43 38" stroke="#6E5340" strokeWidth="4" strokeLinecap="round" />
        <path d="M40 50C33 45 28 42 25 36" stroke="#6E5340" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M42 45C49 41 53 38 56 32" stroke="#6E5340" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="27" cy="33" r="12" fill="#F4B8C4" fillOpacity="0.85" />
        <circle cx="43" cy="24" r="15" fill="#F8CCD5" fillOpacity="0.9" />
        <circle cx="55" cy="34" r="11" fill="#F0A8B8" fillOpacity="0.82" />
        <circle cx="38" cy="34" r="10" fill="#FCE0E6" fillOpacity="0.85" />
      </svg>
    );
  }

  if (species === 'Lotus') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <ellipse cx="40" cy="65" rx="24" ry="7" fill="#9BC2C5" fillOpacity="0.45" />
        <ellipse cx="40" cy="63" rx="18" ry="5" fill="#7DA88B" fillOpacity="0.8" />
        <path d="M40 58C31 54 24 44 26 34C34 38 38 47 40 58Z" fill="#F0B1BE" />
        <path d="M40 58C49 54 56 44 54 34C46 38 42 47 40 58Z" fill="#F0B1BE" />
        <path d="M40 58C33 47 34 33 40 22C46 33 47 47 40 58Z" fill="#F8D2DA" />
        <circle cx="40" cy="48" r="3" fill="#E6C273" />
      </svg>
    );
  }

  if (species === 'Cedar') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <ellipse cx="40" cy="70" rx="16" ry="4" fill="#3B493E" fillOpacity="0.14" />
        <rect x="37" y="54" width="6" height="15" rx="2" fill="#6E5340" />
        <polygon points="40,14 22,38 58,38" fill="#46735B" />
        <polygon points="40,26 18,50 62,50" fill="#3B634E" />
        <polygon points="40,37 16,60 64,60" fill="#2F5240" />
      </svg>
    );
  }

  if (species === 'Ginkgo') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <ellipse cx="40" cy="70" rx="17" ry="4" fill="#5A4B3C" fillOpacity="0.14" />
        <path d="M40 69V42" stroke="#6E5340" strokeWidth="4" strokeLinecap="round" />
        <circle cx="29" cy="36" r="11" fill="#E3BD64" fillOpacity="0.88" />
        <circle cx="51" cy="36" r="11" fill="#D9B052" fillOpacity="0.88" />
        <circle cx="40" cy="25" r="13" fill="#ECCB78" fillOpacity="0.92" />
      </svg>
    );
  }

  if (species === 'Bamboo') {
    return (
      <svg width={size} height={size} viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
        <ellipse cx="40" cy="70" rx="18" ry="4" fill="#3B493E" fillOpacity="0.14" />
        <path d="M33 68V22M47 68V28" stroke="#5E8B67" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M30 52H36M30 37H36M44 54H50M44 40H50" stroke="#416849" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M33 27C25 24 21 20 24 17C28 19 31 23 33 27Z" fill="#74A37D" />
        <path d="M47 32C55 29 59 24 56 21C52 23 49 28 47 32Z" fill="#74A37D" />
      </svg>
    );
  }

  // Maple
  return (
    <svg width={size} height={size} viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      <ellipse cx="40" cy="70" rx="18" ry="4" fill="#5A4B3C" fillOpacity="0.14" />
      <path d="M40 69V44" stroke="#6E5340" strokeWidth="4" strokeLinecap="round" />
      <circle cx="29" cy="37" r="11" fill="#D87E5C" fillOpacity="0.88" />
      <circle cx="51" cy="37" r="11" fill="#C96A49" fillOpacity="0.88" />
      <circle cx="40" cy="25" r="13" fill="#E3906F" fillOpacity="0.9" />
    </svg>
  );
};
