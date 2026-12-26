// 周易講義サイト生成スクリプト
// 使い方: node docs/周易講義_site/build.js
// data.json（64卦・付録）から docs/周易講義_六爻要点.html を生成する。
const fs = require('fs');
const path = require('path');
const D = JSON.parse(fs.readFileSync(path.join(__dirname, 'data.json'), 'utf8'));
const G = D.data, AP = D.appendix;

const TRI = { 乾:'111', 兌:'110', 離:'101', 震:'100', 巽:'011', 坎:'010', 艮:'001', 坤:'000' }; // 下→上, 1=陽
const TINFO = {
  乾:['☰','天','剛健・強く進む'], 兌:['☱','沢','悦ぶ・口で和らげる'], 離:['☲','火','明らか・つき従う'],
  震:['☳','雷','動く・奮い立つ'], 巽:['☴','風','入る・従う'], 坎:['☵','水','険しい・悩む'],
  艮:['☶','山','止まる・動かない'], 坤:['☷','地','柔順・受け入れる']
};
const TERM_ORDER = ['元吉','无咎','吉','凶','悔','吝','厲','亨','利','貞'];
const TERMS = {
  元吉:'この上なくめでたい、最大級の吉。', 无咎:'よく過ちを補って、責められる落ち度がない。',
  吉:'行いが正しく、宜しきを得た結果。', 凶:'行いが不正で、宜しきを失った結果。',
  悔:'憂えて改める。悔いれば吉へ向かう。', 吝:'安楽に安んじて改めかねる。改めなければ凶へ。',
  厲:'危うい。懼れ慎めば大事に至らない。', 亨:'通る。暢びて滞りなく通じる。',
  利:'宜しきを得る。長短大小それぞれに適う。', 貞:'正しく、かつ石のように固く動かない。'
};
const POSN = ['初','二','三','四','五','上'];

const ruby = s => s.replace(/([\u3400-\u9fff\uf900-\ufaff々〇]+)\{([^}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
const yomi = s => { const i = s.indexOf('|'); return ruby(i < 0 ? s : s.slice(0, i)); };
const orig = s => { const i = s.indexOf('|'); return i < 0 ? '' : s.slice(i + 1); };
const gl = n => String.fromCodePoint(0x4DC0 + n - 1);
const bits = h => TRI[h.tri[1]] + TRI[h.tri[0]];          // 6桁, 下→上
const BY = {}; G.forEach(h => { BY[bits(h)] = h; });
const plain = s => s.replace(/<[^>]+>/g, '');
const first = s => { const t = plain(s); const m = t.match(/^[^。]*。/); return m ? m[0] : t; };

const hex = (b, cls = '', mark = -1) =>
  `<span class="hex ${cls}">${b.split('').map((c, i) => `<i class="${c === '0' ? 'y' : ''}${i === mark ? ' mv' : ''}"></i>`).join('')}</span>`;

function terms(t) {
  let r = t; const out = [];
  TERM_ORDER.forEach(k => { if (r.includes(k)) { out.push(`<span class="term"><b>${k}</b>${TERMS[k]}</span>`); r = r.split(k).join(''); } });
  return out.length ? `<div class="terms">${out.join('')}</div>` : '';
}

function position(b, i) {
  const yang = b[i] === '1', yangPos = i % 2 === 0;
  const nm = p => (b[p] === '1' ? '九' : '六');
  const lab = p => p === 0 ? '初' + nm(p) : p === 5 ? '上' + nm(p) : nm(p) + POSN[p];
  const out = [];
  out.push(`・${yang ? '陽' : '陰'}の爻が${yangPos ? '陽' : '陰'}の位にいる → ` + (yang === yangPos ? '<b>正</b>（位にかなう）' : '<b>不正</b>（位にかなわない）'));
  out.push(i === 1 ? '・下卦（内卦）の真ん中 → <b>中</b>を得る' : i === 4 ? '・上卦（外卦）の真ん中 → <b>中</b>を得る' : '・真ん中ではない → 中を得ない');
  const p = (i + 3) % 6;
  out.push(`・応じる相手は${lab(p)} → ` + (b[p] !== b[i] ? '<b>応</b>じる（陰陽が合う）' : `応じない（${yang ? '陽と陽' : '陰と陰'}）`));
  const hi = [i - 1, i + 1].filter(q => q >= 0 && q < 6 && b[q] !== b[i]).map(lab);
  out.push(hi.length ? `・隣の${hi.join('・')}と<b>比</b>する（陰陽で親しむ）` : '・隣と比さない');
  if (i === 4) out.push('・五爻 → 根本は「五は必ず天子の位」とする');
  if (i === 1) out.push('・二爻 → 根本は「二は必ず臣の位」とする');
  if (i === 0) out.push('・初爻 → 事の始め・まだ下にいる');
  if (i === 5) out.push('・上爻 → 事の終わり・極み');
  return `<div class="pz"><div class="lb">この爻の位置</div>${out.map(x => `<div>${x}</div>`).join('')}<div class="small dim">正・中・応・比の意味は<a href="#dokuho">読法</a>へ。</div></div>`;
}

function triTable(h, b2) {
  const up = h.tri[0], lo = h.tri[1];
  if (!b2) {
    return `<div class="ng"><div class="lb">この卦の「内」と「外」</div><table><tr><th></th><th>下卦（内）<br>${hex(TRI[lo], 't3')} ${TINFO[lo][1]}＝${lo}</th><th>上卦（外）<br>${hex(TRI[up], 't3')} ${TINFO[up][1]}＝${up}</th></tr>
<tr><td>性質</td><td>${TINFO[lo][2]}</td><td>${TINFO[up][2]}</td></tr><tr><td>人間関係で</td><td>自分</td><td>相手・まわり</td></tr><tr><td>一人の人で</td><td>内面（本心）</td><td>外面（態度）</td></tr><tr><td>時間で</td><td>今・先</td><td>これから・後</td></tr></table>
<p>人間関係で読むと：<b>自分は「${TINFO[lo][2]}」、相手・まわりは「${TINFO[up][2]}」</b>という形。</p><p class="small dim">卦は下から上へ読む。下の三本が内（自分）、上の三本が外（相手）。</p></div>`;
  }
  return '';
}

function yaoBlock(h, y, i) {
  const b = bits(h), [pos, txt, cm] = y, o = orig(txt), id = `g${h.n}-${i}`;
  let fig = '', pz = '';
  if (i < 6) {
    const nb = b.split(''); nb[i] = nb[i] === '1' ? '0' : '1'; const zb = nb.join(''), z = BY[zb];
    const side = i < 3 ? '内（自分・内面・今）' : '外（相手・外面・後）';
    const from = i < 3 ? h.tri[1] : h.tri[0], to = i < 3 ? z.tri[1] : z.tri[0];
    fig = `<div class="yfig">${hex(b, 'sm', i)}<span class="arr">→</span>${hex(zb, 'sm', i)}<div class="cap">${pos}（下から${i + 1}番目の${b[i] === '1' ? '陽' : '陰'}爻）が変ずれば<br><b><a href="#g${z.n}"><span class="gl">${gl(z.n)}</span>${z.name}</a></b>（之卦）<div class="small">変わるのは<b>${side}</b>：${from}（${TINFO[from][2]}）→ ${to}（${TINFO[to][2]}）</div></div></div>`;
    pz = position(b, i);
  } else {
    fig = `<div class="pz"><div class="lb">${pos}とは</div><div>${pos === '用九' ? '乾の六爻すべてが老陽（九）で、みな変ずる時の辞。' : '坤の六爻すべてが老陰（六）で、みな変ずる時の辞。'}</div></div>`;
  }
  return `<details class="yao" id="${id}" open data-n="${h.n}" data-i="${i}"><summary><span class="p">${pos}</span><span class="t">${o}</span></summary><div class="body">
<div class="kd"><span class="kl">書き下し</span><span class="rbt">${yomi(txt)}</span></div>
<div class="imi"><div class="imil">根本の講義</div><p>${cm}</p></div>${terms(o)}${fig}${pz}</div></details>`;
}

function guaPage(h) {
  const b = bits(h), up = h.tri[0], lo = h.tri[1];
  const prev = G[h.n - 2], next = G[h.n];
  const flow = h.y.map((y, i) => `<li><a href="#g${h.n}-${i}"><span class="p">${y[0]}</span><span class="t">${first(y[2])}</span></a></li>`).join('');
  return `<section class="pg" id="g${h.n}" data-title="${h.name}"><a class="back" href="#gua">← 六十四卦一覧</a>
<div class="ghead"><div class="no">周易${h.n <= 30 ? '上' : '下'}経 第${h.n}卦</div>${hex(b, 'big')}<div class="nm"><span class="gl">${gl(h.n)}</span>${h.name}</div><div class="yo">${h.kana}</div>
<div class="trix"><div class="tb">上卦（外卦）${hex(TRI[up], 't3')}<b>${TINFO[up][0]} ${up}</b>${TINFO[up][1]}</div><div class="tb">下卦（内卦）${hex(TRI[lo], 't3')}<b>${TINFO[lo][0]} ${lo}</b>${TINFO[lo][1]}</div></div>
<div class="tri">${TINFO[up][1]}（${up}）が上、${TINFO[lo][1]}（${lo}）が下にある卦</div></div>
<div class="about"><div class="lb">この卦に書いてあること</div><div class="th">【 ${h.theme} 】</div><p>${h.all}</p></div>
${triTable(h)}
<h2 class="sec">卦辞</h2><div class="card"><div class="orig">${orig(h.k)}</div><div class="kd"><span class="kl">書き下し</span><span class="rbt">${yomi(h.k)}</span></div>
<div class="imi"><div class="imil">根本の講義</div><p>${h.kn}</p></div>${terms(orig(h.k))}</div>
<h2 class="sec">大象</h2><div class="card"><div class="orig">${orig(h.d)}</div><div class="kd"><span class="kl">書き下し</span><span class="rbt">${yomi(h.d)}</span></div>
<div class="imi"><div class="imil">意味</div><p>${h.dn}</p></div></div>
<h2 class="sec">六爻の流れ</h2><ol class="flow">${flow}</ol><p class="small dim">下（初爻）から上（上爻）へ、時の進み方を表す。各行を押すとその爻へ。</p>
<h2 class="sec">六爻</h2>${h.y.map((y, i) => yaoBlock(h, y, i)).join('\n')}
<h2 class="sec">占断の目安</h2><div class="card hint">${h.hint}</div>
${h.ks ? `<h2 class="sec">根本説</h2><div class="card ks"><p>${h.ks}</p></div>` : ''}
<div class="pager">${prev ? `<a href="#g${prev.n}">← ${prev.name}</a>` : '<a class="dis" href="#gua">一覧</a>'}${next ? `<a href="#g${next.n}">${next.name} →</a>` : '<a class="dis" href="#gua">一覧</a>'}</div></section>`;
}

const gcard = h => `<a class="gcard" href="#g${h.n}" data-q="${h.n} ${h.name} ${h.kana} ${h.theme} ${h.tri}">${hex(bits(h), 'sm')}<span class="gn">${h.n}</span><b>${h.name}</b><span class="gk">${h.kana}</span><span class="gt">${h.theme}</span></a>`;

const listPage = `<section class="pg" id="gua"><a class="back" href="#home">← はじめに</a><h2 class="sec">六十四卦一覧</h2>
<p class="small">卦を押すと、その卦の卦辞・大象・六爻（書き下し・根本の講義・之卦・爻の位置）・占断の目安が開く。順番は序卦伝の順。</p>
<div class="srch"><input id="q" type="search" placeholder="卦名・よみ・テーマで探す（例：けん、天、恒）" aria-label="卦を探す"><div class="chips"><button data-f="">すべて</button><button data-f="上">上経 1–30</button><button data-f="下">下経 31–64</button></div></div>
<h3 class="kh" data-k="上">周易上経（第1卦〜第30卦）</h3><div class="grid" data-k="上">${G.filter(h => h.n <= 30).map(gcard).join('')}</div>
<h3 class="kh" data-k="下">周易下経（第31卦〜第64卦）</h3><div class="grid" data-k="下">${G.filter(h => h.n > 30).map(gcard).join('')}</div>
<p class="none small dim" id="none" hidden>該当する卦がありません。</p></section>`;

function apCard(a) {
  const t = a.text ? `${orig(a.text) ? `<div class="orig">${orig(a.text)}</div>` : ''}<div class="kd"><span class="kl">書き下し</span><span class="rbt">${yomi(a.text)}</span></div>` : '';
  const n = a.note ? `<div class="imi"><div class="imil">根本の講義</div><p>${a.note}</p></div>` : '';
  return `<div class="card ap" id="${a.id}"><div class="ch"><span class="chn">${a.chNum}</span>${a.title}</div>${t}${n}${a.html ? `<div class="ah">${a.html}</div>` : ''}</div>`;
}
function apPage(id, title, lead, sections) {
  const items = AP.filter(a => sections.includes(a.section));
  const idx = items.map(a => `<a href="#${id}" data-to="${a.id}">${a.title}</a>`).join('');
  let last = '', body = '';
  items.forEach(a => { if (a.section !== last) { body += `<h2 class="sec">${a.section}</h2>`; last = a.section; } body += apCard(a); });
  return `<section class="pg" id="${id}"><a class="back" href="#home">← はじめに</a><h2 class="sec">${title}</h2><p class="small">${lead}</p><div class="toc">${idx}</div>${body}</section>`;
}

const pillars = AP.find(a => a.id === 'ax-pillars');
const book = AP.find(a => a.id === 'ax-book');
const menu = [
  ['gua', '卦', '六十四卦', '卦ごとに卦辞・大象・六爻と根本の講義、之卦・爻の位置、占断の目安。'],
  ['dokuho', '法', '読法', '根本易学の三本柱、卦をまたいで使える読み方、易に向かう心得。'],
  ['juyoku', '翼', '十翼', '繋辞伝・説卦伝・序卦伝・雑卦伝の要所と根本の講義。'],
  ['zeiho', '筮', '筮法', '根本流の三十六変筮法と「艮之八」論（動爻の求め方）。'],
  ['anki', '記', '暗記', '卦辞・爻辞をカードでくり返し覚える。']
];
const homePage = `<section class="pg" id="home"><div class="hero">${hex('101010', 'big')}<div><div class="ht">根本通明の易を、卦ごと・爻ごとに引く</div><p>明治の易学者・根本通明が私塾で行った講義の速記『周易講義』を、六十四卦・十翼・筮法に分けてまとめた。原文・書き下し・講義の要点・占断の目安を一つの流れで読める。</p></div></div>
<div class="menu">${menu.map(m => `<a href="#${m[0]}"><b>${m[1]}</b><span><strong>${m[2]}</strong>${m[3]}</span></a>`).join('')}</div>
<h2 class="sec">本書について</h2><div class="card ah">${book.html}</div>
<h2 class="sec">全体を貫く三本柱</h2><div class="card ah">${pillars.html}</div>
<h2 class="sec">六十四卦から引く</h2><div class="idx">${G.map(h => `<a href="#g${h.n}"><span class="gl">${gl(h.n)}</span><b>${h.name}</b>${h.n}</a>`).join('')}</div>
<p class="small dim foot">底本：根本通明『周易講義』星文館（大正10年初版・昭和4年第五版）。原文は李鼎祚『周易集解』系。要約・現代語は監修者による。</p></section>`;

const ankiPage = `<section class="pg" id="anki"><a class="back" href="#home">← はじめに</a><h2 class="sec">暗記カード</h2>
<p class="small">表を見て思い出してから「答えを見る」。卦辞は卦の形と名から、爻辞は原文から書き下しと講義を思い出す。</p>
<div class="chips" id="am"><button data-m="k" class="on">卦辞</button><button data-m="y">爻辞</button><button data-m="u">上経だけ</button><button data-m="l">下経だけ</button></div>
<div class="card ak"><div id="af"></div><div id="ab" hidden></div><div class="abtn"><button id="ar">答えを見る</button><button id="an">次へ</button><a id="ag" href="#gua">この卦を開く</a></div></div></section>`;

const pages = [homePage, listPage, ...G.map(guaPage),
  apPage('dokuho', '読法', '根本易学の読み方。卦をまたいで使える読法と、易に向かう心得。', ['根本易学の読み方']),
  apPage('juyoku', '十翼', '繋辞伝・説卦伝・序卦伝・雑卦伝の要所。書き下しと根本の講義。', ['繋辞伝', '説卦伝', '序卦伝', '雑卦伝']),
  apPage('zeiho', '筮法', '繋辞上伝「大衍之数」の講義で筮竹を操りながら実演された根本流の筮法と、動爻の求め方。', ['筮法']),
  ankiPage].join('\n');

const tabs = [['home', '序', 'はじめに'], ['gua', '卦', '六十四卦'], ['dokuho', '法', '読法'], ['juyoku', '翼', '十翼'], ['zeiho', '筮', '筮法'], ['anki', '記', '暗記']];

const css = fs.readFileSync(path.join(__dirname, 'style.css'), 'utf8');
const js = fs.readFileSync(path.join(__dirname, 'app.js'), 'utf8');

const html = `<!DOCTYPE html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>周易講義 六爻要点</title>
<meta name="claude:search" content="根本通明『周易講義』を六十四卦ごとのページにまとめた易経の学習サイト。卦の一覧から卦を開き、卦辞・大象・六爻の書き下しと講義の要点、之卦や爻の位置、占断の目安を読める。十翼・読法・筮法のページと卦辞・爻辞の暗記カードもある。和紙色の地に明朝体、下部のタブで移動する。">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Shippori+Mincho+B1:wght@500;700;800&display=swap" rel="stylesheet">
<style>${css}</style></head><body>
<header class="top"><a href="#home"><h1>周 易 講 義</h1></a><div class="sub">根本通明『周易講義』（星文館）／ 監修 青龍孔一</div></header>
<main id="app">${pages}</main>
<nav class="tabs"><div class="in">${tabs.map(t => `<a href="#${t[0]}" data-t="${t[0]}"><b>${t[1]}</b>${t[2]}</a>`).join('')}</div></nav>
<script>${js}</script></body></html>`;

const out = path.join(__dirname, '..', '周易講義_六爻要点.html');
fs.writeFileSync(out, html);
console.log('wrote', out, html.length);
