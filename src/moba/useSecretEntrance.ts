import { useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const WORD = 'moba';
const TAPS = 5;

// 隠しページへの入口のうち、打鍵と連打の2つ。
// - キーボード: ページ上で「moba」と打つ
// - タッチ: カード裏のドット絵アバターを5回続けて押す
// もう1つの入口（カード裏の SECRET 欄のリンク）は Home.tsx にある
export function useSecretEntrance() {
  const navigate = useNavigate();
  const taps = useRef<number[]>([]);

  useEffect(() => {
    let typed = '';
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      // フォームに「moba」と書いただけで飛ばされないようにする
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-WORD.length);
      if (typed === WORD) navigate('/moba');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  // 2秒以内に5回。カードを裏返す操作と区別するため、呼び出し側で伝播を止める
  return useCallback(() => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 2000), now];
    if (taps.current.length >= TAPS) {
      taps.current = [];
      navigate('/moba');
    }
  }, [navigate]);
}
