{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const TAB = { home: 'home', gua: 'gua', dokuho: 'dokuho', juyoku: 'juyoku', zeiho: 'zeiho', anki: 'anki' };

  function route() {
    const h = decodeURIComponent(location.hash.slice(1)) || 'home';
    let pid = h, target = null;
    const m = h.match(/^g(\d+)-(\d)$/);
    if (m) { pid = 'g' + m[1]; target = document.getElementById(h); }
    let pg = document.getElementById(pid);
    if (!pg || !pg.classList.contains('pg')) { pg = $('#home'); pid = 'home'; }
    $$('section.pg.on').forEach(s => s.classList.remove('on'));
    pg.classList.add('on');
    const tab = TAB[pid] || (/^g\d+$/.test(pid) ? 'gua' : 'home');
    $$('nav.tabs a').forEach(a => a.classList.toggle('on', a.dataset.t === tab));
    document.title = (pg.dataset.title ? pg.dataset.title + '｜' : '') + '周易講義 六爻要点';
    $$('details.yao.hl').forEach(d => d.classList.remove('hl'));
    if (target) { target.open = true; target.classList.add('hl'); target.scrollIntoView({ block: 'start' }); }
    else window.scrollTo(0, 0);
    if (pid === 'anki' && !$('#af').innerHTML) next();
  }
  addEventListener('hashchange', route);

  // 付録の目次：同じページ内で該当カードへ
  $$('.toc a[data-to]').forEach(a => a.addEventListener('click', e => {
    const t = document.getElementById(a.dataset.to);
    if (t) { e.preventDefault(); t.scrollIntoView({ block: 'start' }); }
  }));

  // 一覧の検索と絞り込み
  let kei = '';
  function filter() {
    const q = $('#q').value.trim();
    let shown = 0;
    $$('.gcard').forEach(c => {
      const n = +c.getAttribute('href').slice(2);
      const ok = (!q || c.dataset.q.includes(q)) && (!kei || (kei === '上' ? n <= 30 : n > 30));
      c.hidden = !ok; if (ok) shown++;
    });
    $$('.kh,.grid').forEach(el => { el.hidden = !!kei && el.dataset.k !== kei; });
    $('#none').hidden = shown > 0;
  }
  $('#q').addEventListener('input', filter);
  $$('.srch .chips button').forEach(b => b.addEventListener('click', () => {
    kei = b.dataset.f; $$('.srch .chips button').forEach(x => x.classList.toggle('on', x === b)); filter();
  }));
  $('.srch .chips button').classList.add('on');

  // 暗記カード
  let mode = 'k', range = '';
  function pool() {
    const ok = n => !range || (range === 'u' ? n <= 30 : n > 30);
    if (mode === 'k') return $$('section.pg[id^="g"]').filter(s => /^g\d+$/.test(s.id) && ok(+s.id.slice(1)));
    return $$('details.yao').filter(d => ok(+d.dataset.n));
  }
  function next() {
    const p = pool(); if (!p.length) return;
    const el = p[Math.floor(Math.random() * p.length)];
    const f = $('#af'), b = $('#ab');
    if (mode === 'k') {
      const hd = el.querySelector('.ghead');
      f.innerHTML = `<div class="af-h">${hd.querySelector('.hex').outerHTML}<div class="nm">${hd.querySelector('.nm').innerHTML}</div><div class="small dim">${hd.querySelector('.yo').textContent}</div></div>`;
      const c = el.querySelector('h2.sec + .card');
      b.innerHTML = c.innerHTML;
      $('#ag').href = '#' + el.id;
    } else {
      const g = document.getElementById('g' + el.dataset.n);
      f.innerHTML = `<div class="ap-p">${g.dataset.title}　${el.querySelector('summary .p').textContent}</div><div class="ap-o">${el.querySelector('summary .t').textContent}</div>`;
      b.innerHTML = el.querySelector('.kd').outerHTML + el.querySelector('.imi').outerHTML;
      $('#ag').href = '#' + el.id;
    }
    b.hidden = true;
  }
  $('#ar').addEventListener('click', () => { $('#ab').hidden = false; });
  $('#an').addEventListener('click', next);
  $$('#am button').forEach(bt => bt.addEventListener('click', () => {
    const m = bt.dataset.m;
    if (m === 'k' || m === 'y') { mode = m; $$('#am [data-m="k"],#am [data-m="y"]').forEach(x => x.classList.toggle('on', x === bt)); }
    else { range = range === m ? '' : m; $$('#am [data-m="u"],#am [data-m="l"]').forEach(x => x.classList.toggle('on', x.dataset.m === range)); }
    next();
  }));

  route();
}
