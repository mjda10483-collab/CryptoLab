/**
 * CryptoLab v2.2 — Real-Time 3D Interactive Cyber Robot Head (Pure Canvas 3D)
 * ----------------------------------------------------------------------------
 * Genuine 3D perspective-projected humanoid cyber robot head rendered at 60fps
 * with zero external libraries. Physically rotates in 3D space (yaw + pitch + roll)
 * to look directly at the user's mouse cursor, with optical eye-tracking inside a
 * glossy curved dark visor, glowing Data Tide (#3AA3AE / #94D6DA) circuit seams,
 * floating orbital data particles, and live 3D holographic Visor HUD (ID + ACCESS GRANTED).
 */
(function (global) {
  'use strict';

  const CryptoLab = (global.CryptoLab = global.CryptoLab || {});

  function create3DRobotController(canvasEl) {
    if (!canvasEl || !canvasEl.getContext) return null;

    const ctx = canvasEl.getContext('2d');
    let width = 420;
    let height = 420;
    let dpr = 1;
    let rafId = null;
    let running = false;

    // Smooth 3D head orientation (radians)
    const state = {
      targetYaw: 0,
      targetPitch: 0,
      yaw: 0,
      pitch: 0,
      eyeX: 0,
      eyeY: 0,
      targetEyeX: 0,
      targetEyeY: 0,
      time: 0,
      blink: 0,
      nextBlink: 2.6,
      visorActive: false,
      visorScan: 0,
      visorGranted: 0,
      userId: 'ID: ANONYMOUS',
      cipherText: '01A7F9C3E5⊕',
      cipherTick: 0,
    };

    // Build 3D orbital data particles around the robot head
    const orbParticles = [];
    for (let i = 0; i < 34; i++) {
      orbParticles.push({
        angle: (i / 34) * Math.PI * 2,
        elev: (Math.random() - 0.5) * 1.45,
        radius: 142 + Math.random() * 44,
        speed: (0.18 + Math.random() * 0.25) * (i % 2 === 0 ? 1 : -1),
        size: 1.2 + Math.random() * 1.9,
        bright: i % 3 === 0,
      });
    }

    // 3D Geometry Helper: Rotate point (x,y,z) by pitch (X) and yaw (Y)
    function rot3D(x, y, z, yaw, pitch) {
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cx = Math.cos(pitch);
      const sx = Math.sin(pitch);

      // Yaw around Y
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      // Pitch around X
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;

      return { x: x1, y: y2, z: z2 };
    }

    function project(pt, cx, cy, fov) {
      const scale = fov / (fov - pt.z);
      return {
        sx: cx + pt.x * scale,
        sy: cy + pt.y * scale,
        z: pt.z,
        s: scale,
      };
    }

    // Build 3D helmet wireframe/circuit latitude & longitude arcs for genuine 3D rotation cues
    const circuitMeridians = [-0.65, -0.32, 0.32, 0.65];
    const circuitParallels = [-0.52, -0.22, 0.54];

    function resize() {
      const rect = canvasEl.getBoundingClientRect();
      const side = Math.max(240, Math.min(480, Math.round(rect.width || 420)));
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      width = side;
      height = side;
      canvasEl.width = Math.round(width * dpr);
      canvasEl.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawPoly3D(pts3D, cx, cy, fov, fillStyle, strokeStyle, lineWidth) {
      const proj = pts3D.map((p) => project(p, cx, cy, fov));
      ctx.beginPath();
      for (let i = 0; i < proj.length; i++) {
        if (i === 0) ctx.moveTo(proj[i].sx, proj[i].sy);
        else ctx.lineTo(proj[i].sx, proj[i].sy);
      }
      ctx.closePath();
      if (fillStyle) {
        ctx.fillStyle = fillStyle;
        ctx.fill();
      }
      if (strokeStyle) {
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth || 1.2;
        ctx.stroke();
      }
      return proj;
    }

    function renderFrame(dt) {
      state.time += dt;

      // Smooth spring follow toward mouse target
      const follow = Math.min(1, dt * 8.5);
      state.yaw += (state.targetYaw - state.yaw) * follow;
      state.pitch += (state.targetPitch - state.pitch) * follow;
      state.eyeX += (state.targetEyeX - state.eyeX) * Math.min(1, dt * 14);
      state.eyeY += (state.targetEyeY - state.eyeY) * Math.min(1, dt * 14);

      // Gentle autonomous idle breathing + natural blink
      const floatY = Math.sin(state.time * 1.9) * 5.5;
      const idleYaw = Math.sin(state.time * 0.7) * 0.04;
      const yaw = state.yaw + idleYaw;
      const pitch = state.pitch + Math.cos(state.time * 1.2) * 0.025;

      state.nextBlink -= dt;
      if (state.nextBlink <= 0) {
        state.blink = 1;
        state.nextBlink = 2.8 + Math.random() * 3.4;
      }
      if (state.blink > 0) {
        state.blink = Math.max(0, state.blink - dt * 6.5);
      }

      if (state.visorScan > 0) {
        state.visorScan = Math.max(0, state.visorScan - dt * 1.35);
      }
      if (state.visorGranted > 0) {
        state.visorGranted = Math.max(0, state.visorGranted - dt);
      }
      state.cipherTick += dt;
      if (state.cipherTick > 0.14) {
        state.cipherTick = 0;
        const chars = '01A7F9C3E5⊕#X';
        let s = '';
        for (let i = 0; i < 12; i++) s += chars[Math.floor(Math.random() * chars.length)];
        state.cipherText = s;
      }

      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const unitScale = width / 420;
      const cx = width * 0.5;
      const cy = height * 0.48 + floatY * unitScale;
      const fov = 560 * unitScale;
      const S = unitScale;

      ctx.clearRect(0, 0, width, height);

      // 1. Back Orbital Particles (z < 0)
      const orbProjected = orbParticles.map((p) => {
        const a = p.angle + state.time * p.speed;
        const ox = Math.cos(a) * p.radius * S;
        const oz = Math.sin(a) * p.radius * S;
        const oy = Math.sin(a * 0.7 + p.elev) * 68 * S;
        const r = rot3D(ox, oy, oz, yaw * 0.35, pitch * 0.35);
        return { p, proj: project(r, cx, cy, fov) };
      });

      orbProjected.forEach(({ p, proj }) => {
        if (proj.z >= 0) return;
        const alpha = (isLight ? 0.28 : 0.36) * Math.max(0.2, proj.s);
        ctx.fillStyle = p.bright
          ? `rgba(148, 214, 218, ${alpha.toFixed(3)})`
          : `rgba(58, 163, 174, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, p.size * proj.s * S, 0, Math.PI * 2);
        ctx.fill();
      });

      // 2. Soft Volumetric 3D Halo behind the head
      const haloGrad = ctx.createRadialGradient(cx, cy, 24 * S, cx, cy, 175 * S);
      haloGrad.addColorStop(0, isLight ? 'rgba(58, 163, 174, 0.34)' : 'rgba(58, 163, 174, 0.38)');
      haloGrad.addColorStop(0.55, isLight ? 'rgba(148, 214, 218, 0.14)' : 'rgba(27, 107, 120, 0.16)');
      haloGrad.addColorStop(1, 'rgba(7, 26, 30, 0)');
      ctx.fillStyle = haloGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 175 * S, 0, Math.PI * 2);
      ctx.fill();

      // 3. Articulated 3D Neck & Shoulders (subtle counter-turn for realistic neck pivot!)
      const neckYaw = yaw * 0.35;
      const shoulderY = 128 * S;
      const shoulderPts = [
        rot3D(-110 * S, shoulderY + 46 * S, -10 * S, neckYaw, 0),
        rot3D(-72 * S, shoulderY - 4 * S, 10 * S, neckYaw, 0),
        rot3D(-28 * S, shoulderY - 14 * S, 18 * S, neckYaw, 0),
        rot3D(28 * S, shoulderY - 14 * S, 18 * S, neckYaw, 0),
        rot3D(72 * S, shoulderY - 4 * S, 10 * S, neckYaw, 0),
        rot3D(110 * S, shoulderY + 46 * S, -10 * S, neckYaw, 0),
      ];
      const shGrad = ctx.createLinearGradient(cx, cy + 95 * S, cx, cy + 178 * S);
      shGrad.addColorStop(0, isLight ? '#18535E' : '#144B56');
      shGrad.addColorStop(0.65, isLight ? 'rgba(15, 59, 68, 0.65)' : 'rgba(11, 41, 48, 0.72)');
      shGrad.addColorStop(1, 'rgba(7, 26, 30, 0)');
      drawPoly3D(shoulderPts, cx, cy, fov, shGrad, 'rgba(148, 214, 218, 0.36)', 1.3 * S);

      // Glowing Collar Chevron Seam
      const collarPts = [
        rot3D(-56 * S, shoulderY + 6 * S, 18 * S, neckYaw, 0),
        rot3D(0, shoulderY + 24 * S, 26 * S, neckYaw, 0),
        rot3D(56 * S, shoulderY + 6 * S, 18 * S, neckYaw, 0),
      ].map((p) => project(p, cx, cy, fov));
      ctx.beginPath();
      ctx.moveTo(collarPts[0].sx, collarPts[0].sy);
      ctx.lineTo(collarPts[1].sx, collarPts[1].sy);
      ctx.lineTo(collarPts[2].sx, collarPts[2].sy);
      ctx.strokeStyle = '#94D6DA';
      ctx.lineWidth = 2 * S;
      ctx.shadowColor = '#3AA3AE';
      ctx.shadowBlur = 10 * S;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 3D Neck Cylinder Rings
      for (let r = 0; r < 3; r++) {
        const ny = (76 + r * 14) * S;
        const nr = (28 + r * 2) * S;
        const pCenter = project(rot3D(0, ny, 0, neckYaw, pitch * 0.25), cx, cy, fov);
        ctx.beginPath();
        ctx.ellipse(pCenter.sx, pCenter.sy, nr * pCenter.s, 7.5 * pCenter.s * S, 0, 0, Math.PI * 2);
        ctx.fillStyle = r === 1 ? '#0F3B44' : '#0A252B';
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 214, 218, 0.45)';
        ctx.lineWidth = 1.2 * S;
        ctx.stroke();
      }

      // 4. 3D Ear Pods (depth-sorted: draw rear ear behind head, front ear in front!)
      function drawEarPod(side) {
        const earBase = rot3D(side * 86 * S, 4 * S, -4 * S, yaw, pitch);
        const earOuter = rot3D(side * 97 * S, 4 * S, -4 * S, yaw, pitch);
        const pB = project(earBase, cx, cy, fov);
        const pO = project(earOuter, cx, cy, fov);
        const rx = Math.max(7 * S, Math.abs(Math.sin(yaw)) * 22 * S + 11 * S) * pO.s;
        const ry = 29 * S * pO.s;

        // Ear housing
        ctx.beginPath();
        ctx.ellipse(pB.sx, pB.sy, rx, ry, pitch * side * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = '#0B282F';
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 214, 218, 0.45)';
        ctx.lineWidth = 1.6 * S;
        ctx.stroke();

        // Glowing turquoise audio ring
        ctx.beginPath();
        ctx.ellipse(pO.sx, pO.sy, rx * 0.62, ry * 0.62, pitch * side * 0.25, 0, Math.PI * 2);
        ctx.strokeStyle = '#94D6DA';
        ctx.lineWidth = 2 * S;
        ctx.shadowColor = '#3AA3AE';
        ctx.shadowBlur = 12 * S;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Draw rear ear first
      if (yaw >= 0) drawEarPod(-1);
      else drawEarPod(1);

      // 5. Main 3D Metallic-Glass Robot Head (true shifted 3D sphere + chin contour!)
      const headR = 86 * S;
      const headCenter = project(rot3D(0, -4 * S, 0, yaw, pitch), cx, cy, fov);
      const chinTip = project(rot3D(0, 86 * S, 24 * S, yaw, pitch), cx, cy, fov);
      const jawL = project(rot3D(-64 * S, 52 * S, 12 * S, yaw, pitch), cx, cy, fov);
      const jawR = project(rot3D(64 * S, 52 * S, 12 * S, yaw, pitch), cx, cy, fov);
      const crown = project(rot3D(0, -90 * S, -6 * S, yaw, pitch), cx, cy, fov);
      const templeL = project(rot3D(-82 * S, -14 * S, 2 * S, yaw, pitch), cx, cy, fov);
      const templeR = project(rot3D(82 * S, -14 * S, 2 * S, yaw, pitch), cx, cy, fov);

      // Dynamic 3D Specular Light Highlight moving opposite to head turn
      const lightX = headCenter.sx - Math.sin(yaw) * 34 * S - 22 * S;
      const lightY = headCenter.sy - Math.sin(pitch) * 28 * S - 36 * S;
      const headGrad = ctx.createRadialGradient(lightX, lightY, 10 * S, headCenter.sx, headCenter.sy, headR * 1.35);
      headGrad.addColorStop(0, isLight ? '#C9ECEE' : '#5BB6C0');
      headGrad.addColorStop(0.28, isLight ? '#3E8F9B' : '#1E6D7A');
      headGrad.addColorStop(0.68, '#0D333C');
      headGrad.addColorStop(1, '#06161A');

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(crown.sx, crown.sy);
      ctx.bezierCurveTo(
        templeR.sx + 10 * S, crown.sy + 6 * S,
        templeR.sx + 8 * S, templeR.sy + 32 * S,
        jawR.sx, jawR.sy
      );
      ctx.quadraticCurveTo(jawR.sx - 12 * S, chinTip.sy, chinTip.sx, chinTip.sy);
      ctx.quadraticCurveTo(jawL.sx + 12 * S, chinTip.sy, jawL.sx, jawL.sy);
      ctx.bezierCurveTo(
        templeL.sx - 8 * S, templeL.sy + 32 * S,
        templeL.sx - 10 * S, crown.sy + 6 * S,
        crown.sx, crown.sy
      );
      ctx.closePath();

      ctx.fillStyle = headGrad;
      ctx.fill();
      ctx.lineWidth = 1.8 * S;
      ctx.strokeStyle = 'rgba(148, 214, 218, 0.52)';
      ctx.stroke();

      // Clip internal 3D circuit lines & visor cleanly inside the sculpted helmet silhouette!
      ctx.clip();

      // 6. Real 3D Projected Cyber-Circuit Lines on the Rotating Helmet Surface
      ctx.lineWidth = 1.1 * S;
      circuitMeridians.forEach((lon) => {
        ctx.beginPath();
        let started = false;
        for (let step = -10; step <= 10; step++) {
          const lat = (step / 10) * 1.15;
          const x = Math.sin(lon) * Math.cos(lat) * headR;
          const y = Math.sin(lat) * headR - 4 * S;
          const z = Math.cos(lon) * Math.cos(lat) * headR;
          const r = rot3D(x, y, z, yaw, pitch);
          if (r.z < -8) {
            started = false;
            continue;
          }
          const pr = project(r, cx, cy, fov);
          if (!started) {
            ctx.moveTo(pr.sx, pr.sy);
            started = true;
          } else {
            ctx.lineTo(pr.sx, pr.sy);
          }
        }
        ctx.strokeStyle = 'rgba(148, 214, 218, 0.24)';
        ctx.stroke();
      });

      circuitParallels.forEach((lat) => {
        ctx.beginPath();
        let started = false;
        for (let step = -12; step <= 12; step++) {
          const lon = (step / 12) * 1.35;
          const x = Math.sin(lon) * Math.cos(lat) * headR;
          const y = Math.sin(lat) * headR - 4 * S;
          const z = Math.cos(lon) * Math.cos(lat) * headR;
          const r = rot3D(x, y, z, yaw, pitch);
          if (r.z < 0) {
            started = false;
            continue;
          }
          const pr = project(r, cx, cy, fov);
          if (!started) {
            ctx.moveTo(pr.sx, pr.sy);
            started = true;
          } else {
            ctx.lineTo(pr.sx, pr.sy);
          }
        }
        ctx.strokeStyle = 'rgba(148, 214, 218, 0.34)';
        ctx.stroke();
      });

      // Glowing Forehead Crown Core Accent
      const crownPts = [
        rot3D(-22 * S, -74 * S, 44 * S, yaw, pitch),
        rot3D(22 * S, -74 * S, 44 * S, yaw, pitch),
        rot3D(16 * S, -56 * S, 64 * S, yaw, pitch),
        rot3D(-16 * S, -56 * S, 64 * S, yaw, pitch),
      ];
      drawPoly3D(crownPts, cx, cy, fov, 'rgba(7, 26, 30, 0.55)', '#94D6DA', 1.4 * S);

      // 7. Curved 3D Obsidian Glass Visor (projects smoothly across the curved helmet front!)
      const visorRing = [];
      const vSteps = 22;
      // Top edge of visor
      for (let i = 0; i <= vSteps; i++) {
        const lon = -0.86 + (i / vSteps) * 1.72;
        const lat = -0.24 + Math.cos(lon * 1.2) * -0.06;
        const x = Math.sin(lon) * Math.cos(lat) * (headR + 2 * S);
        const y = Math.sin(lat) * (headR + 2 * S) + 4 * S;
        const z = Math.cos(lon) * Math.cos(lat) * (headR + 2 * S);
        visorRing.push(rot3D(x, y, z, yaw, pitch));
      }
      // Bottom edge of visor (curved chin shield!)
      for (let i = vSteps; i >= 0; i--) {
        const lon = -0.86 + (i / vSteps) * 1.72;
        const lat = 0.24 + Math.cos(lon * 1.35) * 0.16;
        const x = Math.sin(lon) * Math.cos(lat) * (headR + 2 * S);
        const y = Math.sin(lat) * (headR + 2 * S) + 4 * S;
        const z = Math.cos(lon) * Math.cos(lat) * (headR + 2 * S);
        visorRing.push(rot3D(x, y, z, yaw, pitch));
      }

      const vCenter3D = rot3D(0, 6 * S, headR + 4 * S, yaw, pitch);
      const vCenter = project(vCenter3D, cx, cy, fov);
      const visorGrad = ctx.createRadialGradient(
        vCenter.sx - 18 * S, vCenter.sy - 20 * S, 6 * S,
        vCenter.sx, vCenter.sy, 86 * S
      );
      visorGrad.addColorStop(0, '#123A44');
      visorGrad.addColorStop(0.45, '#071B20');
      visorGrad.addColorStop(1, '#02090B');

      ctx.save();
      drawPoly3D(visorRing, cx, cy, fov, visorGrad, '#94D6DA', 2 * S);
      ctx.clip();

      // Glossy Apple Glass Curved Reflection Band across Visor
      const reflGrad = ctx.createLinearGradient(vCenter.sx - 60 * S, vCenter.sy - 46 * S, vCenter.sx + 50 * S, vCenter.sy + 20 * S);
      reflGrad.addColorStop(0, 'rgba(237, 248, 248, 0.22)');
      reflGrad.addColorStop(0.35, 'rgba(148, 214, 218, 0.08)');
      reflGrad.addColorStop(0.65, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = reflGrad;
      ctx.fillRect(vCenter.sx - 100 * S, vCenter.sy - 60 * S, 200 * S, 120 * S);

      // 8. LIVE 3D OPTICAL CYBER EYES (Actually track mouse cursor inside the 3D visor!)
      const eyeBlinkScale = Math.max(0.08, 1 - Math.sin(state.blink * Math.PI));
      const eyeOffsetX = state.eyeX * 13 * S;
      const eyeOffsetY = state.eyeY * 9 * S;

      [-1, 1].forEach((side) => {
        const ex3 = side * 26 * S + eyeOffsetX;
        const ey3 = 2 * S + eyeOffsetY;
        const ez3 = headR + 3 * S;
        const ep = project(rot3D(ex3, ey3, ez3, yaw, pitch), cx, cy, fov);

        // Outer glowing cyan iris halo
        const eyeGlow = ctx.createRadialGradient(ep.sx, ep.sy, 1, ep.sx, ep.sy, 18 * S * ep.s);
        eyeGlow.addColorStop(0, 'rgba(237, 248, 248, 0.95)');
        eyeGlow.addColorStop(0.35, 'rgba(148, 214, 218, 0.8)');
        eyeGlow.addColorStop(0.75, 'rgba(58, 163, 174, 0.25)');
        eyeGlow.addColorStop(1, 'rgba(58, 163, 174, 0)');
        ctx.fillStyle = eyeGlow;
        ctx.beginPath();
        ctx.ellipse(ep.sx, ep.sy, 16 * S * ep.s, 14 * S * ep.s * eyeBlinkScale, 0, 0, Math.PI * 2);
        ctx.fill();

        // Crisp expressive LED cyber eye capsule
        ctx.fillStyle = '#EDF8F8';
        ctx.shadowColor = '#94D6DA';
        ctx.shadowBlur = 14 * S;
        ctx.beginPath();
        ctx.ellipse(ep.sx, ep.sy, 8.5 * S * ep.s, 6.2 * S * ep.s * eyeBlinkScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Subtle pupil micro-dot looking straight at mouse
        ctx.fillStyle = '#071A1E';
        ctx.beginPath();
        ctx.arc(ep.sx + state.eyeX * 2.5 * S, ep.sy + state.eyeY * 1.8 * S, 2.2 * S * ep.s * eyeBlinkScale, 0, Math.PI * 2);
        ctx.fill();
      });

      // 9. 3D Holographic Visor HUD (Cipher stream + ID: [NAME] + ACCESS GRANTED!)
      if (state.visorActive || state.visorGranted > 0) {
        ctx.save();
        ctx.translate(vCenter.sx, vCenter.sy);
        ctx.rotate(yaw * 0.14);

        // Subtle holographic grid shimmer
        ctx.fillStyle = 'rgba(58, 163, 174, 0.18)';
        ctx.fillRect(-75 * S, -36 * S, 150 * S, 72 * S);

        if (state.visorGranted > 0) {
          ctx.fillStyle = 'rgba(94, 234, 212, 0.92)';
          ctx.fillRect(-70 * S, -16 * S, 140 * S, 32 * S);
          ctx.fillStyle = '#071A1E';
          ctx.font = `900 ${Math.round(12.5 * S)}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('ACCESS GRANTED', 0, 1);
        } else {
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = 'rgba(148, 214, 218, 0.85)';
          ctx.font = `700 ${Math.round(9.5 * S)}px "JetBrains Mono", monospace`;
          ctx.fillText(state.cipherText, 0, 20 * S);

          ctx.fillStyle = '#EDF8F8';
          ctx.shadowColor = '#3AA3AE';
          ctx.shadowBlur = 10 * S;
          ctx.font = `800 ${Math.round(11.5 * S)}px "JetBrains Mono", monospace`;
          ctx.fillText(state.userId.slice(0, 18), 0, 32 * S);
          ctx.shadowBlur = 0;
        }

        // Turquoise Holographic Scanline sweep
        if (state.visorScan > 0) {
          const sy = (-36 + (1 - state.visorScan) * 76) * S;
          const scanGrad = ctx.createLinearGradient(-70 * S, sy, 70 * S, sy);
          scanGrad.addColorStop(0, 'transparent');
          scanGrad.addColorStop(0.5, '#EDF8F8');
          scanGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = scanGrad;
          ctx.shadowColor = '#94D6DA';
          ctx.shadowBlur = 12 * S;
          ctx.fillRect(-72 * S, sy, 144 * S, 3 * S);
          ctx.shadowBlur = 0;
        }

        ctx.restore();
      }

      ctx.restore(); // End Visor Clip
      ctx.restore(); // End Helmet Clip

      // Draw front ear pod on top of helmet
      if (yaw >= 0) drawEarPod(1);
      else drawEarPod(-1);

      // 10. Front Orbital Particles (z >= 0)
      orbProjected.forEach(({ p, proj }) => {
        if (proj.z < 0) return;
        const alpha = (isLight ? 0.55 : 0.72) * Math.min(1, proj.s);
        ctx.fillStyle = p.bright
          ? `rgba(237, 248, 248, ${alpha.toFixed(3)})`
          : `rgba(148, 214, 218, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, p.size * proj.s * S, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    let lastTime = 0;
    function loop(now) {
      if (!running) return;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;
      renderFrame(dt);
      rafId = requestAnimationFrame(loop);
    }

    function onGlobalPointerMove(e) {
      if (!running) return;
      const rect = canvasEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.48;
      // Normalized vector from robot face center directly toward the mouse cursor!
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(240, global.innerWidth * 0.42)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(200, global.innerHeight * 0.42)));

      state.targetYaw = nx * 0.62;    // Genuine 3D turn up to ±35.5° left/right
      state.targetPitch = ny * 0.42;  // Genuine 3D tilt up to ±24° up/down
      state.targetEyeX = nx;
      state.targetEyeY = ny;
    }

    function onPointerLeave() {
      state.targetYaw = 0;
      state.targetPitch = 0;
      state.targetEyeX = 0;
      state.targetEyeY = 0;
    }

    global.addEventListener('pointermove', onGlobalPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    global.addEventListener('resize', () => {
      if (running) resize();
    }, { passive: true });

    return {
      start() {
        resize();
        if (!running) {
          running = true;
          lastTime = 0;
          rafId = requestAnimationFrame(loop);
        }
      },
      stop() {
        running = false;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
      setUserId(nameStr) {
        const clean = String(nameStr || '').trim().toUpperCase();
        state.userId = clean ? `ID: ${clean}` : 'ID: ANONYMOUS';
      },
      triggerScan(isGranted) {
        state.visorActive = true;
        state.visorScan = 1;
        if (isGranted) {
          state.visorGranted = 2.0;
        }
      },
      clearVisor() {
        if (state.visorGranted <= 0) {
          state.visorActive = false;
        }
      },
    };
  }

  CryptoLab.Robot3D = {
    create: create3DRobotController,
  };
})(typeof window !== 'undefined' ? window : globalThis);
