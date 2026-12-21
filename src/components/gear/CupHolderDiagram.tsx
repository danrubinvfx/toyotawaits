'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

export type CupHolderDiagramVariant =
  | 'swigzy-offset'
  | 'seven-sparta-handle'
  | 'etsy-petg-custom'
  | 'amazon-basics-centered';

export interface CupHolderDiagramProps {
  variant: CupHolderDiagramVariant;
  imageSrc?: string;
  alt: string;
  compact?: boolean;
  size?: 'sm' | 'default';
  className?: string;
}

function renderVariantSvg(variant: CupHolderDiagramVariant, compact: boolean, alt: string) {
  switch (variant) {
    case 'swigzy-offset':
      return (
        <svg
          viewBox={compact ? '0 0 80 80' : '0 0 320 180'}
          fill="none"
          className="w-full h-full"
          role="img"
          aria-label={alt}
        >
          {compact ? (
            <>
              <rect x="10" y="54" width="60" height="14" rx="3" stroke="#52525b" strokeWidth="2.5" />
              <rect x="26" y="42" width="18" height="22" rx="3" stroke="#f59e0b" strokeWidth="2.5" fill="#f59e0b" fillOpacity="0.14" />
              <path d="M22 14h38l-4 28H26L22 14z" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round" fill="#f59e0b" fillOpacity="0.1" />
              <path d="M18 24h6M58 24h6" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              {/* Console reference grid */}
              <rect x="34" y="130" width="252" height="26" rx="4" stroke="#3f3f46" strokeWidth="1.5" strokeDasharray="4 4" />
              <circle cx="96" cy="143" r="10" stroke="#52525b" strokeWidth="1.5" strokeDasharray="3 3" />
              <text x="96" y="170" textAnchor="middle" fill="#71717a" fontSize="9" fontFamily="ui-monospace, monospace">
                ADJ. SLOT
              </text>

              {/* Off-center twist-lock base in right slot */}
              <rect x="172" y="106" width="38" height="44" rx="4" stroke="#f59e0b" strokeWidth="2" fill="#f59e0b" fillOpacity="0.14" />
              <path d="M178 118h26M178 134h26" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
              <text x="191" y="170" textAnchor="middle" fill="#f59e0b" fontSize="9" fontWeight="700" fontFamily="ui-monospace, monospace">
                OFFSET BASE
              </text>

              {/* Shifted upper cup */}
              <path d="M148 26h96l-10 74h-76L148 26z" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round" fill="#f59e0b" fillOpacity="0.08" />
              {/* Silicone grip tabs */}
              <rect x="143" y="46" width="8" height="18" rx="2" fill="#fbbf24" />
              <rect x="241" y="46" width="8" height="18" rx="2" fill="#fbbf24" />
              <text x="272" y="58" textAnchor="start" fill="#a1a1aa" fontSize="9" fontFamily="ui-monospace, monospace">
                SILICONE TABS
              </text>

              {/* Offset clearance arrow */}
              <path d="M132 70h-22" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" />
              <path d="M115 65l-6 5 6 5" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              <text x="72" y="73" textAnchor="middle" fill="#4ade80" fontSize="9" fontWeight="600" fontFamily="ui-monospace, monospace">
                CLEARS SLOT
              </text>
            </>
          )}
        </svg>
      );

    case 'seven-sparta-handle':
      return (
        <svg
          viewBox={compact ? '0 0 80 80' : '0 0 320 180'}
          fill="none"
          className="w-full h-full"
          role="img"
          aria-label={alt}
        >
          {compact ? (
            <>
              <rect x="10" y="54" width="60" height="14" rx="3" stroke="#52525b" strokeWidth="2.5" />
              <rect x="26" y="42" width="18" height="22" rx="3" stroke="#f59e0b" strokeWidth="2.5" fill="#f59e0b" fillOpacity="0.14" />
              <path d="M22 14h36v28H26L22 14z" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round" fill="#f59e0b" fillOpacity="0.1" />
              <path d="M58 20h10a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4H58" stroke="#38bdf8" strokeWidth="2.5" />
            </>
          ) : (
            <>
              {/* Console reference */}
              <rect x="34" y="130" width="252" height="26" rx="4" stroke="#3f3f46" strokeWidth="1.5" strokeDasharray="4 4" />
              <circle cx="96" cy="143" r="10" stroke="#52525b" strokeWidth="1.5" strokeDasharray="3 3" />

              {/* Two-piece offset base */}
              <rect x="174" y="108" width="36" height="42" rx="4" stroke="#f59e0b" strokeWidth="2" fill="#f59e0b" fillOpacity="0.14" />
              <line x1="174" y1="126" x2="210" y2="126" stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3 2" />
              <text x="192" y="170" textAnchor="middle" fill="#f59e0b" fontSize="9" fontWeight="700" fontFamily="ui-monospace, monospace">
                OFFSET 1&quot;
              </text>

              {/* Upper cup with U-shaped mug handle cutout */}
              <path d="M148 26h92v18h-10v26h10v30h-82L148 26z" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round" fill="#f59e0b" fillOpacity="0.08" />
              {/* Mug handle indicator */}
              <path d="M232 48h16a6 6 0 0 1 6 6v6a6 6 0 0 1-6 6h-16" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
              <text x="262" y="60" textAnchor="start" fill="#38bdf8" fontSize="9" fontWeight="700" fontFamily="ui-monospace, monospace">
                MUG HANDLE
              </text>
              <text x="262" y="72" textAnchor="start" fill="#a1a1aa" fontSize="8.5" fontFamily="ui-monospace, monospace">
                U-CUTOUT
              </text>

              <text x="86" y="73" textAnchor="middle" fill="#a1a1aa" fontSize="9" fontFamily="ui-monospace, monospace">
                SIDEWAYS SHIFT
              </text>
            </>
          )}
        </svg>
      );

    case 'etsy-petg-custom':
      return (
        <svg
          viewBox={compact ? '0 0 80 80' : '0 0 320 180'}
          fill="none"
          className="w-full h-full"
          role="img"
          aria-label={alt}
        >
          {compact ? (
            <>
              <path d="M16 44h48v22H16z" stroke="#52525b" strokeWidth="2.5" />
              <path d="M20 22h40l-6 40H26L20 22z" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round" fill="#f59e0b" fillOpacity="0.16" />
              <line x1="14" y1="44" x2="66" y2="44" stroke="#4ade80" strokeWidth="2" />
            </>
          ) : (
            <>
              {/* Dash overhang clearance line */}
              <path d="M40 24h240" stroke="#52525b" strokeWidth="1.5" strokeDasharray="5 4" />
              <text x="160" y="18" textAnchor="middle" fill="#a1a1aa" fontSize="8.5" fontFamily="ui-monospace, monospace">
                LOWER DASH OVERHANG CLEARANCE
              </text>

              {/* Factory console recess */}
              <path d="M60 94h200v62H60z" stroke="#3f3f46" strokeWidth="1.5" strokeDasharray="4 4" />

              {/* Flush tapered PETG drop-in cylinder */}
              <path d="M108 56h104l-14 92h-76L108 56z" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round" fill="#f59e0b" fillOpacity="0.14" />
              <path d="M114 78h92" stroke="#f59e0b" strokeWidth="1.5" opacity="0.6" />
              <text x="160" y="114" textAnchor="middle" fill="#fde68a" fontSize="10" fontWeight="700" fontFamily="ui-monospace, monospace">
                PETG DROP-IN
              </text>
              <text x="160" y="128" textAnchor="middle" fill="#a1a1aa" fontSize="8.5" fontFamily="ui-monospace, monospace">
                NO TWIST STEM
              </text>

              <text x="160" y="170" textAnchor="middle" fill="#4ade80" fontSize="9" fontWeight="700" fontFamily="ui-monospace, monospace">
                FLUSH CONSOLE FIT
              </text>
            </>
          )}
        </svg>
      );

    case 'amazon-basics-centered':
      return (
        <svg
          viewBox={compact ? '0 0 80 80' : '0 0 320 180'}
          fill="none"
          className="w-full h-full"
          role="img"
          aria-label={alt}
        >
          {compact ? (
            <>
              <rect x="10" y="54" width="60" height="14" rx="3" stroke="#52525b" strokeWidth="2.5" />
              <rect x="31" y="42" width="18" height="22" rx="3" stroke="#f59e0b" strokeWidth="2.5" fill="#f59e0b" fillOpacity="0.14" />
              <path d="M18 14h44l-5 28H23L18 14z" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round" fill="#f59e0b" fillOpacity="0.1" />
            </>
          ) : (
            <>
              {/* Console reference */}
              <rect x="34" y="130" width="252" height="26" rx="4" stroke="#3f3f46" strokeWidth="1.5" strokeDasharray="4 4" />
              <circle cx="96" cy="143" r="10" stroke="#52525b" strokeWidth="1.5" strokeDasharray="3 3" />

              {/* Centered twist-lock base */}
              <rect x="142" y="106" width="36" height="44" rx="4" stroke="#f59e0b" strokeWidth="2" fill="#f59e0b" fillOpacity="0.14" />
              <text x="160" y="170" textAnchor="middle" fill="#f59e0b" fontSize="9" fontWeight="700" fontFamily="ui-monospace, monospace">
                CENTERED BASE
              </text>

              {/* Straight centered upper cup */}
              <path d="M110 26h100l-10 74h-80L110 26z" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round" fill="#f59e0b" fillOpacity="0.08" />

              {/* Tight clearance indicator */}
              <path d="M88 64h20" stroke="#fb7185" strokeWidth="2" strokeLinecap="round" />
              <circle cx="96" cy="64" r="3" fill="#fb7185" />
              <text x="64" y="54" textAnchor="middle" fill="#fda4af" fontSize="8.5" fontWeight="700" fontFamily="ui-monospace, monospace">
                CROWDS
              </text>
              <text x="64" y="65" textAnchor="middle" fill="#fda4af" fontSize="8.5" fontWeight="700" fontFamily="ui-monospace, monospace">
                NEXT SLOT
              </text>
            </>
          )}
        </svg>
      );
  }
}

export function CupHolderDiagram({
  variant,
  imageSrc,
  alt,
  compact = false,
  size = 'default',
  className,
}: CupHolderDiagramProps) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(imageSrc) && !imgError;

  if (compact) {
    return (
      <div
        className={cn(
          'relative w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 shrink-0 flex items-center justify-center overflow-hidden p-1',
          className
        )}
      >
        {showImage ? (
          <Image
            src={imageSrc!}
            alt={alt}
            fill
            sizes="32px"
            className="object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          renderVariantSvg(variant, true, alt)
        )}
      </div>
    );
  }

  if (size === 'sm') {
    return (
      <div
        className={cn(
          'relative w-14 h-14 sm:w-16 sm:h-16 shrink-0 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center overflow-hidden p-1.5',
          className
        )}
      >
        {showImage ? (
          <Image
            src={imageSrc!}
            alt={alt}
            fill
            sizes="64px"
            className="object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          renderVariantSvg(variant, true, alt)
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative w-full aspect-[16/9] bg-zinc-900/95 border-b border-zinc-800 overflow-hidden flex items-center justify-center p-4',
        className
      )}
    >
      {showImage ? (
        <Image
          src={imageSrc!}
          alt={alt}
          fill
          sizes="(max-width: 768px) 100vw, 448px"
          className="object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        renderVariantSvg(variant, false, alt)
      )}
    </div>
  );
}
