import { createStage } from './pixelStage.js';
import { createSound } from './audio.js';
import { createEffects } from './effects.js';
import { drawCard, cards } from './cards.js';
import { cast, trace, rounds, targetsFor, point, spots, trail, hasSnow } from './physics.js';
const $ = (id) => document.getElementById(id),
  app = $('app'),
  sound = createSound(),
  fx = createEffects($('flurry'));
import { createPixel } from './pixel.js';
import { createDream } from './pixelDream.js';
import { createBridge } from './pixelBridge.js';
const lines = [
  ['下班倒计时', 'Tara', '包都收好了。还有一分钟，\n谁给我寄了封信？'],
  ['一封圣诞心愿', '来自雪镇邮局', '「求圣诞老人送三封信，一起点亮树顶！」\n匹配到的人离我 0 米……我？'],
];
const names = { coffee: '栗子', dj: '阿拍' };
const getName = () => names[m.skill] || '搭子';
const describe = () => (m.skill === 'coffee' ? '栗子会让障碍慢下来' : '阿拍能吸住附近的信');
const text = (id, s) => {
  if ($(id).textContent !== String(s)) $(id).textContent = s;
};
const dressNames = ['下班装', '圣诞帽', '星星雪杖', '魔法礼物袋', '圣诞斗篷'];
let mini = null,
  awaitWin = null,
  practice = false,
  practiceRound = 0,
  runStart = null;
const dataKey = 'tara-snow-v1';
let saved = { album: {}, mute: false, best: 0, unlocked: 0, dress: 0, run: null };
try {
  const val = JSON.parse(localStorage.getItem(dataKey));
  if (val?.album) Object.assign(saved, val);
} catch {}
function save() {
  try {
    localStorage.setItem(dataKey, JSON.stringify(saved));
  } catch {}
}
let stage,
  hold = null,
  modal = '',
  currentCard = 0,
  fromLibrary = false,
  returnToCard = false,
  flash = 0,
  last = 0;
const m = {
  t: 0,
  age: 0,
  round: 0,
  step: 0,
  mode: 'cover',
  phase: 'ready',
  rotation: 0,
  opening: false,
  storyIndex: 0,
  score: 0,
  perfect: 0,
  shot: cast(0, 0),
  p: { x: 0, y: 2.96 },
  clock: 0,
  targets: [],
  failures: 0,
  misses: 0,
  skill: '',
  dress: saved.dress || 0,
  pet: 0,
  flyT: 0,
};
const screen = {
  cover: 'cover',
  post: 'post',
  story: 'story',
  chat: 'chat',
  wardrobe: 'wardrobe',
  play: 'game',
  reward: 'reward',
  summit: 'finale',
  finale: 'finale',
  card: 'card',
};
const at = (el, x, y) => {
  el.style.left = x + 'px';
  el.style.top = y + 'px';
};
function soundView() {
  sound.setMuted(saved.mute);
  $('sound')
    .querySelector('use')
    .setAttribute('href', saved.mute ? '#mute' : '#music');
  $('sound').setAttribute('aria-label', saved.mute ? '开启声音' : '关闭声音');
}
soundView();
function swap(mode) {
  if (mini) {
    mini.dispose?.();
    mini = null;
  }
  awaitWin = null;
  app.dataset.round = String(m.round);
  const pixel = mode === 'play' && m.round > 0;
  $('pixels').hidden = !pixel;
  if (pixel) $('pixels').setAttribute('aria-label', rounds[m.round].name);
  $('world').style.visibility = pixel ? 'hidden' : '';
  $('flurry').style.visibility = mode === 'play' && m.round > 0 ? 'hidden' : '';
  $('paws').hidden = mode !== 'play' || m.round !== 2;
  $('resumeRun').hidden = !saved.run;
  $('aside').hidden = true;
  if (mode === 'cover') {
    m.dress = saved.dress || 0;
    practice = false;
  }
  if (mode !== 'play') app.dataset.phase = '';
  m.mode = mode;
  m.age = 0;
  m.rotation = 0;
  app.dataset.mode = mode;
  hold = null;
  for (const n of new Set(Object.values(screen))) $(n).hidden = n !== screen[mode];
  $('album').hidden = mode !== 'cover';
  $('stop').hidden = mode !== 'play';
  $('sound').hidden = ['play', 'card', 'wardrobe'].includes(mode);
  $('tools').style.justifyContent = mode === 'play' ? 'flex-end' : 'space-between';
  const box = $(screen[mode]);
  box.classList.remove('enter');
  if (mode !== 'play') {
    void box.offsetWidth;
    box.classList.add('enter');
  }
  if (mode !== 'cover' && mode !== 'card') flash = 0.21;
  sound.setScene(pixel ? 'pixel' : mode === 'summit' ? 'finale' : mode);
}
function setOverlay(name) {
  if (m.phase === 'aim') resetPose();
  hold = null;
  modal = name;
  $('overlay').hidden = !name;
  $('pauseMenu').hidden = name !== 'pause';
  $('collection').hidden = name !== 'album';
  $('chapters').hidden = name !== 'map';
  if (name === 'pause') text('how', rounds[m.round].how);
  if (name === 'pause') {
    $('sound').hidden = false;
    $('pauseMenu').prepend($('sound'));
    $('sound').style.cssText = 'left:3cqw;right:auto;position:absolute;top:3cqw;';
  } else if ($('sound').parentElement !== $('tools')) {
    $('tools').insertBefore($('sound'), $('stop'));
    $('sound').style.cssText = '';
    $('sound').hidden = ['play', 'card'].includes(m.mode);
  }
  sound.pause(!!name || document.hidden);
  last = performance.now();
}
function closeOverlay() {
  setOverlay('');
  if (returnToCard) {
    $('card').hidden = false;
    returnToCard = false;
  }
}
// Some touch browsers retarget the synthesized click to the newly revealed screen.
let handledTouch = false;
document.addEventListener(
  'pointerdown',
  () => {
    handledTouch = false;
  },
  true,
);
document.addEventListener(
  'click',
  (e) => {
    if (handledTouch && e.detail > 0) {
      e.preventDefault();
      e.stopImmediatePropagation();
      handledTouch = false;
    }
  },
  true,
);
function on(id, cb) {
  const button = $(id);
  // Touch drags and flings can suppress the following compatibility click. Handle taps once on release.
  let touch;
  const invoke = (e) => {
    e.stopPropagation();
    sound.unlock();
    if (id !== 'sound') sound.play('tap');
    cb(e);
  };
  button.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && e.isPrimary) touch = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  button.addEventListener('pointercancel', () => {
    touch = null;
  });
  button.addEventListener('pointerup', (e) => {
    const a = touch;
    touch = null;
    if (
      !a ||
      a.id !== e.pointerId ||
      Math.hypot(e.clientX - a.x, e.clientY - a.y) > 12 ||
      !button.contains(document.elementFromPoint(e.clientX, e.clientY))
    )
      return;
    handledTouch = true;
    invoke(e);
  });
  button.addEventListener('click', invoke);
}
on('sound', () => {
  saved.mute = !saved.mute;
  soundView();
  save();
  sound.play('select');
});
on('retry', () => location.reload());
on('stop', () => setOverlay('pause'));
on('dismiss', closeOverlay);
on('resume', closeOverlay);
function home() {
  setOverlay('');
  swap('cover');
}
on('home', home);
on('restart', () => {
  setOverlay('');
  retry();
});
on('avatar', () => {
  m.pet = 1;
  const msgs = [
    '我的包里真的能装下圣诞树吗？',
    '今天不加班，只加一颗星！',
    '有人陪我去树顶吗？',
    '小声点，圣诞老人在摸鱼。',
  ];
  text('aside', msgs[(m.pets = (1 + (m.pets ?? -1)) % msgs.length)]);
  $('aside').hidden = false;
  m.talkTime = m.t + 2.3;
});
function wardrobe() {
  swap('wardrobe');
  dress(m.dress);
}
function dress(i) {
  m.dress = i;
  saved.dress = i;
  save();
  m.pet = 1;
  text('wardrobeCount', '已收集 ' + saved.unlocked + ' / 4');
  text('dressLabel', dressNames[i] + '　·　左右滑动换朝向');
  $('outfits').replaceChildren();
  dressNames.forEach((n, k) => {
    const b = document.createElement('button');
    b.textContent = k > saved.unlocked ? '第 ' + k + ' 关' : n;
    b.disabled = k > saved.unlocked;
    b.className = k === i ? 'worn' : '';
    b.onclick = () => {
      sound.play('select');
      dress(k);
    };
    $('outfits').append(b);
  });
}
on('chatExit', home);
on('closet', wardrobe);
on('wardrobeExit', home);
on('map', () => {
  setOverlay('map');
  $('stations').replaceChildren();
  rounds.forEach(({ name }, i) => {
    const b = document.createElement('button');
    b.innerHTML =
      '<b>0' +
      (i + 1) +
      '</b><span>' +
      name +
      '</span><small>' +
      ['弹射', '像素跑酷', '双人协作', '星轨冲刺'][i] +
      '</small><svg><use href="#arrow"/></svg>';
    b.onclick = () => {
      setOverlay('');
      newGame();
      practice = true;
      practiceRound = i;
      chat();
    };
    $('stations').append(b);
  });
});
function newGame() {
  Object.assign(m, {
    score: 0,
    perfect: 0,
    misses: 0,
    failures: 0,
    round: 0,
    step: 0,
    skill: '',
    opening: false,
    storyIndex: 0,
    phase: 'ready',
    pet: 0,
    shield: false,
  });
  fromLibrary = false;
  returnToCard = false;
  practice = false;
  runStart = null;
}
function story(i) {
  if (i === lines.length) return chat();
  m.storyIndex = i;
  const [a, b, c] = lines[i];
  text('storyhead', a);
  text('speaker', b);
  text('line', c);

  $('nextline').firstChild.textContent = i ? '去许个愿 ' : '读信 ';
  m.age = 0;
}
on('start', () => {
  if (!stage) {
    $('fault').hidden = false;
    return;
  }
  newGame();
  swap('story');
  story(0);
});
on('dialog', () => story(m.storyIndex + 1));
on('skip', () => chat());
function chat(skill = '') {
  if (m.mode !== 'chat') swap('chat');
  m.skill = skill;
  m.age = 0;
  m.pet = 0;
  const dj = skill === 'dj';
  text('chatHead', skill ? getName() + '回应了你' : '许个愿，找位搭子');
  text(
    'request',
    !skill
      ? '我会搭桥，想找个搭子一起送信。'
      : dj
        ? '我搭桥，你用鼓点收信，组队吗？'
        : '我能搭桥，能借杯减速咖啡吗？',
  );
  $('response').hidden = !skill;
  $('choice').hidden = !!skill;
  $('join').hidden = !skill;
  text('who', getName());
  text('reply', dj ? '成交！我来吸住信，你在桥头等我。' : '走呀！我帮你减速，过桥就靠你啦。');
  text('pair', practice ? '一起练习 · ' + rounds[practiceRound].name : '坐雪橇出发！');
}
on('coffee', () => chat('coffee'));
on('dj', () => chat('dj'));
on('reselect', () => chat());
on('pair', () => playRound(practice ? practiceRound : 0));
on('resumeRun', () => {
  if (!saved.run) return;
  newGame();
  Object.assign(m, saved.run);
  if (saved.run.summit) finish();
  else if (saved.run.post) startPost();
  else playRound(m.round);
});
const rate = () => (m.skill === 'coffee' ? 0.76 : 1);
const bonus = () => (m.shield ? 0.32 : Math.min(0.22, m.failures * 0.048 + (m.skill === 'dj' ? 0.065 : 0)));
const predict = () => trace(m.shot, 0, m.step, m.clock, bonus(), rate());
function setPhase(p) {
  m.phase = p;
  app.dataset.phase = p;
  m.age = 0;
}
function resetPose() {
  setPhase('ready');
  m.shot = cast(0, 0);
  m.loot = 0;
  m.hit = null;
  m.dotsOn = false;
  m.flyT = 0;
  m.p = { x: 0, y: 2.96 };
  hold = null;
}
function prepare(i) {
  m.step = i;
  m.loot = 0;
  m.chain = 0;
  m.retries = 0;
  m.beatReady = false;
  m.trail = trail(i, 0);

  m.clock = 0;
  m.failures = 0;
  m.shield = false;
  m.strike = null;
  resetPose();
  m.targets = targetsFor(0, i, m.clock);
  if (i) setPhase('arrive');
}
function checkpoint(r) {
  return { score: m.score, perfect: m.perfect, misses: m.misses, skill: m.skill, round: r };
}
function playRound(r) {
  m.round = r;
  m.failures = 0;
  runStart = checkpoint(r);
  if (!practice) {
    saved.run = runStart;
    save();
  }
  swap('play');
  $('roundNo').classList.toggle('practice', practice);
  text('mission', rounds[r].name);
  text('roundNo', practice ? '练习' : '0' + (r + 1));
  text('rightPaw', getName() + '跳');
  $('score').querySelector('b').textContent = m.score;
  for (const id of ['assist', 'power', 'pop', 'badges']) $(id).hidden = true;
  $('guide').hidden = false;
  if (!r) {
    prepare(0);
    $('badges').hidden = false;
  } else {
    setPhase('active');
    const opts = {
      skill: m.skill,
      sound,
      onWin: (v) => {
        awaitWin = v;
      },
      onHit: () => {
        m.misses++;
      },
    };
    mini =
      r === 1
        ? createPixel($('pixels'), opts)
        : r === 2
          ? createBridge($('pixels'), opts)
          : createDream($('pixels'), opts);
    mini.resize();
    mini.update(0);
  }
  paintHUD();
  sound.play('select');
}
function retry() {
  if (runStart) {
    Object.assign(m, runStart);
    playRound(m.round);
  }
}
on('retryLevel', retry);
function release() {
  if (m.mode !== 'play' || modal) return;
  hold = null;
  if (m.shot.pull < 0.12) {
    resetPose();
    return;
  }
  m.hit = predict();
  m.loot = 0;
  m.trail = trail(m.step, m.clock);
  m.flyT = 0;
  m.lastclock = m.clock;
  m.dotsOn = false;
  m.p = point(m.shot, 0);
  setPhase('fly');
  sound.play('launch');
}
function coords(e) {
  const a = app.getBoundingClientRect();
  return [(e.clientX - a.left) / a.width, (e.clientY - a.top) / a.height];
}
function begin(e) {
  if (
    modal ||
    e.target.closest('button') ||
    !e.isPrimary ||
    e.button > 0 ||
    (m.opening && m.mode === 'finale')
  )
    return;
  if (m.mode === 'play' && !mini && m.phase === 'relay') {
    sound.unlock();
    return relayTap();
  }
  if (
    !['reward', 'wardrobe', 'play', 'finale'].includes(m.mode) ||
    (m.mode === 'play' && !mini && m.phase !== 'ready')
  )
    return;
  sound.unlock();
  hold = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    rot: m.rotation,
    time: e.timeStamp,
    moved: false,
  };
  app.setPointerCapture(e.pointerId);
  if (mini) {
    mini.press(...coords(e));
    return;
  }
  if (m.mode === 'play') {
    setPhase('aim');
    sound.play('grab');
  }
}
function moved(e) {
  if (!hold || hold.id !== e.pointerId || modal) return;
  if (mini) {
    mini.move(...coords(e));
    return;
  }
  const dx = e.clientX - hold.x,
    dy = e.clientY - hold.y;
  if (Math.hypot(dx, dy) > 10) hold.moved = true;
  if (m.mode === 'play') {
    const h = app.clientHeight;
    m.shot = cast((dx * 6.15) / h, (dy * 8.6) / h);
    m.dotsOn = m.shot.pull > 0.075;
  } else m.rotation = hold.rot + (dx / app.clientWidth) * 5.6;
}
app.addEventListener('pointerdown', begin);
app.addEventListener('pointermove', moved);
app.addEventListener('pointerup', (e) => {
  if (!hold || e.pointerId !== hold.id) return;
  if (mini) {
    mini.release(...coords(e));
    hold = null;
    return;
  }
  moved(e);
  const origin = hold;
  hold = null;
  if (m.mode === 'play') release();
  else if (m.mode === 'finale' && !origin.moved && e.timeStamp - origin.time < 500) {
    const bounds = app.getBoundingClientRect(),
      gift = stage.project(0, 2.74, 1.94);
    if (
      Math.abs(e.clientX - bounds.left - gift.x) < bounds.width * 0.17 &&
      Math.abs(e.clientY - bounds.top - gift.y) < bounds.height * 0.09
    )
      openBox();
  }
});
function cancel() {
  if (hold && m.mode === 'play' && !mini) resetPose();
  hold = null;
}
app.addEventListener('pointercancel', cancel);
app.addEventListener('lostpointercapture', cancel);
on('leftPaw', () => mini?.press(0.2, 0.9));
on('rightPaw', () => mini?.press(0.8, 0.9));
on('assist', () => {
  m.shield = true;
  sound.play('select');
});
function relayTap() {
  if (m.age < 0.24) return;
  if (!m.beatReady) {
    m.retries++;
    m.misses++;
    m.age = 0;
    m.beatReady = false;
    sound.play('miss');
    return;
  }
  m.chain = 1;
  m.origin = { ...m.p };
  m.targetRelay = partner();
  m.beatReady = false;
  sound.play('launch');
  setPhase('rebound');
}
function partner() {
  return { x: m.hit.target.x > 0 ? -1.01 : 1.01, y: 6.24 + 0.25 * Math.cos(m.t * 3) };
}
function celebrate() {
  const q = m.hit.target;
  const perfect = !m.shield && m.hit.closest < 0.265 && !m.retries;
  const points = (m.shield ? 15 : perfect ? 35 : 25) + m.loot * 3 + m.chain * 15;
  m.score += points;
  m.perfect += +perfect;
  m.strike = { ...m.p };
  m.cheer =
    (perfect ? '完美！ ' : '') +
    (m.chain
      ? '双人接力！'
      : q.type === 'friend'
        ? '和' + getName() + '击掌！'
        : m.loot === 3
          ? '三颗星全中！'
          : '点亮星星！') +
    '  +' +
    points;
  $('score').querySelector('b').textContent = m.score;
  const v = stage.project(m.p.x, m.p.y);
  fx.burst(v.x, v.y, 43);
  flash = 0.095;
  setPhase('boost');
  sound.play(perfect ? 'perfect' : 'pop');
}
function oops() {
  m.fail = { ...m.p };
  m.misses++;
  m.failures++;
  m.cheer = m.hit.blocked ? '被雪球截胡啦！' : m.shot.pull < 0.8 ? '再往下拉一点！' : '试着瞄在它前面';
  setPhase('miss');
  sound.play('miss');
}
function afterBoost() {
  if (m.step < spots.length - 1) return prepare(m.step + 1);
  complete({ score: 0, perfect: 0 });
}
function complete(result) {
  m.score += result.score || 0;
  m.perfect += result.perfect || 0;
  if (!practice) {
    saved.unlocked = Math.max(saved.unlocked, m.round + 1);
    saved.run =
      m.round === 1
        ? { ...checkpoint(2), post: true }
        : m.round < 3
          ? checkpoint(m.round + 1)
          : { ...checkpoint(3), summit: true };
    saved.dress = saved.unlocked;
    save();
  }
  if (m.round === 3) {
    swap('summit');
    sound.play('finale');
    text('endhead', '圣诞老人，上岗！');
    text('endtime', '最后一件 · 圣诞斗篷');
    text('endline', '你和' + getName() + '一起点亮了整棵树。');
    $('unwrap').hidden = true;
    return;
  }
  swap('reward');
  sound.play('win');
  text('achieve', practice ? '单关练习完成' : '装扮 0' + (m.round + 1) + ' / 04');
  text('item', (practice ? '试穿' : '获得') + rounds[m.round].item);
  text(
    'quip',
    [
      describe() + '，你负责把信接稳。',
      '接住了三封信，看看谁能帮上忙吧。',
      '礼物装好啦。跟着' + getName() + '跑，树顶见！',
    ][m.round],
  );
  text('continue', practice ? '回到小屋' : m.round === 1 ? '读信，帮忙牵线' : rounds[m.round].next + '  ›');
  fx.burst(app.clientWidth * 0.5, app.clientHeight * 0.48, 44);
}
on('continue', () => (practice ? home() : m.round === 1 ? startPost() : playRound(m.round + 1)));
const wishes = [
  {
    sender: '小满',
    line: '给室友的围巾越织越窄，能陪我拆一行吗？',
    need: 1,
    answer: '我也拆过七次，来一起数针吧！',
  },
  {
    sender: '冬冬',
    line: '圣诞街演缺一个和弦，我只会弹前半段。能来个人接住后半段吗？',
    need: 0,
    answer: '我带琴来！你起头，我来接。',
  },
  {
    sender: '团子',
    line: '我想拍下整棵树亮起来的瞬间，又怕夜里全拍糊了。',
    need: 2,
    answer: '你去点灯，我带三脚架来拍。',
  },
];
const contacts = [
  ['木木', '弹吉他'],
  ['小羊', '手工编织'],
  ['橘子', '夜景摄影'],
];
let envelope = 0,
  cleanReply = true,
  matched = false,
  mailScore = 0;
function startPost() {
  swap('post');
  envelope = 0;
  mailScore = 0;
  nextWish();
}
function nextWish() {
  matched = false;
  cleanReply = true;
  const w = wishes[envelope];
  text('stamp', '第 ' + (envelope + 1) + ' / 3 封　·　来自' + w.sender);
  text('wishText', w.line);
  text('reason', '');
  $('buddies').replaceChildren();
  $('friends').firstElementChild.textContent = '谁刚好能帮上忙？';
  contacts.forEach(([n, skill], k) => {
    const b = document.createElement('button');
    b.innerHTML = '<b>' + n + '</b><span>' + skill + '</span>';
    b.onclick = () => {
      if (matched) return;
      if (k !== w.need) {
        cleanReply = false;
        sound.play('miss');
        text('reason', n + '更擅长' + skill + '，换位搭子试试。');
        b.disabled = true;
        return;
      }
      matched = true;
      mailScore += cleanReply ? 10 : 5;
      sound.play('perfect');
      m.pet = 1;
      fx.burst(app.clientWidth / 2, app.clientHeight * 0.35, 18);
      text('reason', n + '说「' + w.answer + '」');
      $('friends').firstElementChild.textContent = '牵线成功　✦　+' + (cleanReply ? 10 : 5) + ' 星光';
      const next = document.createElement('button');
      next.id = 'postNext';
      next.textContent = envelope === 2 ? '和' + getName() + '去搭桥' : '拆下一封';
      next.onclick = () => {
        sound.play('tap');
        if (++envelope < wishes.length) nextWish();
        else {
          m.score += mailScore;
          playRound(2);
        }
      };
      $('buddies').replaceChildren(next);
    };
    $('buddies').append(b);
  });
}

function finish() {
  swap('finale');
  text('endhead', '圣诞老人，下班啦！');
  text('endtime', practice ? '单关练习完成' : '18:00　·　装扮 4 / 4');
  text('endline', practice ? '从心愿信出发，完整通关可拆盲盒。' : '点开树下的礼物，收下圣诞祝福。');
  $('unwrap').hidden = false;
  $('unwrap').lastChild.textContent = practice ? '回到小屋' : '拆开圣诞盲盒';
  sound.play('win');
}
function openBox() {
  if (m.mode !== 'finale' || m.opening) return;
  if (practice) {
    home();
    return;
  }
  m.opening = true;
  m.age = 0;
  sound.play('open');
  $('unwrap').hidden = true;
  fx.burst(app.clientWidth * 0.5, app.clientHeight * 0.71, 72);
}
on('unwrap', openBox);
function openCard(n, library = false) {
  currentCard = n;
  fromLibrary = library;
  returnToCard = false;
  setOverlay('');
  swap('card');
  const img = drawCard(document.createElement('canvas'), n, saved.album[n]);
  $('print').src = img.toDataURL('image/png');
  $('print').alt = img.getAttribute('aria-label');
  $('again').textContent = library ? '返回首页' : '再玩一次';
  $('mint').textContent = library ? '我的圣诞收藏' : '圣诞盲盒 · 第 ' + (n + 1) + ' 款';
  $('savehint').textContent = '长按卡片也可以保存';
  sound.play('card');
}
function draw() {
  const pool = cards.map((_, i) => i).filter((i) => !saved.album[i]);
  const list = pool.length ? pool : cards.map((_, i) => i);
  const preferred = m.perfect >= 5 ? 3 : m.misses > 3 ? 2 : m.skill === 'coffee' ? 0 : 5;
  const n =
    list.includes(preferred) && Math.random() < 0.4
      ? preferred
      : list[Math.floor(Math.random() * list.length)];
  saved.album[n] = { score: m.score, perfect: m.perfect, friend: getName() };
  saved.run = null;
  saved.best = Math.max(m.score, saved.best);
  save();
  openCard(n);
}
function collection() {
  returnToCard = m.mode === 'card';
  if (returnToCard) $('card').hidden = true;
  setOverlay('album');
  const count = Object.keys(saved.album).length;
  $('grid').replaceChildren();
  $('count').textContent = count + ' / ' + cards.length;
  $('collectiontip').textContent = count
    ? '点击已获得的卡片，查看你的圣诞锦囊。'
    : '通关四轮，拆开你的第一份圣诞盲盒。';
  cards.forEach((card, i) => {
    const b = document.createElement('button');
    if (saved.album[i]) {
      b.append(drawCard(document.createElement('canvas'), i, saved.album[i]));
      b.setAttribute('aria-label', card.title);
      b.onclick = () => openCard(i, true);
    } else {
      b.textContent = '?';
      b.disabled = true;
    }
    $('grid').append(b);
  });
}
on('album', collection);
on('library', collection);
on('again', () => {
  if (fromLibrary) {
    swap('cover');
    return;
  }
  newGame();
  chat();
});
on('save', () => {
  const a = document.createElement('a');
  a.href = $('print').src;
  a.download = 'Tara-圣诞诸葛卡-' + (currentCard + 1) + '.png';
  document.body.append(a);
  a.click();
  a.remove();
  $('savehint').textContent = '没有弹出下载时，请长按图片保存';
});
function paintHUD() {
  if (mini) {
    $('guide').classList.remove('locked');
    const v = mini.info;
    const total = String(m.score + (v.earned || 0));
    const counter = $('score').querySelector('b');
    if (counter.textContent !== total) counter.textContent = total;
    text('goal', v.goal);
    text('hint', v.hint);
    $('progress').firstElementChild.style.transform = 'scaleX(' + v.progress + ')';
    if (m.round === 2) {
      const p = $('paws');
      if (p.dataset.action !== v.action) p.dataset.action = v.action;
      if (p.dataset.side !== String(v.side)) p.dataset.side = v.side;
    }
    return;
  }
  const aim = m.phase === 'aim',
    still = m.phase === 'ready',
    chat = m.phase === 'miss' || m.phase === 'boost';
  const q = m.targets[0],
    relay = m.phase === 'relay';
  const target =
    q.type === 'bell' ? '撞响金铃' : q.type === 'friend' ? '和' + getName() + '击掌' : '接住星星';
  text('goal', m.step + 1 + ' / ' + spots.length + '　' + (relay ? '双人接力' : target));
  $('progress').firstElementChild.style.transform =
    'scaleX(' + (m.step + +(m.phase === 'boost')) / spots.length + ')';
  $('guide').hidden = !(aim || still || relay);
  $('power').hidden = !aim;
  $('power').firstElementChild.style.width = m.shot.pull * 100 + '%';
  $('assist').hidden = !(still && !m.shield && m.failures >= 3);
  text('assist', hasSnow(m.step) ? '请' + getName() + '挡雪球' : '请' + getName() + '帮忙瞄准');
  $('pop').hidden = !chat;
  const guide = $('guide');
  guide.classList.toggle('locked', !!((aim && m.hit?.target) || (relay && m.beatReady)));
  text(
    'hint',
    relay
      ? m.beatReady
        ? '现在点！和' + getName() + '接力'
        : m.retries && m.age < 0.65
          ? '别急，等两圈重合'
          : '等光圈收拢，再点屏幕'
      : aim
        ? m.hit?.target
          ? '松手，起飞！'
          : m.shot.pull < 0.82
            ? '再往下拉一点'
            : m.hit?.blocked
              ? '小心雪球！等它过去'
              : '左右微调，等星光亮起'
        : m.step === 0
          ? '按住下拉，瞄准搭子松手'
          : m.shield
            ? '搭子来帮忙了，瞄准再松手'
            : m.step === 1
              ? '往反方向拉，瞄准大星星'
              : hasSnow(m.step)
                ? '避开雪球，' + target
                : q.type === 'bell'
                  ? '先撞金铃，再点一下接力'
                  : '穿过星星，额外加分',
  );
  if (chat) {
    text('cheer', m.cheer);
    $('pop').style.top = m.phase === 'boost' ? '19%' : '48%';
  }
  const label = $('badges').firstElementChild;
  label.hidden = !still || !!m.step;
  if (!label.hidden) {
    const pos = stage.project(q.x, q.y + 1.08);
    textLabel(label, getName() + '，接住我！');
    at(label, pos.x, pos.y);
  }
}
function textLabel(el, s) {
  if (el.textContent !== s) el.textContent = s;
}
function update(dt) {
  m.t += dt;
  m.age += dt;
  m.pet = Math.max(0, m.pet - dt * 1.44);
  if (m.t > m.talkTime) $('aside').hidden = true;
  if (mini) {
    mini.update(dt);
    if (awaitWin) complete(awaitWin);
  } else if (m.mode === 'play') {
    const r = rate();
    if (m.phase === 'aim' || m.phase === 'ready' || m.phase === 'arrive') m.clock += dt * r;
    if (m.phase === 'aim') m.hit = predict();
    if (['ready', 'aim', 'arrive'].includes(m.phase)) m.trail = trail(m.step, m.clock);
    if (m.phase === 'relay') {
      const period = Math.max(1.27, 2.1 - 0.085 * m.step) + Math.min(0.72, m.retries * 0.25);
      m.ring = Math.abs(((m.age / period) % 1) * 2 - 1);
      m.beatReady = m.ring < 0.29 + Math.min(0.36, m.retries * 0.115);
      m.targetRelay = partner();
    }
    if (m.phase === 'rebound') {
      const a = Math.min(1, m.age / 0.57);
      m.p = {
        x: m.origin.x * (1 - a) + m.targetRelay.x * a,
        y: m.origin.y * (1 - a) + m.targetRelay.y * a + 1.45 * Math.sin(Math.PI * a),
      };
      if (a === 1) celebrate();
    }
    if (m.phase === 'arrive' && m.age > 0.47) resetPose();
    if (m.phase === 'fly') {
      const tick = m.hit.target ? m.hit.tick : m.hit.nearTime;
      m.flyT = Math.min(m.age * 0.71, tick);
      m.clock = m.lastclock + m.flyT * r;
      m.p = point(m.shot, m.flyT);
      for (const key of m.trail) {
        if (key.taken || Math.hypot(m.p.x - key.x, m.p.y - key.y) > 0.51) continue;
        key.taken = true;
        m.loot++;
        const v = stage.project(key.x, key.y);
        fx.burst(v.x, v.y, 10);
        sound.play('select');
      }
      if (m.flyT >= tick) {
        if (m.hit.target?.type === 'bell') {
          m.p = { x: m.hit.target.x, y: m.hit.target.y };
          m.origin = { ...m.p };
          m.targetRelay = partner();
          m.ring = 1;
          m.beatReady = false;
          setPhase('relay');
          sound.play('perfect');
          const v = stage.project(m.p.x, m.p.y);
          fx.burst(v.x, v.y, 32);
        } else if (m.hit.target) celebrate();
        else oops();
      }
    } else if (m.phase === 'boost' && m.age > 1.56) afterBoost();
    else if (m.phase === 'miss' && m.age > 1.18) resetPose();
    m.targets = targetsFor(m.round, m.step, m.clock);
  } else if (m.mode === 'summit' && m.age > 3.15) finish();
  else if (m.mode === 'finale' && m.opening && m.age > 0.94) draw();
  if (flash > 0) {
    flash = Math.max(0, flash - dt);
    $('flash').style.opacity = flash * 2.4;
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  if (!stage || modal || document.hidden || m.mode === 'card') return;
  if (m.mode === 'cover' && now - last < 32) return;
  const dt = Math.min(0.085, Math.max(0, (now - last) / 1000));
  last = now;
  update(dt);
  if (!mini) {
    stage.render(m);
    fx.draw(m, dt);
  }
  if (m.mode === 'play') paintHUD();
}
function resize() {
  stage?.resize();
  fx.resize();
  mini?.resize();
}
window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    cancel();
    if (m.mode === 'play' && !modal) setOverlay('pause');
  }
  sound.pause(document.hidden || !!modal);
  last = performance.now();
});
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (modal) closeOverlay();
    else if (m.mode === 'play') setOverlay('pause');
    else if (['chat', 'wardrobe', 'story'].includes(m.mode)) home();
    return;
  }
  if (m.mode === 'play' && !mini && m.phase === 'relay' && e.code === 'Space' && !e.repeat && !modal) {
    e.preventDefault();
    relayTap();
    return;
  }
  if (!mini || modal || e.repeat) return;
  const dir = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }[e.code];
  if (dir && m.round === 2) {
    e.preventDefault();
    mini.press(0.5 + dir * 0.25, 0.7);
    return;
  }
  if (dir && m.round === 3) {
    e.preventDefault();
    mini.press(0.5, 0.6);
    mini.release(0.5 + dir * 0.14, 0.6);
    return;
  }
  if ((e.code === 'Space' || e.code === 'ArrowUp') && m.round !== 2) {
    e.preventDefault();
    mini.press(0.5, 0.5);
    mini.release(0.5, 0.5);
  }
});
try {
  stage = createStage($('world'));
  requestAnimationFrame(frame);
} catch (e) {
  console.error(e);
  $('fault').hidden = false;
}

document.fonts.load('24px Fusion');
$('resumeRun').hidden = !saved.run;
