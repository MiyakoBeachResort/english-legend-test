'use strict';

/* =========================================================
   English Legends 10.0 — Age Adaptive & Return Adventure
   - 8〜9 / 10〜12 / 13〜15歳の3つの遊び方
   - 年齢に合わせた文字量、選択肢、難易度、声の案内
   - 翌日ログインの「おかえり冒険」＋今日の目的選択
   - 戦闘のヒットストップ、属性エフェクト、敵の反撃演出
   - 保護者レポートに定着・応用・自発再開の証拠を追加
   - GitHub Pagesだけで動作。外部API・課金・解析なし
   ========================================================= */

const V10_VERSION = '10.0.0';
const V10_MODES = {
  junior: {
    id: 'junior', ages: '8〜9歳', name: 'やさしく', icon: '🌱',
    title: '絵と音で、ゆっくり冒険',
    copy: '文字を大きくし、選択肢を少なく。ミントが日本語でも案内します。',
    battleCopy: 'ことばを見つけよう！', normalQuestions: 6, bossQuestions: 7
  },
  core: {
    id: 'core', ages: '10〜12歳', name: 'ぼうけん', icon: '⚔️',
    title: '物語・謎解き・育成を全部楽しむ',
    copy: '推理と収集を中心に、英語をいろいろな角度から使います。',
    battleCopy: '英語で戦おう！', normalQuestions: 7, bossQuestions: 8
  },
  teen: {
    id: 'teen', ages: '13〜15歳', name: 'チャレンジ', icon: '🔥',
    title: 'テンポよく、深く考える',
    copy: '日本語の手がかりを減らし、応用・英作文・高難度ボーナスを増やします。',
    battleCopy: 'Decode. Decide. Strike.', normalQuestions: 9, bossQuestions: 10
  }
};
const V10_GOALS = {
  story: { id: 'story', icon: '📖', name: '物語を進める', copy: '漫画や会話を楽しみたい', reward: { gold: 35, item: 'lumenCrystal' } },
  battle: { id: 'battle', icon: '⚔️', name: '強い敵に挑む', copy: 'コンボと必殺技を楽しみたい', reward: { gold: 65, item: 'crimsonPotion' } },
  treasure: { id: 'treasure', icon: '🗝️', name: '宝物を集める', copy: '装備や素材を集めたい', reward: { gold: 40, item: 'forestKey' } }
};
const V10_DAY_MS = 86400000;

/* Correct a legacy character-content mismatch before any screen is rendered. */
Object.assign(CHARACTERS.kai, {
  role: '弓使い', style: '速さが得意', skill: '風の連射', ultimate: '疾風の三連矢',
  tagline: '一瞬のすきを射抜く、風の弓使い。',
  desc: '観察して弱点を見つける主人公。早く正解すると連続で矢を放ち、英語パワーも早くたまる。'
});

function v10EnsureState() {
  state.v10 ||= {};
  if (!V10_MODES[state.v10.ageMode]) state.v10.ageMode = 'core';
  state.v10.createdAt ||= Date.now();
  state.v10.return ||= {};
  state.v10.return.lastWelcomeDay ||= null;
  state.v10.return.lastSeenAt ||= null;
  state.v10.return.daysVisited = Number(state.v10.return.daysVisited) || 0;
  state.v10.return.longestFlame = Number(state.v10.return.longestFlame) || 0;
  state.v10.return.currentFlame = Number(state.v10.return.currentFlame) || 0;
  state.v10.return.previousDay ||= null;
  state.v10.return.lastGoalDay ||= null;
  state.v10.return.goal ||= null;
  state.v10.return.goalClaimedDay ||= null;
  state.v10.return.welcomeCount = Number(state.v10.return.welcomeCount) || 0;
  state.v10.narration ||= { enabled: state.v10.ageMode === 'junior', uses: 0 };
  state.v10.metrics ||= { returnScenes: 0, goalChoices: {}, goalClaims: 0, promptReads: 0, battleImpacts: 0 };
  state.v10.metrics.goalChoices ||= {};
  v10ApplyAgeMode();
}
function v10Mode() { v10EnsureState(); return V10_MODES[state.v10.ageMode] || V10_MODES.core; }
function v10ApplyAgeMode() {
  const mode = V10_MODES[state.v10?.ageMode] || V10_MODES.core;
  document.documentElement.dataset.ageMode = mode.id;
  document.documentElement.style.setProperty('--v10-copy-scale', mode.id === 'junior' ? '1.12' : mode.id === 'teen' ? '.96' : '1');
}
function v10Save() { v10EnsureState(); saveState(); }
function v10DaysBetween(a, b) {
  if (!a || !b) return null;
  const aa = new Date(`${a}T12:00:00`); const bb = new Date(`${b}T12:00:00`);
  return Math.round((bb - aa) / V10_DAY_MS);
}
function v10SpeakJapanese(text, rate = .92) {
  if (!state.settings.voice || !('speechSynthesis' in window) || !text) return false;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(String(text).replace(/\s+/g, ' ').trim());
  utterance.lang = 'ja-JP'; utterance.rate = rate; utterance.pitch = 1.02;
  const voices = speechSynthesis.getVoices();
  utterance.voice = voices.find((voice) => voice.lang === 'ja-JP') || voices.find((voice) => voice.lang.startsWith('ja')) || null;
  speechSynthesis.speak(utterance);
  state.v10.metrics.promptReads += 1; saveState();
  return true;
}
function v10ModeLabel() { const m = v10Mode(); return `${m.icon} ${m.name} · ${m.ages}`; }

/* ---------- onboarding: choose an age-appropriate presentation ---------- */
const v10BaseOpenOnboarding = openOnboarding;
openOnboarding = function openOnboardingV10() {
  v10EnsureState();
  v10BaseOpenOnboarding();
  const panel = document.querySelector('.v5-select-panel');
  if (!panel || panel.querySelector('.v10-mode-picker')) return;
  const selected = state.v10.ageMode;
  const picker = document.createElement('section');
  picker.className = 'v10-mode-picker'; picker.dataset.selected = selected;
  picker.innerHTML = `<div class="v5-step"><span>0</span><div><strong>遊び方を選ぶ</strong><small>あとから設定で変えられます</small></div></div>
    <div class="v10-mode-grid" role="radiogroup" aria-label="年齢に合う遊び方">
      ${Object.values(V10_MODES).map((mode) => `<button type="button" data-v10-mode="${mode.id}" class="${selected === mode.id ? 'selected' : ''}" role="radio" aria-checked="${selected === mode.id}"><i>${mode.icon}</i><span><small>${mode.ages}</small><strong>${mode.name}</strong><em>${mode.title}</em></span></button>`).join('')}
    </div><p id="v10-mode-copy" class="v10-mode-copy">${escapeHTML(V10_MODES[selected].copy)}</p>`;
  panel.insertBefore(picker, panel.firstChild);
  const header = document.querySelector('.v5-select-head h1'); if (header) header.textContent = '主人公と遊び方を選ぼう';
  $$('[data-v10-mode]', picker).forEach((button) => button.addEventListener('click', () => {
    picker.dataset.selected = button.dataset.v10Mode;
    $$('[data-v10-mode]', picker).forEach((entry) => { const active = entry === button; entry.classList.toggle('selected', active); entry.setAttribute('aria-checked', String(active)); });
    const copy = $('#v10-mode-copy'); if (copy) copy.textContent = V10_MODES[button.dataset.v10Mode].copy;
    audio.sfx('tap');
  }));
  $('#onboarding-confirm')?.addEventListener('click', () => {
    const modeId = picker.dataset.selected;
    if (V10_MODES[modeId]) { state.v10.ageMode = modeId; state.v10.narration.enabled = modeId === 'junior'; v10ApplyAgeMode(); saveState(); }
  }, true);
};

/* ---------- title & settings ---------- */
const v10BaseRenderTitle = renderTitle;
renderTitle = function renderTitleV10() {
  v10EnsureState(); v10BaseRenderTitle();
  document.title = 'English Legends 10.0 — 年齢適応・おかえり冒険版';
  const version = document.querySelector('.title-version'); if (version) version.textContent = `VER. ${V10_VERSION}`;
  const content = document.querySelector('.title-content');
  if (content && !content.querySelector('.v10-mode-badge')) {
    const badge = document.createElement('button'); badge.className = 'v10-mode-badge'; badge.type = 'button'; badge.innerHTML = `<span>${v10ModeLabel()}</span><small>遊び方を変更</small>`;
    const actions = content.querySelector('.title-actions'); content.insertBefore(badge, actions);
    badge.addEventListener('click', () => state.profileComplete ? renderSettings() : openOnboarding());
  }
  const tagline = document.querySelector('.title-tagline');
  if (tagline) tagline.innerHTML = state.v10.ageMode === 'junior' ? '消えたことばを見つけて、<br>ミントと仲間を助けよう！' : state.v10.ageMode === 'teen' ? '消された名の真相を追い、<br>英語で世界の記憶を取り戻せ。' : '世界から言葉と名前が消えた。<br>君の声で、もう一度呼び戻せ。';
};

const v10BaseRenderSettings = renderSettings;
renderSettings = function renderSettingsV10() {
  v10EnsureState(); v10BaseRenderSettings();
  const wrap = document.querySelector('.content-wrap');
  if (!wrap || wrap.querySelector('.v10-settings-mode')) return;
  const section = document.createElement('section'); section.className = 'panel v10-settings-mode';
  section.innerHTML = `<div><div class="eyebrow">PLAY STYLE</div><h2>文字量と難しさ</h2><p>進み具合は変えずに、文字の大きさ、選択肢、ヒント、問題数を調整します。</p></div><div class="v10-settings-mode-grid">${Object.values(V10_MODES).map((mode) => `<button data-v10-settings-mode="${mode.id}" class="${state.v10.ageMode === mode.id ? 'selected' : ''}"><i>${mode.icon}</i><strong>${mode.name}</strong><small>${mode.ages}</small></button>`).join('')}</div><div class="v10-narration-toggle"><div><strong>日本語の読み上げボタン</strong><small>物語や問題を端末の音声で読めます。</small></div><button id="v10-narration-toggle" class="toggle ${state.v10.narration.enabled ? 'on' : ''}" aria-pressed="${state.v10.narration.enabled}"><i></i></button></div>`;
  const firstPanel = Array.from(wrap.children).find((child) => child.classList?.contains('panel')); if (firstPanel) wrap.insertBefore(section, firstPanel); else wrap.prepend(section);
  $$('[data-v10-settings-mode]', section).forEach((button) => button.addEventListener('click', () => {
    state.v10.ageMode = button.dataset.v10SettingsMode; if (state.v10.ageMode === 'junior') state.v10.narration.enabled = true;
    v10ApplyAgeMode(); saveState(); renderSettings();
  }));
  $('#v10-narration-toggle')?.addEventListener('click', () => { state.v10.narration.enabled = !state.v10.narration.enabled; saveState(); renderSettings(); });
};

/* ---------- age-adaptive learning queue ---------- */
function v10ChallengeVariant(question, quest) {
  if (!question) return null;
  const common = { topicId: question.topicId || quest.topicId, review: true, reviewTransfer: true, v10Challenge: true, explain: question.explain || '形を変えても使えたね。' };
  if (question.type === 'choice') {
    const target = question.answers?.[question.correct];
    if (target && /^[A-Za-z]/.test(target) && target.trim().split(/\s+/).length >= 3) return { ...common, type: 'order', prompt: '日本語のヒントなしで、正しい英文を組み立てよう。', words: target.split(/\s+/), target };
  }
  if (question.type === 'listen' && question.speech) return { ...common, type: 'voice', prompt: '聞いた英文を、自分の声で返そう。', target: question.speech };
  if (question.type === 'order' && question.target) {
    const wrongA = question.target.replace(/\bis\b/i, 'are');
    const wrongB = question.target.split(/\s+/).slice().reverse().join(' ');
    const wrongC = question.target.replace(/\bThis\b/i, 'That');
    return { ...common, type: 'choice', prompt: '文法の誤りがない英文はどれ？', answers: [wrongA, wrongB, question.target, wrongC], correct: 2 };
  }
  return null;
}
const v10BaseBuildQuestionQueue = buildQuestionQueue;
buildQuestionQueue = function buildQuestionQueueV10(quest) {
  v10EnsureState();
  const queue = v10BaseBuildQuestionQueue(quest).map((q) => ({ ...q }));
  const mode = v10Mode();
  const desired = quest.isBoss ? mode.bossQuestions : mode.normalQuestions;
  if (mode.id === 'junior') {
    const priority = ['choice', 'listen', 'order', 'choice', 'voice', 'choice', 'listen'];
    const used = new Set(); const result = [];
    priority.forEach((type) => { const index = queue.findIndex((q, i) => !used.has(i) && q.type === type); if (index >= 0 && result.length < desired) { used.add(index); result.push(queue[index]); } });
    queue.forEach((q, i) => { if (!used.has(i) && result.length < desired) result.push(q); });
    return result.slice(0, desired).map((q) => ({ ...q, v10Mode: 'junior' }));
  }
  if (mode.id === 'teen') {
    const result = [...queue];
    for (const question of queue) {
      if (result.length >= desired) break;
      const variant = v10ChallengeVariant(question, quest); if (variant) result.push(variant);
    }
    while (result.length < desired && queue.length) result.push({ ...sample(queue), v10Challenge: true, reviewTransfer: true });
    return result.slice(0, desired).map((q) => ({ ...q, v10Mode: 'teen' }));
  }
  return queue.slice(0, desired).map((q) => ({ ...q, v10Mode: 'core' }));
};

function v10SimplifyInstruction(question) {
  if (!question) return '';
  return ({ choice: '合っているものを選ぼう。', listen: '音を聞いて選ぼう。', order: 'ことばを順番に並べよう。', voice: 'お手本を聞いて言ってみよう。' })[question.type] || '答えを選ぼう。';
}
function v10RelabelAnswers() {
  const buttons = $$('.answer-btn:not([hidden])');
  buttons.forEach((button, index) => { const key = button.querySelector('.answer-key'); if (key) key.textContent = String.fromCharCode(65 + index); });
}
function v10ReduceJuniorChoices(question) {
  if (state.v10.ageMode !== 'junior' || !question || !['choice', 'listen'].includes(question.type)) return;
  const buttons = $$('.answer-btn[data-answer]'); if (buttons.length <= 3) return;
  const wrong = buttons.filter((button) => Number(button.dataset.answer) !== Number(question.correct));
  const remove = wrong[wrong.length - 1]; remove?.remove(); v10RelabelAnswers();
}
function v10AddNarrationButton(host, text, englishText = '') {
  if (!state.v10.narration.enabled || !host || host.querySelector('.v10-read-button')) return;
  const button = document.createElement('button'); button.type = 'button'; button.className = 'v10-read-button'; button.innerHTML = `${icon('volume')}<span>読んでもらう</span>`;
  button.addEventListener('click', () => { audio.unlock(); v10SpeakJapanese(text); if (englishText) setTimeout(() => speak(englishText, .8), Math.min(4200, 700 + String(text).length * 95)); });
  host.appendChild(button);
}
function v10DecorateQuestion() {
  v10EnsureState(); if (!battle?.currentQuestion || !document.querySelector('.battle-screen')) return;
  const question = battle.currentQuestion; const inner = $('#question-inner'); if (!inner) return;
  inner.dataset.v10Mode = state.v10.ageMode;
  const instruction = inner.querySelector('.question-instruction');
  if (instruction && state.v10.ageMode === 'junior') instruction.textContent = v10SimplifyInstruction(question);
  const command = inner.querySelector('.v52-command>span'); if (command) command.innerHTML = `${icon('sword')} ${escapeHTML(v10Mode().battleCopy)}`;
  if (!inner.querySelector('.v10-question-badge')) {
    const badge = document.createElement('div'); badge.className = `v10-question-badge mode-${state.v10.ageMode}`;
    badge.innerHTML = state.v10.ageMode === 'junior' ? '<span>ミントといっしょ</span><strong>ゆっくりで大丈夫</strong>' : state.v10.ageMode === 'teen' ? '<span>CHALLENGE</span><strong>ヒントなしボーナス</strong>' : '<span>ADVENTURE</span><strong>4つの英語力を集めよう</strong>';
    const prompt = inner.querySelector('.question-prompt'); prompt?.insertAdjacentElement('beforebegin', badge);
  }
  v10ReduceJuniorChoices(question);
  if (state.v10.ageMode === 'junior') {
    const prompt = inner.querySelector('.question-prompt');
    v10AddNarrationButton(inner.querySelector('.v10-question-badge'), `${question.prompt}。${v10SimplifyInstruction(question)}`);
    const thisQuestion = question;
    setTimeout(() => { if (battle?.currentQuestion === thisQuestion && !feedbackLocked) $('#battle-hint')?.classList.add('v10-gentle-pulse'); }, 7500);
  }
  if (state.v10.ageMode === 'teen' && !inner.querySelector('.v10-timer')) {
    const timer = document.createElement('div'); timer.className = 'v10-timer'; timer.innerHTML = '<i></i><small>QUICK THINK BONUS</small>';
    inner.querySelector('.v52-question-head')?.insertAdjacentElement('afterend', timer);
  }
}
const v10BaseRenderNextBattleQuestion = renderNextBattleQuestion;
renderNextBattleQuestion = function renderNextBattleQuestionV10() { v10BaseRenderNextBattleQuestion(); setTimeout(v10DecorateQuestion, 0); };

/* ---------- cinematic battle response ---------- */
function v10FxColor(heroId) { return ({ ray: '#62dcff', emma: '#ffe28c', kai: '#7dffaf', luna: '#cc8cff' })[heroId] || '#62dcff'; }
function v10BattleImpact(correct, question) {
  if (!battle || state.settings.reducedMotion) return;
  const scene = $('#battle-scene'); const hero = $('#hero-battle'); const monster = $('#monster-wrap'); if (!scene) return;
  const heroId = (CHARACTERS[selectedCharacterId()] || CHARACTERS.ray).id;
  scene.style.setProperty('--v10-fx', v10FxColor(heroId));
  scene.classList.remove('v10-hit-correct', 'v10-hit-wrong'); void scene.offsetWidth; scene.classList.add(correct ? 'v10-hit-correct' : 'v10-hit-wrong');
  hero?.classList.remove('v10-dash', 'v10-hurt'); monster?.classList.remove('v10-recoil', 'v10-counter');
  const fx = document.createElement('div'); fx.className = `v10-impact-fx ${correct ? 'good' : 'bad'} hero-${heroId}`;
  fx.innerHTML = correct ? '<i></i><i></i><i></i><b></b>' : '<i></i><b></b>';
  scene.appendChild(fx);
  if (correct) { hero?.classList.add('v10-dash'); setTimeout(() => monster?.classList.add('v10-recoil'), 90); }
  else { monster?.classList.add('v10-counter'); setTimeout(() => hero?.classList.add('v10-hurt'), 80); }
  state.v10.metrics.battleImpacts += 1; saveState();
  setTimeout(() => { fx.remove(); scene.classList.remove('v10-hit-correct', 'v10-hit-wrong'); hero?.classList.remove('v10-dash', 'v10-hurt'); monster?.classList.remove('v10-recoil', 'v10-counter'); }, 850);
}
const v10BaseResolveBattleAnswer = resolveBattleAnswer;
resolveBattleAnswer = function resolveBattleAnswerV10(correct, meta = {}) {
  const q = battle?.currentQuestion; const mode = state.v10?.ageMode;
  /* Junior mode protects the first mistake from feeling punitive, while still
     giving feedback and scheduling a recovery question through v9. */
  let restore = null;
  if (!correct && mode === 'junior' && battle && !battle.v10GraceUsed) {
    restore = { hp: battle.playerHp, wrong: battle.wrong };
    battle.v10GraceUsed = true;
  }
  v10BaseResolveBattleAnswer(correct, meta);
  if (restore && battle) {
    const lost = Math.max(0, restore.hp - battle.playerHp); battle.playerHp = Math.min(battle.playerMaxHp, battle.playerHp + Math.ceil(lost * .65)); updateBattleHud(); saveState();
    setTimeout(() => toast('ミントが守ってくれた！ 最初のまちがいはダメージを少なくしたよ。', 'success'), 120);
  }
  v10BattleImpact(correct, q);
};
const v10BaseUseUltimateSkill = useUltimateSkill;
useUltimateSkill = function useUltimateSkillV10() {
  const scene = $('#battle-scene'); scene?.classList.add('v10-ultimate-scene');
  v10BaseUseUltimateSkill();
  setTimeout(() => scene?.classList.remove('v10-ultimate-scene'), state.settings.reducedMotion ? 100 : 1300);
};

/* ---------- Japanese narration for story / opening ---------- */
function v10DecorateNarration() {
  v10EnsureState(); if (!state.v10.narration.enabled) return;
  const opening = document.querySelector('.v85-opening-copy');
  if (opening) {
    const text = [opening.querySelector('h1')?.textContent, opening.querySelector('p')?.textContent, opening.querySelector('blockquote small')?.textContent, opening.querySelector('blockquote strong')?.textContent].filter(Boolean).join('。');
    v10AddNarrationButton(opening, text);
  }
  const dialogue = document.querySelector('.v5-dialogue-box');
  if (dialogue) {
    const text = [dialogue.querySelector('.speaker')?.textContent, dialogue.querySelector('.dialogue-text')?.textContent].filter(Boolean).join('。');
    v10AddNarrationButton(dialogue, text);
  }
  const soul = document.querySelector('.soul-scene,.v6-soul-scene,.v7-soul-scene');
  if (soul) {
    const text = [soul.querySelector('h1,h2')?.textContent, soul.querySelector('p')?.textContent, soul.querySelector('blockquote')?.textContent].filter(Boolean).join('。');
    v10AddNarrationButton(soul, text);
  }
}
const v10BaseV85OpeningFinish = v85OpeningFinish;
v85OpeningFinish = function v85OpeningFinishV10() {
  const preview = Boolean(v85OpeningRun?.preview);
  if (!preview) {
    v10EnsureState(); state.v10.return.lastWelcomeDay = todayKey(); state.v10.return.previousDay = todayKey(); saveState();
  }
  v10BaseV85OpeningFinish();
};
const v10BaseV85RenderOpeningScene = v85RenderOpeningScene;
v85RenderOpeningScene = function v85RenderOpeningSceneV10() { v10BaseV85RenderOpeningScene(); setTimeout(v10DecorateNarration, 0); };

/* ---------- returning-player scene & daily intention ---------- */
function v10HasDueReview() { try { return typeof v7DueReviews === 'function' && v7DueReviews().length > 0; } catch (_) { return false; } }
function v10ReturnCopy(daysAway) {
  if (daysAway == null || daysAway <= 1) return { title: 'おかえり。森の光が、また一つ増えた', body: '昨日の言葉が、まだ君のことを待っている。今日は何から始めよう？' };
  if (daysAway <= 3) return { title: `${daysAway}日ぶり。フロストはずっと待っていた`, body: '休んでも、これまで取り戻した言葉は消えない。続きからゆっくり始めよう。' };
  return { title: '帰ってきてくれた。それだけで冒険は続けられる', body: '連続記録は気にしなくて大丈夫。前の物語と英語を、ミントが短く思い出させてくれる。' };
}
function v10UpdateFlame(today, previous) {
  const gap = v10DaysBetween(previous, today);
  if (gap === 1) state.v10.return.currentFlame += 1;
  else if (gap == null) state.v10.return.currentFlame = 1;
  else if (gap <= 3) state.v10.return.currentFlame = Math.max(1, state.v10.return.currentFlame); /* flexible rest */
  else state.v10.return.currentFlame = 1;
  state.v10.return.longestFlame = Math.max(state.v10.return.longestFlame, state.v10.return.currentFlame);
}
function v10ShowReturnScene(onComplete) {
  v10EnsureState(); const today = todayKey(); const previous = state.v10.return.previousDay || state.v7?.lastSessionDate || null;
  const daysAway = v10DaysBetween(previous, today); const copy = v10ReturnCopy(daysAway); const hasFrost = Boolean(state.v91?.wolfName);
  v10UpdateFlame(today, previous); state.v10.return.lastWelcomeDay = today; state.v10.return.previousDay = today; state.v10.return.daysVisited += 1; state.v10.return.welcomeCount += 1; state.v10.metrics.returnScenes += 1; saveState();
  showModal(`<section class="modal v10-return-modal" role="dialog" aria-modal="true" aria-labelledby="v10-return-title">
    <div class="v10-return-art"><img class="hero" src="${(CHARACTERS[selectedCharacterId()] || CHARACTERS.ray).portrait || avatarImage()}" alt=""><img class="friend" src="${hasFrost ? 'assets/monsters/ice-wolf.webp' : 'assets/hero/v52/mint-card.webp'}" alt=""><i></i></div>
    <div class="eyebrow">WELCOME BACK · 冒険の炎 ${state.v10.return.currentFlame}</div><h2 id="v10-return-title">${escapeHTML(copy.title)}</h2><p>${escapeHTML(copy.body)}</p>
    <div class="v10-return-change"><span>今日の世界の変化</span><strong>${hasFrost ? 'フロストが町の近くまで遊びに来た' : '星明かりの森に、小さな言葉の芽が出た'}</strong></div>
    <h3>今日は、何を楽しみたい？</h3><div class="v10-goal-grid">${Object.values(V10_GOALS).map((goal) => `<button data-v10-goal="${goal.id}"><i>${goal.icon}</i><strong>${escapeHTML(goal.name)}</strong><small>${escapeHTML(goal.copy)}</small></button>`).join('')}</div>
    <button id="v10-return-start" class="btn btn-gold btn-big" disabled>${v10HasDueReview() ? '昨日の声の宝箱へ' : '今日の冒険へ'} ${icon('arrow')}</button><button id="v10-return-skip" class="btn btn-ghost">あとで決める</button>
  </section>`);
  let selected = null;
  $$('[data-v10-goal]').forEach((button) => button.addEventListener('click', () => {
    selected = button.dataset.v10Goal; $$('[data-v10-goal]').forEach((b) => b.classList.toggle('selected', b === button));
    const start = $('#v10-return-start'); if (start) start.disabled = false; audio.sfx('tap');
  }));
  const finish = (goal = null) => {
    if (goal && V10_GOALS[goal]) {
      state.v10.return.goal = goal; state.v10.return.lastGoalDay = today; state.v10.metrics.goalChoices[goal] = (state.v10.metrics.goalChoices[goal] || 0) + 1; saveState();
    }
    closeModal(); onComplete();
  };
  $('#v10-return-start')?.addEventListener('click', () => finish(selected));
  $('#v10-return-skip')?.addEventListener('click', () => finish(null));
}
const v10BaseMaybeShowLoginReview = v7MaybeShowLoginReview;
v7MaybeShowLoginReview = function v7MaybeShowLoginReviewV10(onComplete = renderHome) {
  v10EnsureState(); const today = todayKey();
  if (state.profileComplete && state.v10.return.lastWelcomeDay !== today && !new URLSearchParams(location.search).has('skipwelcome')) {
    v10ShowReturnScene(() => v10BaseMaybeShowLoginReview(onComplete)); return;
  }
  v10BaseMaybeShowLoginReview(onComplete);
};

function v10GoalProgress() {
  v10EnsureState(); const goal = state.v10.return.goal; const today = todayKey();
  if (!goal || state.v10.return.lastGoalDay !== today) return null;
  const events = (state.v85?.events || []).filter((e) => e.day === today);
  if (goal === 'story') return { value: Math.min(1, events.filter((e) => /quest_clear|comic|opening|story/.test(e.type)).length), target: 1 };
  if (goal === 'battle') return { value: Math.min(1, events.filter((e) => /battle_complete|quest_clear/.test(e.type)).length), target: 1 };
  return { value: Math.min(1, events.filter((e) => /quest_clear|battle_complete|reward|bonus_choice/.test(e.type)).length || (state.daily?.battles || 0)), target: 1 };
}
function v10ClaimGoalIfReady() {
  v10EnsureState(); const today = todayKey(); const goalId = state.v10.return.goal; const progress = v10GoalProgress();
  if (!goalId || !progress || progress.value < progress.target || state.v10.return.goalClaimedDay === today) return false;
  const goal = V10_GOALS[goalId]; const receipt = `v10-goal-${today}-${goalId}`;
  if (!state.receipts.includes(receipt)) { state.gold += goal.reward.gold; if (goal.reward.item) addItem(goal.reward.item, 1, true); state.receipts.push(receipt); }
  state.v10.return.goalClaimedDay = today; state.v10.metrics.goalClaims += 1; saveState();
  toast(`今日の目的クリア！ ${goal.reward.gold}Gと${ITEMS[goal.reward.item]?.name || 'ごほうび'}を獲得`, 'success'); confetti(30); audio.sfx('reward'); return true;
}
const v10BaseApplyQuestCompletion = applyQuestCompletion;
applyQuestCompletion = function applyQuestCompletionV10(reward) { v10BaseApplyQuestCompletion(reward); setTimeout(v10ClaimGoalIfReady, 50); };

/* ---------- home goal card ---------- */
const v10BaseRenderHome = renderHome;
renderHome = function renderHomeV10() {
  v10EnsureState(); v10BaseRenderHome(); v10ClaimGoalIfReady();
  const content = document.querySelector('.home-content, .v61-home-content, .v5-home-content'); if (!content || content.querySelector('.v10-goal-card')) return;
  const mode = v10Mode(); const goal = state.v10.return.lastGoalDay === todayKey() ? V10_GOALS[state.v10.return.goal] : null; const progress = v10GoalProgress();
  const card = document.createElement('section'); card.className = 'panel v10-goal-card';
  card.innerHTML = `<div class="v10-goal-mode"><i>${mode.icon}</i><div><small>PLAY STYLE</small><strong>${escapeHTML(mode.name)} · ${mode.ages}</strong></div></div>${goal ? `<div class="v10-goal-today"><span>今日の目的</span><strong>${goal.icon} ${escapeHTML(goal.name)}</strong><small>${progress?.value ? '達成！ ごほうびを受け取れます。' : escapeHTML(goal.copy)}</small><i><b style="width:${progress?.value ? 100 : 12}%"></b></i></div>` : `<div class="v10-goal-today"><span>今日の目的</span><strong>好きな遊び方で進もう</strong><small>次回ログイン時に、物語・バトル・宝探しから選べます。</small></div>`}`;
  const chapter = content.querySelector('.v8-chapter-focus'); if (chapter?.parentNode) chapter.parentNode.insertBefore(card, chapter); else content.prepend(card);
};

/* ---------- parent evidence ---------- */
const v10BaseParentReport = v85RenderParentReport;
v85RenderParentReport = function v85RenderParentReportV10() {
  v10EnsureState(); v10BaseParentReport();
  const hero = document.querySelector('.v85-report-hero'); if (!hero || document.querySelector('.v10-parent-proof')) return;
  const events = (state.v85?.events || []).filter((event) => Number(event.at) >= Date.now() - 7 * V10_DAY_MS);
  const delayed = events.filter((event) => event.type === 'answer' && event.correct && event.delayed).length + (state.v7?.reviewHistory || []).filter((r) => r.date && v10DaysBetween(r.date, todayKey()) <= 7).length;
  const transfer = events.filter((event) => event.type === 'answer' && event.correct && event.dimension === 'transfer').length;
  const speaking = events.filter((event) => event.type === 'answer' && event.dimension === 'speaking').length + (state.v7?.reviewHistory || []).filter((r) => r.speaking).length;
  const section = document.createElement('section'); section.className = 'panel v10-parent-proof';
  section.innerHTML = `<div><div class="eyebrow">WHY IT MATTERS</div><h2>「遊んだ時間」ではなく、使える英語の証拠</h2><p>同じ問題の正答数だけでなく、時間を空けて思い出したか、別の場面で使えたか、声で伝えたかを分けて見ます。</p></div><div class="v10-proof-grid"><article><strong>${delayed}</strong><span>時間を空けて成功</span></article><article><strong>${transfer}</strong><span>別場面で応用</span></article><article><strong>${speaking}</strong><span>声で挑戦</span></article><article><strong>${state.v10.return.daysVisited}</strong><span>自分から戻った日</span></article></div><footer><span>${v10ModeLabel()}</span><small>この版は広告・有料API・アイテム課金を使いません。</small></footer>`;
  hero.insertAdjacentElement('afterend', section);
};

/* ---------- DOM decoration / debug ---------- */
function v10DecorateCurrentScreen() {
  v10EnsureState(); v10DecorateNarration();
  if (document.querySelector('.battle-screen')) v10DecorateQuestion();
}
function v10Debug() {
  if (!(window.__EL_DEBUG__ || window.__EL_TEST__ || new URLSearchParams(location.search).has('test'))) return;
  window.EL_V10 = {
    version: V10_VERSION,
    state: () => JSON.parse(JSON.stringify(state.v10)),
    setMode(id = 'core') { if (!V10_MODES[id]) return false; state.v10.ageMode = id; if (id === 'junior') state.v10.narration.enabled = true; v10ApplyAgeMode(); saveState(); return true; },
    welcome() { state.v10.return.lastWelcomeDay = null; saveState(); v10ShowReturnScene(renderHome); return true; },
    goal(id = 'story') { if (!V10_GOALS[id]) return false; state.v10.return.goal = id; state.v10.return.lastGoalDay = todayKey(); saveState(); return true; },
    claimGoal: v10ClaimGoalIfReady,
    decorate: v10DecorateCurrentScreen
  };
}
window.addEventListener('DOMContentLoaded', () => {
  v10EnsureState(); document.documentElement.dataset.elVersion = V10_VERSION;
  const app = $('#app'); if (app && 'MutationObserver' in window) new MutationObserver(() => setTimeout(v10DecorateCurrentScreen, 0)).observe(app, { childList: true, subtree: true });
  setTimeout(v10Debug, 0);
});
