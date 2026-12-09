const storyProgress = (() => {
  const key = staticStorageScope+'story-v1';
  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return saved && saved.version===1 ? saved : {};
    } catch { return {}; }
  }
  let state = read(), persistent = true;
  function save(patch) {
    state = {...state,...(persistent ? read() : {}),...patch,version:1};
    try { localStorage.setItem(key,JSON.stringify(state)); }
    catch { persistent = false; }
  }
  return {get: name => state[name], save};
})();

function progressTime(value) {
  return typeof value==='number' && Number.isFinite(value) && value>=0 ? value : 0;
}

function storyMilestones(saved) {
  const data = saved ?? {};
  let site = progressTime(data.site), oracle = progressTime(data.oracle);
  let drawn = data.drawn===true, cards = Math.min(5,Math.floor(progressTime(data.cards)));
  let drawTime = 0;
  function record(page, delta) {
    site = Math.min(3600001,site+delta);
    if (page==='oracle') oracle = Math.min(1200001,oracle+delta);
    if (page==='draw' && !drawn) {
      drawTime += delta;
      drawn = drawTime>=3000;
    }
  }
  function visit(oldPage,newPage) {
    if (newPage!==oldPage && newPage==='cards-glitch') cards = Math.min(cards+1,5);
    if (newPage!==oldPage || newPage===null) drawTime = 0;
  }
  function imageAvailable(id) {
    if (id==='buggy') return site>1800000;
    if (id==='bunny') return oracle>1200000 && drawn;
    if (id==='offline') return site>3600000;
    return id==='virus' && cards===5;
  }
  return {record,visit,imageAvailable,hour:()=>site>3600000,snapshot:()=>({site,oracle,drawn,cards})};
}

function advanceIdolSequence(sequence, outcome) {
  if (!['ban','like','vicky','happy','omgus'].includes(outcome)) return [];
  const duplicate = sequence.indexOf(outcome);
  return [...sequence.slice(duplicate+1),outcome];
}
