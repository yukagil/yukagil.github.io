/* eslint-disable no-irregular-whitespace -- 全角スペースは当時の文体なので、そのまま使う */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './moba.css';
import { KatakanaScreen } from './art';
import {
  AccessCounter,
  Avatar,
  Bbs,
  DanmakuPlayer,
  DialUp,
  LanguageSwitch,
  SyntaxCompare,
} from './widgets';
import { useSparkleTrail } from './hooks';

// 隠しページ「モバのホームページ」。
// 管理人のデジタル個人史を、平成の個人ホームページの体裁で載せる。
// 入口は Home 側に隠してある（「moba」と打鍵、カード裏のアバター連打、カード裏の SECRET 欄）。

declare const __BUILD_DATE__: string;

const NAV: [string, string][] = [
  ['about', 'ぷろふ'],
  ['pokemon', '幼稚園'],
  ['teleho', '〜小4'],
  ['server', '小5〜6'],
  ['keitai', '中学'],
  ['nico', '高校'],
  ['univ', '大学'],
  ['dena', '就職'],
  ['link', 'リンク'],
];

function Rainbow({ text }: { text: string }) {
  return (
    <span className="moba-rainbow" aria-label={text}>
      {text.split('').map((ch, i) => (
        <span key={i} aria-hidden="true" style={{ animationDelay: `${i * -0.15}s` }}>
          {ch}
        </span>
      ))}
    </span>
  );
}

function Chapter({ id, years, title, lead, children }: {
  id: string;
  years: string;
  title: string;
  lead: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id}>
      <div className="moba-chapter-head">
        <span className="yr">{years}</span>
        <h2>{title}</h2>
      </div>
      <p className="moba-lead">{lead}</p>
      {children}
    </section>
  );
}

function Fig({ src, alt, caption, children, float }: {
  src?: string;
  alt?: string;
  caption: React.ReactNode;
  children?: React.ReactNode;
  float?: boolean;
}) {
  return (
    <figure className={`moba-fig${float ? ' float' : ''}`}>
      {src ? <img src={src} alt={alt ?? ''} loading="lazy" /> : children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

const PERL = `use Amon2::Web::Dispatcher::RouterBoom;

get '/' => sub {
    my ($c) = @_;
    my @users = map  { $_->[0] }
                sort { $b->[1] <=> $a->[1] }
                map  { [ $_, $_->{login_count} ] } @{ $c->stash->{users} || [] };
    return $c->render('index.tx', { users => \\@users });
};

1;  # ← これがないと動かない`;

export default function Moba() {
  const [sparkle, setSparkle] = useState(true);
  useSparkleTrail(sparkle);

  // 隠しページなので検索には出さない。書体もこのページでだけ読み込む
  useEffect(() => {
    const prevTitle = document.title;
    document.title = '☆モバのホームページ☆';
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=DotGothic16&display=swap';
    document.head.append(robots, font);
    document.getElementById('root')?.scrollTo({ top: 0, behavior: 'instant' });
    return () => {
      document.title = prevTitle;
      robots.remove();
      font.remove();
    };
  }, []);

  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <div className="moba">
      <div className="moba-top-marquee moba-marquee" style={{ ['--speed' as string]: '24s' }}>
        <span>
          ★☆ ょぅこそ モバのホームページへ ☆★　このサイトは Internet Explorer 6.0 以上、800×600 でご覧ください　★　リンクフリーですが、貼るときはBBSに一言ください　★　無断転載禁止　★　荒らしはスルーでお願いします
        </span>
      </div>

      <div className="moba-wrap">
        <header className="moba-header">
          <p className="moba-sub">～ Welcome to MOBA&apos;s HomePage ～</p>
          <h1 className="moba-title">
            <Rainbow text="☆モバのホームページ☆" />
          </h1>
          <p className="moba-sub">「モバ」と呼ばれた男の、デジタル個人史</p>
          <AccessCounter />
          <p className="moba-note">
            Sorry, this page is Japanese only.　／　最終更新日：{__BUILD_DATE__}
            <span className="moba-new">NEW!</span>
            <br />
            ※本サイトは管理人の記憶にもとづいています。記憶はだいぶ怪しいです。
          </p>
          <nav className="moba-nav" aria-label="もくじ">
            {NAV.map(([id, label]) => (
              <button key={id} onClick={() => jump(id)}>
                {label}
              </button>
            ))}
          </nav>
          <p className="moba-note">
            <label>
              <input type="checkbox" checked={sparkle} onChange={(e) => setSparkle(e.target.checked)} /> マウスに星をつける
            </label>
          </p>
        </header>

        <hr className="moba-hr" />

        {/* ---------------------------------------------------------- */}
        <section id="about" className="moba-box">
          <h2>■ 管理人ぷろふぃーる</h2>
          <table className="moba-table">
            <tbody>
              <tr><th>HN</th><td>モバ（由来：モバゲーをやりすぎたため。本当にそう呼ばれていた）</td></tr>
              <tr><th>生まれ</th><td>1993年。平成5年。インターネットと一緒に大きくなった世代</td></tr>
              <tr><th>装備</th><td>黄色い G'zOne → ガラケー（バッテリーパック×3）→ IS03 → Xperia acro → iPhone 5</td></tr>
              <tr><th>現在</th><td>プロダクトをつくる仕事をしています（<Link to="/">表のページ</Link>をどうぞ）</td></tr>
            </tbody>
          </table>
        </section>

        {/* ---------------------------------------------------------- */}
        <Chapter id="pokemon" years="1993〜1999 ／ ようちえん" title="第0章　はじめての文字はカタカナ" lead="すべてはポケモン赤・緑から始まった。">
          <div className="moba-story">
            <p>
              最初に遊んだゲームは、<strong>ゲームボーイ</strong>の<strong>ポケットモンスター 赤・緑</strong>。
              画面の文字がカタカナだったので、ひらがなより先にカタカナを覚えた。
            </p>
            <p>
              家には青緑の<strong>初代 iMac</strong> があった。インターネットを始めたのも、たぶんこの Mac だ。
            </p>
          </div>
          <div className="moba-figs">
            <Fig caption="名前がぜんぶカタカナ（イメージ図。管理人画）">
              <KatakanaScreen />
            </Fig>
            <Fig src="/moba/imac-bondi.png" alt="初代 iMac（ボンダイブルー）" caption="初代 iMac。中が透けて見える" />
          </div>
        </Chapter>

        <hr className="moba-hr" />

        <Chapter id="teleho" years="1999ごろ〜2003 ／ 年長〜小4" title="第1章　夜だけ定額の民" lead="インターネットは、夜11時から朝8時までのものだった。">
          <p className="moba-memo" style={{ marginBottom: 10 }}>
            <b>テレホーダイ</b>：当時のネットは電話回線でつなぎ、つないだ時間だけ電話代がかかった。
            これは23時〜翌8時だけ定額になるサービス。みんなが23時に一斉につなぐので、その時間帯は「テレホタイム」と呼ばれた。
          </p>
          <DialUp>
            <div className="moba-story">
              <p>
                うちのネットは、夜だけ定額の<strong>テレホーダイ</strong>だった。23時を過ぎるとつなぎ放題になる。
                子どもなのに夜ふかしをして、インターネットに明け暮れた。
              </p>
              <p>
                そのうち回線が<strong>フレッツ・ADSL</strong>になり、時間を気にしなくてよくなった。
                パソコンも<strong>ドスパラ</strong>で買ったカスタムPCに替わった。
              </p>
              <p>
                ネットで何をしていたかというと、<strong>おもしろフラッシュ倉庫</strong>でフラッシュを見て、<strong>クター</strong>のミニゲームで遊んでいた。
                裏技サイトの <strong>Wazap!</strong> でポケモンの<strong>ミュウ</strong>を出す裏技を調べて、試したりもした。
              </p>
              <p className="moba-memo">
                <b>おもしろフラッシュ</b>：ブラウザで動く短いアニメやゲーム。動画サイトができる前の、ネットの娯楽の主役だった。
                <b>Wazap!（ワザップ）</b>：みんながゲームの裏技を投稿するサイト。ウソの裏技もたくさんあった。
              </p>
            </div>
          </DialUp>
        </Chapter>

        <hr className="moba-hr" />

        <Chapter id="server" years="2004〜2005 ／ 小5〜小6" title="第2章　ホームページ・ビルダーと自宅サーバー" lead="下校後も友達としゃべりたかった。だから、掲示板をつくった。">
          <div className="moba-story">
            <p>
              <strong>ホームページ・ビルダー</strong>でサイトを作り、掲示板を置いた。
              自宅のPCをそのまま<strong>サーバー</strong>として動かしていて、つながればよかったので、セキュリティホールはガバガバだった。
            </p>
            <p>
              何か意味のあることをしていたわけではない。オンラインで友達とつながる、それだけが面白かった。
              数年後に<strong>学校裏サイト</strong>と呼ばれて問題になる類のものだが、事故は、たぶん起きていない。
            </p>
            <p className="moba-memo">
              <b>ホームページ・ビルダー</b>：HTML を知らなくても、ワープロのように個人サイトが作れた定番ソフト。
              文字を大きくして、色をつけて、流す。それだけで世界に発信した気になれた。
            </p>
          </div>

          <div className="moba-box" style={{ padding: 0, borderColor: '#ff6666' }}>
            <Bbs />
          </div>
          <p className="moba-note">↑ 当時の掲示板の再現です。書き込めます。投稿例は作り物です。</p>

          <div className="moba-story" style={{ marginTop: 16 }}>
            <p>
              最初のケータイもこのころ。お下がりでもらった、プリペイド式の <strong>G&apos;zOne</strong> だ。
              限定色のイエローで、ゴツくて、落としても壊れなかった。
            </p>
            <p className="moba-memo">
              <b>G&apos;zOne</b>：カシオの防水・耐衝撃ケータイ。黄色は「MAKKI」という名前で、限定販売だった（
              <a href="https://k-tai.watch.impress.co.jp/cda/article/news_toppage/3332.html" target="_blank" rel="noreferrer">当時の記事</a>）。
            </p>
          </div>
          <div className="moba-figs">
            <Fig float src="/moba/gzone-yellow.png" alt="黄色い G'zOne の再現イラスト" caption="持っていたのは限定色のイエロー（再現イラスト）" />
          </div>
        </Chapter>

        <hr className="moba-hr" />

        <Chapter id="keitai" years="2006〜2008 ／ 中学" title="第3章　「モバ」誕生" lead="モバゲーをやりすぎて、あだ名が「モバ」になった。">
          <div className="moba-story">
            <p>
              中学は<strong>ガラケー</strong>の時代。とにかく<strong>オンラインゲーム</strong>にはまっていた。
              ケータイを開けば<strong>モバゲー</strong>。やりすぎて<strong>バッテリーパック</strong>を膨らませては壊し、を繰り返したので、常に3つ持ち歩いていた。
            </p>
            <p>
              モバゲーの<strong>アバター</strong>には金色の羽を生やして、とにかく絢爛豪華にしていた。
            </p>
          </div>
          <Avatar />

          <div className="moba-story" style={{ marginTop: 14 }}>
            <p>
              いちばんはまったのは <strong>MMORPG</strong>。知らない人たちと同じ世界に同時につないで、一緒に冒険するゲームだ。
              ケータイでは<strong>エターナルゾーン</strong>と<strong>みんなdeクエスト</strong>、パソコンでは<strong>メイプルストーリー</strong>。ずっと誰かとつながっていた。
            </p>
            <p>
              撃ち合いで対戦する <strong>FPS</strong> にも明け暮れた。<strong>サドンアタック</strong>だ。
              ブラウザで不思議な生き物を飼う<strong>リヴリーアイランド</strong>もやっていた。
            </p>
            <p>
              やりこみすぎて、みんなdeクエストの<strong>攻略サイト</strong>まで作った。ケータイでホームページが作れる<strong>魔法のiらんど</strong>に、タグ辞典サイトの HTML をコピペして組んだものだ。
              <strong>アクセスカウンター</strong>で比べると、攻略サイトの中で2番目くらいに人が来ていた。
            </p>
            <p>
              遊ぶだけでは足りず、自分でもゲームを作りたくなった。<strong>プログラミング</strong>というものに出会ったのは、このときだ。
            </p>
            <p>
              プログラムを書かずにRPGが作れる<strong>RPGツクール2000・XP</strong>から入り、日本語で書ける<strong>なでしこ</strong>、<strong>HSP</strong> に手を出した。<strong>PHP</strong> も少し触った。
              やりたいことは同じなのに、言語ごとに書き方がぜんぜん違った。
            </p>
          </div>
          <SyntaxCompare />
        </Chapter>

        <hr className="moba-hr" />

        <Chapter id="nico" years="2009〜2011 ／ 高校" title="第4章　うp主になる" lead="ボカロ、歌ってみた、踊ってみた。ニコニコ動画のど真ん中にいた。">
          <div className="moba-story">
            <p>
              高校時代は<strong>ニコニコ動画</strong>。<strong>ボカロ</strong>、<strong>歌ってみた</strong>、<strong>踊ってみた</strong>、<strong>ゲーム実況</strong>を毎日見ていた。
              見るだけでは足りず、友達と<strong>青鬼</strong>の実況動画を撮って投稿した。
            </p>
            <p className="moba-memo">
              <b>青鬼</b>：RPGツクールXP で作られたフリーのホラーゲーム。青い化け物から逃げる。実況動画の定番だった。
            </p>
          </div>

          <DanmakuPlayer poster="/moba/aooni-title.png" posterAlt="青鬼のタイトル画面" />
          <p className="moba-note">↑ コメントを打つと流れます。再生数とコメントは作り物です。</p>

          <div className="moba-story" style={{ marginTop: 14 }}>
            <p>
              ケータイのゲームも続けていた。モバゲーの<strong>怪盗ロワイヤル</strong>もめちゃくちゃやった。
            </p>
            <p>
              高2の冬、ガラケーからスマホに替えた。日本に出はじめたばかりの <strong>Android</strong> スマートフォン、<strong>IS03</strong> だ。
              出てすぐに飛びついた。
            </p>
            <p className="moba-memo">
              <b>怪盗ロワイヤル</b>：仲間を集めてお宝を奪い合う、ソーシャルゲームブームの代表作。
              <b>IS03</b>：2010年11月発売。おサイフケータイ・ワンセグ・赤外線というガラケーの機能を全部のせた、国産 Android のはしり。まわりはまだほとんどガラケーだった。
            </p>
            <p>
              アプリとゲームが好きだったので、高2から理系コースに進んだ。
            </p>
          </div>
          <div className="moba-figs">
            <Fig src="/moba/is03.jpg" alt="SHARP IS03" caption="IS03（高2）" />
          </div>
        </Chapter>

        <hr className="moba-hr" />

        <Chapter id="univ" years="2012〜2015 ／ 大学" title="第5章　おれはアプリがつくりたいんや" lead="情報工学科に入ったら、待っていたのは数学だった。">
          <div className="moba-story">
            <p>
              アプリを作りたくて情報工学科に入ったが、授業は数学ばかりで、思っていたのと違った。
              大学で <strong>iPhone 5</strong> に替えてからは、ずっと Apple を使っている。
            </p>
            <p>
              このころ<strong>マインクラフト</strong>も、自宅サーバーを立てて友達と遊んだ。小学生のときの掲示板と、やっていることは変わらない。
            </p>
            <p>
              中高生にプログラミングを教える <strong>Life is Tech!</strong> でメンターをした。
              自分でも iPhone アプリをいくつも作った。当時の iPhone アプリは <strong>Objective-C</strong> で書くものだったが、慣れたころに Apple が新しい言語 <strong>Swift</strong> を出した。
            </p>
          </div>
          <LanguageSwitch />
          <p className="moba-big">
            ラプラス変換もフーリエ変換も
            <br />
            カーネルのスケジューラも、
            <br />
            大事なのはわかる。
            <br />
            <Rainbow text="だが、おれはアプリがつくりたいんや" />
          </p>
          <div className="moba-story">
            <p>
              研究には進まず、学部を出て就職した。
            </p>
          </div>
        </Chapter>

        <hr className="moba-hr" />

        <Chapter id="dena" years="2016〜 ／ 社会人" title="最終章　モバ、モバゲーの会社に入る" lead="伏線回収。">
          <p className="moba-big">
            モバゲーをやりすぎて
            <br />
            「モバ」と呼ばれた男が、
            <br />
            <span className="moba-blink" style={{ color: '#ffff66' }}>モバゲーの会社、DeNA に入社した。</span>
          </p>
          <div className="moba-story">
            <p>
              新卒のエンジニアとして入社した。最初の仕事は <strong>Perl</strong>。
              記号だらけで呪文のように見えるこの言語を、<strong>Amon2</strong> というフレームワークの上で毎日書いていた。
            </p>
          </div>
          <pre className="moba-code">{PERL}</pre>
          <p className="moba-exit">
            <Link to="/">▶ 令和にもどる<small>（表のページへ）</small></Link>
          </p>
        </Chapter>

        <hr className="moba-hr" />

        {/* ---------------------------------------------------------- */}
        <section id="link" className="moba-box">
          <h2>■ リンク</h2>
          <div className="moba-banners">
            <Link to="/" className="moba-banner" style={{ background: '#FAF9F7' }}>表のページ<br />（本館）</Link>
            <span className="moba-banner" style={{ background: 'linear-gradient(#ffe, #fc6)' }}>相互リンク<br />募集中</span>
            <span className="moba-banner" style={{ background: 'linear-gradient(#cff, #6cf)' }}>このサイトは<br />リンクフリー</span>
            <span className="moba-banner" style={{ background: '#000', color: '#0f0' }}>
              <span style={{ color: '#0f0' }}>直リン禁止</span>
            </span>
            <span className="moba-banner" style={{ background: 'linear-gradient(#fdf, #f9c)' }}>Web拍手<br />（押せません）</span>
          </div>
          <p className="moba-note" style={{ textAlign: 'center' }}>当サイトのバナーは 88×31 です。お持ち帰りでお願いします。</p>
        </section>

        <footer className="moba-footer">
          <p>
            <span className="moba-wobble">＼(^o^)／</span>　ここまで読んでくれてありがとう　<span className="moba-wobble">＼(^o^)／</span>
          </p>
          <p>Since 1993　Copyright (C) モバ All Rights Reserved.　無断転載禁止</p>
          <p>このページは隠しページです。見つけたあなたはすごい。</p>
          <p className="moba-credits">
            写真：<a href="https://commons.wikimedia.org/wiki/File:IMac_G3_Bondi_Blue,_three-quarters_view.png" target="_blank" rel="noreferrer">iMac</a>（Rama・David Fuchs／<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>）、
            <a href="https://commons.wikimedia.org/wiki/File:SHARP_IS03.jpg" target="_blank" rel="noreferrer">IS03</a>（Jr223／<a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>）。縮小して掲載。アバターと黄色いケータイは再現イラスト。
          </p>
        </footer>
      </div>
    </div>
  );
}
