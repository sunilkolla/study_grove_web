"use client";

import type { CompanionId } from "@/types/meditative";

interface CompanionArtworkProps {
  companionId: CompanionId;
  mood?: 'calm' | 'happy' | 'resting';
  size?: number;
  className?: string;
}

export function CompanionArtwork({
  companionId,
  mood = 'calm',
  size = 136,
  className = "",
}: CompanionArtworkProps) {
  const isHappy = mood === 'happy';
  const isResting = mood === 'resting';

  if (companionId === 'yuki') {
    // Scholar Cat in warm tea robe and tiny scholar hat
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Yuki the Scholar Cat"
      >
        {/* Soft shadow */}
        <ellipse cx="80" cy="142" rx="34" ry="7" fill="#3D2E20" fillOpacity="0.12" />
        {/* Tail */}
        <path
          d="M107 124C126 123 136 108 131 94C128 86 121 90 123 97C126 106 119 115 106 116"
          stroke="#E48B3B"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M131 94C128 86 121 90 123 97"
          stroke="#FFF3DE"
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Scholar robe */}
        <path
          d="M52 94C45 104 42 124 44 136H116C118 124 115 104 108 94C99 88 61 88 52 94Z"
          fill="#F49D52"
        />
        <path
          d="M66 91L80 128L94 91"
          fill="#FFF7EB"
        />
        <path
          d="M62 91L80 132L98 91"
          stroke="#D76E28"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Waist sash */}
        <rect x="51" y="109" width="58" height="7" rx="3.5" fill="#D76E28" />
        {/* Sleeves */}
        <path d="M52 94C40 100 36 114 42 120C47 123 54 118 56 108" fill="#F9B573" />
        <path d="M108 94C120 100 124 114 118 120C113 123 106 118 104 108" fill="#F9B573" />
        {/* Paws */}
        <circle cx="46" cy="120" r="5" fill="#FFF2DC" />
        <circle cx="114" cy="120" r="5" fill="#FFF2DC" />
        {/* Ears */}
        <path d="M52 60L47 36L70 48Z" fill="#E88D3D" stroke="#C96D24" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M108 60L113 36L90 48Z" fill="#E88D3D" stroke="#C96D24" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M54 56L51 42L65 50Z" fill="#F9C9B6" />
        <path d="M106 56L109 42L95 50Z" fill="#F9C9B6" />
        {/* Head */}
        <ellipse cx="80" cy="69" rx="31" ry="26" fill="#F29E4C" />
        {/* Cream cheeks */}
        <ellipse cx="80" cy="76" rx="23" ry="16" fill="#FFF4E2" />
        {/* Forehead stripes */}
        <path d="M74 47V54M80 45V55M86 47V54" stroke="#C6661D" strokeWidth="2.5" strokeLinecap="round" />
        {/* Scholar hat */}
        <rect x="65" y="34" width="30" height="6" rx="3" fill="#2A2624" />
        <path d="M71 34L73 24H87L89 34H71Z" fill="#2A2624" />
        <circle cx="80" cy="24" r="3" fill="#D99B4E" />
        {/* Eyes */}
        {isResting ? (
          <>
            <path d="M62 67C65 70 70 70 73 67" stroke="#2D231C" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M87 67C90 70 95 70 98 67" stroke="#2D231C" strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : isHappy ? (
          <>
            <path d="M62 68C65 64 70 64 73 68" stroke="#2D231C" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M87 68C90 64 95 64 98 68" stroke="#2D231C" strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="67" cy="67" r="4.5" fill="#2A211B" />
            <circle cx="93" cy="67" r="4.5" fill="#2A211B" />
            <circle cx="65.5" cy="65.5" r="1.6" fill="#FFFFFF" />
            <circle cx="91.5" cy="65.5" r="1.6" fill="#FFFFFF" />
          </>
        )}
        {/* Blush */}
        <ellipse cx="59" cy="74" rx="4.5" ry="2.5" fill="#F29E91" fillOpacity="0.55" />
        <ellipse cx="101" cy="74" rx="4.5" ry="2.5" fill="#F29E91" fillOpacity="0.55" />
        {/* Nose & gentle smile */}
        <polygon points="80,74 77,71 83,71" fill="#D97B6C" />
        <path d="M75 77C77 79.5 79 79.5 80 76.5C81 79.5 83 79.5 85 77" stroke="#4D3A2D" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }

  if (companionId === 'kiri') {
    // Stillwater Pond Crane
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Kiri the Pond Crane"
      >
        <ellipse cx="80" cy="141" rx="34" ry="7" fill="#2C4246" fillOpacity="0.12" />
        {/* Legs */}
        <path d="M73 114V138M87 114V138" stroke="#6E655D" strokeWidth="3" strokeLinecap="round" />
        {/* Body */}
        <ellipse cx="81" cy="100" rx="28" ry="20" fill="#F9F9F7" stroke="#CBD5D6" strokeWidth="1.5" />
        {/* Tail feathers */}
        <path d="M105 97C119 95 126 105 120 113C113 116 104 111 101 105" fill="#324148" />
        {/* Wing */}
        <path d="M62 96C75 88 96 92 103 103C94 111 73 111 62 96Z" fill="#EDF2F2" stroke="#D1DCDC" strokeWidth="1.4" />
        {/* Neck */}
        <path d="M66 96C58 80 58 58 68 48" stroke="#F9F9F7" strokeWidth="13" strokeLinecap="round" />
        <path d="M61 70C61 60 63 53 68 48" stroke="#324148" strokeWidth="5" strokeLinecap="round" />
        {/* Head */}
        <circle cx="71" cy="45" r="12" fill="#F9F9F7" stroke="#CBD5D6" strokeWidth="1.2" />
        {/* Red crown */}
        <ellipse cx="72" cy="36" rx="6" ry="3.2" fill="#D56C63" />
        {/* Beak */}
        <polygon points="59,45 43,48 59,51" fill="#D9A75A" />
        {/* Eye */}
        {isResting ? (
          <path d="M66 44C68 46 71 46 73 44" stroke="#28343A" strokeWidth="2" strokeLinecap="round" />
        ) : (
          <>
            <circle cx="68" cy="44" r="2.6" fill="#28343A" />
            <circle cx="67.2" cy="43.2" r="0.9" fill="#FFFFFF" />
          </>
        )}
        {/* Tiny lotus leaf hat */}
        <path d="M62 34C69 27 81 28 84 35C76 36 69 36 62 34Z" fill="#77A389" />
      </svg>
    );
  }

  if (companionId === 'bramble') {
    // Mossy Grove Owl
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Bramble the Grove Owl"
      >
        <ellipse cx="80" cy="142" rx="34" ry="7" fill="#2E3629" fillOpacity="0.12" />
        {/* Branch */}
        <path d="M40 132C64 128 96 128 122 132" stroke="#7E654E" strokeWidth="6" strokeLinecap="round" />
        {/* Body */}
        <ellipse cx="80" cy="92" rx="34" ry="38" fill="#8B7765" />
        {/* Belly */}
        <ellipse cx="80" cy="102" rx="23" ry="26" fill="#EFE8DA" />
        <path d="M70 96C72 99 75 99 77 96M83 96C85 99 88 99 90 96M76 107C78 110 81 110 83 107" stroke="#B7A895" strokeWidth="2" strokeLinecap="round" />
        {/* Wings */}
        <path d="M46 82C42 98 46 116 56 121C58 106 56 91 46 82Z" fill="#6F5D4D" />
        <path d="M114 82C118 98 114 116 104 121C102 106 104 91 114 82Z" fill="#6F5D4D" />
        {/* Ear tufts */}
        <path d="M52 57L46 41L66 52Z" fill="#6F5D4D" />
        <path d="M108 57L114 41L94 52Z" fill="#6F5D4D" />
        {/* Eye discs */}
        <circle cx="67" cy="69" r="14" fill="#FAF6ED" />
        <circle cx="93" cy="69" r="14" fill="#FAF6ED" />
        {isResting ? (
          <>
            <path d="M60 69C64 73 70 73 74 69" stroke="#2D2620" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M86 69C90 73 96 73 100 69" stroke="#2D2620" strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : isHappy ? (
          <>
            <path d="M60 70C64 65 70 65 74 70" stroke="#2D2620" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M86 70C90 65 96 65 100 70" stroke="#2D2620" strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="67" cy="69" r="5" fill="#2D2620" />
            <circle cx="93" cy="69" r="5" fill="#2D2620" />
            <circle cx="65.5" cy="67.2" r="1.7" fill="#FFFFFF" />
            <circle cx="91.5" cy="67.2" r="1.7" fill="#FFFFFF" />
          </>
        )}
        {/* Beak */}
        <polygon points="80,79 75,72 85,72" fill="#DDA04E" />
        {/* Tiny sprout on head */}
        <path d="M80 51V40" stroke="#628C67" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M80 42C75 37 70 38 71 43C74 45 78 44 80 42Z" fill="#7FB084" />
        <path d="M80 42C85 37 90 38 89 43C86 45 82 44 80 42Z" fill="#689A6E" />
        {/* Feet */}
        <path d="M69 128V134M91 128V134" stroke="#DDA04E" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (companionId === 'sora') {
    // Tea-Leaf Red Panda
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Sora the Red Panda"
      >
        <ellipse cx="80" cy="142" rx="34" ry="7" fill="#3D261C" fillOpacity="0.12" />
        {/* Striped bushy tail */}
        <path
          d="M106 122C127 120 137 104 131 92C125 81 114 86 116 97C118 106 113 114 103 115"
          stroke="#C85D3B"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path d="M126 92C129 97 128 103 124 107" stroke="#6E3022" strokeWidth="14" strokeLinecap="round" strokeDasharray="4 6" />
        {/* Body & sage haori vest */}
        <ellipse cx="80" cy="112" rx="28" ry="25" fill="#C85D3B" />
        <path d="M56 96C66 90 94 90 104 96L108 134H52L56 96Z" fill="#5D876E" />
        <path d="M68 92L80 124L92 92" fill="#FFF4E6" />
        <path d="M66 92L80 127L94 92" stroke="#3F644E" strokeWidth="2.2" strokeLinecap="round" />
        {/* Ears */}
        <circle cx="54" cy="49" r="11" fill="#FFF2E3" />
        <circle cx="106" cy="49" r="11" fill="#FFF2E3" />
        <circle cx="55" cy="50" r="6" fill="#C85D3B" />
        <circle cx="105" cy="50" r="6" fill="#C85D3B" />
        {/* Bamboo leaf on ear */}
        <path d="M107 39C113 33 121 34 120 39C116 42 111 41 107 39Z" fill="#77A882" />
        {/* Head */}
        <ellipse cx="80" cy="70" rx="31" ry="25" fill="#D46642" />
        {/* Cream face markings */}
        <ellipse cx="66" cy="59" rx="6" ry="3.5" fill="#FFF2E3" />
        <ellipse cx="94" cy="59" rx="6" ry="3.5" fill="#FFF2E3" />
        <ellipse cx="80" cy="78" rx="18" ry="12" fill="#FFF2E3" />
        {/* Cheek tear stripes */}
        <path d="M62 72C60 77 61 81 64 83" stroke="#6E3022" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M98 72C100 77 99 81 96 83" stroke="#6E3022" strokeWidth="3.2" strokeLinecap="round" />
        {/* Eyes */}
        {isResting ? (
          <>
            <path d="M62 67C65 70 70 70 73 67" stroke="#2D1D17" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M87 67C90 70 95 70 98 67" stroke="#2D1D17" strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : isHappy ? (
          <>
            <path d="M62 68C65 64 70 64 73 68" stroke="#2D1D17" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M87 68C90 64 95 64 98 68" stroke="#2D1D17" strokeWidth="2.4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="67" cy="67" r="4.2" fill="#2D1D17" />
            <circle cx="93" cy="67" r="4.2" fill="#2D1D17" />
            <circle cx="65.5" cy="65.5" r="1.5" fill="#FFFFFF" />
            <circle cx="91.5" cy="65.5" r="1.5" fill="#FFFFFF" />
          </>
        )}
        {/* Nose & smile */}
        <ellipse cx="80" cy="75" rx="3.6" ry="2.5" fill="#2D1D17" />
        <path d="M75 79C77 81.5 79 81.5 80 78.5C81 81.5 83 81.5 85 79" stroke="#4D3025" strokeWidth="1.8" strokeLinecap="round" />
        {/* Paws holding tiny teacup */}
        <circle cx="67" cy="116" r="6" fill="#6E3022" />
        <circle cx="93" cy="116" r="6" fill="#6E3022" />
        <path d="M72 112H88C88 120 84 124 80 124C76 124 72 120 72 112Z" fill="#ECE4D6" stroke="#C5B9A5" strokeWidth="1.2" />
      </svg>
    );
  }

  if (companionId === 'mochi') {
    // Cloud Moon Rabbit
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Mochi the Moon Rabbit"
      >
        <ellipse cx="80" cy="142" rx="33" ry="7" fill="#463945" fillOpacity="0.11" />
        {/* Fluffy tail */}
        <circle cx="109" cy="126" r="9" fill="#FFFDF9" stroke="#E2D8D5" strokeWidth="1.2" />
        {/* Long rabbit ears */}
        <ellipse cx="64" cy="40" rx="8.5" ry="24" transform="rotate(-8 64 40)" fill="#FFFDF9" stroke="#DFD4D1" strokeWidth="1.4" />
        <ellipse cx="96" cy="40" rx="8.5" ry="24" transform="rotate(8 96 40)" fill="#FFFDF9" stroke="#DFD4D1" strokeWidth="1.4" />
        <ellipse cx="64" cy="41" rx="4.2" ry="15" transform="rotate(-8 64 41)" fill="#F7CCD6" />
        <ellipse cx="96" cy="41" rx="4.2" ry="15" transform="rotate(8 96 41)" fill="#F7CCD6" />
        {/* Body */}
        <ellipse cx="80" cy="112" rx="28" ry="25" fill="#FFFDF9" stroke="#DFD4D1" strokeWidth="1.4" />
        {/* Soft lavender-rose shawl */}
        <path d="M55 96C66 105 94 105 105 96C106 106 96 114 80 114C64 114 54 106 55 96Z" fill="#D9B8C4" />
        {/* Head */}
        <ellipse cx="80" cy="74" rx="29" ry="24" fill="#FFFDF9" stroke="#DFD4D1" strokeWidth="1.4" />
        {/* Crescent moon mark on forehead */}
        <path d="M82 54C78 54 76 58 78 61C75 60 74 56 76 53C78 51 81 52 82 54Z" fill="#DFB86B" />
        {/* Eyes */}
        {isResting ? (
          <>
            <path d="M62 73C65 76 70 76 73 73" stroke="#3B3135" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M87 73C90 76 95 76 98 73" stroke="#3B3135" strokeWidth="2.3" strokeLinecap="round" />
          </>
        ) : isHappy ? (
          <>
            <path d="M62 74C65 70 70 70 73 74" stroke="#3B3135" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M87 74C90 70 95 70 98 74" stroke="#3B3135" strokeWidth="2.3" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="67" cy="73" r="4" fill="#3B3135" />
            <circle cx="93" cy="73" r="4" fill="#3B3135" />
            <circle cx="65.7" cy="71.6" r="1.4" fill="#FFFFFF" />
            <circle cx="91.7" cy="71.6" r="1.4" fill="#FFFFFF" />
          </>
        )}
        {/* Blush */}
        <ellipse cx="59" cy="79" rx="4.5" ry="2.6" fill="#F4B2C0" fillOpacity="0.65" />
        <ellipse cx="101" cy="79" rx="4.5" ry="2.6" fill="#F4B2C0" fillOpacity="0.65" />
        {/* Tiny pink nose */}
        <polygon points="80,79 77.5,76.5 82.5,76.5" fill="#E397A8" />
        <path d="M76 81.5C78 83.5 79.5 83.5 80 81C80.5 83.5 82 83.5 84 81.5" stroke="#5A484E" strokeWidth="1.6" strokeLinecap="round" />
        {/* Paws holding warm glowing lantern */}
        <ellipse cx="67" cy="116" rx="5.5" ry="4.5" fill="#FFFDF9" stroke="#DFD4D1" strokeWidth="1.2" />
        <ellipse cx="93" cy="116" rx="5.5" ry="4.5" fill="#FFFDF9" stroke="#DFD4D1" strokeWidth="1.2" />
        <rect x="74" y="109" width="12" height="15" rx="5" fill="#F5CA7B" stroke="#C99642" strokeWidth="1.2" />
        <line x1="74" y1="114" x2="86" y2="114" stroke="#C99642" strokeWidth="1" />
        <line x1="74" y1="119" x2="86" y2="119" stroke="#C99642" strokeWidth="1" />
      </svg>
    );
  }

  if (companionId === 'pip') {
    // Stillwater River Otter
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Pip the River Otter"
      >
        <ellipse cx="80" cy="142" rx="35" ry="7" fill="#32413C" fillOpacity="0.12" />
        {/* Otter tail */}
        <path d="M104 126C124 126 135 119 134 111C132 104 120 107 104 116" fill="#8C6D59" />
        {/* Body */}
        <ellipse cx="80" cy="112" rx="29" ry="25" fill="#9A7A64" />
        <ellipse cx="80" cy="115" rx="19" ry="19" fill="#E8DCCB" />
        {/* Round ears */}
        <circle cx="53" cy="54" r="7.5" fill="#846652" />
        <circle cx="107" cy="54" r="7.5" fill="#846652" />
        <circle cx="53" cy="54" r="3.8" fill="#D5B8A3" />
        <circle cx="107" cy="54" r="3.8" fill="#D5B8A3" />
        {/* Head */}
        <ellipse cx="80" cy="70" rx="30" ry="24" fill="#9A7A64" />
        {/* Pale snout & cheeks */}
        <ellipse cx="80" cy="76" rx="21" ry="14" fill="#EFE4D6" />
        {/* Tiny water lily leaf on head */}
        <path d="M70 47C76 41 87 41 91 47C84 49 76 49 70 47Z" fill="#74A582" />
        {/* Eyes */}
        {isResting ? (
          <>
            <path d="M62 66C65 69 69 69 72 66" stroke="#2C221C" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M88 66C91 69 95 69 98 66" stroke="#2C221C" strokeWidth="2.3" strokeLinecap="round" />
          </>
        ) : isHappy ? (
          <>
            <path d="M62 67C65 63 69 63 72 67" stroke="#2C221C" strokeWidth="2.3" strokeLinecap="round" />
            <path d="M88 67C91 63 95 63 98 67" stroke="#2C221C" strokeWidth="2.3" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="67" cy="66" r="4" fill="#2C221C" />
            <circle cx="93" cy="66" r="4" fill="#2C221C" />
            <circle cx="65.7" cy="64.6" r="1.4" fill="#FFFFFF" />
            <circle cx="91.7" cy="64.6" r="1.4" fill="#FFFFFF" />
          </>
        )}
        {/* Nose & whiskers */}
        <ellipse cx="80" cy="73" rx="4.2" ry="3" fill="#46342A" />
        <path d="M75 78C77 80.5 79 80.5 80 77.5C81 80.5 83 80.5 85 78" stroke="#46342A" strokeWidth="1.7" strokeLinecap="round" />
        <path d="M55 74L64 75M55 79L64 78M105 74L96 75M105 79L96 78" stroke="#A68F7C" strokeWidth="1.3" strokeLinecap="round" />
        {/* Paws holding smooth river pebble */}
        <ellipse cx="80" cy="118" rx="9" ry="6.5" fill="#7D8C8D" />
        <ellipse cx="78" cy="116" rx="3" ry="1.5" fill="#A6B4B5" fillOpacity="0.6" />
        <ellipse cx="68" cy="118" rx="5.5" ry="4.5" fill="#846652" />
        <ellipse cx="92" cy="118" rx="5.5" ry="4.5" fill="#846652" />
      </svg>
    );
  }

  // Taro the Garden Shiba
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Taro the Garden Shiba"
    >
      <ellipse cx="80" cy="142" rx="34" ry="7" fill="#3D2E20" fillOpacity="0.12" />
      {/* Curled tail */}
      <path d="M108 118C124 114 128 98 116 94C108 92 105 100 110 105" stroke="#DF8E49" strokeWidth="9" strokeLinecap="round" />
      {/* Body */}
      <ellipse cx="80" cy="112" rx="28" ry="24" fill="#E3934E" />
      <ellipse cx="80" cy="116" rx="18" ry="18" fill="#FFF4E4" />
      {/* Scarf */}
      <path d="M56 92C68 98 92 98 104 92L101 101C89 106 71 106 59 101Z" fill="#5D876E" />
      {/* Ears */}
      <path d="M53 60L47 36L69 48Z" fill="#E3934E" />
      <path d="M107 60L113 36L91 48Z" fill="#E3934E" />
      <path d="M55 56L52 43L64 50Z" fill="#F9D5BD" />
      <path d="M105 56L108 43L96 50Z" fill="#F9D5BD" />
      {/* Head */}
      <ellipse cx="80" cy="69" rx="30" ry="26" fill="#E3934E" />
      <path d="M52 72C56 85 68 94 80 94C92 94 104 85 108 72C98 68 90 72 80 72C70 72 62 68 52 72Z" fill="#FFF4E4" />
      {/* Eyebrow dots */}
      <ellipse cx="67" cy="57" rx="4" ry="2.2" fill="#FFF4E4" />
      <ellipse cx="93" cy="57" rx="4" ry="2.2" fill="#FFF4E4" />
      {/* Eyes */}
      {isResting ? (
        <>
          <path d="M62 66C65 69 69 69 72 66" stroke="#2B211A" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M88 66C91 69 95 69 98 66" stroke="#2B211A" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : isHappy ? (
        <>
          <path d="M62 67C65 63 69 63 72 67" stroke="#2B211A" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M88 67C91 63 95 63 98 67" stroke="#2B211A" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="67" cy="66" r="4.2" fill="#2B211A" />
          <circle cx="93" cy="66" r="4.2" fill="#2B211A" />
          <circle cx="65.6" cy="64.5" r="1.4" fill="#FFFFFF" />
          <circle cx="91.6" cy="64.5" r="1.4" fill="#FFFFFF" />
        </>
      )}
      {/* Nose & smile */}
      <ellipse cx="80" cy="74" rx="3.8" ry="2.6" fill="#2B211A" />
      <path d="M75 78C77 81 79 81 80 78C81 81 83 81 85 78" stroke="#4D3A2D" strokeWidth="1.8" strokeLinecap="round" />
      {/* Paws */}
      <ellipse cx="67" cy="133" rx="6" ry="4" fill="#FFF4E4" />
      <ellipse cx="93" cy="133" rx="6" ry="4" fill="#FFF4E4" />
    </svg>
  );
}
