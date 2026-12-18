import React, { useEffect, useMemo, useRef, useState } from 'react';
import { formatNumber } from '../../lib/formatters';
import { useInViewOnce, usePrefersReducedMotion } from '../../hooks/useMotion';

export const FormattedNumberInput: React.FC<{
  id: string;
  value: number;
  onChange: (val: number) => void;
  placeholder?: string;
  className?: string;
}> = ({ id, value, onChange, placeholder = '0', className = '' }) => (
  <input
    id={id}
    type="text"
    inputMode="numeric"
    placeholder={placeholder}
    value={value > 0 ? formatNumber(value) : ''}
    onChange={(e) => {
      const digits = e.target.value.replace(/\D/g, '');
      onChange(digits ? Number(digits) : 0);
    }}
    className={className}
  />
);

export const SmoothNumber: React.FC<{
  value: number;
  formatter?: (val: number) => string;
  duration?: number;
}> = ({ value, formatter = formatNumber, duration = 420 }) => {
  const reducedMotion = usePrefersReducedMotion();
  const [displayValue, setDisplayValue] = useState(value);
  const previousRef = useRef(value);

  useEffect(() => {
    if (reducedMotion) {
      setDisplayValue(value);
      previousRef.current = value;
      return;
    }

    const startVal = previousRef.current;
    const endVal = value;
    if (startVal === endVal) return;

    let rafId: number | null = null;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(startVal + (endVal - startVal) * eased);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        previousRef.current = endVal;
        setDisplayValue(endVal);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [value, duration, reducedMotion]);

  return <>{formatter(displayValue)}</>;
};

export const LazismuPemalangLogo: React.FC<{ variant?: 'dark' | 'light' }> = ({
  variant = 'dark',
}) => {
  if (variant === 'light') {
    return (
      <div className="inline-flex items-center gap-3 select-none">
        <img
          src="/assets/images/logo-lazismu-pemalang.png"
          alt="Logo Lazismu Kabupaten Pemalang"
          className="h-10 sm:h-11 w-auto object-contain"
        />
      </div>
    );
  }
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 bg-[#EA580C]">
        <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="5.5" fill="#FFFFFF" />
          <path
            d="M16 3.5v4M16 24.5v4M3.5 16h4M24.5 16h4M7.2 7.2l2.8 2.8M22 22l2.8 2.8M24.8 7.2L22 10M10 22l-2.8 2.8"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-bebas text-[21px] text-[#18181B]">SiZakatMu</span>
        <span className="text-[12px] font-semibold text-[#52525B]">Lazismu Pemalang</span>
      </div>
    </div>
  );
};

export const DeterministicQrSvg: React.FC<{ serial: string }> = ({ serial }) => {
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < serial.length; i++) {
      hash ^= serial.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const size = 15;
    const grid: { r: number; c: number }[] = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const topLeft = r < 4 && c < 4;
        const topRight = r < 4 && c >= size - 4;
        const bottomLeft = r >= size - 4 && c < 4;
        if (topLeft || topRight || bottomLeft) {
          const lr = r < 4 ? r : r - (size - 4);
          const lc = c < 4 ? c : c - (size - 4);
          const isBorder = lr === 0 || lr === 3 || lc === 0 || lc === 3;
          const isCenter = lr === 1 || lr === 2 ? lc === 1 || lc === 2 : false;
          if (isBorder || isCenter) grid.push({ r, c });
        } else {
          const seed = Math.abs(Math.imul(hash ^ (r * 31 + c * 17), 2654435761));
          if (seed % 3 !== 0) grid.push({ r, c });
        }
      }
    }
    return grid;
  }, [serial]);

  return (
    <div className="p-3 bg-white rounded-[8px] border border-[#E4E4E7] inline-flex flex-col items-center">
      <svg
        viewBox="0 0 15 15"
        className="w-24 h-24 text-[#18181B]"
        shapeRendering="crispEdges"
        role="img"
        aria-label={`QR Verifikasi ${serial}`}
      >
        <rect width="15" height="15" fill="#FFFFFF" />
        {cells.map((cell, idx) => (
          <rect
            key={idx}
            x={cell.c}
            y={cell.r}
            width="1"
            height="1"
            fill={cell.r === 7 && cell.c === 7 ? '#EA580C' : '#18181B'}
          />
        ))}
      </svg>
      <span className="text-[12px] font-bold tracking-[0.04em] uppercase text-[#52525B] mt-1.5">
        Verifikasi BSZ
      </span>
    </div>
  );
};

export const SectionHeader: React.FC<{
  number: string;
  label: string;
  headline: string;
  summary: string;
  keyPoints: string[];
}> = ({ number, label, headline, summary, keyPoints }) => {
  const [headerRef, isRevealed] = useInViewOnce(0.15, '0px 0px -40px 0px');
  return (
    <div
      ref={headerRef}
      className={`mb-10 pb-8 border-b border-[#E4E4E7] grid grid-cols-1 lg:grid-cols-12 gap-6 items-end curtain-reveal ${
        isRevealed ? 'is-revealed' : ''
      }`}
    >
      <div className="lg:col-span-7 space-y-3">
        <div className="text-[13px] font-bold tracking-[0.08em] uppercase text-[#EA580C]">
          {number} / {label}
        </div>
        <h2 className="font-bebas text-[#18181B] text-[clamp(34px,3.8vw,50px)] leading-[1.02] text-balance">
          <span className="split-mask-line">
            <span className="split-mask-inner">{headline}</span>
          </span>
        </h2>
        <p className="text-[17px] leading-[1.55] text-[#27272A] max-w-[56ch]">{summary}</p>
      </div>

      <div className="lg:col-span-5 lg:text-right">
        <div className="text-[13px] font-medium text-[#52525B] leading-[1.7]">
          {keyPoints.join(' · ')}
        </div>
      </div>
    </div>
  );
};
