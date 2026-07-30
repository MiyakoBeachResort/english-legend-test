'use strict';

/* =========================================================
   English Legends 8.5 — Immersion & Learning Intelligence
   - 約90秒のインタラクティブ・モーションコミック
   - ローカル完結の学習・行動ログ
   - 問題の重複を避ける多角度出題
   - 保護者向け学習レポート
   - 第1章の次回動機とユーザーテスト導線
   ========================================================= */

const V85_VERSION = '8.5.0';
const V85_MAX_EVENTS = 900;
const V85_RECENT_QUESTIONS = 18;
const V85_DAY_MS = 24 * 60 * 60 * 1000;

function v85EnsureState() {
  state.v85 ||= {};
  state.v85.openingSeen = Boolean(state.v85.openingSeen);
  state.v85.openingCompletedAt ||= null;
  state.v85.events = Array.isArray(state.v85.events) ? state.v85.events : [];
  state.v85.recentQuestions = Array.isArray(state.v85.recentQuestions) ? state.v85.recentQuestions : [];
  state.v85.memory ||= {};
  state.v85.session ||= { startedAt: Date.now(), lastActiveAt: Date.now() };
  state.v85.childPulse ||= null;
  state.v85.parentPulse ||= { returnIntent: null, monthlyValue: null };
  state.v85.reportOpened = Number(state.v85.reportOpened) || 0;
  state.v85.installId ||= randomId();
  Object.keys(TOPICS).forEach((topicId) => {
    state.v85.memory[topicId] ||= {
      stabilityDays: 0.25,
      difficulty: 0.5,
      lapses: 0,
      successes: 0,
      lastSeenAt: null,
      nextDueAt: null,
      modalities: { meaning: 0, reading: 0, listening: 0, building: 0, speaking: 0, transfer: 0, retention: 0 }
    };
  });
}

function v85Track(type, data = {}) {
  v85EnsureState();
  const event = {
    id: randomId(),
    at: Date.now(),
    day: todayKey(),
    type,
    screen: currentScreen,
    ...data
  };
  state.v85.events.push(event);
  if (state.v85.events.length > V85_MAX_EVENTS) state.v85.events = state.v85.events.slice(-V85_MAX_EVENTS);
  state.v85.session.lastActiveAt = Date.now();
  saveState();
  return event;
}

function v85QuestionKey(question) {
  if (!question) return 'none';
  return [question.topicId || '', question.type || '', question.prompt || '', question.target || question.speech || '', (question.answers || []).join('|')].join('::');
}

function v85QuestionDimension(question) {
  if (!question) return 'meaning';
  if (question.reviewTransfer) return 'transfer';
  if (question.type === 'listen') return 'listening';
  if (question.type === 'order') return 'building';
  if (question.type === 'voice') return 'speaking';
  if (question.type === 'choice') return /意味|どれ|正しい|指す|表す/.test(question.prompt || '') ? 'meaning' : 'reading';
  return 'reading';
}

function v85UpdateMemory(question, correct, responseMs) {
  v85EnsureState();
  const topicId = question?.topicId || battle?.quest?.topicId;
  if (!topicId || !state.v85.memory[topicId]) return;
  const model = state.v85.memory[topicId];
  const dimension = v85QuestionDimension(question);
  const fast = responseMs > 0 && responseMs <= 6500;
  const now = Date.now();
  const previousSeen = Number(model.lastSeenAt) || now;
  const elapsedDays = Math.max(0, (now - previousSeen) / V85_DAY_MS);
  const wasDelayed = elapsedDays >= Math.max(0.8, Number(model.stabilityDays) || 0.25);

  if (correct) {
    model.successes += 1;
    const desirableDifficulty = wasDelayed ? 1.18 : 1;
    const speedBonus = fast ? 1.08 : 1;
    model.stabilityDays = clamp(Math.max(0.25, Number(model.stabilityDays) || 0.25) * (1.38 * desirableDifficulty * speedBonus), 0.25, 45);
    model.difficulty = clamp((Number(model.difficulty) || 0.5) - 0.018, 0.15, 0.9);
    model.modalities[dimension] = clamp((Number(model.modalities[dimension]) || 0) + (wasDelayed ? 9 : 6), 0, 100);
    if (wasDelayed) model.modalities.retention = clamp((Number(model.modalities.retention) || 0) + 10, 0, 100);
  } else {
    model.lapses += 1;
    model.stabilityDays = clamp(Math.max(0.25, Number(model.stabilityDays) || 0.25) * 0.48, 0.18, 45);
    model.difficulty = clamp((Number(model.difficulty) || 0.5) + 0.055, 0.15, 0.95);
    model.modalities[dimension] = clamp((Number(model.modalities[dimension]) || 0) - 4, 0, 100);
  }
  model.lastSeenAt = now;
  model.nextDueAt = now + model.stabilityDays * V85_DAY_MS;
}

function v85TopicWeakness(topicId, dimension) {
  v7EnsureState?.();
  const skillValue = Number(state.v7?.skills?.[topicId]?.[dimension]) || 0;
  const memoryValue = Number(state.v85?.memory?.[topicId]?.modalities?.[dimension]) || 0;
  return 100 - Math.round(skillValue * 0.68 + memoryValue * 0.32);
}

/* ---------- 90-second interactive opening ---------- */
const V85_OPENING_SCENES = [
  {
    duration: 9000, art: 'assets/maps/guild-hall.webp', tone: 'night',
    kicker: 'PROLOGUE 01', title: '言葉が消えた夜',
    body: 'その夜、本から文字が消えた。道しるべは白くなり、人々は大切な人の名前まで思い出せなくなった。',
    speaker: '女王', quote: 'あなたの名前は……。', cue: 'boss'
  },
  {
    duration: 9500, art: 'assets/maps/world.webp', tone: 'world',
    kicker: 'PROLOGUE 02', title: '世界が忘れていく',
    body: '名前を失った町は地図から消え、名前を失った生き物は、心まで少しずつ変わっていった。',
    speaker: '語り', quote: '名前が消えると、世界は忘れられる。', cue: 'enemy'
  },
  {
    duration: 9500, art: 'assets/hero/v52/mint-card.webp', tone: 'mint',
    kicker: 'PROLOGUE 03', title: '最後の言葉を抱いて',
    body: '小さな生き物ミントは、消えずに残った一つの言葉を胸に抱き、星明かりの森へ逃げた。',
    speaker: 'ミント', quote: 'この言葉だけは、消させない！', cue: 'open'
  },
  {
    duration: 9500, art: 'assets/monsters/dark-dragon.webp', tone: 'void',
    kicker: 'PROLOGUE 04', title: '闇から聞こえる声',
    body: '空を覆った竜は、誰にも分からない古い言葉でささやいた。けれど、その声を聞き取れる者が一人だけいた。',
    speaker: '闇のドラゴン', quote: 'The last word will be mine.', cue: 'boss'
  },
  {
    duration: 9000, art: null, tone: 'hero', hero: true,
    kicker: 'PROLOGUE 05', title: '君だけに聞こえる',
    body: '胸の奥で、言葉が光った。剣も、魔法も、消えた記憶も、その声を待っている。',
    speaker: '主人公', quote: 'ぼくには……聞こえる。', cue: 'hint'
  },
  {
    duration: 11000, art: 'assets/maps/v52/chapter-forest.webp', tone: 'forest', interactive: true,
    kicker: 'PROLOGUE 06', title: '最初の言葉を呼び戻せ',
    body: '森の闇に、小さな剣の光が浮かぶ。正しい言葉を選べば、光は本当の形を取り戻す。',
    speaker: 'ミント', quote: 'その光に、名前を与えて！', cue: 'correct'
  },
  {
    duration: 9500, art: 'assets/monsters/ice-wolf.webp', tone: 'frost',
    kicker: 'PROLOGUE 07', title: '名前を失った守り手',
    body: '森の奥で、氷のオオカミが悲しい声を上げた。それは怒りではなく、忘れられることへの恐怖だった。',
    speaker: '氷のオオカミ', quote: 'My name… I cannot remember.', cue: 'enemy'
  },
  {
    duration: 9500, art: 'assets/hero/v52/party-title.webp', tone: 'party',
    kicker: 'PROLOGUE 08', title: 'ひとりではない',
    body: '言葉を取り戻すたび、仲間が増え、世界に色が戻る。これは、敵を倒すだけの冒険ではない。',
    speaker: 'ミント', quote: 'みんなの名前を、いっしょに取り戻そう。', cue: 'level'
  },
  {
    duration: 9500, art: 'assets/maps/v52/chapter-forest.webp', tone: 'dawn', final: true,
    kicker: 'CHAPTER 1', title: '星明かりの森へ',
    body: '消えた言葉と名前を取り戻す、最初の冒険が始まる。',
    speaker: '主人公', quote: 'This is our story.', cue: 'open'
  }
];

let v85OpeningRun = null;
function v85OpeningHeroArt() {
  const hero = CHARACTERS[selectedCharacterId()] || CHARACTERS.ray;
  return hero.cutinMobile || hero.cutin || hero.card || hero.image;
}
function v85OpeningHeroName() {
  return state.profile?.name || CHARACTERS[selectedCharacterId()]?.name || '主人公';
}
function v85StartOpening({ preview = false } = {}) {
  v85EnsureState();
  audio.unlock();
  audio.startMusic('story');
  v85OpeningRun = { index: 0, preview, timer: null, interactiveDone: false, startedAt: Date.now() };
  v85Track('opening_start', { preview });
  v85RenderOpeningScene();
}
function v85OpeningStopTimer() {
  if (v85OpeningRun?.timer) clearTimeout(v85OpeningRun.timer);
  if (v85OpeningRun) v85OpeningRun.timer = null;
}
function v85OpeningFinish() {
  if (!v85OpeningRun) return;
  const preview = v85OpeningRun.preview;
  const elapsedMs = Date.now() - v85OpeningRun.startedAt;
  v85OpeningStopTimer();
  v85Track('opening_complete', { preview, elapsedMs });
  if (!preview) {
    state.v85.openingSeen = true;
    state.v85.openingCompletedAt = Date.now();
    state.v7 ||= {};
    state.v7.openingSeen = true;
    state.storyFlags ||= {};
    state.storyFlags.chapter1Intro = true;
    state.bond ||= { mint: 0 };
    state.bond.mint = Math.max(1, Number(state.bond.mint) || 0);
    saveState();
  }
  v85OpeningRun = null;
  preview ? renderTitle() : renderHome();
}
function v85RenderOpeningScene() {
  const run = v85OpeningRun;
  if (!run) return;
  v85OpeningStopTimer();
  const scene = V85_OPENING_SCENES[run.index];
  if (!scene) { v85OpeningFinish(); return; }
  const art = scene.hero ? v85OpeningHeroArt() : scene.art;
  const speaker = scene.speaker === '主人公' ? v85OpeningHeroName() : scene.speaker;
  const progress = ((run.index + 1) / V85_OPENING_SCENES.length) * 100;
  currentScreen = 'opening';
  $('#app').innerHTML = `<main class="screen v85-opening tone-${scene.tone}" aria-label="オープニング ${run.index + 1}/${V85_OPENING_SCENES.length}">
    <div class="v85-opening-art" style="background-image:url('${art || ''}')"><img src="${art || ''}" alt="" aria-hidden="true"><i></i></div>
    <div class="v85-opening-shade"></div><div class="grain"></div><div class="v85-opening-particles">${Array.from({length:18},()=>'<i></i>').join('')}</div>
    <header class="v85-opening-top"><button id="v85-opening-close" class="v85-cinema-button">${run.preview ? '閉じる' : 'スキップ'}</button><div class="v85-opening-progress"><i style="width:${progress}%"></i></div><span>${run.index + 1}/${V85_OPENING_SCENES.length}</span></header>
    <section class="v85-opening-copy">
      <div class="eyebrow">${escapeHTML(scene.kicker)}</div><h1>${escapeHTML(scene.title)}</h1><p>${escapeHTML(scene.body)}</p>
      <blockquote><small>${escapeHTML(speaker)}</small><strong>${escapeHTML(scene.quote)}</strong></blockquote>
      ${scene.interactive ? `<div class="v85-first-word" id="v85-first-word"><p>近くの剣を呼び戻す言葉は？</p><div><button data-v85-word="wrong">That is a book.</button><button data-v85-word="correct">This is a sword.</button></div></div>` : ''}
    </section>
    <footer class="v85-opening-bottom"><button id="v85-opening-prev" class="v85-cinema-button" ${run.index === 0 ? 'disabled' : ''}>戻る</button><button id="v85-opening-next" class="btn btn-gold">${scene.final ? (run.preview ? 'タイトルへ' : '冒険を始める') : scene.interactive && !run.interactiveDone ? '言葉を選ぼう' : '次へ'} ${icon('arrow')}</button></footer>
  </main>`;
  window.scrollTo(0, 0);
  audio.sfx(scene.cue || 'tap');
  if (scene.tone === 'void' || scene.tone === 'frost') vibrate([20, 60, 35]);
  $('#v85-opening-close')?.addEventListener('click', () => {
    v85Track('opening_skip', { preview: run.preview, scene: run.index + 1 });
    v85OpeningStopTimer();
    if (run.preview) { v85OpeningRun = null; renderTitle(); return; }
    v85OpeningFinish();
  });
  $('#v85-opening-prev')?.addEventListener('click', () => { run.index = Math.max(0, run.index - 1); v85RenderOpeningScene(); });
  $('#v85-opening-next')?.addEventListener('click', () => {
    if (scene.interactive && !run.interactiveDone) {
      const area = $('#v85-first-word');
      area?.classList.add('attention');
      return;
    }
    if (scene.final) { v85OpeningFinish(); return; }
    run.index += 1; v85RenderOpeningScene();
  });
  $$('[data-v85-word]').forEach((button) => button.addEventListener('click', () => {
    const correct = button.dataset.v85Word === 'correct';
    if (correct) {
      run.interactiveDone = true;
      button.classList.add('correct');
      $('#v85-first-word')?.classList.add('solved');
      audio.sfx('correct'); screenFlash('#8ff7ff55'); confetti(22); speak('This is a sword.', .82);
      let firstReward = false;
      if (!run.preview && !state.receipts.includes('v85-first-word-light')) {
        addItem('lumenCrystal', 1, true);
        state.receipts.push('v85-first-word-light');
        state.gold += 10;
        firstReward = true;
        saveState();
      }
      v85Track('opening_first_word', { correct: true, reward: firstReward });
      const prompt = $('#v85-first-word p'); if (prompt) prompt.innerHTML = firstReward ? '<b>言葉が光になった！</b> 光の石と10ゴールドを手に入れた。' : '<b>言葉が光になった！</b>';
      const next = $('#v85-opening-next'); if (next) next.innerHTML = `光を追う ${icon('arrow')}`;
      setTimeout(() => { if (v85OpeningRun === run && run.index === 5) { run.index += 1; v85RenderOpeningScene(); } }, state.settings.reducedMotion ? 250 : 1450);
    } else {
      button.classList.add('wrong'); audio.sfx('wrong');
      v85Track('opening_first_word', { correct: false });
      const p = $('#v85-first-word p'); if (p) p.textContent = '近くにある剣だから、This から始まるよ。';
    }
  }));
  if (!scene.interactive || run.interactiveDone) {
    run.timer = setTimeout(() => {
      if (!v85OpeningRun || v85OpeningRun !== run || run.index >= V85_OPENING_SCENES.length - 1) return;
      run.index += 1; v85RenderOpeningScene();
    }, state.settings.reducedMotion ? 1800 : scene.duration);
  }
}

/* Replace the short prototype opening with the interactive motion comic. */
v7StartOpening = function v7StartOpeningV85() { v85StartOpening({ preview: false }); };

/* ---------- adaptive question rotation ---------- */
const v85BaseBuildQuestionQueue = buildQuestionQueue;
buildQuestionQueue = function buildQuestionQueueV85(quest) {
  v85EnsureState();
  const base = v85BaseBuildQuestionQueue(quest).map((question) => ({ ...question, topicId: question.topicId || quest.topicId }));
  if (quest.id > 4) return base;
  const recent = new Set(state.v85.recentQuestions.slice(-V85_RECENT_QUESTIONS));
  const candidates = [];
  const addCandidate = (question, sourcePriority = 0) => {
    if (!question) return;
    const tagged = { ...question, topicId: question.topicId || quest.topicId };
    const key = v85QuestionKey(tagged);
    if (candidates.some((entry) => entry.key === key)) return;
    const dimension = v85QuestionDimension(tagged);
    const weakness = v85TopicWeakness(tagged.topicId, dimension);
    const recentPenalty = recent.has(key) ? 85 : 0;
    const reviewBonus = tagged.review ? 16 : 0;
    const score = sourcePriority + weakness + reviewBonus - recentPenalty + Math.random() * 6;
    candidates.push({ question: tagged, key, dimension, score });
  };
  base.forEach((question) => addCandidate(question, 35));
  TOPICS[quest.topicId].questions.forEach((question) => addCandidate(question, 22));
  const previousTopicIds = TOPIC_SEQUENCE.slice(0, Math.max(0, quest.id - 1));
  previousTopicIds.forEach((topicId) => TOPICS[topicId].questions.forEach((question) => addCandidate({ ...question, topicId, review: true }, 4)));

  const desired = quest.isBoss ? 8 : 7;
  const selected = [];
  const requiredTypes = quest.isBoss ? ['listen', 'order', 'choice', 'voice'] : ['choice', 'listen', 'order'];
  requiredTypes.forEach((type) => {
    const pool = candidates.filter((entry) => entry.question.type === type && !selected.includes(entry)).sort((a,b)=>b.score-a.score);
    if (pool[0]) selected.push(pool[0]);
  });
  candidates.sort((a,b)=>b.score-a.score).forEach((entry) => { if (selected.length < desired && !selected.includes(entry)) selected.push(entry); });
  while (selected.length < desired && base.length) selected.push({ question: { ...sample(base) }, key: randomId(), dimension: 'meaning' });
  return selected.slice(0, desired).map((entry, index) => ({
    ...entry.question,
    topicId: entry.question.topicId || quest.topicId,
    v85QuestionKey: entry.key,
    v8Stage: entry.question.v8Stage || (quest.isBoss ? (index < 2 ? '声を聞く' : index < 5 ? '問いかける' : '名前を返す') : V8_QUEST_META[quest.id]?.play)
  }));
};

const v85BaseResolveBattleAnswer = resolveBattleAnswer;
resolveBattleAnswer = function resolveBattleAnswerV85(correct, meta = {}) {
  const question = battle?.currentQuestion ? { ...battle.currentQuestion } : null;
  const quest = battle?.quest ? { id: battle.quest.id, topicId: battle.quest.topicId } : null;
  const responseMs = Math.max(0, Date.now() - (battle?.questionStartedAt || Date.now()));
  if (question) {
    const key = question.v85QuestionKey || v85QuestionKey(question);
    state.v85.recentQuestions.push(key);
    state.v85.recentQuestions = state.v85.recentQuestions.slice(-60);
    v85UpdateMemory(question, correct, responseMs);
    v85Track('answer', {
      questId: quest?.id,
      topicId: question.topicId || quest?.topicId,
      questionType: question.type,
      dimension: v85QuestionDimension(question),
      correct: Boolean(correct),
      responseMs,
      review: Boolean(question.review || question.reviewItemId)
    });
  }
  v85BaseResolveBattleAnswer(correct, meta);
};


/* ---------- adaptive review timing ---------- */
const v85BaseDueReviews = v7DueReviews;
v7DueReviews = function v7DueReviewsV85(options = {}) {
  v85EnsureState();
  const base = v85BaseDueReviews(options);
  if (options.force) return base;
  const today = todayKey();
  const now = Date.now();
  const extra = (state.v7?.reviewQueue || []).filter((review) => {
    const model = state.v85.memory[review.topicId];
    return model?.nextDueAt && model.nextDueAt <= now && review.lastCompletedDate !== today && review.snoozedDate !== today;
  });
  const merged = [...base];
  extra.forEach((review) => { if (!merged.some((entry) => entry.id === review.id)) merged.push(review); });
  return merged.sort((a, b) => {
    const ma = state.v85.memory[a.topicId] || {};
    const mb = state.v85.memory[b.topicId] || {};
    const dueA = Number(ma.nextDueAt) || new Date(`${a.dueDate}T00:00:00`).getTime() || now;
    const dueB = Number(mb.nextDueAt) || new Date(`${b.dueDate}T00:00:00`).getTime() || now;
    const weakA = Object.values(ma.modalities || {}).reduce((sum, value) => sum + (100 - Number(value || 0)), 0);
    const weakB = Object.values(mb.modalities || {}).reduce((sum, value) => sum + (100 - Number(value || 0)), 0);
    const priorityA = Math.max(0, now - dueA) / 3600000 + weakA / 70 + (Number(ma.lapses) || 0) * 2;
    const priorityB = Math.max(0, now - dueB) / 3600000 + weakB / 70 + (Number(mb.lapses) || 0) * 2;
    return priorityB - priorityA;
  });
};

const v85BaseClaimLoginReward = v7ClaimLoginReward;
v7ClaimLoginReward = function v7ClaimLoginRewardV85() {
  const run = v7LoginRun ? {
    topicId: v7LoginRun.review?.topicId,
    reviewId: v7LoginRun.review?.id,
    listeningCorrect: Boolean(v7LoginRun.listeningCorrect),
    voiceSuccess: Boolean(v7LoginRun.voiceSuccess),
    fallbackCorrect: Boolean(v7LoginRun.fallbackCorrect),
    attempts: Number(v7LoginRun.attempts) || 0,
    bestSimilarity: Number(v7LoginRun.bestSimilarity) || 0,
    tier: v7LoginRun.tier?.id || null
  } : null;
  v85BaseClaimLoginReward();
  if (!run?.topicId) return;
  const success = run.listeningCorrect && (run.voiceSuccess || run.fallbackCorrect);
  const synthetic = { topicId: run.topicId, type: run.fallbackCorrect ? 'order' : 'voice', reviewItemId: run.reviewId, review: true };
  v85UpdateMemory(synthetic, success, 0);
  if (run.listeningCorrect) v85UpdateMemory({ topicId: run.topicId, type: 'listen', review: true }, true, 0);
  v85Track('login_review_complete', run);
};

/* ---------- child feedback after chapter one ---------- */
function v85ShowChildPulse(onComplete = null) {
  v85EnsureState();
  if (state.v85.childPulse) { onComplete?.(); return; }
  showModal(`<section class="modal v85-child-pulse" role="dialog" aria-modal="true" aria-labelledby="v85-pulse-title">
    <div class="eyebrow">PLAYER VOICE</div><h2 id="v85-pulse-title">いちばん楽しかったのは？</h2><p>答えに正解・不正解はありません。次の冒険をもっと面白くするために教えてください。</p>
    <div class="v85-pulse-options">
      <button data-v85-pulse="story"><b>物語</b><span>ミントやオオカミの話</span></button>
      <button data-v85-pulse="explore"><b>探索</b><span>光や秘密を見つける</span></button>
      <button data-v85-pulse="battle"><b>バトル</b><span>英語で技を出す</span></button>
      <button data-v85-pulse="collect"><b>集める</b><span>宝箱・仲間・漫画</span></button>
    </div><button id="v85-pulse-later" class="btn btn-ghost">あとで答える</button>
  </section>`);
  $$('[data-v85-pulse]').forEach((button) => button.addEventListener('click', () => {
    state.v85.childPulse = { choice: button.dataset.v85Pulse, at: Date.now() };
    v85Track('child_pulse', { choice: button.dataset.v85Pulse });
    saveState(); closeModal(); toast('教えてくれてありがとう！', 'success'); onComplete?.();
  }));
  $('#v85-pulse-later')?.addEventListener('click', () => { closeModal(); onComplete?.(); });
}

const v85BaseShowChapterClear = v8ShowChapterClear;
v8ShowChapterClear = function v8ShowChapterClearV85() {
  v85BaseShowChapterClear();
  const next = $('#v8-clear-next');
  if (!next || next.dataset.v85Bound) return;
  next.dataset.v85Bound = '1';
  const replacement = next.cloneNode(true);
  replacement.innerHTML = `町へ戻る ${icon('arrow')}`;
  next.replaceWith(replacement);
  replacement.addEventListener('click', () => {
    closeModal();
    v85ShowChildPulse(() => {
      /* Chapter one ends on a calm return to town rather than immediately
         pushing the player into Chapter 2. This also clears the claimed
         reward exactly once and avoids stacked legacy briefing modals. */
      state.pendingReward = null;
      battle = null;
      saveState();
      renderHome();
    });
  });
};

/* ---------- parent report ---------- */
function v85EventsSince(days = 7) {
  v85EnsureState();
  const cutoff = Date.now() - days * V85_DAY_MS;
  return state.v85.events.filter((event) => Number(event.at) >= cutoff);
}
function v85FormatMinutes(ms) { return `${Math.max(0, Math.round(ms / 60000))}分`; }
function v85ReportData() {
  v85EnsureState(); v7EnsureState?.();
  const events = v85EventsSince(7);
  const answers = events.filter((event) => event.type === 'answer');
  const correct = answers.filter((event) => event.correct).length;
  const accuracy = answers.length ? Math.round(correct / answers.length * 100) : 0;
  const byTopic = {};
  answers.forEach((event) => {
    const topicId = event.topicId || 'unknown';
    byTopic[topicId] ||= { attempts: 0, correct: 0, responseTotal: 0 };
    byTopic[topicId].attempts += 1;
    byTopic[topicId].correct += event.correct ? 1 : 0;
    byTopic[topicId].responseTotal += Number(event.responseMs) || 0;
  });
  const topics = Object.entries(byTopic).map(([topicId, value]) => ({
    topicId,
    name: TOPICS[topicId]?.name || topicId,
    grade: TOPICS[topicId]?.grade || '',
    attempts: value.attempts,
    accuracy: value.attempts ? Math.round(value.correct / value.attempts * 100) : 0,
    responseMs: value.attempts ? Math.round(value.responseTotal / value.attempts) : 0,
    average: typeof v7TopicAverage === 'function' ? v7TopicAverage(topicId) : masteryPercent(topicId)
  })).sort((a,b)=>b.attempts-a.attempts);
  const activeTopics = TOPIC_SEQUENCE.slice(0, Math.max(4, Math.min(state.unlockedQuest + 1, TOPIC_SEQUENCE.length)));
  const dimensions = V7_SKILL_DIMENSIONS.map(([id, label]) => {
    const values = activeTopics.map((topicId) => Number(state.v7?.skills?.[topicId]?.[id]) || 0);
    return { id, label, value: values.length ? Math.round(values.reduce((sum,v)=>sum+v,0)/values.length) : 0 };
  });
  const weakest = [...dimensions].sort((a,b)=>a.value-b.value)[0];
  const strongest = [...dimensions].sort((a,b)=>b.value-a.value)[0];
  const totalResponseMs = answers.reduce((sum,event)=>sum+(Number(event.responseMs)||0),0);
  const dueReviews = typeof v7DueReviews === 'function' ? v7DueReviews().length : 0;
  const completed = [1,2,3,4].filter((id)=>starsForQuest(id)>0).length;
  return {
    events, answers, correct, accuracy, topics, dimensions, weakest, strongest,
    dueReviews, completed, totalResponseMs,
    playToday: Number(state.play?.seconds) || 0,
    childPulse: state.v85.childPulse?.choice || null,
    reviewHistory: state.v7?.reviewHistory?.slice(-20) || []
  };
}
function v85ParentSummaryText(data) {
  const topic = data.topics[0];
  const weakestCopy = ({meaning:'意味をつかむ',reading:'英文を読む',listening:'音を聞く',building:'文を作る',speaking:'声で言う',transfer:'別の場面で使う',retention:'時間がたっても覚える'})[data.weakest?.id] || '英語を使う';
  return `English Legends 学習レポート\n` +
    `今日のプレイ時間：${formatTime(data.playToday)}\n` +
    `直近7日間の回答：${data.answers.length}問（正答率 ${data.accuracy}%）\n` +
    `第1章の進行：${data.completed}/4\n` +
    `${topic ? `もっとも練習した内容：${topic.name}（${topic.attempts}問・正答率${topic.accuracy}%）\n` : ''}` +
    `次に伸ばす力：${weakestCopy}\n` +
    `復習待ち：${data.dueReviews}件\n` +
    `※データはこの端末内だけに保存されています。`;
}
function v85RenderParentReport() {
  v85EnsureState();
  state.v85.reportOpened += 1; saveState(); v85Track('parent_report_open');
  const data = v85ReportData();
  const topicRows = data.topics.length ? data.topics.slice(0,6).map((topic) => `<article class="v85-report-topic"><div><small>${escapeHTML(topic.grade)}</small><strong>${escapeHTML(topic.name)}</strong><span>${topic.attempts}問 · 平均${Math.max(1,Math.round(topic.responseMs/1000))}秒</span></div><b>${topic.accuracy}%</b><i><em style="width:${topic.accuracy}%"></em></i></article>`).join('') : `<div class="v85-report-empty">冒険を始めると、ここに学習内容が表示されます。</div>`;
  const skillRows = data.dimensions.map((dimension) => `<div class="v85-report-skill ${dimension.id === data.weakest?.id ? 'focus' : ''}"><span>${escapeHTML(dimension.label)}</span><i><b style="width:${dimension.value}%"></b></i><em>${dimension.value}</em></div>`).join('');
  const childChoice = ({story:'物語',explore:'探索',battle:'バトル',collect:'収集'})[data.childPulse] || 'まだ未回答';
  const nextAdvice = data.answers.length < 6
    ? 'まず第1章を10〜15分遊び、同じ表現を「見る・聞く・作る」の3方向で経験させます。'
    : data.weakest?.id === 'listening'
      ? '次の冒険では、短い音声を聞いて絵を選ぶ問題を少し多めに出します。'
      : data.weakest?.id === 'building'
        ? '次の冒険では、覚えた単語を並べて文を完成させる場面を増やします。'
        : data.weakest?.id === 'retention'
          ? '翌日の「声の宝箱」で、時間を空けて思い出す機会を優先します。'
          : `次は「${escapeHTML(data.weakest?.label || '応用')}」を、物語の別場面で自然に確認します。`;
  setScreen('parent', () => `<main class="screen content-screen v85-parent-screen">${hudHTML()}<div class="content-body"><div class="content-wrap v85-report-wrap">
    <header class="content-head v85-report-head"><div><div class="eyebrow">FOR PARENTS</div><h1 class="section-title">保護者レポート</h1><p>点数だけでなく、「聞ける・作れる・時間がたっても覚えている」を分けて確認します。</p></div><button id="v85-report-back" class="btn btn-ghost">ゲームへ戻る</button></header>
    <section class="v85-report-hero panel"><div><small>直近7日間</small><strong>${data.answers.length}</strong><span>英語への挑戦</span></div><div><small>正答率</small><strong>${data.accuracy}%</strong><span>間違い直しを含む</span></div><div><small>今日</small><strong>${formatTime(data.playToday)}</strong><span>最大3時間</span></div><div><small>第1章</small><strong>${data.completed}/4</strong><span>物語の進行</span></div></section>
    <div class="v85-report-grid"><section class="panel v85-report-card"><div class="eyebrow">LEARNING</div><h2>今週取り組んだ英語</h2>${topicRows}</section>
    <section class="panel v85-report-card"><div class="eyebrow">SEVEN SKILLS</div><h2>7つの英語の力</h2><div class="v85-report-skills">${skillRows}</div></section></div>
    <div class="v85-report-grid"><section class="panel v85-report-card v85-advice"><div class="eyebrow">NEXT STEP</div><h2>次の冒険で行うこと</h2><p>${nextAdvice}</p><div class="v85-parent-facts"><span>復習待ち <b>${data.dueReviews}</b></span><span>得意な力 <b>${escapeHTML(data.strongest?.label || '—')}</b></span><span>本人が好き <b>${childChoice}</b></span></div></section>
    <section class="panel v85-report-card v85-privacy"><div class="eyebrow">PRIVACY</div><h2>データと費用</h2><p>この版は広告・外部解析・課金を使いません。学習履歴はこの端末内に保存され、外部へ送信されません。</p><p>本格的な発音点数、Googleログイン、端末間同期は、効果を確認してから追加する有料候補です。</p></section></div>
    <section class="panel v85-family-test"><div><div class="eyebrow">FAMILY TEST · 任意</div><h2>保護者の率直な感想</h2><p>結果はこの端末内だけに残ります。他の家庭で試したときの判断材料に使えます。</p></div><div class="v85-family-question"><strong>お子さまは明日も自分から遊びそうですか？</strong><div>${[['yes','はい'],['maybe','まだ分からない'],['no','いいえ']].map(([id,label])=>`<button data-v85-return="${id}" class="${state.v85.parentPulse.returnIntent===id?'selected':''}">${label}</button>`).join('')}</div></div><div class="v85-family-question"><strong>この品質と学習レポートなら、月額で検討できる上限は？</strong><div>${[[0,'無料のみ'],[500,'500円'],[980,'980円'],[1500,'1,500円']].map(([value,label])=>`<button data-v85-price="${value}" class="${Number(state.v85.parentPulse.monthlyValue)===value?'selected':''}">${label}</button>`).join('')}</div></div><small>※価格を決めるためのテスト項目です。課金は発生しません。</small></section>
    <section class="panel v85-report-actions"><button id="v85-copy-report" class="btn btn-gold">レポートをコピー</button><button id="v85-reset-report" class="btn btn-ghost">テスト記録だけ消す</button></section>
  </div></div>${navHTML('home')}</main>`, 'home');
  $('#v85-report-back')?.addEventListener('click', renderHome);
  $$('[data-v85-return]').forEach((button) => button.addEventListener('click', () => { state.v85.parentPulse.returnIntent = button.dataset.v85Return; v85Track('parent_return_intent', { value: button.dataset.v85Return }); v85RenderParentReport(); }));
  $$('[data-v85-price]').forEach((button) => button.addEventListener('click', () => { state.v85.parentPulse.monthlyValue = Number(button.dataset.v85Price); v85Track('parent_monthly_value', { value: Number(button.dataset.v85Price) }); v85RenderParentReport(); }));
  $('#v85-copy-report')?.addEventListener('click', async () => {
    const text = v85ParentSummaryText(data);
    try { await navigator.clipboard.writeText(text); toast('レポートをコピーしました。', 'success'); }
    catch { const area=document.createElement('textarea');area.value=text;document.body.appendChild(area);area.select();document.execCommand('copy');area.remove();toast('レポートをコピーしました。','success'); }
  });
  $('#v85-reset-report')?.addEventListener('click', () => {
    if (!confirm('学習進行やアイテムは残し、テスト記録だけを消しますか？')) return;
    state.v85.events = []; state.v85.childPulse = null; saveState(); toast('テスト記録を消しました。'); v85RenderParentReport();
  });
}

/* ---------- decorate home/settings/title ---------- */
const v85BaseRenderHome = renderHome;
renderHome = function renderHomeV85() {
  v85EnsureState();
  v85BaseRenderHome();
  if (!document.querySelector('.home-screen') || document.querySelector('.v85-parent-entry')) return;
  const content = document.querySelector('.home-content, .v61-home-content, .v5-home-content');
  if (!content) return;
  const card = document.createElement('section');
  card.className = 'panel v85-parent-entry';
  const report = v85ReportData();
  card.innerHTML = `<div class="v85-parent-entry-icon">${icon('book')}</div><div><div class="eyebrow">FOR PARENTS</div><h3>遊んだ結果、何が身についた？</h3><p>今日 ${formatTime(report.playToday)} · 英語 ${report.answers.length}問 · 復習待ち ${report.dueReviews}件</p></div><button id="v85-open-parent" class="btn btn-ghost">保護者レポート</button>`;
  const memory = content.querySelector('.v7-memory-dashboard');
  if (memory?.parentNode) memory.parentNode.insertBefore(card, memory.nextSibling); else content.appendChild(card);
  $('#v85-open-parent')?.addEventListener('click', v85RenderParentReport);
};

const v85BaseRenderSettings = renderSettings;
renderSettings = function renderSettingsV85() {
  v85BaseRenderSettings();
  const wrap = document.querySelector('.content-wrap');
  if (!wrap || document.querySelector('.v85-settings-parent')) return;
  const section = document.createElement('section');
  section.className = 'panel v85-settings-parent';
  section.innerHTML = `<div><div class="eyebrow">FOR PARENTS</div><h2>学習内容とプレイ時間を確認</h2><p>正答率だけでなく、聞く・話す・翌日に覚えている力を確認できます。</p></div><button id="v85-settings-parent-open" class="btn btn-gold">保護者レポート</button>`;
  wrap.appendChild(section);
  $('#v85-settings-parent-open')?.addEventListener('click', v85RenderParentReport);
};

const v85BaseRenderTitle = renderTitle;
renderTitle = function renderTitleV85() {
  v85EnsureState();
  v85BaseRenderTitle();
  document.title = 'English Legends 8.5 — 消えた言葉と星明かりの森';
  const version = document.querySelector('.title-version'); if (version) version.textContent = `VER. ${V85_VERSION}`;
  const eyebrow = document.querySelector('.title-content .eyebrow'); if (eyebrow) eyebrow.textContent = '第1章・没入体験版';
  const old = $('#title-prologue');
  if (old) {
    const replacement = old.cloneNode(true);
    replacement.innerHTML = `${icon('spark')}<span>約90秒の物語を見る</span>`;
    old.replaceWith(replacement);
    replacement.addEventListener('click', () => v85StartOpening({ preview: true }));
  }
};

/* ---------- version, debug and boot ---------- */
function v85ExtendDebugApi() {
  if (!(window.__EL_DEBUG__ || window.EL_V8 || new URLSearchParams(location.search).has('test'))) return;
  window.EL_V85 = {
    version: V85_VERSION,
    state: () => JSON.parse(JSON.stringify(state.v85)),
    showOpening(preview = true) { v85StartOpening({ preview }); return true; },
    finishOpening() { v85OpeningFinish(); return true; },
    parentReport() { v85RenderParentReport(); return true; },
    clearEvents() { state.v85.events=[];saveState();return true; },
    track(type='test',data={}) { return v85Track(type,data); },
    questionKeys(id=1) { const quest=v8Quest(id);return buildQuestionQueue(quest).map(v85QuestionKey); }
  };
}

window.addEventListener('DOMContentLoaded', () => {
  v85EnsureState();
  document.documentElement.dataset.elVersion = V85_VERSION;
  v85Track('app_open', { version: V85_VERSION });
  setTimeout(v85ExtendDebugApi, 0);
});
