/**
 * Cyber Hummingbird Canvas - Procedural 38-Facet Low-Poly Bird & Branch Animation
 * Original Design & Code by C4U TECH (Saifuz Zaman) - https://c4utech.com
 * Live Production Demo: https://vulndrift.com
 * License: MIT (Please keep attribution to C4U TECH / Saifuz Zaman in copies)
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';

export type CyberBirdTheme = 'light' | 'dark';
export type CyberBirdStatus = 'PATROLLING' | 'PERCHED';

export interface CyberBirdPalette {
  wirePrimary: string;
  wireSecondary: string;
  wireSoft: string;
  facetHighlight: string;
  facetLight: string;
  facetMid: string;
  facetDeep: string;
  gorgetFill: string;
  wingFillNear: string;
  wingFillFar: string;
  wingWire: string;
  nodeCore: string;
  eyeFill: string;
  eyeGlint: string;
  trailColor: string;
  branchMain: string;
  branchSub: string;
  branchNode: string;
  leafFill: string;
  leafStroke: string;
  waveGlow: string;
  moteColor: string;
}

export interface CyberHummingbirdProps {
  /** Active color theme. Defaults to 'light' (Day Mode). */
  theme?: CyberBirdTheme;
  /** Optional bounding element for the right-hand / bottom branch stage. */
  stageRef?: React.RefObject<HTMLElement | null>;
  /** Optional DOM element (such as a headline word) for the bird to hover beside and beak-tap. */
  targetRef?: React.RefObject<HTMLElement | null>;
  /** Fired when the beak touches/leaves the target element during hover. */
  onTargetTouchChange?: (touched: boolean) => void;
  /** Fired whenever bird state switches between PATROLLING and PERCHED. */
  onStatusChange?: (status: CyberBirdStatus) => void;
  /** Increment to trigger a new flight sequence declaratively from parent controls. */
  replayKey?: number;
  /** Override individual palette tokens for custom brand colors. */
  palette?: Partial<CyberBirdPalette>;
  /** Toggle bottom-right interactive status HUD & Replay button. Defaults to true. */
  showHud?: boolean;
  /** Optional label prefix shown in the HUD strip. Defaults to 'SENTINEL'. */
  hudPrefix?: string;
  /** Optional wrapper CSS class. */
  className?: string;
}

interface Vec2 {
  x: number;
  y: number;
}

export const LIGHT_PALETTE: CyberBirdPalette = {
  wirePrimary: 'rgba(15, 23, 42, 0.82)',
  wireSecondary: 'rgba(8, 145, 178, 0.94)',
  wireSoft: 'rgba(15, 23, 42, 0.36)',
  facetHighlight: 'rgba(6, 182, 212, 0.36)',
  facetLight: 'rgba(8, 145, 178, 0.22)',
  facetMid: 'rgba(14, 116, 144, 0.14)',
  facetDeep: 'rgba(15, 23, 42, 0.15)',
  gorgetFill: 'rgba(8, 145, 178, 0.45)',
  wingFillNear: 'rgba(8, 145, 178, 0.26)',
  wingFillFar: 'rgba(14, 116, 144, 0.13)',
  wingWire: 'rgba(8, 145, 178, 0.9)',
  nodeCore: '#0891b2',
  eyeFill: '#0b0f17',
  eyeGlint: '#f8fafc',
  trailColor: 'rgba(8, 145, 178, 0.38)',
  branchMain: '#1e293b',
  branchSub: '#475569',
  branchNode: '#0891b2',
  leafFill: 'rgba(8, 145, 178, 0.16)',
  leafStroke: 'rgba(8, 145, 178, 0.68)',
  waveGlow: 'rgba(8, 145, 178, 0.48)',
  moteColor: '#0891b2',
};

export const DARK_PALETTE: CyberBirdPalette = {
  wirePrimary: 'rgba(125, 211, 252, 0.88)',
  wireSecondary: 'rgba(34, 211, 238, 0.98)',
  wireSoft: 'rgba(148, 163, 184, 0.42)',
  facetHighlight: 'rgba(103, 232, 249, 0.38)',
  facetLight: 'rgba(34, 211, 238, 0.24)',
  facetMid: 'rgba(14, 165, 233, 0.16)',
  facetDeep: 'rgba(12, 74, 110, 0.28)',
  gorgetFill: 'rgba(34, 211, 238, 0.46)',
  wingFillNear: 'rgba(34, 211, 238, 0.26)',
  wingFillFar: 'rgba(56, 189, 248, 0.14)',
  wingWire: 'rgba(103, 232, 249, 0.94)',
  nodeCore: '#e0f2fe',
  eyeFill: '#f8fafc',
  eyeGlint: '#06080d',
  trailColor: 'rgba(34, 211, 238, 0.42)',
  branchMain: '#475569',
  branchSub: '#334155',
  branchNode: '#22d3ee',
  leafFill: 'rgba(34, 211, 238, 0.14)',
  leafStroke: 'rgba(34, 211, 238, 0.6)',
  waveGlow: 'rgba(34, 211, 238, 0.55)',
  moteColor: '#22d3ee',
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec(a: Vec2, b: Vec2, t: number): Vec2 {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

function easeOutCubic(t: number): number {
  const k = clamp(t, 0, 1);
  return 1 - Math.pow(1 - k, 3);
}

function easeInOutCubic(t: number): number {
  const k = clamp(t, 0, 1);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
}

function cubicBezier(p0: Vec2, p1: Vec2, p2: Vec2, p3: Vec2, t: number): Vec2 {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
}

export const CyberHummingbird: React.FC<CyberHummingbirdProps> = ({
  theme = 'light',
  stageRef,
  targetRef,
  onTargetTouchChange,
  onStatusChange,
  replayKey = 0,
  palette,
  showHud = true,
  hudPrefix = 'BIRD',
  className,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitboxRef = useRef<HTMLButtonElement>(null);

  const themeRef = useRef<CyberBirdTheme>(theme);
  const paletteRef = useRef<Partial<CyberBirdPalette> | undefined>(palette);
  const onTargetTouchRef = useRef(onTargetTouchChange);
  const onStatusChangeRef = useRef(onStatusChange);

  const flightStartRef = useRef<number>(0);
  const mountTimeRef = useRef<number>(0);
  const waveStartRef = useRef<number>(-99999);
  const branchExpandTargetRef = useRef<number>(1);
  const branchExpandLevelRef = useRef<number>(0);
  const hoverBirdRef = useRef<boolean>(false);
  const [statusLabel, setStatusLabel] = useState<CyberBirdStatus>('PATROLLING');

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  useEffect(() => {
    onTargetTouchRef.current = onTargetTouchChange;
  }, [onTargetTouchChange]);

  useEffect(() => {
    onStatusChangeRef.current = onStatusChange;
  }, [onStatusChange]);

  const triggerReplay = () => {
    flightStartRef.current = performance.now();
    setStatusLabel('PATROLLING');
    onStatusChangeRef.current?.('PATROLLING');
  };

  useEffect(() => {
    if (replayKey > 0) {
      triggerReplay();
    }
  }, [replayKey]);

  const triggerBirdWave = () => {
    waveStartRef.current = performance.now();
    branchExpandTargetRef.current = branchExpandTargetRef.current >= 1.22 ? 1.0 : 1.24;
  };

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const nowInit = performance.now();
    mountTimeRef.current = nowInit;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    flightStartRef.current = prefersReducedMotion ? nowInit - 10000 : nowInit;
    if (prefersReducedMotion) {
      branchExpandLevelRef.current = 1;
      setStatusLabel('PERCHED');
      onStatusChangeRef.current?.('PERCHED');
    }

    let width = container.clientWidth || 1200;
    let height = container.clientHeight || 560;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let stageBox = { left: width * 0.54, top: height * 0.08, width: width * 0.44, height: height * 0.82 };
    let hoverTarget: Vec2 = { x: width * 0.42, y: height * 0.24 };

    const measure = () => {
      width = container.clientWidth || 1200;
      height = container.clientHeight || 560;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const cRect = container.getBoundingClientRect();
      const stageEl = stageRef?.current;
      if (stageEl) {
        const sRect = stageEl.getBoundingClientRect();
        if (sRect.width > 40 && sRect.height > 40) {
          stageBox = {
            left: sRect.left - cRect.left,
            top: sRect.top - cRect.top,
            width: sRect.width,
            height: sRect.height,
          };
        }
      } else {
        stageBox = {
          left: width >= 1024 ? width * 0.54 : 16,
          top: width >= 1024 ? height * 0.08 : height * 0.56,
          width: width >= 1024 ? width * 0.44 : width - 32,
          height: width >= 1024 ? height * 0.82 : height * 0.38,
        };
      }

      const targetEl = targetRef?.current;
      if (targetEl) {
        const tRect = targetEl.getBoundingClientRect();
        if (tRect.width > 10) {
          hoverTarget = {
            x: tRect.right - cRect.left,
            y: tRect.top - cRect.top + tRect.height * 0.52,
          };
        }
      } else {
        hoverTarget = { x: width * 0.42, y: Math.max(96, height * 0.28) };
      }
    };
    measure();

    const resizeObserver = new ResizeObserver(() => measure());
    resizeObserver.observe(container);
    if (stageRef?.current) resizeObserver.observe(stageRef.current);
    if (targetRef?.current) resizeObserver.observe(targetRef.current);

    const pointer = { x: width * 0.65, y: height * 0.4, active: false };
    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const trail: Array<{ x: number; y: number; life: number; size: number }> = [];
    let lastTrailTime = 0;
    let announcedPerched = prefersReducedMotion;
    let targetTouched = false;
    const setTargetTouch = (next: boolean) => {
      if (targetTouched !== next) {
        targetTouched = next;
        onTargetTouchRef.current?.(next);
      }
    };

    // Ambient floating square motes with pointer parallax depth
    const moteCount = 54;
    const motes = Array.from({ length: moteCount }, (_, i) => {
      const depth = 0.35 + ((i * 37) % 100) / 140;
      return {
        nx: ((i * 73 + 19) % 1000) / 1000,
        ny: ((i * 197 + 41) % 1000) / 1000,
        vx: (((i * 29) % 11) - 5) * 0.0022 * depth,
        vy: (-0.004 - ((i * 17) % 9) * 0.0014) * depth,
        size: 1.8 + depth * 3.4,
        phase: i * 1.13,
        depth,
        alpha: 0.16 + depth * 0.36,
      };
    });
    let lastFrameNow = performance.now();

    const getBranchGeometry = (expandFactor: number) => {
      const isDesktop = width >= 1024;
      const sx = stageBox.left;
      const sy = stageBox.top;
      const sw = stageBox.width;
      const sh = stageBox.height;

      const scale = isDesktop
        ? clamp(Math.min(sw / 365, sh / 320), 1.04, 1.32)
        : clamp(Math.min(sw / 325, sh / 215), 0.82, 1.02);

      const topSafe = sy + (isDesktop ? 22 : 16);
      const botSafe = sy + sh - (isDesktop ? 24 : 18);

      const anchorY = sy + sh * 0.64;
      const perchX = sx + sw * 0.48;
      const perchY = anchorY - 14 * scale;

      const root: Vec2 = { x: width + 12, y: clamp(anchorY + 26 * scale, topSafe, botSafe) };
      const elbow1: Vec2 = {
        x: Math.min(width - 18, sx + sw * 0.86),
        y: clamp(anchorY + 10 * scale, topSafe, botSafe),
      };
      const elbow2: Vec2 = {
        x: lerp(elbow1.x, perchX, 0.48),
        y: clamp(anchorY - 2 * scale, topSafe, botSafe),
      };
      const perch: Vec2 = { x: perchX, y: perchY };
      const tip: Vec2 = {
        x: Math.max(sx + 10, perchX - 96 * scale * Math.min(expandFactor, 1.15)),
        y: clamp(perchY - 22 * scale, topSafe, botSafe),
      };

      const upBase = elbow1;
      const upMid: Vec2 = {
        x: elbow1.x - 42 * scale * expandFactor,
        y: clamp(elbow1.y - 54 * scale * expandFactor, topSafe + 18, botSafe),
      };
      const upTipA: Vec2 = {
        x: upMid.x - 36 * scale * expandFactor,
        y: clamp(upMid.y - 34 * scale * expandFactor, topSafe, botSafe),
      };
      const upTipB: Vec2 = {
        x: Math.min(width - 14, upMid.x + 28 * scale * expandFactor),
        y: clamp(upMid.y - 40 * scale * expandFactor, topSafe, botSafe),
      };

      const midSpurBase = elbow2;
      const midSpurTip: Vec2 = {
        x: elbow2.x - 28 * scale * expandFactor,
        y: clamp(elbow2.y - 44 * scale * expandFactor, topSafe + 10, botSafe),
      };

      const lowBase = lerpVec(elbow1, elbow2, 0.55);
      const lowMid: Vec2 = {
        x: lowBase.x - 24 * scale * expandFactor,
        y: clamp(lowBase.y + 34 * scale * expandFactor, topSafe, botSafe - 10),
      };
      const lowTipA: Vec2 = {
        x: lowMid.x - 28 * scale * expandFactor,
        y: clamp(lowMid.y + 18 * scale * expandFactor, topSafe, botSafe),
      };
      const lowTipB: Vec2 = {
        x: Math.min(width - 16, lowMid.x + 22 * scale * expandFactor),
        y: clamp(lowMid.y + 24 * scale * expandFactor, topSafe, botSafe),
      };

      const tipForkBase = lerpVec(perch, tip, 0.56);
      const tipForkEnd: Vec2 = {
        x: Math.max(sx + 8, tipForkBase.x - 32 * scale * expandFactor),
        y: clamp(tipForkBase.y + 24 * scale * expandFactor, topSafe, botSafe),
      };

      return {
        scale,
        root,
        elbow1,
        elbow2,
        perch,
        tip,
        upBase,
        upMid,
        upTipA,
        upTipB,
        midSpurBase,
        midSpurTip,
        lowBase,
        lowMid,
        lowTipA,
        lowTipB,
        tipForkBase,
        tipForkEnd,
      };
    };

    const drawFacetedLeaf = (
      x: number,
      y: number,
      angle: number,
      len: number,
      pal: CyberBirdPalette,
      energy = 0
    ) => {
      if (len < 2) return;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len * 0.42, -len * 0.24);
      ctx.lineTo(len, 0);
      ctx.lineTo(len * 0.42, len * 0.24);
      ctx.closePath();
      ctx.fillStyle = energy > 0.25 ? pal.facetHighlight : pal.leafFill;
      ctx.fill();
      ctx.strokeStyle = energy > 0.25 ? pal.wireSecondary : pal.leafStroke;
      ctx.lineWidth = 0.9 + energy * 0.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len * 0.9, 0);
      ctx.strokeStyle = pal.leafStroke;
      ctx.lineWidth = 0.55;
      ctx.stroke();
      ctx.restore();
    };

    const drawBranch = (
      geo: ReturnType<typeof getBranchGeometry>,
      bounceY: number,
      pal: CyberBirdPalette,
      elapsedSec: number,
      growT: number,
      waveEnergy: number
    ) => {
      const b = (pt: Vec2, weight: number): Vec2 => ({
        x: pt.x,
        y: pt.y + bounceY * weight,
      });

      const root = b(geo.root, 0);
      const e1 = b(geo.elbow1, 0.25);
      const e2 = b(geo.elbow2, 0.55);
      const perch = b(geo.perch, 0.85);
      const tip = b(geo.tip, 1.0);

      const uMid = lerpVec(e1, b(geo.upMid, 0.4), growT);
      const uTipA = lerpVec(uMid, b(geo.upTipA, 0.55), growT);
      const uTipB = lerpVec(uMid, b(geo.upTipB, 0.5), growT);
      const mSpur = lerpVec(e2, b(geo.midSpurTip, 0.7), growT);

      const lBase = b(geo.lowBase, 0.42);
      const lMid = lerpVec(lBase, b(geo.lowMid, 0.65), growT);
      const lTipA = lerpVec(lMid, b(geo.lowTipA, 0.8), growT);
      const lTipB = lerpVec(lMid, b(geo.lowTipB, 0.75), growT);

      const tForkBase = b(geo.tipForkBase, 0.92);
      const tForkEnd = lerpVec(tForkBase, b(geo.tipForkEnd, 1.0), growT);

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.strokeStyle = pal.branchMain;
      ctx.lineWidth = 2.6 * geo.scale;
      ctx.beginPath();
      ctx.moveTo(root.x, root.y);
      ctx.lineTo(e1.x, e1.y);
      ctx.lineTo(e2.x, e2.y);
      ctx.lineTo(perch.x, perch.y);
      ctx.stroke();

      ctx.lineWidth = 1.65 * geo.scale;
      ctx.beginPath();
      ctx.moveTo(perch.x, perch.y);
      ctx.lineTo(tip.x, tip.y);
      ctx.stroke();

      ctx.strokeStyle = pal.branchSub;
      ctx.lineWidth = 1.35 * geo.scale;
      ctx.beginPath();
      ctx.moveTo(e1.x, e1.y);
      ctx.lineTo(uMid.x, uMid.y);
      ctx.lineTo(uTipA.x, uTipA.y);
      ctx.moveTo(uMid.x, uMid.y);
      ctx.lineTo(uTipB.x, uTipB.y);
      ctx.moveTo(e2.x, e2.y);
      ctx.lineTo(mSpur.x, mSpur.y);
      ctx.moveTo(lBase.x, lBase.y);
      ctx.lineTo(lMid.x, lMid.y);
      ctx.lineTo(lTipA.x, lTipA.y);
      ctx.moveTo(lMid.x, lMid.y);
      ctx.lineTo(lTipB.x, lTipB.y);
      ctx.moveTo(tForkBase.x, tForkBase.y);
      ctx.lineTo(tForkEnd.x, tForkEnd.y);
      ctx.stroke();

      const sway = Math.sin(elapsedSec * 1.6) * 0.045 + waveEnergy * Math.sin(elapsedSec * 16) * 0.12;
      const leafGrow = easeOutCubic(clamp((growT - 0.15) / 0.85, 0, 1));
      drawFacetedLeaf(tip.x, tip.y, Math.PI + 0.25 + sway, 19 * geo.scale * leafGrow, pal, waveEnergy);
      drawFacetedLeaf(tip.x + 15 * geo.scale, tip.y + 4 * geo.scale, Math.PI - 0.52 + sway, 14 * geo.scale * leafGrow, pal, waveEnergy);
      drawFacetedLeaf(tForkEnd.x, tForkEnd.y, 2.55 - sway, 15 * geo.scale * leafGrow, pal, waveEnergy);
      drawFacetedLeaf(uTipA.x, uTipA.y, -2.35 - sway, 18 * geo.scale * leafGrow, pal, waveEnergy);
      drawFacetedLeaf(uTipB.x, uTipB.y, -0.95 + sway, 16 * geo.scale * leafGrow, pal, waveEnergy);
      drawFacetedLeaf(uMid.x, uMid.y, -1.6 + sway, 13 * geo.scale * leafGrow, pal, waveEnergy);
      drawFacetedLeaf(mSpur.x, mSpur.y, -2.15 + sway, 15 * geo.scale * leafGrow, pal, waveEnergy);
      drawFacetedLeaf(lTipA.x, lTipA.y, 2.55 + sway, 16 * geo.scale * leafGrow, pal, waveEnergy);
      drawFacetedLeaf(lTipB.x, lTipB.y, 0.85 - sway, 14 * geo.scale * leafGrow, pal, waveEnergy);

      const joints = [e1, e2, perch, tip, uMid, uTipA, uTipB, mSpur, lMid, lTipA, tForkEnd];
      for (let i = 0; i < joints.length; i++) {
        const j = joints[i];
        const isPerch = i === 2;
        ctx.beginPath();
        ctx.arc(j.x, j.y, isPerch ? 2.8 : 1.7 + waveEnergy * 0.9, 0, Math.PI * 2);
        ctx.fillStyle = pal.branchNode;
        ctx.fill();
        if (isPerch) {
          ctx.beginPath();
          ctx.arc(j.x, j.y, 6 + Math.sin(elapsedSec * 2.2) * 1.1 + waveEnergy * 4, 0, Math.PI * 2);
          ctx.strokeStyle = waveEnergy > 0.1 ? pal.wireSecondary : pal.leafStroke;
          ctx.lineWidth = 0.85 + waveEnergy * 0.6;
          ctx.stroke();
        }
      }

      if (waveEnergy > 0.02) {
        const progress = 1 - waveEnergy;
        for (let r = 0; r < 2; r++) {
          const rp = clamp(progress * 1.4 - r * 0.25, 0, 1);
          if (rp > 0 && rp < 1) {
            ctx.beginPath();
            ctx.arc(perch.x, perch.y - 20 * geo.scale, (18 + rp * 74) * geo.scale, 0, Math.PI * 2);
            ctx.strokeStyle = pal.waveGlow;
            ctx.globalAlpha = (1 - rp) * 0.65;
            ctx.lineWidth = 1.2;
            ctx.stroke();
            ctx.globalAlpha = 1;
          }
        }
      }

      ctx.restore();
    };

    const drawLowPolyHummingbird = (
      x: number,
      y: number,
      scale: number,
      facing: number,
      bodyPitch: number,
      wingFlapPhase: number,
      wingFold: number,
      headTilt: number,
      pal: CyberBirdPalette,
      waveSec: number,
      waveEnergy: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(facing * scale, scale);
      ctx.rotate(bodyPitch);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      const distort = (pt: Vec2, ampScale = 1): Vec2 => {
        if (waveEnergy <= 0.004) return pt;
        const waveA = Math.sin(pt.x * 0.16 + pt.y * 0.14 - waveSec * 15) * waveEnergy * 3.4 * ampScale;
        const waveB = Math.cos(pt.y * 0.18 - pt.x * 0.1 - waveSec * 11) * waveEnergy * 2.2 * ampScale;
        return { x: pt.x + waveB, y: pt.y + waveA };
      };

      const drawTri = (a: Vec2, b: Vec2, c: Vec2, fill: string, stroke: string, lw = 0.85, amp = 1) => {
        const pa = distort(a, amp);
        const pb = distort(b, amp);
        const pc = distort(c, amp);
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.lineTo(pc.x, pc.y);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = waveEnergy > 0.2 ? pal.wireSecondary : stroke;
        ctx.lineWidth = lw + waveEnergy * 0.35;
        ctx.stroke();
      };

      const drawMorphedWing = (isNear: boolean) => {
        const shoulder: Vec2 = { x: 2, y: -26 };
        const effectiveFold = clamp(wingFold - waveEnergy * 0.44, 0, 1);
        const activeFlap = 1 - effectiveFold;
        const phase = isNear ? wingFlapPhase : wingFlapPhase + 0.58;
        const strokeRot = Math.sin(phase) * (0.58 * activeFlap);
        const strokeSquash = 1 - (1 - (0.72 + Math.cos(phase) * 0.28)) * activeFlap;
        const depthOffset: Vec2 = isNear ? { x: 0, y: 0 } : { x: 5, y: -3 };

        const openPts = {
          s: { x: 0, y: 0 },
          lead1: { x: -12, y: -22 },
          lead2: { x: -24, y: -44 },
          tip: { x: -34, y: -64 },
          p1: { x: -17, y: -51 },
          p2: { x: -7, y: -37 },
          p3: { x: 1, y: -23 },
          p4: { x: 4, y: -11 },
          mid1: { x: -11, y: -28 },
          mid2: { x: -20, y: -44 },
          rootBack: { x: -10, y: 4 },
        };

        const foldedPts = {
          s: { x: 0, y: 0 },
          lead1: { x: -13, y: 4 },
          lead2: { x: -27, y: 11 },
          tip: { x: -42, y: 20 },
          p1: { x: -33, y: 19 },
          p2: { x: -24, y: 16 },
          p3: { x: -15, y: 13 },
          p4: { x: -7, y: 9 },
          mid1: { x: -16, y: 9 },
          mid2: { x: -28, y: 14 },
          rootBack: { x: -10, y: 9 },
        };

        const m = (k: keyof typeof openPts): Vec2 => {
          const p = lerpVec(openPts[k], foldedPts[k], effectiveFold);
          const sx = p.x * (isNear ? 1 : 0.88);
          const sy = p.y * strokeSquash * (isNear ? 1 : 0.9);
          const cosR = Math.cos(strokeRot);
          const sinR = Math.sin(strokeRot);
          return {
            x: shoulder.x + depthOffset.x + (sx * cosR - sy * sinR),
            y: shoulder.y + depthOffset.y + (sx * sinR + sy * cosR),
          };
        };

        const s = m('s');
        const l1 = m('lead1');
        const l2 = m('lead2');
        const tip = m('tip');
        const p1 = m('p1');
        const p2 = m('p2');
        const p3 = m('p3');
        const p4 = m('p4');
        const m1 = m('mid1');
        const m2 = m('mid2');
        const rb = m('rootBack');

        const fill = isNear ? pal.wingFillNear : pal.wingFillFar;
        const fillHi = isNear ? pal.facetHighlight : pal.wingFillFar;
        const stroke = isNear ? pal.wingWire : pal.wireSoft;
        const lw = isNear ? 0.85 : 0.65;

        drawTri(s, l1, m1, fillHi, stroke, lw, 1.15);
        drawTri(l1, l2, m2, fillHi, stroke, lw, 1.25);
        drawTri(l1, m1, m2, fill, stroke, lw, 1.15);
        drawTri(l2, tip, p1, fillHi, stroke, lw, 1.35);
        drawTri(l2, m2, p1, fill, stroke, lw, 1.25);
        drawTri(m2, p1, p2, fill, stroke, lw, 1.15);
        drawTri(m1, m2, p2, fill, stroke, lw, 1.1);
        drawTri(m1, p2, p3, fill, stroke, lw, 1.0);
        drawTri(s, m1, p3, fill, stroke, lw, 0.9);
        drawTri(s, p3, p4, fill, stroke, lw, 0.85);
        drawTri(s, p4, rb, pal.facetMid, stroke, lw, 0.8);

        if (isNear) {
          for (const pt of [l1, l2, tip, p1, m2]) {
            const dp = distort(pt, 1.2);
            ctx.beginPath();
            ctx.arc(dp.x, dp.y, 1.2 + waveEnergy * 0.6, 0, Math.PI * 2);
            ctx.fillStyle = pal.nodeCore;
            ctx.fill();
          }
        }
      };

      if (wingFold - waveEnergy * 0.44 < 0.92) {
        ctx.save();
        ctx.globalAlpha = clamp(1 - (wingFold - waveEnergy * 0.44) * 0.7, 0.25, 1);
        drawMorphedWing(false);
        ctx.restore();
      }

      // Forked tail
      const tailRootTop: Vec2 = { x: -16, y: -11 };
      const tailRootBot: Vec2 = { x: -11, y: -5 };
      const tailMidTop: Vec2 = { x: -30, y: -2 };
      const tailMidBot: Vec2 = { x: -26, y: 3 };
      const tailTipUpper: Vec2 = { x: -46, y: 4 };
      const tailNotch: Vec2 = { x: -37, y: 7 };
      const tailTipLower: Vec2 = { x: -42, y: 12 };

      drawTri(tailRootTop, tailMidTop, tailMidBot, pal.facetDeep, pal.wirePrimary, 0.8, 1.15);
      drawTri(tailRootTop, tailRootBot, tailMidBot, pal.facetMid, pal.wireSecondary, 0.8, 1.1);
      drawTri(tailMidTop, tailTipUpper, tailNotch, pal.facetLight, pal.wireSecondary, 0.8, 1.25);
      drawTri(tailMidTop, tailMidBot, tailNotch, pal.facetDeep, pal.wirePrimary, 0.75, 1.15);
      drawTri(tailMidBot, tailNotch, tailTipLower, pal.facetMid, pal.wireSecondary, 0.8, 1.25);

      // Articulated perching feet gripping (0, 0)
      if (wingFold > 0.2) {
        const footAlpha = clamp((wingFold - 0.2) / 0.5, 0, 1);
        ctx.save();
        ctx.globalAlpha = footAlpha;
        ctx.strokeStyle = pal.wirePrimary;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(1, -1);
        ctx.lineTo(5, 0.5);
        ctx.moveTo(1, -1);
        ctx.lineTo(-2.5, 0.5);
        ctx.moveTo(-4, -7);
        ctx.lineTo(-3, -1);
        ctx.lineTo(0.5, 0.5);
        ctx.stroke();
        ctx.restore();
      }

      // Torso facets
      const nape: Vec2 = { x: 8, y: -34 };
      const throatBase: Vec2 = { x: 17, y: -26 };
      const backUpper: Vec2 = { x: -2, y: -27 };
      const chestUpper: Vec2 = { x: 19, y: -17 };
      const coreUpper: Vec2 = { x: 7, y: -21 };
      const chestLower: Vec2 = { x: 12, y: -9 };
      const coreLower: Vec2 = { x: -3, y: -14 };
      const belly: Vec2 = { x: 1, y: -6 };

      drawTri(nape, throatBase, coreUpper, pal.gorgetFill, pal.wireSecondary, 0.9, 0.9);
      drawTri(nape, backUpper, coreUpper, pal.facetMid, pal.wirePrimary, 0.85, 0.95);
      drawTri(throatBase, chestUpper, coreUpper, pal.facetHighlight, pal.wireSecondary, 0.9, 1.0);
      drawTri(chestUpper, chestLower, coreUpper, pal.facetLight, pal.wireSecondary, 0.85, 0.95);
      drawTri(coreUpper, backUpper, coreLower, pal.facetDeep, pal.wirePrimary, 0.85, 0.9);
      drawTri(coreUpper, chestLower, coreLower, pal.facetMid, pal.wirePrimary, 0.8, 0.9);
      drawTri(chestLower, belly, coreLower, pal.facetLight, pal.wireSecondary, 0.85, 0.8);
      drawTri(backUpper, tailRootTop, coreLower, pal.facetDeep, pal.wirePrimary, 0.85, 0.95);
      drawTri(coreLower, belly, tailRootBot, pal.facetMid, pal.wirePrimary, 0.85, 0.8);
      drawTri(coreLower, tailRootTop, tailRootBot, pal.facetDeep, pal.wirePrimary, 0.8, 0.85);

      // Head, gorget & needle beak
      ctx.save();
      ctx.translate(12, -33);
      ctx.rotate(headTilt);

      const hNape: Vec2 = { x: -4, y: 0 };
      const hCrownBack: Vec2 = { x: -1, y: -6 };
      const hCrownTop: Vec2 = { x: 6, y: -7.5 };
      const hForehead: Vec2 = { x: 12, y: -4.5 };
      const hEyeCenter: Vec2 = { x: 5.5, y: -2.2 };
      const hCheek: Vec2 = { x: 4, y: 2.5 };
      const hChin: Vec2 = { x: 10.5, y: 0.5 };
      const hThroat: Vec2 = { x: 5, y: 7.5 };

      const beakTop: Vec2 = { x: 12, y: -3.6 };
      const beakBot: Vec2 = { x: 11.4, y: -1.4 };
      const beakMidTop: Vec2 = { x: 26, y: -2.2 };
      const beakMidBot: Vec2 = { x: 26, y: -1.1 };
      const beakTip: Vec2 = { x: 42, y: -0.4 };

      drawTri(hNape, hCrownBack, hEyeCenter, pal.facetDeep, pal.wirePrimary, 0.85, 0.65);
      drawTri(hCrownBack, hCrownTop, hEyeCenter, pal.facetMid, pal.wirePrimary, 0.85, 0.65);
      drawTri(hCrownTop, hForehead, hEyeCenter, pal.facetHighlight, pal.wireSecondary, 0.9, 0.65);
      drawTri(hNape, hEyeCenter, hCheek, pal.facetMid, pal.wirePrimary, 0.8, 0.6);
      drawTri(hForehead, hChin, hEyeCenter, pal.facetLight, pal.wireSecondary, 0.85, 0.65);
      drawTri(hEyeCenter, hChin, hCheek, pal.gorgetFill, pal.wireSecondary, 0.85, 0.65);
      drawTri(hCheek, hChin, hThroat, pal.gorgetFill, pal.wireSecondary, 0.85, 0.7);
      drawTri(hNape, hCheek, hThroat, pal.facetDeep, pal.wirePrimary, 0.8, 0.65);

      drawTri(beakTop, beakMidTop, beakBot, pal.facetHighlight, pal.wirePrimary, 0.85, 0.5);
      drawTri(beakMidTop, beakMidBot, beakBot, pal.wireSecondary, pal.wirePrimary, 0.8, 0.5);
      drawTri(beakMidTop, beakTip, beakMidBot, pal.wireSecondary, pal.wirePrimary, 0.85, 0.55);

      const eyePos = distort({ x: 6.6, y: -2.5 }, 0.55);
      ctx.beginPath();
      ctx.arc(eyePos.x, eyePos.y, 1.55, 0, Math.PI * 2);
      ctx.fillStyle = pal.eyeFill;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(eyePos.x + 0.5, eyePos.y - 0.5, 0.45, 0, Math.PI * 2);
      ctx.fillStyle = pal.eyeGlint;
      ctx.fill();

      for (const p of [hCrownTop, hForehead, beakTip]) {
        const dp = distort(p, 0.6);
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, 1.1, 0, Math.PI * 2);
        ctx.fillStyle = pal.nodeCore;
        ctx.fill();
      }
      ctx.restore();

      drawMorphedWing(true);

      for (const n of [throatBase, chestUpper, coreUpper, tailRootTop, tailTipUpper]) {
        const dn = distort(n, 0.95);
        ctx.beginPath();
        ctx.arc(dn.x, dn.y, 1.2 + waveEnergy * 0.5, 0, Math.PI * 2);
        ctx.fillStyle = pal.nodeCore;
        ctx.fill();
      }

      ctx.restore();
    };

    let rafId = 0;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameNow) * 0.001));
      lastFrameNow = now;
      const basePal = themeRef.current === 'light' ? LIGHT_PALETTE : DARK_PALETTE;
      const pal: CyberBirdPalette = paletteRef.current ? { ...basePal, ...paletteRef.current } : basePal;
      const elapsedSec = now * 0.001;
      const flightSec = Math.max(0, (now - flightStartRef.current) * 0.001);
      const mountSec = Math.max(0, (now - mountTimeRef.current) * 0.001);

      const baseGrow = prefersReducedMotion ? 1 : easeOutCubic(clamp(mountSec / 1.15, 0, 1));
      branchExpandLevelRef.current = lerp(
        branchExpandLevelRef.current,
        branchExpandTargetRef.current * baseGrow,
        0.08
      );
      const growT = clamp(branchExpandLevelRef.current, 0.05, 1.3);

      const waveSec = Math.max(0, (now - waveStartRef.current) * 0.001);
      const clickWaveEnergy =
        waveSec < 2.1 ? Math.exp(-waveSec * 1.45) * Math.sin(clamp(waveSec * 6, 0, Math.PI / 2)) : 0;
      const hoverEnergy = hoverBirdRef.current ? 0.16 : 0;
      const waveEnergy = Math.max(clickWaveEnergy, hoverEnergy);

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const pxShift = pointer.active ? (pointer.x / Math.max(width, 1) - 0.5) * 18 : 0;
      const pyShift = pointer.active ? (pointer.y / Math.max(height, 1) - 0.5) * 14 : 0;
      const isDayMode = themeRef.current === 'light';
      for (const m of motes) {
        if (!prefersReducedMotion) {
          m.nx = (m.nx + m.vx * dt + 1) % 1;
          m.ny = (m.ny + m.vy * dt + 1) % 1;
        }
        const mx = m.nx * width - pxShift * m.depth;
        const my = m.ny * height - pyShift * m.depth;
        const twinkle = 0.65 + 0.35 * Math.sin(elapsedSec * 1.8 + m.phase);
        ctx.fillStyle = pal.moteColor;
        ctx.globalAlpha = m.alpha * twinkle * (isDayMode ? 0.52 : 0.85);
        ctx.fillRect(mx - m.size * 0.5, my - m.size * 0.5, m.size, m.size);
      }
      ctx.globalAlpha = 1;

      const geo = getBranchGeometry(Math.max(0.85, growT));
      const perchAnchor: Vec2 = { x: geo.perch.x, y: geo.perch.y };

      const entryDur = 0.85;
      const targetHoverDur = 2.0;
      const transitDur = 0.95;
      const landDur = 0.55;
      const tHoverStart = entryDur;
      const tTransitStart = entryDur + targetHoverDur;
      const tLandStart = tTransitStart + transitDur;
      const totalFlight = tLandStart + landDur;

      let birdX = perchAnchor.x;
      let birdY = perchAnchor.y;
      let facing = -1;
      let bodyPitch = 0.02;
      let wingFold = 1;
      let wingPhase = 0;
      let headTilt = 0;
      let branchBounce = 0;
      let isPerchedNow = false;

      const hoverBesideTarget: Vec2 = {
        x: Math.min(width - 54 * geo.scale, hoverTarget.x + 68 * geo.scale),
        y: hoverTarget.y + 32 * geo.scale,
      };
      const prePerchHover: Vec2 = {
        x: perchAnchor.x,
        y: perchAnchor.y - 16 * geo.scale,
      };

      if (flightSec < tHoverStart) {
        announcedPerched = false;
        setTargetTouch(false);
        const t = easeOutCubic(flightSec / entryDur);
        const p0: Vec2 = { x: width * 0.96, y: Math.max(36, height * 0.1) };
        const p1: Vec2 = { x: width * 0.72, y: Math.max(24, hoverBesideTarget.y - 46) };
        const p2: Vec2 = { x: hoverBesideTarget.x + 70, y: hoverBesideTarget.y - 18 };
        const pos = cubicBezier(p0, p1, p2, hoverBesideTarget, t);
        const nextPos = cubicBezier(p0, p1, p2, hoverBesideTarget, clamp(t + 0.03, 0, 1));
        const dx = nextPos.x - pos.x;
        const dy = nextPos.y - pos.y;

        birdX = pos.x;
        birdY = pos.y + Math.sin(flightSec * 14) * 2.5;
        facing = dx >= 0.05 ? 1 : -1;
        bodyPitch = clamp((dy / (Math.abs(dx) + 28)) * 0.32, -0.2, 0.2) * facing;
        wingFold = 0;
        wingPhase = flightSec * 48;

        if (now - lastTrailTime > 26) {
          lastTrailTime = now;
          trail.push({
            x: birdX - facing * 14 * geo.scale,
            y: birdY - 16 * geo.scale,
            life: 1,
            size: 1.9,
          });
          if (trail.length > 32) trail.shift();
        }
      } else if (flightSec < tTransitStart) {
        announcedPerched = false;
        const ht = flightSec - tHoverStart;
        const tapWindow = clamp((ht - 0.4) / 0.55, 0, 1);
        const tapOffset = ht >= 0.4 && ht <= 0.95 ? Math.sin(tapWindow * Math.PI) * 14 * geo.scale : 0;
        if (ht >= 0.58) {
          setTargetTouch(true);
        }

        const bobX = Math.sin(ht * 3.8) * 3.5;
        const bobY = Math.sin(ht * 7.6) * 2.8;
        birdX = hoverBesideTarget.x - tapOffset + bobX;
        birdY = hoverBesideTarget.y + bobY;
        facing = -1;
        bodyPitch = 0.04 + Math.sin(ht * 3.8) * 0.03;
        headTilt = 0.03 + Math.sin(ht * 4.5) * 0.025;
        wingFold = 0;
        wingPhase = flightSec * 46;

        const touched = ht >= 0.58;
        const scanPulse = (ht * 0.95) % 1;
        ctx.save();
        ctx.beginPath();
        ctx.arc(birdX - 54 * geo.scale, birdY - 33 * geo.scale, (5 + scanPulse * 22) * geo.scale, 0, Math.PI * 2);
        ctx.strokeStyle = touched
          ? themeRef.current === 'light'
            ? 'rgba(220, 38, 38, 0.55)'
            : 'rgba(248, 113, 113, 0.6)'
          : pal.waveGlow;
        ctx.globalAlpha = (1 - scanPulse) * 0.5;
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.restore();
      } else if (flightSec < tLandStart) {
        setTargetTouch(flightSec - tTransitStart < transitDur * 0.55);
        const t = easeInOutCubic((flightSec - tTransitStart) / transitDur);
        const p0 = hoverBesideTarget;
        const p1: Vec2 = {
          x: lerp(hoverBesideTarget.x, prePerchHover.x, 0.35),
          y: Math.min(hoverBesideTarget.y, prePerchHover.y) - 42,
        };
        const p2: Vec2 = {
          x: lerp(hoverBesideTarget.x, prePerchHover.x, 0.8),
          y: prePerchHover.y - 34 * geo.scale,
        };
        const pos = cubicBezier(p0, p1, p2, prePerchHover, t);
        const nextPos = cubicBezier(p0, p1, p2, prePerchHover, clamp(t + 0.03, 0, 1));
        const dx = nextPos.x - pos.x;
        const dy = nextPos.y - pos.y;

        birdX = pos.x;
        birdY = pos.y + Math.sin(flightSec * 12) * (1 - t * 0.6) * 2.8;
        facing = t > 0.82 ? -1 : dx >= -0.05 ? 1 : -1;
        bodyPitch = clamp((dy / (Math.abs(dx) + 28)) * 0.32, -0.2, 0.2) * facing;
        wingFold = 0;
        wingPhase = flightSec * lerp(48, 30, t);

        if (now - lastTrailTime > 26) {
          lastTrailTime = now;
          trail.push({
            x: birdX - facing * 14 * geo.scale,
            y: birdY - 16 * geo.scale,
            life: 1,
            size: 1.9,
          });
          if (trail.length > 32) trail.shift();
        }
      } else if (flightSec < totalFlight) {
        const t = easeOutCubic((flightSec - tLandStart) / landDur);
        birdX = perchAnchor.x;
        birdY = lerp(prePerchHover.y, perchAnchor.y, t);
        facing = -1;
        bodyPitch = lerp(0.02, 0.04, t);
        wingFold = easeInOutCubic(t);
        wingPhase = flightSec * lerp(30, 5, t);
        if (t > 0.55) {
          const bounceT = (t - 0.55) / 0.45;
          branchBounce = Math.sin(bounceT * Math.PI * 1.5) * Math.exp(-bounceT * 2.6) * 4.2;
        }
      } else {
        isPerchedNow = true;
        setTargetTouch(false);
        if (!announcedPerched) {
          announcedPerched = true;
          setStatusLabel('PERCHED');
          onStatusChangeRef.current?.('PERCHED');
        }
        const settleTime = flightSec - totalFlight;
        const postBounce =
          settleTime < 0.75
            ? Math.sin(settleTime * Math.PI * 3.2) * Math.exp(-settleTime * 5) * 1.8
            : 0;
        const waveBounce = clickWaveEnergy * Math.sin(waveSec * 14) * 3.2;
        branchBounce = postBounce + waveBounce;
        birdX = perchAnchor.x;
        birdY = perchAnchor.y + branchBounce * 0.85 + Math.sin(elapsedSec * 2.1) * 0.7;
        facing = -1;
        bodyPitch = 0.04 + Math.sin(elapsedSec * 1.4) * 0.015 - clickWaveEnergy * 0.08;
        wingFold = 1;
        wingPhase = clickWaveEnergy > 0.02 ? waveSec * 30 : 0;

        if (pointer.active) {
          const dx = pointer.x - birdX;
          const dy = pointer.y - (birdY - 30 * geo.scale);
          const targetAngle = Math.atan2(dy, Math.abs(dx) + 90);
          headTilt = clamp(targetAngle * 0.3, -0.18, 0.16);
        } else {
          headTilt = Math.sin(elapsedSec * 0.85) * 0.04;
        }
      }

      const hitbox = hitboxRef.current;
      if (hitbox) {
        if (isPerchedNow) {
          const boxW = Math.round(115 * geo.scale);
          const boxH = Math.round(76 * geo.scale);
          hitbox.style.display = 'block';
          hitbox.style.width = `${boxW}px`;
          hitbox.style.height = `${boxH}px`;
          hitbox.style.left = `${Math.round(birdX - boxW * 0.5)}px`;
          hitbox.style.top = `${Math.round(birdY - boxH * 0.78)}px`;
        } else {
          hitbox.style.display = 'none';
        }
      }

      for (let i = trail.length - 1; i >= 0; i--) {
        const p = trail[i];
        p.life -= 0.028;
        if (p.life <= 0) {
          trail.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = p.life * 0.65;
        ctx.fillStyle = pal.trailColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      drawBranch(geo, branchBounce, pal, elapsedSec, clamp(growT, 0, 1), clickWaveEnergy);
      drawLowPolyHummingbird(
        birdX,
        birdY,
        geo.scale,
        facing,
        bodyPitch,
        wingPhase,
        wingFold,
        headTilt,
        pal,
        waveSec,
        waveEnergy
      );

      ctx.restore();
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [stageRef, targetRef]);

  const hudStyles = useMemo(() => {
    const isLight = theme === 'light';
    return {
      barBg: isLight ? 'rgba(255, 255, 255, 0.92)' : 'rgba(10, 16, 27, 0.9)',
      border: isLight ? '#d5dde7' : 'rgba(255, 255, 255, 0.12)',
      activeText: isLight ? '#047857' : '#34d399',
      dotBg: isLight ? '#059669' : '#34d399',
      mutedText: isLight ? '#4b596e' : '#94a3b8',
      accentText: isLight ? '#0891b2' : '#22d3ee',
      divider: isLight ? '#94a3b8' : '#475569',
    };
  }, [theme]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: 20,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '100%', display: 'block' }}
        aria-hidden="true"
      />

      <button
        ref={hitboxRef}
        type="button"
        onClick={triggerBirdWave}
        onPointerEnter={() => {
          hoverBirdRef.current = true;
        }}
        onPointerLeave={() => {
          hoverBirdRef.current = false;
        }}
        style={{
          display: 'none',
          position: 'absolute',
          zIndex: 30,
          pointerEvents: 'auto',
          cursor: 'pointer',
          background: 'transparent',
          border: 0,
          borderRadius: '9999px',
        }}
        title="Click hummingbird to pulse vertex wave & expand branch"
        aria-label="Trigger cyber hummingbird wave"
      />

      {showHud && (
        <div
          style={{
            position: 'absolute',
            bottom: 12,
            right: 24,
            zIndex: 30,
            pointerEvents: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '6px 12px',
            border: `1px solid ${hudStyles.border}`,
            background: hudStyles.barBg,
            backdropFilter: 'blur(6px)',
            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
            fontSize: 10,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontWeight: 600,
              color: hudStyles.activeText,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '9999px',
                background: hudStyles.dotBg,
              }}
              aria-hidden="true"
            />
            <span>CANVAS ACTIVE</span>
          </span>
          <span style={{ color: hudStyles.divider }} aria-hidden="true">|</span>
          <span style={{ color: hudStyles.mutedText }}>
            {hudPrefix}: {statusLabel}
          </span>
          <button
            type="button"
            onClick={triggerReplay}
            title="Replay hummingbird flight"
            aria-label="Replay hummingbird flight"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              border: 0,
              padding: 0,
              background: 'transparent',
              color: hudStyles.accentText,
              fontFamily: 'inherit',
              fontSize: 'inherit',
              letterSpacing: 'inherit',
              textTransform: 'inherit',
              cursor: 'pointer',
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            <span>Replay</span>
          </button>
        </div>
      )}
    </div>
  );
};
