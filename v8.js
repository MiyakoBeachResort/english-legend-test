'use strict';

/* =========================================================
   English Legends 8.0 — Chapter One Reborn
   第1章を「探索・謎解き・物語・戦闘」の一本の体験へ再構築
   ========================================================= */

const V8_VERSION = '8.0.0';
const V8_CHAPTER_NAME = '星明かりの森';

/* ---------- art / character direction corrections ---------- */
Object.assign(CHARACTERS.kai, {
  role: '弓使い', style: '見ぬく力が得意', skill: '風の矢', ultimate: '蒼天の三連矢',
  passive: 'すばやく答えると、敵の弱点を見抜いて攻撃が強くなる。',
  tagline: '小さな変化を見逃さない、静かな弓使い。',
  desc: '敵の動きや英文の違いを見抜く主人公。早く正解すると「FAST」が出て、連続攻撃につながる。'
});
Object.assign(CHARACTERS.emma, {
  role: '守護剣士', style: '仲間を守るのが得意', skill: 'まもりの光', ultimate: '希望のシールド',
  tagline: '怖くても一歩前へ出る、仲間思いの守護剣士。'
});
Object.assign(CHARACTERS.luna, {
  role: '星の魔法使い', style: '言葉の魔法が得意', skill: '星のことば', ultimate: '星空の大魔法',
  tagline: '消えた言葉の光を見つける、好奇心いっぱいの魔法使い。'
});

/* ---------- richer question pool for chapter 1 ---------- */
const V8_EXTRA_QUESTIONS = {
  thisThat: [
    order('「これは光です」を並べよう。', ['light', 'a', 'is', 'This', '.'], 'This is a light.', '近くにある1つのものは This is ... です。'),
    listen('聞こえたものを選ぼう。', 'That is the gate.', ['あれは門です。', 'これは門です。', 'あれは剣です。', 'これは光です。'], 0, 'That は遠くにあるものを指します。'),
    choice('遠くに見える塔を指す文はどれ？', ['This is the tower.', 'That is the tower.', 'These is the tower.', 'I am the tower.'], 1, '遠くにある1つの塔なので That is the tower. です。'),
    choice('まちがっている文を直そう。「This are my key.」', ['This is my key.', 'That are my key.', 'This am my key.', 'I is my key.'], 0, 'This の後ろは is を使います。'),
    voice('近くの鍵を見て言おう。', 'This is my key.', 'This / is / my key と短く区切って言ってみよう。'),
    listen('ミントの声を聞いて意味を選ぼう。', 'This is Mint.', ['これはミントです。', 'あれはミントです。', '私はミントです。', 'ミントは遠くにいます。'], 0, '目の前のミントを紹介しているので This is Mint. です。')
  ],
  beVerb: [
    choice('橋の文字を完成させよう。「This ___ the bridge.」', ['am', 'is', 'are', 'be'], 1, 'This と1つのものには is を使います。'),
    choice('仲間みんなで言おう。「We ___ ready.」', ['am', 'is', 'are', 'be'], 2, 'We のbe動詞は are です。'),
    listen('聞こえた英文の意味は？', 'The bridge is safe.', ['橋は安全です。', '橋は長いです。', '橋はこわれています。', '橋を渡りましょう。'], 0, 'is は橋と「安全」という状態を結びます。'),
    order('「私はここにいます」を並べよう。', ['here', 'am', 'I', '.'], 'I am here.', 'I の後ろは am です。'),
    choice('まちがっている文を直そう。「They is together.」', ['They are together.', 'They am together.', 'They be together.', 'They is together.'], 0, 'They のbe動詞は are です。'),
    voice('仲間に「準備できたよ」と伝えよう。', 'I am ready.', 'I am ready. と、ゆっくり一息で言ってみよう。')
  ],
  pronouns: [
    choice('レイを指す言葉はどれ？', ['He', 'She', 'It', 'They'], 0, '男の子1人を指すときは He を使います。'),
    choice('エマを指す言葉はどれ？', ['He', 'She', 'It', 'They'], 1, '女の子1人を指すときは She を使います。'),
    choice('光る卵を指す言葉はどれ？', ['He', 'She', 'It', 'They'], 2, '物や動物1つを指すときは It が使えます。'),
    choice('4人の仲間を指す言葉はどれ？', ['He', 'She', 'It', 'They'], 3, '複数の人をまとめて指すときは They です。'),
    listen('誰のことを話している？', 'He is brave.', ['勇敢な男の子', '親切な女の子', '小さな動物', '4人の仲間'], 0, 'He は男の子1人を指します。'),
    order('「それは光る卵です」を並べよう。', ['a shining egg', 'is', 'It', '.'], 'It is a shining egg.', 'It + is + a shining egg の順です。')
  ],
  questions: [
    order('「あれはオオカミですか」を並べよう。', ['that', 'a wolf', 'Is', '?'], 'Is that a wolf?', '疑問文は Is を先頭に置きます。'),
    choice('「はい、そうです」と答えよう。', ['Yes, it is.', 'Yes, I am.', 'Yes, they are.', 'Yes, it does.'], 0, 'Is that ...? には Yes, it is. と答えます。'),
    choice('「いいえ、違います」と答えよう。', ['No, it is not.', 'No, I do not.', 'No, he is.', 'No, it are not.'], 0, 'Is that ...? への否定は No, it is not. です。'),
    listen('オオカミへの問いかけを聞こう。', 'Is that your name?', ['あれがあなたの名前ですか？', 'これは私の名前です。', 'あなたはオオカミですか？', '名前を教えてください。'], 0, 'Is that your name? は「あれがあなたの名前ですか？」です。'),
    choice('正しい質問はどれ？「これはミントですか？」', ['This is Mint?', 'Is this Mint?', 'Are this Mint?', 'Do this Mint?'], 1, 'be動詞の質問は Is this ...? の順です。'),
    voice('オオカミに、やさしく問いかけよう。', 'Is that your name?', 'Is / that / your name? と区切って言ってみよう。')
  ]
};
Object.entries(V8_EXTRA_QUESTIONS).forEach(([topicId, questions]) => {
  const existing = new Set(TOPICS[topicId].questions.map((question) => `${question.type}|${question.prompt}|${question.target || question.speech || ''}`));
  questions.forEach((question) => {
    const tagged = { ...question, topicId };
    const key = `${tagged.type}|${tagged.prompt}|${tagged.target || tagged.speech || ''}`;
    if (!existing.has(key)) { TOPICS[topicId].questions.push(tagged); existing.add(key); }
  });
});

const V8_QUEST_META = {
  1: { title: '消えた光を追え', objective: '森に残った3つの光を見つけ、ミントを助けよう。', play: '探索', reward: '相棒ミント', phrase: 'This is Mint.' },
  2: { title: '言葉で橋を直せ', objective: 'am / is / are を使い、こわれた橋を3段階で修復しよう。', play: '文法パズル', reward: '森の鍵', phrase: 'This is the bridge.' },
  3: { title: '岩番人の記憶', objective: 'He / She / It / They を使い、ゴーレムの4つの記憶を戻そう。', play: '記憶パズル', reward: '光る卵', phrase: 'It is an egg.' },
  4: { title: '本当の名前を呼べ', objective: '問いかけと返事を使い、氷のオオカミの心を取り戻そう。', play: '3段階ボス戦', reward: '新しい仲間', phrase: 'Is that your name?' }
};

const V8_POST_COMICS = {
  1: {
    id: 'mint-name', title: '第1話　ミントという名前',
    panels: [
      { art: 'assets/hero/v52/mint-card.webp', caption: '光の文字を声に出すと、小さな生き物の胸に色が戻った。', speaker: 'ミント', quote: 'My name is Mint!' },
      { art: 'assets/hero/v52/party-title.webp', caption: '名前を取り戻したミントは、主人公の肩へ飛び乗った。', speaker: 'ミント', quote: 'もう一人じゃないよ。' },
      { art: 'assets/maps/v52/chapter-forest.webp', caption: '森の奥には、まだ名前を失った生き物がいる。', speaker: '主人公', quote: 'いっしょに探そう。' }
    ]
  },
  2: {
    id: 'bridge-light', title: '第2話　言葉でできた橋',
    panels: [
      { art: 'assets/maps/v52/chapter-forest.webp', caption: 'am / is / are が石へ戻るたび、橋が一つずつ光った。', speaker: 'ミント', quote: '言葉が道になっていく！' },
      { art: 'assets/items/forest-key.svg', caption: '最後の石の下から、小さな鍵が現れた。', speaker: '主人公', quote: 'This is the key.' },
      { art: 'assets/monsters/stone-golem.webp', caption: '橋の向こうで、巨大な岩の目がゆっくり開く。', speaker: '岩の声', quote: 'Who am I?' }
    ]
  },
  3: {
    id: 'golem-memory', title: '第3話　守っていたもの',
    panels: [
      { art: 'assets/monsters/stone-golem.webp', caption: '代名詞が記憶へ戻ると、ゴーレムは守る相手を思い出した。', speaker: 'ゴーレム', quote: 'I remember.' },
      { art: 'assets/items/dragon-stone.svg', caption: '胸の奥から、冷たい光を放つ卵が現れた。', speaker: 'ミント', quote: 'It is an egg.' },
      { art: 'assets/monsters/ice-wolf.webp', caption: 'その瞬間、森の奥から悲しい遠吠えが響いた。', speaker: '？？？', quote: 'My name…' }
    ]
  },
  4: {
    id: 'wolf-name', title: '第4話　本当の名前',
    panels: [
      { art: 'assets/monsters/ice-wolf.webp', caption: '最後の問いかけが届くと、オオカミを包む氷にひびが入った。', speaker: '主人公', quote: 'Is that your name?' },
      { art: 'assets/maps/v52/battle-frost.webp', caption: '氷の奥に残っていたのは、敵意ではなく、忘れられることへの恐怖だった。', speaker: '氷のオオカミ', quote: 'I was alone.' },
      { art: 'assets/hero/v52/party-title.webp', caption: '名前を取り戻したオオカミは、卵を守るため仲間になった。', speaker: 'ミント', quote: '次は、みんなの名前を取り戻そう。' }
    ]
  }
};

function v8EnsureState() {
  state.v8 ||= {};
  state.v8.preludeDone ||= {};
  state.v8.trailFound = Array.isArray(state.v8.trailFound) ? state.v8.trailFound : [false, false, false];
  state.v8.bridgeStep = Number(state.v8.bridgeStep) || 0;
  state.v8.memoryStep = Number(state.v8.memoryStep) || 0;
  state.v8.bossRitualStep = Number(state.v8.bossRitualStep) || 0;
  state.v8.comics = Array.isArray(state.v8.comics) ? state.v8.comics : [];
  state.v8.postSeen ||= {};
  state.v8.wolfUnlocked = Boolean(state.v8.wolfUnlocked);
  state.v8.chapterOneCleared = Boolean(state.v8.chapterOneCleared);
  state.v8.chapterOneSeen = Boolean(state.v8.chapterOneSeen);
  state.v8.mistakes ||= {};
  state.v8.storyChoice ||= null;
}

function v8Save() { v8EnsureState(); saveState(); }
function v8Quest(id) { return QUESTS.find((entry) => entry.id === Number(id)); }
function v8CanStartQuest(id) {
  const quest = v8Quest(id);
  if (!quest || quest.id > state.unlockedQuest) { toast('まだ挑戦できない冒険です。', 'error'); return null; }
  if ((state.play?.seconds || 0) >= MAX_DAILY_SECONDS) { renderTimeLimit(); return null; }
  return quest;
}
function v8MissionTop(id, progress, label) {
  const meta = V8_QUEST_META[id];
  return `<header class="v8-mission-top"><button id="v8-mission-back" class="v8-round-button" aria-label="ホームへ戻る">${icon('close')}</button><div><small>CHAPTER 1 · MISSION ${id}</small><strong>${escapeHTML(meta.title)}</strong></div><span>${escapeHTML(label || progress)}</span></header><div class="v8-mission-progress"><i style="width:${progress}%"></i></div>`;
}
function v8BindMissionBack() { $('#v8-mission-back')?.addEventListener('click', renderHome); }
function v8MissionScreen(html, music = 'home') {
  currentScreen = 'chapter1-mission';
  state.lastScreen = currentScreen;
  v8Save();
  $('#app').innerHTML = html;
  audio.startMusic(music);
  window.scrollTo(0, 0);
  v8BindMissionBack();
}
function v8ShowMiniToast(title, body, good = true) {
  const old = document.querySelector('.v8-mission-toast'); old?.remove();
  const node = document.createElement('div');
  node.className = `v8-mission-toast ${good ? 'good' : 'bad'}`;
  node.innerHTML = `<strong>${escapeHTML(title)}</strong><span>${escapeHTML(body)}</span>`;
  document.body.appendChild(node); setTimeout(() => node.classList.add('show'), 10); setTimeout(() => { node.classList.remove('show'); setTimeout(() => node.remove(), 300); }, 2100);
}

/* ---------- comic system ---------- */
function v8UnlockComic(questId) {
  const comic = V8_POST_COMICS[questId];
  if (comic && !state.v8.comics.includes(comic.id)) state.v8.comics.push(comic.id);
}
function v8ComicHTML(comic, current = 0) {
  const panel = comic.panels[current];
  return `<section class="modal v8-comic-modal" role="dialog" aria-modal="true" aria-labelledby="v8-comic-title">
    <div class="v8-comic-page"><div class="v8-comic-number">${current + 1} / ${comic.panels.length}</div><div class="v8-comic-art"><img src="${panel.art}" alt=""><span></span></div><div class="v8-comic-caption"><div class="eyebrow">ADVENTURE COMIC</div><h2 id="v8-comic-title">${escapeHTML(comic.title)}</h2><p>${escapeHTML(panel.caption)}</p><blockquote><small>${escapeHTML(panel.speaker)}</small>「${escapeHTML(panel.quote)}」</blockquote></div></div>
    <div class="modal-actions"><button id="v8-comic-close" class="btn btn-ghost">閉じる</button>${current > 0 ? '<button id="v8-comic-prev" class="btn btn-ghost">前へ</button>' : ''}${current < comic.panels.length - 1 ? `<button id="v8-comic-next" class="btn btn-gold">次のコマ ${icon('arrow')}</button>` : '<button id="v8-comic-finish" class="btn btn-gold">物語を閉じる</button>'}</div>
  </section>`;
}
function v8ShowComic(comicOrQuest, onComplete = null, current = 0) {
  const comic = typeof comicOrQuest === 'number' ? V8_POST_COMICS[comicOrQuest] : comicOrQuest;
  if (!comic) { onComplete?.(); return; }
  showModal(v8ComicHTML(comic, current));
  $('#v8-comic-close')?.addEventListener('click', () => { closeModal(); onComplete?.(); });
  $('#v8-comic-prev')?.addEventListener('click', () => v8ShowComic(comic, onComplete, current - 1));
  $('#v8-comic-next')?.addEventListener('click', () => { audio.sfx('page'); v8ShowComic(comic, onComplete, current + 1); });
  $('#v8-comic-finish')?.addEventListener('click', () => { closeModal(); onComplete?.(); });
}
function v8ShowComicLibrary() {
  v8EnsureState();
  const unlocked = Object.values(V8_POST_COMICS).filter((comic) => state.v8.comics.includes(comic.id));
  showModal(`<section class="modal v8-library-modal" role="dialog" aria-modal="true" aria-labelledby="v8-library-title"><div class="eyebrow">ADVENTURE RECORD</div><h2 id="v8-library-title">冒険漫画</h2><p>クリアした出来事を、いつでも読み返せます。</p><div class="v8-comic-list">${unlocked.length ? unlocked.map((comic, index) => `<button data-v8-comic="${comic.id}"><b>${String(index + 1).padStart(2, '0')}</b><span><strong>${escapeHTML(comic.title)}</strong><small>${escapeHTML(comic.panels[0].caption)}</small></span>${icon('arrow')}</button>`).join('') : '<div class="v8-empty-comic">最初の冒険をクリアすると、漫画が追加されます。</div>'}</div><div class="modal-actions"><button id="v8-library-close" class="btn btn-gold">閉じる</button></div></section>`);
  $('#v8-library-close')?.addEventListener('click', closeModal);
  $$('[data-v8-comic]').forEach((button) => button.addEventListener('click', () => {
    const comic = Object.values(V8_POST_COMICS).find((entry) => entry.id === button.dataset.v8Comic);
    v8ShowComic(comic, v8ShowComicLibrary);
  }));
}

/* ---------- quest 1: forest trail ---------- */
const V8_TRAIL = [
  { x: 22, y: 64, phrase: 'This is a light.', copy: '近くの光が、君の声に反応した。' },
  { x: 76, y: 43, phrase: 'That is the gate.', copy: '遠くの門に、消えた文字が一瞬戻った。' },
  { x: 48, y: 27, phrase: 'This is Mint.', copy: '小さな影が振り返った。ミントだ！' }
];
function v8StartTrail() {
  const found = state.v8.trailFound.filter(Boolean).length;
  const active = Math.min(found, V8_TRAIL.length - 1);
  v8MissionScreen(`<main class="screen v8-mission-screen v8-trail-screen"><div class="v8-mission-bg v8-forest-bg"></div><div class="grain"></div>${v8MissionTop(1, Math.round(found / 3 * 100), `${found}/3 光`)}<section class="v8-mission-copy"><div class="eyebrow">EXPLORE</div><h1>消えた光を追え</h1><p>森に残った光を順番にタップしよう。近くと遠くを表す英語が、道しるべになる。</p></section><div class="v8-trail-field" aria-label="星明かりの森の探索">${V8_TRAIL.map((spot, index) => `<button class="v8-trail-spot ${state.v8.trailFound[index] ? 'found' : index === active ? 'active' : 'locked'}" data-v8-trail="${index}" style="left:${spot.x}%;top:${spot.y}%" ${index === active ? '' : 'disabled'} aria-label="${index + 1}つ目の光"><i></i><span>${state.v8.trailFound[index] ? 'FOUND' : index === active ? 'TAP' : ''}</span></button>`).join('')}</div><aside class="v8-mission-guide"><img src="assets/hero/v52/mint-card.webp" alt="ミント"><div><small>ミントの声</small><strong>${found ? V8_TRAIL[Math.max(0, found - 1)].phrase : 'Can you hear me?'}</strong><span>${found ? V8_TRAIL[Math.max(0, found - 1)].copy : '森の奥から、小さな声が聞こえる。'}</span></div>${found === 3 ? `<button id="v8-trail-next" class="btn btn-gold">ミントのもとへ ${icon('arrow')}</button>` : ''}</aside></main>`, 'home');
  $$('[data-v8-trail]').forEach((button) => button.addEventListener('click', () => {
    const index = Number(button.dataset.v8Trail);
    if (index !== state.v8.trailFound.filter(Boolean).length) return;
    state.v8.trailFound[index] = true; v8Save(); audio.sfx('correct'); vibrate([25, 30, 45]); confetti(12); speak(V8_TRAIL[index].phrase, .82); v8ShowMiniToast(V8_TRAIL[index].phrase, V8_TRAIL[index].copy); setTimeout(v8StartTrail, state.settings.reducedMotion ? 20 : 700);
  }));
  $('#v8-trail-next')?.addEventListener('click', () => v8CompletePrelude(1));
}

/* ---------- quest 2: bridge puzzle ---------- */
const V8_BRIDGE_STEPS = [
  { text: 'I ___ ready.', options: ['is', 'am', 'are'], correct: 'am', completed: 'I am ready.', hint: 'I と一緒に使うのは am。' },
  { text: 'This ___ the bridge.', options: ['are', 'am', 'is'], correct: 'is', completed: 'This is the bridge.', hint: 'This と1つのものには is。' },
  { text: 'We ___ together.', options: ['am', 'are', 'is'], correct: 'are', completed: 'We are together.', hint: 'We と一緒に使うのは are。' }
];
function v8StartBridge() {
  const step = clamp(state.v8.bridgeStep, 0, V8_BRIDGE_STEPS.length);
  const current = V8_BRIDGE_STEPS[Math.min(step, V8_BRIDGE_STEPS.length - 1)];
  v8MissionScreen(`<main class="screen v8-mission-screen v8-bridge-screen"><div class="v8-mission-bg v8-bridge-bg"></div><div class="grain"></div>${v8MissionTop(2, Math.round(step / 3 * 100), `${step}/3 石`)}<section class="v8-mission-copy"><div class="eyebrow">REBUILD</div><h1>言葉で橋を直せ</h1><p>正しい be動詞を選ぶたび、消えた橋の石が一つ戻る。</p></section><div class="v8-bridge-visual">${[0,1,2].map((index) => `<i class="${index < step ? 'built' : index === step ? 'current' : ''}"><span>${index < step ? '✓' : index + 1}</span></i>`).join('')}</div><section class="v8-puzzle-card"><small>BRIDGE RUNE ${Math.min(step + 1, 3)}</small><h2>${step < 3 ? escapeHTML(current.text) : 'The bridge is ready!'}</h2>${step < 3 ? `<div class="v8-choice-row">${current.options.map((option) => `<button data-v8-bridge-answer="${option}">${escapeHTML(option)}</button>`).join('')}</div><p id="v8-bridge-feedback">3つから選ぼう。</p>` : `<p>3つの言葉が橋へ戻った。森の奥へ進める。</p><button id="v8-bridge-next" class="btn btn-gold btn-big">橋を渡る ${icon('arrow')}</button>`}</section><aside class="v8-mission-guide compact"><img src="assets/hero/v52/mint-card.webp" alt="ミント"><div><small>ヒント</small><strong>am / is / are</strong><span>主語に合う言葉を選ぶと、橋が光るよ。</span></div></aside></main>`, 'home');
  $$('[data-v8-bridge-answer]').forEach((button) => button.addEventListener('click', () => {
    const answer = button.dataset.v8BridgeAnswer;
    if (answer === current.correct) {
      state.v8.bridgeStep += 1; v8Save(); audio.sfx('correct'); speak(current.completed, .82); v8ShowMiniToast('橋の石が戻った！', current.completed); setTimeout(v8StartBridge, state.settings.reducedMotion ? 20 : 650);
    } else {
      button.classList.add('wrong'); state.v8.mistakes.bridge = (state.v8.mistakes.bridge || 0) + 1; v8Save(); audio.sfx('wrong'); $('#v8-bridge-feedback').textContent = current.hint; v8ShowMiniToast('もう一度考えよう', current.hint, false);
    }
  }));
  $('#v8-bridge-next')?.addEventListener('click', () => v8CompletePrelude(2));
}

/* ---------- quest 3: golem memory ---------- */
const V8_MEMORY_STEPS = [
  { image: 'assets/hero/v52/ray-portrait.webp', name: 'レイ', prompt: 'レイを指す言葉は？', correct: 'He', options: ['He','She','It','They'], phrase: 'He is brave.' },
  { image: 'assets/hero/v52/emma-portrait.webp', name: 'エマ', prompt: 'エマを指す言葉は？', correct: 'She', options: ['It','He','They','She'], phrase: 'She is kind.' },
  { image: 'assets/items/dragon-stone.svg', name: '光る卵', prompt: 'この卵を指す言葉は？', correct: 'It', options: ['They','It','She','He'], phrase: 'It is an egg.' },
  { image: 'assets/hero/v52/party-title.webp', name: '4人の仲間', prompt: '仲間みんなを指す言葉は？', correct: 'They', options: ['He','It','They','She'], phrase: 'They are adventurers.' }
];
function v8StartMemory() {
  const step = clamp(state.v8.memoryStep, 0, V8_MEMORY_STEPS.length);
  const current = V8_MEMORY_STEPS[Math.min(step, V8_MEMORY_STEPS.length - 1)];
  v8MissionScreen(`<main class="screen v8-mission-screen v8-memory-screen"><div class="v8-mission-bg v8-ruins-bg"></div><div class="grain"></div>${v8MissionTop(3, Math.round(step / 4 * 100), `${step}/4 記憶`)}<section class="v8-mission-copy"><div class="eyebrow">MEMORY CORE</div><h1>岩番人の記憶</h1><p>人や物を表す言葉を戻し、止まったゴーレムの記憶を動かそう。</p></section><div class="v8-golem-stage"><img class="v8-golem" src="assets/monsters/stone-golem.webp" alt="岩のゴーレム"><div class="v8-memory-core">${[0,1,2,3].map((index) => `<i class="${index < step ? 'on' : index === step ? 'current' : ''}"></i>`).join('')}</div></div><section class="v8-puzzle-card v8-memory-card">${step < 4 ? `<div class="v8-memory-target"><img src="${current.image}" alt="${escapeHTML(current.name)}"><span>${escapeHTML(current.name)}</span></div><small>MEMORY ${step + 1}</small><h2>${escapeHTML(current.prompt)}</h2><div class="v8-choice-grid">${current.options.map((option) => `<button data-v8-memory-answer="${option}">${escapeHTML(option)}</button>`).join('')}</div><p id="v8-memory-feedback">絵を見て選ぼう。</p>` : `<div class="v8-memory-awake">MEMORY RESTORED</div><h2>ゴーレムが目を開いた！</h2><p>守っていた光る卵の場所を思い出したようだ。</p><button id="v8-memory-next" class="btn btn-gold btn-big">番人の試練へ ${icon('arrow')}</button>`}</section></main>`, 'home');
  $$('[data-v8-memory-answer]').forEach((button) => button.addEventListener('click', () => {
    const answer = button.dataset.v8MemoryAnswer;
    if (answer === current.correct) {
      state.v8.memoryStep += 1; v8Save(); audio.sfx('correct'); speak(current.phrase, .82); v8ShowMiniToast('記憶が戻った！', current.phrase); setTimeout(v8StartMemory, state.settings.reducedMotion ? 20 : 650);
    } else {
      button.classList.add('wrong'); state.v8.mistakes.memory = (state.v8.mistakes.memory || 0) + 1; v8Save(); audio.sfx('wrong'); $('#v8-memory-feedback').textContent = `${current.name}は「${current.correct}」で表します。`; v8ShowMiniToast('惜しい！', `${current.name}は ${current.correct}`, false);
    }
  }));
  $('#v8-memory-next')?.addEventListener('click', () => v8CompletePrelude(3));
}

/* ---------- quest 4: boss ritual ---------- */
const V8_RITUAL_STEPS = [
  { type: 'listen', title: '遠くの影を見つける', phrase: 'Is that a wolf?', prompt: '聞こえた意味はどれ？', options: ['あれはオオカミですか？','これはオオカミです。','あれはあなたの名前ですか？'], correct: 0 },
  { type: 'choice', title: '問いかけに答える', phrase: 'Yes, it is.', prompt: '「はい、そうです」はどれ？', options: ['Yes, I am.','Yes, it is.','No, it is not.'], correct: 1 },
  { type: 'order', title: '本当の名前をたずねる', phrase: 'Is that your name?', prompt: '単語を正しい順番にしよう。', words: ['your name','that','Is','?'] }
];
function v8StartBossRitual() {
  const step = clamp(state.v8.bossRitualStep, 0, V8_RITUAL_STEPS.length);
  const current = V8_RITUAL_STEPS[Math.min(step, V8_RITUAL_STEPS.length - 1)];
  v8MissionScreen(`<main class="screen v8-mission-screen v8-ritual-screen"><div class="v8-mission-bg v8-frost-bg"></div><div class="grain"></div>${v8MissionTop(4, Math.round(step / 3 * 100), `${step}/3 呼びかけ`)}<section class="v8-mission-copy"><div class="eyebrow">BOSS PRELUDE</div><h1>本当の名前を呼べ</h1><p>剣を抜く前に、言葉を届けよう。3つの呼びかけが、凍った心を開く。</p></section><div class="v8-wolf-stage"><img src="assets/monsters/ice-wolf.webp" alt="氷のオオカミ"><span class="v8-frost-chain"></span><blockquote>${step < 3 ? '“My name…”' : '“Can you hear me?”'}</blockquote></div><section class="v8-puzzle-card v8-ritual-card">${step < 3 ? `<small>CALL ${step + 1}</small><h2>${escapeHTML(current.title)}</h2><p>${escapeHTML(current.prompt)}</p>${current.type === 'listen' ? `<button id="v8-ritual-listen" class="v8-sound-orb">${icon('volume')}<span>英語を聞く</span></button><div class="v8-choice-grid">${current.options.map((option,index)=>`<button data-v8-ritual-answer="${index}">${escapeHTML(option)}</button>`).join('')}</div>` : current.type === 'choice' ? `<div class="v8-target-line">${escapeHTML(current.phrase)}</div><div class="v8-choice-grid">${current.options.map((option,index)=>`<button data-v8-ritual-answer="${index}">${escapeHTML(option)}</button>`).join('')}</div>` : `<div id="v8-ritual-built" class="v8-order-built">ここに文を作る</div><div class="v8-order-bank">${current.words.map((word,index)=>`<button data-v8-ritual-word="${index}" data-word="${escapeHTML(word)}">${escapeHTML(word)}</button>`).join('')}</div><div class="v8-order-actions"><button id="v8-ritual-reset" class="btn btn-ghost">やり直す</button><button id="v8-ritual-check" class="btn btn-gold">確認する</button></div>`}<p id="v8-ritual-feedback">言葉は、敵を傷つけるためだけのものじゃない。</p>` : `<div class="v8-ritual-complete">THE VOICE REACHED</div><h2>氷のオオカミが振り返った</h2><p>言葉は届いた。けれど、名前を奪った闇が心を閉じ込めている。</p><button id="v8-ritual-next" class="btn btn-gold btn-big">名前を取り戻す戦いへ ${icon('sword')}</button>`}</section></main>`, 'battle');
  if (step < 3 && current.type === 'listen') {
    const play = () => speak(current.phrase, .78); $('#v8-ritual-listen')?.addEventListener('click', play); setTimeout(play, 220);
  }
  $$('[data-v8-ritual-answer]').forEach((button) => button.addEventListener('click', () => {
    const answer = Number(button.dataset.v8RitualAnswer);
    if (answer === current.correct) { state.v8.bossRitualStep += 1; v8Save(); audio.sfx('correct'); speak(current.phrase, .82); v8ShowMiniToast('声が届いた！', current.phrase); setTimeout(v8StartBossRitual, state.settings.reducedMotion ? 20 : 650); }
    else { button.classList.add('wrong'); audio.sfx('wrong'); $('#v8-ritual-feedback').textContent = '音と文の形をもう一度見てみよう。'; }
  }));
  if (step < 3 && current.type === 'order') {
    let chosen = [];
    const refresh = () => { const built = $('#v8-ritual-built'); if (built) built.innerHTML = chosen.length ? chosen.map((word)=>`<b>${escapeHTML(word)}</b>`).join(' ') : 'ここに文を作る'; };
    $$('[data-v8-ritual-word]').forEach((button) => button.addEventListener('click', () => { if (button.disabled) return; chosen.push(button.dataset.word); button.disabled = true; refresh(); }));
    $('#v8-ritual-reset')?.addEventListener('click', v8StartBossRitual);
    $('#v8-ritual-check')?.addEventListener('click', () => {
      if (normalizeSpeech(chosen.join(' ')) === normalizeSpeech(current.phrase)) { state.v8.bossRitualStep += 1; v8Save(); audio.sfx('correct'); speak(current.phrase, .8); setTimeout(v8StartBossRitual, state.settings.reducedMotion ? 20 : 650); }
      else { audio.sfx('wrong'); $('#v8-ritual-feedback').textContent = 'Is を先頭に置き、最後を your name? にしよう。'; }
    });
  }
  $('#v8-ritual-next')?.addEventListener('click', () => v8CompletePrelude(4));
}

function v8CompletePrelude(id) {
  state.v8.preludeDone[id] = true;
  state.v7 ||= {}; state.v7.storySeen ||= {}; state.v7.storySeen[`quest-pre-${id}`] = true;
  v8Save();
  audio.sfx(id === 4 ? 'boss' : 'open');
  startBattle(id);
}

/* ---------- quest flow override ---------- */
const v8BaseStartQuestFlow = startQuestFlow;
startQuestFlow = function startQuestFlowV8(questId) {
  v8EnsureState();
  const id = Number(questId);
  const quest = v8CanStartQuest(id); if (!quest) return;
  if (id >= 1 && id <= 4 && !state.v8.preludeDone[id]) {
    ({1:v8StartTrail,2:v8StartBridge,3:v8StartMemory,4:v8StartBossRitual}[id])();
    return;
  }
  if (id >= 1 && id <= 4) { startBattle(id); return; }
  v8BaseStartQuestFlow(id);
};

/* Victory's “next adventure” button in the legacy layer opens the briefing
   directly. Route chapter-one quests back through V8 so their unique mission
   play is never skipped during continuous play. */
const v8BaseShowQuestBriefing = showQuestBriefing;
showQuestBriefing = function showQuestBriefingV8(questId) {
  v8EnsureState();
  const id = Number(questId);
  if (id >= 1 && id <= 4) {
    closeModal();
    const quest = v8CanStartQuest(id); if (!quest) return;
    if (!state.v8.preludeDone[id]) ({1:v8StartTrail,2:v8StartBridge,3:v8StartMemory,4:v8StartBossRitual}[id])();
    else startBattle(id);
    return;
  }
  v8BaseShowQuestBriefing(id);
};

/* ---------- varied queue / boss phases ---------- */
const v8BaseBuildQuestionQueue = buildQuestionQueue;
function v8UniqueQuestions(list) {
  const seen = new Set();
  return list.filter((question) => { const key = `${question.type}|${question.prompt}|${question.target || question.speech || ''}`; if (seen.has(key)) return false; seen.add(key); return true; });
}
buildQuestionQueue = function buildQuestionQueueV8(quest) {
  if (quest.id > 4) return v8BaseBuildQuestionQueue(quest);
  const topicQuestions = shuffle(TOPICS[quest.topicId].questions.map((question) => ({ ...question })));
  const typeFirst = ['listen','order','voice','choice'].map((type) => topicQuestions.find((question) => question.type === type)).filter(Boolean);
  const previous = TOPIC_SEQUENCE.slice(0, Math.max(0, quest.id - 1)).map((topicId) => ({ ...sample(TOPICS[topicId].questions), review: true, topicId }));
  const due = typeof v7DueReviews === 'function' ? v7DueReviews()[0] : null;
  const delayed = due && typeof v7ReviewQuestion === 'function' ? [{ ...v7ReviewQuestion(due), review: true }] : [];
  let pool = v8UniqueQuestions([...typeFirst, ...shuffle(topicQuestions), ...previous, ...delayed]);
  const desired = quest.isBoss ? 8 : 7;
  while (pool.length < desired) pool.push({ ...sample(topicQuestions) });
  return pool.slice(0, desired).map((question, index) => ({ ...question, v8Stage: quest.isBoss ? (index < 2 ? '見つける' : index < 5 ? '問いかける' : '名前を返す') : V8_QUEST_META[quest.id].play }));
};

const v8BaseRenderBattleShell = renderBattleShell;
renderBattleShell = function renderBattleShellV8() {
  v8BaseRenderBattleShell();
  if (!battle || battle.quest.id > 4 || document.querySelector('.v8-battle-storybar')) return;
  const scene = $('#battle-scene');
  document.querySelector('.battle-screen')?.classList.add('v8-chapter-one-battle');
  const bar = document.createElement('div');
  bar.className = `v8-battle-storybar ${battle.quest.id === 4 ? 'boss' : ''}`;
  bar.innerHTML = `<small>${battle.quest.id === 4 ? 'NAME RESTORATION' : 'CHAPTER ONE'}</small><strong id="v8-battle-phase">${escapeHTML(V8_QUEST_META[battle.quest.id].play)}</strong><span id="v8-battle-objective">${escapeHTML(V8_QUEST_META[battle.quest.id].objective)}</span>`;
  scene?.appendChild(bar);
};
const v8BaseRenderNextBattleQuestion = renderNextBattleQuestion;
renderNextBattleQuestion = function renderNextBattleQuestionV8() {
  v8BaseRenderNextBattleQuestion();
  if (!battle || battle.quest.id > 4) return;
  const question = battle.currentQuestion;
  const phase = $('#v8-battle-phase'); if (phase) phase.textContent = question?.v8Stage || V8_QUEST_META[battle.quest.id].play;
  const command = document.querySelector('.v52-command span');
  if (command) command.innerHTML = battle.quest.id === 4 ? `${icon('spark')} 言葉を届ける` : `${icon('sword')} 英語を力に変える`;
  if (battle.quest.id === 4) {
    const mood = $('#monster-mood');
    if (mood) mood.textContent = battle.round < 2 ? '「近づくな……。」' : battle.round < 5 ? '「名前を……思い出せない。」' : '「その声を、もう一度……。」';
  }
};
const v8BaseResolveBattleAnswer = resolveBattleAnswer;
resolveBattleAnswer = function resolveBattleAnswerV8(correct, meta = {}) {
  const questId = battle?.quest?.id;
  v8BaseResolveBattleAnswer(correct, meta);
  if (questId && questId <= 4) {
    state.v8.mistakes[`quest${questId}`] = (state.v8.mistakes[`quest${questId}`] || 0) + (correct ? 0 : 1);
    v8Save();
    const feedback = document.querySelector('.v52-feedback-copy p');
    if (feedback && correct) feedback.insertAdjacentHTML('beforeend', `<br><b class="v8-feedback-story">${questId === 4 ? 'オオカミを包む氷が少し薄くなった。' : '消えていた言葉が世界へ戻った。'}</b>`);
  }
};

/* ---------- rewards / chapter clear ---------- */
const v8BaseApplyQuestCompletion = applyQuestCompletion;
applyQuestCompletion = function applyQuestCompletionV8(reward) {
  v8BaseApplyQuestCompletion(reward);
  v8EnsureState();
  if (reward.questId <= 4) {
    v8UnlockComic(reward.questId);
    if (reward.questId === 4) {
      state.v8.wolfUnlocked = true;
      state.v8.chapterOneCleared = true;
      state.bond.wolf = Math.max(1, Number(state.bond.wolf) || 0);
    }
    v8Save();
  }
};
const v8BaseRenderVictory = renderVictory;
renderVictory = function renderVictoryV8() {
  v8EnsureState();
  const reward = state.pendingReward;
  const id = reward?.questId;
  if (reward?.claimed && id >= 1 && id <= 4 && !state.v8.postSeen[id]) {
    state.v8.postSeen[id] = true;
    state.v7 ||= {}; state.v7.storySeen ||= {}; state.v7.storySeen[`quest-post-${id}`] = true;
    /* V8 comics replace the older chapter-one ending sequence. Mark it seen so
       players do not receive two endings back-to-back after the boss. */
    if (id === 4) { state.storyFlags ||= {}; state.storyFlags.frostBossEnding = true; }
    v8Save();
    v8ShowComic(id, () => {
      if (id === 4 && !state.v8.chapterOneSeen) v8ShowChapterClear();
      else v8BaseRenderVictory();
    });
    return;
  }
  if (reward?.claimed && id === 4 && !state.v8.chapterOneSeen) { v8ShowChapterClear(); return; }
  v8BaseRenderVictory();
};
function v8ShowChapterClear() {
  state.v8.chapterOneSeen = true; v8Save();
  const totalMistakes = Object.values(state.v8.mistakes).reduce((sum, value) => sum + Number(value || 0), 0);
  showModal(`<section class="modal v8-chapter-clear" role="dialog" aria-modal="true" aria-labelledby="v8-clear-title"><div class="v8-clear-art"><img src="assets/monsters/ice-wolf.webp" alt="名前を取り戻したオオカミ"><span></span></div><div class="eyebrow">CHAPTER 1 COMPLETE</div><h2 id="v8-clear-title">星明かりの森に、名前が戻った</h2><p>氷のオオカミは敵ではなかった。名前を奪われ、ひとりで苦しんでいた。君の言葉が、凍った心まで届いた。</p><div class="v8-clear-results"><div><strong>4</strong><small>物語クリア</small></div><div><strong>${state.v8.comics.length}</strong><small>漫画解放</small></div><div><strong>${totalMistakes}</strong><small>直した回数</small></div></div><div class="v8-wolf-unlock"><img src="assets/monsters/ice-wolf.webp" alt=""><div><small>NEW FRIEND</small><strong>氷のオオカミ</strong><span>次の章から、危険を知らせてくれる。</span></div></div><button id="v8-clear-next" class="btn btn-gold btn-big">冒険の記録へ ${icon('arrow')}</button></section>`);
  audio.sfx('level'); confetti(70); vibrate([50,30,80,30,120]);
  $('#v8-clear-next')?.addEventListener('click', () => { closeModal(); v8BaseRenderVictory(); });
}

/* ---------- home / party enrichment ---------- */
const v8BaseRenderHome = renderHome;
renderHome = function renderHomeV8() {
  v8EnsureState();
  v8BaseRenderHome();
  if (!document.querySelector('.home-screen') || document.querySelector('.v8-chapter-focus')) return;
  const quest = nextQuest();
  const meta = V8_QUEST_META[quest.id] || null;
  const content = document.querySelector('.home-content, .v61-home-content, .v5-home-content');
  if (!content) return;
  const reference = content.querySelector('.v61-hero-stage, .v5-hero-stage, .v52-home-hero');
  const completed = [1,2,3,4].filter((id) => starsForQuest(id) > 0).length;
  const storyPercent = Math.round(completed / 4 * 100);
  const focus = document.createElement('section');
  focus.className = 'panel v8-chapter-focus';
  focus.innerHTML = `<div class="v8-focus-top"><div><div class="eyebrow">FIRST CHAPTER</div><h2>${state.v8.chapterOneCleared ? '森に名前が戻った' : meta ? escapeHTML(meta.title) : '次の王国へ'}</h2><p>${state.v8.chapterOneCleared ? '第1章の漫画と学んだ言葉を、冒険の記録で振り返れます。' : meta ? escapeHTML(meta.objective) : '星明かりの森を越え、新しい言葉の謎を追おう。'}</p></div><div class="v8-focus-ring" style="--p:${storyPercent}"><strong>${storyPercent}%</strong><span>物語</span></div></div><div class="v8-focus-track">${[1,2,3,4].map((id) => `<i class="${starsForQuest(id) ? 'done' : id === quest.id ? 'current' : ''}"><b>${id === 4 ? 'B' : id}</b><span>${escapeHTML(V8_QUEST_META[id].play)}</span></i>`).join('')}</div><div class="v8-focus-actions"><button id="v8-comic-library" class="btn btn-ghost">${icon('book')} 冒険漫画 ${state.v8.comics.length}/4</button>${meta && quest.id <= 4 ? `<button id="v8-focus-start" class="btn btn-gold">${escapeHTML(meta.play)}を始める ${icon('arrow')}</button>` : ''}</div>`;
  if (reference?.parentNode) reference.parentNode.insertBefore(focus, reference.nextSibling); else content.prepend(focus);
  $('#v8-comic-library')?.addEventListener('click', v8ShowComicLibrary);
  $('#v8-focus-start')?.addEventListener('click', () => startQuestFlow(quest.id));
  if (state.v8.wolfUnlocked && !document.querySelector('.v8-wolf-home')) {
    const wolf = document.createElement('section'); wolf.className = 'panel v8-wolf-home';
    wolf.innerHTML = `<img src="assets/monsters/ice-wolf.webp" alt="氷のオオカミ"><div><div class="eyebrow">NEW FRIEND</div><h3>氷のオオカミ</h3><p>名前を取り戻した森の守り手。危険が近づくと、遠吠えで知らせてくれる。</p></div><span>絆 Lv.${Number(state.bond.wolf) || 1}</span>`;
    focus.insertAdjacentElement('afterend', wolf);
  }
  const version = document.querySelector('.title-version'); if (version) version.textContent = `VER. ${V8_VERSION}`;
};
const v8BaseRenderParty = renderParty;
renderParty = function renderPartyV8() {
  v8EnsureState(); v8BaseRenderParty();
  if (!state.v8.wolfUnlocked || document.querySelector('.v8-party-wolf')) return;
  const wrap = document.querySelector('.content-wrap'); if (!wrap) return;
  const card = document.createElement('section'); card.className = 'panel v8-party-wolf';
  card.innerHTML = `<img src="assets/monsters/ice-wolf.webp" alt="氷のオオカミ"><div><div class="eyebrow">FOREST COMPANION</div><h2>氷のオオカミ</h2><p>第1章で本当の名前を取り戻した仲間。リスニング問題で、敵の声をもう一度聞ける。</p><div class="v8-companion-skills"><span>耳がいい</span><span>危険を知らせる</span><span>森に強い</span></div></div>`;
  wrap.appendChild(card);
};

/* Keep the chosen player's identity in the opening. V7 built this scene at
   script-load time, which could leave the default name “レイ” after choosing
   another hero or entering a custom name. */
const v8BaseStartOpening = v7StartOpening;
v7StartOpening = function v7StartOpeningV8() {
  if (V7_OPENING_SCENES?.[2]) V7_OPENING_SCENES[2].speaker = state.profile?.name || CHARACTERS[selectedCharacterId()]?.name || '主人公';
  v8BaseStartOpening();
};

/* ---------- title / settings / debug ---------- */
const v8BaseRenderTitle = renderTitle;
renderTitle = function renderTitleV8() {
  v8BaseRenderTitle();
  document.title = 'English Legends 8.0 — 消えた言葉と星明かりの森';
  const version = document.querySelector('.title-version'); if (version) version.textContent = `VER. ${V8_VERSION}`;
  const eyebrow = document.querySelector('.title-content .eyebrow'); if (eyebrow) eyebrow.textContent = '第1章・物語体験版';
};

function v8ExportDebug() {
  if (!(window.__EL_TEST__ || new URLSearchParams(location.search).has('test'))) return;
  window.EL_V8 = {
    version: V8_VERSION,
    state: () => JSON.parse(JSON.stringify(state)),
    battle: () => battle ? JSON.parse(JSON.stringify(battle)) : null,
    fast() { state.settings.reducedMotion = true; state.settings.sound = false; state.settings.voice = false; document.documentElement.classList.add('reduce-motion'); saveState(); return true; },
    reset() { state = defaultState(); state.profileComplete = true; state.profile = { name: 'TEST', avatar: 'hero' }; v7EnsureState?.(); v8EnsureState(); state.v7.openingSeen = true; state.unlockedQuest = 1; saveState(); renderHome(); return true; },
    start(id = 1) { state.profileComplete = true; state.v7.openingSeen = true; state.unlockedQuest = Math.max(state.unlockedQuest, Number(id)); v8EnsureState(); saveState(); startQuestFlow(Number(id)); return true; },
    skipPrelude(id = 1) { state.v8.preludeDone[id] = true; state.unlockedQuest = Math.max(state.unlockedQuest, Number(id)); saveState(); startBattle(Number(id)); return true; },
    correct() { if (battle && !feedbackLocked) resolveBattleAnswer(true); return true; },
    next() { document.querySelector('#feedback-next, #ultimate-next')?.click(); return true; },
    openReward() { if (state.pendingReward) { state.pendingReward.opened = true; saveState(); renderReward(); } return true; },
    claimReward() { claimReward(); return true; },
    unlockQuest(id) { state.unlockedQuest = Math.max(state.unlockedQuest, Number(id)); saveState(); return state.unlockedQuest; },
    showComic(id = 1) { v8ShowComic(Number(id)); return true; },
    showChapterClear() { state.v8.wolfUnlocked = true; v8ShowChapterClear(); return true; },
    validate() { return validateGameData(); }
  };
}

window.addEventListener('DOMContentLoaded', () => {
  v8EnsureState();
  v8ExportDebug();
  document.documentElement.dataset.elVersion = V8_VERSION;
});
