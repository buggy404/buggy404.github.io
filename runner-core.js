const Runner = (() => {
  const rate = 60;
  const endTick = 90 * rate;
  const sectionLength = 26*255;
  const ground = 190;
  const playerX = 104;
  const speed = 2.65;
  const screenDistance = Math.ceil(640/speed);
  const foolBoxSpacing = Math.max(screenDistance,Math.round(sectionLength/25));
  const rewards = ['turbo','chill','bunnies','big','laser','fool'];
  const bigScale = 4.25*1.1;
  const duckzillaScale = 6.5*1.5*1.2;
  const timedModes = new Set(['turbo','chill','big','laser','fool']);
  const laserReach = 220;
  const blasterReach = 340;
  const blasterLanes = [-9,0,9];
  const beamTargets = {obstacle:[29,26],box:[15,24],bunny:[16,22],heart:[16,28],'large-bunny':[28,34]};
  const foolCombinations = ['blaster','duckzilla','superchill','superturbo'];
  const repeatModes = {chill:['superchill',10],turbo:['superturbo',6],big:['duckzilla',10],laser:['blaster',10],fool:['full-fool',10]};

  const bonusRoutes = {
    like:      {bunnyDensity:1.37,box:'turbo',       stride:248,height:62,width:136,islandShift:0,arcShift:1,boxEvery:2},
    ban:       {bunnyDensity:1.48,box:'laser',       stride:229,height:54,width:120,islandShift:1,boxEvery:1,hearts:false,moreIslands:true},
    vicky: {
      bunnyDensity:1.28, box:'blaster', stride:275, width:146, boxEvery:2, sectionWaves:30,
      stairs:{gap:62,towers:{0:{floors:12,waves:3},5:{floors:8,waves:2},7:{floors:6,waves:2}}}
    },
    happy:     {bunnyDensity:0.68,box:'superchill',  stride:254,height:58,width:154,islandShift:0,arcShift:1,boxEvery:2,extraObstacle:true},
    omgus:     {bunnyDensity:1.39,box:'turbochill',  stride:240,height:70,width:124,islandShift:1,arcShift:0,boxEvery:1,moreIslands:true,resetBoost:true},
    rose:      {bunnyDensity:0.53,box:'duckzilla',   stride:219,height:65,width:126,islandShift:0,arcShift:2,boxEvery:2,resetBoost:true},
    annette:   {bunnyDensity:1,box:'fool',        stride:272,height:69,width:132,islandShift:2,arcShift:1,boxEvery:1},
    captain:   {bunnyDensity:1.48,box:'laser+turbo', stride:258,height:60,width:144,islandShift:1,arcShift:0,boxEvery:2},
    anonymous: {bunnyDensity:0.90,box:'ultra-pink',  stride:213,width:118,stairs:{waves:8,floors:3,gap:67},boxEvery:1}
  };
  function randomFrom(seed) {
    let value = 2166136261;
    for (const char of seed) value = Math.imul(value ^ char.charCodeAt(0),16777619);
    return () => ((value = (Math.imul(1664525,value)+1013904223) >>> 0)/4294967296);
  }
  function course(seed,offset) {
    const random = randomFrom(seed);
    const bonus = randomFrom(seed+':bonus');
    const objects = [], islands = [], floorSpots = [];
    for (let i = 0; i < 26; i++) {
      const tick = offset+235+i*255;
      objects.push({tick,kind:'obstacle',height:0});
      objects.push({tick:tick+55,kind:'bunny',height:0});
      objects.push({tick:tick+162,kind:'bunny',height:0});
      if (i%3 === 1) {
        [46,85,96,69].forEach((height,index) =>
          objects.push({tick:tick+84+index*10,kind:'bunny',height}));
      }
      if (i%3 === 0) {
        const island = {tick:tick+111,height:72,width:112};
        islands.push(island);
        objects.push({tick:island.tick-10,kind:'large-bunny',height:island.height,islandAt:island.tick});
      }
      if (i%8 === 5) objects.push({tick:tick+201,kind:'heart',height:0});
      else floorSpots.push({tick:tick+207,height:0});
    }
    const totalBoxes = 10+Math.floor(random()*6);
    const islandBoxes = 2+Math.floor(random()*3);
    const islandSpots = islands.map(({tick,height}) => ({tick:tick+10,height,islandAt:tick}));
    for (const [spots,count] of [[islandSpots,islandBoxes],[floorSpots,totalBoxes-islandBoxes]]) {
      for (let i=0;i<count;i++) {
        const [spot] = spots.splice(Math.floor(random()*spots.length),1);
        objects.push({...spot,kind:'box',reward:rewards[Math.floor(random()*rewards.length)],bonusRoll:bonus()});
      }
    }
    return {objects,islands};
  }
  const bonusSectionWaves = route => route.sectionWaves ?? 26;
  function bonusCourse(route,offset,seed) {
    const boxRandom = randomFrom(seed+':bonus-boxes');
    const bunnyRandom = randomFrom(seed+':bonus-bunnies');
    const stairsRandom = randomFrom(seed+':bonus-stairs');
    const objects=[],islands=[];
    function bunnyGroup(kind,tick,height,spacing,details={},maxSpread=Infinity) {
      // Balance route yields without changing what an individual pickup is worth.
      const count = Math.floor(3*route.bunnyDensity+bunnyRandom());
      const width = Math.min(maxSpread,Math.max(2*spacing,(count-1)*Math.min(spacing,7)));
      for (let index=0;index<count;index++) {
        const shift = count===1 ? 0 : width*(index/(count-1)-.5);
        objects.push({kind,tick:tick+shift,height,...details});
      }
    }
    function box(tick,height=0,islandAt) {
      const reward = boxRandom()<1/6 ? 'bunnies' : route.box;
      objects.push({kind:'box',tick,height,reward,islandAt});
    }
    if (!offset) box(85);
    for(let i=0;i<bonusSectionWaves(route);i++) {
      const tick=offset+210+i*route.stride;
      const wave = offset/route.stride+i;
      const stairs = route.stairs;
      const hasHeart = i%8===4 && route.hearts!==false;
      const hasBox = !hasHeart && i%route.boxEvery===0;
      objects.push({kind:'obstacle',tick,height:0});
      const tower = stairs?.towers?.[i%10];
      const floors = tower?.floors ?? (stairs?.waves && wave*stairs.waves%10<stairs.waves ? stairs.floors : 0);
      if (floors) {
        const gapPhase = tower ? Math.floor(stairsRandom()*3) : -1;
        const shortPhase = tower ? Math.floor(stairsRandom()*3) : -1;
        let position = tick+39;
        for (let floor=0;floor<floors;floor++) {
          if (floor) {
            const wideGap = floor%3===gapPhase;
            position += wideGap ? 70+2*Math.floor(stairsRandom()*4) : stairs.gap;
          }
          const short = floor>0 && floor%3===shortPhase;
          const width = short ? 84+12*Math.floor(stairsRandom()*3) : route.width;
          const island = {tick:position,height:38+floor*34,width};
          islands.push(island);
          const details = {islandAt:position};
          const top = floor===floors-1;
          if (top && hasHeart) objects.push({kind:'heart',tick:position,height:island.height,...details});
          else if ((top && hasBox) || (tower && !top && (floor+1)%4===0)) box(position-7,island.height,position);
          else {
            const upperReward = floor>=floors-2 || (tower && floor>=2);
            bunnyGroup(upperReward?'large-bunny':'bunny',position,island.height,12,details,(width-8)/speed);
          }
        }
        if (tower) i += tower.waves-1;
        continue;
      }
      if (route.extraObstacle) objects.push({kind:'obstacle',tick:tick+140,height:0});
      bunnyGroup('bunny',tick+55,0,10);
      bunnyGroup('bunny',tick+route.stride-50,0,10);
      const islandWave = i%3;
      if (!stairs && (islandWave===route.islandShift || route.moreIslands && islandWave===2)) {
        const island={tick:tick+109,height:route.height+(islandWave-1)*3,width:route.width};
        islands.push(island);
        bunnyGroup('large-bunny',island.tick,island.height,16,{islandAt:island.tick});
      } else if (!stairs && islandWave===route.arcShift) {
        [46,84,92,64].forEach((height,index)=>bunnyGroup('bunny',tick+82+index*10,height,3));
      }
      if (hasHeart) objects.push({kind:'heart',tick:tick+route.stride-77,height:0});
      else if (hasBox) box(tick+route.stride-88);
    }
    return {objects,islands};
  }
  function prepareCourse(state,panorama=state.progress) {
    const route = bonusRoutes[state.bonusId];
    const length = route ? route.stride*bonusSectionWaves(route) : sectionLength;
    while (panorama+900 >= state.nextSection*length+235) {
      const index = state.nextSection++;
      const seed = index===0 ? state.seed : state.seed+':section:'+index;
      const next = route ? bonusCourse(route,index*length,seed) : course(seed,index*length);
      state.objects.push(...next.objects);
      state.islands.push(...next.islands);
    }
    if (panorama >= state.nextTrim) {
      const behind = panorama-100;
      state.objects = state.objects.filter(object=>object.tick>=behind);
      state.islands = state.islands.filter(island=>island.tick>=behind);
      state.nextTrim = panorama+255;
    }
  }
  // Version 8 tickets carry the artifact-free course flag for ranked replays.
  const artifactFreeTicket = seed => /^[a-f0-9]{8}-[a-f0-9]{4}-8[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(seed);
  function start(seed = 'practice', bonusId=null, skipArtifact=artifactFreeTicket(seed)) {
    if (!Object.hasOwn(bonusRoutes,bonusId)) bonusId = null;
    const artifactAt = bonusId || skipArtifact ? null : 50*rate;
    const state = {seed,bonusId,artifactAt,artifactSpawned:false,artifactZone:null,artifactCollected:false,artifactNoticeUntil:0,tick:0,endTick:bonusId?35*rate:endTick,progress:0,y:0,velocity:0,grounded:true,jumpAt:null,lives:3,score:0,hit:0,
      objects:[],islands:[],nextSection:0,nextTrim:255,
      modes:{},special:null,specialUntil:0,specialTumble:false,ultraUntil:0,pinkUltra:false,reward:null,rewardBunnies:0,rewardUntil:0,breaks:[],pulls:[],turboTrail:[],stage:'running'};
    prepareCourse(state);
    return state;
  }
  function finishView(state, elapsed) {
    const effect = powers(state);
    const ticks = Math.max(0,elapsed)*rate/1000;
    const progress = state.progress+ticks*effect.pace;
    const signX = Math.round(646-(progress-state.progress)*speed);
    prepareCourse(state,progress);
    const airborne = ticks*(effect.chill && !effect.flip ? .59 : 1);
    const y = Math.max(0,state.y+state.velocity*airborne-.19*airborne*airborne);
    return {signX,visual:{...state,progress,tick:state.tick+Math.floor(ticks),y,grounded:y===0}};
  }
  function powers(state) {
    const active = Object.keys(state.modes).filter(key=>state.modes[key]>state.tick);
    const ultra = state.ultraUntil>state.tick;
    const special = state.specialUntil>state.tick ? state.special : null;
    const turbo = ultra || special === 'superturbo' || active.includes('turbo');
    const chill = ultra || special === 'superchill' || active.includes('chill');
    const flip = turbo && chill;
    const fullFool = special === 'full-fool';
    const big = ultra || fullFool || special === 'duckzilla' || active.includes('big');
    const pinkUltra = ultra && state.pinkUltra;
    const blaster = pinkUltra || special === 'blaster';
    const pace = ultra || special === 'superturbo' ? 1.65 : special === 'duckzilla' ? .8
      : flip ? 1 : turbo ? 1.35 : chill ? .65 : 1;
    const bunnyMultiplier = special === 'superchill' || special === 'duckzilla' ? 3 : fullFool || chill && !flip ? 2 : 1;
    return {active,ultra,special,tumble:Boolean(special && state.specialTumble || ultra && state.bonusId==='anonymous'),turbo,chill,flip,big,pace,blaster,fullFool,pinkUltra,bunnyMultiplier,fool:active.includes('fool'),
      laser:blaster || ultra || active.includes('laser'),
      until:ultra ? state.ultraUntil : special ? state.specialUntil : Math.min(...active.map(key=>state.modes[key]))};
  }
  function duckPose(state, effects) {
    const scale = effects.fullFool ? 9 : effects.special === 'duckzilla' ? duckzillaScale : effects.big ? bigScale : 3;
    const x = playerX-8.5*scale;
    const topOffset = effects.fullFool ? 76 : effects.special === 'duckzilla' ? 115 : effects.big ? 42 : 31;
    const y = ground-topOffset-Math.round(state.y)+(state.y===0 ? Math.floor(state.tick/5)%2 : 0);
    const centerX = x+8.5*scale, centerY = y+5.5*scale;
    const angle = effects.fullFool || effects.tumble ? (state.progress*.13)%(2*Math.PI) :
      effects.fool ? Math.sin(state.tick*.23)*.30 :
      effects.flip && !state.grounded && state.jumpAt !== null ? Math.PI*2*Math.min(1,(state.tick-state.jumpAt)/45) : 0;
    const eyeX = 2*scale, eyeY = -2*scale;
    return {x,y,scale,topOffset,centerX,centerY,angle,eyeX:centerX+eyeX*Math.cos(angle)-eyeY*Math.sin(angle),
      eyeY:centerY+eyeX*Math.sin(angle)+eyeY*Math.cos(angle)};
  }
  function startUltra(state,pink = false) {
    state.pinkUltra = pink;
    state.modes = {};
    state.special = null;
    state.specialUntil = 0;
    state.ultraUntil = state.tick+10*rate;
  }
  function startSpecial(state,name,tumble=false) {
    state.modes = {};
    state.special = name;
    state.specialTumble = tumble;
    const duration = Object.values(repeatModes).find(([mode])=>mode===name)[1];
    state.specialUntil = state.tick+duration*rate;
  }
  function beamSpec(effect,pose) {
    return {x:pose.eyeX,reach:effect.blaster?blasterReach:laserReach,
      ys:effect.blaster?blasterLanes.map(offset=>pose.eyeY+offset):[pose.eyeY]};
  }
  function beamHits(beam,object,x) {
    const size = beamTargets[object.kind];
    if (!size) return false;
    const [half,height] = size;
    return x+half>=beam.x && x-half<=beam.x+beam.reach &&
      beam.ys.some(y=>ground-y>=object.height-4 && ground-y<=object.height+height);
  }
  function addFoolBoxes(state,source) {
    const random = randomFrom(state.seed+':fool-boxes:'+source.tick);
    const scheduled = [source.tick];
    const limit = Math.min(state.progress+10*rate,state.progress+(state.endTick-state.tick));
    let candidate = source.tick+foolBoxSpacing;
    while (candidate<=limit) {
      const zone = state.artifactZone;
      if (zone && candidate>=zone.from && candidate<=zone.to) {
        candidate = zone.to+16;
        continue;
      }
      if (state.objects.some(object=>object.kind==='obstacle' && Math.abs(object.tick-candidate)<33)) {
        candidate+=18;
        continue;
      }
      scheduled.push(candidate);
      candidate+=foolBoxSpacing;
    }
    for (const existing of state.objects) {
      if (existing.kind==='box' && !existing.used && existing.tick>state.progress &&
          scheduled.some(position=>Math.abs(existing.tick-position)<screenDistance)) existing.used=true;
    }
    for (const tick of scheduled.slice(1)) state.objects.push({
      kind:'box',tick,height:0,reward:rewards[Math.floor(random()*rewards.length)],bonusRoll:random()
    });
  }
  function giveBonusReward(state, object) {
    const box = object.reward;
    const scoreBefore = state.score;
    const before = powers(state);
    let reward = box;
    if (box === 'bunnies') {
      state.score += 10*before.bunnyMultiplier;
    } else if (box === 'ultra-pink') {
      if (before.ultra) state.ultraUntil+=10*rate;
      else startUltra(state,true);
    } else if (box === 'fool' && (before.fool || before.fullFool)) {
      reward = 'full-fool';
      if (before.fullFool) state.specialUntil+=10*rate;
      else startSpecial(state,reward);
    } else if (['blaster','superchill','duckzilla'].includes(box)) {
      if (before.special===box) state.specialUntil+=10*rate;
      else startSpecial(state,box);
    } else {
      const modes = box==='turbochill' ? ['turbo','chill'] : box.split('+');
      const until = Math.max(state.tick,...modes.map(mode=>state.modes[mode]??0))+10*rate;
      state.modes = Object.fromEntries(modes.map(mode=>[mode,until]));
    }
    state.reward = reward;
    state.rewardBunnies = state.score-scoreBefore;
    state.rewardUntil = state.tick+2*rate;
  }
  function giveReward(state, object) {
    if (state.bonusId) { giveBonusReward(state,object); return; }
    const before = powers(state);
    const until = state.tick+10*rate;
    const firstOutcome = object.bonusRoll<.5;
    const scoreBefore = state.score;
    let reward = object.reward;
    if (before.ultra) {
      state.score += (firstOutcome ? 5 : 10)*before.bunnyMultiplier;
      if (firstOutcome) state.ultraUntil += 2*rate;
      reward = firstOutcome ? 'ultra-extend' : 'bunnies';
    } else if (before.fullFool) {
      if (timedModes.has(reward)) { startUltra(state,true); reward = 'ultra-pink'; }
      else state.score += 10*before.bunnyMultiplier;
    } else if (before.special || before.active.length === 2) {
      if (before.special && firstOutcome) {
        state.score += 20*before.bunnyMultiplier;
        reward = 'bonus-twenty';
      } else {
        startUltra(state);
        reward = 'ultra';
      }
    } else if (before.fool && timedModes.has(reward)) {
      reward = reward === 'fool' ? 'full-fool' : foolCombinations[Math.min(3,Math.floor(object.bonusRoll*4))];
      startSpecial(state,reward);
    } else if (reward === 'fool') {
      const repeat = repeatModes[before.active[0]];
      if (repeat) {
        [reward] = repeat;
        startSpecial(state,reward,true);
      } else {
        state.modes = {fool:until};
        addFoolBoxes(state,object);
      }
    } else if (timedModes.has(reward)) {
      const repeat = before.active.includes(reward) ? repeatModes[reward] : null;
      if (repeat) {
        [reward] = repeat;
        startSpecial(state,reward);
      } else {
        state.modes[reward] = until;
        const active = powers(state);
        if (active.active.length === 2) {
          for (const key of active.active) state.modes[key] = until;
          reward = active.flip ? 'turbochill' : active.active.slice().sort().join('+');
        }
      }
    } else {
      state.score += 10*before.bunnyMultiplier;
    }
    state.reward = reward;
    state.rewardBunnies = state.score-scoreBefore;
    state.rewardUntil = state.tick+2*rate;
  }
  function breakObject(state,object,kind=object.kind) {
    object.used = true;
    state.breaks.push({kind,tick:object.tick,height:object.height,at:state.tick});
  }
  function cancelBoost(state) {
    state.modes = {};
    state.special = null;
    state.specialUntil = 0;
    state.ultraUntil = 0;
    state.turboTrail.length = 0;
    state.reward = 'boost-lost';
    state.rewardUntil = state.tick+2*rate;
  }
  function placeArtifact(state) {
    if (state.artifactAt===null || state.artifactSpawned || state.tick<state.artifactAt || state.endTick-state.tick<4*rate) return;
    const island = {tick:Math.ceil(state.progress+(610-playerX)/speed-24),height:72,width:112};
    const from = island.tick-75, to = island.tick+83;
    state.artifactZone = {from,to};
    for (const object of state.objects) if (object.tick>=from && object.tick<=to) object.used = true;
    for (const platform of state.islands) if (platform.tick>=from && platform.tick<=to) platform.used = true;
    state.islands.push(island);
    state.objects.push({kind:'artifact',tick:island.tick+24,height:island.height+66,islandAt:island.tick});
    state.artifactSpawned = true;
  }
  function step(state, jump = false) {
    if (state.stage !== 'running') return;
    let effect = powers(state);
    const route = bonusRoutes[state.bonusId];
    const slow = effect.chill && !effect.flip;
    const dinosaur = effect.special === 'duckzilla';
    if (jump && state.grounded) {
      state.velocity = effect.big && !effect.flip ? 9 : 8.4;
      state.jumpAt = state.tick;
    }
    const priorY = state.y;
    const jumpStep = slow || dinosaur ? .59 : 1;
    state.y = Math.max(0,state.y+state.velocity*jumpStep);
    state.progress += effect.pace;
    state.tick++;
    prepareCourse(state);
    placeArtifact(state);
    const pose = duckPose(state,effect);
    if (dinosaur) {
      for (const island of state.islands) {
        const distance = (island.tick-state.progress)*speed;
        if (island.used || distance < -island.width/2 || distance > island.width/2+pose.scale*6) continue;
        breakObject(state,island,'island');
        for (const item of state.objects) if (item.islandAt===island.tick) item.dinosaurPull = true;
      }
    }
    // The duck spans 12 body pixels. Extending the center check by a tenth of
    // that width gives a minimum overlap of 40% at either edge of an island.
    const landing = state.velocity <= 0 && state.islands.find(island =>
      !island.used && priorY >= island.height && state.y <= island.height &&
      Math.abs(island.tick-state.progress)*speed <= island.width/2+1.2*(effect.fullFool?bigScale:pose.scale));
    if (landing) state.y = landing.height;
    state.grounded = Boolean(landing) || state.y === 0;
    state.velocity = state.grounded ? 0 : state.velocity-.38*jumpStep;
    if (!effect.turbo) state.turboTrail.length = 0;
    else if (state.tick%5 === 0) {
      state.turboTrail.push({progress:state.progress,y:state.y,tick:state.tick,scale:pose.scale,topOffset:pose.topOffset});
      if (state.turboTrail.length>10) state.turboTrail.shift();
    }
    state.breaks = state.breaks.filter(event => state.tick-event.at<30);
    state.pulls = state.pulls.filter(event => state.tick-event.at<24);
    let beam = effect.laser ? beamSpec(effect,duckPose(state,effect)) : null;
    for (const object of state.objects) {
      if (object.used) continue;
      const offset = (object.tick-state.progress)*speed;
      if (object.kind === 'artifact') {
        if (object.dinosaurPull || (Math.abs(offset)<=30 && Math.abs(state.y-object.height)<=20)) {
          if (object.dinosaurPull) state.pulls.push({kind:object.kind,tick:object.tick,height:object.height,at:state.tick});
          object.used = true;
          state.artifactCollected = true;
          state.artifactNoticeUntil = state.tick+2*rate;
          state.score += 40;
        }
        continue;
      }
      const bunny = object.kind === 'bunny' || object.kind === 'large-bunny';
      const radius = bunny && effect.big ? 29 : bunny && (effect.chill || effect.flip) ? 25 : 20;
      const obstacle = object.kind === 'obstacle';
      const box = object.kind === 'box';
      const routeResetsBoost = obstacle && route?.resetBoost;
      const resetOnImpact = obstacle && (routeResetsBoost || effect.active.includes('turbo'));
      const obstacleClearance = effect.chill && !effect.flip ? 18 : 22;
      const overlapsObstacle = obstacle && Math.abs(offset)<=19 && state.y<obstacleClearance;
      // Island pickups require reaching their tier, even with a magnet or blaster.
      const onPickupTier = !route?.stairs || object.islandAt===undefined || Math.abs(state.y-object.height)<=22;
      const laserHit = !routeResetsBoost && !(resetOnImpact && overlapsObstacle) && onPickupTier &&
        beam && (effect.blaster || obstacle || box) && beamHits(beam,object,playerX+offset);
      const ultra = state.ultraUntil>state.tick;
      const dinosaurTouch = dinosaur && bunny && Math.abs(offset)<=pose.scale*6+12 &&
        object.height-state.y>=-35 && object.height-state.y<=pose.scale*10+10;
      const pull = object.dinosaurPull || (ultra && onPickupTier && (bunny || object.kind === 'heart') && offset>=-40 && offset<=390) ||
        (effect.special === 'superchill' && bunny && offset>=-30 && offset<=155 && Math.abs(state.y-object.height)<=105);
      const crushRange = ultra ? 390 : effect.special === 'superturbo' ? 145 : dinosaur ? 47 : 0;
      const shatter = !resetOnImpact && crushRange > 0 && obstacle && offset>=-24 && offset<=crushRange;
      if (!laserHit && !pull && !shatter && !dinosaurTouch && Math.abs(offset)>(obstacle?19:radius)) continue;
      if (obstacle) {
        if (laserHit || shatter) {
          breakObject(state,object);
          continue;
        }
        if (!overlapsObstacle || object.contacted) continue;
        object.contacted = true;
        state.hit = state.tick;
        const beforeHit = powers(state);
        if (beforeHit.special || beforeHit.active.length) {
          cancelBoost(state);
          if (resetOnImpact) breakObject(state,object);
          effect = powers(state);
          beam = null;
        } else state.lives = Math.max(0,state.lives-1);
      } else if (laserHit || pull || dinosaurTouch || (onPickupTier && Math.abs(state.y-object.height)<=radius+2)) {
        if (box && !object.dinosaurPull && (laserHit || effect.laser || effect.turbo || ultra)) breakObject(state,object);
        else object.used = true;
        if (pull || (laserHit && !box)) state.pulls.push({kind:object.kind,tick:object.tick,height:object.height,at:state.tick});
        if (bunny) state.score += (object.kind === 'large-bunny' ? 4 : 1)*powers(state).bunnyMultiplier;
        else if (box) giveReward(state,object);
        else state.lives = Math.min(3,state.lives+1);
      }
    }
    if (state.lives === 0) state.stage = 'over';
    else if (state.tick >= state.endTick) state.stage = 'finished';
  }
  function replay(jumps, seed) {
    const state = start(seed);
    const input = new Set(jumps);
    while (state.stage === 'running') step(state,input.has(state.tick));
    return state;
  }
  return {rate,endTick,ground,playerX,speed,laserReach,powers,duckPose,start,step,replay,finishView,beamSpec};
})();
