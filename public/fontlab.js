// フォントの比較用パネル。URL に ?fontlab を付けたときだけ index.html から読み込まれる。
// パターンを選ぶと、Google Fonts の読み込みと CSS 変数（--font-display / --font-body / --font-mono）
// をその場で差し替える。実測値は 2026-12-26 にトップページを Chrome で開いて測ったもの
// （フォントファイルの合計と、Google Fonts の CSS の転送量の和）。数字キー 1〜5 でも切り替えられる。選んだパターンは再読み込み後も残る。
(function () {
  var SYS_MARU = "'Hiragino Maru Gothic ProN', system-ui, sans-serif";
  var SYS_KAKU = "'Hiragino Kaku Gothic ProN', 'Noto Sans JP', system-ui, sans-serif";
  var SYS_MONO = "ui-monospace, 'SF Mono', 'Menlo', monospace";
  var MARU = "'Zen Maru Gothic', " + SYS_MARU;
  var KAKU = "'Zen Kaku Gothic New', " + SYS_KAKU;
  var MONO = "'JetBrains Mono', 'Menlo', monospace";

  var PATTERNS = [
    {
      name: 'いま',
      note: '3書体・9ウェイト ／ 実測: 約70ファイル・計 約800KB',
      families: ['Zen+Maru+Gothic:wght@400;500;700;900', 'Zen+Kaku+Gothic+New:wght@400;500;700', 'JetBrains+Mono:wght@400;700'],
      display: MARU, body: KAKU, mono: MONO,
    },
    {
      name: 'ウェイトを絞る',
      note: '3書体・5ウェイト ／ 実測: 約65ファイル・計 約740KB',
      families: ['Zen+Maru+Gothic:wght@500;700', 'Zen+Kaku+Gothic+New:wght@400;700', 'JetBrains+Mono:wght@400'],
      display: MARU, body: KAKU, mono: MONO,
    },
    {
      name: '丸ゴに統一',
      note: '1書体・2ウェイト（本文も丸ゴ） ／ 実測: 約50ファイル・計 約640KB',
      families: ['Zen+Maru+Gothic:wght@400;700'],
      display: MARU, body: MARU, mono: SYS_MONO,
    },
    {
      name: '見出しだけ',
      note: '見出しのみ丸ゴ 700 ／ 実測: 約17ファイル・計 約230KB',
      families: ['Zen+Maru+Gothic:wght@700'],
      display: MARU, body: SYS_KAKU, mono: SYS_MONO,
    },
    {
      name: 'Web フォントなし',
      note: 'すべて端末のフォント ／ 0ファイル・0KB',
      families: [],
      display: SYS_MARU, body: SYS_KAKU, mono: SYS_MONO,
    },
  ];

  var KEY = 'fontlab-pattern';
  var current = Math.min(PATTERNS.length - 1, Math.max(0, parseInt(sessionStorage.getItem(KEY) || '0', 10) || 0));

  function fontLinks() {
    return Array.prototype.slice.call(document.querySelectorAll('link[href*="fonts.googleapis.com/css2"]'));
  }

  var panel = document.createElement('div');
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', 'フォントの比較');
  panel.style.cssText =
    'position:fixed;right:12px;bottom:12px;z-index:2147483647;max-width:min(360px,calc(100vw - 24px));' +
    'padding:10px;border-radius:12px;background:#1c1b1a;color:#f5f4f2;box-shadow:0 6px 24px rgba(0,0,0,.3);' +
    "font:12px/1.5 -apple-system,BlinkMacSystemFont,'Hiragino Sans',sans-serif;";

  var title = document.createElement('div');
  title.textContent = 'フォントの比較（1〜5 キーでも切り替え）';
  title.style.cssText = 'font-weight:700;margin-bottom:8px;opacity:.75';
  panel.appendChild(title);

  var row = document.createElement('div');
  row.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px';
  panel.appendChild(row);

  var info = document.createElement('div');
  info.style.cssText = 'margin-top:8px;opacity:.9';
  panel.appendChild(info);

  var buttons = PATTERNS.map(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = (i + 1) + ' ' + p.name;
    b.style.cssText =
      'appearance:none;border:1px solid rgba(255,255,255,.25);border-radius:8px;padding:5px 9px;cursor:pointer;' +
      'font:inherit;color:inherit;background:transparent';
    b.addEventListener('click', function () { apply(i); });
    row.appendChild(b);
    return b;
  });

  var timer = null;
  function report() {
    var faces = [];
    document.fonts.forEach(function (f) { faces.push(f); });
    var loaded = faces.filter(function (f) { return f.status === 'loaded'; }).length;
    var loading = faces.filter(function (f) { return f.status === 'loading'; }).length;
    info.textContent = PATTERNS[current].note + ' ／ 読み込んだフォントファイル ' + loaded + '個' + (loading ? '（読み込み中 ' + loading + '）' : '');
  }

  function apply(i) {
    current = i;
    sessionStorage.setItem(KEY, String(i));
    var p = PATTERNS[i];

    fontLinks().forEach(function (l) { l.remove(); });
    if (p.families.length) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=' + p.families.join('&family=') + '&display=swap';
      document.head.appendChild(link);
    }

    var root = document.documentElement.style;
    root.setProperty('--font-display', p.display);
    root.setProperty('--font-body', p.body);
    root.setProperty('--font-mono', p.mono);

    buttons.forEach(function (b, j) {
      var on = j === i;
      b.setAttribute('aria-pressed', String(on));
      b.style.background = on ? '#f5f4f2' : 'transparent';
      b.style.color = on ? '#1c1b1a' : 'inherit';
      b.style.fontWeight = on ? '700' : '400';
    });

    report();
    clearInterval(timer);
    var n = 0;
    timer = setInterval(function () { report(); if (++n > 20) clearInterval(timer); }, 500);
  }

  addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= PATTERNS.length) apply(n - 1);
  });

  function mount() {
    document.body.appendChild(panel);
    apply(current);
  }
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);
})();
