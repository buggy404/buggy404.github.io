(() => {
  const toast = document.querySelector('#visitor-toast');
  let current = null;
  let hide = null;
  function currentPage() {
    return view.querySelector('h1')?.textContent.trim() || tr('Архив Багги','Buggy’s archive');
  }
  function show(kind,text) {
    current = kind;
    toast.classList.toggle('rare',kind==='rare');
    if (kind==='rare') {
      const duck = document.createElement('canvas');
      duck.width = duck.height = 16;
      duck.setAttribute('aria-hidden','true');
      sprite(duck.getContext('2d'),'duck',0,2,1);
      const from = document.createElement('div');
      from.append(tr('От: Багги','From: Buggy'),duck);
      const message = document.createElement('div');
      message.textContent = tr('Сообщение: «что тебе нужно? кто ты?»','Message: “what do you need? who are you?”');
      toast.replaceChildren(from,message);
    } else {
      const messages = {
        welcome:tr('Поступил новый сигнал. Добро пожаловать, посетитель.','New signal received. Welcome, visitor.'),
        noticed:tr('Багги вас заметил.','Buggy noticed you.'),
        page:tr('Багги знает, что ты на странице «'+currentPage()+'»','Buggy knows you’re on the “'+currentPage()+'” page'),
        analysis:tr('Багги анализирует твои действия.','Buggy is analyzing your actions.'),
        progress:tr('Багги сотрёт твой прогресс, когда ты покинешь страницу.','Buggy will erase your progress when you leave the page.'),
        watch:tr('Багги наблюдает за тобой.','Buggy is watching you.')
      };
      toast.textContent = kind==='recovered' ? tr(...text) : messages[kind];
    }
    toast.classList.add('visible');
    clearTimeout(hide);
    hide = setTimeout(() => {
      current = null;
      toast.classList.remove('visible');
      showNextRecovery();
    },5200);
  }
  function showNextRecovery() {
    if (!document.hidden && current!=='recovered' && recoveryNotices.length &&
      !view.querySelector('dialog.card-glitch[open]')) {
      show('recovered',recoveryNotices.shift());
    }
  }
  function schedule() {
    setTimeout(() => {
      if (!document.hidden && current!=='recovered') {
        const chance = Math.random();
        if (chance<.05) show('rare');
        else if (chance<.15) show('progress');
        else {
          const message = Math.random();
          show(message<.5?'page':message<.75?'analysis':'watch');
        }
      }
      schedule();
    },10000+Math.floor(Math.random()*5001));
  }
  document.addEventListener('story-recovered',showNextRecovery);
  document.addEventListener('visibilitychange',showNextRecovery);
  show('welcome');
  showNextRecovery();
  setTimeout(() => {
    if (current!=='recovered') show('noticed');
    schedule();
  },10000);
})();
