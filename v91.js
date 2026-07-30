'use strict';

/* =========================================================
   English Legends 9.1 — Choice & Character
   ことばの連鎖に「主人公らしさ」「最後の選択」「意味のある報酬」を追加
   ========================================================= */

const V91_VERSION = '9.1.0';

if (!ITEMS.wolfCharm) {
  ITEMS.wolfCharm = item('wolfCharm','オオカミのお守り','charm','epic','assets/items/charm-wolf.svg','フロストとの友情のしるし。守りと魔法が少し上がる。',{ defense: 4, magic: 4 });
}

const V91_HERO_LINES = {
  ray: { color:'#68d7ff', correct:['いいぞ、その調子！','道はぼくが切り開く！','言葉の光を、剣へ！'], wrong:'まだ終わってない。次で取り戻そう。' },
  emma:{ color:'#ffe18a', correct:['仲間を守る言葉だね。','落ち着けば、きっと分かる。','光の盾が強くなったよ。'], wrong:'大丈夫。ゆっくり考え直そう。' },
  kai: { color:'#7befa7', correct:['違いを見つけた。そこだ！','弱点が見えたよ。','答えは、もう分かってる。'], wrong:'手がかりは残ってる。もう一度見よう。' },
  luna:{ color:'#d5a1ff', correct:['言葉が星になっていく！','この光、忘れないで。','星の魔法が目を覚ましたよ。'], wrong:'まちがいも、次の魔法の材料だよ。' }
};

const V91_BOSS_REWARDS = {
  bond:{ id:'bond', name:'オオカミのお守り', copy:'守りと魔法が少し上がる', image:'assets/items/charm-wolf.svg', items:['wolfCharm'] },
  heal:{ id:'heal', name:'大きな回復薬 ×2', copy:'次の冒険で安心して戦える', image:'assets/items/potion-large.svg', items:['aquaPotion','aquaPotion'] },
  light:{ id:'light', name:'光の石 ×3', copy:'装備や町の成長に使える', image:'assets/items/light-stone.svg', items:['lumenCrystal','lumenCrystal','lumenCrystal'] }
};

function v91EnsureState(){
  state.v91 ||= {};
  state.v91.wolfName ||= '';
  state.v91.wolfRestoredAt ||= 0;
  state.v91.bossChoices = Array.isArray(state.v91.bossChoices) ? state.v91.bossChoices : [];
  state.v91.rewardChoice ||= '';
  state.v91.chapterScore = Number(state.v91.chapterScore) || 0;
  state.v91.phaseSeen = Boolean(state.v91.phaseSeen);
}
function v91Save(){ v91EnsureState(); saveState(); }
function v91Hero(){ return CHARACTERS[selectedCharacterId()] || CHARACTERS.ray; }
function v91LineData(){ return V91_HERO_LINES[v91Hero().id] || V91_HERO_LINES.ray; }
function v91Fast(){ return Boolean(window.__EL_TEST__ || new URLSearchParams(location.search).has('test') || state.settings?.reducedMotion); }

function v91ChapterScore(){
  const cleared=[1,2,3,4].filter(id=>starsForQuest(id)>0).length;
  const skills=['thisThat','beVerb','pronouns','questions'].map(id=>masteryPercent(id));
  const average=skills.reduce((s,v)=>s+v,0)/skills.length;
  const mistakes=Object.values(state.v8?.mistakes||{}).reduce((s,v)=>s+Number(v||0),0);
  const comics=state.v8?.comics?.length||0;
  return clamp(Math.round(cleared*10 + average*.3 + comics*5 + Math.max(0,10-mistakes)),0,100);
}

function v91HeroIdentityHTML(){
  const hero=v91Hero(); const line=v91LineData();
  return `<aside class="v91-hero-identity" style="--hero-color:${line.color}"><img src="${hero.portrait||hero.card||hero.image}" alt="${escapeHTML(state.profile?.name||hero.name)}"><div><small>${escapeHTML(hero.role)}</small><strong>${escapeHTML(state.profile?.name||hero.name)}</strong><span>${escapeHTML(hero.skill)} · ${escapeHTML(hero.passive)}</span></div></aside>`;
}
function v91DecorateBattle(){
  if(!battle||!document.querySelector('.battle-screen'))return;
  const scene=$('#battle-scene');
  document.querySelector('.battle-screen')?.classList.add('v91-battle');
  if(scene&&!scene.querySelector('.v91-hero-identity'))scene.insertAdjacentHTML('beforeend',v91HeroIdentityHTML());
  if(battle.quest.id===4){
    battle.v91 ||= { phase:1, phaseShown:false };
    document.querySelector('.battle-screen')?.classList.toggle('v91-phase-two',battle.v91.phase===2);
  }
}
function v91HeroLine(correct,responseMs=0){
  const data=v91LineData();
  if(!correct)return data.wrong;
  if(v91Hero().id==='kai'&&responseMs>0&&responseMs<=6500)return '一瞬の違いを見つけた。そこだ！';
  if(v91Hero().id==='ray'&&battle?.combo>=3)return 'れんぞく正解！　このまま押し切る！';
  if(v91Hero().id==='luna'&&battle?.magic>=75)return '星の力が、もうすぐ満ちるよ！';
  if(v91Hero().id==='emma'&&battle?.playerHp<battle?.playerMaxHp*.55)return 'まだ守れる。いっしょに立て直そう。';
  return data.correct[(Math.max(1,battle?.correct||1)-1)%data.correct.length];
}
function v91InsertHeroLine(correct,responseMs){
  const copy=document.querySelector('.v52-feedback-copy');
  if(!copy||copy.querySelector('.v91-hero-line'))return;
  const hero=v91Hero();
  copy.insertAdjacentHTML('beforeend',`<blockquote class="v91-hero-line"><img src="${hero.portrait||hero.card||hero.image}" alt=""><span><small>${escapeHTML(state.profile?.name||hero.name)}</small>${escapeHTML(v91HeroLine(correct,responseMs))}</span></blockquote>`);
}
function v91PhaseShift(){
  if(!battle||battle.quest.id!==4||battle.v91?.phaseShown)return;
  battle.v91 ||= {}; battle.v91.phase=2; battle.v91.phaseShown=true; state.v91.phaseSeen=true; v91Save();
  document.querySelector('.battle-screen')?.classList.add('v91-phase-two');
  const node=document.createElement('div'); node.className='v91-phase-shift';
  node.innerHTML='<div><small>BOSS PHASE 2</small><strong>凍った記憶があふれ出す</strong><span>攻撃ではない。名前を思い出そうとしている。</span></div>';
  document.body.appendChild(node); audio.sfx('boss'); vibrate([70,50,90]);
  setTimeout(()=>node.classList.add('show'),10); setTimeout(()=>{node.classList.remove('show');setTimeout(()=>node.remove(),250)},v91Fast()?100:1750);
}

const v91BaseRenderBattleShell=renderBattleShell;
renderBattleShell=function renderBattleShellV91(){v91BaseRenderBattleShell();v91EnsureState();v91DecorateBattle();};
const v91BaseRenderNextBattleQuestion=renderNextBattleQuestion;
renderNextBattleQuestion=function renderNextBattleQuestionV91(){v91BaseRenderNextBattleQuestion();setTimeout(v91DecorateBattle,0);};
const v91BaseResolveBattleAnswer=resolveBattleAnswer;
resolveBattleAnswer=function resolveBattleAnswerV91(correct,meta={}){
  const responseMs=Math.max(0,Date.now()-(battle?.questionStartedAt||Date.now()));
  const before=battle?.enemyHp||0;
  v91BaseResolveBattleAnswer(correct,meta);
  if(!battle)return;
  if(correct&&battle.quest.id===4&&before/battle.maxHp>.56&&battle.enemyHp/battle.maxHp<=.56)v91PhaseShift();
  v91InsertHeroLine(correct,responseMs); v91Save();
};

/* Existing v9 creates the name-restoration button. Replace only its click action
   with a real story choice, keeping all learning/rune logic intact. */
const v91BaseShowBattleFeedback=showBattleFeedback;
showBattleFeedback=function showBattleFeedbackV91(correct,question,defeated,playerDefeated){
  v91BaseShowBattleFeedback(correct,question,defeated,playerDefeated);
  setTimeout(()=>{
    v91InsertHeroLine(correct,Math.max(0,Date.now()-(battle?.questionStartedAt||Date.now())));
    const button=$('#feedback-next');
    if(!button||battle?.quest?.id!==4||!battle?.v9?.nameRestored||button.dataset.v91Bound)return;
    const replacement=button.cloneNode(true); replacement.dataset.v91Bound='1'; replacement.innerHTML=`最後の言葉を選ぶ ${icon('spark')}`; button.replaceWith(replacement);
    replacement.addEventListener('click',()=>{ $('#battle-feedback-host').innerHTML=''; v91ShowFinalChoice(); });
  },0);
};

function v91FinalChoiceHTML(){
  return `<section class="modal v91-final-choice" role="dialog" aria-modal="true" aria-labelledby="v91-final-title"><div class="v91-final-art"><img src="assets/monsters/ice-wolf.webp" alt="氷のオオカミ"><i></i></div><div class="eyebrow">FINAL CHOICE</div><h2 id="v91-final-title">最後に使うのは、どんな言葉？</h2><p>氷のオオカミはもう戦えない。それでも、凍った心の奥から小さな声が聞こえる。</p><blockquote><small>氷のオオカミ</small>“Please… remember me.”</blockquote><div class="v91-final-actions"><button id="v91-force" class="v91-choice force"><span>剣を向ける</span><strong>ここで戦いを終わらせる</strong><small>本当に、それがこの冒険の答え？</small></button><button id="v91-name" class="v91-choice name"><span>言葉を届ける</span><strong>Your name is Frost.</strong><small>本当の名前を呼び、心を取り戻す</small></button></div></section>`;
}
function v91ShowFinalChoice(){
  v91EnsureState(); showModal(v91FinalChoiceHTML()); audio.startMusic('story'); audio.sfx('boss');
  $('#v91-force')?.addEventListener('click',()=>{
    state.v91.bossChoices.push({choice:'force',at:Date.now()});v91Save();
    const modal=document.querySelector('.v91-final-choice');modal?.classList.add('reflect');
    modal?.querySelector('h2')&&(modal.querySelector('h2').textContent='ミントが、そっと剣を止めた');
    modal?.querySelector('p')&&(modal.querySelector('p').textContent='「この子は、ずっと名前を呼んでほしかったんだと思う。」もう一度、声を聞いてみよう。');
    $('#v91-force')?.setAttribute('disabled','');$('#v91-name')?.classList.add('pulse');audio.sfx('hint');
  });
  $('#v91-name')?.addEventListener('click',()=>{
    state.v91.bossChoices.push({choice:'name',at:Date.now()});state.v91.wolfName='フロスト';state.v91.wolfRestoredAt=Date.now();
    state.bond ||= {}; state.bond.wolf=Math.max(2,Number(state.bond.wolf)||0);v91Save();closeModal();
    v9PlayNameRestoration(()=>finishBattle());
  });
}

function v91RewardChoiceHTML(selected=''){
  return `<section class="v91-reward-choice"><div><small>CHOOSE ONE</small><strong>フロストからの贈りもの</strong><span>次の冒険で使いたいものを1つ選ぼう。</span></div><div class="v91-reward-options">${Object.values(V91_BOSS_REWARDS).map(c=>`<button data-v91-reward="${c.id}" class="${selected===c.id?'selected':''}"><img src="${c.image}" alt=""><strong>${escapeHTML(c.name)}</strong><small>${escapeHTML(c.copy)}</small></button>`).join('')}</div></section>`;
}
function v91ChooseReward(id){
  const reward=state.pendingReward;const choice=V91_BOSS_REWARDS[id];
  if(!reward||reward.questId!==4||reward.claimed||reward.v91Choice||!choice)return;
  reward.v91Choice=id;reward.items=[...(reward.items||[]),...choice.items];state.v91.rewardChoice=id;v91Save();renderReward();
}
const v91BaseRenderReward=renderReward;
renderReward=function renderRewardV91(){
  v91BaseRenderReward();const reward=state.pendingReward;
  if(!reward||reward.questId!==4||reward.claimed||!reward.opened)return;
  const action=$('#reward-action');if(!action)return;
  if(!document.querySelector('.v91-reward-choice'))action.insertAdjacentHTML('beforebegin',v91RewardChoiceHTML(reward.v91Choice||''));
  if(!reward.v91Choice){action.disabled=true;action.innerHTML=`${icon('spark')} 贈りものを選ぼう`;}
  else{action.disabled=false;action.innerHTML=`${icon('bag')} バッグに受け取る`;}
  $$('[data-v91-reward]').forEach(btn=>btn.addEventListener('click',()=>v91ChooseReward(btn.dataset.v91Reward)));
};

const v91BaseShowChapterClear=v8ShowChapterClear;
v8ShowChapterClear=function v8ShowChapterClearV91(){
  v91EnsureState();state.v91.chapterScore=v91ChapterScore();v91Save();v91BaseShowChapterClear();
  const modal=document.querySelector('.v8-chapter-clear');if(!modal)return;modal.classList.add('v91-clear');
  modal.querySelector('h2')&&(modal.querySelector('h2').textContent='フロストの名前が、森へ戻った');
  modal.querySelector('p')&&(modal.querySelector('p').textContent='勝ったから仲間になったのではない。声を聞き、本当の名前を返したから、フロストはもう一度だれかを信じられた。');
  modal.querySelector('.v8-wolf-unlock strong')&&(modal.querySelector('.v8-wolf-unlock strong').textContent='フロスト');
  const results=modal.querySelector('.v8-clear-results');if(results&&!results.querySelector('.v91-score'))results.insertAdjacentHTML('beforeend',`<div class="v91-score"><strong>${state.v91.chapterScore}</strong><small>第1章スコア</small></div>`);
  if(!modal.querySelector('.v91-clear-quote'))modal.insertAdjacentHTML('beforeend','<blockquote class="v91-clear-quote"><small>フロスト</small>“I remember my name.”</blockquote>');
};

const v91BaseRenderHome=renderHome;
renderHome=function renderHomeV91(){
  v91EnsureState();v91BaseRenderHome();document.title='English Legends 9.1 — 消えた言葉と名前を取り戻せ';
  const version=document.querySelector('.title-version');if(version)version.textContent=`VER. ${V91_VERSION}`;
  if(!document.querySelector('.home-screen')||!state.v91.wolfName||document.querySelector('.v91-frost-home'))return;
  const content=document.querySelector('.home-content, .v61-home-content, .v5-home-content');if(!content)return;
  const card=document.createElement('section');card.className='panel v91-frost-home';
  card.innerHTML=`<img src="assets/monsters/ice-wolf.webp" alt="フロスト"><div><div class="eyebrow">A NAME RESTORED</div><h3>フロストが待っている</h3><p>前は近づけなかった森の守り手。いまは君の声を覚え、次の冒険を見守っている。</p><span>第1章スコア <b>${state.v91.chapterScore||v91ChapterScore()}</b> / 100</span></div><button id="v91-replay" class="btn btn-ghost">名前が戻った場面</button>`;
  const focus=content.querySelector('.v8-chapter-focus');if(focus?.parentNode)focus.parentNode.insertBefore(card,focus.nextSibling);else content.prepend(card);
  $('#v91-replay')?.addEventListener('click',()=>v9PlayNameRestoration(renderHome));
};
const v91BaseRenderParty=renderParty;
renderParty=function renderPartyV91(){v91BaseRenderParty();if(!state.v91?.wolfName)return;document.querySelectorAll('.v8-party-wolf h2,.v8-wolf-home h3').forEach(n=>n.textContent='フロスト');};
const v91BaseRenderTitle=renderTitle;
renderTitle=function renderTitleV91(){v91EnsureState();v91BaseRenderTitle();document.title='English Legends 9.1 — 消えた言葉と名前を取り戻せ';const version=document.querySelector('.title-version');if(version)version.textContent=`VER. ${V91_VERSION}`;const eyebrow=document.querySelector('.title-content .eyebrow');if(eyebrow)eyebrow.textContent='第1章・選択と絆版';};

function v91Debug(){
  if(!(window.__EL_DEBUG__||window.EL_V8||new URLSearchParams(location.search).has('test')))return;
  window.EL_V91={version:V91_VERSION,state:()=>JSON.parse(JSON.stringify(state.v91)),finalChoice(){v91ShowFinalChoice();return true;},chooseReward(id='bond'){v91ChooseReward(id);return true;},chapterScore:v91ChapterScore,decorate:v91DecorateBattle};
}
window.addEventListener('DOMContentLoaded',()=>{v91EnsureState();document.documentElement.dataset.elVersion=V91_VERSION;setTimeout(v91Debug,0);});
