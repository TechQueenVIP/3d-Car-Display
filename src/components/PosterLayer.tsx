import { useState } from 'react';
import { cn } from '../lib/cn';
import { useConfigurator } from '../store/useConfigurator';

function PosterFallback({ dark }: { dark: boolean }) {
  const body = dark ? '#111318' : '#1a1c20';
  const glass = dark ? '#1c232c' : '#3d434b';
  const rim = dark ? '#30343c' : '#d9d5cd';
  const line = dark ? '#2a2e36' : '#3a3e45';
  return (
    <svg
      viewBox="0 0 1200 700"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="fallback-glow" cx="56%" cy="52%" r="58%">
          <stop offset="0%" stopColor={dark ? '#232831' : '#ffffff'} stopOpacity={dark ? 0.8 : 0.75} />
          <stop offset="55%" stopColor={dark ? '#0e1014' : '#dedad2'} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="fallback-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={dark ? '#3a3f48' : '#4b5058'} />
          <stop offset="42%" stopColor={body} />
          <stop offset="100%" stopColor="#08090b" />
        </linearGradient>
        <linearGradient id="fallback-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={dark ? '#16181d' : '#c4c0b8'} stopOpacity="0.85" />
          <stop offset="100%" stopColor={dark ? '#07080a' : '#dcd9d2'} stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="1200" height="700" fill="url(#fallback-glow)" />
      <rect y="476" width="1200" height="224" fill="url(#fallback-floor)" />

      <g transform="translate(120 78)">
        <ellipse cx="590" cy="438" rx="380" ry="30" fill="#000" opacity={dark ? 0.62 : 0.28} />

        <path
          d="M312 420 C330 384 408 364 486 350 C548 298 632 268 738 264 C826 260 902 288 958 334 C1024 344 1082 372 1100 410 L1100 436 C1100 448 1090 456 1078 456 L1002 456 C994 404 952 374 908 386 C880 394 858 420 850 456 L612 456 C604 404 562 374 518 386 C490 394 468 420 460 456 L334 456 C320 456 310 444 312 420 Z"
          fill="url(#fallback-body)"
          stroke={line}
          strokeWidth="2"
        />
        <path
          d="M520 344 C572 304 642 280 732 276 C800 273 858 290 904 322 L884 350 L570 354 Z"
          fill={glass}
          opacity="0.92"
        />
        <path d="M726 276 L716 350 L570 354 L600 316 C638 296 684 282 726 276 Z" fill={dark ? '#10151c' : '#2c3239'} opacity="0.85" />
        <path d="M310 412 C390 392 470 378 540 376" stroke={rim} strokeOpacity="0.28" strokeWidth="2" fill="none" />
        <path d="M872 346 C930 362 986 388 1012 408" stroke="#ff5127" strokeOpacity="0.85" strokeWidth="4" strokeLinecap="round" fill="none" />
        <ellipse cx="1008" cy="396" rx="22" ry="8" fill="#ff5127" opacity="0.65" transform="rotate(18 1008 396)" />

        {[490, 950].map((cx) => (
          <g key={cx} transform={`translate(${cx} 430)`}>
            <circle r="68" fill="#07080a" stroke={dark ? '#1c1f24' : '#16181c'} strokeWidth="14" />
            <circle r="47" fill="none" stroke={rim} strokeWidth="4" opacity="0.92" />
            <circle r="42" fill="url(#fallback-body)" />
            {Array.from({ length: 10 }, (_, index) => (
              <line
                key={index}
                x1="0"
                y1="-10"
                x2="0"
                y2="-45"
                stroke={rim}
                strokeWidth="4.5"
                strokeLinecap="round"
                opacity="0.9"
                transform={`rotate(${index * 36})`}
              />
            ))}
            <circle r="10" fill={dark ? '#15171b' : '#24272c'} stroke={rim} strokeWidth="2.5" />
            <circle r="3" fill="#ff5127" />
          </g>
        ))}
      </g>
    </svg>
  );
}

export function PosterLayer() {
  const sceneReady = useConfigurator((state) => state.sceneReady);
  const lighting = useConfigurator((state) => state.lighting);
  const dark = lighting === 'dark-studio';
  const [failedSrc, setFailedSrc] = useState<Record<string, boolean>>({});
  const src = dark ? '/poster.webp' : '/poster-day.webp';
  const showImage = !failedSrc[src];

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 overflow-hidden"
      style={{
        background: dark
          ? 'radial-gradient(120% 90% at 55% 42%, #1b1e23 0%, #0a0b0d 48%, #050607 100%)'
          : 'radial-gradient(120% 90% at 55% 40%, #f4f1ea 0%, #dcd8d0 48%, #c7c3bb 100%)',
      }}
    >
      {showImage ? (
        <img
          key={src}
          src={src}
          alt=""
          draggable={false}
          onError={() => setFailedSrc((previous) => ({ ...previous, [src]: true }))}
          className={cn(
            'h-full w-full select-none object-cover transition-opacity duration-700',
            sceneReady ? 'opacity-0' : 'opacity-100',
          )}
        />
      ) : (
        <PosterFallback dark={dark} />
      )}
    </div>
  );
}
