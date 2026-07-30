'use strict';

/* =========================================================
   English Legends 7.0 — The First 30 Minutes
   - 世界から「言葉」と「名前」が消える導入
   - 翌日復習「声の宝箱」
   - 7方向の学習履歴
   - 終了時に明日の言葉を残す
   - 第1章の物語密度を強化
   ========================================================= */

const V7_VERSION = '7.0.0';
const V7_DAY_MS = 24 * 60 * 60 * 1000;
const V7_SKILL_DIMENSIONS = [
  ['meaning', '意味'],
  ['reading', '読む'],
  ['listening', '聞く'],
  ['building', '文を作る'],
  ['speaking', '話す'],
  ['transfer', '応用'],
  ['retention', '覚えている']
];

const V7_ANCHORS = {
  thisThat: {
    phrase: 'This is my sword.',
    meaning: 'これは私の剣です。',
    distractors: ['それは私の剣です。', 'これは私の本です。', '私は剣を持っています。'],
    transferPhrase: 'This is my key.',
    transferMeaning: 'これは私の鍵です。',
    icon: 'sword'
  },
  beVerb: {
    phrase: 'I am ready.',
    meaning: '私は準備できています。',
    distractors: ['私は疲れています。', 'あなたは準備できています。', '私は出発しました。'],
    transferPhrase: 'You are ready.',
    transferMeaning: 'あなたは準備できています。',
    icon: 'spark'
  },
  pronouns: {
    phrase: 'She is my friend.',
    meaning: '彼女は私の友だちです。',
    distractors: ['彼は私の友だちです。', '彼女は私の先生です。', '私は彼女の友だちです。'],
    transferPhrase: 'He is my friend.',
    transferMeaning: '彼は私の友だちです。',
    icon: 'party'
  },
  questions: {
    phrase: 'Is this your key?',
    meaning: 'これはあなたの鍵ですか？',
    distractors: ['これは私の鍵です。', 'あれはあなたの鍵ですか？', 'あなたは鍵を持っていますか？'],
    transferPhrase: 'No, it is not.',
    transferMeaning: 'いいえ、違います。',
    icon: 'hint'
  },
  generalVerb: {
    phrase: 'I like this game.',
    meaning: '私はこのゲームが好きです。',
    distractors: ['私はこのゲームを持っています。', '私はこのゲームを作ります。', '私はあのゲームが好きです。'],
    transferPhrase: 'I play this game.',
    transferMeaning: '私はこのゲームをします。',
    icon: 'spark'
  },
  thirdPerson: {
    phrase: 'He plays soccer.',
    meaning: '彼はサッカーをします。',
    distractors: ['彼はサッカーをしました。', '私はサッカーをします。', '彼はサッカーが好きです。'],
    transferPhrase: 'She likes music.',
    transferMeaning: '彼女は音楽が好きです。',
    icon: 'party'
  },
  progressive: {
    phrase: 'I am running now.',
    meaning: '私は今走っています。',
    distractors: ['私は毎日走ります。', '私は昨日走りました。', '私は今歩いています。'],
    transferPhrase: 'She is reading now.',
    transferMeaning: '彼女は今読んでいます。',
    icon: 'spark'
  },
  past: {
    phrase: 'I went to the forest.',
    meaning: '私は森へ行きました。',
    distractors: ['私は森へ行きます。', '私は森にいます。', '私は森へ行く予定です。'],
    transferPhrase: 'I found a key.',
    transferMeaning: '私は鍵を見つけました。',
    icon: 'map'
  }
};

const V7_QUEST_STORIES = {
  1: [
    { kicker: '第1章・星明かりの森', title: '名前をなくした相棒', body: '森の小さな生き物は、自分の名前すら思い出せずに震えていた。胸元には「MINT」と書かれた光だけが残っている。', art: 'assets/hero/v52/mint-card.webp', speaker: 'ミント', quote: 'Can you hear me?', tone: 'mint', action: '声にこたえる' },
    { kicker: '最初のことば', title: '近くのもの、遠くのもの', body: '近くにある剣と、遠くにある門。正しく指し示せば、消えかけた言葉が光を取り戻す。', art: 'assets/maps/v52/chapter-forest.webp', speaker: 'ミント', quote: 'This is a sword. That is the gate.', tone: 'forest', action: '光を取り戻す' }
  ],
  2: [
    { kicker: '星明かりの森', title: 'ことばを失った橋', body: '橋の石から文字が消え、道が途中で途切れている。近くと遠くを表す言葉が、橋をつなぐ鍵になる。', art: 'assets/maps/v52/chapter-forest.webp', speaker: 'ミント', quote: 'What is this?', tone: 'blue', action: '橋を調べる' }
  ],
  3: [
    { kicker: '森の奥', title: '岩番人の記憶', body: '岩の番人は、守る相手の名前を忘れて動けなくなっていた。人や物を表す言葉を組み合わせ、記憶を呼び戻そう。', art: 'assets/monsters/stone-golem.webp', speaker: '岩のゴーレム', quote: 'Who am I?', tone: 'gold', action: '記憶を探す' }
  ],
  4: [
    { kicker: '章ボス', title: '氷のオオカミ', body: '森を凍らせた怪物もまた、本当の名前を奪われていた。倒すだけでは救えない。問いかけ、答え、心を呼び戻そう。', art: 'assets/monsters/ice-wolf.webp', speaker: 'ミント', quote: 'Is that your name?', tone: 'frost', action: '名前を取り戻す' },
    { kicker: '最後の約束', title: 'ことばは敵を倒すためだけじゃない', body: '正しい言葉は、閉ざされた心にも届く。氷を砕き、本当の姿を取り戻す戦いが始まる。', art: 'assets/maps/v52/battle-frost.webp', speaker: state.profile?.name || '主人公', quote: 'We will help you.', tone: 'blue', action: 'ボス戦へ' }
  ]
};

const V7_POST_QUEST_STORIES = {
  1: [{ kicker: '新しい相棒', title: 'ミントという名前', body: '光の文字を読み上げると、小さな生き物は自分の名前を思い出した。もう一人ではない。', art: 'assets/hero/v52/mint-card.webp', speaker: 'ミント', quote: 'My name is Mint!', tone: 'mint', action: 'いっしょに進む' }],
  2: [{ kicker: '道がつながる', title: '言葉でできた橋', body: '消えていた文字が石へ戻り、橋が森の奥まで伸びていく。遠くに、巨大な影が見えた。', art: 'assets/maps/v52/chapter-forest.webp', speaker: 'ミント', quote: 'That is our next path.', tone: 'forest', action: '奥へ進む' }],
  3: [{ kicker: '岩番人の記憶', title: '守っていたもの', body: '番人の足元から、冷たい風をまとう小さな卵が見つかった。森の奥のオオカミと関係があるようだ。', art: 'assets/items/dragon-stone.svg', speaker: 'ミント', quote: 'This is an egg.', tone: 'gold', action: '卵を守る' }]
};

function v7TomorrowKey() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function v7DateAfter(days) {
  const date = new Date(Date.now() + days * V7_DAY_MS);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
function v7EnsureState() {
  state.v7 ||= {};
  state.v7.openingSeen = Boolean(state.v7.openingSeen);
  state.v7.storySeen ||= {};
  state.v7.reviewQueue = Array.isArray(state.v7.reviewQueue) ? state.v7.reviewQueue : [];
  state.v7.reviewHistory = Array.isArray(state.v7.reviewHistory) ? state.v7.reviewHistory : [];
  state.v7.lastLoginChallengeDate ||= null;
  state.v7.lastExitPhrase ||= null;
  state.v7.loginCount = Number(state.v7.loginCount) || 0;
  state.v7.skills ||= {};
  state.v7.bestVoice ||= {};
  state.v7.lastSessionDate ||= null;
  state.v7.currentAnchor ||= null;
  Object.keys(TOPICS).forEach((topicId) => {
    state.v7.skills[topicId] ||= Object.fromEntries(V7_SKILL_DIMENSIONS.map(([id]) => [id, 0]));
  });
  state.storyFlags ||= {};
  state.bond ||= { mint: 0 };
}
function v7AnchorForTopic(topicId) {
  if (V7_ANCHORS[topicId]) return { topicId, ...V7_ANCHORS[topicId] };
  const topicData = TOPICS[topicId];
  const voiceQuestion = topicData?.questions?.find((question) => question.target);
  const listenQuestion = topicData?.questions?.find((question) => question.speech);
  const orderQuestion = topicData?.questions?.find((question) => question.target);
  const phrase = voiceQuestion?.target || listenQuestion?.speech || orderQuestion?.target || 'We can do it.';
  return {
    topicId,
    phrase,
    meaning: topicData?.summary || 'この英語を使ってみよう。',
    distractors: ['別の意味です。', '反対の意味です。', 'まだ習っていない意味です。'],
    transferPhrase: phrase,
    transferMeaning: topicData?.summary || 'この英語を使ってみよう。',
    icon: 'book'
  };
}
function v7SkillForQuestion(question) {
  if (!question) return 'meaning';
  if (question.reviewTransfer) return 'transfer';
  if (question.type === 'listen') return 'listening';
  if (question.type === 'order') return 'building';
  if (question.type === 'voice') return 'speaking';
  if (question.type === 'choice') return /意味|どれ|正しい/.test(question.prompt || '') ? 'meaning' : 'reading';
  return 'reading';
}
function v7UpdateSkill(topicId, dimension, correct, weight = 1) {
  v7EnsureState();
  const skill = state.v7.skills[topicId] || (state.v7.skills[topicId] = {});
  const current = Number(skill[dimension]) || 0;
  const gain = correct ? Math.max(2, Math.round((100 - current) * 0.12 * weight)) : -Math.max(1, Math.round(current * 0.025));
  skill[dimension] = clamp(current + gain, 0, 100);
  if (dimension !== 'retention' && correct) {
    skill.retention = clamp((Number(skill.retention) || 0) + Math.max(1, Math.round((100 - (Number(skill.retention) || 0)) * 0.025)), 0, 100);
  }
}
function v7TopicAverage(topicId) {
  v7EnsureState();
  const values = Object.values(state.v7.skills[topicId] || {});
  return values.length ? Math.round(values.reduce((sum, value) => sum + Number(value || 0), 0) / values.length) : 0;
}
function v7ScheduleReview(topicId, sourceQuestId = null, dueDate = v7TomorrowKey()) {
  v7EnsureState();
  const anchor = v7AnchorForTopic(topicId);
  const existing = state.v7.reviewQueue.find((review) => review.topicId === topicId && review.phrase === anchor.phrase);
  if (existing) {
    if (!existing.lastCompletedDate || existing.lastCompletedDate !== todayKey()) existing.dueDate = dueDate;
    existing.sourceQuestId = sourceQuestId || existing.sourceQuestId;
    state.v7.currentAnchor = existing.id;
    saveState();
    return existing;
  }
  const review = {
    id: `review-${topicId}-${randomId()}`,
    topicId,
    phrase: anchor.phrase,
    meaning: anchor.meaning,
    distractors: anchor.distractors,
    transferPhrase: anchor.transferPhrase,
    transferMeaning: anchor.transferMeaning,
    dueDate,
    repetitions: 0,
    strength: 0,
    bestVoice: 0,
    sourceQuestId,
    createdAt: Date.now(),
    lastCompletedDate: null,
    snoozedDate: null
  };
  state.v7.reviewQueue.push(review);
  state.v7.currentAnchor = review.id;
  saveState();
  return review;
}
function v7DueReviews({ force = false } = {}) {
  v7EnsureState();
  const today = todayKey();
  return state.v7.reviewQueue
    .filter((review) => force || (review.dueDate <= today && review.lastCompletedDate !== today && review.snoozedDate !== today))
    .sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate)) || a.createdAt - b.createdAt);
}
function v7CurrentAnchor() {
  v7EnsureState();
  return state.v7.reviewQueue.find((review) => review.id === state.v7.currentAnchor)
    || state.v7.reviewQueue[state.v7.reviewQueue.length - 1]
    || null;
}
function v7ReviewQuestion(review) {
  const mode = review.repetitions % 4;
  if (mode === 0) {
    const answers = shuffle([review.meaning, ...(review.distractors || []).slice(0, 3)]);
    return { type: 'listen', prompt: '前の冒険の言葉を聞き取ろう。', speech: review.phrase, answers, correct: answers.indexOf(review.meaning), explain: `${review.phrase} は「${review.meaning}」です。`, topicId: review.topicId, reviewItemId: review.id };
  }
  if (mode === 1) {
    const words = review.phrase.match(/[A-Za-z]+(?:'[A-Za-z]+)?[.?!]?/g) || review.phrase.split(' ');
    return { type: 'order', prompt: '前の冒険の言葉を、正しい順番にしよう。', words: shuffle(words), target: review.phrase, explain: `正しい文は ${review.phrase}`, topicId: review.topicId, reviewItemId: review.id };
  }
  if (mode === 2) {
    return { type: 'voice', prompt: '前の冒険の言葉を、声で届けよう。', target: review.phrase, explain: `ゆっくり区切って言えば大丈夫。`, topicId: review.topicId, reviewItemId: review.id };
  }
  const answers = shuffle([review.transferPhrase, review.phrase, 'This are my key.', 'I key have.']);
  return { type: 'choice', prompt: `別の場面でも使える文はどれ？「${review.transferMeaning}」`, answers, correct: answers.indexOf(review.transferPhrase), explain: `${review.transferPhrase} と言えます。`, topicId: review.topicId, reviewItemId: review.id, reviewTransfer: true };
}
function v7MarkReviewAnswer(question, correct) {
  if (!question?.reviewItemId) return;
  const review = state.v7.reviewQueue.find((entry) => entry.id === question.reviewItemId);
  if (!review) return;
  review.strength = clamp((review.strength || 0) + (correct ? 12 : -4), 0, 100);
  v7UpdateSkill(review.topicId, correct ? (question.reviewTransfer ? 'transfer' : 'retention') : v7SkillForQuestion(question), correct, 1.25);
}

/* ---------- opening and title ---------- */
function v7PrologueModal({ onComplete = null, autoplay = true } = {}) {
  showModal(`<section class="modal v7-prologue-modal" role="dialog" aria-modal="true" aria-labelledby="v7-prologue-title">
    <div class="v7-prologue-video-wrap"><video id="v7-prologue-video" src="assets/story/prologue-10s.mp4" ${autoplay ? 'autoplay' : ''} playsinline controls preload="metadata"></video></div>
    <div class="v7-prologue-copy"><div class="eyebrow">PROLOGUE</div><h2 id="v7-prologue-title">言葉が消えた夜</h2><p>世界から言葉と名前が消え始めた。最後の光を聞けるのは、君だけ。</p><div class="modal-actions"><button id="v7-prologue-close" class="btn btn-ghost">閉じる</button>${onComplete ? `<button id="v7-prologue-next" class="btn btn-gold">物語へ ${icon('arrow')}</button>` : ''}</div></div>
  </section>`);
  const video = $('#v7-prologue-video');
  const complete = () => { closeModal(); onComplete?.(); };
  $('#v7-prologue-close')?.addEventListener('click', () => { closeModal(); });
  $('#v7-prologue-next')?.addEventListener('click', complete);
  if (onComplete) video?.addEventListener('ended', () => {
    const next = $('#v7-prologue-next');
    if (next) next.classList.add('pulse-ready');
  }, { once: true });
  video?.play?.().catch(() => {});
}
const V7_OPENING_SCENES = [
  { kicker: '言葉が消えた夜', title: '名前を呼べない世界', body: '本から文字が消え、道しるべが白くなり、人々は大切な人の名前まで思い出せなくなった。', art: 'assets/maps/guild-hall.webp', speaker: '女王', quote: 'あなたの名前は……。', tone: 'blue', action: '異変を見る' },
  { kicker: '最後に残った光', title: '逃げるミント', body: '小さな生き物が、消えずに残った一つの言葉を抱えて森へ逃げていく。闇の影が、その後を追っていた。', art: 'assets/hero/v52/mint-card.webp', speaker: 'ミント', quote: 'この言葉だけは、消させない！', tone: 'mint', action: '助けに行く' },
  { kicker: '君だけに聞こえる', title: 'ことばを力へ', body: '主人公が声を出すと、失われた文字が光へ変わった。剣も、魔法も、世界の記憶も、その声を待っている。', art: 'assets/hero/v52/party-title.webp', speaker: state.profile?.name || '主人公', quote: 'This is my sword.', tone: 'gold', action: '最初の冒険へ' }
];
function v7StartOpening() {
  v7EnsureState();
  const beginScenes = () => playSoulSequence(V7_OPENING_SCENES, () => {
    state.v7.openingSeen = true;
    state.storyFlags.chapter1Intro = true;
    state.bond.mint = Math.max(1, state.bond.mint || 0);
    saveState();
    renderHome();
  });
  v7PrologueModal({ onComplete: beginScenes, autoplay: true });
}
function v7EnterGame() {
  audio.unlock();
  audio.sfx('open');
  v7EnsureState();
  if (state.pendingReward && !state.pendingReward.claimed) { renderReward(); return; }
  if (!state.profileComplete) { openOnboarding(); return; }
  if (!state.v7.openingSeen) { v7StartOpening(); return; }
  v7MaybeShowLoginReview(renderHome);
}

renderTitle = function renderTitleV7() {
  v7EnsureState();
  currentScreen = 'title';
  state.lastScreen = 'title';
  saveState();
  const hasAdventure = state.profileComplete && (state.unlockedQuest > 1 || completedCount() > 0 || Object.keys(state.inventory).length > 3);
  const dueCount = v7DueReviews({ force: new URLSearchParams(location.search).has('review') }).length;
  $('#app').innerHTML = `<main class="screen title-screen v7-title-screen cinematic-vignette" aria-label="タイトル画面">
    <div class="title-art"></div><div class="grain"></div>${particlesHTML(30)}
    <div class="title-content">
      <div class="eyebrow">言葉を取り戻すファンタジーRPG</div>
      <h1 class="title-logo">ENGLISH <span>LEGENDS</span></h1>
      <p class="title-tagline">世界から言葉と名前が消えた。<br>君の声で、もう一度呼び戻せ。</p>
      ${dueCount ? `<div class="v7-returning-badge">${icon('chest')} 昨日の言葉が ${dueCount}個 待っている</div>` : ''}
      <div class="title-actions">
        <button id="title-start" class="btn btn-gold btn-big">${icon('sword')}<span>${hasAdventure ? '冒険を続ける' : '新しい冒険を始める'}</span></button>
        <button id="title-prologue" class="btn btn-ghost">${icon('spark')}<span>10秒の物語を見る</span></button>
        ${hasAdventure ? `<button id="title-new" class="btn btn-ghost">最初から遊ぶ</button>` : ''}
        <button id="title-settings" class="btn btn-ghost">${icon('gear')}<span>音・遊び方の設定</span></button>
      </div>
    </div>
    <small class="title-credit">オリジナルRPG · 学習データはこの端末に保存</small>
    <small class="title-version">VER. ${V7_VERSION}</small>
  </main>`;
  audio.startMusic('title');
  $('#title-start')?.addEventListener('click', v7EnterGame);
  $('#title-prologue')?.addEventListener('click', () => { audio.unlock(); v7PrologueModal({ autoplay: true }); });
  $('#title-new')?.addEventListener('click', confirmReset);
  $('#title-settings')?.addEventListener('click', () => { audio.unlock(); if (!state.profileComplete) openQuickSettings(); else renderSettings(); });
};

const v7BaseOnboarding = openOnboarding;
openOnboarding = function openOnboardingV7() {
  v7BaseOnboarding();
  const original = $('#onboarding-confirm');
  if (!original) return;
  const replacement = original.cloneNode(true);
  original.replaceWith(replacement);
  replacement.addEventListener('click', () => {
    const selected = $('[data-avatar][aria-checked="true"]') || $('[data-avatar].selected');
    const avatar = selected?.dataset.avatar || state.profile.avatar || 'hero';
    const hero = CHARACTERS[selectedCharacterId(avatar)];
    const value = $('#adventurer-name')?.value.trim().slice(0, 16);
    state.profile.name = value || hero.name;
    state.profile.avatar = avatar;
    state.profileComplete = true;
    state.lastScreen = 'home';
    v7EnsureState();
    saveState();
    audio.sfx('level');
    v7StartOpening();
  });
};

/* ---------- login review / voice chest ---------- */
let v7LoginRun = null;
function v7MaybeShowLoginReview(onComplete = renderHome) {
  v7EnsureState();
  const force = new URLSearchParams(location.search).has('review');
  const review = v7DueReviews({ force })[0];
  if (!review) { onComplete(); return; }
  v7ShowLoginReview(review, onComplete);
}
function v7ShowLoginReview(review, onComplete = renderHome) {
  v7LoginRun = { review, onComplete, stage: 'intro', listeningCorrect: false, voiceSuccess: false, fallbackCorrect: false, attempts: 0, bestSimilarity: 0, hintUsed: false };
  showModal(`<section class="modal v7-memory-modal" role="dialog" aria-modal="true" aria-labelledby="v7-memory-title">
    <div class="v7-memory-hero"><img src="assets/effects/voice-chest.webp" alt="声の宝箱"><span class="v7-memory-glow"></span></div>
    <div class="v7-memory-copy"><div class="eyebrow">WELCOME BACK</div><h2 id="v7-memory-title">おかえり！ 声の宝箱</h2><p>前の冒険で見つけた言葉を、音と声で思い出そう。挑戦すれば、必ず基本の宝箱を受け取れます。</p>
    <div class="v7-memory-promise"><span>${icon('volume')}</span><strong>聞く</strong><i></i><span>${icon('mic')}</span><strong>話す</strong><i></i><span>${icon('chest')}</span><strong>宝箱</strong></div>
    <div class="modal-actions"><button id="v7-memory-later" class="btn btn-ghost">あとで挑戦</button><button id="v7-memory-start" class="btn btn-gold btn-big">音を聞く ${icon('arrow')}</button></div></div>
  </section>`);
  $('#v7-memory-later')?.addEventListener('click', () => {
    review.snoozedDate = todayKey();
    state.v7.lastLoginChallengeDate = todayKey();
    saveState(); closeModal(); onComplete();
  });
  $('#v7-memory-start')?.addEventListener('click', () => { audio.unlock(); v7RenderListeningStep(); });
}
function v7RenderListeningStep() {
  const run = v7LoginRun;
  if (!run) return;
  run.stage = 'listening';
  const review = run.review;
  const options = shuffle([review.meaning, ...(review.distractors || []).slice(0, 3)]);
  showModal(`<section class="modal v7-memory-modal v7-listen-step" role="dialog" aria-modal="true" aria-labelledby="v7-listen-title">
    <div class="eyebrow">STEP 1 · LISTEN</div><h2 id="v7-listen-title">何と言ったかな？</h2><p>文字を見ずに、英語の音を聞いて意味を選ぼう。</p>
    <button id="v7-play-voice" class="v7-sound-orb" aria-label="英語をもう一度聞く">${icon('volume')}<span>タップして聞く</span></button>
    <div class="v7-listen-options">${options.map((option, index) => `<button class="v7-answer" data-listen-answer="${escapeHTML(option)}"><b>${String.fromCharCode(65 + index)}</b><span>${escapeHTML(option)}</span></button>`).join('')}</div>
    <div id="v7-listen-feedback" class="v7-mini-feedback" aria-live="polite"></div>
  </section>`);
  const play = () => speak(review.phrase, .82);
  $('#v7-play-voice')?.addEventListener('click', play);
  setTimeout(play, 180);
  $$('[data-listen-answer]').forEach((button) => button.addEventListener('click', () => {
    if (run.listeningAnswered) return;
    run.listeningAnswered = true;
    const correct = button.dataset.listenAnswer === review.meaning;
    run.listeningCorrect = correct;
    button.classList.add(correct ? 'correct' : 'wrong');
    if (!correct) $$('[data-listen-answer]').find((entry) => entry.dataset.listenAnswer === review.meaning)?.classList.add('correct');
    v7UpdateSkill(review.topicId, 'listening', correct, 1.4);
    $('#v7-listen-feedback').innerHTML = `<strong>${correct ? '聞き取れた！' : '音と意味をつなげよう'}</strong><span>${escapeHTML(review.phrase)}<br>${escapeHTML(review.meaning)}</span><button id="v7-to-voice" class="btn btn-gold">次は声で届ける ${icon('arrow')}</button>`;
    audio.sfx(correct ? 'correct' : 'tap');
    $('#v7-to-voice')?.addEventListener('click', v7RenderVoiceStep);
  }));
}
function v7SpeechSupport() {
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}
function v7VoiceMessage(similarity) {
  if (similarity >= .82) return ['声がしっかり届いた！', '言葉の光が強く輝いた。'];
  if (similarity >= .62) return ['だいたい伝わった！', 'もう一度ゆっくり言うと、さらに届きそう。'];
  return ['もう一度言ってみよう', 'お手本を聞き、短く区切ると伝わりやすいよ。'];
}
function v7RenderVoiceStep() {
  const run = v7LoginRun;
  if (!run) return;
  run.stage = 'voice';
  const review = run.review;
  const supported = Boolean(v7SpeechSupport());
  showModal(`<section class="modal v7-memory-modal v7-voice-step" role="dialog" aria-modal="true" aria-labelledby="v7-voice-title">
    <div class="eyebrow">STEP 2 · SPEAK</div><h2 id="v7-voice-title">言葉を声で届けよう</h2><p class="v7-target-phrase">${escapeHTML(review.phrase)}</p><p class="subtle">最大3回。いちばん伝わった結果を使います。</p>
    <div class="v7-voice-tools"><button id="v7-model-voice" class="btn btn-ghost">${icon('volume')} お手本を聞く</button><button id="v7-start-mic" class="v7-mic-button" ${supported ? '' : 'disabled'}>${icon('mic')}<span>${supported ? '押して話す' : 'この端末では使えません'}</span></button></div>
    <div id="v7-voice-status" class="v7-voice-status"><strong>まだ話していません</strong><span>静かな場所で、ゆっくり話してみよう。</span></div>
    <div class="v7-attempt-dots">${[1,2,3].map((value) => `<i data-attempt-dot="${value}"></i>`).join('')}</div>
    <div class="modal-actions"><button id="v7-voice-fallback" class="btn btn-ghost">声を使わずに挑戦</button><button id="v7-voice-finish" class="btn btn-gold" disabled>宝箱を見る ${icon('arrow')}</button></div>
  </section>`);
  $('#v7-model-voice')?.addEventListener('click', () => { run.hintUsed = true; speak(review.phrase, .78); });
  $('#v7-start-mic')?.addEventListener('click', v7StartLoginSpeech);
  $('#v7-voice-fallback')?.addEventListener('click', v7RenderVoiceFallback);
  $('#v7-voice-finish')?.addEventListener('click', v7RenderLoginReward);
}
function v7StartLoginSpeech() {
  const run = v7LoginRun;
  const Recognition = v7SpeechSupport();
  if (!run || !Recognition || run.attempts >= 3) return;
  run.attempts += 1;
  const dot = $(`[data-attempt-dot="${run.attempts}"]`); dot?.classList.add('active');
  const status = $('#v7-voice-status');
  if (status) status.innerHTML = '<strong>聞いています…</strong><span>英語を話してください。</span>';
  const recognition = new Recognition();
  activeRecognition = recognition;
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 3;
  recognition.onresult = (event) => {
    const transcripts = Array.from(event.results?.[0] || []).map((result) => result.transcript || '');
    const similarity = Math.max(0, ...transcripts.map((text) => speechSimilarity(text, run.review.phrase)));
    run.bestSimilarity = Math.max(run.bestSimilarity, similarity);
    run.voiceSuccess = run.voiceSuccess || similarity >= .62;
    const [heading, detail] = v7VoiceMessage(similarity);
    if (status) status.innerHTML = `<strong>${heading}</strong><span>${escapeHTML(detail)}${transcripts[0] ? `<br>聞こえた言葉：${escapeHTML(transcripts[0])}` : ''}</span>`;
    v7UpdateSkill(run.review.topicId, 'speaking', similarity >= .62, 1.5);
    audio.sfx(similarity >= .62 ? 'correct' : 'tap');
    v7RefreshVoiceButtons();
  };
  recognition.onerror = () => {
    if (status) status.innerHTML = '<strong>うまく聞き取れませんでした</strong><span>もう一度、または声を使わない方法で挑戦できます。</span>';
    v7RefreshVoiceButtons();
  };
  recognition.onend = () => { activeRecognition = null; v7RefreshVoiceButtons(); };
  try { recognition.start(); } catch (_) { v7RefreshVoiceButtons(); }
}
function v7RefreshVoiceButtons() {
  const run = v7LoginRun;
  if (!run) return;
  const finish = $('#v7-voice-finish');
  if (finish) finish.disabled = !(run.voiceSuccess || run.attempts >= 1);
  const mic = $('#v7-start-mic');
  if (mic) {
    mic.disabled = run.attempts >= 3;
    const label = mic.querySelector('span');
    if (label) label.textContent = run.attempts >= 3 ? '3回挑戦しました' : run.voiceSuccess ? 'もう一度よくする' : 'もう一度話す';
  }
}
function v7RenderVoiceFallback() {
  const run = v7LoginRun;
  if (!run) return;
  const words = shuffle((run.review.phrase.match(/[A-Za-z]+(?:'[A-Za-z]+)?[.?!]?/g) || run.review.phrase.split(' ')));
  run.fallbackSelection = [];
  showModal(`<section class="modal v7-memory-modal v7-order-fallback" role="dialog" aria-modal="true" aria-labelledby="v7-order-title">
    <div class="eyebrow">QUIET MODE</div><h2 id="v7-order-title">声を使わず、文を作ろう</h2><p>単語を正しい順番に並べれば、同じ宝箱に挑戦できます。</p>
    <div id="v7-order-built" class="v7-order-built"><span>ここに文を作る</span></div>
    <div class="v7-order-bank">${words.map((word, index) => `<button data-v7-word="${index}" data-word="${escapeHTML(word)}">${escapeHTML(word)}</button>`).join('')}</div>
    <div id="v7-order-feedback" class="v7-mini-feedback"></div>
    <div class="modal-actions"><button id="v7-order-reset" class="btn btn-ghost">やり直す</button><button id="v7-order-check" class="btn btn-gold">答えを確認</button></div>
  </section>`);
  const refresh = () => {
    const built = $('#v7-order-built');
    if (built) built.innerHTML = run.fallbackSelection.length ? run.fallbackSelection.map((word) => `<b>${escapeHTML(word)}</b>`).join(' ') : '<span>ここに文を作る</span>';
  };
  $$('[data-v7-word]').forEach((button) => button.addEventListener('click', () => {
    if (button.disabled) return;
    run.fallbackSelection.push(button.dataset.word); button.disabled = true; refresh();
  }));
  $('#v7-order-reset')?.addEventListener('click', v7RenderVoiceFallback);
  $('#v7-order-check')?.addEventListener('click', () => {
    const built = normalizeSpeech(run.fallbackSelection.join(' '));
    const target = normalizeSpeech(run.review.phrase);
    const correct = built === target;
    run.fallbackCorrect = correct;
    v7UpdateSkill(run.review.topicId, 'building', correct, 1.4);
    $('#v7-order-feedback').innerHTML = `<strong>${correct ? '正しい文ができた！' : '惜しい！ 正しい順番を確認しよう'}</strong><span>${escapeHTML(run.review.phrase)}</span><button id="v7-order-next" class="btn btn-gold">宝箱を見る ${icon('arrow')}</button>`;
    audio.sfx(correct ? 'correct' : 'tap');
    $('#v7-order-next')?.addEventListener('click', v7RenderLoginReward);
  });
}
function v7RewardTier(run) {
  let score = 0;
  if (run.listeningCorrect) score += 2;
  if (run.voiceSuccess || run.fallbackCorrect) score += 2;
  if (run.bestSimilarity >= .82) score += 1;
  if (run.attempts <= 1 && run.voiceSuccess) score += 1;
  const previousBest = Number(run.review.bestVoice) || 0;
  const improved = run.bestSimilarity > previousBest + .08;
  if (improved) score += 1;
  if (score >= 6) return { id: 'star', name: '星の宝箱', gold: 90, item: 'forestKey', copy: '音も声も一度で届いた！' };
  if (score >= 4) return { id: 'gold', name: '金の宝箱', gold: 65, item: 'lumenCrystal', copy: '前の言葉をしっかり思い出した！' };
  if (score >= 2) return { id: 'blue', name: '青の宝箱', gold: 45, item: 'crimsonPotion', copy: '挑戦して言葉の光を戻した！' };
  return { id: 'wood', name: '挑戦の宝箱', gold: 25, item: null, copy: '挑戦した勇気が宝箱を開いた！' };
}
function v7RenderLoginReward() {
  const run = v7LoginRun;
  if (!run) return;
  const tier = v7RewardTier(run);
  run.tier = tier;
  showModal(`<section class="modal v7-memory-modal v7-memory-reward tier-${tier.id}" role="dialog" aria-modal="true" aria-labelledby="v7-reward-title">
    <div class="v7-reward-burst"></div><div class="v7-memory-hero"><img src="assets/effects/voice-chest.webp" alt="${escapeHTML(tier.name)}"><span class="v7-memory-glow"></span></div>
    <div class="eyebrow">MEMORY REWARD</div><h2 id="v7-reward-title">${escapeHTML(tier.name)}</h2><p>${escapeHTML(tier.copy)}</p>
    <div class="v7-result-pills"><span class="${run.listeningCorrect ? 'good' : ''}">聞き取り ${run.listeningCorrect ? '成功' : '確認'}</span><span class="${run.voiceSuccess || run.fallbackCorrect ? 'good' : ''}">${run.fallbackCorrect ? '文作り' : '声'} ${run.voiceSuccess || run.fallbackCorrect ? '成功' : '挑戦'}</span>${run.bestSimilarity > (Number(run.review.bestVoice) || 0) + .08 ? '<span class="good">自己ベスト</span>' : ''}</div>
    <div class="v7-login-loot"><div>${icon('spark')}<strong>${tier.gold}</strong><small>ゴールド</small></div>${tier.item ? `<div><img src="${ITEMS[tier.item].image}" alt=""><strong>1</strong><small>${escapeHTML(ITEMS[tier.item].name)}</small></div>` : ''}</div>
    <p class="v7-reward-note">発音の上手・下手ではなく、言葉が伝わったかと前回からの成長で宝箱が変わります。</p>
    <button id="v7-claim-login" class="btn btn-gold btn-big">受け取って冒険へ ${icon('arrow')}</button>
  </section>`);
  audio.sfx('chest'); confetti(45); vibrate([30,30,70]);
  $('#v7-claim-login')?.addEventListener('click', v7ClaimLoginReward);
}
function v7ClaimLoginReward() {
  const run = v7LoginRun;
  if (!run) return;
  const tier = run.tier || v7RewardTier(run);
  const receipt = `v7-login-${run.review.id}-${todayKey()}`;
  if (!state.receipts.includes(receipt)) {
    state.gold += tier.gold;
    if (tier.item) addItem(tier.item, 1, true);
    state.receipts.push(receipt);
  }
  run.review.bestVoice = Math.max(Number(run.review.bestVoice) || 0, run.bestSimilarity || 0);
  run.review.repetitions = (run.review.repetitions || 0) + 1;
  run.review.strength = clamp((run.review.strength || 0) + (run.listeningCorrect ? 10 : 4) + (run.voiceSuccess || run.fallbackCorrect ? 12 : 4), 0, 100);
  run.review.lastCompletedDate = todayKey();
  run.review.snoozedDate = null;
  const intervals = [1, 3, 7, 14, 30];
  run.review.dueDate = v7DateAfter(intervals[Math.min(run.review.repetitions, intervals.length - 1)]);
  state.v7.lastLoginChallengeDate = todayKey();
  state.v7.reviewHistory.push({ reviewId: run.review.id, date: todayKey(), tier: tier.id, listening: run.listeningCorrect, speaking: run.voiceSuccess, fallback: run.fallbackCorrect, bestSimilarity: run.bestSimilarity });
  state.v7.reviewHistory = state.v7.reviewHistory.slice(-120);
  v7UpdateSkill(run.review.topicId, 'retention', true, 1.8);
  saveState();
  const complete = run.onComplete || renderHome;
  v7LoginRun = null;
  closeModal();
  toast(`${tier.name}を受け取った！`, 'success');
  complete();
}

/* ---------- session ending ritual ---------- */
function v7ChooseExitAnchor() {
  v7EnsureState();
  const latestCompleted = Object.entries(state.completedQuests)
    .filter(([, data]) => data?.lastClear)
    .sort((a, b) => (b[1].lastClear || 0) - (a[1].lastClear || 0))[0];
  const quest = latestCompleted ? QUESTS.find((entry) => entry.id === Number(latestCompleted[0])) : nextQuest();
  return v7AnchorForTopic(quest?.topicId || 'thisThat');
}
function v7ShowExitRitual() {
  const anchor = v7ChooseExitAnchor();
  showModal(`<section class="modal v7-exit-modal" role="dialog" aria-modal="true" aria-labelledby="v7-exit-title">
    <div class="v7-exit-art"><img src="assets/hero/v52/mint-card.webp" alt="ミント"><span></span></div>
    <div class="eyebrow">SAVE THE WORD</div><h2 id="v7-exit-title">今日の言葉を、明日へ</h2><p>ミントが、今日の大切な言葉を光の結晶に残します。次に戻ったとき、声の宝箱に変わります。</p>
    <div class="v7-exit-phrase"><strong>${escapeHTML(anchor.phrase)}</strong><span>${escapeHTML(anchor.meaning)}</span><button id="v7-exit-listen" class="btn btn-ghost">${icon('volume')} 音を聞く</button></div>
    <div class="modal-actions"><button id="v7-exit-cancel" class="btn btn-ghost">まだ遊ぶ</button><button id="v7-exit-save" class="btn btn-gold btn-big">明日にのこす ${icon('spark')}</button></div>
  </section>`);
  $('#v7-exit-listen')?.addEventListener('click', () => speak(anchor.phrase, .8));
  $('#v7-exit-cancel')?.addEventListener('click', closeModal);
  $('#v7-exit-save')?.addEventListener('click', () => {
    const review = v7ScheduleReview(anchor.topicId, null, v7TomorrowKey());
    state.v7.lastExitPhrase = { reviewId: review.id, date: todayKey(), phrase: review.phrase };
    state.v7.lastSessionDate = todayKey();
    saveState();
    audio.sfx('reward');
    playSoulSequence([{ kicker: 'また明日', title: '言葉の光は消えない', body: 'ミントが言葉を光の結晶へ封じた。次の冒険で思い出せば、宝箱が目を覚ます。', art: 'assets/hero/v52/mint-card.webp', speaker: 'ミント', quote: `${review.phrase} また明日、いっしょに言おう！`, tone: 'mint', action: '冒険を終える' }], () => renderTitle());
  });
}

/* ---------- battle layout correction ---------- */
const v7BaseRenderBattleShell = renderBattleShell;
renderBattleShell = function renderBattleShellV7() {
  v7BaseRenderBattleShell();
  const scene = document.querySelector('#battle-scene');
  const line = document.querySelector('.soul-battle-line');
  if (scene && line && line.parentNode !== scene) scene.appendChild(line);
  if (line) setTimeout(() => line.classList.add('v7-soft-hide'), state.settings.reducedMotion ? 800 : 4200);
};

/* ---------- question repetition and learning records ---------- */
const v7BaseBuildQuestionQueue = buildQuestionQueue;
buildQuestionQueue = function buildQuestionQueueV7(quest) {
  const queue = v7BaseBuildQuestionQueue(quest);
  const due = v7DueReviews().find((review) => review.topicId !== quest.topicId) || v7DueReviews()[0];
  if (due) {
    const reviewQuestion = v7ReviewQuestion(due);
    const position = Math.min(queue.length - 1, quest.isBoss ? 3 : 2);
    queue.splice(position, 0, reviewQuestion);
  }
  return queue.slice(0, quest.isBoss ? 8 : 6);
};
const v7BaseResolveBattleAnswer = resolveBattleAnswer;
resolveBattleAnswer = function resolveBattleAnswerV7(correct, meta = {}) {
  const question = battle?.currentQuestion ? { ...battle.currentQuestion } : null;
  v7BaseResolveBattleAnswer(correct, meta);
  if (!question) return;
  const topicId = question.topicId || battle?.quest?.topicId;
  v7UpdateSkill(topicId, v7SkillForQuestion(question), correct, question.review ? 1.2 : 1);
  v7MarkReviewAnswer(question, correct);
  saveState();
};
const v7BaseApplyQuestCompletion = applyQuestCompletion;
applyQuestCompletion = function applyQuestCompletionV7(reward) {
  v7BaseApplyQuestCompletion(reward);
  const quest = QUESTS.find((entry) => entry.id === reward.questId);
  if (quest) v7ScheduleReview(quest.topicId, quest.id, v7TomorrowKey());
};

/* ---------- story flow ---------- */
const v7BaseStartQuestFlow = startQuestFlow;
startQuestFlow = function startQuestFlowV7(questId) {
  v7EnsureState();
  if ((state.play?.seconds || 0) >= MAX_DAILY_SECONDS) {
    renderTimeLimit();
    return;
  }
  const id = Number(questId);
  const scenes = V7_QUEST_STORIES[id];
  const flag = `quest-pre-${id}`;
  if (scenes && !state.v7.storySeen[flag]) {
    state.v7.storySeen[flag] = true;
    if (id === 1) state.storyFlags.chapter1Intro = true;
    if (id === 4) state.storyFlags.frostBossIntro = true;
    saveState();
    playSoulSequence(scenes, () => v7BaseStartQuestFlow(id));
    return;
  }
  v7BaseStartQuestFlow(id);
};
const v7BaseRenderVictory = renderVictory;
renderVictory = function renderVictoryV7() {
  v7EnsureState();
  const reward = state.pendingReward;
  const questId = reward?.questId;
  const flag = `quest-post-${questId}`;
  if (reward?.claimed && V7_POST_QUEST_STORIES[questId] && !state.v7.storySeen[flag]) {
    state.v7.storySeen[flag] = true;
    state.bond.mint = Math.max(1, (state.bond.mint || 0) + 1);
    saveState();
    playSoulSequence(V7_POST_QUEST_STORIES[questId], () => { v7BaseRenderVictory(); setTimeout(v7DecorateVictory, 0); });
    return;
  }
  v7BaseRenderVictory();
  setTimeout(v7DecorateVictory, 0);
};
function v7DecorateVictory() {
  const reward = state.pendingReward;
  if (!reward || !reward.claimed || !document.querySelector('.victory-screen') || document.querySelector('.v7-tomorrow-preview')) return;
  const quest = QUESTS.find((entry) => entry.id === reward.questId);
  const anchor = v7AnchorForTopic(quest?.topicId || 'thisThat');
  const actions = document.querySelector('.v61-victory-actions, .v52-victory-actions');
  if (!actions?.parentNode) return;
  const card = document.createElement('section');
  card.className = 'v7-tomorrow-preview';
  card.innerHTML = `<div><small>明日の声の宝箱</small><strong>${escapeHTML(anchor.phrase)}</strong><span>${escapeHTML(anchor.meaning)}</span></div><button id="v7-victory-listen" class="btn btn-ghost">${icon('volume')} 聞く</button>`;
  actions.parentNode.insertBefore(card, actions);
  $('#v7-victory-listen')?.addEventListener('click', () => speak(anchor.phrase, .8));
}

/* ---------- home and skills ---------- */
const v7BaseRenderHome = renderHome;
renderHome = function renderHomeV7() {
  v7EnsureState();
  v7BaseRenderHome();
  if (!document.querySelector('.home-screen') || document.querySelector('.v7-memory-dashboard')) return;
  const next = nextQuest();
  const oldContinue = $('#continue-quest');
  if (oldContinue) {
    const freshContinue = oldContinue.cloneNode(true);
    oldContinue.replaceWith(freshContinue);
    freshContinue.addEventListener('click', () => startQuestFlow(next.id));
  }
  $$('[data-road-quest]').forEach((oldButton) => {
    const freshButton = oldButton.cloneNode(true);
    oldButton.replaceWith(freshButton);
    freshButton.addEventListener('click', () => startQuestFlow(Number(freshButton.dataset.roadQuest)));
  });
  const body = document.querySelector('.home-content, .v61-home-content, .home-body');
  if (!body) return;
  const quickActions = body.querySelector('.v61-quick-actions') || body.querySelector('.v5-home-grid');
  const bondCard = body.querySelector('.soul-bond-card');
  if (quickActions && bondCard) quickActions.insertAdjacentElement('afterend', bondCard);
  const due = v7DueReviews()[0];
  const current = v7CurrentAnchor();
  const review = due || current;
  const card = document.createElement('section');
  card.className = 'panel v7-memory-dashboard';
  card.innerHTML = `<div class="v7-memory-dashboard-icon">${icon(due ? 'chest' : 'spark')}</div><div><div class="eyebrow">${due ? 'MEMORY QUEST' : 'TODAY’S WORD'}</div><h3>${due ? '昨日の言葉が待っている' : '今日の言葉を明日へつなぐ'}</h3><p>${review ? `<strong>${escapeHTML(review.phrase)}</strong><br>${escapeHTML(review.meaning || '')}` : '冒険を進めると、大切な言葉がここに残ります。'}</p></div><div class="v7-memory-dashboard-actions">${due ? '<button id="v7-open-memory" class="btn btn-gold">声の宝箱</button>' : review ? '<button id="v7-hear-anchor" class="btn btn-ghost">音を聞く</button>' : ''}<button id="v7-end-session" class="btn btn-ghost">今日はここまで</button></div>`;
  const insertionPoint = bondCard || quickActions;
  if (insertionPoint?.parentNode) insertionPoint.parentNode.insertBefore(card, insertionPoint.nextSibling); else body.appendChild(card);
  $('#v7-open-memory')?.addEventListener('click', () => v7ShowLoginReview(due, renderHome));
  $('#v7-hear-anchor')?.addEventListener('click', () => speak(review.phrase, .8));
  $('#v7-end-session')?.addEventListener('click', v7ShowExitRitual);
};

renderSkills = function renderSkillsV7() {
  v7EnsureState();
  const average = Math.round(Object.keys(TOPICS).reduce((sum, id) => sum + v7TopicAverage(id), 0) / Object.keys(TOPICS).length);
  const focusTopics = TOPIC_SEQUENCE.slice(0, Math.max(4, Math.min(8, state.unlockedQuest + 1)));
  setScreen('skills', () => `<main class="screen content-screen v7-skills-screen">${hudHTML()}<div class="content-body"><div class="content-wrap"><header class="content-head"><div><div class="eyebrow">英語の成長</div><h1 class="section-title">7つの英語の力</h1><p>「見れば分かる」だけでなく、聞く・話す・時間がたっても覚えている力を別々に育てます。</p></div><span class="badge">総合 ${average}%</span></header>
    <section class="panel v7-skill-legend">${V7_SKILL_DIMENSIONS.map(([id, label]) => `<span data-dimension="${id}">${escapeHTML(label)}</span>`).join('')}</section>
    <div class="v7-skill-topic-list">${focusTopics.map((topicId) => { const topicData = TOPICS[topicId]; const skills = state.v7.skills[topicId]; return `<article class="panel v7-skill-topic"><header><div><small>${escapeHTML(topicData.grade)}</small><h2>${escapeHTML(topicData.name)}</h2></div><strong>${v7TopicAverage(topicId)}%</strong></header><div class="v7-skill-bars">${V7_SKILL_DIMENSIONS.map(([id, label]) => `<div><span>${escapeHTML(label)}</span><i><b style="width:${clamp(Number(skills[id]) || 0, 0, 100)}%"></b></i><em>${Math.round(Number(skills[id]) || 0)}</em></div>`).join('')}</div></article>`; }).join('')}</div>
    <section class="panel v7-learning-note"><img src="assets/hero/v52/mint-card.webp" alt="ミント"><div><div class="eyebrow">LEARNING ENGINE</div><h2>同じ問題を繰り返さない</h2><p>意味を選ぶ、音を聞く、文を作る、声で言う、別の場面で使う。角度を変えながら同じ英語を思い出します。</p></div></section>
  </div></div>${navHTML('party')}</main>`, 'home');
};

/* ---------- settings preview for QA and family testing ---------- */
const v7BaseRenderSettings = renderSettings;
renderSettings = function renderSettingsV7() {
  v7BaseRenderSettings();
  const wrap = document.querySelector('.content-wrap');
  if (!wrap || document.querySelector('.v7-test-tools')) return;
  const section = document.createElement('section');
  section.className = 'panel v7-test-tools';
  section.innerHTML = `<div><div class="eyebrow">FAMILY TEST</div><h2>声の宝箱を体験</h2><p>本来は翌日に出ます。家族テストでは今すぐ確認できます。</p></div><button id="v7-test-review" class="btn btn-gold">体験する</button>`;
  wrap.appendChild(section);
  $('#v7-test-review')?.addEventListener('click', () => {
    const review = v7CurrentAnchor() || v7ScheduleReview(nextQuest().topicId, nextQuest().id, todayKey());
    review.dueDate = todayKey(); review.snoozedDate = null; saveState();
    v7ShowLoginReview(review, renderSettings);
  });
};

/* ---------- debug and boot ---------- */
function v7ExtendDebugApi() {
  if (!window.__EL_DEBUG__) return;
  window.__EL_DEBUG__.forceReview = (topicId = 'thisThat') => {
    v7EnsureState();
    const review = v7ScheduleReview(topicId, 1, todayKey());
    review.dueDate = todayKey(); review.snoozedDate = null; review.lastCompletedDate = null;
    saveState();
    return review.id;
  };
  window.__EL_DEBUG__.showReview = () => {
    const review = v7DueReviews({ force: true })[0] || v7ScheduleReview('thisThat', 1, todayKey());
    v7ShowLoginReview(review, renderHome); return true;
  };
  window.__EL_DEBUG__.endSession = () => { v7ShowExitRitual(); return true; };
  window.__EL_DEBUG__.v7State = () => JSON.parse(JSON.stringify(state.v7));
}

window.addEventListener('DOMContentLoaded', () => {
  v7EnsureState();
  state.v7.loginCount += 1;
  saveState();
  const appRoot = $('#app');
  if (appRoot && 'MutationObserver' in window) {
    const observer = new MutationObserver(() => {
      if (document.querySelector('.victory-screen')) setTimeout(v7DecorateVictory, 0);
    });
    observer.observe(appRoot, { childList: true, subtree: true });
  }
  setTimeout(v7ExtendDebugApi, 0);
});

window.EL_V7 = {
  version: V7_VERSION,
  ensureState: v7EnsureState,
  forceReview(topicId = 'thisThat') { const review = v7ScheduleReview(topicId, 1, todayKey()); review.dueDate = todayKey(); review.snoozedDate = null; review.lastCompletedDate = null; saveState(); return review; },
  showReview() { const review = v7DueReviews({ force: true })[0] || this.forceReview(); v7ShowLoginReview(review, renderHome); },
  showExit: v7ShowExitRitual,
  showPrologue: () => v7PrologueModal({ autoplay: true })
};
