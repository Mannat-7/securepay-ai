/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef } from 'react';
import { ArrowRight, Activity, ShieldAlert, Cpu } from 'lucide-react';

interface OverviewSectionProps {
  onGetStarted: () => void;
  onLearnMore: () => void;
}

export default function OverviewSection({ onGetStarted, onLearnMore }: OverviewSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const networkCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      radius: number;
    }> = [];

    const handleResize = () => {
      if (!canvas) return;
      canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      canvas.height = canvas.parentElement?.clientHeight || 650;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    // Initialize nodes
    particles = [];
    const particleCount = Math.min(60, Math.floor(window.innerWidth / 25));
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        radius: Math.random() * 2 + 1,
      });
    }

    const draw = () => {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Node lines
      ctx.strokeStyle = '#b0c6ff';
      ctx.fillStyle = '#00f4fe';
      ctx.lineWidth = 0.5;

      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.sqrt((p.x - p2.x) ** 2 + (p.y - p2.y) ** 2);
          if (dist < 150) {
            ctx.globalAlpha = 1 - dist / 150;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
            ctx.globalAlpha = 1.0;
          }
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  useEffect(() => {
    const canvas = networkCanvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = 500;
    let height = 500;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.parentElement?.clientWidth || 500;
      height = canvas.parentElement?.clientHeight || 500;
      canvas.width = width;
      canvas.height = height;
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    interface NetworkNode {
      x: number;
      y: number;
      angle: number;
      speed: number;
      radius: number;
      color: string;
      pulse: number;
      glowIntensity: number;
    }

    interface PacketParticle {
      x: number;
      y: number;
      fromX: number;
      fromY: number;
      toX: number;
      toY: number;
      progress: number;
      speed: number;
      color: string;
    }

    const nodes: NetworkNode[] = [];
    const particlesList: PacketParticle[] = [];

    const coreNode = {
      x: 0,
      y: 0,
      radius: 20,
      pulse: 0,
      pulseDir: 1,
      glowRadius: 40,
    };

    const layers = [
      { r: 70, count: 5, color: '#00dce5', speed: 0.004 },
      { r: 130, count: 8, color: '#b0c6ff', speed: -0.0025 },
      { r: 190, count: 6, color: '#b56eff', speed: 0.0018 }
    ];

    layers.forEach((layer) => {
      for (let i = 0; i < layer.count; i++) {
        const startAngle = (i / layer.count) * Math.PI * 2;
        nodes.push({
          x: 0,
          y: 0,
          angle: startAngle,
          speed: layer.speed,
          radius: Math.random() * 2 + 4,
          color: layer.color,
          pulse: Math.random() * Math.PI,
          glowIntensity: Math.random() * 8 + 4
        });
      }
    });

    let scanY = 0;
    let corePulseFlash = 0;

    const spawnParticle = (fromNode: NetworkNode) => {
      particlesList.push({
        x: fromNode.x,
        y: fromNode.y,
        fromX: fromNode.x,
        fromY: fromNode.y,
        toX: width / 2,
        toY: height / 2,
        progress: 0,
        speed: Math.random() * 0.012 + 0.008,
        color: Math.random() > 0.85 ? '#ffb4ab' : '#00f4fe',
      });
    };

    const render = (time: number) => {
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      coreNode.x = cx;
      coreNode.y = cy;
      coreNode.pulse += 0.03 * coreNode.pulseDir;
      if (coreNode.pulse > 1.2 || coreNode.pulse < 0.8) coreNode.pulseDir *= -1;
      if (corePulseFlash > 0.04) corePulseFlash -= 0.04;

      layers.forEach((layer) => {
        ctx.beginPath();
        ctx.arc(cx, cy, layer.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(176, 198, 255, 0.06)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      nodes.forEach((node, idx) => {
        node.angle += node.speed;
        const orbitRadius = layers[idx < 5 ? 0 : idx < 13 ? 1 : 2].r;
        node.x = cx + Math.cos(node.angle) * orbitRadius;
        node.y = cy + Math.sin(node.angle) * orbitRadius;

        node.pulse += 0.04;
        const pulseFactor = Math.sin(node.pulse);

        ctx.beginPath();
        ctx.moveTo(node.x, node.y);
        ctx.lineTo(cx, cy);
        const lineGrad = ctx.createLinearGradient(node.x, node.y, cx, cy);
        lineGrad.addColorStop(0, 'rgba(0, 220, 229, 0.15)');
        lineGrad.addColorStop(1, 'rgba(176, 198, 255, 0.01)');
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 0.8;
        ctx.stroke();

        for (let j = idx + 1; j < nodes.length; j++) {
          const nextNode = nodes[j];
          const dist = Math.sqrt((node.x - nextNode.x) ** 2 + (node.y - nextNode.y) ** 2);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(nextNode.x, nextNode.y);
            ctx.strokeStyle = `rgba(181, 110, 255, ${0.1 * (1 - dist / 100)})`;
            ctx.stroke();
          }
        }

        ctx.shadowBlur = node.glowIntensity + pulseFactor * 3;
        ctx.shadowColor = node.color;
        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + pulseFactor * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        if (Math.random() < 0.008) {
          spawnParticle(node);
        }
      });

      for (let i = particlesList.length - 1; i >= 0; i--) {
        const p = particlesList[i];
        p.progress += p.speed;

        p.x = p.fromX + (p.toX - p.fromX) * p.progress;
        p.y = p.fromY + (p.toY - p.fromY) * p.progress;

        ctx.shadowBlur = 6;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        if (p.progress >= 1.0) {
          corePulseFlash = p.color === '#ffb4ab' ? 1.0 : 0.6;
          particlesList.splice(i, 1);
        }
      }

      const baseCoreRadius = coreNode.radius * (1 + 0.05 * Math.sin(time / 200));
      const corePulseColor = corePulseFlash > 0.1
        ? (corePulseFlash > 0.8 ? '#ffb4ab' : '#63f7ff')
        : '#0070FF';

      const glowGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 32 + corePulseFlash * 20);
      glowGrad.addColorStop(0, corePulseColor);
      glowGrad.addColorStop(0.3, 'rgba(0, 112, 255, 0.2)');
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 32 + corePulseFlash * 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 12 + corePulseFlash * 12;
      ctx.shadowColor = corePulseColor;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx, cy, baseCoreRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.arc(cx, cy, 26, time / 800, time / 800 + Math.PI * 1.3);
      ctx.strokeStyle = corePulseColor;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, 31, -time / 1000, -time / 1000 + Math.PI * 0.7);
      ctx.strokeStyle = '#00dce5';
      ctx.lineWidth = 1;
      ctx.stroke();

      scanY += 1.2;
      if (scanY > height) scanY = 0;
      
      const scanGrad = ctx.createLinearGradient(0, scanY - 6, 0, scanY);
      scanGrad.addColorStop(0, 'rgba(0, 244, 254, 0)');
      scanGrad.addColorStop(0.5, 'rgba(0, 244, 254, 0.06)');
      scanGrad.addColorStop(1, 'rgba(0, 244, 254, 0)');
      ctx.fillStyle = scanGrad;
      ctx.fillRect(0, scanY - 6, width, 6);

      ctx.font = '9px monospace';
      ctx.fillStyle = 'rgba(176, 198, 255, 0.5)';
      ctx.fillText("ELITE MONITOR V4.8", 20, 30);
      ctx.fillText("SCANNER: ACTIVE", 20, 42);
      
      ctx.textAlign = 'right';
      ctx.fillText("NODE: SECURE", width - 20, 30);
      ctx.fillText(`THREAT ID: ${(0.02 + 0.01 * Math.sin(time / 5000)).toFixed(3)}%`, width - 20, 42);
      ctx.textAlign = 'left';

      if (corePulseFlash > 0.8) {
        ctx.fillStyle = 'rgba(255, 180, 171, 0.1)';
        ctx.fillRect(0, 0, width, height);
        ctx.font = 'bold 9px sans-serif';
        ctx.fillStyle = '#ffb4ab';
        ctx.textAlign = 'center';
        ctx.fillText("⚠️ THREAT PATTERN DETECTED & ISOLATED", width / 2, height - 30);
        ctx.textAlign = 'left';
      } else {
        ctx.font = '9px sans-serif';
        ctx.fillStyle = '#00dce5';
        ctx.textAlign = 'center';
        ctx.fillText("🟢 SYSTEM VELOCITY TELEM: OK", width / 2, height - 30);
        ctx.textAlign = 'left';
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div className="space-y-xl pb-16">
      {/* Hero Section */}
      <section className="relative min-h-[620px] flex flex-col items-center justify-center text-center px-4 overflow-hidden hero-glow rounded-3xl pb-12 pt-6">
        <div className="absolute inset-0 z-0">
          <canvas ref={canvasRef} className="w-full h-full opacity-40" />
        </div>
        
        <div className="z-10 max-w-4xl space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 glass-panel rounded-full relative overflow-hidden mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00dce5] pulse-dot"></span>
            <span className="text-[10px] font-geist font-bold text-[#63f7ff] uppercase tracking-[0.15em]">
              Live Intelligence Active
            </span>
          </div>

          <h1 className="text-4xl md:text-6xl font-geist font-bold leading-tight tracking-tighter text-white">
            Shielding Every UPI <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#b0c6ff] to-[#00dce5]">Pulse</span> with Intelligence
          </h1>

          <p className="text-base md:text-lg font-sans text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
            Advanced neural networks monitoring billions of transactions in real-time. Detect, analyze, and neutralize fraud before it reaches the wallet.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6 max-w-md mx-auto">
            <button
              onClick={onGetStarted}
              className="px-8 py-4 bg-[#0070FF] text-white rounded-xl font-bold font-geist text-sm hover:scale-105 hover:bg-[#0058cb] transition-all duration-300 shadow-[0_0_25px_rgba(0,112,255,0.4)] flex items-center justify-center gap-2 group cursor-pointer"
            >
              Get Started
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onLearnMore}
              className="px-8 py-4 glass-panel border border-[#0070FF]/50 text-white rounded-xl font-bold font-geist text-sm hover:bg-[#0070FF]/10 transition-all flex items-center justify-center cursor-pointer"
            >
              Learn More
            </button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-1 py-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {/* Stat 1 - Total Transactions */}
          <div className="glass-panel p-8 rounded-3xl relative overflow-hidden group">
            <div className="scanning-line absolute inset-x-0 top-0"></div>
            <div className="space-y-3 font-geist">
              <p className="text-xs font-bold text-[#c2c6d8] uppercase tracking-wider">
                Transactions Processed
              </p>
              <h3 className="text-4xl font-extrabold text-[#b0c6ff]">2.5M+</h3>
              <p className="text-sm text-[#c2c6d8]/70 leading-relaxed font-sans">
                Securely scanned across multi-node UPI networks.
              </p>
            </div>
          </div>

          {/* Stat 2 - Detection Accuracy */}
          <div className="glass-panel p-8 rounded-3xl relative overflow-hidden group border-primary/20 bg-[#b0c6ff]/5">
            <div className="scanning-line absolute inset-x-0 top-1/4"></div>
            <div className="space-y-3 font-geist">
              <p className="text-xs font-bold text-[#00dce5] uppercase tracking-wider">
                Detection Accuracy
              </p>
              <h3 className="text-4xl font-extrabold text-[#00dce5]">99.9%</h3>
              <p className="text-sm text-[#c2c6d8]/70 leading-relaxed font-sans">
                AI-driven precision minimizing false positives.
              </p>
            </div>
          </div>

          {/* Stat 3 - Threats Blocked */}
          <div className="glass-panel p-8 rounded-3xl relative overflow-hidden group border-[#ffb4ab]/20">
            <div className="scanning-line absolute inset-x-0 top-2/3"></div>
            <div className="space-y-3 font-geist">
              <p className="text-xs font-bold text-[#ffb4ab] uppercase tracking-wider">
                Threats Neutralized
              </p>
              <h3 className="text-4xl font-extrabold text-[#ffb4ab]">15k+</h3>
              <p className="text-sm text-[#c2c6d8]/70 leading-relaxed font-sans">
                Preventing financial loss at the edge.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Fraud Monitoring Visual (Feature Section) */}
      <section className="px-1 py-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-geist font-extrabold text-white leading-tight">
              Elite Vigilance For the UPI Ecosystem
            </h2>
            <p className="text-base text-on-surface-variant font-sans leading-relaxed">
              Our proprietary AI model, "Elite Monitor," analyzes behavioral patterns, velocity metrics, and endpoint signatures to create a 360-degree security perimeter around every payment pulse.
            </p>
            <ul className="space-y-4 pt-2">
              <li className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#b0c6ff]/10 flex items-center justify-center shrink-0 border border-[#b0c6ff]/20">
                  <Activity className="w-5 h-5 text-[#b0c6ff]" />
                </div>
                <div>
                  <span className="font-geist font-bold text-white block text-sm">Real-time Anomaly Detection</span>
                  <span className="text-xs text-on-surface-variant">Heuristics processed in under 12 milliseconds.</span>
                </div>
              </li>
              <li className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-[#b0c6ff]/10 flex items-center justify-center shrink-0 border border-[#b0c6ff]/20">
                  <Cpu className="w-5 h-5 text-[#00dce5]" />
                </div>
                <div>
                  <span className="font-geist font-bold text-white block text-sm">Identity Assurance Protocol</span>
                  <span className="text-xs text-on-surface-variant">Continuous behavioral verification check.</span>
                </div>
              </li>
            </ul>
          </div>
          
          <div className="relative group w-full aspect-square rounded-[32px] glass-panel p-2 shadow-2xl relative z-10 border border-white/10 overflow-hidden bg-black/40 flex items-center justify-center">
            <div className="absolute -inset-4 bg-[#b0c6ff]/10 blur-3xl rounded-full group-hover:bg-[#b0c6ff]/20 transition-all duration-700 pointer-events-none"></div>
            <canvas ref={networkCanvasRef} className="w-full h-full rounded-[24px]" />
          </div>
        </div>
      </section>

      {/* Trusted Partner Logos Foot note */}
      <footer className="pt-12 pb-6 border-t border-white/5 bg-gradient-to-b from-transparent to-[#0e0e0f]/40">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-[10px] font-geist font-bold text-[#c2c6d8]/50 uppercase tracking-[0.25em] mb-8">
            Trusted by Leading Financial Networks
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 items-center gap-8 justify-center opacity-60">
            <div className="flex justify-center transition-all duration-300 hover:opacity-100">
              <img 
                alt="Fintech Bank Partner" 
                className="h-7 filter brightness-125 object-contain" 
                referrerPolicy="no-referrer"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCgQQzpAqg4-jb5YHdRCWgYNcvHyJjanV-qa1CssWJWULpnAmWWpjdW3ymRF4ft2kF_uC4mj_geNNimqMJvNBS8K2s2lPaZ0iiGkZFUwMvzJjSgKE5m4apXHcdrTpHj77qDg2-MDA6S_WJHLtV0nJcSeY2C9FSgZDoPU-cbZ7kGV1WfPOVEjfyekR-hv2L_cpFWnBYIueUfbsqz7INcoqCVSx5-wDLFuj5KqYJRTMj_6iXsbvtx9GG-Af_5udI2V1lVhbiFI8rRW7Th"
              />
            </div>
            <div className="flex justify-center transition-all duration-300 hover:opacity-100">
              <img 
                alt="Cyber Shield Network" 
                className="h-7 filter brightness-125 object-contain" 
                referrerPolicy="no-referrer"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB1DaiAUt_ZO6xnDUPxzvQ7MmamAvD_V8FUl2lO5NYD7S8v0glc5QECQKyN1jU4FyrlXhDoV_y0qfwUWTWzWKgoo4fWo0YfU1YHxv_8Ikn2sfBn09SgeMgjphXBPKts7GgI-tk6mGnqjCX8caIagQsKtitFPVPyWt24PheZRxtC8MK29x3RXzq5YektEnNldHKMIum1V27PrQ09y2TZ4F7oGqLk24KzPyHh_lVTJSxH4_YIyI9u0M2hHPizjZPDqoHftNpZ11x2ic5H"
              />
            </div>
            <div className="flex justify-center transition-all duration-300 hover:opacity-100">
              <img 
                alt="Global Payment Circle" 
                className="h-7 filter brightness-125 object-contain" 
                referrerPolicy="no-referrer"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC0N7J7dCWGLIdvAY_xYN_QW3tgJa1QGT5kq5yJSWj112mtXsVUxz17d0QhxTQu-chG13zw0RGtOdLI9EnIW6jvDRhP1xuDTkEomltLXZ9sTluEKIUdv7H_jO5fOfDG3rTr9s9i5eqUEOjkz8LdVLYrQnMSL9HTZF-8n2ejXnBTKwmTck9O8wfdAKUR6L7gNdnkSakP7VWeuNxvC6ypNv2sh_0mmVDmCaeMKvnmwN66Ow1jY7PdpLBCBsJiGs1jFI_sg1pW0dlsZfFE"
              />
            </div>
            <div className="flex justify-center transition-all duration-300 hover:opacity-100">
              <img 
                alt="Blockchain Security Node" 
                className="h-7 filter brightness-125 object-contain" 
                referrerPolicy="no-referrer"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDePBi5kkbJ6kL9ubkCIg9rGDuPzzsd-h_9OETZ2BBNLQ9q8Q-VS26vudvUftSp2QTJHXeJHuURcvbn88jfC5ibUe8Lcckz4nRxQJnWnX1m9jOf-7C2pVD858I7fINi8MHy1YP2FpTkLWG4033AdizItfThp2YbQrqbtx-wFuCCW9FIdgNlrsaiSBs2cUFwyBWGiIYXEhpCIkQ-n8h-N-vPz2AF54Aywn65YvP-SewXN0UlW5pnvrmGqTBb-0p76-6CWNBYyrpDNhgK"
              />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
