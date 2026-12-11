import React from 'react';

/** Original crisp pixel-grid SVG icons (16x16 grid, zero copyrighted game assets). */
export function PixelBlockIcon({
  name,
  className = 'w-8 h-8',
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case 'mosque':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <rect x="7" y="1" width="2" height="2" fill="#facc15" />
          <rect x="5" y="3" width="6" height="2" fill="#16a34a" />
          <rect x="4" y="5" width="8" height="2" fill="#15803d" />
          <rect x="2" y="4" width="2" height="10" fill="#fef3c7" />
          <rect x="12" y="4" width="2" height="10" fill="#fef3c7" />
          <rect x="4" y="7" width="8" height="7" fill="#fef9c3" />
          <rect x="6" y="10" width="4" height="4" fill="#78350f" />
          <rect x="1" y="14" width="14" height="1" fill="#166534" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="2" width="10" height="7" fill="#dc2626" />
          <rect x="4" y="9" width="8" height="3" fill="#ffffff" />
          <rect x="6" y="12" width="4" height="2" fill="#dc2626" />
          <rect x="7" y="14" width="2" height="1" fill="#991b1b" />
          <rect x="7" y="4" width="2" height="4" fill="#facc15" />
          <rect x="6" y="5" width="4" height="2" fill="#facc15" />
        </svg>
      );
    case 'quill':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <rect x="2" y="3" width="10" height="11" fill="#f8fafc" />
          <rect x="2" y="3" width="2" height="11" fill="#0284c7" />
          <rect x="5" y="5" width="5" height="1" fill="#334155" />
          <rect x="5" y="7" width="5" height="1" fill="#334155" />
          <rect x="5" y="9" width="4" height="1" fill="#334155" />
          <rect x="11" y="2" width="3" height="2" fill="#f59e0b" />
          <rect x="10" y="4" width="2" height="4" fill="#fbbf24" />
          <rect x="9" y="8" width="1" height="2" fill="#1e293b" />
        </svg>
      );
    case 'ruler':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <rect x="2" y="2" width="4" height="12" fill="#7c3aed" />
          <rect x="6" y="10" width="8" height="4" fill="#8b5cf6" />
          <rect x="3" y="4" width="2" height="1" fill="#fde047" />
          <rect x="3" y="7" width="2" height="1" fill="#fde047" />
          <rect x="8" y="11" width="1" height="2" fill="#fde047" />
          <rect x="11" y="11" width="1" height="2" fill="#fde047" />
          <rect x="9" y="3" width="4" height="4" fill="#c4b5fd" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <rect x="6" y="2" width="6" height="2" fill="#22c55e" />
          <rect x="4" y="4" width="9" height="4" fill="#16a34a" />
          <rect x="3" y="8" width="8" height="3" fill="#15803d" />
          <rect x="5" y="11" width="4" height="2" fill="#166534" />
          <rect x="2" y="12" width="2" height="2" fill="#78350f" />
          <rect x="6" y="6" width="4" height="1" fill="#bbf7d0" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="3" width="4" height="3" fill="#ef4444" />
          <rect x="9" y="3" width="4" height="3" fill="#ef4444" />
          <rect x="2" y="5" width="12" height="4" fill="#dc2626" />
          <rect x="4" y="9" width="8" height="2" fill="#b91c1c" />
          <rect x="6" y="11" width="4" height="2" fill="#991b1b" />
          <rect x="7" y="13" width="2" height="1" fill="#7f1d1d" />
          <rect x="4" y="4" width="2" height="1" fill="#fecaca" />
        </svg>
      );
    case 'palette':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <rect x="3" y="3" width="10" height="10" fill="#fde68a" />
          <rect x="2" y="5" width="12" height="6" fill="#fcd34d" />
          <rect x="4" y="5" width="2" height="2" fill="#ef4444" />
          <rect x="7" y="4" width="2" height="2" fill="#3b82f6" />
          <rect x="10" y="5" width="2" height="2" fill="#22c55e" />
          <rect x="4" y="9" width="2" height="2" fill="#a855f7" />
          <rect x="9" y="9" width="2" height="2" fill="#ffffff" />
        </svg>
      );
    case 'chat':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <rect x="2" y="3" width="12" height="8" fill="#0d9488" />
          <rect x="4" y="11" width="3" height="2" fill="#0f766e" />
          <rect x="4" y="5" width="8" height="1" fill="#f0fdfa" />
          <rect x="4" y="7" width="6" height="1" fill="#f0fdfa" />
          <rect x="4" y="9" width="4" height="1" fill="#ccfbf1" />
        </svg>
      );
    case 'wayang':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <rect x="6" y="2" width="4" height="2" fill="#f59e0b" />
          <rect x="5" y="4" width="6" height="4" fill="#d97706" />
          <rect x="3" y="8" width="10" height="4" fill="#92400e" />
          <rect x="5" y="12" width="6" height="2" fill="#78350f" />
          <rect x="6" y="5" width="1" height="1" fill="#fef3c7" />
          <rect x="9" y="5" width="1" height="1" fill="#fef3c7" />
          <rect x="6" y="9" width="4" height="2" fill="#fbbf24" />
        </svg>
      );
    case 'chest':
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <rect x="2" y="4" width="12" height="9" fill="#92400e" />
          <rect x="2" y="4" width="12" height="3" fill="#b45309" />
          <rect x="2" y="7" width="12" height="1" fill="#1c1917" />
          <rect x="7" y="6" width="2" height="3" fill="#facc15" />
          <rect x="2" y="4" width="1" height="9" fill="#451a03" />
          <rect x="13" y="4" width="1" height="9" fill="#451a03" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
          <rect x="2" y="2" width="12" height="4" fill="#4ade80" />
          <rect x="2" y="6" width="12" height="8" fill="#854d0e" />
          <rect x="4" y="8" width="2" height="2" fill="#713f12" />
          <rect x="10" y="10" width="2" height="2" fill="#713f12" />
        </svg>
      );
  }
}

export function PixelStar({
  filled,
  className = 'w-5 h-5',
}: {
  filled: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <polygon
        points="8,1 10,6 15,6 11,9 12,14 8,11 4,14 5,9 1,6 6,6"
        fill={filled ? '#facc15' : '#9ca3af'}
        stroke={filled ? '#92400e' : '#4b5563'}
        strokeWidth="1"
      />
    </svg>
  );
}

export function PixelHeart({
  filled,
  className = 'w-5 h-5',
}: {
  filled: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 16 16" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect x="3" y="3" width="4" height="3" fill={filled ? '#ef4444' : '#6b7280'} />
      <rect x="9" y="3" width="4" height="3" fill={filled ? '#ef4444' : '#6b7280'} />
      <rect x="2" y="5" width="12" height="4" fill={filled ? '#dc2626' : '#4b5563'} />
      <rect x="4" y="9" width="8" height="2" fill={filled ? '#b91c1c' : '#4b5563'} />
      <rect x="6" y="11" width="4" height="2" fill={filled ? '#991b1b' : '#374151'} />
      <rect x="7" y="13" width="2" height="1" fill={filled ? '#7f1d1d' : '#374151'} />
    </svg>
  );
}
