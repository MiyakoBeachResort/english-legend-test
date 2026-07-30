'use strict';

/* =========================================================
   English Legends 9.0 — Wordcraft Battle & Return Loop
   - 4つの英語ルーンを集める「ことばの連鎖」
   - 誤答を別形式で戻すリカバリー出題
   - 子どもが選べるクリアボーナス
   - 今日の伝説ミッション
   - 翌日への期待を残すセッション終了演出
   ========================================================= */

const V9_VERSION = '9.1.0';
const V9_RUNE_DEFS = {
  meaning:   { label: '意味', short: '意味', icon: '◇', copy: '場面から意味をつかむ' },
  listening: { label: '音', short: '音', icon: '◉', copy: '英語の音を聞き分ける' },
  building:  { label: '文', short: '文', icon: '▤', copy: '単語をつないで文を作る' },
  speaking:  { label: '声', short: '声', icon: '✦', copy: '自分の声で言葉を届ける' }
};
const V9_RUNE_ORDER = ['meaning', 'listening', 'building', 'speaking'];
const V9_DAILY_REWARD = { gold: 55, item: 'lumenCrystal' };

function v9EnsureState() {
  state.v9 ||= {};
  state.v9.bonusChoices ||= {};
  state.v9.totalWordBursts = Number(state.v9.totalWordBursts) || 0;
  state.v9.totalRecoveries = Number(state.v9.totalRecoveries) || 0;
  state.v9.sessions = Array.isArray(state.v9.sessions) ? state.v9.sessions : [];
  const today = todayKey();
  if (!state.v9.daily || state.v9.daily.date !== today) {
    state.v9.daily = {
      date: today,
      dimensions: {},
      correct: 0,
      questClears: 0,
      recoveries: 0,
      claimed: false,
      notified: false
    };
  }
}

function v9Track(type, data = {}) {
  v9EnsureState();
  if (typeof v85Track === 'function') return v85Track(`v9_${type}`, data);
  return null;
}

function v9QuestionDimension(question) {
  const base = typeof v85QuestionDimension === 'function' ? v85QuestionDimension(question) : question?.type;
  if (base === 'listening') return 'listening';
  if (base === 'building') return 'building';
  if (base === 'speaking') return 'speaking';
  return 'meaning';
}

function v9EnsureBattleState() {
  if (!battle) return null;
  battle.v9 ||= {
    runes: { meaning: false, listening: false, building: false, speaking: false },
    newRune: null,
    pendingWordBurst: false,
    pendingNameRestore: false,
    wordBurstUsed: false,
    nameRestored: false,
    wordBursts: 0,
    recoveryKeys: [],
    lastRecovery: false
  };
  return battle.v9;
}

function v9RuneCount() {
  const run = v9EnsureBattleState();
  return run ? V9_RUNE_ORDER.filter((id) => run.runes[id]).length : 0;
}

function v9RuneHTML() {
  const run = v9EnsureBattleState();
  const current = v9QuestionDimension(battle?.currentQuestion);
  return V9_RUNE_ORDER.map((id) => {
    const def = V9_RUNE_DEFS[id];
    return `<span class="v9-rune ${run?.runes?.[id] ? 'lit' : ''} ${current === id ? 'current' : ''}" data-v9-rune="${id}"><i>${def.icon}</i><b>${def.short}</b></span>`;
  }).join('');
}

function v9UpdateRuneHud() {
  if (!battle) return;
  const host = $('#v9-runes');
  if (host) host.innerHTML = v9RuneHTML();
  const count = v9RuneCount();
  const status = $('#v9-chain-status');
  if (status) status.textContent = battle.v9?.nameRestored ? '名前が戻った' : count >= 4 ? '真名の力が目覚めた' : count >= 3 ? 'ことばの連鎖 READY' : `${count}/4 の力`;
  document.querySelector('.v9-rune-chain')?.classList.toggle('ready', count >= 3);
  document.querySelector('.v9-rune-chain')?.classList.toggle('complete', count >= 4);
}

function v9QuestionModeCopy(question) {
  const id = v9QuestionDimension(question);
  const def = V9_RUNE_DEFS[id];
  const acquired = Boolean(battle?.v9?.runes?.[id]);
  return `<div class="v9-question-mode ${acquired ? 'known' : 'new'}"><span>${def.icon}</span><div><small>${acquired ? 'もう一度使う力' : '新しい英語の力'}</small><strong>${def.copy}</strong></div></div>`;
}

function v9DecorateBattle() {
  if (!battle || !document.querySelector('.battle-screen')) return;
  v9EnsureBattleState();
  const questionPanel = document.querySelector('.v52-question-panel');
  if (questionPanel && !document.querySelector('.v9-rune-chain')) {
    const chain = document.createElement('section');
    chain.className = 'v9-rune-chain';
    chain.setAttribute('aria-label', 'ことばの連鎖');
    chain.innerHTML = `<div class="v9-chain-title"><small>WORD CHAIN</small><strong id="v9-chain-status">0/4 の力</strong></div><div id="v9-runes" class="v9-runes">${v9RuneHTML()}</div>`;
    questionPanel.insertBefore(chain, questionPanel.firstChild);
  }
  const inner = $('#question-inner');
  if (inner && battle.currentQuestion && !inner.querySelector('.v9-question-mode')) {
    const prompt = inner.querySelector('.question-prompt');
    if (prompt) prompt.insertAdjacentHTML('beforebegin', v9QuestionModeCopy(battle.currentQuestion));
  }
  v9UpdateRuneHud();
}

function v9ScrambleSentence(target) {
  const words = String(target || '').trim().split(/\s+/).filter(Boolean);
  if (words.length < 3) return target;
  const copy = [...words];
  [copy[0], copy[1]] = [copy[1], copy[0]];
  return copy.join(' ');
}

function v9CreateRecoveryQuestion(question) {
  if (!question || question.v9Recovery) return null;
  const common = {
    topicId: question.topicId || battle?.quest?.topicId,
    review: true,
    reviewTransfer: true,
    v9Recovery: true,
    v8Stage: '言い直して力に変える',
    explain: question.explain || '形を変えて、もう一度思い出せたね。'
  };
  if (question.type === 'voice' && question.target) {
    return { ...common, type: 'order', prompt: 'さっきの言葉を、正しい順番に戻そう。', words: question.target.split(/\s+/), target: question.target };
  }
  if (question.type === 'order' && question.target) {
    const target = question.target;
    return { ...common, type: 'choice', prompt: '同じ意味になる正しい英文はどれ？', answers: [target, v9ScrambleSentence(target), target.replace(/\bis\b/i, 'are'), target.replace(/\bThis\b/i, 'That')], correct: 0 };
  }
  if (question.type === 'listen') {
    return { ...common, type: 'choice', prompt: 'さっき聞いた英文の意味を、別の場面でもう一度選ぼう。', answers: [...question.answers], correct: question.correct };
  }
  if (question.type === 'choice') {
    const correctText = question.answers?.[question.correct];
    if (correctText && /^[A-Za-z][A-Za-z\s'.!?-]+$/.test(correctText) && correctText.trim().split(/\s+/).length >= 3) {
      return { ...common, type: 'order', prompt: '正しい英文を、自分の手で組み立てよう。', words: correctText.split(/\s+/), target: correctText };
    }
    const entries = (question.answers || []).map((answer, index) => ({ answer, correct: index === question.correct }));
    const shuffled = shuffle(entries);
    return { ...common, type: 'choice', prompt: `場面を変えてもう一度。${question.prompt || ''}`, answers: shuffled.map((entry) => entry.answer), correct: shuffled.findIndex((entry) => entry.correct) };
  }
  return null;
}

function v9InsertRecovery(question) {
  const run = v9EnsureBattleState();
  if (!run || !question) return false;
  const key = typeof v85QuestionKey === 'function' ? v85QuestionKey(question) : `${question.type}|${question.prompt}`;
  if (run.recoveryKeys.includes(key)) return false;
  const recovery = v9CreateRecoveryQuestion(question);
  if (!recovery) return false;
  run.recoveryKeys.push(key);
  const index = Math.min(battle.queue.length, battle.round + 2);
  battle.queue.splice(index, 0, recovery);
  run.lastRecovery = true;
  v9Track('recovery_scheduled', { questId: battle.quest.id, topicId: recovery.topicId, fromType: question.type, toType: recovery.type });
  return true;
}

function v9RecordDailyAnswer(question, correct) {
  v9EnsureState();
  const daily = state.v9.daily;
  const dimension = v9QuestionDimension(question);
  if (correct) {
    daily.correct += 1;
    daily.dimensions[dimension] = true;
    if (question?.v9Recovery) {
      daily.recoveries += 1;
      state.v9.totalRecoveries += 1;
      v9Track('recovery_success', { questId: battle?.quest?.id, topicId: question.topicId, dimension });
    }
  }
  v9MaybeNotifyDailyComplete();
}

function v9DailyData() {
  v9EnsureState();
  const daily = state.v9.daily;
  const dimensions = Object.keys(daily.dimensions).filter((id) => daily.dimensions[id]).length;
  const complete = dimensions >= 3 && daily.correct >= 6 && daily.questClears >= 1;
  return { daily, dimensions, complete };
}

function v9MaybeNotifyDailyComplete() {
  const data = v9DailyData();
  if (data.complete && !data.daily.notified) {
    data.daily.notified = true;
    saveState();
    toast('今日の伝説ミッション達成！ 町でごほうびを受け取れるよ。', 'success');
    audio.sfx('level');
    v9Track('daily_complete');
  }
}

function v9ClaimDailyReward() {
  const data = v9DailyData();
  if (!data.complete || data.daily.claimed) return;
  state.gold += V9_DAILY_REWARD.gold;
  addItem(V9_DAILY_REWARD.item, 1);
  data.daily.claimed = true;
  saveState();
  audio.sfx('receive');
  confetti(45);
  toast('55ゴールドと光の石を受け取った！', 'success');
  v9Track('daily_reward_claimed', V9_DAILY_REWARD);
  renderHome();
}

function v9DailyCardHTML() {
  const { daily, dimensions, complete } = v9DailyData();
  const preference = ({ story: '物語好き', explore: '探索好き', battle: 'バトル好き', collect: '集めるのが好き' })[state.v85?.childPulse?.choice] || '今日の冒険者';
  return `<section class="panel v9-daily-legend ${complete ? 'complete' : ''} ${daily.claimed ? 'claimed' : ''}">
    <div class="v9-daily-head"><div><div class="eyebrow">TODAY'S LEGEND · ${preference}</div><h2>3つの英語の力を使って、冒険を1つ進めよう</h2></div><span>${daily.claimed ? '受取済み' : complete ? '達成！' : '挑戦中'}</span></div>
    <div class="v9-daily-goals">
      <div class="${dimensions >= 3 ? 'done' : ''}"><b>${Math.min(3, dimensions)}/3</b><span>違う力を使う</span></div>
      <div class="${daily.correct >= 6 ? 'done' : ''}"><b>${Math.min(6, daily.correct)}/6</b><span>英語を正解する</span></div>
      <div class="${daily.questClears >= 1 ? 'done' : ''}"><b>${Math.min(1, daily.questClears)}/1</b><span>冒険をクリアする</span></div>
    </div>
    <div class="v9-daily-footer"><p>${daily.claimed ? '今日の努力は、光の石としてバッグに残った。' : complete ? 'ごほうび：55ゴールド＋光の石' : '同じ問題を連打せず、意味・音・文・声を組み合わせます。'}</p>${complete && !daily.claimed ? '<button id="v9-claim-daily" class="btn btn-gold">ごほうびを受け取る</button>' : ''}</div>
  </section>`;
}

function v9BattlePraise(question) {
  const dimension = v9QuestionDimension(question);
  const def = V9_RUNE_DEFS[dimension];
  if (question?.v9Recovery) return '一度まちがえた内容を、別の形で自分の力にできた。これが本当の上達だ。';
  if (battle?.v9?.newRune === dimension) return `${def.label}のルーンが目覚めた。${def.copy}力が仲間に加わった。`;
  return ({
    meaning: '言葉だけでなく、場面と意味を結びつけられた。',
    listening: '文字を見なくても、英語の音から意味をつかめた。',
    building: '単語を思い出し、正しい語順で文にできた。',
    speaking: '覚えた英語を、自分の声で外へ届けられた。'
  })[dimension];
}

function v9ShowBattleBurst(kind, dimension) {
  const scene = $('#battle-scene');
  if (!scene || state.settings.reducedMotion) return;
  const hero = CHARACTERS[selectedCharacterId()];
  const node = document.createElement('div');
  node.className = `v9-burst-cinematic ${kind}`;
  node.innerHTML = `<div class="v9-burst-light"></div><img src="${hero.cutinMobile || hero.cutin || hero.card}" alt=""><div><small>${kind === 'name' ? 'TRUE NAME RESTORED' : 'WORD CHAIN'}</small><strong>${kind === 'name' ? '名前を呼び戻す' : 'ことばの連鎖'}</strong><span>${kind === 'name' ? '4つの英語の力が、凍った心へ届いた。' : `${V9_RUNE_DEFS[dimension]?.label || '英語'}の力が仲間とつながった。`}</span></div></div>`;
  scene.appendChild(node);
  setTimeout(() => node.classList.add('show'), 20);
  setTimeout(() => node.remove(), kind === 'name' ? 2200 : 1500);
}

function v9PlayNameRestoration(onComplete) {
  const host = $('#battle-scene') || $('#app');
  if (!host) { onComplete?.(); return; }
  const node = document.createElement('div');
  node.className = 'v9-name-restoration';
  node.innerHTML = `<div class="v9-name-bg"></div><img class="v9-name-wolf" src="assets/monsters/ice-wolf.webp" alt="氷のオオカミ"><div class="v9-name-copy"><small>THE NAME RETURNS</small><h2>「ぼくの名前を、覚えていて」</h2><p>君が集めた意味・音・文・声の力が、氷の中に閉じ込められた本当の名前へ届いた。</p><strong>FROST — 氷のオオカミ</strong></div></div>`;
  host.appendChild(node);
  audio.sfx('level');
  vibrate([40, 35, 80, 35, 140]);
  setTimeout(() => node.classList.add('show'), 30);
  setTimeout(() => { node.classList.add('finish'); }, state.settings.reducedMotion ? 100 : 1700);
  setTimeout(() => { node.remove(); onComplete?.(); }, state.settings.reducedMotion ? 180 : 2600);
}

/* ---------- battle wrappers ---------- */
const v9BaseStartBattle = startBattle;
startBattle = function startBattleV9(questId) {
  v9EnsureState();
  v9BaseStartBattle(questId);
  if (battle) {
    v9EnsureBattleState();
    v9Track('battle_start', { questId: battle.quest.id, boss: battle.quest.isBoss });
    v9DecorateBattle();
  }
};

const v9BaseRenderBattleShell = renderBattleShell;
renderBattleShell = function renderBattleShellV9() {
  v9EnsureBattleState();
  v9BaseRenderBattleShell();
  v9DecorateBattle();
};

const v9BaseRenderNextBattleQuestion = renderNextBattleQuestion;
renderNextBattleQuestion = function renderNextBattleQuestionV9() {
  v9EnsureBattleState();
  v9BaseRenderNextBattleQuestion();
  v9DecorateBattle();
};

const v9BaseUpdateBattleHud = updateBattleHud;
updateBattleHud = function updateBattleHudV9() {
  v9BaseUpdateBattleHud();
  v9UpdateRuneHud();
};

const v9BaseResolveBattleAnswer = resolveBattleAnswer;
resolveBattleAnswer = function resolveBattleAnswerV9(correct, meta = {}) {
  const question = battle?.currentQuestion ? { ...battle.currentQuestion } : null;
  const run = v9EnsureBattleState();
  if (!question || !run) { v9BaseResolveBattleAnswer(correct, meta); return; }
  run.newRune = null;
  run.pendingWordBurst = false;
  run.pendingNameRestore = false;
  run.lastRecovery = Boolean(question.v9Recovery);
  const dimension = v9QuestionDimension(question);
  if (correct) {
    if (!run.runes[dimension]) {
      run.runes[dimension] = true;
      run.newRune = dimension;
    }
    const count = v9RuneCount();
    if (count >= 3 && !run.wordBurstUsed) {
      run.wordBurstUsed = true;
      run.pendingWordBurst = true;
    }
    if (battle.quest.id === 4 && count >= 4 && battle.round >= 5 && !run.nameRestored) {
      run.pendingNameRestore = true;
      run.pendingWordBurst = false;
    }
  } else {
    v9InsertRecovery(question);
  }
  v9RecordDailyAnswer(question, correct);
  v9BaseResolveBattleAnswer(correct, meta);
  saveState();
};

const v9BaseShowBattleFeedback = showBattleFeedback;
showBattleFeedback = function showBattleFeedbackV9(correct, question, defeated, playerDefeated) {
  const run = v9EnsureBattleState();
  let special = null;
  if (correct && !playerDefeated && run?.pendingNameRestore) {
    const extra = battle.enemyHp;
    battle.enemyHp = 0;
    battle.lastDamage = (battle.lastDamage || 0) + extra;
    battle.lastGrade = 'TRUE NAME!';
    run.nameRestored = true;
    run.pendingNameRestore = false;
    run.wordBursts += 1;
    state.v9.totalWordBursts += 1;
    special = 'name';
    defeated = true;
    updateBattleHud();
    v9ShowBattleBurst('name', v9QuestionDimension(question));
    v9Track('name_restored', { questId: battle.quest.id, runes: v9RuneCount() });
  } else if (correct && !playerDefeated && run?.pendingWordBurst) {
    const bonus = Math.max(12, Math.round(battle.maxHp * (battle.quest.isBoss ? 0.06 : 0.09)));
    battle.enemyHp = Math.max(0, battle.enemyHp - bonus);
    battle.lastDamage = (battle.lastDamage || 0) + bonus;
    battle.lastGrade = 'WORD CHAIN!';
    run.pendingWordBurst = false;
    run.wordBursts += 1;
    state.v9.totalWordBursts += 1;
    special = 'chain';
    defeated = battle.enemyHp <= 0;
    updateBattleHud();
    showDamage(bonus, true);
    audio.sfx('ultimate');
    screenFlash('#f9dc6b44');
    v9ShowBattleBurst('chain', v9QuestionDimension(question));
    v9Track('word_chain', { questId: battle.quest.id, runes: v9RuneCount(), bonus });
  }
  v9BaseShowBattleFeedback(correct, question, defeated, playerDefeated);
  const copy = document.querySelector('.v52-feedback-copy');
  if (copy) {
    const note = document.createElement('div');
    note.className = `v9-feedback-note ${correct ? 'good' : 'retry'}`;
    note.innerHTML = correct
      ? `<b>${special === 'name' ? '4つの力がそろい、本当の名前へ届いた。' : special === 'chain' ? '3つの英語の力がつながり、追加攻撃が発動した。' : escapeHTML(v9BattlePraise(question))}</b>${run?.newRune ? `<span>${V9_RUNE_DEFS[run.newRune].icon} ${V9_RUNE_DEFS[run.newRune].label}のルーンを獲得</span>` : ''}`
      : `<b>この内容は、少しあとに別の形でもう一度現れる。</b><span>答えを覚えるのではなく、考え方を使い直そう。</span>`;
    copy.appendChild(note);
  }
  v9UpdateRuneHud();
  if (special === 'name') {
    const oldButton = $('#feedback-next');
    if (oldButton) {
      const button = oldButton.cloneNode(true);
      button.innerHTML = `本当の名前を返す ${icon('spark')}`;
      oldButton.replaceWith(button);
      button.addEventListener('click', () => {
        $('#battle-feedback-host').innerHTML = '';
        v9PlayNameRestoration(() => finishBattle());
      });
    }
  }
};

const v9BaseFinishBattle = finishBattle;
finishBattle = function finishBattleV9() {
  const summary = battle ? { questId: battle.quest.id, runes: v9RuneCount(), wordBursts: battle.v9?.wordBursts || 0, recoveries: battle.v9?.recoveryKeys?.length || 0 } : null;
  v9BaseFinishBattle();
  if (summary && state.pendingReward) {
    state.pendingReward.v9 = summary;
    v9Track('battle_complete', summary);
    saveState();
  }
};

/* ---------- quest progress / reward choices ---------- */
const v9BaseApplyQuestCompletion = applyQuestCompletion;
applyQuestCompletion = function applyQuestCompletionV9(reward) {
  const already = Boolean(state.completedQuests?.[reward.questId]);
  v9BaseApplyQuestCompletion(reward);
  v9EnsureState();
  if (!already) state.v9.daily.questClears += 1;
  v9Track('quest_clear', { questId: reward.questId, stars: reward.stars, rank: reward.rank || null });
  v9MaybeNotifyDailyComplete();
  saveState();
};

function v9RewardChoicesForQuest(questId) {
  const choices = {
    1: ['crimsonPotion', 'lumenCrystal', 'windTonic'],
    2: ['crimsonPotion', 'forestKey', 'lumenCrystal'],
    3: ['whiteTonic', 'windTonic', 'lumenCrystal']
  };
  return choices[questId] || [];
}

function v9RecommendedReward(ids) {
  if (ids.includes('crimsonPotion') && (state.inventory.crimsonPotion || 0) < 2) return 'crimsonPotion';
  return ids.includes('lumenCrystal') ? 'lumenCrystal' : ids[0];
}

function v9DecorateVictory() {
  const screen = document.querySelector('.victory-screen');
  const reward = state.pendingReward;
  if (!screen || !reward?.claimed || reward.questId > 3 || screen.querySelector('.v9-bonus-choice')) return;
  const ids = v9RewardChoicesForQuest(reward.questId);
  if (!ids.length) return;
  v9EnsureState();
  const receipt = reward.receiptId;
  const selected = state.v9.bonusChoices[receipt] || null;
  const recommended = v9RecommendedReward(ids);
  const section = document.createElement('section');
  section.className = `v9-bonus-choice ${selected ? 'selected' : ''}`;
  section.innerHTML = `<div class="eyebrow">YOUR CHOICE</div><h2>冒険ボーナスを1つ選べる</h2><p>強さだけでなく、「次に何をしたいか」で選ぼう。</p><div class="v9-bonus-grid">${ids.map((id) => {
    const itemData = ITEMS[id];
    return `<button data-v9-bonus="${id}" class="${selected === id ? 'chosen' : ''}" ${selected ? 'disabled' : ''}><span>${id === recommended ? 'ミントのおすすめ' : itemTypeLabel(itemData.type)}</span><img src="${itemData.image}" alt=""><strong>${escapeHTML(itemData.name)}</strong><small>${escapeHTML(itemData.desc)}</small></button>`;
  }).join('')}</div><div id="v9-bonus-status">${selected ? `${escapeHTML(ITEMS[selected].name)}を選びました。` : '選ばずに町へ戻ることもできます。'}</div>`;
  const next = $('#victory-next');
  next?.parentNode?.insertBefore(section, next);
  $$('[data-v9-bonus]', section).forEach((button) => button.addEventListener('click', () => {
    if (state.v9.bonusChoices[receipt]) return;
    const id = button.dataset.v9Bonus;
    addItem(id, 1);
    state.v9.bonusChoices[receipt] = id;
    saveState();
    audio.sfx('receive');
    confetti(28);
    v9Track('bonus_choice', { questId: reward.questId, itemId: id });
    toast(`${ITEMS[id].name}を選んだ！`, 'success');
    section.remove();
    v9DecorateVictory();
  }));
}

/* ---------- home / parent / ending ritual ---------- */
const v9BaseRenderHome = renderHome;
renderHome = function renderHomeV9() {
  v9EnsureState();
  v9BaseRenderHome();
  const content = document.querySelector('.home-content, .v61-home-content, .v5-home-content');
  if (!content || content.querySelector('.v9-daily-legend')) return;
  const holder = document.createElement('div');
  holder.innerHTML = v9DailyCardHTML();
  const card = holder.firstElementChild;
  const chapter = content.querySelector('.v8-chapter-focus');
  const memory = content.querySelector('.v7-memory-dashboard');
  const reference = chapter || memory || content.firstElementChild;
  if (reference?.parentNode) reference.parentNode.insertBefore(card, reference.nextSibling); else content.prepend(card);
  $('#v9-claim-daily')?.addEventListener('click', v9ClaimDailyReward);
};

const v9BaseParentReport = v85RenderParentReport;
v85RenderParentReport = function v85RenderParentReportV9() {
  v9EnsureState();
  v9BaseParentReport();
  const hero = document.querySelector('.v85-report-hero');
  if (!hero || document.querySelector('.v9-parent-evidence')) return;
  const week = (state.v85?.events || []).filter((event) => Number(event.at) >= Date.now() - 7 * 86400000);
  const dimensions = new Set(week.filter((event) => event.type === 'answer' && event.correct).map((event) => event.dimension).filter(Boolean));
  const recoveries = week.filter((event) => event.type === 'v9_recovery_success').length;
  const chains = week.filter((event) => event.type === 'v9_word_chain').length;
  const section = document.createElement('section');
  section.className = 'panel v9-parent-evidence';
  section.innerHTML = `<div><div class="eyebrow">LEARNING EVIDENCE</div><h2>同じ英語を、違う角度から思い出せたか</h2><p>正答数だけではなく、音・意味・文・声を組み合わせ、間違えた内容を別形式で取り戻した回数を見ます。</p></div><div class="v9-evidence-grid"><div><strong>${dimensions.size}</strong><span>使った学習の角度</span></div><div><strong>${recoveries}</strong><span>間違いからの立て直し</span></div><div><strong>${chains}</strong><span>ことばの連鎖</span></div><div><strong>${state.v9.totalRecoveries}</strong><span>累計リカバリー</span></div></div>`;
  hero.insertAdjacentElement('afterend', section);
};

function v9SessionStats() {
  v9EnsureState();
  const today = todayKey();
  const events = (state.v85?.events || []).filter((event) => event.day === today);
  const answers = events.filter((event) => event.type === 'answer');
  const correct = answers.filter((event) => event.correct).length;
  const dimensions = new Set(answers.filter((event) => event.correct).map((event) => event.dimension).filter(Boolean));
  return { answers: answers.length, correct, dimensions: dimensions.size, questClears: state.v9.daily.questClears, recoveries: state.v9.daily.recoveries };
}

const v9BaseExitRitual = v7ShowExitRitual;
v7ShowExitRitual = function v7ShowExitRitualV9() {
  v9EnsureState();
  const anchor = v7ChooseExitAnchor();
  const stats = v9SessionStats();
  const next = nextQuest();
  showModal(`<section class="modal v9-exit-modal" role="dialog" aria-modal="true" aria-labelledby="v9-exit-title">
    <div class="v9-exit-hero"><img src="assets/hero/v52/mint-card.webp" alt="ミント"><div><small>TODAY'S ADVENTURE</small><strong>今日の冒険は、明日の力になる</strong></div></div>
    <h2 id="v9-exit-title">今日できるようになったこと</h2>
    <div class="v9-session-grid"><div><b>${stats.correct}</b><span>英語が伝わった</span></div><div><b>${stats.dimensions}</b><span>違う力を使った</span></div><div><b>${stats.recoveries}</b><span>言い直して成功</span></div></div>
    <div class="v9-exit-phrase"><small>明日の声の宝箱</small><strong>${escapeHTML(anchor.phrase)}</strong><span>${escapeHTML(anchor.meaning)}</span><button id="v9-exit-listen" class="btn btn-ghost">${icon('volume')} 音を聞く</button></div>
    <div class="v9-tomorrow-tease"><small>NEXT ADVENTURE</small><strong>${escapeHTML(next.name)}</strong><span>この言葉を覚えていれば、次の冒険で小さな近道が開く。</span></div>
    <div class="modal-actions"><button id="v9-exit-cancel" class="btn btn-ghost">まだ遊ぶ</button><button id="v9-exit-save" class="btn btn-gold btn-big">言葉を明日に残す ${icon('spark')}</button></div>
  </section>`);
  $('#v9-exit-listen')?.addEventListener('click', () => speak(anchor.phrase, .8));
  $('#v9-exit-cancel')?.addEventListener('click', closeModal);
  $('#v9-exit-save')?.addEventListener('click', () => {
    const review = v7ScheduleReview(anchor.topicId, null, v7TomorrowKey());
    state.v7.lastExitPhrase = { reviewId: review.id, date: todayKey(), phrase: review.phrase };
    state.v7.lastSessionDate = todayKey();
    state.v9.sessions.push({ at: Date.now(), ...stats, phrase: review.phrase });
    state.v9.sessions = state.v9.sessions.slice(-60);
    saveState();
    v9Track('session_end', { ...stats, phrase: review.phrase });
    audio.sfx('reward');
    playSoulSequence([{ kicker: 'また明日', title: '言葉の光は、次の冒険へ', body: `${stats.dimensions}つの英語の力を使った今日の記憶が、光の結晶になった。`, art: 'assets/hero/v52/mint-card.webp', speaker: 'ミント', quote: `${review.phrase} 次は、この言葉で宝箱を開けよう！`, tone: 'mint', action: '冒険を終える' }], () => renderTitle());
  });
};

const v9BaseRenderTitle = renderTitle;
renderTitle = function renderTitleV9() {
  v9EnsureState();
  v9BaseRenderTitle();
  document.title = 'English Legends 9.1 — ことばの連鎖';
  const version = document.querySelector('.title-version');
  if (version) version.textContent = `VER. ${V9_VERSION}`;
  const eyebrow = document.querySelector('.title-content .eyebrow');
  if (eyebrow) eyebrow.textContent = '第1章・ことばの連鎖版';
};

function v9DecorateCurrentScreen() {
  if (document.querySelector('.battle-screen')) v9DecorateBattle();
  if (document.querySelector('.victory-screen')) v9DecorateVictory();
}

function v9ExtendDebugApi() {
  window.EL_V9 = {
    version: V9_VERSION,
    state: () => JSON.parse(JSON.stringify(state.v9)),
    daily: () => v9DailyData(),
    fillDaily() {
      v9EnsureState();
      state.v9.daily.dimensions = { meaning: true, listening: true, building: true };
      state.v9.daily.correct = 6;
      state.v9.daily.questClears = 1;
      saveState();
      return v9DailyData();
    },
    claimDaily: v9ClaimDailyReward,
    decorateVictory: v9DecorateVictory,
    parentReport: v85RenderParentReport,
    showExit: v7ShowExitRitual,
    runes: () => battle ? JSON.parse(JSON.stringify(battle.v9)) : null
  };
  if (window.EL_V7) window.EL_V7.showExit = v7ShowExitRitual;
}

window.addEventListener('DOMContentLoaded', () => {
  v9EnsureState();
  document.documentElement.dataset.elVersion = V9_VERSION;
  const appRoot = $('#app');
  if (appRoot && 'MutationObserver' in window) {
    const observer = new MutationObserver(() => setTimeout(v9DecorateCurrentScreen, 0));
    observer.observe(appRoot, { childList: true, subtree: true });
  }
  v9Track('app_open', { version: V9_VERSION });
  setTimeout(v9ExtendDebugApi, 0);
});
