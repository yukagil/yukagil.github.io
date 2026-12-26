// 隠しページ用の挿絵。ゲーム画面そのものは載せられないので、
// 記憶のイメージを自前で描いている（実際の画面の写しではない）。

type ArtProps = { className?: string };

/** カタカナだらけの携帯ゲーム機の画面。実際のゲーム画面ではなく、記憶のイメージ */
export function KatakanaScreen({ className }: ArtProps) {
  const names = ['ピカチュウ', 'ヒトカゲ', 'ゼニガメ', 'フシギダネ', 'コイキング'];
  return (
    <svg className={className} viewBox="0 0 150 240" role="img" aria-label="カタカナの名前が並ぶ携帯ゲーム機の画面">
      <rect x="4" y="4" width="142" height="232" rx="10" fill="#c9c9c4" stroke="#8d8d88" strokeWidth="2" />
      <rect x="14" y="16" width="122" height="112" rx="6" fill="#6b6f78" />
      <rect x="26" y="24" width="98" height="94" fill="#9bab3a" />
      {names.map((n, i) => (
        <text key={n} x="40" y={42 + i * 17} fontSize="14" fontFamily="'DotGothic16', monospace" fill="#1f3a12">
          {n}
        </text>
      ))}
      <text x="29" y="42" fontSize="10" fontFamily="monospace" fill="#1f3a12">▶</text>
      {/* 十字キーとボタン */}
      <rect x="24" y="162" width="36" height="12" rx="2" fill="#333" />
      <rect x="36" y="150" width="12" height="36" rx="2" fill="#333" />
      <circle cx="104" cy="172" r="9" fill="#8a1c4a" />
      <circle cx="126" cy="160" r="9" fill="#8a1c4a" />
      <rect x="52" y="206" width="18" height="5" rx="2.5" fill="#777" transform="rotate(-20 61 208)" />
      <rect x="78" y="206" width="18" height="5" rx="2.5" fill="#777" transform="rotate(-20 87 208)" />
    </svg>
  );
}
