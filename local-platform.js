const staticStorageScope = 'buggy-pages:'+location.pathname.replace(/(?:\/index\.html|\/)$/i,'')+':';
function loadStaticScript(path) {
  return new Promise((resolve,reject) => {
    const script = document.createElement('script');
    script.src = path;
    script.onload = () => { script.remove(); resolve(); };
    script.onerror = () => { script.remove(); reject(new Error('Local file unavailable')); };
    document.head.append(script);
  });
}

function localRunId() {
  if (typeof crypto.randomUUID==='function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = bytes[6]&15 | 64;
  bytes[8] = bytes[8]&63 | 128;
  const hex = Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}

const arcadeRequest = (() => {
  const day = 86400000;
  const noonUtc = 9*3600000;
  const key = staticStorageScope+'leaderboard-v1';
  let state = {period:null,scores:[],runs:{}};

  function read() {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      if (data && Array.isArray(data.scores) && data.runs && typeof data.runs==='object') state = data;
    } catch { /* Local play still works in memory when storage is blocked. */ }
  }
  function write() {
    try { localStorage.setItem(key,JSON.stringify(state)); }
    catch { /* Keep this attempt playable without durable storage. */ }
  }
  function refresh(now) {
    const period = Math.floor((now-noonUtc)/day)*day+noonUtc;
    read();
    if (state.period!==period) {
      state.period = period;
      state.scores = [];
    }
    for (const [ticket,started] of Object.entries(state.runs)) {
      if (now-started>900000) delete state.runs[ticket];
    }
    return period;
  }
  const byRank = (a,b) => b.score-a.score || a.at-b.at || (a.player<b.player ? -1 : a.player>b.player ? 1 : 0);

  return async function request(path,data) {
    const now = Date.now();
    const period = refresh(now);
    if (path==='ranking') {
      write();
      return {scores:state.scores.map(({nickname,score})=>({nickname,score})),period,resetIn:period+day-now};
    }
    if (path==='run') {
      const id = localRunId();
      const ticket = data?.skipArtifact===true ? id.slice(0,14)+'8'+id.slice(15) : id;
      state.runs[ticket] = now;
      write();
      return {ticket};
    }
    if (path==='reward') {
      const leader = state.scores[0];
      if (!leader || leader.ticket!==data?.ticket) throw new Error('leader');
      const limit = {duck:10,bunny:10,antidote:4,'duck-bunny':1,'bunny-duck':1,index:1};
      if (!Object.hasOwn(limit,data.key) || !Number.isInteger(data.part) || data.part<1 || data.part>limit[data.key]) {
        throw new Error('reward');
      }
      if (leader.reward) {
        if (leader.reward.key===data.key && leader.reward.part===data.part) return leader.reward;
        throw new Error('leader');
      }
      leader.reward = {key:data.key,part:data.part};
      write();
      return leader.reward;
    }
    if (path!=='score' || !Object.hasOwn(state.runs,data?.ticket)) throw new Error('run');
    const nickname = typeof data.nickname==='string' ? data.nickname.normalize('NFKC').trim() : '';
    if (!/^[\p{L}\p{N}_-]{2,18}$/u.test(nickname)) throw new Error('nickname');
    if (!Array.isArray(data.jumps) || data.jumps.length>300 ||
      data.jumps.some((tick,i)=>!Number.isInteger(tick) || tick<0 || tick>=Runner.endTick || (i && tick<=data.jumps[i-1]))) {
      throw new Error('inputs');
    }
    const score = Runner.replay(data.jumps,data.ticket).score;
    const player = nickname.toLowerCase();
    const existing = state.scores.find(row=>row.player===player);
    if (!existing || score>existing.score) {
      state.scores = state.scores.filter(row=>row.player!==player);
      state.scores.push({nickname,player,score,at:now,ticket:data.ticket});
      state.scores.sort(byRank);
      state.scores.length = Math.min(state.scores.length,20);
    }
    delete state.runs[data.ticket];
    const position = state.scores.findIndex(row=>row.ticket===data.ticket);
    const rank = position<0 ? null : position+1;
    write();
    return {score,rank,first:rank===1,period};
  };
})();
