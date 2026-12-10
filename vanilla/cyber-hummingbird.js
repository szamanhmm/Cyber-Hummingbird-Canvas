/**
 * Cyber Hummingbird Canvas (Vanilla JavaScript / Zero Dependencies)
 * Original Design & Code by C4U TECH (Saifuz Zaman) - https://c4utech.com
 * Live Production Demo: https://vulndrift.com
 * License: MIT (Please keep attribution to C4U TECH / Saifuz Zaman in copies)
 */

(function (global) {
  'use strict';

  var LIGHT_PALETTE = {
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

  var DARK_PALETTE = {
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

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpVec(a, b, t) {
    return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
  }

  function easeOutCubic(t) {
    var k = clamp(t, 0, 1);
    return 1 - Math.pow(1 - k, 3);
  }

  function easeInOutCubic(t) {
    var k = clamp(t, 0, 1);
    return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  }

  function cubicBezier(p0, p1, p2, p3, t) {
    var u = 1 - t;
    var tt = t * t;
    var uu = u * u;
    var uuu = uu * u;
    var ttt = tt * t;
    return {
      x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
      y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
    };
  }

  function createCyberHummingbird(options) {
    var container = typeof options.container === 'string'
      ? document.querySelector(options.container)
      : options.container;
    if (!container) {
      throw new Error('CyberHummingbird: valid container element is required.');
    }

    var theme = options.theme === 'dark' ? 'dark' : 'light';
    var stageEl = options.stageEl || null;
    var targetEl = options.targetEl || null;
    var onTargetTouch = typeof options.onTargetTouch === 'function' ? options.onTargetTouch : null;

    var canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    var hitbox = document.createElement('button');
    hitbox.type = 'button';
    hitbox.title = 'Click hummingbird to pulse wave';
    hitbox.setAttribute('aria-label', 'Trigger hummingbird wave');
    hitbox.style.cssText = 'display:none;position:absolute;z-index:30;pointer-events:auto;cursor:pointer;background:transparent;border:0;border-radius:9999px;';
    container.appendChild(hitbox);

    var ctx = canvas.getContext('2d');
    var prefersReduced = global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var nowInit = performance.now();
    var mountTime = nowInit;
    var flightStart = prefersReduced ? nowInit - 10000 : nowInit;
    var waveStart = -99999;
    var branchExpandTarget = 1;
    var branchExpandLevel = prefersReduced ? 1 : 0;
    var hoverBird = false;
    var targetTouched = false;

    hitbox.addEventListener('click', function () {
      waveStart = performance.now();
      branchExpandTarget = branchExpandTarget >= 1.22 ? 1.0 : 1.24;
    });
    hitbox.addEventListener('pointerenter', function () { hoverBird = true; });
    hitbox.addEventListener('pointerleave', function () { hoverBird = false; });

    var width = container.clientWidth || 1200;
    var height = container.clientHeight || 560;
    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var stageBox = { left: width * 0.54, top: height * 0.08, width: width * 0.44, height: height * 0.82 };
    var hoverTarget = { x: width * 0.42, y: height * 0.24 };

    function measure() {
      width = container.clientWidth || 1200;
      height = container.clientHeight || 560;
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      var cRect = container.getBoundingClientRect();
      if (stageEl) {
        var sRect = stageEl.getBoundingClientRect();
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

      if (targetEl) {
        var tRect = targetEl.getBoundingClientRect();
        if (tRect.width > 10) {
          hoverTarget = {
            x: tRect.right - cRect.left,
            y: tRect.top - cRect.top + tRect.height * 0.52,
          };
        }
      } else {
        hoverTarget = { x: width * 0.42, y: Math.max(96, height * 0.28) };
      }
    }
    measure();

    var ro = new ResizeObserver(measure);
    ro.observe(container);
    if (stageEl) ro.observe(stageEl);
    if (targetEl) ro.observe(targetEl);

    var pointer = { x: width * 0.65, y: height * 0.4, active: false };
    function onPointerMove(e) {
      var rect = container.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }
    global.addEventListener('pointermove', onPointerMove, { passive: true });

    var trail = [];
    var lastTrailTime = 0;
    var motes = [];
    for (var i = 0; i < 54; i++) {
      var depth = 0.35 + ((i * 37) % 100) / 140;
      motes.push({
        nx: ((i * 73 + 19) % 1000) / 1000,
        ny: ((i * 197 + 41) % 1000) / 1000,
        vx: (((i * 29) % 11) - 5) * 0.0022 * depth,
        vy: (-0.004 - ((i * 17) % 9) * 0.0014) * depth,
        size: 1.8 + depth * 3.4,
        phase: i * 1.13,
        depth: depth,
        alpha: 0.16 + depth * 0.36,
      });
    }
    var lastFrameNow = performance.now();

    function getBranchGeometry(expandFactor) {
      var isDesktop = width >= 1024;
      var sx = stageBox.left;
      var sy = stageBox.top;
      var sw = stageBox.width;
      var sh = stageBox.height;

      var scale = isDesktop
        ? clamp(Math.min(sw / 365, sh / 320), 1.04, 1.32)
        : clamp(Math.min(sw / 325, sh / 215), 0.82, 1.02);

      var topSafe = sy + (isDesktop ? 22 : 16);
      var botSafe = sy + sh - (isDesktop ? 24 : 18);
      var anchorY = sy + sh * 0.64;
      var perchX = sx + sw * 0.48;
      var perchY = anchorY - 14 * scale;

      var root = { x: width + 12, y: clamp(anchorY + 26 * scale, topSafe, botSafe) };
      var elbow1 = { x: Math.min(width - 18, sx + sw * 0.86), y: clamp(anchorY + 10 * scale, topSafe, botSafe) };
      var elbow2 = { x: lerp(elbow1.x, perchX, 0.48), y: clamp(anchorY - 2 * scale, topSafe, botSafe) };
      var perch = { x: perchX, y: perchY };
      var tip = { x: Math.max(sx + 10, perchX - 96 * scale * Math.min(expandFactor, 1.15)), y: clamp(perchY - 22 * scale, topSafe, botSafe) };

      var upMid = { x: elbow1.x - 42 * scale * expandFactor, y: clamp(elbow1.y - 54 * scale * expandFactor, topSafe + 18, botSafe) };
      var upTipA = { x: upMid.x - 36 * scale * expandFactor, y: clamp(upMid.y - 34 * scale * expandFactor, topSafe, botSafe) };
      var upTipB = { x: Math.min(width - 14, upMid.x + 28 * scale * expandFactor), y: clamp(upMid.y - 40 * scale * expandFactor, topSafe, botSafe) };
      var midSpurTip = { x: elbow2.x - 28 * scale * expandFactor, y: clamp(elbow2.y - 44 * scale * expandFactor, topSafe + 10, botSafe) };

      var lowBase = lerpVec(elbow1, elbow2, 0.55);
      var lowMid = { x: lowBase.x - 24 * scale * expandFactor, y: clamp(lowBase.y + 34 * scale * expandFactor, topSafe, botSafe - 10) };
      var lowTipA = { x: lowMid.x - 28 * scale * expandFactor, y: clamp(lowMid.y + 18 * scale * expandFactor, topSafe, botSafe) };
      var lowTipB = { x: Math.min(width - 16, lowMid.x + 22 * scale * expandFactor), y: clamp(lowMid.y + 24 * scale * expandFactor, topSafe, botSafe) };

      var tipForkBase = lerpVec(perch, tip, 0.56);
      var tipForkEnd = { x: Math.max(sx + 8, tipForkBase.x - 32 * scale * expandFactor), y: clamp(tipForkBase.y + 24 * scale * expandFactor, topSafe, botSafe) };

      return {
        scale: scale, root: root, elbow1: elbow1, elbow2: elbow2, perch: perch, tip: tip,
        upMid: upMid, upTipA: upTipA, upTipB: upTipB, midSpurTip: midSpurTip,
        lowBase: lowBase, lowMid: lowMid, lowTipA: lowTipA, lowTipB: lowTipB,
        tipForkBase: tipForkBase, tipForkEnd: tipForkEnd,
      };
    }

    function drawLeaf(x, y, angle, len, pal, energy) {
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
    }

    function drawBranch(geo, bounceY, pal, elapsedSec, growT, waveEnergy) {
      function b(pt, w) { return { x: pt.x, y: pt.y + bounceY * w }; }
      var root = b(geo.root, 0);
      var e1 = b(geo.elbow1, 0.25);
      var e2 = b(geo.elbow2, 0.55);
      var perch = b(geo.perch, 0.85);
      var tip = b(geo.tip, 1.0);
      var uMid = lerpVec(e1, b(geo.upMid, 0.4), growT);
      var uTipA = lerpVec(uMid, b(geo.upTipA, 0.55), growT);
      var uTipB = lerpVec(uMid, b(geo.upTipB, 0.5), growT);
      var mSpur = lerpVec(e2, b(geo.midSpurTip, 0.7), growT);
      var lBase = b(geo.lowBase, 0.42);
      var lMid = lerpVec(lBase, b(geo.lowMid, 0.65), growT);
      var lTipA = lerpVec(lMid, b(geo.lowTipA, 0.8), growT);
      var lTipB = lerpVec(lMid, b(geo.lowTipB, 0.75), growT);
      var tForkBase = b(geo.tipForkBase, 0.92);
      var tForkEnd = lerpVec(tForkBase, b(geo.tipForkEnd, 1.0), growT);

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
      ctx.moveTo(e1.x, e1.y); ctx.lineTo(uMid.x, uMid.y); ctx.lineTo(uTipA.x, uTipA.y);
      ctx.moveTo(uMid.x, uMid.y); ctx.lineTo(uTipB.x, uTipB.y);
      ctx.moveTo(e2.x, e2.y); ctx.lineTo(mSpur.x, mSpur.y);
      ctx.moveTo(lBase.x, lBase.y); ctx.lineTo(lMid.x, lMid.y); ctx.lineTo(lTipA.x, lTipA.y);
      ctx.moveTo(lMid.x, lMid.y); ctx.lineTo(lTipB.x, lTipB.y);
      ctx.moveTo(tForkBase.x, tForkBase.y); ctx.lineTo(tForkEnd.x, tForkEnd.y);
      ctx.stroke();

      var sway = Math.sin(elapsedSec * 1.6) * 0.045 + waveEnergy * Math.sin(elapsedSec * 16) * 0.12;
      var lg = easeOutCubic(clamp((growT - 0.15) / 0.85, 0, 1));
      drawLeaf(tip.x, tip.y, Math.PI + 0.25 + sway, 19 * geo.scale * lg, pal, waveEnergy);
      drawLeaf(tip.x + 15 * geo.scale, tip.y + 4 * geo.scale, Math.PI - 0.52 + sway, 14 * geo.scale * lg, pal, waveEnergy);
      drawLeaf(tForkEnd.x, tForkEnd.y, 2.55 - sway, 15 * geo.scale * lg, pal, waveEnergy);
      drawLeaf(uTipA.x, uTipA.y, -2.35 - sway, 18 * geo.scale * lg, pal, waveEnergy);
      drawLeaf(uTipB.x, uTipB.y, -0.95 + sway, 16 * geo.scale * lg, pal, waveEnergy);
      drawLeaf(uMid.x, uMid.y, -1.6 + sway, 13 * geo.scale * lg, pal, waveEnergy);
      drawLeaf(mSpur.x, mSpur.y, -2.15 + sway, 15 * geo.scale * lg, pal, waveEnergy);
      drawLeaf(lTipA.x, lTipA.y, 2.55 + sway, 16 * geo.scale * lg, pal, waveEnergy);
      drawLeaf(lTipB.x, lTipB.y, 0.85 - sway, 14 * geo.scale * lg, pal, waveEnergy);

      var joints = [e1, e2, perch, tip, uMid, uTipA, uTipB, mSpur, lMid, lTipA, tForkEnd];
      for (var k = 0; k < joints.length; k++) {
        var j = joints[k];
        var isPerch = k === 2;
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
        var progress = 1 - waveEnergy;
        for (var r = 0; r < 2; r++) {
          var rp = clamp(progress * 1.4 - r * 0.25, 0, 1);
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
    }

    function drawBird(x, y, scale, facing, bodyPitch, wingFlapPhase, wingFold, headTilt, pal, waveSec, waveEnergy) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(facing * scale, scale);
      ctx.rotate(bodyPitch);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      function distort(pt, amp) {
        if (waveEnergy <= 0.004) return pt;
        var a = Math.sin(pt.x * 0.16 + pt.y * 0.14 - waveSec * 15) * waveEnergy * 3.4 * amp;
        var b = Math.cos(pt.y * 0.18 - pt.x * 0.1 - waveSec * 11) * waveEnergy * 2.2 * amp;
        return { x: pt.x + b, y: pt.y + a };
      }

      function tri(a, b, c, fill, stroke, lw, amp) {
        var pa = distort(a, amp);
        var pb = distort(b, amp);
        var pc = distort(c, amp);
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
      }

      function drawWing(isNear) {
        var shoulder = { x: 2, y: -26 };
        var ef = clamp(wingFold - waveEnergy * 0.44, 0, 1);
        var af = 1 - ef;
        var ph = isNear ? wingFlapPhase : wingFlapPhase + 0.58;
        var rot = Math.sin(ph) * (0.58 * af);
        var sq = 1 - (1 - (0.72 + Math.cos(ph) * 0.28)) * af;
        var depthOff = isNear ? { x: 0, y: 0 } : { x: 5, y: -3 };
        var openPts = {
          s: { x: 0, y: 0 }, lead1: { x: -12, y: -22 }, lead2: { x: -24, y: -44 }, tip: { x: -34, y: -64 },
          p1: { x: -17, y: -51 }, p2: { x: -7, y: -37 }, p3: { x: 1, y: -23 }, p4: { x: 4, y: -11 },
          mid1: { x: -11, y: -28 }, mid2: { x: -20, y: -44 }, rootBack: { x: -10, y: 4 },
        };
        var foldedPts = {
          s: { x: 0, y: 0 }, lead1: { x: -13, y: 4 }, lead2: { x: -27, y: 11 }, tip: { x: -42, y: 20 },
          p1: { x: -33, y: 19 }, p2: { x: -24, y: 16 }, p3: { x: -15, y: 13 }, p4: { x: -7, y: 9 },
          mid1: { x: -16, y: 9 }, mid2: { x: -28, y: 14 }, rootBack: { x: -10, y: 9 },
        };
        function m(k) {
          var p = lerpVec(openPts[k], foldedPts[k], ef);
          var sx = p.x * (isNear ? 1 : 0.88);
          var sy = p.y * sq * (isNear ? 1 : 0.9);
          var c = Math.cos(rot);
          var s = Math.sin(rot);
          return { x: shoulder.x + depthOff.x + (sx * c - sy * s), y: shoulder.y + depthOff.y + (sx * s + sy * c) };
        }
        var s = m('s'), l1 = m('lead1'), l2 = m('lead2'), tip = m('tip'), p1 = m('p1'), p2 = m('p2'), p3 = m('p3'), p4 = m('p4'), m1 = m('mid1'), m2 = m('mid2'), rb = m('rootBack');
        var fill = isNear ? pal.wingFillNear : pal.wingFillFar;
        var fillHi = isNear ? pal.facetHighlight : pal.wingFillFar;
        var stroke = isNear ? pal.wingWire : pal.wireSoft;
        var lw = isNear ? 0.85 : 0.65;

        tri(s, l1, m1, fillHi, stroke, lw, 1.15);
        tri(l1, l2, m2, fillHi, stroke, lw, 1.25);
        tri(l1, m1, m2, fill, stroke, lw, 1.15);
        tri(l2, tip, p1, fillHi, stroke, lw, 1.35);
        tri(l2, m2, p1, fill, stroke, lw, 1.25);
        tri(m2, p1, p2, fill, stroke, lw, 1.15);
        tri(m1, m2, p2, fill, stroke, lw, 1.1);
        tri(m1, p2, p3, fill, stroke, lw, 1.0);
        tri(s, m1, p3, fill, stroke, lw, 0.9);
        tri(s, p3, p4, fill, stroke, lw, 0.85);
        tri(s, p4, rb, pal.facetMid, stroke, lw, 0.8);

        if (isNear) {
          var wNodes = [l1, l2, tip, p1, m2];
          for (var wi = 0; wi < wNodes.length; wi++) {
            var dp = distort(wNodes[wi], 1.2);
            ctx.beginPath();
            ctx.arc(dp.x, dp.y, 1.2 + waveEnergy * 0.6, 0, Math.PI * 2);
            ctx.fillStyle = pal.nodeCore;
            ctx.fill();
          }
        }
      }

      if (wingFold - waveEnergy * 0.44 < 0.92) {
        ctx.save();
        ctx.globalAlpha = clamp(1 - (wingFold - waveEnergy * 0.44) * 0.7, 0.25, 1);
        drawWing(false);
        ctx.restore();
      }

      var trT = { x: -16, y: -11 }, trB = { x: -11, y: -5 }, tmT = { x: -30, y: -2 }, tmB = { x: -26, y: 3 }, ttU = { x: -46, y: 4 }, tN = { x: -37, y: 7 }, ttL = { x: -42, y: 12 };
      tri(trT, tmT, tmB, pal.facetDeep, pal.wirePrimary, 0.8, 1.15);
      tri(trT, trB, tmB, pal.facetMid, pal.wireSecondary, 0.8, 1.1);
      tri(tmT, ttU, tN, pal.facetLight, pal.wireSecondary, 0.8, 1.25);
      tri(tmT, tmB, tN, pal.facetDeep, pal.wirePrimary, 0.75, 1.15);
      tri(tmB, tN, ttL, pal.facetMid, pal.wireSecondary, 0.8, 1.25);

      if (wingFold > 0.2) {
        ctx.save();
        ctx.globalAlpha = clamp((wingFold - 0.2) / 0.5, 0, 1);
        ctx.strokeStyle = pal.wirePrimary;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(0, -8); ctx.lineTo(1, -1); ctx.lineTo(5, 0.5);
        ctx.moveTo(1, -1); ctx.lineTo(-2.5, 0.5);
        ctx.moveTo(-4, -7); ctx.lineTo(-3, -1); ctx.lineTo(0.5, 0.5);
        ctx.stroke();
        ctx.restore();
      }

      var nape = { x: 8, y: -34 }, thB = { x: 17, y: -26 }, bU = { x: -2, y: -27 }, chU = { x: 19, y: -17 }, cU = { x: 7, y: -21 }, chL = { x: 12, y: -9 }, cL = { x: -3, y: -14 }, bel = { x: 1, y: -6 };
      tri(nape, thB, cU, pal.gorgetFill, pal.wireSecondary, 0.9, 0.9);
      tri(nape, bU, cU, pal.facetMid, pal.wirePrimary, 0.85, 0.95);
      tri(thB, chU, cU, pal.facetHighlight, pal.wireSecondary, 0.9, 1.0);
      tri(chU, chL, cU, pal.facetLight, pal.wireSecondary, 0.85, 0.95);
      tri(cU, bU, cL, pal.facetDeep, pal.wirePrimary, 0.85, 0.9);
      tri(cU, chL, cL, pal.facetMid, pal.wirePrimary, 0.8, 0.9);
      tri(chL, bel, cL, pal.facetLight, pal.wireSecondary, 0.85, 0.8);
      tri(bU, trT, cL, pal.facetDeep, pal.wirePrimary, 0.85, 0.95);
      tri(cL, bel, trB, pal.facetMid, pal.wirePrimary, 0.85, 0.8);
      tri(cL, trT, trB, pal.facetDeep, pal.wirePrimary, 0.8, 0.85);

      ctx.save();
      ctx.translate(12, -33);
      ctx.rotate(headTilt);
      var hN = { x: -4, y: 0 }, hCB = { x: -1, y: -6 }, hCT = { x: 6, y: -7.5 }, hF = { x: 12, y: -4.5 }, hE = { x: 5.5, y: -2.2 }, hCk = { x: 4, y: 2.5 }, hCh = { x: 10.5, y: 0.5 }, hT = { x: 5, y: 7.5 };
      var bT = { x: 12, y: -3.6 }, bB = { x: 11.4, y: -1.4 }, bMT = { x: 26, y: -2.2 }, bMB = { x: 26, y: -1.1 }, bTip = { x: 42, y: -0.4 };

      tri(hN, hCB, hE, pal.facetDeep, pal.wirePrimary, 0.85, 0.65);
      tri(hCB, hCT, hE, pal.facetMid, pal.wirePrimary, 0.85, 0.65);
      tri(hCT, hF, hE, pal.facetHighlight, pal.wireSecondary, 0.9, 0.65);
      tri(hN, hE, hCk, pal.facetMid, pal.wirePrimary, 0.8, 0.6);
      tri(hF, hCh, hE, pal.facetLight, pal.wireSecondary, 0.85, 0.65);
      tri(hE, hCh, hCk, pal.gorgetFill, pal.wireSecondary, 0.85, 0.65);
      tri(hCk, hCh, hT, pal.gorgetFill, pal.wireSecondary, 0.85, 0.7);
      tri(hN, hCk, hT, pal.facetDeep, pal.wirePrimary, 0.8, 0.65);
      tri(bT, bMT, bB, pal.facetHighlight, pal.wirePrimary, 0.85, 0.5);
      tri(bMT, bMB, bB, pal.wireSecondary, pal.wirePrimary, 0.8, 0.5);
      tri(bMT, bTip, bMB, pal.wireSecondary, pal.wirePrimary, 0.85, 0.55);

      var eye = distort({ x: 6.6, y: -2.5 }, 0.55);
      ctx.beginPath(); ctx.arc(eye.x, eye.y, 1.55, 0, Math.PI * 2); ctx.fillStyle = pal.eyeFill; ctx.fill();
      ctx.beginPath(); ctx.arc(eye.x + 0.5, eye.y - 0.5, 0.45, 0, Math.PI * 2); ctx.fillStyle = pal.eyeGlint; ctx.fill();
      ctx.restore();

      drawWing(true);
      ctx.restore();
    }

    var rafId = 0;
    function render(now) {
      rafId = requestAnimationFrame(render);
      var dt = Math.min(0.05, Math.max(0.001, (now - lastFrameNow) * 0.001));
      lastFrameNow = now;
      var pal = theme === 'light' ? LIGHT_PALETTE : DARK_PALETTE;
      var elapsedSec = now * 0.001;
      var flightSec = Math.max(0, (now - flightStart) * 0.001);
      var mountSec = Math.max(0, (now - mountTime) * 0.001);

      var baseGrow = prefersReduced ? 1 : easeOutCubic(clamp(mountSec / 1.15, 0, 1));
      branchExpandLevel = lerp(branchExpandLevel, branchExpandTarget * baseGrow, 0.08);
      var growT = clamp(branchExpandLevel, 0.05, 1.3);
      var waveSec = Math.max(0, (now - waveStart) * 0.001);
      var clickWave = waveSec < 2.1 ? Math.exp(-waveSec * 1.45) * Math.sin(clamp(waveSec * 6, 0, Math.PI / 2)) : 0;
      var waveEnergy = Math.max(clickWave, hoverBird ? 0.16 : 0);

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      var pxShift = pointer.active ? (pointer.x / Math.max(width, 1) - 0.5) * 18 : 0;
      var pyShift = pointer.active ? (pointer.y / Math.max(height, 1) - 0.5) * 14 : 0;
      for (var mi = 0; mi < motes.length; mi++) {
        var m = motes[mi];
        if (!prefersReduced) {
          m.nx = (m.nx + m.vx * dt + 1) % 1;
          m.ny = (m.ny + m.vy * dt + 1) % 1;
        }
        var mx = m.nx * width - pxShift * m.depth;
        var my = m.ny * height - pyShift * m.depth;
        var tw = 0.65 + 0.35 * Math.sin(elapsedSec * 1.8 + m.phase);
        ctx.fillStyle = pal.moteColor;
        ctx.globalAlpha = m.alpha * tw * (theme === 'light' ? 0.52 : 0.85);
        ctx.fillRect(mx - m.size * 0.5, my - m.size * 0.5, m.size, m.size);
      }
      ctx.globalAlpha = 1;

      var geo = getBranchGeometry(Math.max(0.85, growT));
      var perchAnchor = { x: geo.perch.x, y: geo.perch.y };

      var entryDur = 0.85, hoverDur = 2.0, transitDur = 0.95, landDur = 0.55;
      var tHoverStart = entryDur, tTransitStart = entryDur + hoverDur, tLandStart = tTransitStart + transitDur, totalFlight = tLandStart + landDur;
      var birdX = perchAnchor.x, birdY = perchAnchor.y, facing = -1, bodyPitch = 0.02, wingFold = 1, wingPhase = 0, headTilt = 0, branchBounce = 0, isPerchedNow = false;
      var hoverBeside = { x: Math.min(width - 54 * geo.scale, hoverTarget.x + 68 * geo.scale), y: hoverTarget.y + 32 * geo.scale };
      var prePerch = { x: perchAnchor.x, y: perchAnchor.y - 16 * geo.scale };

      function notifyTouch(val) {
        if (targetTouched !== val) {
          targetTouched = val;
          if (onTargetTouch) onTargetTouch(val);
        }
      }

      if (flightSec < tHoverStart) {
        notifyTouch(false);
        var t1 = easeOutCubic(flightSec / entryDur);
        var p0 = { x: width * 0.96, y: Math.max(36, height * 0.1) };
        var p1 = { x: width * 0.72, y: Math.max(24, hoverBeside.y - 46) };
        var p2 = { x: hoverBeside.x + 70, y: hoverBeside.y - 18 };
        var pos1 = cubicBezier(p0, p1, p2, hoverBeside, t1);
        var next1 = cubicBezier(p0, p1, p2, hoverBeside, clamp(t1 + 0.03, 0, 1));
        birdX = pos1.x;
        birdY = pos1.y + Math.sin(flightSec * 14) * 2.5;
        facing = next1.x - pos1.x >= 0.05 ? 1 : -1;
        bodyPitch = clamp(((next1.y - pos1.y) / (Math.abs(next1.x - pos1.x) + 28)) * 0.32, -0.2, 0.2) * facing;
        wingFold = 0; wingPhase = flightSec * 48;
      } else if (flightSec < tTransitStart) {
        var ht = flightSec - tHoverStart;
        var tapWindow = clamp((ht - 0.4) / 0.55, 0, 1);
        var tapOffset = ht >= 0.4 && ht <= 0.95 ? Math.sin(tapWindow * Math.PI) * 14 * geo.scale : 0;
        if (ht >= 0.58) notifyTouch(true);
        birdX = hoverBeside.x - tapOffset + Math.sin(ht * 3.8) * 3.5;
        birdY = hoverBeside.y + Math.sin(ht * 7.6) * 2.8;
        facing = -1;
        bodyPitch = 0.04 + Math.sin(ht * 3.8) * 0.03;
        headTilt = 0.03 + Math.sin(ht * 4.5) * 0.025;
        wingFold = 0; wingPhase = flightSec * 46;
      } else if (flightSec < tLandStart) {
        notifyTouch(flightSec - tTransitStart < transitDur * 0.55);
        var t2 = easeInOutCubic((flightSec - tTransitStart) / transitDur);
        var q1 = { x: lerp(hoverBeside.x, prePerch.x, 0.35), y: Math.min(hoverBeside.y, prePerch.y) - 42 };
        var q2 = { x: lerp(hoverBeside.x, prePerch.x, 0.8), y: prePerch.y - 34 * geo.scale };
        var pos2 = cubicBezier(hoverBeside, q1, q2, prePerch, t2);
        var next2 = cubicBezier(hoverBeside, q1, q2, prePerch, clamp(t2 + 0.03, 0, 1));
        birdX = pos2.x;
        birdY = pos2.y + Math.sin(flightSec * 12) * (1 - t2 * 0.6) * 2.8;
        facing = t2 > 0.82 ? -1 : next2.x - pos2.x >= -0.05 ? 1 : -1;
        bodyPitch = clamp(((next2.y - pos2.y) / (Math.abs(next2.x - pos2.x) + 28)) * 0.32, -0.2, 0.2) * facing;
        wingFold = 0; wingPhase = flightSec * lerp(48, 30, t2);
      } else if (flightSec < totalFlight) {
        var t3 = easeOutCubic((flightSec - tLandStart) / landDur);
        birdX = perchAnchor.x; birdY = lerp(prePerch.y, perchAnchor.y, t3);
        facing = -1; bodyPitch = lerp(0.02, 0.04, t3); wingFold = easeInOutCubic(t3); wingPhase = flightSec * lerp(30, 5, t3);
        if (t3 > 0.55) {
          var bt = (t3 - 0.55) / 0.45;
          branchBounce = Math.sin(bt * Math.PI * 1.5) * Math.exp(-bt * 2.6) * 4.2;
        }
      } else {
        isPerchedNow = true;
        notifyTouch(false);
        var st = flightSec - totalFlight;
        var postB = st < 0.75 ? Math.sin(st * Math.PI * 3.2) * Math.exp(-st * 5) * 1.8 : 0;
        branchBounce = postB + clickWave * Math.sin(waveSec * 14) * 3.2;
        birdX = perchAnchor.x;
        birdY = perchAnchor.y + branchBounce * 0.85 + Math.sin(elapsedSec * 2.1) * 0.7;
        facing = -1;
        bodyPitch = 0.04 + Math.sin(elapsedSec * 1.4) * 0.015 - clickWave * 0.08;
        wingFold = 1;
        wingPhase = clickWave > 0.02 ? waveSec * 30 : 0;
        if (pointer.active) {
          headTilt = clamp(Math.atan2(pointer.y - (birdY - 30 * geo.scale), Math.abs(pointer.x - birdX) + 90) * 0.3, -0.18, 0.16);
        }
      }

      if (isPerchedNow) {
        var bw = Math.round(115 * geo.scale), bh = Math.round(76 * geo.scale);
        hitbox.style.display = 'block';
        hitbox.style.width = bw + 'px';
        hitbox.style.height = bh + 'px';
        hitbox.style.left = Math.round(birdX - bw * 0.5) + 'px';
        hitbox.style.top = Math.round(birdY - bh * 0.78) + 'px';
      } else {
        hitbox.style.display = 'none';
      }

      if (now - lastTrailTime > 26 && !isPerchedNow) {
        lastTrailTime = now;
        trail.push({ x: birdX - facing * 14 * geo.scale, y: birdY - 16 * geo.scale, life: 1, size: 1.9 });
        if (trail.length > 32) trail.shift();
      }
      for (var ti = trail.length - 1; ti >= 0; ti--) {
        var tp = trail[ti];
        tp.life -= 0.028;
        if (tp.life <= 0) { trail.splice(ti, 1); continue; }
        ctx.save(); ctx.globalAlpha = tp.life * 0.65; ctx.fillStyle = pal.trailColor;
        ctx.beginPath(); ctx.arc(tp.x, tp.y, tp.size * tp.life, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }

      drawBranch(geo, branchBounce, pal, elapsedSec, clamp(growT, 0, 1), clickWave);
      drawBird(birdX, birdY, geo.scale, facing, bodyPitch, wingPhase, wingFold, headTilt, pal, waveSec, waveEnergy);
      ctx.restore();
    }

    rafId = requestAnimationFrame(render);

    return {
      setTheme: function (nextTheme) { theme = nextTheme === 'dark' ? 'dark' : 'light'; },
      replay: function () { flightStart = performance.now(); },
      destroy: function () {
        cancelAnimationFrame(rafId);
        ro.disconnect();
        global.removeEventListener('pointermove', onPointerMove);
        canvas.remove();
        hitbox.remove();
      },
    };
  }

  global.createCyberHummingbird = createCyberHummingbird;
})(window);
