import React, { useEffect, useRef, useState } from 'react';
import { useAssetOverrides } from '../engine/assetOverrides';
import type { MeteorClipKey } from '../engine/gacha';

export const METEOR_CLIPS: Record<MeteorClipKey, string> = {
  '3star-single': '/videos/3star-single.mp4',
  '4star-single': '/videos/4star-single.mp4',
  '4star-multi': '/videos/4star-multi.mp4',
  '5star-single': '/videos/5star-single.mp4',
  '5star-multi': '/videos/5star-multi.mp4',
  'capturing-radiance': '/videos/capturing-radiance.mp4',
};

interface MeteorSequenceProps {
  clipKey: MeteorClipKey;
  availableVideos: Record<MeteorClipKey, boolean>;
  onComplete: () => void;
  onSkip: () => void;
}

/**
 * Hidden preloader mounted on the root app so any local MP4 clips in /public/videos/
 * or IndexedDB Local Asset Overrides are decoded and ready with zero-frame delay.
 */
export const MeteorVideoPreloader: React.FC<{
  onStatusChange: (status: Record<MeteorClipKey, boolean>) => void;
}> = ({ onStatusChange }) => {
  const { getOverrideUrl } = useAssetOverrides();
  const statusRef = useRef<Record<MeteorClipKey, boolean>>({
    '3star-single': false,
    '4star-single': false,
    '4star-multi': false,
    '5star-single': false,
    '5star-multi': false,
    'capturing-radiance': false,
  });

  const mark = (key: MeteorClipKey, ok: boolean) => {
    if (statusRef.current[key] !== ok) {
      statusRef.current = { ...statusRef.current, [key]: ok };
      onStatusChange(statusRef.current);
    }
  };

  return (
    <div className="hidden" aria-hidden="true">
      {(Object.keys(METEOR_CLIPS) as MeteorClipKey[]).map((key) => {
        const src = getOverrideUrl(`video:${key}`) ?? METEOR_CLIPS[key];
        return (
          <video
            key={`${key}-${src}`}
            src={src}
            playsInline
            preload="auto"
            muted
            onCanPlayThrough={() => mark(key, true)}
            onError={() => mark(key, false)}
          />
        );
      })}
    </div>
  );
};

export const MeteorSequence: React.FC<MeteorSequenceProps> = ({
  clipKey,
  availableVideos,
  onComplete,
  onSkip,
}) => {
  const { getOverrideUrl } = useAssetOverrides();
  const overrideVideoSrc = getOverrideUrl(`video:${clipKey}`);
  const activeSrc = overrideVideoSrc ?? METEOR_CLIPS[clipKey];
  const hasPlayableVideo = Boolean(overrideVideoSrc) || availableVideos[clipKey];

  const [useCanvasFallback, setUseCanvasFallback] = useState(!hasPlayableVideo);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!hasPlayableVideo) {
      setUseCanvasFallback(true);
      return;
    }
    setUseCanvasFallback(false);
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = 0;
    const playPromise = vid.play();
    if (playPromise) {
      playPromise.catch(() => {
        setUseCanvasFallback(true);
      });
    }
  }, [clipKey, hasPlayableVideo, activeSrc]);

  // High-FPS HTML5 Canvas Night-Sky Meteor Fallback
  useEffect(() => {
    if (!useCanvasFallback) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 1920;
    const H = 1080;
    canvas.width = W;
    canvas.height = H;

    const isRadiance = clipKey === 'capturing-radiance';
    const is5Star =
      clipKey === '5star-single' || clipKey === '5star-multi' || isRadiance;
    const is4Star = clipKey === '4star-single' || clipKey === '4star-multi';
    const isMulti =
      clipKey === '4star-multi' || clipKey === '5star-multi' || isRadiance;

    const durationMs = isRadiance ? 4200 : is5Star ? 3800 : 3200;
    const startTime = performance.now();

    const stars = Array.from({ length: 140 }, (_, i) => ({
      x: (i * 239.7) % W,
      y: (i * 151.3) % (H * 0.78),
      r: 0.9 + (i % 3) * 0.7,
      phase: i * 0.7,
    }));

    const companionMeteors = isMulti
      ? Array.from({ length: 9 }, (_, i) => ({
          offsetX: (i - 4) * 58,
          offsetY: Math.abs(i - 4) * 26 + (i % 2) * 18,
          delay: 0.04 + (i % 4) * 0.03,
        }))
      : [];

    let rafId = 0;

    const drawMeteor = (
      x: number,
      y: number,
      tailLen: number,
      headRadius: number,
      coreColor: string,
      glowColor: string,
      angleRad: number,
    ) => {
      const dx = Math.cos(angleRad);
      const dy = Math.sin(angleRad);
      const tailX = x - dx * tailLen;
      const tailY = y - dy * tailLen;

      const tailGrad = ctx.createLinearGradient(x, y, tailX, tailY);
      tailGrad.addColorStop(0, coreColor);
      tailGrad.addColorStop(0.25, glowColor);
      tailGrad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.save();
      ctx.strokeStyle = tailGrad;
      ctx.lineWidth = headRadius * 1.45;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      const halo = ctx.createRadialGradient(x, y, 0, x, y, headRadius * 4.5);
      halo.addColorStop(0, '#FFFFFF');
      halo.addColorStop(0.28, coreColor);
      halo.addColorStop(0.65, glowColor);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, headRadius * 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.translate(x, y);
      const s = headRadius * 3.1;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(0, 0, s, 0);
      ctx.quadraticCurveTo(0, 0, 0, s);
      ctx.quadraticCurveTo(0, 0, -s, 0);
      ctx.quadraticCurveTo(0, 0, 0, -s);
      ctx.fill();
      ctx.restore();
    };

    const render = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#050817');
      sky.addColorStop(0.52, '#111c3c');
      sky.addColorStop(0.84, '#243a68');
      sky.addColorStop(1, '#394f7a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      for (const s of stars) {
        const a = 0.35 + 0.55 * Math.abs(Math.sin(elapsed * 0.002 + s.phase));
        ctx.fillStyle = `rgba(240, 246, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(218, 228, 248, 0.16)';
      for (let i = 0; i < 7; i++) {
        const cx = i * 330 - 80 + t * 40;
        const cy = H - 80 + Math.sin(i * 1.4) * 32;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 310, 120, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      const moveT = Math.min(1, t / 0.84);
      const eased = 1 - Math.pow(1 - moveT, 2.2);
      const mainX = 240 + eased * 1160;
      const mainY = 120 + eased * 590 + Math.sin(moveT * Math.PI) * 90;

      const shifted = t > 0.38;
      let coreColor = '#8fd4ff';
      let glowColor = 'rgba(72, 162, 255, 0.72)';

      if (shifted) {
        if (isRadiance) {
          coreColor = '#ff9ef0';
          glowColor = 'rgba(255, 168, 92, 0.85)';
        } else if (is5Star) {
          coreColor = '#ffe27a';
          glowColor = 'rgba(255, 174, 48, 0.88)';
        } else if (is4Star) {
          coreColor = '#d49cff';
          glowColor = 'rgba(164, 88, 240, 0.84)';
        }
      }

      for (const comp of companionMeteors) {
        const ct = Math.max(0, Math.min(1, (t - comp.delay) / 0.84));
        if (ct <= 0) continue;
        const ce = 1 - Math.pow(1 - ct, 2.1);
        const cx = 190 + ce * 1140 + comp.offsetX;
        const cy = 100 + ce * 580 + comp.offsetY + Math.sin(ct * Math.PI) * 70;
        drawMeteor(cx, cy, 240, 10, '#c4e6ff', 'rgba(84, 158, 255, 0.55)', 0.46);
      }

      if (isRadiance && t > 0.36) {
        const radProgress = Math.min(1, (t - 0.36) / 0.5);
        ctx.save();
        ctx.translate(mainX, mainY);
        ctx.rotate(elapsed * 0.004);
        for (let ring = 0; ring < 3; ring++) {
          ctx.strokeStyle =
            ring % 2 === 0
              ? `rgba(255, 154, 232, ${(0.55 * radProgress).toFixed(2)})`
              : `rgba(255, 214, 112, ${(0.65 * radProgress).toFixed(2)})`;
          ctx.lineWidth = 4 - ring;
          ctx.beginPath();
          ctx.ellipse(
            0,
            0,
            70 + ring * 55 + radProgress * 85,
            26 + ring * 22 + radProgress * 30,
            ring * 0.65,
            0,
            Math.PI * 2,
          );
          ctx.stroke();
        }
        ctx.restore();
      }

      drawMeteor(
        mainX,
        mainY,
        is5Star ? 560 : 420,
        is5Star ? 22 : is4Star ? 17 : 13,
        coreColor,
        glowColor,
        0.47,
      );

      if (t > 0.78) {
        const flashT = (t - 0.78) / 0.22;
        const flashColor = isRadiance
          ? `rgba(255, 224, 246, ${flashT.toFixed(3)})`
          : is5Star
            ? `rgba(255, 244, 206, ${flashT.toFixed(3)})`
            : is4Star
              ? `rgba(241, 224, 255, ${flashT.toFixed(3)})`
              : `rgba(232, 246, 255, ${flashT.toFixed(3)})`;
        ctx.fillStyle = flashColor;
        ctx.fillRect(0, 0, W, H);
      }

      if (t < 1) {
        rafId = window.requestAnimationFrame(render);
      } else {
        onComplete();
      }
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [useCanvasFallback, clipKey, onComplete]);

  return (
    <div
      data-testid="meteor-stage"
      data-clip={clipKey}
      className="relative w-[1920px] h-[1080px] bg-[#040714] overflow-hidden select-none"
    >
      {!useCanvasFallback ? (
        <video
          ref={videoRef}
          src={activeSrc}
          playsInline
          autoPlay
          onEnded={onComplete}
          onError={() => setUseCanvasFallback(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <canvas ref={canvasRef} className="w-full h-full block" />
      )}

      {/* Authentic Top-Right Skip Button */}
      <button
        type="button"
        onClick={onSkip}
        aria-label="Skip wish animation"
        className="absolute top-[36px] right-[48px] z-30 flex items-center gap-[8px] px-[26px] py-[10px] rounded-full bg-black/45 hover:bg-black/65 border border-white/35 text-[#f6f1e4] text-[20px] font-semibold tracking-wide backdrop-blur-sm transition cursor-pointer"
      >
        <span>Skip</span>
        <span aria-hidden="true">»</span>
      </button>
    </div>
  );
};
