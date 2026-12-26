import { useEffect, useState } from 'react';

/** 1秒ごとに進む時計 */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export const pad = (n: number, len = 2) => String(n).padStart(len, '0');

/** テレホーダイの定額時間帯は 23時〜翌8時 */
export function isTelehoTime(d: Date): boolean {
  const h = d.getHours();
  return h >= 23 || h < 8;
}

// ---------------------------------------------------------------------------
// マウスについてくる星（当時の定番スクリプト）
// ---------------------------------------------------------------------------

export function useSparkleTrail(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const glyphs = ['★', '☆', '✦', '＊'];
    const colors = ['#ffff66', '#ff66cc', '#66ffff', '#66ff66'];
    let last = 0;
    const onMove = (e: PointerEvent) => {
      const t = performance.now();
      if (t - last < 70) return;
      last = t;
      const el = document.createElement('span');
      el.className = 'moba-sparkle';
      el.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      el.style.left = `${e.clientX + 6}px`;
      el.style.top = `${e.clientY + 6}px`;
      el.style.color = colors[Math.floor(Math.random() * colors.length)];
      document.body.appendChild(el);
      window.setTimeout(() => el.remove(), 700);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.querySelectorAll('.moba-sparkle').forEach((n) => n.remove());
    };
  }, [enabled]);
}
