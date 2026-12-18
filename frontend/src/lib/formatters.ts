import type React from 'react';

export const formatRupiah = (val: number): string => {
  const num = Math.round(Number(val) || 0);
  return 'Rp ' + num.toLocaleString('id-ID');
};

export const formatNumber = (val: number): string => {
  return (Number(val) || 0).toLocaleString('id-ID');
};

export const handleSpotlightMove = (e: React.PointerEvent<HTMLElement>) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100;
  const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100;
  e.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`);
  e.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`);
};
