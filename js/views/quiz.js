import { loadAll, loadSimilar, kunText, escapeHTML } from '../data.js';
import { getStrokes, strokeSVG } from '../strokes.js';
import { update, load, quizReward } from '../store.js';
import { icon } from '../icons.js';
import { talk, masu, shuffle, relChip } from './common.js';

const TYPES = { yomi: 'よみかた', kanji: 'かんじえらび', kakusu: '画数', bushu: '部首', junban: '書き順', niteru: 'にている かんじ' };
const pick = (arr, n, not) => shuffle(arr.filter(x => !not.includes(x))).slice(0, n);
const uniq = a => [...new Set(a)];
const GHOST = '#dcdcdc';

const gen = {
  async niteru(k) {
    const g = shuffle((await loadSimilar()).filter(g => g.chars.includes(k.kanji)))[0];
    const w = shuffle(k.words.filter(w => [...w.w].includes(k.kanji) && !w.special))[0];
    if (!g || !w) return null;
    const others = shuffle([...g.chars].filter(c => c !== k.kanji && !w.w.includes(c))).slice(0, 3);
    if (!others.length) return null;
    return { prompt: `「${escapeHTML(w.y)}」の □ に 入るのは？ よく 見てね！`,
      show: `<p class="sentence" style="font-size:56px;margin:10px 0">${escapeHTML(w.w).replace(k.kanji, '□')}</p>`,
      ans: k.kanji, kanjiChoice: true, choices: shuffle([k.kanji, ...others]), hint: g.hint };
  },
  yomi(k, all) {
    const ans = Math.random() < .5 && k.on.length ? k.on[0].r : kunText(k.kun[0] || k.on[0]);
    const own = [...k.on.map(o => o.r), ...k.kun.map(kunText)];
    const wrong = [];
    for (const x of shuffle(all.filter(x => x !== k))) {
      const r = shuffle([...x.on.map(o => o.r), ...x.kun.map(kunText)])[0];
      if (r && !own.includes(r) && !wrong.includes(r)) wrong.push(r);
      if (wrong.length === 3) break;
    }
    return { prompt: 'この かんじの よみは どれ？', show: masu(k.kanji, 'q-masu'), ans, choices: shuffle([ans, ...wrong]) };
  },
  kanji(k, all) {
    const w = shuffle(k.words.filter(w => [...w.w].includes(k.kanji) && !w.special))[0];
    if (!w) return null;
    return { prompt: `「${escapeHTML(w.y)}」の □ に 入る かんじは？`, show: `<p class="sentence" style="font-size:44px">${escapeHTML(w.w).replace(k.kanji, '□')}</p>`, ans: k.kanji, kanjiChoice: true,
      choices: shuffle([k.kanji, ...pick(all.map(x => x.kanji), 3, [k.kanji])]) };
  },
  kakusu(k) {
    const ans = String(k.strokes);
    const near = uniq([k.strokes - 2, k.strokes - 1, k.strokes + 1, k.strokes + 2].filter(n => n > 0).map(String));
    return { prompt: 'この かんじは なん画？', show: masu(k.kanji, 'q-masu'), ans, choices: shuffle([ans, ...shuffle(near).slice(0, 3)]).map(String), suffix: '画' };
  },
  bushu(k, all) {
    const ans = k.radical.name;
    return { prompt: 'この かんじの 部首は？', show: masu(k.kanji, 'q-masu'), ans, choices: shuffle([ans, ...pick(uniq(all.map(x => x.radical.name)), 3, [ans])]) };
  },
  // 書き順：漢字ぜんたいを うすい グレーで 見せて、なんの 字か わかるように する
  async junban(k) {
    const d = await getStrokes(k.kanji);
    if (!d || d.paths.length < 3) return null;
    const n = 1 + Math.floor(Math.random() * (d.paths.length - 2));       // n画目まで 黒、つぎ（n+1画目）を あてる
    const others = shuffle([...Array(d.paths.length).keys()].filter(i => i > n)).slice(0, 3);
    const opt = i => {
      const order = [...d.paths.keys()].slice(0, n).concat(i);
      const sub = { paths: order.map(j => d.paths[j]), points: order.map(j => d.points[j]) };
      const ghost = strokeSVG(d, { upto: 0, ghost: GHOST, width: 4 });
      return `<div class="masu">${ghost}${strokeSVG(sub, { highlightLast: true, color: '#555', width: 4 })}</div>`;
    };
    return { prompt: `「<span class="q-kanji">${escapeHTML(k.kanji)}</span>」の ${n + 1}画目は どれ？（ピンクの せん）`,
      show: `<div class="masu q-masu">${strokeSVG(d, { upto: n, ghost: GHOST, width: 4.5 })}</div><p class="q-note">くろ＝${n}画目まで　グレー＝これから かく ところ</p>`,
      ans: String(n), choices: shuffle([n, ...others]).map(i => ({ v: String(i), html: opt(i) })), svgChoice: true };
  },
};

export default async function quiz(el) {
  const all = await loadAll();
  el.innerHTML = `
  <div class="quiz-setup">
    <section class="card">
      <h2>学年</h2>
      <div class="filters" role="group" aria-label="学年" id="grades">
        ${[1, 2, 3, 4, 5, 6].map(g => `<button type="button" class="chip" data-g="${g}" aria-pressed="${g === 1}">${g}年</button>`).join('')}
      </div>
      <h2>もんだいの しゅるい</h2>
      <div class="filters" role="group" aria-label="クイズのしゅるい" id="types">
        ${Object.entries(TYPES).map(([k, v]) => `<button type="button" class="chip" data-t="${k}" aria-pressed="true">${v}</button>`).join('')}
      </div>
      <p id="setup-msg" class="ng" aria-live="polite" style="min-height:1.4em;margin:0 0 8px"></p>
      <button type="button" class="btn" id="start" style="min-width:200px;font-size:20px">スタート！</button>
    </section>
    <div>${talk('sumire', '{sumire}の クイズタイム！ 10もん ちょうせんしてね♪<br>せいかいすると おうちガチャの コインが もらえるよ。', 'sumire-hop')}</div>
  </div>`;
  el.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
  el.querySelector('#start').addEventListener('click', async () => {
    const types = [...el.querySelectorAll('#types .chip[aria-pressed="true"]')].map(b => b.dataset.t);
    const grades = [...el.querySelectorAll('#grades .chip[aria-pressed="true"]')].map(b => +b.dataset.g);
    const msg = el.querySelector('#setup-msg');
    if (!grades.length) { msg.textContent = '学年を 1つ いじょう えらんでね'; return; }
    if (!types.length) { msg.textContent = 'もんだいの しゅるいを 1つ いじょう えらんでね'; return; }
    const pool = all.filter(k => grades.includes(k.grade));
    const qs = [];
    for (let tries = 0; qs.length < 10 && tries < 300; tries++) {
      const k = pool[Math.floor(Math.random() * pool.length)];
      if (qs.some(x => x.k === k.kanji)) continue;
      const q = await gen[types[tries % types.length]](k, pool.length >= 8 ? pool : all);
      if (q) { q.k = k.kanji; qs.push(q); }
    }
    if (!qs.length) { msg.textContent = 'この くみあわせでは もんだいが つくれなかったよ。しゅるいを ふやしてね'; return; }
    run(el, qs);
  });
}

function run(el, qs) {
  let i = 0, correct = 0;
  const missed = [];
  const show = () => {
    const q = qs[i];
    el.innerHTML = `
      <div class="progress" aria-label="${i + 1}/${qs.length}もんめ"><i style="width:${(i / qs.length) * 100}%"></i></div>
      <div class="quiz-l">
        <section class="card quiz-q"><p class="prompt">だい${i + 1}もん：${q.prompt}</p>${q.show}</section>
        <div>
          <div class="choices">${q.choices.map(c => {
            const v = q.svgChoice ? c.v : c, label = q.svgChoice ? c.html : escapeHTML(c) + (q.suffix || '');
            return `<button type="button" class="choice ${q.kanjiChoice ? 'kanji' : ''}" data-v="${escapeHTML(v)}">${label}</button>`;
          }).join('')}</div>
          <p id="res" class="res-line" aria-live="assertive"></p>
        </div>
      </div>`;
    el.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => {
      const ok = b.dataset.v === q.ans;
      if (ok) correct++; else missed.push(q.k);
      el.querySelectorAll('.choice').forEach(x => { x.disabled = true; if (x.dataset.v === q.ans) x.classList.add('correct'); });
      if (!ok) b.classList.add('wrong');
      el.querySelector('#res').innerHTML = (ok ? '<span class="ok">せいかい！ すごいね♪</span>' : '<span class="ng">ざんねん… みどりが こたえだよ</span>')
        + (q.hint ? `<br><span style="font-size:14px;font-weight:700">${icon('bulb')} ${escapeHTML(q.hint)}</span>` : '');
      setTimeout(() => { i++; i < qs.length ? show() : finish(); }, q.hint ? 2600 : 1300);
    }));
  };
  const finish = async () => {
    update(s => { s.quizBest = Math.max(s.quizBest, correct); });
    const coins = quizReward(correct);
    const all = await loadAll(), st = load();
    const review = [...new Set(missed)].map(c => all.find(x => x.kanji === c)).filter(Boolean);
    el.innerHTML = `
    <div class="quiz-setup">
      <section class="card" style="text-align:center">
        <div class="score-big">${correct} / ${qs.length}</div>
        ${coins ? `<p class="coin-get">おうちガチャの コイン <b>+${coins}</b> ゲット！</p>` : '<p>3もん いじょう せいかいで コインが もらえるよ</p>'}
        ${review.length ? `<h2 style="text-align:left">まちがえた かんじを 見なおそう</h2><div class="rel-row">${review.map(k => relChip(k, st)).join('')}</div>` : ''}
        <div class="btn-row" style="justify-content:center;margin-top:16px"><a class="btn" href="#/quiz" id="again">もういちど</a><a class="btn mint" href="#/house">おうちへ（ガチャ）</a></div>
      </section>
      <div>${talk('sumire', correct >= 8 ? 'かんぺき！ {sumire}も びっくり！' : 'まちがえた かんじを タップして 見なおそうね', correct >= 8 ? 'sumire-hop' : 'sumire-quiz')}</div>
    </div>`;
    el.querySelector('#again').addEventListener('click', e => { e.preventDefault(); quiz(el); });
  };
  show();
}
