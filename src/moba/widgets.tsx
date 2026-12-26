/* eslint-disable no-irregular-whitespace -- 全角スペースは当時の文体なので、そのまま使う */
import { useEffect, useRef, useState } from 'react';
import { isTelehoTime, pad, useNow } from './hooks';

// このページの遊びはすべて「操作できる」ことを条件にしている
// （DESIGN_SYSTEM.md「遊びは衣装ではなく機構」）。
// 見た目だけ平成にするのではなく、当時の不便と手触りを機構として置く。

// ---------------------------------------------------------------------------
// アクセスカウンター
// ---------------------------------------------------------------------------

const COUNTER_KEY = 'moba-counter';
const COUNTER_BASE = 19930; // 生まれ年にちなんだ初期値。本物の累計ではない

function bumpCounter(): number {
  try {
    const next = Number(localStorage.getItem(COUNTER_KEY) ?? COUNTER_BASE) + 1;
    localStorage.setItem(COUNTER_KEY, String(next));
    return next;
  } catch {
    return COUNTER_BASE + 1;
  }
}

export function AccessCounter() {
  // 訪問のたびに1つ進む。数えているのはこのブラウザの中だけ
  const [count] = useState(bumpCounter);
  const kiriban = count % 10 === 0 || /^(\d)\1+$/.test(String(count));
  return (
    <div>
      <div className="moba-counter">
        <span>あなたは</span>
        <span className="moba-digits" aria-label={`${count}`}>
          {pad(count, 7)
            .split('')
            .map((d, i) => (
              <b key={i} aria-hidden="true">
                {d}
              </b>
            ))}
        </span>
        <span>人目のお客様です</span>
      </div>
      <p className="moba-note">
        {kiriban ? (
          <span className="moba-new">★キリ番ゲット！！ BBSに報告してね（踏み逃げ禁止）★</span>
        ) : (
          <>キリ番を踏んだ人はBBSにカキコしてください。踏み逃げ禁止！</>
        )}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ダイヤルアップ接続
// ---------------------------------------------------------------------------

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

/** それっぽいモデムの音。録音ではなく、その場で合成している */
function playModem() {
  try {
    const AC = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const gain = ctx.createGain();
    gain.gain.value = 0.04;
    gain.connect(ctx.destination);

    const tone = (freq: number, start: number, len: number, type: OscillatorType = 'sine') => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      osc.connect(gain);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + len);
      return osc;
    };

    // ピポパ（ダイヤル）
    [697, 770, 852, 941, 697, 852, 770].forEach((f, i) => {
      tone(f, i * 0.11, 0.08);
      tone(1336, i * 0.11, 0.08);
    });
    // ピーヒョロロ
    tone(2100, 0.95, 0.5);
    const sweep = tone(980, 1.5, 0.9, 'square');
    sweep.frequency.linearRampToValueAtTime(2250, ctx.currentTime + 2.4);
    // ガガガ
    for (let i = 0; i < 24; i++) {
      tone(300 + Math.random() * 2400, 2.45 + i * 0.05, 0.05, 'sawtooth');
    }
    window.setTimeout(() => void ctx.close(), 4200);
  } catch {
    // 音が出せなくても接続はできる
  }
}

const MODEM_LOG = ['ATDT 0570-…', 'ピポパポピポパ', 'ピーーーーー', 'ヒョロロロロロ', 'ガガガガ ザーーー', 'ユーザー名とパスワードを確認中…'];

type DialState = 'idle' | 'warn' | 'dialing' | 'online';

export function DialUp({ children }: { children: React.ReactNode }) {
  const now = useNow();
  const teleho = isTelehoTime(now);
  const [state, setState] = useState<DialState>('idle');
  const [progress, setProgress] = useState(0);
  const [sound, setSound] = useState(true);

  useEffect(() => {
    if (state !== 'dialing') return;
    const id = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          window.clearInterval(id);
          setState('online');
          return 100;
        }
        return p + 4;
      });
    }, 150);
    return () => window.clearInterval(id);
  }, [state]);

  const dial = () => {
    setProgress(0);
    setState('dialing');
    if (sound) playModem();
  };

  const hoursLeft = (23 - now.getHours() + 24) % 24;

  if (state === 'online') {
    return (
      <>
        <p className="moba-note" style={{ color: '#66ff66' }}>
          ● 接続しました（速度 33,600 bps）
          <button type="button" className="moba-linklike" onClick={() => setState('idle')}>切断する（お母さんが電話を使います）</button>
        </p>
        {children}
      </>
    );
  }

  return (
    <div className="moba-win" role="group" aria-label="ダイヤルアップ接続">
      <div className="moba-win-title">
        <span>ダイヤルアップ接続</span>
        <span aria-hidden="true">_ □ ×</span>
      </div>
      <div className="moba-win-body">
        {state === 'idle' && (
          <>
            <p>
              現在時刻 {pad(now.getHours())}:{pad(now.getMinutes())}:{pad(now.getSeconds())}
              {teleho ? (
                <b style={{ color: '#006600' }}>テレホタイムです。つなぎ放題！</b>
              ) : (
                <b style={{ color: '#cc0000' }}>テレホタイムまであと約{hoursLeft}時間</b>
              )}
            </p>
            <p>この章を読むには、インターネットに接続する必要があります。</p>
            <label>
              <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} /> モデムの音を出す
            </label>
            <div className="moba-win-row">
              <button onClick={() => (teleho ? dial() : setState('warn'))}>接続</button>
              <button onClick={() => setState('online')}>フレッツ・ADSLを契約する</button>
            </div>
          </>
        )}
        {state === 'warn' && (
          <>
            <p>
              <b>⚠ いまは23時より前です。</b>
            </p>
            <p>3分ごとに電話代がかかります。来月の請求書を見たお母さんに怒られますが、よろしいですか？</p>
            <div className="moba-win-row">
              <button onClick={dial}>はい</button>
              <button onClick={() => setState('idle')}>23時まで待つ</button>
            </div>
          </>
        )}
        {state === 'dialing' && (
          <>
            <p>接続しています…（家の電話は使えなくなります）</p>
            <div className="moba-progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
              <i style={{ width: `${progress}%` }} />
            </div>
            <div className="moba-modem-log">
              {MODEM_LOG.slice(0, Math.min(MODEM_LOG.length, Math.floor(progress / 16) + 1)).join(' … ')}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 掲示板（自宅サーバー運用）
// ---------------------------------------------------------------------------

type Post = { name: string; date: string; body: string; admin?: boolean };

const SEED_POSTS: Post[] = [
  { name: '管理人', date: '2004/11/04(木) 16:12', body: '掲示板つくりました！！\n下校したらここに集合で。', admin: true },
  { name: 'たかし', date: '2004/11/04(木) 16:31', body: 'きたよ' },
  { name: '管理人', date: '2004/11/04(木) 16:33', body: 'おー！！つながった！！', admin: true },
  { name: 'ゆうき', date: '2004/11/04(木) 16:40', body: 'いる？' },
  { name: 'たかし', date: '2004/11/04(木) 16:41', body: 'いるよ' },
  { name: 'ゆうき', date: '2004/11/05(金) 17:02', body: 'このサイト、パソコン消したら見れなくなるってマジ？' },
  { name: '管理人', date: '2004/11/05(金) 17:05', body: 'マジ。うちのパソコンがサーバーなので', admin: true },
  { name: '通りすがり', date: '2004/11/09(火) 02:48', body: 'ポートが全部あいてますよ' },
  { name: '管理人', date: '2004/11/09(火) 16:20', body: '>>通りすがり\nありがとうございます！！（意味はわかってない）', admin: true },
];

const BBS_KEY = 'moba-bbs';

function loadPosts(): Post[] {
  try {
    const raw = JSON.parse(localStorage.getItem(BBS_KEY) ?? '[]');
    return Array.isArray(raw) ? (raw as Post[]).slice(-30) : [];
  } catch {
    return [];
  }
}

function stamp(d: Date): string {
  const w = '日月火水木金土'[d.getDay()];
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}(${w}) ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function Bbs() {
  const [posts, setPosts] = useState<Post[]>(loadPosts);
  const [name, setName] = useState('');
  const [body, setBody] = useState('');
  const [hacked, setHacked] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = body.trim().slice(0, 200);
    if (!text) return;
    // 当時の掲示板は入力をそのまま表示していた。ここでは実行はせず、
    // 「実行されてしまった」という結果だけを再現する
    if (/<\s*script/i.test(text)) {
      setHacked(true);
      window.setTimeout(() => setHacked(false), 5200);
    }
    const next = [...posts, { name: name.trim().slice(0, 20) || '名無しさん', date: stamp(new Date()), body: text }].slice(-30);
    setPosts(next);
    setBody('');
    try {
      localStorage.setItem(BBS_KEY, JSON.stringify(next));
    } catch {
      // 保存できなくても表示はする
    }
  };

  const all = [...SEED_POSTS, ...posts];

  return (
    <div className="moba-bbs">
      {hacked && (
        <div className="moba-hacked" role="alert">
          <p className="moba-blink">＼(^o^)／ ｵﾜﾀ</p>
          <p>この掲示板はハッキングされますた</p>
          <p style={{ fontSize: 12, marginTop: 8 }}>
            …というのは演出で、何も実行されていません。
            <br />
            当時の掲示板には、こういう穴がよくありました。
          </p>
        </div>
      )}
      <h3>☆ けいじばん ☆</h3>
      <p style={{ textAlign: 'center', fontSize: 12 }}>
        荒らし・宣伝・タグの打ちっぱなしは禁止です。&lt;marquee&gt; と &lt;script&gt; は絶対に書かないでください。絶対にです。
      </p>
      <form className="moba-bbs-form" onSubmit={submit}>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="おなまえ（省略すると名無しさん）" maxLength={20} aria-label="おなまえ" />
        <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="コメント" rows={2} maxLength={200} aria-label="コメント" />
        <button type="submit">カキコする</button>
      </form>
      <p style={{ fontSize: 11, color: '#555' }}>※書き込みはあなたのブラウザの中にだけ保存されます。管理人には届きません。</p>
      <div className="moba-posts">
        {all
          .map((p, i) => ({ p, no: i + 1 }))
          .reverse()
          .map(({ p, no }) => {
            const marquee = /<\s*marquee\s*>/i.test(p.body);
            const text = p.body.replace(/<\s*\/?\s*marquee\s*>/gi, '');
            return (
              <div className="moba-post" key={no}>
                <div className="meta">
                  [{no}] 投稿者：<b className={p.admin ? 'admin' : undefined}>{p.name}</b>　投稿日：{p.date}
                </div>
                {marquee ? (
                  <div className="moba-marquee body" style={{ ['--speed' as string]: '8s' }}>
                    <span>{text}</span>
                  </div>
                ) : (
                  <div className="body">{p.body}</div>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}

/** 金色の羽を生やして絢爛豪華にしていたアバター */
export function Avatar() {
  const [gorgeous, setGorgeous] = useState(true);
  return (
    <div style={{ textAlign: 'center' }}>
      <img
        className="moba-avatar-img"
        src={gorgeous ? '/moba/avatar-gorgeous.png' : '/moba/avatar-plain.png'}
        alt={gorgeous ? '金色の羽と王冠をつけた絢爛豪華なアバター' : '白いTシャツの初期アバター'}
        width={220}
        height={220}
      />
      <button className="moba-toggle" onClick={() => setGorgeous((v) => !v)}>
        {gorgeous ? '装備を全部はずす' : 'レアアイテムを全部つける'}
      </button>
      <p className="moba-note">
        {gorgeous ? '当時のアバターのイメージ（再現イラスト）' : '初期アバター。みんな最初はこれだった'}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 弾幕の流れる動画プレーヤー
// ---------------------------------------------------------------------------

const SEED_COMMENTS = [
  'うぽつ',
  'ｗｗｗｗｗｗｗｗ',
  '8888888888888',
  '青鬼きたああああああ',
  '逃げてええええええ',
  '※音量注意',
  '友達の声でかいｗｗ',
  'そこのタンスだ！',
  'ｷﾀ━━━(ﾟ∀ﾟ)━━━!!',
  'part2はよ',
  '弾幕薄いよ！なにやってんの！',
  'もっと評価されるべき',
  'ここすき',
  '伸びろ',
];

type Flying = { id: number; text: string; top: number };

export function DanmakuPlayer({ poster, posterAlt }: { poster: string; posterAlt: string }) {
  const now = useNow();
  const [text, setText] = useState('');
  const [flying, setFlying] = useState<Flying[]>([]);
  const nextId = useRef(1);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim().slice(0, 40);
    if (!t) return;
    const id = nextId.current++;
    setFlying((f) => [...f, { id, text: t, top: 8 + ((id * 23) % 70) }]);
    setText('');
  };

  // 毎分0〜5秒のあいだ、時報が割り込む
  const jihou = now.getSeconds() < 6;

  return (
    <div className="moba-player">
      <div className="moba-player-title">【実況】青鬼を友達とやってみた part1【コラボ】</div>
      <div className="moba-stage">
        <img src={poster} alt={posterAlt} />
        {SEED_COMMENTS.map((c, i) => (
          <span
            key={c}
            className={`moba-comment${i % 5 === 3 ? ' big' : ''}`}
            style={{
              top: `${6 + ((i * 13) % 78)}%`,
              ['--dur' as string]: `${5 + (i % 4)}s`,
              ['--delay' as string]: `${i * 0.8}s`,
              color: i % 6 === 4 ? '#ff3333' : i % 7 === 5 ? '#ffff66' : '#ffffff',
            }}
          >
            {c}
          </span>
        ))}
        {flying.map((f) => (
          <span
            key={f.id}
            className="moba-comment once"
            style={{ top: `${f.top}%`, ['--dur' as string]: '5s', color: '#66ff66' }}
            onAnimationEnd={() => setFlying((cur) => cur.filter((x) => x.id !== f.id))}
          >
            {f.text}
          </span>
        ))}
        {jihou && (
          <div className="moba-jihou" role="status">
            ♪ 時報：{pad(now.getHours())}時{pad(now.getMinutes())}分をお知らせします（いいところで割り込む）
          </div>
        )}
      </div>
      <form className="moba-player-bar" onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="コメントを入力（流れます）" maxLength={40} aria-label="コメント" />
        <button type="submit">コメント</button>
      </form>
      <div className="moba-player-meta">再生 1,107　コメント 14　マイリスト 2　／　タグ：実況プレイ動画　青鬼　もっと評価されるべき（自演）</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 構文くらべ（同じことをするのに、言語ごとに書き方が違う）
// ---------------------------------------------------------------------------

// 題材は「3の倍数と3がつく数字のときだけアホになる」。
// 15 までなら「3がつく」は「10で割った余りが3」で足りる
const SYNTAX: { name: string; note: string; code: string; cls?: string }[] = [
  {
    name: 'なでしこ',
    note: '日本語で書ける。文の終わりは「。」',
    cls: 'nadeshiko',
    code: `Nを1から15まで繰り返す
　　もし、(N%3=0)または(N%10=3)ならば
　　　　「{N}（アホ）」を表示。
　　違えば
　　　　Nを表示。`,
  },
  {
    name: 'HSP',
    note: 'repeat と loop ではさむ。余りの記号がなぜか ￥（\\）',
    code: `repeat 15
    n = cnt + 1
    if (n \\ 3 = 0) or (n \\ 10 = 3) {
        mes "" + n + "（アホ）"
    } else {
        mes n
    }
loop`,
  },
  {
    name: 'PHP',
    note: '記号が増える。$ と ; を1つ忘れると真っ白になる',
    code: `<?php
for ($i = 1; $i <= 15; $i++) {
    if ($i % 3 == 0 || $i % 10 == 3) {
        echo "{$i}（アホ）<br>";
    } else {
        echo "{$i}<br>";
    }
}
?>`,
  },
];

const AHO = (n: number) => n % 3 === 0 || n % 10 === 3;

export function SyntaxCompare() {
  const [i, setI] = useState(0);
  const cur = SYNTAX[i];
  return (
    <div className="moba-syntax">
      <p className="moba-note" style={{ margin: '0 0 6px' }}>
        お題：1から15まで数える。<b>3の倍数と3がつく数字のときだけアホになる</b>（当時はやっていた、世界のナベアツのネタ）
      </p>
      <div className="moba-syntax-tabs" role="group" aria-label="言語を切り替える">
        {SYNTAX.map((l, n) => (
          <button key={l.name} className="moba-toggle" aria-pressed={n === i} onClick={() => setI(n)}>
            {l.name}
          </button>
        ))}
      </div>
      <pre className={`moba-code${cur.cls ? ` ${cur.cls}` : ''}`}>{cur.code}</pre>
      <p className="moba-note" style={{ marginTop: 4 }}>{cur.note}</p>
      <div className="moba-code term moba-aho" role="img" aria-label="実行結果。3、6、9、12、13、15 のときだけアホになる">
        {Array.from({ length: 15 }, (_, k) => k + 1).map((n) => (
          <span key={n} className={AHO(n) ? 'aho' : undefined}>
            {n}
            {AHO(n) ? '（アホ）' : ''}
          </span>
        ))}
      </div>
      <p className="moba-note" style={{ marginTop: 4 }}>↑ 実行結果はどれも同じ。書き方だけが違う。</p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// コードの切り替え（角カッコに慣れたころに言語が変わる）
// ---------------------------------------------------------------------------

const OBJC = `// 2013年。角カッコにやっと目が慣れてきた
NSString *name = @"モバ";
UILabel *label = [[UILabel alloc]
    initWithFrame:CGRectMake(0, 0, 320, 44)];
[label setText:[NSString
    stringWithFormat:@"こんにちは、%@", name]];
[self.view addSubview:label];`;

const SWIFT = `// 2014年6月。「これからはこっちです」
let name = "モバ"
let label = UILabel(frame: CGRect(x: 0, y: 0, width: 320, height: 44))
label.text = "こんにちは、\\(name)"
view.addSubview(label)
// ※このあと毎年のように書き方が変わります`;

export function LanguageSwitch() {
  const [swift, setSwift] = useState(false);
  return (
    <div>
      <button className="moba-toggle" onClick={() => setSwift((v) => !v)}>
        {swift ? '← Objective-C に戻す' : 'WWDC 2014 を見る →'}
      </button>
      <pre className="moba-code">{swift ? SWIFT : OBJC}</pre>
    </div>
  );
}
