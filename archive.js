const view = document.querySelector('#view');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const save = (key, value) => { try { localStorage.setItem(staticStorageScope+key, value); } catch {} };
const load = (key) => { try { return localStorage.getItem(staticStorageScope+key); } catch { return null; } };
const english = load('signal-language')==='en';
let unlocked = storyProgress.get('unlocked')===true;
let badCode = false;
const tr = (ru, en) => english ? en : ru;
const entries = [
  { id:'buggy', name:['Багги','Buggy'], kind:['Досье','Dossier'], color:'#ffe17c', frame:'duck', image:'img-21.webp',
    npc:'32396246', feature:['Голова утки','Duck head'] },
  { id:'bunny', name:['Банни','Bunny'], kind:['Досье','Dossier'], color:'#ff8edf', frame:'bunny', image:'img-14.webp',
    npc:'32396245', feature:['Голова кролика','Rabbit head'] },
  { id:'virus', name:['Вирус','Virus'], kind:['Журнал сбоя','Incident log'], color:'#c7a8ff', frame:'virus', image:'img-29.webp' },
  { id:'offline', name:['Оффлайн','Offline'], kind:['Статья','Article'], color:'#a8f9d3', frame:'offline', image:'img-08.webp' },
  { id:'plan', name:['Мой план','My plan'], kind:['Список дел','Checklist'], color:'#f7f0ff' }
];
const savedArchives = storyProgress.get('archives');
const restoredArchives = new Set(entries.slice(0,4).map(entry=>entry.id).concat('buggy-letter','bunny-letter')
  .filter(id=>Array.isArray(savedArchives) && savedArchives.includes(id)));
const archiveLetters = {
  buggy: {id:'buggy-letter', prize:'duck-bunny', name:['Письмо Багги','Buggy’s letter']},
  bunny: {id:'bunny-letter', prize:'bunny-duck', name:['Письмо Банни','Bunny’s letter']}
};
const archiveRewards = [...entries.filter(entry => entry.id!=='plan'), ...Object.values(archiveLetters)];
function restoreArchive(random = Math.random) {
  const folders = archiveRewards.slice(0,4).filter(entry => !restoredArchives.has(entry.id));
  const reward = folders.length ? folders[Math.floor(random()*folders.length)]
    : archiveRewards.slice(4).find(entry => !restoredArchives.has(entry.id));
  if (reward) restoredArchives.add(reward.id);
  return reward;
}
const activityButtons = [
  ['oracle','Гадать','Ask the oracle','#ff8ddc'],
  ['run','Забег','Duck run','#aaff8f'],
  ['cards','Карты','Cards','#ffe77d'],
  ['draw','Рисовать','Draw','#8ef6ff']
];
const virusFacts = [
  [['Тип вируса','Virus type'],['Неизвестен','Unknown']],
  [['Впервые обнаружен','First detected'],['12.07.2047','12.07.2047']],
  [['Приметы','Identifying features'],['Подпись автора «пранкер666», изображение головы динозавра.','Author signature “пранкер666” and an image of a dinosaur head.']],
  [['Действие вируса','Behavior'],['Взлом файлов, самопроизвольное изменение кода файлов и др.','File tampering, spontaneous changes to file code, and other effects.']],
  [['Контейнер вируса','Carrier'],['Текстовый документ "Фанфик: ??о ?о?о??? ??????к? К?? ? ?к??????ь ? ???? ????? Хэппи" [название частично повреждено]", 367 тыс символов',
    'Text document "Fanfic: ??o?s ? ???? ???? ??w ? ????? ?? ?? ???? ?????’s ????" [title partially corrupted], 367,000 characters']],
  [['Место обнаружения','Location found'],['Библиотека Вики, ячейка 72пи10.','Vicky’s Library, cell 72pi10.']],
  [['Статус','Status'],['Удалён','Deleted']]
];
const virusHistory = [
  ['12.07.2047 16:03','Обнаружен системой: Библиотека Вики.','Detected by system: Vicky’s Library.'],
  ['12.07.2047 16:17','Извлечён из системы идолом: Бан.','Extracted from the system by Idol Ban.'],
  ['12.07.2047 16:23','Сканирован идолом: Бан. Итог: совпадений не найдено.','Scanned by Idol Ban. Result: no matches.'],
  ['12.07.2047 16:24','Сканирован идолом: Вики. Итог: совпадений не найдено.','Scanned by Idol Vicky. Result: no matches.'],
  ['12.07.2047 16:27','Помещён в карантин.','Quarantined.'],
  ['15.07.2047 18:42','Обнаружен заражённый элемент, цифровой след кода связан с вирусом. Система обнаружения: Чистильщик. Заражённый элемент: NPC32396245. Действие: Перемещение в Хранилище Чистильщика, ожидание команды от идола.',
    'Infected element detected. The code’s digital trace is linked to the virus. Detection system: the Cleaner. Infected element: NPC32396245. Action: moved to the Cleaner’s Vault, awaiting an Idol’s command.'],
  ['15.07.2047 18:54','Сканирован идолом: Хэппи. Итог: найдено 2 совпадения: ретро-вирусы, редкие вирусы.','Scanned by Idol Happy. Result: two matches, retro viruses and rare viruses.'],
  ['15.07.2047 18:55','Попытка извлечь вирус из элемента: неудача.','Attempt to extract the virus from the element: failed.'],
  ['15.07.2047 18:56','Попытка извлечь вирус из элемента: неудача.','Attempt to extract the virus from the element: failed.'],
  ['15.07.2047 18:57','Попытка изменить код заражённого элемента: успех.','Attempt to modify the infected element’s code: successful.'],
  ['15.07.2047 19:15','Обновлён статус заражённого элемента: в сети. Статус вируса: пассивен. Код неполадки: 4220897 "Хранилище Чистильщика открыто." Карантин: неактивен. Внимание! Требуется срочное внимание идола!',
    'Infected element status updated: online. Virus status: dormant. Error code: 4220897 "The Cleaner’s Vault is open." Quarantine: inactive. Warning! An Idol’s immediate attention is required!'],
  ['15.07.2047 19:19','Заражённый элемент удалён идолом: ??? [Информация перемещена в закрытый доступ]',
    'Infected element deleted by Idol: ??? [Information moved to restricted access]'],
  ...Array.from({length:7},()=>['15.07.2047 19:19','Зарегистрирован новый статус вируса: в сети.',
    'New virus status logged: online.']),
  ['15.07.2047 19:19','[2986 Повторных уведомлений]','[2986 repeat notifications]'],
  ['15.07.2047 19:20','Запуск аварийного протокола. Автоматическая стабилизация системы. Вирус деактивирован.',
    'Emergency protocol initiated. Automatic system stabilization. Virus deactivated.'],
  ['15.07.2047 20:01','Проверка статуса, идол: Бан. Результат: нет изменений статуса','Status check by Idol Ban. Result: no status change'],
  ['15.07.2047 20:21','Проверка статуса, идол: Капитан. Результат: нет изменений статуса','Status check by Idol Captain. Result: no status change'],
  ['15.07.2047 23:59','Файл заархивирован идолом: ??? [доступ ограничен]. Данные перемещены в ??? [доступ ограничен]',
    'File archived by Idol: ??? [restricted access]. Data moved to ??? [restricted access]']
];
function archiveFacts(rows) {
  return `<dl class="archive-facts">${rows.map(([label,value]) => `<dt>${tr(...label)}</dt><dd>${tr(...value)}</dd>`).join('')}</dl>`;
}
function profileFacts(entry) {
  return archiveFacts([
    [['Номер NPC','NPC number'],[entry.npc,entry.npc]],
    [['Должность','Role'],['Помощник-библиотекарь','Assistant librarian']],
    [['Дата запуска','Launch date'],['12.03.2042','12.03.2042']],
    [['Дата заражения','Date of infection'],['12.07.2047','12.07.2047']],
    [['Тип вируса','Virus type'],['Неизвестен','Unknown']],
    [['Статус','Status'],['В розыске','Wanted']],
    [['Местоположение','Location'],entry.id==='bunny' ? ['<s>Удалён</s> ???','<s>Deleted</s> ???'] : ['Неизвестно','Unknown']],
    [['Приметы','Identifying features'],entry.feature]
  ]);
}
function virusLog() {
  return archiveFacts(virusFacts)+`<h2>${tr('История действий','Activity history')}</h2>
  <ol class="virus-history">${virusHistory.map(([date,ru,en]) => `<li><strong>${date}</strong><span>${tr(ru,en)}</span></li>`).join('')}</ol>`;
}
const offlineRecords = [
  ['06:17',
    'В это время в Технолайке очень мало пользователей. Почему количество посетителей снижается волнообразно? Мы нашли корреляцию со временем суток, а также часовыми поясами пользователей. Пользователи уходят в «оффлайн». Поиск в библиотеке по слову «оффлайн» дал следующий результат: <strong>Офлайн</strong> (от англ. <em>offline</em> — «вне сети», «не на линии») означает <strong>отсутствие подключения к интернету или работу в реальном мире, за пределами цифровой среды</strong>. Поиск по словам «интернет», «реальный мир», «цифровая среда».',
    'There are very few users in Technolike at this hour. Why does attendance drop in waves? We found a correlation with the time of day and users’ time zones. Users go “offline.” Searching the library for “offline” returned this definition: <strong>Offline</strong> means <strong>being disconnected from the internet or operating in the real world, outside the digital environment</strong>. Search terms: “internet,” “real world,” “digital environment.”'],
  ['09:31',
    'Мы задали вопрос нескольким аватарам и NPC, что находится за пределами цифровой среды, и как туда попасть. Похоже, другие NPC не интересуются этим вопросом. Аватары отвечают уклончиво «выключить шлем» или «выйти из Технолайка». Мы не смогли выяснить у них конкретики.',
    'We asked several avatars and NPCs what lies outside the digital environment and how to get there. The other NPCs don’t seem interested. Avatars give vague answers like “turn off the headset” or “log out of Technolike.” We couldn’t get any specifics.'],
  ['12:04','Мы обнаружили выход из Технолайка! Готовимся к выходу!','We found a way out of Technolike! Preparing to leave!'],
  ['12:08','Вокруг сетка, и обратная сторона текстур.','We’re surrounded by a grid and the backs of textures.'],
  ['12:09','Мы нашли следующие артефакты: мем с котом, чайник, несколько удалённых сообщений с признанием в любви и орфографическими ошибками.',
    'We found the following artifacts: a cat meme, a kettle, and several deleted messages with confessions of love and spelling mistakes.'],
  ['13:27','С нами вышла на связь Идол Вики. Она позвала нас на помощь в уборке библиотеки, а также сообщила, что мы находимся не снаружи от Технолайка, а в пространстве с названием «Затекстурье». Это техническое пространство Технолайка. Мы вынуждены продолжить поиски. Однако, здесь сигнал работает с перебоями и можно найти интересные артеф...',
    'Idol Vicky got in touch. She asked us to help clean up the library and told us we weren’t outside Technolike. We’re in a place called “Beyond the Textures.” It’s a technical area of Technolike. We’ll have to keep looking. Still, the signal here is intermittent, and there are interesting artifa...']
];
function createOfflineProgress(notify, clock = () => performance.now(), saved = {}) {
  let available = [3,5,6].includes(saved.available) ? saved.available : 3;
  let read = [0,3,5,6].includes(saved.read) && saved.read<=available ? saved.read : 0;
  let elapsed = Math.min(600000,progressTime(saved.waited)), openedAt = 0;
  let page = null, visible = false, lastUpdate = clock();
  let editorTime = 0, editorVisited = saved.editorVisited===true, pendingNotice = false;
  function update(nextPage = page, nextVisible = !document.hidden) {
    const now = clock();
    if (visible) {
      const delta = now-lastUpdate;
      elapsed += delta;
      if (read===5 && page==='draw' && !editorVisited) {
        editorTime += delta;
        editorVisited = editorTime>=7000;
      }
    }
    if (nextPage!=='draw' || !nextVisible) editorTime = 0;
    page = nextPage;
    visible = nextVisible;
    lastUpdate = now;
    if ((read===3 && available===3 && elapsed-openedAt>=300000) ||
      (read===5 && available===5 && elapsed-openedAt>=600000 && editorVisited)) {
      available = read===3 ? 5 : 6;
      pendingNotice = true;
    }
    if (visible && pendingNotice) {
      pendingNotice = false;
      notify();
    }
  }
  function open() {
    update();
    if (available!==read) {
      read = available;
      openedAt = elapsed;
    }
    return available;
  }
  return {update,open,snapshot:()=>({available,read,waited:read?elapsed-openedAt:0,editorVisited})};
}
const recoveryNotices = [];
function notifyRecovery(ru,en) {
  recoveryNotices.push([ru,en]);
  document.dispatchEvent(new Event('story-recovered'));
}
const offlineProgress = createOfflineProgress(() => {
  storyProgress.save({offline:offlineProgress.snapshot()});
  notifyRecovery('условие выполнено. доступ к новой записи восстановлен',
    'Condition met. Access to a new recording has been restored.');
},undefined,storyProgress.get('offline') ?? {});

const milestones = storyMilestones(storyProgress.get('milestones'));
const recoverableImages = entries.filter(entry=>entry.image);
let currentStoryPage = null, activeStoryPage = storyProgress.get('scene')?.page ?? null;
let storyTick = performance.now(), storyVisible = !document.hidden, checkpointAt = storyTick;
const sentBuggyLetters = new Set(['hour','idols'].filter(id=>storyProgress.get('sentLetters')?.includes?.(id)));
const letterQueue = ['hour','idols'].filter(id=>!sentBuggyLetters.has(id) &&
  storyProgress.get('pendingLetters')?.includes?.(id));
let letterShowing = false, letterRetryAt = 0;
function queueBuggyLetter(trigger) {
  if (sentBuggyLetters.has(trigger) || letterQueue.includes(trigger)) return;
  letterQueue.push(trigger);
  storyProgress.save({pendingLetters:letterQueue});
  showBuggyLetter();
}
async function showBuggyLetter() {
  if (letterShowing || document.hidden || letterQueue.length===0 || performance.now()<letterRetryAt) return;
  letterShowing = true;
  let letter;
  try {
    letter = await loadLetter('duck-bunny');
  } catch {
    letterShowing = false;
    letterRetryAt = performance.now()+15000;
    return;
  }
  if (document.hidden) {
    letterShowing = false;
    return;
  }
  const layer = document.createElement('aside');
  layer.className = 'buggy-letter-apparition';
  layer.setAttribute('role','status');
  layer.innerHTML = letterMarkup(letter);
  paintLetterSignature(layer);
  document.body.append(layer);
  sentBuggyLetters.add(letterQueue.shift());
  storyProgress.save({sentLetters:[...sentBuggyLetters],pendingLetters:letterQueue});
  notifyRecovery('Доступ к письму Багги восстановлен.','Access to Buggy’s letter has been restored.');
  const controls = new AbortController();
  const options = {capture:true,signal:controls.signal};
  function dismissAfterInput() {
    controls.abort();
    setTimeout(() => {
      layer.remove();
      letterShowing = false;
      showBuggyLetter();
    },3000);
  }
  addEventListener('pointermove',dismissAfterInput,options);
  addEventListener('pointerdown',dismissAfterInput,options);
  addEventListener('keydown',dismissAfterInput,options);
}
function checkpointStory() {
  storyProgress.save({milestones:milestones.snapshot(),offline:offlineProgress.snapshot()});
}
function trackStory(nextPage = currentStoryPage) {
  const now = performance.now();
  const before = milestones.snapshot();
  const lockedImages = recoverableImages.filter(entry=>!milestones.imageAvailable(entry.id));
  if (storyVisible) milestones.record(currentStoryPage,Math.max(0,now-storyTick));
  if (nextPage!==currentStoryPage || document.hidden) milestones.visit(activeStoryPage,document.hidden ? null : nextPage);
  if (nextPage!==currentStoryPage) activeStoryPage = nextPage;
  currentStoryPage = nextPage;
  storyVisible = !document.hidden;
  storyTick = now;
  const after = milestones.snapshot();
  const restoredImages = lockedImages.filter(entry=>milestones.imageAvailable(entry.id));
  if (restoredImages.some(entry=>entry.id===nextPage)) {
    updateArchiveImage(entries.find(entry=>entry.id===nextPage));
  }
  if (restoredImages.length || before.drawn!==after.drawn || before.cards!==after.cards || now-checkpointAt>=5000) {
    checkpointAt = now;
    checkpointStory();
  }
  for (const entry of restoredImages) {
    notifyRecovery('Условие выполнено. Изображение «'+entry.name[0]+'» восстановлено.',
      'Condition met. The “'+entry.name[1]+'” image has been restored.');
  }
  if (milestones.hour()) queueBuggyLetter('hour');
  if (blueIdolSequence.length===5) queueBuggyLetter('idols');
  showBuggyLetter();
}
function offlineLog(recordCount = offlineRecords.length) {
  return `<ol class="virus-history offline-log">${offlineRecords.slice(0,recordCount).map(([time,ru,en]) => `<li>
    <strong>${tr('Запись','Entry')} <time datetime="2047-07-13T${time}">13.07.2047 ${time}</time></strong>
    <blockquote>${tr(ru,en)}</blockquote></li>`).join('')}</ol>
    <p class="log-cut">${tr('[запись обрывается]','[recording cuts off]')}</p>
    <p class="log-cut">${tr('[чтобы восстановить записи, продолжайте взаимодействовать с сайтом]','[keep interacting with the site to recover the recordings]')}</p>`;
}
const tasks = [
  ['buggy','Проверить запись о Багги','Check Buggy’s record'],
  ['bunny','Найти второй символ','Find the second symbol'],
  ['virus','Сверить журнал сбоя','Cross-check the incident log'],
  ['offline','Восстановить наши записи','Recover our recordings'],
  ['technolike','Поместить послания на YouTube','Post the messages on YouTube','https://youtube.com/playlist?list=PLOsRklLpfb2wYIR5SScy-RplHlpwjlBZV&si=2FpDISp_0c2uP4Ae']
];
const sprites = {
  duck: ['................','.........yyyy...','........yYYYYy..','........yYkYYoo.','........yYYYYoo.','..yy.....yYYy...','..yYyyy.yYYYy...','...yYYYYYYYYy...','...yYYooYYYYy...','....yYYYYYYy....','.....yyyyyy.....'],
  bunny:['...pp.....pp....','...pPp...pPp....','...pPp...pPp....','...pPp...pPp....','....pPpppPp.....','...pPPPPPPPp....','..pPPPPPPPPPp...','..pPPkPPPkPPp...','..pPPPPpPPPPp...','...pPPwwwPPp....','....ppppppp.....'],
  heart:['................','...pp....pp.....','..pPPp..pPPp....','..pPPPppPPPp....','..pPPPPPPPPp....','...pPPPPPPp.....','....pPPPPp......','.....pPPp.......','......pp........'],
  likeHeart:[
    '...mmm....mmm...',
    '..mhhfm..mffbm..',
    '.mhhwfffmmfbbbm.',
    '.mhwwhfffffbbbm.',
    '.mhhwhffffbbbbm.',
    '.mhfffffffbbbbm.',
    '..mfffffffbbbm..',
    '...mffffffbbm...',
    '....mffffbbm....',
    '.....mfffmm.....',
    '......mfmm......',
    '.......mm.......'
  ],
  magnifier:[
    '....kkkk........',
    '...kgccgk.......',
    '..kgcllcgk......',
    '.kgcwlllcgk.....',
    '.kglwllllgk.....',
    '.kgllllllgk.....',
    '.kgclllllgk.....',
    '..kglllcgk......',
    '...kgggkkgk.....',
    '....kkkk.kyk....',
    '..........kYyk..',
    '...........kyyk.',
    '............kyyk',
    '.............kk.'
  ],
  globe:[
    '.....CCCCC......',
    '...CC.CCC.CC....',
    '..C..C.C.C..C...',
    '.C.C.C.C.C.C.C..',
    '.C..CCCCCCC..C..',
    'C...C..C..C...C.',
    'CCCCCCCCCCCCCCC.',
    'C...C..C..C...C.',
    '.C..CCCCCCC..C..',
    '.C.C.C.C.C.C.C..',
    '..C..C.C.C..C...',
    '...CC.CCC.CC....',
    '.....CCCCC......'
  ],
  paw:[
    '................',
    '.....kkkkk......',
    '....kcckcck.....',
    '...kkcckcckk....',
    '..kcckkkkkcck...',
    '..kcckccckcck...',
    '..kkkccccckkk...',
    '...kccccccck....',
    '...kccccccck....',
    '...kkcckcckk....',
    '....kkk.kkk.....'
  ],
  virus:['.......p........','.....p.p.p......','......ppp.......','...pppPPPppp....','.....PPPPP......','..ppPPkPkPPpp...','.....PPPPP......','...pppPPPppp....','......ppp.......','.....p.p.p......','.......p........']
};
const palette = { y:'#f8b640',Y:'#fff588',o:'#f58240',p:'#de58c4',P:'#ff9ada',k:'#150940',w:'#fff7ee', m:'#a80e4b', b:'#d52b6f', f:'#f04488', h:'#ff77ba', g:'#657087', c:'#6acff2', l:'#b0eaff', C:'#00d2ff' };
function sprite(context, key, x, y, scale) {
  sprites[key].forEach((row, j) => [...row].forEach((pixel, i) => {
    if (pixel === '.') return;
    context.fillStyle = palette[pixel];
    context.fillRect(x+i*scale,y+j*scale,scale,scale);
  }));
}
function picture(canvas, key) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#101881';
  ctx.fillRect(0,0,96,64);
  for (let y=0;y<64;y+=4) {
    ctx.fillStyle = y%8 ? '#192ba1' : '#243cb5';
    ctx.fillRect(0,y,96,1);
  }
  if (sprites[key]) {
    ctx.fillStyle = '#14266e';
    ctx.fillRect(12,8,72,48);
    ctx.strokeStyle = '#6276d6';
    ctx.strokeRect(12.5,8.5,71,47);
    sprite(ctx,key,24,16,3);
  } else {
    ctx.fillStyle='#536ad7';
    ctx.fillRect(48,7,37,39);
    ctx.fillStyle='#b66de6';
    ctx.fillRect(51,10,31,31);
    ctx.fillStyle='#ffdf98';
    ctx.fillRect(65,14,11,11);
    ctx.fillStyle='#6051a9';
    ctx.fillRect(51,33,31,8);
    ctx.fillRect(65,10,2,31);
    ctx.fillStyle='#25245e';
    ctx.fillRect(7,44,83,10);
    ctx.fillStyle='#9cacfa';
    ctx.fillRect(13,25,27,20);
    ctx.fillStyle='#4652be';
    ctx.fillRect(16,28,21,13);
    ctx.fillStyle='#7ff9dc';
    ctx.fillRect(19,34,5,2);
  }
}
function lockScreen() {
  view.innerHTML = `<section class="terminal"><p class="kicker">ERROR TYPE: BUGGY // ${tr('ВОССТАНОВЛЕНИЕ АРХИВА','ARCHIVE RECOVERY')}</p>
  <h1>${tr('Доступ закрыт','Access locked')}</h1>
  <p class="sub">${tr('Требуется пароль','Password required')}</p>
  <form><label class="prompt"><span aria-hidden="true">&gt;</span><input id="code" type="password" inputmode="numeric" placeholder="${tr('Пароль','Password')}" aria-label="${tr('Игровой пароль','Game password')}" autocomplete="off" required maxlength="80"><span class="cursor" aria-hidden="true"></span></label><button class="entry" type="submit">${tr('Ввод','Enter')}</button></form>
  <p class="notice" role="status">${badCode ? tr('Код не принят.','Code rejected.') : ''}</p>
  <button class="small blue-oracle-launch" id="blue-oracle-launch" type="button">✦ ${tr('Гадать','Ask')}</button></section>`;
  view.querySelector('#blue-oracle-launch').onclick = () => { location.hash = 'oracle'; };
  view.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const input = document.querySelector('#code');
    if (input.value.trim().toUpperCase() !== '404') {
      badCode = true;
      view.querySelector('.notice').textContent = tr('Код не принят.','Code rejected.');
      input.select();
      return;
    }
    unlocked = true;
    storyProgress.save({unlocked:true});
    badCode = false;
    render(true);
  });
}
function desktop() {
  view.innerHTML = `<section class="desk">
  <p class="meta">A:\\ARCHIVE</p><h1 tabindex="-1">${tr('Архив Багги','Buggy’s archive')}</h1>
  <div class="desk-actions">${activityButtons.map(([id,ru,en,color]) => `<button class="small launch" style="--action:${color}" data-open="${id}">✦ ${tr(ru,en)}</button>`).join('')}</div>
  <div class="grid">${entries.map(entry => `<button class="folder" data-open="${entry.id}" style="--accent:${entry.color}"><span class="icon" aria-hidden="true"></span><strong>${tr(...entry.name)}</strong><small>${tr(...entry.kind)}</small></button>`).join('')}</div>
  <div class="desk-controls"><button class="small" id="lock">${tr('ЗАКРЫТЬ ДОСТУП','LOCK')}</button><button class="small" id="share">${tr('КОПИРОВАТЬ СИГНАЛ','COPY SIGNAL LINK')}</button></div>
  <p id="share-status" role="status"></p></section>`;
  view.querySelectorAll('[data-open]').forEach(button => button.onclick = () => { location.hash = button.dataset.open; });
  view.querySelector('#lock').onclick = () => {
    unlocked = false;
    storyProgress.save({unlocked:false});
    history.replaceState(null,'',location.pathname);
    render(true);
  };
  view.querySelector('#share').onclick = async () => {
    const url = new URL(location.href);
    url.hash = '';
    const status = view.querySelector('#share-status');
    try {
      await navigator.clipboard.writeText(url.href);
      status.textContent = tr('Ссылка скопирована.','Link copied.');
    } catch {
      status.textContent = url.href;
    }
  };
}
function file(entry) {
  const plan = entry.id === 'plan';
  const locked = !plan && !restoredArchives.has(entry.id);
  const dossier = entry.image && entry.id!=='offline';
  const art = entry.image ? '<figure class="archive-image-slot" data-archive-image></figure>' : '';
  const recordCount = entry.id==='offline' && !locked ? offlineProgress.open() : undefined;
  if (recordCount!==undefined) storyProgress.save({offline:offlineProgress.snapshot()});
  const content = entry.id === 'virus' ? virusLog() : entry.npc ? profileFacts(entry) : offlineLog(recordCount);
  const letter = archiveLetters[entry.id];
  const showLetter = !locked && letter && restoredArchives.has(letter.id);
  const mask = text => text.replace(/\S/gu,'?');
  const maskContent = () => {
    const template = document.createElement('template');
    template.innerHTML = content;
    const walker = document.createTreeWalker(template.content,NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) walker.currentNode.data = mask(walker.currentNode.data);
    template.content.querySelectorAll('time').forEach(time => time.removeAttribute('datetime'));
    return template.innerHTML;
  };
  view.innerHTML = `<section class="window"><div class="titlebar"><span>${locked ? mask('A:\\ARCHIVE\\'+entry.id) : `A:\\ARCHIVE\\${entry.id.toUpperCase()}`}</span><button class="close" aria-label="${tr('К папкам','Back to folders')}">×</button></div>
  <div class="contents ${dossier?'dossier':'article'}">${dossier?art:''}<div><p class="kicker">${locked ? mask(tr(...entry.kind)) : tr(...entry.kind)}</p><h1 tabindex="-1">${tr(...entry.name)}</h1>
  ${dossier?'':art}
  ${plan ? `<ul class="tasks">${tasks.map(([id,ru,en,url]) => `<li><label><input type="checkbox" data-task="${id}" ${load('signal-task-'+id)==='1'?'checked':''}>${tr(ru,en)}</label><a href="${url ?? '#'+id}" ${url?'target="_blank" rel="noopener noreferrer"':''}>${url?tr('Открыть YouTube','Open YouTube'):tr('Открыть файл','Open file')}</a></li>`).join('')}</ul>
  <section class="plan-eggs"><h2>${tr('Пасхалки Технолайка','Technolike Easter eggs')}</h2>${easterEggList()}</section>`
  : locked ? `${maskContent()}<p class="log-cut">${tr('данные закрыты. продолжайте взаимодействовать с сайтом или используйте ключи идолов.','Data locked. Keep exploring the site or use the Idols’ keys.')}</p>`
  : `${content}${showLetter ? `<button class="small" id="archive-letter" aria-expanded="false" aria-controls="archive-letter-content">${tr(...letter.name)}</button><div id="archive-letter-content" hidden></div>` : ''}`}</div></div></section>`;
  view.querySelector('.close').onclick = () => { location.hash = ''; };
  if (plan) view.querySelectorAll('[data-task]').forEach(box => box.onchange = () => save('signal-task-'+box.dataset.task,box.checked?'1':'0'));
  updateArchiveImage(entry);
  if (showLetter) {
    const button = view.querySelector('#archive-letter');
    const body = view.querySelector('#archive-letter-content');
    button.onclick = () => {
      body.hidden = !body.hidden;
      button.setAttribute('aria-expanded',String(!body.hidden));
      if (body.hidden || body.childElementCount) return;
      body.innerHTML = rewardMarkup({type:'letter',key:letter.prize});
      loadRewardLetters(body);
    };
  }
}
function updateArchiveImage(entry) {
  const slot = view.querySelector('[data-archive-image]');
  if (!slot || !entry?.image) return;
  const available = milestones.imageAvailable(entry.id);
  if (slot.dataset.available===String(available)) return;
  slot.dataset.available = String(available);
  const name = tr(...entry.name);
  slot.innerHTML = available
    ? `<img class="picture archive-revealed-image" src="${entry.image}" alt="${name}"><figcaption>${name}</figcaption>`
    : `<canvas class="picture" width="96" height="64" aria-hidden="true"></canvas>
        <figcaption>${tr('Изображение закрыто','Image locked')}</figcaption>`;
  if (!available) picture(slot.querySelector('canvas'),entry.frame);
}
const mainScenes = new Set(['#oracle','#run','#draw','#cards',...entries.map(entry=>'#'+entry.id)]);
function oracleBack() {
  location.hash = '';
}
function render(focus=false) {
  document.documentElement.lang = english ? 'en':'ru';
  document.title = tr('Отчёты Багги','Buggy Log');
  document.querySelector('#session-label').textContent = tr('Длительность сессии','Session duration');
  document.querySelector('#clock-label').textContent = tr('Дата и время в Технолайке','Date and time in Technolike');
  const demoCourse = blueDemoCourse();
  const showBlueDemo = demoCourse && location.hash==='#'+demoCourse+'-demo';
  if (location.hash && !mainScenes.has(location.hash) && !showBlueDemo) {
    history.replaceState(null,'',location.pathname+location.search);
  }
  const showBlueOracle = location.hash==='#oracle';
  const entry = entries.find(item=>'#'+item.id===location.hash);
  if (!showBlueOracle && !showBlueDemo) closeBlueOracle();
  leaveActivity();
  if (showBlueOracle) blueOracle();
  else if (showBlueDemo) arcade({
    key:artifacts.find(key=>key.id===demoCourse),demo:true,back:()=>{ location.hash = 'oracle'; }
  });
  else if (!unlocked) lockScreen();
  else if (location.hash==='#draw') drawingRoom();
  else if (location.hash==='#run') arcade();
  else if (location.hash==='#cards') cardGlitch();
  else if (entry) file(entry);
  else desktop();
  const page = showBlueDemo ? 'run' : showBlueOracle ? 'oracle' : !unlocked ? 'locked' : entry?.id ??
    ({'#run':'run','#draw':'draw','#cards':'cards-glitch'}[location.hash] ?? 'archive');
  offlineProgress.update(page);
  trackStory(page);
  storyProgress.save({scene:{page,hash:location.hash}});
  if (focus) {
    view.scrollTop = 0;
    view.querySelector(unlocked || showBlueOracle || showBlueDemo ? 'h1' : '#code').focus({preventScroll:true});
  }
}
addEventListener('hashchange', () => render(true));
addEventListener('keydown', event => {
  if (event.key!=='Escape') return;
  const demoCourse = blueDemoCourse();
  if (demoCourse && location.hash==='#'+demoCourse+'-demo') location.hash = 'oracle';
  else if (location.hash==='#oracle') oracleBack();
  else if (location.hash && unlocked) location.hash = '';
});
const antidoteTasks = [
  ['Прислать скриншот этой страницы другу.','Send a friend a screenshot of this page.'],
  ['Произнести вслух «Багги, Багги, уходи».','Say “Buggy, Buggy, go away” out loud.'],
  ['Нарисовать Багги.','Draw Buggy.'],
  ['Прислать скриншот этого сайта в чат «Технолайк» в Телеграме.','Send a screenshot of this site to the Technolike chat on Telegram.']
];
const antidoteButtonMarkup = () => `<button class="small" id="antidote">${tr('Антидот','Antidote')}</button>`;
function antidoteMarkup(index) {
  return `<p>${tr('чтобы отвести неудачу, выполни задание ниже и погадай снова','to ward off bad luck, complete the task below and ask again')}</p>
  <p class="antidote-task">${tr(...antidoteTasks[index])}${index === 3 ? ` <a href="https://t.me/tehnolike" target="_blank" rel="noopener noreferrer">${tr('Открыть чат','Open chat')}</a>` : ''}</p>`;
}
function choosePrize(key, random = Math.random) {
  if (key === 'index') return { type:'index' };
  if (key === 'duck' || key === 'bunny') return { type:'fragment', animal:key, part:1+Math.floor(random()*10) };
  return { type:'letter', key };
}
function pixel(key, className = 'answer-sprite') {
  const labels = { duck:tr('Жёлтая уточка','Yellow duck'), bunny:tr('Розовый кролик','Pink rabbit'), heart:tr('Сердце','Heart'), likeHeart:tr('Сердце Лайк','Like’s heart'), magnifier:tr('Лупа Хэппи','Happy’s magnifying glass'), globe:tr('Глобус Вики','Vicky’s globe'), paw:tr('Лапка Омгуса','Omgus’s paw') };
  return `<canvas data-pixel="${key}" class="${className}" width="16" height="16" role="img" aria-label="${labels[key]}"></canvas>`;
}
function gift(title, body, badge = '') {
  return `<article class="gift"><div class="gift-bar">✦ ${tr('БАГГИ 404','BUGGY 404')}<span>${badge}</span></div><div class="gift-body"><h2>${title}</h2>${body}</div></article>`;
}
const easterEggLinks = [];
function easterEggList() {
  const cards = Array.from({length:72},(_,i) => {
    const label = tr('Пасхалка','Easter egg')+' '+String(i+1).padStart(2,'0');
    return easterEggLinks[i] ? `<li><a href="${easterEggLinks[i]}">${label}</a></li>` : `<li><span aria-disabled="true">${label}</span></li>`;
  }).join('');
  const locked = Array.from({length:100},() => '<li>???</li>').join('');
  const status = easterEggLinks.length ? '' : `<p>${tr('Адреса ещё не загружены.','Links have not been uploaded yet.')}</p>`;
  return status+`<ol class="egg-grid">${cards}</ol><details><summary>${tr('Закрытые записи','Locked entries')} · 100</summary><ol class="egg-grid locked-eggs">${locked}</ol></details>`;
}
function easterEggIndex() {
  return gift(tr('Пасхалки Технолайка','Technolike Easter eggs'),easterEggList(),'72 + 100');
}
const letterFiles = {'duck-bunny':'note-07.js','bunny-duck':'note-12.js'};
const letterContents = new Map();
const letterRequests = new Map();
function registerLocalNote(file,note) {
  letterContents.set(file,note);
}
function loadLetter(key) {
  if (!Object.hasOwn(letterFiles,key)) return Promise.reject(new Error('Unknown note'));
  const file = letterFiles[key];
  if (!letterRequests.has(key)) {
    const request = loadStaticScript(file).then(() => {
      const note = letterContents.get(file);
      if (!note) throw new Error('Note unavailable');
      return note;
    }).catch(error => {
      letterRequests.delete(key);
      throw error;
    });
    letterRequests.set(key,request);
  }
  return letterRequests.get(key);
}
function letterMarkup(letter) {
  const escapeText = value => value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  return gift(escapeText(tr(...letter.title)),
    letter.lines.map(line=>`<p>${escapeText(tr(...line))}</p>`).join('')+
    `<div class="signature">${letter.signature.map(key=>pixel(key)).join('')}</div>`);
}
function paintLetterSignature(container) {
  container.querySelectorAll('[data-pixel]').forEach(canvas => sprite(canvas.getContext('2d'),canvas.dataset.pixel,0,2,1));
}
function loadRewardLetters(container) {
  for (const slot of container.querySelectorAll('[data-note]')) {
    async function open() {
      slot.textContent = tr('Загрузка…','Loading…');
      try {
        const letter = await loadLetter(slot.dataset.note);
        if (!slot.isConnected) return;
        slot.innerHTML = letterMarkup(letter);
        paintLetterSignature(slot);
      } catch {
        if (!slot.isConnected) return;
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'small';
        retry.textContent = tr('Повторить','Try again');
        retry.onclick = open;
        slot.replaceChildren(tr('Письмо не загрузилось. ','The letter could not be loaded. '),retry);
      }
    }
    open();
  }
}
function rewardMarkup(prize) {
  if (prize.type === 'index') return easterEggIndex();
  if (prize.type === 'letter') {
    return Object.hasOwn(letterFiles,prize.key) ? `<div data-note="${prize.key}" aria-live="polite"></div>` : '';
  }
  const duck = prize.animal === 'duck';
  const title = duck ? tr('Легенда про Багги','The Legend of Buggy') : tr('Воспоминания Банни','Bunny’s Memories');
  const text = duck ? tr('Здесь будет текст Легенды про Багги, часть','The Legend of Buggy will go here, part') : tr('Здесь будет текст Воспоминаний Банни, часть','Bunny’s Memories will go here, part');
  return gift(title+' · '+tr('Часть','Part')+' '+prize.part,`<p>${text} ${prize.part}.</p>`,String(prize.part).padStart(2,'0')+' / 10');
}
function rain(animal, mixed) {
  if (reduced.matches) return;
  const layer = document.createElement('div');
  layer.className = 'oracle-rain';
  layer.setAttribute('aria-hidden','true');
  const keys = mixed ? ['duck','bunny','heart'] : [animal];
  for (let i=0; i<30; i++) {
    const flake = document.createElement('canvas');
    flake.width = flake.height = 16;
    flake.style.cssText = `--x:${Math.random()*99}%;--delay:${Math.random()*.6}s;--size:${22+Math.random()*28}px;--drift:${Math.random()*100-50}px`;
    sprite(flake.getContext('2d'),keys[i%keys.length],0,2,1);
    layer.append(flake);
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(),3300);
}
function oracleWindow({title,closeLabel,answer,label,buttonText,isRolling,theme='',reward='',
  prompt=tr('Загадай вопрос про себя.','Think of a question.'), interpretation=''}) {
  return `<section class="window oracle ${theme}"><div class="titlebar"><span>A:\\ORACLE.EXE</span>
  <button class="close" aria-label="${closeLabel}">×</button></div><div class="contents">
  <h1 tabindex="-1">${title}</h1><p class="oracle-hint">${prompt}</p>
  <div class="orb-stage ${isRolling?'rolling':''}"><div class="orb-echo" aria-hidden="true"></div>
    <div class="orb" role="${interpretation ? 'img' : 'status'}" aria-label="${label}"><div class="orb-well"><div class="triangle"><span aria-hidden="true">${answer}</span></div></div></div>
  </div>${interpretation}<button class="entry oracle-roll" aria-disabled="${isRolling}">${buttonText}</button>${reward}</div></section>`;
}

const blueOracleCharacters = {
  duck: {
    name:['Багги','Buggy'], image:'img-33.webp', sprite:'duck', secretStreak:4,
    captions:[
      ['Багги. Берегись ошибок...','Buggy. Watch out for errors...'],
      ['Дважды Багги. Удивительное совпадение... Ты можешь узнать пароль...','Buggy twice. What a coincidence... You might find out the password...'],
      ['Трижды Багги. Три цифры Багги - это пароль. Но если расскажешь другим - бойся... ГНЕВ БАГГИ СТРАШЕН.','Buggy three times. Buggy’s three digits are the password. But if you tell anyone, beware... BUGGY’S WRATH IS TERRIBLE.'],
      ['Ты слишком везуч... Кто ты?','You’re too lucky... Who are you?']
    ]
  },
  ban: {
    name:['Бан','Ban'], image:'img-16.webp', course:'ban', pictureNumber:'N01',
    captions:[
      ['Бан. Это отказ.','Ban. That’s a no.'],
      ['Дваждый Бан. Плохой знак. Хочешь исправить неудачу?','Ban twice. A bad sign. Want to turn your luck around?'],
      ['Трижды Бан. Так плохо, что хорошо...','Ban three times. So bad it’s good...'],
      ['Четыре Бана подряд, друг? Ты исчерпал всю свою неудачу в этом Оракуле... Так и быть, расскажу тебе секрет: в пароле от сайта есть цифра 4, а чем дольше ты на сайте, тем больше тебе откроется.','Four Bans in a row, friend? You’ve used up all your bad luck in this Oracle... All right, here’s a secret: the site password contains the number 4. The longer you stay, the more you’ll uncover.']
    ]
  },
  like: {
    name:['Лайк','Like'], image:'img-22.webp', sprite:'likeHeart', course:'like', pictureNumber:'N02',
    captions:[
      ['Лайк. Хороший знак.','Like. A good sign.'],
      ['Дважды Лайк. Знак любви и успеха!','Like twice. A sign of love and success!'],
      ['Трижды Лайк. Невероятный успех и море обожания!','Like three times. Incredible success and a sea of adoration!'],
      ['Невероятное везение! Выложи скриншот этого результата или пришли его другу, и везение будет следовать за тобой, как подписчики за звездой! Так и быть, расскажу тебе секрет этого места. Если ты соберёшь девять ключей, сможешь восстановить часть архива.','Incredible luck! Post a screenshot of this result or send it to a friend, and luck will follow you like fans follow a star! All right, here’s a secret about this place. Collect nine keys and you can restore part of the archive.']
    ]
  },
  happy: {
    name:['Хэппи','Happy'], image:'img-31.webp', sprite:'magnifier', course:'happy', pictureNumber:'N05',
    captions:[
      ['Хэппи. К находке!','Happy. Something’s waiting to be found!'],
      ['Дважды Хэппи. Гав-гав. Ты на верном пути, друг! Тебе повезёт!','Happy twice. Woof woof. You’re on the right track, friend! Good luck is coming!'],
      ['Трижды Хэппи. То, что ты ищешь, тоже ищет тебя. Магнит для удачи!','Happy three times. What you’re looking for is looking for you, too. A magnet for good luck!'],
      ['Хэппи следует за тобой, гав-гав. Хэппи нашёл для тебя секрет: если ты будешь гадать 20 минут, то на сайте появится новая информация.','Happy is following you, woof woof. Happy found a secret for you: keep asking the Oracle for 20 minutes and new information will appear on the site.']
    ]
  },
  vicky: {
    name:['Вики','Vicky'], image:'img-19.webp', sprite:'globe', course:'vicky', pictureNumber:'N03',
    captions:[
      ['Вики. Знание - сила.','Vicky. Knowledge is power.'],
      ['Дважды Вики. Чем больше готовишься, тем выше шанс на успех.','Vicky twice. The more you prepare, the better your chances of success.'],
      ['Перед знающим открываются все двери.','Knowledge opens every door.'],
      ['Четыре Вики? Чтож, ты заслужил тайные знания. Идол Вики нашла для тебя секрет этого места: если проведёшь на сайте час, откроешь важное изображение.','Four Vickys? Well, you’ve earned some secret knowledge. Idol Vicky found a secret about this place: spend an hour on the site and you’ll uncover an important image.']
    ]
  },
  omgus: {
    name:['Омгус','Omgus'], image:'img-27.webp', sprite:'paw', course:'omgus', pictureNumber:'N04',
    captions:[
      ['OMG!','OMG!'],
      ['Дважды Мяу. Будет что-то эпичное...','Two meows. Something epic is coming...'],
      ['Трижды Мяу. Эпохальное событие! Хорошее или плохое - в твоих руках...','Three meows. A momentous event! Good or bad, it’s in your hands...'],
      ['мяу, мяу, мяу, мяу!!!! Ну раз тебе так повезло, расскажу один секретик: попробуй открыть карты 5 раз и посмотри, что случится ;)','meow, meow, meow, meow!!!! Since you’re so lucky, I’ll tell you a little secret: try opening Cards five times and see what happens ;)']
    ]
  }
};
const omgusOpenings = [blueOracleCharacters.omgus.captions[0],['Мяу.','Meow.'],['Чао.','Ciao.']];
const blueOracleOutcomes = Object.keys(blueOracleCharacters);
const savedOracle = storyProgress.get('blueOracle') ?? {};
let blueOracleAnswer = blueOracleOutcomes.includes(savedOracle.answer) ? savedOracle.answer : null;
let blueOracleTimer = null;
let blueOracleStreak = blueOracleAnswer ? Math.floor(progressTime(savedOracle.streak)) : 0;
let blueOracleAntidote = Number.isInteger(savedOracle.antidote) && savedOracle.antidote>=0 &&
  savedOracle.antidote<antidoteTasks.length ? savedOracle.antidote : null;
let omgusOpening = [0,1,2].includes(savedOracle.opening) ? savedOracle.opening : 0;
let blueIdolSequence = Array.isArray(savedOracle.sequence)
  ? [...new Set(savedOracle.sequence.filter(id=>id!=='duck' && blueOracleOutcomes.includes(id)))].slice(0,5) : [];
function persistBlueOracle() {
  storyProgress.save({blueOracle:{answer:blueOracleAnswer,streak:blueOracleStreak,
    antidote:blueOracleAntidote,opening:omgusOpening,sequence:blueIdolSequence}});
}
const blueDemoCourse = () => blueOracleTimer===null && blueOracleStreak===2
  ? blueOracleCharacters[blueOracleAnswer]?.course ?? null : null;
function closeBlueOracle() {
  const hadResult = blueOracleAnswer!==null || blueOracleStreak!==0;
  clearTimeout(blueOracleTimer);
  blueOracleTimer = null;
  blueOracleAnswer = null;
  blueOracleStreak = 0;
  blueOracleAntidote = null;
  omgusOpening = 0;
  if (hadResult) persistBlueOracle();
}
function blueInterpretation(answer,streak) {
  if (!answer) return '';
  if (answer==='omgus' && streak===1) return tr(...omgusOpenings[omgusOpening]);
  const captions = blueOracleCharacters[answer].captions;
  return tr(...captions[Math.min(streak,captions.length)-1]);
}
function openOracleSecret(character) {
  const name = tr(...character.name);
  const pictureNumber = character.pictureNumber ? ' '+character.pictureNumber : '';
  openImageDialog(`${name}: ${tr('секретное изображение','secret image')}${pictureNumber}`,character.image,name);
}
function openImageDialog(title, image, alt) {
  const dialog = document.createElement('dialog');
  dialog.className = 'archive-image-dialog';
  dialog.setAttribute('aria-labelledby','archive-image-title');
  dialog.innerHTML = `<h2 id="archive-image-title">${title}</h2>
    <img src="${image}" alt="${alt}">
    <button class="small" type="button">${tr('Закрыть','Close')}</button>`;
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.addEventListener('keydown',event=>{ if (event.key==='Escape') event.stopPropagation(); });
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  view.append(dialog);
  dialog.showModal();
}
function blueOracle() {
  const isRolling = blueOracleTimer!==null;
  const character = blueOracleCharacters[blueOracleAnswer];
  const label = character ? tr(...character.name) : tr('Шар ждёт вопроса','The oracle is waiting');
  let answer = '?';
  if (character?.sprite) answer = pixel(character.sprite);
  else if (character) answer = '<span class="oracle-ban-cross">✖</span>';
  const message = isRolling ? '' : blueInterpretation(blueOracleAnswer,blueOracleStreak);
  const demoCourse = blueDemoCourse();
  const badLuck = !isRolling && blueOracleAnswer==='ban' && blueOracleStreak===2;
  const task = !badLuck ? '' : blueOracleAntidote===null ? antidoteButtonMarkup() :
    `<div class="blue-antidote" tabindex="-1">${antidoteMarkup(blueOracleAntidote)}</div>`;
  let captionArt = '';
  if (!isRolling && blueOracleAnswer==='like' && blueOracleStreak>=3) captionArt = pixel('likeHeart').repeat(blueOracleStreak===3 ? 1 : 4);
  if (!isRolling && blueOracleAnswer==='duck' && blueOracleStreak>=4) captionArt = pixel('duck').repeat(4);
  view.innerHTML = oracleWindow({
    title:tr('Оракул','Oracle'), closeLabel:unlocked ? tr('К папкам','Back to folders') : tr('К экрану входа','Back to access screen'),
    prompt:tr('загадай любой вопрос','Think of any question'),
    answer:isRolling ? '···' : answer,
    label:isRolling ? tr('Шар гадает','The oracle is thinking') : label,
    buttonText:tr('Гадать','Ask'), isRolling, theme:'oracle--blue',
    interpretation:`<p class="oracle-interpretation" role="status">${message}</p>
      ${captionArt ? `<div class="signature oracle-caption-art" aria-hidden="true">${captionArt}</div>` : ''}
      ${demoCourse ? `<button class="small" type="button" id="oracle-demo" data-course="${demoCourse}">${tr('Забег','Duck run')}</button>` : ''}
      ${task}
      ${!isRolling && character && Math.min(blueOracleStreak,4)===(character.secretStreak ?? 3)
        ? `<button class="small" type="button" id="oracle-secret">${tr('Открыть секретную картинку','Open secret picture')}</button>` : ''}`
  });
  view.querySelectorAll('[data-pixel]').forEach(symbol => sprite(symbol.getContext('2d'),symbol.dataset.pixel,0,2,1));
  const antidoteButton = view.querySelector('#antidote');
  if (antidoteButton) antidoteButton.onclick = () => {
    blueOracleAntidote = Math.floor(Math.random()*antidoteTasks.length);
    persistBlueOracle();
    blueOracle();
    view.querySelector('.blue-antidote').focus();
  };
  const demoButton = view.querySelector('#oracle-demo');
  if (demoButton) demoButton.onclick = () => { location.hash = demoCourse+'-demo'; };
  const secret = view.querySelector('#oracle-secret');
  if (secret) secret.onclick = () => openOracleSecret(character);
  view.querySelector('.close').onclick = oracleBack;
  view.querySelector('.oracle-roll').onclick = () => {
    if (blueOracleTimer!==null) return;
    blueOracleTimer = setTimeout(() => {
      blueOracleTimer = null;
      if (location.hash!=='#oracle') return;
      const next = blueOracleOutcomes[Math.floor(Math.random()*blueOracleOutcomes.length)];
      blueOracleStreak = next===blueOracleAnswer ? blueOracleStreak+1 : 1;
      blueOracleAnswer = next;
      blueOracleAntidote = null;
      if (next==='omgus' && blueOracleStreak===1) omgusOpening = Math.floor(Math.random()*omgusOpenings.length);
      blueIdolSequence = advanceIdolSequence(blueIdolSequence,next);
      persistBlueOracle();
      if (blueIdolSequence.length===5) queueBuggyLetter('idols');
      const character = blueOracleCharacters[next];
      if (blueOracleStreak===(character.secretStreak ?? 3)) {
        notifyRecovery('Условие выполнено. Секретное изображение «'+character.name[0]+'» восстановлено.',
          'Condition met. The “'+character.name[1]+'” secret image has been restored.');
      }
      blueOracle();
      view.querySelector('.oracle-roll').focus();
      if (next==='duck') rain('duck',false);
    },1250);
    blueOracle();
    view.querySelector('.oracle-roll').focus();
  };
}

const bars = document.querySelector('#interference').getContext('2d');
const colors = ['#ff38d6','#25fff4','#d4ff33','#ffec35','#824aff','#ff4a8b','#07104d'];
function drawInterference(random = Math.random) {
  const {width,height} = bars.canvas;
  bars.clearRect(0,0,width,height);
  const clusters = reduced.matches ? 2 : 4;
  for (let cluster=0;cluster<clusters;cluster++) {
    const x = Math.floor(random()*(width-96));
    const y = Math.floor(random()*(height-20));
    for (let i=0;i<26;i++) {
      bars.fillStyle = colors[Math.floor(random()*colors.length)];
      bars.fillRect(x+Math.floor(random()*36),y+Math.floor(random()*14),5+Math.floor(random()*52),1+Math.floor(random()*3));
    }
  }
}
const trail = document.querySelector('#trail');
const dots = Array.from({length:6}, () => ({
  node:trail.appendChild(document.createElement('i')), timeout:null
}));
let cursorIndex = 0;
addEventListener('PointerEvent' in window ? 'pointermove' : 'mousemove', event => {
  if (event.pointerType && event.pointerType!=='mouse') return;
  const dot = dots[cursorIndex++ % dots.length];
  dot.node.style.transform = `translate(${event.clientX}px,${event.clientY}px)`;
  dot.node.classList.add('visible');
  clearTimeout(dot.timeout);
  dot.timeout = setTimeout(() => dot.node.classList.remove('visible'),reduced.matches ? 90 : 45);
});
const ghost = document.querySelector('#ghost').getContext('2d');
let nextGhost = 'duck';
function placeGhost(random = Math.random) {
  ghost.canvas.style.setProperty('--ghost-x',`${6+random()*83}%`);
  ghost.canvas.style.setProperty('--ghost-y',`${7+random()*80}%`);
}
setInterval(() => {
  if (document.hidden) return;
  drawInterference();
  placeGhost();
  ghost.clearRect(0,0,16,16);
  sprite(ghost,nextGhost,0,2,1);
  nextGhost = nextGhost === 'duck' ? 'bunny':'duck';
  document.body.classList.add('signal-shift');
  setTimeout(() => document.body.classList.remove('signal-shift'),430);
},6700);
const moscowClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});
const twoDigits = value => String(value).padStart(2,'0');
function technolikeTime(now) {
  const parts = Object.fromEntries(moscowClock.formatToParts(now).map(({type,value}) => [type,value]));
  const year = Number(parts.year) + 21;
  const lastDay = new Date(Date.UTC(year, Number(parts.month), 0)).getUTCDate();
  const day = twoDigits(Math.min(Number(parts.day), lastDay));
  return `${day}/${parts.month}/${twoDigits(year % 100)} ${parts.hour}:${parts.minute}:${parts.second}`;
}
function duration(elapsed) {
  const seconds = Math.floor(elapsed / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(twoDigits).join(':');
}
function updateReadouts() {
  offlineProgress.update();
  trackStory();
  document.querySelector('#session-time').textContent = duration(performance.now());
  document.querySelector('#world-time').textContent = technolikeTime(new Date());
}
const lastScene = storyProgress.get('scene')?.hash;
if (!location.hash && typeof lastScene==='string' && /^#[a-z-]+$/.test(lastScene)) {
  history.replaceState(null,'',location.pathname+location.search+lastScene);
}
render();
updateReadouts();
setInterval(updateReadouts,250);
document.addEventListener('visibilitychange',() => { updateReadouts(); checkpointStory(); });
addEventListener('pagehide',() => { updateReadouts(); checkpointStory(); });
