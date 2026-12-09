const artifacts = [
  {id:'like',ru:'Лайк',en:'Like',color:'#ff8bd8',glow:'#fa36c9'},
  {id:'ban',ru:'Бана',en:'Ban',color:'#65db68',glow:'#37bd6e'},
  {id:'vicky',ru:'Вики',en:'Vicky',color:'#aeafff',glow:'#5ddaff'},
  {id:'happy',ru:'Хэппи',en:'Happy',color:'#ffe05c',glow:'#ff8a38'},
  {id:'omgus',ru:'Омгуса',en:'Omgus',color:'#ffe75c',glow:'#58d9ff'},
  {id:'rose',ru:'Розы',en:'Rose',color:'#7143bb',glow:'#000009'},
  {id:'captain',ru:'Капитана',en:'the Captain',color:'#f8fbff',glow:'#b5c5da'},
  {id:'annette',ru:'Аннет',en:'Annette',color:'#ff4e62',glow:'#58caff'},
  {id:'anonymous',ru:'Анонимуса36',en:'Anonymous36',color:'#d6fc52',glow:'#000009'}
];
const bonusThemes = {
  like: {sky:['#69204e','#c44f92','#a43462'],field:'#7e285e',floor:'#511643',grid:['#ec5d9f','#f36b72'],edge:'#84ffff',platform:'#8a255f',accent:'#ffe6fa'},
  ban: {sky:['#050908','#182d19','#090e09'],field:'#0e2118',floor:'#030604',grid:['#38702b','#47791a'],edge:'#a8ff4e',platform:'#21431b',accent:'#ff5662'},
  vicky: {sky:['#bde8ff','#a9bbff','#6363bd'],field:'#687cc1',floor:'#303d7e',grid:['#a8baf2','#7462c0'],edge:'#f4fcff',platform:'#625b9f',accent:'#c7b8ff'},
  happy: {sky:['#fff191','#f8a748','#ba6632'],field:'#ba773b',floor:'#33200e',grid:['#ffd776','#cf8b38'],edge:'#ffe375',platform:'#8c6025',accent:'#a9f679'},
  omgus: {sky:['#050e29','#10367b','#071c46'],field:'#112c5f',floor:'#050b19',grid:['#1579a4','#2a4aa0'],edge:'#62ecfe',platform:'#143d69',accent:'#fff04e'},
  rose: {sky:['#090314','#281247','#190923'],field:'#28133e',floor:'#0b0513',grid:['#663189','#9b287a'],edge:'#fd66db',platform:'#3d1a62',accent:'#f7a4db'},
  annette: {sky:['#1b376b','#387dbe','#253777'],field:'#3057a1',floor:'#102345',grid:['#58a8e6','#555adb'],edge:'#adefff',platform:'#31559d',accent:'#ff626d'},
  captain: {sky:['#d9eff8','#afc4d1','#748da6'],field:'#839bae',floor:'#455d71',grid:['#afc8cf','#9aabd0'],edge:'#ecfdff',platform:'#647e96',accent:'#83eefc'},
  anonymous: {sky:['#040509','#1c1822','#101021'],field:'#201828',floor:'#06060d',grid:['#86498f','#455229'],edge:'#bbff52',platform:'#49315e',accent:'#ffe74a'}
};
const defaultRunnerTheme = {sky:['#080c63','#2431d0','#101576'],field:'#141c8b',floor:'#080e50',
  grid:['#4276f8','#8038e6'],edge:'#689cff',platform:'#281969',accent:'#ee83ff'};
const savedKeys = storyProgress.get('keys') ?? {};
const collectedArtifacts = new Set(artifacts.filter(key=>savedKeys.collected?.includes?.(key.id)));
const usedArtifacts = new Set([...collectedArtifacts].filter(key=>savedKeys.used?.includes?.(key.id)));
let previousArtifact = artifacts.find(key=>key.id===savedKeys.previous) ?? null;
function keySnapshot() {
  return {
    collected:[...collectedArtifacts].map(key=>key.id),
    used:[...usedArtifacts].map(key=>key.id),
    previous:previousArtifact?.id
  };
}
const archiveComplete = () => restoredArchives.size===archiveRewards.length;
const canRestoreArchive = () => !archiveComplete() &&
  collectedArtifacts.size===artifacts.length && usedArtifacts.size===artifacts.length;
function spendArchiveKeys(random = Math.random) {
  if (!canRestoreArchive()) return null;
  const reward = restoreArchive(random);
  const remaining = [...collectedArtifacts];
  for (let count=0;count<4;count++) {
    const [key] = remaining.splice(Math.floor(random()*remaining.length),1);
    collectedArtifacts.delete(key);
    usedArtifacts.delete(key);
  }
  storyProgress.save({keys:keySnapshot(),archives:[...restoredArchives]});
  notifyRecovery('Часть архива «'+reward.name[0]+'» восстановлена.',
    'The “'+reward.name[1]+'” section of the archive has been restored.');
  return reward;
}
function chooseArtifact(random = Math.random) {
  const eligible = artifacts.filter(key=>key!==previousArtifact);
  const missing = eligible.filter(key=>!collectedArtifacts.has(key));
  const options = missing.length ? missing : eligible;
  previousArtifact = options[Math.floor(random()*options.length)];
  storyProgress.save({keys:keySnapshot()});
  return previousArtifact;
}
const artifactName = key => tr('Ключ '+key.ru,key.en+' Key');
const bonusName = key => tr('Код '+key.ru,key.en+' Code');
const keyPixels = [
  [11,2,2,12],[13,4,2,2],[13,8,2,2],[9,14,6,2],
  [7,16,2,4],[15,16,2,4],[9,20,6,2],[11,17,2,2]
];
const artifactSprites = new Map();
function makeArtifactIcon(key,className='artifact-icon') {
  const canvas = document.createElement('canvas');
  canvas.className = className;
  canvas.width = canvas.height = 24;
  canvas.setAttribute('aria-hidden','true');
  const ink = canvas.getContext('2d');
  ink.setTransform(-1,0,0,-1,24,24);
  if (key) {
    ink.fillStyle = key.glow;
    for (const [x,y,w,h] of keyPixels) ink.fillRect(x-1,y-1,w+2,h+2);
  }
  ink.fillStyle = key?.color ?? '#11123d';
  for (const [x,y,w,h] of keyPixels) ink.fillRect(x,y,w,h);
  return canvas;
}
function paintArtifact(ctx,key,x,y,size) {
  if (!artifactSprites.has(key)) artifactSprites.set(key,makeArtifactIcon(key));
  ctx.drawImage(artifactSprites.get(key),Math.round(x-size/2),Math.round(y-size/2),size,size);
}
let leaveActivity = () => {};
let leaderTicket = storyProgress.get('leaderTicket') ?? null;
const activityTitle = (file,label) => `<div class="titlebar"><span>A:\\${file}</span><button class="close" aria-label="${tr('К папкам','Back to folders')}">×</button></div><div class="contents"><h1 tabindex="-1">${label}</h1>`;
function drawingRoom() {
  view.innerHTML = `<section class="window drawing">${activityTitle('PAINT.EXE',tr('Рисовать','Draw'))}
  <div class="paint-tools">
    <button class="small" data-brush="rainbow">${tr('Радужный глитч','Rainbow glitch')}</button>
    <button class="small" data-brush="duck">${tr('Уточка','Duck')}</button>
    <button class="small" data-brush="bunny">${tr('Зайчик','Bunny')}</button>
    <button class="small" id="clear-paint">${tr('Стереть всё','Clear all')}</button>
  </div><canvas class="paint-canvas" width="768" height="390" aria-label="${tr('Холст','Canvas')}"></canvas></div></section>`;
  const canvas = view.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const colors = ['#ff3baa','#ff8b44','#fff448','#a0ff43','#24ffe9','#4eacff','#b47dff'];
  const storedBrush = storyProgress.get('brush');
  let brush = ['rainbow','duck','bunny'].includes(storedBrush) ? storedBrush : 'rainbow', pointer = null, last, remainder = 0, count = 0;
  const clear = () => { ctx.fillStyle = '#141cbb'; ctx.fillRect(0,0,canvas.width,canvas.height); count = 0; };
  function select(next) {
    brush = next;
    storyProgress.save({brush});
    view.querySelectorAll('[data-brush]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.brush === next)));
  }
  function point(e) {
    const rect = canvas.getBoundingClientRect();
    return { x:(e.clientX-rect.left)*canvas.width/rect.width, y:(e.clientY-rect.top)*canvas.height/rect.height };
  }
  function stamp(x,y) {
    x = Math.round(x); y = Math.round(y);
    if (brush !== 'rainbow') { sprite(ctx,brush,x-16,y-12,2); return; }
    ctx.fillStyle = colors[Math.floor(count/3)%colors.length];
    ctx.fillRect(x-5,y-5,10,10);
    if (count%5 === 0) {
      ctx.fillRect(x-10,y+4,18,2);
      ctx.fillStyle = colors[(Math.floor(count/3)+3)%colors.length];
      ctx.fillRect(x+3,y-7,11,2);
    }
    count++;
  }
  canvas.onpointerdown = event => {
    if (pointer !== null || event.button !== 0) return;
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    last = point(event);
    remainder = 0;
    stamp(last.x,last.y);
  };
  canvas.onpointermove = event => {
    if (pointer !== event.pointerId) return;
    const next = point(event);
    const length = Math.hypot(next.x-last.x,next.y-last.y);
    const gap = brush === 'rainbow' ? 4 : 25;
    for (let distance = gap-remainder; distance <= length; distance += gap) {
      stamp(last.x+(next.x-last.x)*distance/length,last.y+(next.y-last.y)*distance/length);
    }
    remainder = (remainder+length)%gap;
    last = next;
  };
  const end = event => { if (pointer === event.pointerId) pointer = null; };
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = end;
  view.querySelector('.close').onclick = () => { location.hash = ''; };
  view.querySelector('#clear-paint').onclick = clear;
  view.querySelectorAll('[data-brush]').forEach(button => { button.onclick = () => select(button.dataset.brush); });
  select(brush);
  clear();
}
const gamePrizes = [
    {key:'duck',label:['Легенда Багги','Buggy’s legend'],parts:10},
    {key:'bunny',label:['Воспоминания Банни','Bunny’s memories'],parts:10},
    {key:'duck-bunny',label:['Письмо Багги','Buggy’s letter'],parts:1},
    {key:'bunny-duck',label:['Письмо Банни','Bunny’s letter'],parts:1},
    {key:'index',label:['Список пасхалок','Easter egg list'],parts:1},
    {key:'antidote',label:['Задание «Антидота»','Antidote task'],parts:4}
];
function cardGlitch() {
  view.innerHTML = `<dialog class="card-glitch" aria-labelledby="card-glitch-title">
    <h1 id="card-glitch-title" tabindex="-1">${tr('Сбой сигнала','Signal glitch')}</h1>
    <canvas width="480" height="270" aria-hidden="true"></canvas></dialog>`;
  const dialog = view.querySelector('dialog');
  const ctx = dialog.querySelector('canvas').getContext('2d');
  const {width,height} = ctx.canvas;
  const tones = ['#ff4bbd','#39ccfa','#802fde','#6cffde','#ffe572'];
  const bars = Array.from({length:102},(_,i)=>({
    x:Math.random()*width, y:Math.random()*height, length:5+Math.random()*92,
    thickness:1+Math.floor(Math.random()*4), color:tones[i%tones.length]
  }));
  const ducks = Array.from({length:56},()=>({
    x:Math.random()*width, y:Math.random()*height, scale:1+Math.floor(Math.random()*4),
    drift:7+Math.random()*19
  }));
  const still = reduced.matches;
  const start = performance.now();
  let frame = 0;
  function paint(now) {
    const elapsed = still ? 0 : (now-start)/1000;
    ctx.fillStyle = '#130c62';
    ctx.fillRect(0,0,width,height);
    for (const [i,bar] of bars.entries()) {
      ctx.fillStyle = bar.color;
      const shift = Math.sin(elapsed*4+i)*26;
      ctx.fillRect(Math.round((bar.x+shift+width)%width),bar.y,bar.length,bar.thickness);
    }
    for (const duck of ducks) {
      const y = (duck.y+elapsed*duck.drift)%(height+70)-30;
      sprite(ctx,'duck',Math.round(duck.x),Math.round(y),duck.scale);
    }
    if (!still) frame = requestAnimationFrame(paint);
  }
  dialog.addEventListener('cancel',event=>event.preventDefault());
  dialog.showModal();
  paint(start);
  const timeout = setTimeout(() => {
    history.replaceState(null,'',location.pathname+location.search);
    render(true);
  },5000);
  leaveActivity = () => {
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
    dialog.close();
    document.dispatchEvent(new Event('story-recovered'));
    leaveActivity = () => {};
  };
}
function arcade(demo = null) {
  view.innerHTML = `<section class="window arcade">${activityTitle('RUN.EXE',tr('Забег','Duck run'))}
    ${demo ? '' : `<div class="arcade-tabs"><button class="small" id="play-tab">${tr('Забег уточки','Duck Run')}</button><button class="small" id="ranking-tab">${tr('Топ-20','Top 20')}</button></div>`}
    <div id="arcade-panel"></div></div></section>`;
  const panel = view.querySelector('#arcade-panel');
  const playTab = view.querySelector('#play-tab');
  const rankTab = view.querySelector('#ranking-tab');
  let frame = 0, controls = null, panelVersion = 0, rankingReset = 0;
  const active = version => panel.isConnected && panelVersion === version;
  function resetTab(tab) {
    cancelAnimationFrame(frame);
    clearTimeout(rankingReset);
    controls?.abort();
    controls = null;
    playTab?.setAttribute('aria-pressed',String(tab === 'play'));
    rankTab?.setAttribute('aria-pressed',String(tab === 'ranking'));
    return ++panelVersion;
  }
  leaveActivity = () => {
    resetTab('play');
    leaveActivity = () => {};
  };
  view.querySelector('.close').onclick = demo?.back ?? (() => { location.hash = ''; });
  if (playTab) playTab.onclick = () => game();
  if (rankTab) rankTab.onclick = ranking;
  const savedScene = storyProgress.get('runnerScene');
  const route = demo ? demo.key.id : 'run';
  const continuation = savedScene?.route===route ? savedScene : null;
  if (!demo && continuation?.screen==='ranking') ranking();
  else game(demo,continuation);

  function rememberScene(screen,details = {}) {
    storyProgress.save({runnerScene:{route,screen,...details}});
  }

  async function ranking() {
    rememberScene('ranking');
    const version = resetTab('ranking');
    panel.innerHTML = `<h2>${tr('Локальный рейтинг · Топ-20','Local leaderboard · Top 20')}</h2>
      <p class="ranking-reset">${tr('Рейтинг обнуляется каждый день в полдень по времени Технолайка.','The leaderboard resets daily at noon, Technolike time.')}</p><p role="status">${tr('Загрузка…','Loading…')}</p>`;
    const status = panel.querySelector('[role=status]');
    try {
      const {scores,period,resetIn} = await arcadeRequest('ranking');
      if (!active(version)) return;
      rankingReset = setTimeout(ranking,resetIn+100);
      const achievement = runnerAchievement(period);
      if (achievement) panel.prepend(runnerRankingDucks(achievement));
      if (!scores.length) status.textContent = tr('Пока нет результатов.','No scores yet.');
      else {
        status.remove();
        const list = document.createElement('ol');
        list.className = 'ranking-list';
        for (const record of scores) {
          const row = document.createElement('li');
          const name = document.createElement('span');
          const score = document.createElement('strong');
          name.textContent = record.nickname;
          score.textContent = record.score;
          row.append(name,score);
          list.append(row);
        }
        panel.append(list);
      }
      if (leaderTicket?.period === period) {
        const button = document.createElement('button');
        button.className = 'entry';
        button.textContent = tr('Выбрать приз','Choose reward');
        button.onclick = () => rewards(version);
        panel.append(button);
      }
    } catch {
      if (active(version)) status.textContent = tr('Рейтинг недоступен.','Leaderboard unavailable.');
    }
  }

  function rewards(version) {
    panel.innerHTML = `<h2>${tr('Приз за первое место','First-place reward')}</h2>
      <form class="reward-form"><label>${tr('Награда','Reward')} <select id="leader-kind">${gamePrizes.map(p => `<option value="${p.key}">${tr(...p.label)}</option>`).join('')}</select></label>
      <label id="leader-part-label">${tr('Номер','Number')} <select id="leader-part"></select></label>
      <button class="entry">${tr('Открыть','Open')}</button></form><p role="status"></p>`;
    const form = panel.querySelector('form');
    const kind = form.querySelector('#leader-kind');
    const part = form.querySelector('#leader-part');
    function options() {
      const selected = gamePrizes.find(p => p.key === kind.value);
      form.querySelector('#leader-part-label').hidden = selected.parts === 1;
      part.innerHTML = Array.from({length:selected.parts},(_,i) => `<option>${i+1}</option>`).join('');
    }
    kind.onchange = options;
    options();
    form.onsubmit = async event => {
      event.preventDefault();
      const button = form.querySelector('button');
      button.disabled = true;
      try {
        const choice = await arcadeRequest('reward',{ticket:leaderTicket?.ticket,key:kind.value,part:Number(part.value)});
        leaderTicket = null;
        storyProgress.save({leaderTicket:null});
        if (!active(version)) return;
        const prize = choice.key === 'duck' || choice.key === 'bunny'
          ? {type:'fragment',animal:choice.key,part:choice.part}
          : choosePrize(choice.key);
        panel.innerHTML = choice.key === 'antidote'
          ? gift(tr('Антидот','Antidote'),antidoteMarkup(choice.part-1))
          : rewardMarkup(prize);
        loadRewardLetters(panel);
        panel.querySelectorAll('[data-pixel]').forEach(canvas => sprite(canvas.getContext('2d'),canvas.dataset.pixel,0,2,1));
      } catch (error) {
        if (!active(version)) return;
        panel.querySelector('[role=status]').textContent = error.message === 'leader'
          ? tr('Приз уже получен или первое место сменилось.','The prize was claimed or the leader changed.')
          : tr('Не удалось открыть приз.','Could not open the reward.');
        if (error.message === 'leader') { leaderTicket = null; storyProgress.save({leaderTicket:null}); }
        else button.disabled = false;
      }
    };
  }

  function game(bonus = null, resume = null) {
    let version = resetTab('play');
    const bonusId = bonus?.key.id ?? null;
    const theme = bonusThemes[bonusId];
    panel.innerHTML = `<div class="cabinet ${theme?'bonus-cabinet':''}" ${theme?`style="--level-edge:${theme.edge};--level-accent:${theme.accent};--level-panel:${theme.floor}"`:''}><div class="arcade-hud"><span id="arcade-time">01:30</span><span id="arcade-life" class="arcade-life"></span><span id="arcade-artifact" hidden></span><span id="arcade-score"></span><span id="arcade-bonus" hidden></span></div><canvas class="runner-canvas" width="640" height="235" aria-label="${tr('Игровое поле','Game field')}"></canvas><div class="arcade-overlay"></div></div><div class="runner-controls"><button class="small" id="jump-run" disabled>${tr('Прыгнуть','Jump')}</button>
    <button class="small" id="pause-run" disabled>${tr('Пауза','Pause')}</button></div>`;
    const cabinet = panel.querySelector('.cabinet');
    const canvas = panel.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const overlay = panel.querySelector('.arcade-overlay');
    const jumpButton = panel.querySelector('#jump-run');
    const pauseButton = panel.querySelector('#pause-run');
    const livesNode = panel.querySelector('#arcade-life');
    const scoreNode = panel.querySelector('#arcade-score');
    const keyNode = panel.querySelector('#arcade-artifact');
    const timeNode = panel.querySelector('#arcade-time');
    const bonusNode = panel.querySelector('#arcade-bonus');
    let state = Runner.start('practice',bonusId), pendingJump = false, jumps = [], ticket = null;
    let starting = false, presented = false, runArtifact = null, selectedArtifact = null;
    let begun = null, pausedAt = null, finished = null, crashed = null, previousLives, previousScore, previousTime;
    function jump() { if (begun !== null && pausedAt===null && state.stage === 'running') pendingJump = true; }
    function togglePause() {
      if (begun===null || state.stage!=='running') return;
      const now = performance.now();
      if (pausedAt===null) {
        pausedAt = now;
        pendingJump = false;
        cancelAnimationFrame(frame);
        jumpButton.disabled = true;
        pauseButton.textContent = tr('Продолжить','Resume');
        pauseButton.setAttribute('aria-pressed','true');
        overlay.hidden = false;
        overlay.innerHTML = `<strong>${tr('Пауза','Paused')}</strong><p><button class="entry" id="resume-run">${tr('Продолжить','Resume')}</button></p>`;
        overlay.querySelector('#resume-run').onclick = togglePause;
      } else {
        begun += now-pausedAt;
        pausedAt = null;
        overlay.hidden = true;
        jumpButton.disabled = false;
        pauseButton.textContent = tr('Пауза','Pause');
        pauseButton.setAttribute('aria-pressed','false');
        frame = requestAnimationFrame(tick);
      }
    }
    pauseButton.onclick = togglePause;
    jumpButton.onclick = jump;
    const seconds = ticks => {
      const remaining = Math.ceil(ticks/Runner.rate);
      const minutes = Math.min(99,Math.floor(remaining/60));
      return [minutes,remaining-minutes*60].map(twoDigits).join(':');
    };
    const labels = {
      turbo:tr('ТУРБО','TURBO'), chill:tr('ЧИЛЛ','CHILL'),
      big:tr('СУПЕРУТОЧКА','MEGA DUCK'), laser:tr('ЛАЗЕР','LASER'),
      turbochill:tr('ТУРБОЧИЛЛ','TURBO CHILL'), ultra:tr('УЛЬТРА БУСТ','ULTRA BOOST'),
      'ultra-extend':tr('+2 с УЛЬТРА · +5 ЗАЙЧИКОВ','+2 s ULTRA · +5 BUNNIES'),
      superchill:tr('ЧИЛИССИМО','CHILLISSIMO'), superturbo:tr('СУПЕРТУРБО','SUPER TURBO'),
      duckzilla:tr('УТКОЗАВР!!!','DUCKZILLA!!!'), blaster:tr('БЛАСТЕР','BLASTER'),
      'boost-lost':tr('РЕЖИМ СБРОШЕН','BOOST LOST'),
      fool:tr('ДУРАК','FOOL'), 'full-fool':tr('ПОЛНЫЙ ДУРАК','TOTAL FOOL'),
      'ultra-pink':tr('РОЗОВЫЙ УЛЬТРА БУСТ','PINK ULTRA BOOST')
    };
    const rewardName = key => key ? key.split('+').map(mode=>labels[mode]).join(' + ') : '';
    const multiplierLabel = value => value>1 ? ' ×'+value : '';
    const tumbleName = (key,effect) => (effect.tumble ? tr('ДУРАЦКИЙ ','FOOLISH ') : '')+rewardName(key);
    function rewardNotice() {
      if (state.reward === 'bunnies' || state.reward === 'bonus-twenty') {
        return {label:'+'+state.rewardBunnies+' '+tr('ЗАЙЧИКОВ','BUNNIES'),bunny:false};
      }
      const key = state.reward;
      const multiplier = key === 'superchill' || key === 'duckzilla' ? 3 : key === 'full-fool' || key?.split('+').includes('chill') ? 2 : 1;
      return {label:tumbleName(key,key===null?{}:Runner.powers(state))+multiplierLabel(multiplier),bunny:multiplier>1};
    }
    function draw(now) {
      const effect = Runner.powers(state);
      const current = effect.ultra ? (effect.pinkUltra?'ultra-pink':'ultra') : effect.special ?? (effect.flip ? 'turbochill' : effect.active.slice().sort().join('+'));
      const hitAge = crashed === null ? state.tick-state.hit : (now-crashed)*Runner.rate/1000;
      const finish = finished === null ? null : Runner.finishView(state,now-finished);
      paintCourse(ctx,finish?.visual ?? state,effect,finish?.signX ?? null,hitAge,finished === null ? rewardNotice() : null,runArtifact);
      if (finish && finish.signX<=438 && !presented) endGame();
      if (previousLives !== state.lives) {
        livesNode.innerHTML = Array.from({length:3},(_,i) => pixel('heart',i < state.lives ? 'game-heart' : 'game-heart empty')).join('');
        livesNode.setAttribute('aria-label',tr('Жизни','Lives')+' '+state.lives+'/3');
        livesNode.querySelectorAll('canvas').forEach(icon => sprite(icon.getContext('2d'),'heart',0,2,1));
        previousLives = state.lives;
      }
      if (runArtifact && state.artifactCollected && keyNode.hidden) {
        keyNode.append(makeArtifactIcon(runArtifact));
        keyNode.hidden = false;
        keyNode.title = artifactName(runArtifact);
        keyNode.setAttribute('aria-label',artifactName(runArtifact));
      }
      if (previousScore !== state.score) { scoreNode.textContent = tr('Зайчики','Bunnies')+' '+state.score; previousScore = state.score; }
      const indicator = current ? tumbleName(current,effect)+multiplierLabel(effect.bunnyMultiplier)+' '+Math.ceil((effect.until-state.tick)/Runner.rate)+' s' : '';
      bonusNode.hidden = !indicator;
      if (bonusNode.textContent !== indicator) bonusNode.textContent = indicator;
      const time = seconds(state.endTick-state.tick);
      if (time !== previousTime) { timeNode.textContent = time; previousTime = time; }
    }
    const savedNickname = storyProgress.get('nickname');
    function rememberResult() {
      const summary = {stage:state.stage,score:state.score,artifactCollected:state.artifactCollected};
      const snapshot = bonus
        ? {result:summary,bonus:bonus.key.id,main:bonus.main}
        : {result:{...summary,ticket,jumps},selected:selectedArtifact?.id};
      storyProgress.save({keys:keySnapshot(),runnerScene:{route,screen:'result',...snapshot}});
    }
    function tick(now) {
      if (!active(version) || pausedAt!==null) return;
      const target = Math.min(state.endTick,Math.floor((now-begun)*Runner.rate/1000));
      while (state.tick < target && state.stage === 'running') {
        const jumping = pendingJump && state.grounded;
        if (jumping) jumps.push(state.tick);
        pendingJump = false;
        Runner.step(state,jumping);
      }
      if (state.stage === 'finished' && finished === null) {
        finished = now;
        if (bonus && !bonus.demo && collectedArtifacts.has(bonus.key)) usedArtifacts.add(bonus.key);
        if (runArtifact && state.artifactCollected && restoredArchives.size<archiveRewards.length) {
          collectedArtifacts.add(runArtifact);
          selectedArtifact = runArtifact;
        }
        rememberResult();
      }
      if (state.stage === 'over' && crashed === null) {
        crashed = now;
        rememberResult();
      }
      draw(now);
      if (state.stage === 'running' || finished !== null || (crashed !== null && now-crashed < 465)) frame = requestAnimationFrame(tick);
      else endGame();
    }
    function endGame() {
      presented = true;
      if (state.stage === 'finished') celebrateRun('finish',state.artifactCollected ? runArtifact : null);
      else if (state.artifactCollected) {
        keyNode.replaceChildren();
        keyNode.hidden = true;
      }
      if (!bonus && !selectedArtifact) {
        selectedArtifact = [...collectedArtifacts].find(key=>!usedArtifacts.has(key)) ?? null;
      }
      jumpButton.disabled = true;
      pauseButton.disabled = true;
      controls?.abort();
      overlay.hidden = false;
      if (bonus) renderBonusResult();
      else renderEndScreen();
    }
    function renderEndScreen() {
      const showArtifacts = (state.stage === 'finished' || collectedArtifacts.size>0 || restoredArchives.size>0);
      overlay.innerHTML = `<div class="runner-results ${showArtifacts?'has-artifacts':''}">
        <div class="runner-result-actions">
          <strong>${state.stage === 'over' ? 'GAME OVER' : tr('Финиш!','FINISH')}</strong>
          <p>${tr('Зайчиков собрано','Bunnies collected')} · ${state.score}</p>
          ${state.stage === 'over' && state.artifactCollected ? `<p>${tr('Ключ этого забега потерян.','This run’s key was lost.')}</p>` : ''}
          ${ticket ? `<form class="score-form"><label>${tr('Никнейм','Nickname')} <input name="nickname" required minlength="2" maxlength="18" autocomplete="off" placeholder="Buggy404"></label><button class="entry">${tr('В рейтинг','Submit score')}</button></form>` : ''}
          <p role="status"></p><button class="small" id="again-run">${tr('Играть снова','Play again')}</button>
        </div>
        ${showArtifacts ? artifactCollectionMarkup() : ''}</div>`;
      overlay.querySelector('#again-run').onclick = () => game();
      if (showArtifacts) bindArtifactCollection();
      const form = overlay.querySelector('form');
      if (!form) return;
      const name = form.elements.nickname;
      if (typeof savedNickname==='string') name.value = savedNickname.slice(0,18);
      name.onchange = () => storyProgress.save({nickname:name.value});
      form.onsubmit = async event => {
        event.preventDefault();
        const button = form.querySelector('button');
        button.disabled = true;
        try {
          const saved = await arcadeRequest('score',{ticket,nickname:name.value,jumps});
          if (saved.first) {
            leaderTicket = {ticket,period:saved.period};
            storyProgress.save({leaderTicket});
          }
          ticket = null;
          if (active(version)) rememberResult();
          rememberRunnerRank(saved.rank,saved.period);
          if (active(version)) {
            ranking();
            if (saved.rank === 1) celebrateRun('first');
            else if (saved.rank >=2 && saved.rank<=5) celebrateRun('top-five');
          }
        } catch (error) {
          if (!active(version)) return;
          overlay.querySelector('[role=status]').textContent = error.message === 'nickname'
            ? tr('Никнейм: 2–18 букв, цифр, дефисов или подчёркиваний.','Use 2–18 letters, numbers, hyphens, or underscores.')
            : tr('Результат не удалось записать.','The score could not be saved.');
          button.disabled = false;
        }
      };
    }
    let archiveReward = null;
    function artifactCollectionMarkup() {
      return `<section class="artifact-collection"><h3>${tr('Артефакты','Artifacts')}</h3>
        <p class="archive-progress">${tr('секретных архивов открыто:','Secret archives restored:')} ${restoredArchives.size} ${tr('из','of')} ${archiveRewards.length}</p>
        <div id="artifact-slots" class="artifact-slots"></div>
        <button class="small" id="use-artifact" ${archiveComplete()||!selectedArtifact||usedArtifacts.has(selectedArtifact)?'hidden':''}>${tr('Активировать Ключ','Activate Key')}</button>
        ${canRestoreArchive() ? `<button class="small restore-archive">${tr('Использовать ключи для восстановления архива','Use keys to restore the archive')}</button>` : ''}
        <p class="archive-unlock" role="status"></p></section>`;
    }
    function bindArtifactCollection() {
      const slots = overlay.querySelector('#artifact-slots');
      const access = overlay.querySelector('#use-artifact');
      for (const key of artifacts) {
        const complete = archiveComplete();
        const owned = collectedArtifacts.has(key);
        const selectable = owned && !complete;
        const slot = document.createElement(selectable?'button':'span');
        slot.className = 'artifact-slot';
        slot.title = artifactName(key)+(complete ? tr(' · в коллекции',' · in collection')
          : usedArtifacts.has(key) ? tr(' · использован',' · used') : '');
        slot.setAttribute('aria-label',slot.title);
        slot.append(makeArtifactIcon(complete || owned ? key : null));
        if (selectable) {
          slot.type = 'button';
          slot.setAttribute('aria-pressed',String(selectedArtifact===key));
          slot.onclick = () => {
            selectedArtifact = key;
            rememberResult();
            access.hidden = usedArtifacts.has(key);
            slots.querySelectorAll('button').forEach(node => node.setAttribute('aria-pressed',String(node===slot)));
          };
        }
        slots.append(slot);
      }
      access.onclick = () => {
        if (!archiveComplete() && collectedArtifacts.has(selectedArtifact) && !usedArtifacts.has(selectedArtifact)) showBonusLevel(selectedArtifact);
      };
      const button = overlay.querySelector('.restore-archive');
      const notice = overlay.querySelector('.archive-unlock');
      if (archiveReward) {
        const remaining = archiveRewards.length-restoredArchives.size;
        notice.textContent = tr(
          'Вы использовали ключи, чтобы восстановить часть архива: '+tr(...archiveReward.name)+'. Осталось '+remaining+' неоткрытых частей архива',
          'You used the keys to restore part of the archive: '+tr(...archiveReward.name)+'. Unopened parts remaining: '+remaining
        );
      }
      if (!button) return;
      button.onclick = () => {
        archiveReward = spendArchiveKeys();
        if (!archiveReward) return;
        selectedArtifact = null;
        rememberResult();
        const collection = slots.closest('.artifact-collection');
        collection.outerHTML = artifactCollectionMarkup();
        bindArtifactCollection();
        const updatedNotice = overlay.querySelector('.archive-unlock');
        updatedNotice.tabIndex = -1;
        updatedNotice.focus();
      };
    }
    function showBonusLevel(key,bonusResume = null) {
      const summary = [...panel.childNodes];
      const main = {stage:state.stage,score:state.score,ticket,jumps,artifactCollected:state.artifactCollected};
      game({key,main,back:() => {
        version = resetTab('play');
        panel.replaceChildren(...summary);
        if (!collectedArtifacts.has(selectedArtifact)) selectedArtifact = null;
        rememberResult();
        renderEndScreen();
        if (finished!==null) frame=requestAnimationFrame(tick);
      }},bonusResume);
    }
    const bonusBackLabel = () => bonus.demo ? tr('К Оракулу','Back to the Oracle') : tr('К результату забега','Back to run result');
    const demoNotice = () => tr('Результат демо не попадёт в рейтинг.','Demo scores do not count toward the leaderboard.');
    function renderBonusResult() {
      const won = state.stage==='finished';
      const showArtifacts = won && !bonus.demo && canRestoreArchive();
      overlay.innerHTML = `<div class="runner-results ${showArtifacts?'has-artifacts':''}">
        <div class="runner-result-actions">
          <strong>${won?tr('Финиш!','FINISH'):'GAME OVER'}</strong>
          <p>${bonusName(bonus.key)} · ${tr('Зайчиков собрано','Bunnies collected')} ${state.score}</p>
          ${bonus.demo ? `<p>${demoNotice()}</p>` : ''}
          <div class="runner-menu">
            ${!won || bonus.demo ? `<button class="entry" id="retry-bonus">${bonus.demo ? tr('Играть снова','Play again') : tr('Попробовать снова','Try again')}</button>` : ''}
            <button class="small" id="back-to-run">${bonusBackLabel()}</button>
          </div>
        </div>
        ${showArtifacts ? artifactCollectionMarkup() : ''}</div>`;
      overlay.querySelector('#back-to-run').onclick=bonus.back;
      const retry=overlay.querySelector('#retry-bonus');
      if (retry) retry.onclick=()=>game(bonus);
      if (showArtifacts) bindArtifactCollection();
    }
    function showBonusStart() {
      rememberScene('start',{bonus:bonus.key.id,main:bonus.main});
      overlay.innerHTML = `<strong>${bonusName(bonus.key)}</strong>
        <p>${bonus.demo ? tr('Демо · 35 секунд','Demo · 35 seconds') : tr('Бонусный уровень · 35 секунд','Bonus level · 35 seconds')}</p>
        ${bonus.demo ? `<p>${tr('Прыжок — пробел или правая кнопка мыши.','Jump with Space or right-click.')} ${demoNotice()}</p>` : ''}
        <div class="runner-menu"><button class="entry" id="start-bonus">${tr('Старт','Start')}</button>
        <button class="small" id="back-to-run">${bonusBackLabel()}</button></div>`;
      if (!bonus.demo) overlay.prepend(makeArtifactIcon(bonus.key,'artifact-icon bonus-artifact'));
      overlay.querySelector('#start-bonus').onclick=()=>startRun();
      overlay.querySelector('#back-to-run').onclick=bonus.back;
    }
    function showStart() {
      rememberScene('start');
      overlay.innerHTML = `<strong>DUCK RUN</strong>
        <p>${tr('Прыжок — пробел или правая кнопка мыши. Собирай зайчиков.','Jump with Space or right-click. Collect bunnies.')}</p>
        <div class="runner-menu"><button class="entry" id="start-run">${tr('Старт','Start')}</button></div><p role="status"></p>`;
      overlay.querySelector('#start-run').onclick = startRun;
    }
    async function startRun() {
      if (starting) return;
      starting = true;
      overlay.querySelectorAll('button').forEach(button=>{button.disabled = true;});
      const skipArtifact = archiveComplete();
      if (!bonus) {
        try { ticket = (await arcadeRequest('run',{skipArtifact})).ticket; }
        catch { overlay.querySelector('[role=status]').textContent = tr('Рейтинг недоступен.','Leaderboard unavailable.'); }
      }
      if (!active(version)) return;
      runArtifact = bonus || skipArtifact ? null : chooseArtifact();
      state = Runner.start(ticket ?? localRunId(),bonusId,skipArtifact);
      previousLives = undefined;
      overlay.hidden = true;
      jumpButton.disabled = false;
      pauseButton.disabled = false;
      controls = new AbortController();
      const options = {signal:controls.signal};
      addEventListener('keydown', event => {
        if (event.code !== 'Space' || event.repeat || /INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) return;
        event.preventDefault();
        jump();
      },options);
      canvas.addEventListener('contextmenu', event => { event.preventDefault(); jump(); },options);
      canvas.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') jump(); },options);
      begun = performance.now();
      frame = requestAnimationFrame(tick);
    }
    const resumeBonus = !bonus && resume?.bonus ? artifacts.find(key=>key.id===resume.bonus) : null;
    const result = resumeBonus ? resume.main : resume?.result;
    if (result && ['finished','over'].includes(result.stage)) {
      state.stage = result.stage;
      state.score = Math.floor(progressTime(result.score));
      state.artifactCollected = result.artifactCollected===true;
      state.tick = state.stage==='finished' ? state.endTick : 0;
      selectedArtifact = [...collectedArtifacts].find(key=>key.id===resume.selected)
        ?? [...collectedArtifacts].find(key=>!usedArtifacts.has(key)) ?? null;
      if (!bonus && typeof result.ticket==='string' && /^[a-f0-9-]{36}$/.test(result.ticket)) {
        ticket = result.ticket;
        jumps = Array.isArray(result.jumps) ? result.jumps.filter(Number.isInteger).slice(0,300) : [];
      }
      draw(0);
      if (resumeBonus && collectedArtifacts.has(resumeBonus) &&
        (!usedArtifacts.has(resumeBonus) || resume.result?.stage==='finished')) {
        showBonusLevel(resumeBonus,resume);
      } else if (bonus) renderBonusResult();
      else renderEndScreen();
    } else {
      draw(0);
      if (bonus) showBonusStart();
      else showStart();
    }
  }
}

const obstacleStyles = [
  {width:58,height:30,tail:13,bands:[[6,14],[0,7],[0,0],[9,0],[2,9]],shade:'#171021',accent:'#523367'},
  {width:58,height:30,tail:10,bands:[[17,6],[7,0],[0,0],[0,12],[14,5]],shade:'#0a1c26',accent:'#24576b'},
  {width:58,height:30,tail:16,bands:[[4,9],[11,1],[0,0],[5,14],[0,8]],shade:'#21101a',accent:'#663843'},
  {width:58,height:30,tail:12,bands:[[12,10],[0,0],[8,3],[0,9],[15,0]],shade:'#132017',accent:'#405641'},
  {width:58,height:30,tail:15,bands:[[3,18],[0,0],[13,0],[5,6],[0,13]],shade:'#14162a',accent:'#403e72'},
  {width:43,height:20,tail:12,bands:[[9,6],[0,8],[0,0],[4,0],[8,4]],shade:'#1c101d',accent:'#603750'},
  {width:46,height:22,tail:11,bands:[[3,7],[9,0],[0,0],[2,8],[12,3]],shade:'#101f20',accent:'#335957'},
  {width:42,height:19,tail:15,bands:[[11,5],[3,1],[0,0],[9,0],[3,9]],shade:'#131628',accent:'#41487c'},
  {width:48,height:23,tail:13,bands:[[8,12],[0,0],[9,8],[4,0],[0,6]],shade:'#22180d',accent:'#685034'},
  {width:44,height:21,tail:10,bands:[[0,9],[7,0],[0,0],[4,9],[8,0]],shade:'#19142a',accent:'#51447c'}
];
function obstacleStyle(position) {
  // Obstacles are 255 course units apart. The step of seven cycles all ten designs.
  return obstacleStyles[(Math.max(0,Math.round((position-235)/255))*7+3)%obstacleStyles.length];
}
function paintObstacle(ctx,x,position,tick) {
  const {width,height,tail,bands,shade,accent} = obstacleStyle(position);
  const left = x-Math.floor(width/2);
  const floor = Runner.ground+4;
  const top = floor-height;
  const phase = reduced.matches ? 0 : Math.floor(tick/9);
  const seed = Math.round(position)+phase*13;
  for (const [i,[start,end]] of bands.entries()) {
    const y = top+Math.floor(i*height/bands.length);
    const depth = Math.floor((i+1)*height/bands.length)-Math.floor(i*height/bands.length);
    const span = width-start-end;
    ctx.fillStyle = i%2 ? '#03030a' : '#07050d';
    ctx.fillRect(left+start,y,span,depth);
    const stripe = 7+(seed+i*19)%(span-8);
    ctx.fillStyle = shade;
    ctx.fillRect(left+start+(seed+i*7)%(span-stripe),y+1,stripe,Math.min(2,depth-1));
    if (i%2===0) {
      ctx.fillStyle = accent;
      ctx.fillRect(left+start+(seed+i*5)%(span-7),y+2,4,1);
    }
  }
  for (let i=0;i<tail;i+=2) {
    const span = Math.max(5,Math.round(width*(.63-i/(tail*1.9))));
    const drift = (seed+i*11)%13-6;
    ctx.fillStyle = i%4 ? shade : '#03030a';
    ctx.fillRect(x-Math.floor(span/2)+drift,floor+i,span,i%4 ? 1 : 2);
    ctx.fillStyle = accent;
    ctx.fillRect(x-Math.floor(span/2)+drift+2,floor+i,2,1);
  }
  ctx.fillStyle = '#b2a9c9';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('404',x,floor-Math.max(5,Math.floor(height/4)));
}

function paintCourse(ctx,state,effect,finishX,hitAge,reward,artifact) {
  const theme = bonusThemes[state.bonusId] ?? defaultRunnerTheme;
  const sky = ctx.createLinearGradient(0,0,0,235);
  sky.addColorStop(0,theme.sky[0]); sky.addColorStop(.55,theme.sky[1]); sky.addColorStop(1,theme.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0,0,640,235);
  const panorama = state.progress;
  const horizon = 109;
  ctx.fillStyle = theme.field; ctx.fillRect(0,horizon,640,126);
  ctx.strokeStyle = theme.grid[0]; ctx.lineWidth = 2;
  for (let x = -400; x <= 1050; x += 105) {
    ctx.beginPath(); ctx.moveTo(320+(x-320)*.1,horizon); ctx.lineTo(x,235); ctx.stroke();
  }
  for (let i=0; i<10; i++) {
    const depth = ((i-panorama*.035)%10+10)%10;
    const y = horizon+depth*depth*1.55;
    ctx.fillStyle = theme.grid[i%2]; ctx.fillRect(0,y,640,2);
  }
  const cameraY = state.bonusId==='vicky' || state.bonusId==='anonymous' ? Math.max(0,Math.round(state.y-95)) : 0;
  ctx.save();
  ctx.translate(0,cameraY);
  ctx.fillStyle = theme.floor; ctx.fillRect(0,Runner.ground+4,640,45);
  ctx.fillStyle = theme.edge; ctx.fillRect(0,Runner.ground+4,640,3);
  ctx.fillStyle = theme.field; ctx.fillRect(0,Runner.ground+10,640,2);
  for (const island of state.islands) {
    if (island.used) continue;
    const x = Math.round(Runner.playerX+(island.tick-panorama)*Runner.speed-island.width/2);
    if (x < -island.width || x > 640) continue;
    const y = Runner.ground-island.height+4;
    ctx.fillStyle = theme.platform; ctx.fillRect(x,y,island.width,13);
    ctx.fillRect(x+9,y+13,island.width-18,6);
    ctx.fillRect(x+21,y+19,island.width-42,5);
    ctx.fillStyle = theme.grid[1]; ctx.fillRect(x,y+4,island.width,5);
    ctx.fillStyle = theme.edge; ctx.fillRect(x,y,island.width,4);
    ctx.fillStyle = theme.accent; ctx.fillRect(x+14,y+11,11,3); ctx.fillRect(x+island.width-29,y+11,13,3);
  }
  for (const object of state.objects) {
    if (object.used) continue;
    const x = Math.round(Runner.playerX+(object.tick-panorama)*Runner.speed);
    if (x < -45 || x > 680) continue;
    if (object.kind === 'obstacle') {
      paintObstacle(ctx,x,object.tick,state.tick);
    } else if (object.kind === 'artifact') {
      if (artifact) paintArtifact(ctx,artifact,x,Runner.ground-object.height-8,39);
    } else if (object.kind === 'heart') {
      const tones = ['#57ffe7','#ffdc62','#ff6cdd','#8e7dff'];
      const phase = reduced.matches ? 0 : Math.floor(state.tick/7);
      const y = Runner.ground-30-object.height;
      ctx.fillStyle = '#35144c'; ctx.fillRect(x-16,y-2,32,29);
      ctx.strokeStyle = tones[phase%tones.length]; ctx.lineWidth = 2;
      ctx.strokeRect(x-15,y-1,30,27);
      sprite(ctx,'heart',x-19,y,2.5);
      ctx.fillStyle = '#fff6ff'; ctx.fillRect(x+7,y+2,3,9); ctx.fillRect(x+4,y+5,9,3);
    } else if (object.kind === 'large-bunny') {
      const y = Runner.ground-34-object.height;
      paintBunny(ctx,x-28,y,3.5,effect.bunnyMultiplier);
      ctx.fillStyle = '#ffe96b'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
      ctx.fillText('×'+4*effect.bunnyMultiplier,x,y);
    } else if (object.kind === 'box') {
      paintRainbowBox(ctx,x,Runner.ground-object.height-24);
    } else paintBunny(ctx,x-16,Runner.ground-22-object.height,2,effect.bunnyMultiplier);
  }
  const pose = Runner.duckPose(state,effect);
  for (const event of state.breaks) paintFragments(ctx,event,panorama,state.tick);
  if (effect.turbo) paintTurboTrail(ctx,state);
  if (!reduced.matches) {
    for (const pickup of state.pulls) paintMagnetPickup(ctx,pickup,state,pose,artifact);
    if (effect.flip || effect.special === 'superchill') paintDust(ctx,pose,state.tick,effect.special === 'superchill');
    if (effect.ultra || effect.special === 'superturbo' || effect.blaster) paintSpeedLines(ctx,pose,state.tick);
  }
  if (effect.laser) {
    const beam = Runner.beamSpec(effect,pose);
    for (const y of beam.ys) {
      ctx.fillStyle = effect.blaster ? '#4b9bff' : '#ff54cf';
      ctx.fillRect(beam.x,y-2,beam.reach,5);
      ctx.fillStyle = effect.blaster ? '#b9ffff' : '#ffefff';
      ctx.fillRect(beam.x,y,beam.reach,1);
    }
  }
  if (!effect.big && !effect.flip && !effect.fool && state.hit && hitAge < 28) {
    drawDuckGlitch(ctx,pose.x,pose.y,reduced.matches ? 12 : hitAge);
  } else {
    ctx.save();
    ctx.translate(pose.centerX,pose.centerY);
    ctx.rotate(pose.angle);
    const x = pose.x-pose.centerX, y = pose.y-pose.centerY, unit = pose.scale/3;
    sprite(ctx,'duck',x,y,pose.scale);
    if (effect.chill) {
      ctx.fillStyle = effect.pinkUltra ? '#ff70cd' : '#100f35'; ctx.fillRect(x+25*unit,y-12*unit,16*unit,13*unit); ctx.fillRect(x+21*unit,y,23*unit,4*unit);
      ctx.fillStyle = effect.pinkUltra ? '#ffd3f2' : '#62f9f0'; ctx.fillRect(x+25*unit,y-3*unit,16*unit,3*unit);
      if (effect.special === 'superchill') {
        ctx.fillStyle = '#16203d'; ctx.fillRect(x+24*unit,y+7*unit,22*unit,3*unit);
        ctx.fillRect(x+27*unit,y+8*unit,8*unit,5*unit); ctx.fillRect(x+38*unit,y+8*unit,7*unit,5*unit);
        ctx.fillStyle = '#b7ffff'; ctx.fillRect(x+28*unit,y+8*unit,4*unit,1*unit);
      }
    }
    ctx.restore();
  }
  if (effect.laser) {
    ctx.fillStyle = '#b3ffff'; ctx.fillRect(pose.eyeX-1,pose.eyeY-1,3,3);
  }
  ctx.restore();
  if (reward?.label && state.tick < state.rewardUntil) paintReward(ctx,reward,horizon,120-(state.rewardUntil-state.tick));
  if (artifact && state.tick<state.artifactNoticeUntil) {
    paintArtifact(ctx,artifact,220,47,25);
    ctx.save();
    ctx.shadowColor = '#170b48'; ctx.shadowBlur = 5;
    ctx.fillStyle = '#fff0a5'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
    ctx.fillText(artifactName(artifact)+' · +40',330,51,194);
    ctx.restore();
  }
  if (finishX !== null && finishX>-136 && finishX<640) {
    const x = finishX;
    ctx.save();
    ctx.translate(0,cameraY);
    ctx.fillStyle = '#96ffe4'; ctx.fillRect(x+12,139,4,54); ctx.fillRect(x+120,139,4,54);
    ctx.fillStyle = '#ff80dd'; ctx.fillRect(x,122,136,36);
    ctx.fillStyle = '#210347'; ctx.font = '17px "Press Start 2P", monospace'; ctx.textAlign = 'center';
    ctx.fillText(tr('Финиш!','FINISH'),x+68,146,116);
    ctx.restore();
  }
}

let glitchSprite;
function drawDuckGlitch(ctx,x,y,age) {
  if (!glitchSprite) {
    glitchSprite = document.createElement('canvas');
    glitchSprite.width = glitchSprite.height = 48;
    sprite(glitchSprite.getContext('2d'),'duck',0,0,3);
  }
  const pulse = Math.floor(age/3);
  const shake = pulse%2 ? -4 : 4;
  ctx.save();
  ctx.globalAlpha = Math.max(.15,1-age/32);
  const tones = ['#ff3ed8','#37fff3','#b3ff47','#8e58ff'];
  for (let i=0;i<7;i++) {
    const row = (i*7+pulse*5)%33;
    const offset = (i%2 ? 1 : -1)*(5+(i*11+pulse*3)%14);
    ctx.fillStyle = tones[(pulse+i)%tones.length];
    ctx.fillRect(x+8+offset,y+row,24+(i*5)%25,2);
    ctx.drawImage(glitchSprite,0,row,48,3,x+offset,y+row,48,3);
  }
  ctx.restore();
  sprite(ctx,'duck',x+shake,y,3);
}

function paintBunny(ctx,x,y,scale,multiplier) {
  const copies = multiplier===3 ? 3 : multiplier>1 ? 2 : 1;
  if (copies>1) {
    ctx.save();
    for (let i=copies-1;i>0;i--) {
      ctx.globalAlpha = i===1 ? .74 : .48;
      sprite(ctx,'bunny',x+3*i*scale,y-2*i*scale,scale);
    }
    ctx.restore();
  }
  sprite(ctx,'bunny',x,y,scale);
}
function paintReward(ctx,{label,bunny},horizon,age) {
  const animate = !reduced.matches;
  const scale = animate ? 1+.22*Math.max(0,1-age/15) : 1;
  ctx.save();
  ctx.translate(320,horizon-(animate?Math.round(Math.min(12,age/2)):12));
  ctx.scale(scale,scale);
  ctx.font = 'bold 24px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  const iconWidth = bunny ? 32 : 0;
  const textWidth = Math.min(420-iconWidth,ctx.measureText(label).width);
  const center = -iconWidth/2;
  ctx.shadowColor = '#130a3e';
  ctx.shadowBlur = 5;
  if (animate && age<30) {
    const offset = Math.round(6*(1-age/30));
    ctx.fillStyle = '#5cfaf4'; ctx.fillText(label,center-offset,3,420-iconWidth);
    ctx.fillStyle = '#ff60dc'; ctx.fillText(label,center+offset,3,420-iconWidth);
  }
  ctx.fillStyle = '#fff9a3'; ctx.fillText(label,center,3,420-iconWidth);
  if (bunny) sprite(ctx,'bunny',textWidth/2-9,-22,2.4);
  ctx.restore();
}
function paintFragments(ctx,event,panorama,tick) {
  const age = tick-event.at;
  if (age>=30) return;
  const motionAge = reduced.matches ? 9 : age;
  const originX = Runner.playerX+(event.tick-panorama)*Runner.speed;
  const originY = Runner.ground-event.height-13;
  const colors = event.kind === 'box'
    ? ['#ff63d2','#ffdc6c','#91ff81','#79efff','#ab8aff'] : event.kind === 'island' ? ['#8ffff1','#7059f8','#ee83ff'] : ['#5c3992','#b48cff','#ff87e9'];
  ctx.save();
  ctx.globalAlpha = 1-age/30;
  for (let i=0;i<10;i++) {
    const x = originX+(i-4.5)*(event.kind==='island'?9+motionAge*.56:2+motionAge*.43);
    const y = originY-(i%4+1)*motionAge*.49+motionAge*motionAge*.035;
    const size = i%2 ? 4 : 6;
    ctx.fillStyle = colors[i%colors.length];
    ctx.fillRect(Math.round(x),Math.round(y),size,size);
  }
  ctx.restore();
}

const turboColors = ['#ff6ade','#ffd65c','#b9ff67','#60f9ef','#8397ff','#bf7cff'];
let turboSprites;
function paintTurboTrail(ctx,state) {
  if (!turboSprites) {
    turboSprites = turboColors.map(color => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 48;
      const ink = canvas.getContext('2d');
      sprite(ink,'duck',0,0,3);
      ink.globalCompositeOperation = 'source-in';
      ink.fillStyle = color;
      ink.fillRect(0,0,48,48);
      return canvas;
    });
  }
  ctx.save();
  for (const echo of state.turboTrail) {
    const distance = (state.progress-echo.progress)*Runner.speed;
    if (distance < 10) continue;
    ctx.globalAlpha = Math.max(.08,.69-distance*.0035);
    const y = Runner.ground-echo.topOffset-Math.round(echo.y)+(echo.y===0 ? Math.floor(echo.tick/5)%2 : 0);
    const size = 16*echo.scale;
    ctx.drawImage(turboSprites[Math.floor(echo.tick/5)%turboColors.length],
      Math.round(Runner.playerX-8.5*echo.scale-distance),y,size,size);
  }
  ctx.restore();
}

function paintDust(ctx,pose,tick,white) {
  const colors = white ? ['#fff','#e6fbff','#cdeaff'] : ['#fff293','#ff99e7','#a2fff4'];
  for (let i=0;i<12;i++) {
    const angle = i*Math.PI/6+tick*.075;
    const x = pose.centerX+Math.cos(angle)*(pose.scale*7+i%3*2);
    const y = pose.centerY+Math.sin(angle)*(pose.scale*5+i%2*3);
    ctx.fillStyle = colors[i%colors.length];
    ctx.fillRect(Math.round(x),Math.round(y),i%3===0?3:2,i%3===0?3:2);
  }
}
function paintMagnetPickup(ctx,event,state,pose,artifact) {
  const phase = (state.tick-event.at)/24;
  const pull = phase*phase;
  const startX = Runner.playerX+(event.tick-state.progress)*Runner.speed;
  const startY = Runner.ground-event.height-14;
  const x = startX+(pose.centerX-startX)*pull;
  const y = startY+(pose.centerY-startY)*pull-Math.sin(Math.PI*phase)*16;
  const scale = (event.kind === 'large-bunny' ? 3 : 2)*(1-.55*phase);
  ctx.save();
  ctx.globalAlpha = 1-phase*.65;
  if (event.kind === 'box') paintRainbowBox(ctx,x,y-13*scale/2,scale/2);
  else if (event.kind === 'artifact' && artifact) paintArtifact(ctx,artifact,x,y,18*scale);
  else if (event.kind !== 'artifact') sprite(ctx,event.kind === 'large-bunny' ? 'bunny' : event.kind,x-8*scale,y-5*scale,scale);
  ctx.restore();
}

function paintSpeedLines(ctx,pose,tick) {
  const colors = ['#33aaff','#5ccaff','#a0f4ff'];
  for (let i=0;i<9;i++) {
    const shift = (tick*9+i*29)%148;
    const x = pose.x-shift-24;
    const y = pose.centerY-24+(i*13)%48;
    ctx.fillStyle = colors[i%colors.length];
    ctx.fillRect(Math.round(x),Math.round(y),18+(i*7)%44,i%3===0?3:2);
  }
}

let sessionPlacement = null;
function runnerAchievement(period) {
  const [savedPeriod,rank] = (sessionPlacement ?? load('runner-daily-placement') ?? '').split(':').map(Number);
  return savedPeriod===period && Number.isInteger(rank) && rank>=1 && rank<=5 ? rank : null;
}
function rememberRunnerRank(rank,period) {
  if (!Number.isInteger(rank) || rank<1 || rank>5) return;
  sessionPlacement = period+':'+Math.min(rank,runnerAchievement(period) ?? rank);
  save('runner-daily-placement',sessionPlacement);
}
function runnerRankingDucks(rank) {
  const block = document.createElement('section');
  block.className = 'ranking-celebration';
  const flock = document.createElement('div');
  flock.className = 'ranking-ducks';
  flock.setAttribute('aria-hidden','true');
  for (let index=0;index<5;index++) flock.append(celebrationSprite('duck',rank===1 && index===2));
  block.append(flock);
  if (rank===1) {
    const message = document.createElement('p');
    message.className = 'rank-congratulations';
    message.textContent = tr('Поздравляем, вы заняли первое место!','Congratulations, you took first place!');
    block.append(message);
  } else block.setAttribute('aria-label',tr('Попадание в топ-5','Top-five finish'));
  return block;
}
function celebrationSprite(kind,pinkHat = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = pinkHat ? 22 : 16;
  const ctx = canvas.getContext('2d');
  if (kind === 'hat') {
    ctx.fillStyle = '#272064'; ctx.fillRect(4,2,8,9); ctx.fillRect(1,11,14,3);
    ctx.fillStyle = '#5d46c5'; ctx.fillRect(4,2,8,2);
    ctx.fillStyle = '#96fff2'; ctx.fillRect(4,9,8,2);
    ctx.fillStyle = '#ffe979'; ctx.fillRect(10,9,2,2);
  } else {
    sprite(ctx,kind,0,pinkHat?8:2,1);
    if (pinkHat) {
      ctx.fillStyle = '#4d1b59'; ctx.fillRect(8,2,6,7); ctx.fillRect(6,8,10,2);
      ctx.fillStyle = '#f55ec6'; ctx.fillRect(9,2,4,6); ctx.fillRect(7,8,8,1);
      ctx.fillStyle = '#ffd1ee'; ctx.fillRect(9,6,4,1); ctx.fillRect(9,3,1,2);
    }
  }
  return canvas;
}
function celebrateRun(kind,artifact = null) {
  if (reduced.matches) return;
  document.querySelector('.runner-celebration')?.remove();
  const layer = document.createElement('div');
  layer.className = 'runner-celebration';
  layer.setAttribute('aria-hidden','true');
  const first = kind === 'first';
  const sprites = kind === 'finish' ? ['duck'] : ['duck','bunny','hat'];
  const colors = ['#ff72d9','#77fff6','#fdf26a','#a98bff','#b6ff76','#ff9966'];
  function scatter(particle,size) {
    particle.classList.add('runner-particle');
    particle.style.cssText = `--x:${Math.random()*98}%;--delay:${Math.random()*.8}s;--fall:${2.7+Math.random()*.8}s;--size:${size}px;--drift:${Math.random()*150-75}px`;
    layer.append(particle);
  }
  for (let i=0,count=first?42:30;i<count;i++) {
    const particle = kind === 'finish' && artifact && i%2
      ? makeArtifactIcon(artifact) : celebrationSprite(sprites[i%sprites.length]);
    scatter(particle,23+Math.random()*28);
  }
  if (first) {
    for (let i=0;i<56;i++) {
      const confetti = document.createElement('i');
      confetti.className = 'runner-confetti';
      scatter(confetti,5+Math.random()*11);
      confetti.style.backgroundColor = colors[i%colors.length];
    }
    for (const side of ['left','right']) {
      const duck = celebrationSprite('duck',true);
      duck.className = 'runner-giant-duck '+side;
      layer.append(duck);
    }
  }
  document.body.append(layer);
  setTimeout(()=>layer.remove(),first?4700:4400);
}

function paintRainbowBox(ctx,x,y,scale=1) {
  const rainbow = ['#ff63cf','#ff9a58','#ffeb65','#6cffe1','#7a93ff'];
  ctx.save();
  ctx.translate(x,y);
  ctx.scale(scale,scale);
  ctx.fillStyle = '#28105c'; ctx.fillRect(-15,-1,30,30);
  rainbow.forEach((color,i) => { ctx.fillStyle = color; ctx.fillRect(-13+i*5,1,5,26); });
  ctx.fillStyle = '#2c126a'; ctx.fillRect(-9,6,18,17);
  ctx.fillStyle = '#fff4ff'; ctx.font = 'bold 16px monospace'; ctx.textAlign = 'center'; ctx.fillText('?',0,20);
  ctx.restore();
}
