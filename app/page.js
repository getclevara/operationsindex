"use client";

import { useState, useCallback, useEffect, useRef } from "react";

/* ═══════════════════════════════════════════════════════════════
   DESIGN SYSTEM — Cinematic dark, warm metallics
   ═══════════════════════════════════════════════════════════════ */

const C = {
  void: "#07090F",
  surface: "rgba(12, 16, 26, 0.82)",
  surfaceSolid: "#0C101A",
  glass: "rgba(255,255,255,0.04)",
  glassBorder: "rgba(255,255,255,0.07)",
  text: "#E8E6E1",
  textSec: "#A0A0A0",
  textMuted: "#666",
  textFaint: "#444",
  gold: "#E8A838",
  goldSoft: "rgba(232,168,56,0.12)",
  goldDim: "#C4882A",
  accent: "#4ECDC4",
  accentSoft: "rgba(78,205,196,0.1)",
  rule: "rgba(255,255,255,0.08)",
  ruleFaint: "rgba(255,255,255,0.04)",
};

const DIM_COLORS = {
  decisions: "#E8A838",
  assets: "#4ECDC4",
  tasks: "#5B8DEF",
  documents: "#A78BFA",
  collaboration: "#4ADE80",
  security: "#FF8A80",
};

const DIM_COLORS_DIM = {
  decisions: "#B8862A",
  assets: "#3AA39C",
  tasks: "#4570BF",
  documents: "#8568CC",
  collaboration: "#38B065",
  security: "#CC6E66",
};

const sans = "'DM Sans', sans-serif";
const editorial = "'Cormorant', serif";
const mono = "'JetBrains Mono', monospace";

/* ═══════════════════════════════════════════════════════════════
   DIMENSION DATA
   ═══════════════════════════════════════════════════════════════ */

const DIMS = [
  { id: "decisions", name: "Decisions & Approvals", icon: "\u2696\uFE0F",
    q: "When a significant financial decision needs multiple approvals from people in different cities, what does that process look like?",
    opts: [
      { text: "Phone calls and emails. We track who\u2019s approved in our heads or on paper. Sometimes things fall through.", score: 1 },
      { text: "Email chains with spreadsheet tracking. Lots of follow-up calls. Usually takes days to close.", score: 2 },
      { text: "We use shared docs or basic forms. Better than email, but reminders and tracking are still on us.", score: 3 },
      { text: "Dedicated approval system with mobile access, automatic routing, and full audit trails.", score: 4 },
    ] },
  { id: "assets", name: "Assets & Entities", icon: "\uD83C\uDFDB\uFE0F",
    q: "How does your team maintain a complete picture of every entity, property, vehicle, and asset under management?",
    opts: [
      { text: "Mostly in people\u2019s heads and scattered files. When someone asks, we compile from memory.", score: 1 },
      { text: "Spreadsheets per category. Updated manually. Probably not all current.", score: 2 },
      { text: "A few different systems for different asset types. No single source of truth.", score: 3 },
      { text: "One integrated platform linking all entities, assets, contacts, and related decisions.", score: 4 },
    ] },
  { id: "tasks", name: "Task Coordination", icon: "\uD83D\uDCCB",
    q: "When something breaks at a property or an urgent operational task comes in at 7pm on a Friday, how does your team handle it?",
    opts: [
      { text: "Someone calls or texts. It gets handled, but documentation happens Monday \u2014 if at all.", score: 1 },
      { text: "An email goes out. People respond when they can. We piece it together after the fact.", score: 2 },
      { text: "Logged in a project tool, but spending approvals and contractor coordination happen separately.", score: 3 },
      { text: "Mobile reporting, auto-routed to the right vendor, approval in-app, tracked to resolution.", score: 4 },
    ] },
  { id: "documents", name: "Document Management", icon: "\uD83D\uDCC1",
    q: "If an estate attorney called right now needing the current trust amendment, related board resolution, and a property appraisal \u2014 how quickly could your team deliver?",
    opts: [
      { text: "We\u2019d dig through cabinets, email attachments, and shared drives. Hours, minimum. Possibly a day.", score: 1 },
      { text: "Our cloud storage is organized enough, but finding the right version takes 30\u201345 minutes.", score: 2 },
      { text: "We can find things fairly quickly, but sharing with external parties means downloading and emailing.", score: 3 },
      { text: "Generate a secure link with scoped permissions. She has everything in two minutes.", score: 4 },
    ] },
  { id: "collaboration", name: "Stakeholder Visibility", icon: "\uD83D\uDD2D",
    q: "The family patriarch calls between flights: \u201cWhat\u2019s happening across all our properties, what decisions are pending, anything I should know?\u201d What happens next?",
    opts: [
      { text: "We scramble to call team members and compile a verbal summary. Things get missed. It\u2019s stressful.", score: 1 },
      { text: "We pull from spreadsheets, cross-reference project lists, and call back in 30 minutes.", score: 2 },
      { text: "Most info is accessible but across multiple systems. A decent update takes about 10 minutes.", score: 3 },
      { text: "We pull up a live dashboard on our phone and walk through everything in real time.", score: 4 },
    ] },
  { id: "security", name: "Continuity & Security", icon: "\uD83D\uDD10",
    q: "Your longest-tenured operations manager gives two weeks notice. She\u2019s managed vendor relationships for eight years and handles most recurring obligations from memory. What happens?",
    opts: [
      { text: "Quiet panic. Most of what she knows isn\u2019t written down. The next six months will be recovery mode.", score: 1 },
      { text: "Intensive brain-dump sessions. We\u2019ll capture the big things but expect significant gaps and dropped balls.", score: 2 },
      { text: "Core processes are documented, but the nuance \u2014 relationships, unwritten rules \u2014 will take months to rebuild.", score: 3 },
      { text: "Everything is in the system. The new person picks up where she left off within a week.", score: 4 },
    ] },
];

/* ═══════════════════════════════════════════════════════════════
   CONSTELLATION ENGINE — Canvas-based network visualization
   ═══════════════════════════════════════════════════════════════ */

function Constellation({ answers, phase, optimized }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    nodes: [],
    particles: [],
    clusters: {},
    width: 0,
    height: 0,
    time: 0,
    initialized: false,
  });
  const rafRef = useRef(null);
  const phaseRef = useRef(phase);

  // Keep phase ref current
  useEffect(() => {
    phaseRef.current = phase;
    // Reposition clusters when entering results (constellation goes full-viewport)
    const st = stateRef.current;
    if (phase === "results" && st.initialized) {
      Object.entries(st.clusters).forEach(([dimId]) => {
        const dimIdx = DIMS.findIndex(d => d.id === dimId);
        const center = getClusterCenter(dimIdx, st.width, st.height);
        st.clusters[dimId].cx = center.x;
        st.clusters[dimId].cy = center.y;
        const cl = st.clusters[dimId];
        const spread = (5 - cl.score) * 55 + 25;
        cl.nodeIndices.forEach((ni, i) => {
          const a = (i / cl.nodeIndices.length) * Math.PI * 2 + dimIdx;
          const d = spread * (0.3 + 0.7 * ((i * 7 + 3) % 10) / 10);
          const stray = cl.score <= 2 ? (((i * 13 + 5) % 10) * 4) : 0;
          st.nodes[ni].tx = center.x + Math.cos(a) * (d + stray);
          st.nodes[ni].ty = center.y + Math.sin(a) * (d + stray);
        });
      });
    }
  }, [phase]);

  // Initialize particles
  const initParticles = useCallback((w, h) => {
    const particles = [];
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.2 + 0.3,
        alpha: Math.random() * 0.25 + 0.05,
        speed: Math.random() * 0.15 + 0.02,
        angle: Math.random() * Math.PI * 2,
        drift: Math.random() * 0.003 + 0.001,
      });
    }
    return particles;
  }, []);

  // Compute cluster center positions — right-side during assessment, centered during results
  const getClusterCenter = useCallback((dimIdx, w, h) => {
    const isResults = phaseRef.current === "results";
    let cx, cy, radius;
    if (isResults) {
      // Full viewport — center the constellation
      cx = w * 0.5;
      cy = h * 0.48;
      radius = Math.min(w, h) * 0.24;
    } else {
      // Assessment — push right to avoid the question panel
      const panelWidth = 540;
      const rightZoneW = w - panelWidth;
      cx = panelWidth + rightZoneW * 0.5;
      cy = h * 0.5;
      radius = Math.min(rightZoneW, h) * 0.28;
    }
    const angle = (dimIdx / 6) * Math.PI * 2 - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
    };
  }, []);

  // Add or update a cluster
  const updateCluster = useCallback((dimId, score, w, h) => {
    const st = stateRef.current;
    const dimIdx = DIMS.findIndex(d => d.id === dimId);
    const center = getClusterCenter(dimIdx, w, h);
    const color = DIM_COLORS[dimId];
    const colorDim = DIM_COLORS_DIM[dimId];
    const spread = (5 - score) * 55 + 25; // Match restoreAll spread

    if (st.clusters[dimId]) {
      st.clusters[dimId].score = score;
      st.clusters[dimId].cx = center.x;
      st.clusters[dimId].cy = center.y;
      st.clusters[dimId].nodeIndices.forEach((ni, i) => {
        const a = (i / st.clusters[dimId].nodeIndices.length) * Math.PI * 2 + dimIdx;
        const d = spread * (0.3 + Math.random() * 0.7);
        const stray = score <= 2 ? (Math.random() * 40) : 0;
        st.nodes[ni].tx = center.x + Math.cos(a) * (d + stray);
        st.nodes[ni].ty = center.y + Math.sin(a) * (d + stray);
        st.nodes[ni].targetColor = score <= 1.5 ? "#FF4F3B" : score <= 2.5 ? "#E8A838" : color;
      });
    } else {
      const nodeCount = 12; // More nodes = denser constellation
      const nodeIndices = [];

      for (let i = 0; i < nodeCount; i++) {
        const a = (i / nodeCount) * Math.PI * 2 + dimIdx;
        const d = spread * (0.3 + Math.random() * 0.7);
        const stray = score <= 2 ? (Math.random() * 40) : 0;
        const isAnchor = i === 0;
        const idx = st.nodes.length;
        nodeIndices.push(idx);
        st.nodes.push({
          x: center.x + (Math.random() - 0.5) * 400,
          y: center.y + (Math.random() - 0.5) * 400,
          vx: 0, vy: 0,
          tx: center.x + Math.cos(a) * (d + stray),
          ty: center.y + Math.sin(a) * (d + stray),
          r: isAnchor ? 5 : 2 + Math.random() * 3,
          targetR: isAnchor ? 5 : 2 + Math.random() * 3,
          color: color,
          targetColor: score <= 1.5 ? "#FF4F3B" : score <= 2.5 ? "#E8A838" : color,
          alpha: 0,
          targetAlpha: isAnchor ? 0.95 : 0.5 + Math.random() * 0.4,
          cluster: dimId,
          born: Date.now(),
          springK: 0.006,
        });
      }
      st.clusters[dimId] = { id: dimId, cx: center.x, cy: center.y, score, color, colorDim, nodeIndices, label: DIMS[dimIdx].name };
    }
  }, [getClusterCenter]);

  // Optimize all clusters — DRAMATIC tightening + color shift
  const optimizeAll = useCallback(() => {
    const st = stateRef.current;
    Object.values(st.clusters).forEach(cl => {
      cl.nodeIndices.forEach((ni, i) => {
        const a = (i / cl.nodeIndices.length) * Math.PI * 2;
        const d = 12 + (i % 3) * 4; // Very tight geometric circle
        st.nodes[ni].tx = cl.cx + Math.cos(a) * d;
        st.nodes[ni].ty = cl.cy + Math.sin(a) * d;
        st.nodes[ni].targetColor = "#4ECDC4"; // All shift to calm teal
        st.nodes[ni].targetR = i === 0 ? 4 : 2.5; // Uniform sizes
        st.nodes[ni].springK = 0.025; // Snap fast
      });
    });
  }, []);

  // Restore to current scores — DRAMATIC scatter + warning colors
  const restoreAll = useCallback(() => {
    const st = stateRef.current;
    Object.values(st.clusters).forEach(cl => {
      // Low scores = huge scatter. Score 1 = 200px spread, score 4 = 30px
      const spread = (5 - cl.score) * 55 + 25;
      cl.nodeIndices.forEach((ni, i) => {
        const dimIdx = DIMS.findIndex(d => d.id === cl.id);
        const a = (i / cl.nodeIndices.length) * Math.PI * 2 + dimIdx;
        const d = spread * (0.3 + Math.random() * 0.7);
        // Add extra stray nodes for low scores
        const stray = cl.score <= 2 ? (Math.random() * 40) : 0;
        st.nodes[ni].tx = cl.cx + Math.cos(a) * (d + stray);
        st.nodes[ni].ty = cl.cy + Math.sin(a) * (d + stray);
        // Color: red/orange for scores 1-2, warm for 3, dimension color for 4
        st.nodes[ni].targetColor = cl.score <= 1.5 ? "#FF4F3B" : cl.score <= 2.5 ? "#E8A838" : cl.color;
        st.nodes[ni].targetR = i === 0 ? 5 : 2 + Math.random() * 3; // Irregular sizes
        st.nodes[ni].springK = 0.018; // Medium speed
      });
    });
  }, []);

  // React to optimized toggle
  useEffect(() => {
    if (optimized) optimizeAll();
    else restoreAll();
  }, [optimized, optimizeAll, restoreAll]);

  // React to answer changes
  useEffect(() => {
    const st = stateRef.current;
    if (!st.initialized) return;
    Object.entries(answers).forEach(([dimId, score]) => {
      updateCluster(dimId, score, st.width, st.height);
    });
  }, [answers, updateCluster]);

  // Canvas setup and animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const st = stateRef.current;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      st.width = w;
      st.height = h;

      if (!st.initialized) {
        st.particles = initParticles(w, h);
        st.initialized = true;
      }

      // Recalc cluster centers on resize
      Object.entries(st.clusters).forEach(([dimId]) => {
        const dimIdx = DIMS.findIndex(d => d.id === dimId);
        const center = getClusterCenter(dimIdx, w, h);
        st.clusters[dimId].cx = center.x;
        st.clusters[dimId].cy = center.y;
      });
    };

    resize();
    window.addEventListener("resize", resize);

    const lerpColor = (a, b, t) => {
      const pa = [parseInt(a.slice(1,3),16), parseInt(a.slice(3,5),16), parseInt(a.slice(5,7),16)];
      const pb = [parseInt(b.slice(1,3),16), parseInt(b.slice(3,5),16), parseInt(b.slice(5,7),16)];
      const r = Math.round(pa[0] + (pb[0]-pa[0]) * t);
      const g = Math.round(pa[1] + (pb[1]-pa[1]) * t);
      const bl = Math.round(pa[2] + (pb[2]-pa[2]) * t);
      return "#" + [r,g,bl].map(v => v.toString(16).padStart(2,"0")).join("");
    };

    const animate = () => {
      const w = st.width, h = st.height;
      st.time++;

      // Background
      const grad = ctx.createRadialGradient(w*0.5, h*0.5, 0, w*0.5, h*0.5, Math.max(w,h)*0.7);
      grad.addColorStop(0, "#0D1220");
      grad.addColorStop(1, "#07090F");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Particles
      st.particles.forEach(p => {
        p.angle += p.drift;
        p.x += Math.cos(p.angle) * p.speed;
        p.y += Math.sin(p.angle) * p.speed;
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;
        const twinkle = 0.6 + Math.sin(st.time * 0.02 + p.x * 0.01) * 0.4;
        ctx.globalAlpha = p.alpha * twinkle;
        ctx.fillStyle = "#C8C8D0";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // Physics update
      const nodes = st.nodes;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        // Fade in
        n.alpha += (n.targetAlpha - n.alpha) * 0.04;
        // Radius lerp
        if (n.targetR && n.r !== n.targetR) {
          n.r += (n.targetR - n.r) * 0.06;
        }
        // Color lerp — faster for dramatic toggle
        if (n.targetColor && n.color !== n.targetColor) {
          n.color = lerpColor(n.color, n.targetColor, 0.07);
        }
        // Spring to target — per-node spring strength
        const springK = n.springK || 0.006;
        const dx = n.tx - n.x, dy = n.ty - n.y;
        n.vx += dx * springK;
        n.vy += dy * springK;
        // Repulsion
        for (let j = i + 1; j < nodes.length; j++) {
          const o = nodes[j];
          const rx = n.x - o.x, ry = n.y - o.y;
          const d2 = rx*rx + ry*ry;
          if (d2 < 2500 && d2 > 0.1) {
            const f = 0.3 / d2;
            const dist = Math.sqrt(d2);
            n.vx += (rx/dist) * f;
            n.vy += (ry/dist) * f;
            o.vx -= (rx/dist) * f;
            o.vy -= (ry/dist) * f;
          }
        }
        // Jitter
        n.vx += (Math.random() - 0.5) * 0.08;
        n.vy += (Math.random() - 0.5) * 0.08;
        // Damping
        n.vx *= 0.93;
        n.vy *= 0.93;
        n.x += n.vx;
        n.y += n.vy;
      }

      // Draw connections within clusters
      Object.values(st.clusters).forEach(cl => {
        const idxs = cl.nodeIndices;
        for (let i = 0; i < idxs.length; i++) {
          for (let j = i + 1; j < idxs.length; j++) {
            const a = nodes[idxs[i]], b = nodes[idxs[j]];
            const dist = Math.sqrt((a.x-b.x)**2 + (a.y-b.y)**2);
            if (dist < 260) {
              const alpha = Math.max(0, (1 - dist/260)) * 0.18 * Math.min(a.alpha, b.alpha);
              ctx.globalAlpha = alpha;
              ctx.strokeStyle = a.color;
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      });

      // Cross-cluster connections
      const clKeys = Object.keys(st.clusters);
      for (let i = 0; i < clKeys.length; i++) {
        for (let j = i + 1; j < clKeys.length; j++) {
          const ca = st.clusters[clKeys[i]], cb = st.clusters[clKeys[j]];
          const na = nodes[ca.nodeIndices[0]], nb = nodes[cb.nodeIndices[0]];
          if (na && nb) {
            const dist = Math.sqrt((na.x-nb.x)**2 + (na.y-nb.y)**2);
            const alpha = Math.max(0, (1 - dist / 400)) * 0.04;
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = "#5A6070";
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(na.x, na.y);
            ctx.lineTo(nb.x, nb.y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      nodes.forEach(n => {
        if (n.alpha < 0.01) return;
        ctx.globalAlpha = n.alpha;
        ctx.shadowBlur = 20;
        ctx.shadowColor = n.color;
        ctx.fillStyle = n.color;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
        // Extra glow ring for anchor nodes
        if (n.r > 3.5) {
          ctx.globalAlpha = n.alpha * 0.15;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      });

      // Cluster labels
      Object.values(st.clusters).forEach(cl => {
        const avgAlpha = cl.nodeIndices.reduce((s, i) => s + nodes[i].alpha, 0) / cl.nodeIndices.length;
        if (avgAlpha < 0.1) return;
        ctx.globalAlpha = avgAlpha * 0.5;
        ctx.fillStyle = cl.color;
        ctx.font = "500 10px 'DM Sans', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(cl.label.toUpperCase(), cl.cx, cl.cy + Math.min(...cl.nodeIndices.map(i => nodes[i].ty - cl.cy)) - 20);
      });

      ctx.globalAlpha = 1;
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [initParticles, getClusterCenter]);

  return (
    <canvas ref={canvasRef} style={{
      position: "fixed", top: 0, left: 0, width: "100%", height: "100%", zIndex: 1,
    }} />
  );
}

/* ═══════════════════════════════════════════════════════════════
   SHUFFLE — seeded per dimension so order is consistent per
   session but not always best-at-bottom
   ═══════════════════════════════════════════════════════════════ */

function seededShuffle(arr, seed) {
  const shuffled = [...arr];
  let s = seed;
  for (let i = shuffled.length - 1; i > 0; i--) {
    s = (s * 16807 + 0) % 2147483647;
    const j = s % (i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function hashStr(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = ((h << 5) - h) + str.charCodeAt(i);
  return Math.abs(h);
}

/* ═══════════════════════════════════════════════════════════════
   GLASS PANEL
   ═══════════════════════════════════════════════════════════════ */

function Panel({ children, style, wide }) {
  return (
    <div style={{
      background: C.surface,
      backdropFilter: "blur(24px)",
      WebkitBackdropFilter: "blur(24px)",
      border: "1px solid " + C.glassBorder,
      borderRadius: "14px",
      padding: wide ? "36px 40px" : "32px 32px",
      ...style,
    }}>{children}</div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════ */

export default function OpsIndex() {
  const [phase, setPhase] = useState("intro");
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [optimized, setOptimized] = useState(false);
  const [fade, setFade] = useState(true);

  const go = useCallback((next) => {
    setFade(false);
    setTimeout(() => { setPhase(next); setFade(true); window.scrollTo({ top: 0 }); }, 260);
  }, []);

  const handleAnswer = (dimId, score) => {
    setAnswers(prev => ({ ...prev, [dimId]: score }));
    setTimeout(() => {
      setFade(false);
      setTimeout(() => {
        if (qIdx < DIMS.length - 1) setQIdx(qIdx + 1);
        else {
          // Calc results
          const scores = { ...answers, [dimId]: score };
          const avg = Object.values(scores).reduce((a,b) => a+b, 0) / Object.keys(scores).length;
          const sorted = DIMS.map(d => ({ ...d, score: scores[d.id] || 2 })).sort((a,b) => a.score - b.score);
          const weakest = sorted.slice(0, 3);
          const hours = Math.round((4.5 - avg) * 8.5 * 10) / 10;
          const annualHrs = Math.round(hours * 50);
          setResults({ scores, avg, weakest, hours, annualHrs, annualCost: annualHrs * 85 });
          setPhase("results");
        }
        setFade(true);
      }, 200);
    }, 100);
  };

  const goBack = () => {
    if (qIdx > 0) { setFade(false); setTimeout(() => { setQIdx(qIdx - 1); setFade(true); }, 200); }
  };

  const restart = () => {
    setAnswers({}); setResults(null); setQIdx(0); setOptimized(false); go("intro");
  };

  const answerMap = {};
  Object.entries(answers).forEach(([k, v]) => { answerMap[k] = v; });

  /* ═══════════════ INTRO ═══════════════ */
  if (phase === "intro") return (
    <div style={{ minHeight: "100vh", position: "relative", fontFamily: sans, color: C.text }}>
      <Constellation answers={answerMap} phase="intro" optimized={false} />
      <div style={{ position: "relative", zIndex: 10, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 28px", opacity: fade ? 1 : 0, transition: "opacity 0.26s" }}>
        <div style={{ maxWidth: "560px", textAlign: "center" }}>
          {/* Way2B1 authority badge */}
          <div className="fade-up" style={{ display: "inline-flex", alignItems: "center", gap: "10px", padding: "8px 18px", background: C.glass, border: "1px solid " + C.glassBorder, borderRadius: "40px", marginBottom: "36px" }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="1" y="1" width="16" height="16" rx="4" stroke={C.gold} strokeWidth="1.2"/><path d="M5 9l3 3 5-5" stroke={C.gold} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "2px", color: C.gold }}>WAY2B1</span>
            <span style={{ width: "1px", height: "12px", background: C.rule }} />
            <span style={{ fontSize: "11px", letterSpacing: "0.5px", color: C.textMuted }}>Operations Index</span>
          </div>

          <h1 className="fade-up-1" style={{ fontFamily: editorial, fontSize: "clamp(32px, 5.5vw, 50px)", fontWeight: 400, lineHeight: 1.18, color: C.text, margin: "0 0 24px" }}>
            How much complexity is hiding in your family office?
          </h1>

          <p className="fade-up-2" style={{ fontSize: "16px", lineHeight: 1.75, color: C.textSec, margin: "0 0 10px", maxWidth: "460px", marginLeft: "auto", marginRight: "auto" }}>
            Answer six real operational scenarios and watch your results take shape as a living constellation &mdash; each cluster is a dimension of your operations, and how they connect reveals what&apos;s working and what&apos;s costing you.
          </p>
          <p className="fade-up-2" style={{ fontSize: "14px", color: C.textMuted, margin: "0 0 40px" }}>
            Three minutes. No login. Free diagnostic report.
          </p>

          <div className="fade-up-3">
            <button onClick={() => go("assessment")} style={{
              background: C.gold, color: C.void, border: "none",
              padding: "15px 36px", borderRadius: "8px", fontSize: "14px",
              fontFamily: sans, fontWeight: 700, letterSpacing: "0.3px",
              display: "inline-flex", alignItems: "center", gap: "10px",
              transition: "transform 0.2s, box-shadow 0.2s",
              boxShadow: "0 0 30px rgba(232,168,56,0.2)",
            }}>
              Start the diagnostic
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
            </button>
          </div>

          {/* Dimension legend */}
          <div className="fade-up-4" style={{ marginTop: "56px", display: "flex", justifyContent: "center", gap: "24px", flexWrap: "wrap" }}>
            {DIMS.map(d => (
              <div key={d.id} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: DIM_COLORS[d.id], boxShadow: "0 0 4px " + DIM_COLORS[d.id] }} />
                <span style={{ fontSize: "11px", color: C.textMuted }}>{d.name}</span>
              </div>
            ))}
          </div>

          {/* Industry credibility line */}
          <p className="fade-up-4" style={{ marginTop: "48px", fontSize: "13px", color: C.textFaint, lineHeight: 1.6, fontFamily: editorial, fontStyle: "italic" }}>
            57% of family offices still run on spreadsheets. With the number of single-family offices projected to reach 10,720 by 2030, operational maturity is no longer optional.
          </p>

          <p style={{ marginTop: "36px", fontSize: "11px", color: C.textFaint }}>
            Growth strategy prototype &middot; Way2B1 Head of Growth
          </p>
        </div>
      </div>
    </div>
  );

  /* ═══════════════ ASSESSMENT ═══════════════ */
  if (phase === "assessment") {
    const dim = DIMS[qIdx];
    const shuffledOpts = seededShuffle(dim.opts, hashStr(dim.id));
    return (
      <div style={{ minHeight: "100vh", position: "relative", fontFamily: sans, color: C.text }}>
        <Constellation answers={answerMap} phase="assessment" optimized={false} />
        <div style={{ position: "relative", zIndex: 10, minHeight: "100vh", display: "flex", alignItems: "center", padding: "40px 28px", opacity: fade ? 1 : 0, transition: "opacity 0.22s" }}>
          <div style={{ maxWidth: "480px" }}>
            {/* Progress */}
            <div style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "36px" }}>
              {qIdx > 0 && <button onClick={goBack} style={{ background: "none", border: "none", color: C.textMuted, fontSize: "13px", fontFamily: sans, padding: 0 }}>&larr;</button>}
              <div style={{ display: "flex", gap: "5px" }}>
                {DIMS.map((d, i) => (
                  <div key={d.id} style={{
                    width: i === qIdx ? "20px" : "6px", height: "6px", borderRadius: "3px",
                    background: i < qIdx ? DIM_COLORS[DIMS[i].id] : i === qIdx ? C.gold : C.textFaint,
                    transition: "all 0.3s",
                  }} />
                ))}
              </div>
              <span style={{ fontFamily: mono, fontSize: "11px", color: C.textFaint, marginLeft: "auto" }}>{qIdx + 1}/{DIMS.length}</span>
            </div>

            <Panel>
              {/* Dimension indicator */}
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: DIM_COLORS[dim.id], boxShadow: "0 0 8px " + DIM_COLORS[dim.id] }} />
                <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: DIM_COLORS[dim.id] }}>{dim.name}</span>
              </div>

              <p style={{ fontFamily: editorial, fontSize: "21px", lineHeight: 1.5, color: C.text, margin: "12px 0 24px", fontWeight: 400 }}>{dim.q}</p>

              <div style={{ fontSize: "11px", color: C.textMuted, marginBottom: "14px" }}>Select the option closest to your current reality:</div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                {shuffledOpts.map((opt, i) => {
                  const sel = answers[dim.id] === opt.score;
                  return (
                    <button key={i} onClick={() => handleAnswer(dim.id, opt.score)} style={{
                      background: sel ? (DIM_COLORS[dim.id] + "14") : C.glass,
                      border: sel ? ("1px solid " + DIM_COLORS[dim.id] + "44") : "1px solid " + C.glassBorder,
                      textAlign: "left",
                      padding: "14px 16px",
                      borderRadius: "8px",
                      cursor: "pointer", fontFamily: sans, fontSize: "14px",
                      color: sel ? C.text : C.textSec, lineHeight: 1.6,
                      transition: "all 0.15s",
                      display: "flex", alignItems: "flex-start", gap: "12px",
                    }}>
                      <div style={{
                        width: "18px", height: "18px", borderRadius: "50%", flexShrink: 0, marginTop: "3px",
                        border: sel ? "none" : "1.5px solid " + C.textFaint,
                        background: sel ? DIM_COLORS[dim.id] : "transparent",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        transition: "all 0.15s",
                      }}>
                        {sel && <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke={C.void} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 5l2.5 2.5L8 3.5"/></svg>}
                      </div>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            </Panel>

            {/* Constellation hint */}
            {qIdx > 0 && <div style={{ marginTop: "20px", display: "flex", alignItems: "center", gap: "8px", opacity: 0.5 }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke={C.textMuted} strokeWidth="1.2"><circle cx="7" cy="7" r="5.5"/><circle cx="5" cy="6" r="1" fill={C.textMuted} stroke="none"/><circle cx="9" cy="6" r="1" fill={C.textMuted} stroke="none"/><circle cx="7" cy="9.5" r="0.5" fill={C.textMuted} stroke="none"/></svg>
              <span style={{ fontSize: "11px", color: C.textMuted, fontFamily: sans }}>Your constellation is building behind this panel &mdash; watch it grow.</span>
            </div>}
          </div>
        </div>
      </div>
    );
  }

  /* ═══════════════ RESULTS ═══════════════ */
  if (phase === "results" && results) {
    const { scores, avg, weakest, hours, annualHrs, annualCost } = results;
    const matLabel = avg <= 1.5 ? "Reactive" : avg <= 2.5 ? "Developing" : avg <= 3 ? "Structured" : "Optimized";

    return (
      <div style={{ minHeight: "100vh", position: "relative", fontFamily: sans, color: C.text }}>
        <Constellation answers={answerMap} phase="results" optimized={optimized} />

        {/* ═══ HERO: Score + constellation viewport ═══ */}
        <div style={{ position: "relative", zIndex: 10, minHeight: "75vh", display: "flex", flexDirection: "column", opacity: fade ? 1 : 0, transition: "opacity 0.26s" }}>

          {/* Nav bar */}
          <div style={{ padding: "28px 32px 0", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "2.5px", color: C.gold, textTransform: "uppercase" }}>Operations Index</span>
            <button onClick={restart} style={{ background: "none", border: "none", fontSize: "12px", color: C.textMuted, fontFamily: sans }}>Retake</button>
          </div>

          {/* Score + toggle — floats over visible constellation */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px 28px", textAlign: "center" }}>
            <div className="fade-up" style={{ marginBottom: "12px" }}>
              <div style={{ fontFamily: editorial, fontSize: "clamp(64px, 12vw, 100px)", fontWeight: 400, color: C.text, lineHeight: 1 }}>{avg.toFixed(1)}</div>
              <div style={{ fontSize: "14px", color: C.textSec, marginTop: "8px" }}>out of 4.0 &mdash; <span style={{ color: C.gold }}>{matLabel}</span></div>
            </div>

            {/* Dimension pips — inline summary */}
            <div className="fade-up-1" style={{ display: "flex", gap: "16px", flexWrap: "wrap", justifyContent: "center", marginBottom: "28px" }}>
              {DIMS.map(d => {
                const s = scores[d.id] || 2;
                return (
                  <div key={d.id} style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: DIM_COLORS[d.id], boxShadow: "0 0 6px " + DIM_COLORS[d.id] }} />
                    <span style={{ fontSize: "12px", color: C.textSec }}>{d.name.split(" ")[0]}</span>
                    <span style={{ fontFamily: mono, fontSize: "12px", color: DIM_COLORS[d.id] }}>{s}</span>
                  </div>
                );
              })}
            </div>

            {/* Toggle — the centerpiece moment */}
            <div className="fade-up-2" style={{ padding: "20px 28px", background: C.surface, backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)", border: "1px solid " + C.glassBorder, borderRadius: "12px", maxWidth: "420px" }}>
              <p style={{ fontSize: "14px", color: C.textSec, marginBottom: "14px", lineHeight: 1.6 }}>
                {optimized
                  ? "This is what optimized operations look like. Every node calm. Every cluster tight. Toggle back to compare."
                  : "The scattered nodes around you are your current operational shape. Hit the button and watch everything reorganize."
                }
              </p>
              <button onClick={() => setOptimized(!optimized)} style={{
                background: optimized ? C.accentSoft : C.goldSoft,
                color: optimized ? C.accent : C.gold,
                border: "1px solid " + (optimized ? C.accent + "44" : C.gold + "44"),
                padding: "11px 28px", borderRadius: "8px", fontSize: "13px",
                fontFamily: sans, fontWeight: 600,
                transition: "all 0.3s",
              }}>
                {optimized ? "\u2190 Show my current state" : "See what\u2019s possible \u2192"}
              </button>
            </div>
          </div>
        </div>

        {/* ═══ DETAILED REPORT — below the fold ═══ */}
        <div style={{ position: "relative", zIndex: 10, padding: "0 28px 100px" }}>
          <div style={{ maxWidth: "800px", margin: "0 auto" }}>

            {/* Dimension detail grid */}
            <Panel wide style={{ marginBottom: "20px" }}>
              <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: C.textMuted, marginBottom: "20px" }}>Dimension Breakdown</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px" }}>
                {DIMS.map(d => {
                  const s = scores[d.id] || 2;
                  return (
                    <div key={d.id} style={{ padding: "16px", background: C.ruleFaint, borderRadius: "10px", borderLeft: "3px solid " + DIM_COLORS[d.id] }}>
                      <div style={{ fontSize: "11px", color: DIM_COLORS[d.id], fontWeight: 600, marginBottom: "4px" }}>{d.name}</div>
                      <div style={{ fontFamily: editorial, fontSize: "28px", color: C.text }}>{s}</div>
                      <div style={{ fontSize: "11px", color: C.textMuted }}>of 4</div>
                    </div>
                  );
                })}
              </div>
            </Panel>

            {/* Cost projection */}
            <Panel wide style={{ marginBottom: "20px" }}>
              <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: C.gold, marginBottom: "16px" }}>The Cost of the Gap</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1px", background: C.rule, borderRadius: "10px", overflow: "hidden", marginBottom: "20px" }}>
                {[
                  { label: "Weekly hours lost", value: hours.toFixed(1) },
                  { label: "Annual hours lost", value: annualHrs.toLocaleString() },
                  { label: "Annual cost", value: "$" + (annualCost / 1000).toFixed(0) + "K" },
                ].map((s, i) => (
                  <div key={i} style={{ background: C.surfaceSolid, padding: "20px", textAlign: "center" }}>
                    <div style={{ fontFamily: mono, fontSize: "10px", color: C.textMuted, textTransform: "uppercase", letterSpacing: "1px", marginBottom: "6px" }}>{s.label}</div>
                    <div style={{ fontFamily: editorial, fontSize: "30px", color: i === 2 ? C.gold : C.text }}>{s.value}</div>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: "12px", color: C.textMuted, lineHeight: 1.6, textAlign: "center" }}>
                Based on industry benchmarks: 73% decision cycle reduction, 4x information retrieval, 80% documentation time savings. Blended rate $85/hr.
              </p>
            </Panel>

            {/* Priority areas */}
            <Panel wide style={{ marginBottom: "20px" }}>
              <div style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "1.5px", textTransform: "uppercase", color: C.textMuted, marginBottom: "20px" }}>Highest-Impact Opportunities</div>
              {weakest.map((d, i) => (
                <div key={d.id} style={{ padding: "18px 0", borderTop: i > 0 ? "1px solid " + C.ruleFaint : "none" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                    <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: DIM_COLORS[d.id], boxShadow: "0 0 6px " + DIM_COLORS[d.id] }} />
                    <span style={{ fontSize: "14px", fontWeight: 600, color: C.text }}>{d.name}</span>
                    <span style={{ fontFamily: mono, fontSize: "12px", color: DIM_COLORS[d.id], marginLeft: "auto" }}>{d.score}/4</span>
                  </div>
                  <p style={{ fontSize: "13px", color: C.textSec, lineHeight: 1.6, paddingLeft: "16px" }}>
                    {d.id === "decisions" && "Structured approval workflows with mobile routing and complete audit trails would compress multi-day decision cycles into hours."}
                    {d.id === "assets" && "A unified asset database linking entities, properties, contacts, and decision history would eliminate the scattered-information problem entirely."}
                    {d.id === "tasks" && "Mobile-first task management with automated routing, photo documentation, and SLA tracking would transform reactive firefighting into proactive operations."}
                    {d.id === "documents" && "A secure document platform with version control, full-text search, and granular external sharing would make the frantic document hunt a thing of the past."}
                    {d.id === "collaboration" && "A unified stakeholder dashboard giving real-time visibility to principals, staff, and advisors would end the scramble for updates."}
                    {d.id === "security" && "When all institutional knowledge lives in a platform instead of people\u2019s heads, personnel transitions become routine instead of existential."}
                  </p>
                </div>
              ))}
            </Panel>

            {/* CTA */}
            <Panel style={{ textAlign: "center", padding: "40px 32px" }}>
              <h3 style={{ fontFamily: editorial, fontSize: "26px", fontWeight: 400, color: C.text, margin: "0 0 10px" }}>This is what operational clarity looks like.</h3>
              <p style={{ fontSize: "14px", color: C.textSec, lineHeight: 1.65, margin: "0 auto 24px", maxWidth: "400px" }}>
                Way2B1 is the operational platform built for family offices managing this level of complexity.
              </p>
              <button onClick={() => window.open("https://www.way2b1.com/booking", "_blank")} style={{
                background: C.gold, color: C.void, border: "none",
                padding: "14px 32px", borderRadius: "8px", fontSize: "14px",
                fontFamily: sans, fontWeight: 700,
                boxShadow: "0 0 24px rgba(232,168,56,0.15)",
                display: "inline-flex", alignItems: "center", gap: "10px",
              }}>
                Book a demo
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 8h10M9 4l4 4-4 4"/></svg>
              </button>
            </Panel>

            <div style={{ textAlign: "center", marginTop: "40px" }}>
              <p style={{ fontSize: "11px", color: C.textFaint }}>
                The Family Office Operations Index &mdash; Growth strategy prototype &middot; Way2B1 Head of Growth
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
