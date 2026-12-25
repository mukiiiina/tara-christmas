import {
  surface,
  sky,
  town,
  horizon,
  pass,
  pineLine,
  castle,
  tile,
  box,
  cross,
  bulb,
  glow,
  festiveStar,
  present,
  fir,
} from './pixel.js';
import { drawHero } from './room.js';
// Keep the line breaks: each wish is set as a short couplet on the printed card.
export const cards = [
  {
    title: '神机妙算，准点下班',
    skill: '时间管理',
    fortune: '给明天的自己留点活儿，\n今晚的包里只装圣诞树。',
  },
  {
    title: '借东风，顺便借个肩膀',
    skill: '寻找同路人',
    fortune: '你想去的地方，刚好有人顺路。\n先从一句「一起吗」开始吧。',
  },
  { title: '卧龙今天也要冬眠', skill: '战略性休息', fortune: '给自己批一晚的假，\n让好运替你值个夜班。' },
  {
    title: '星星刚好够得着',
    skill: '精准出手',
    fortune: '那颗你惦记了很久的星星，\n今年，记得给自己摘一颗。',
  },
  { title: '妙计藏在下一句', skill: '花式破冰', fortune: '一句「你也喜欢这个？」\n说不定是新故事的第一行。' },
  {
    title: '一拍即合，好事成双',
    skill: '默契击掌',
    fortune: '把这张卡送给你的搭子，\n下次见面，先补一个击掌。',
  },
];

// Rasterize the same art at 225×300, then draw crisp text onto the 900×1200 keepsake.
const editions = [
  ['#281b43', '#ffcd78', 0],
  ['#103344', '#85f4d8', 1],
  ['#391b47', '#ffa6c3', 2],
  ['#202753', '#ffdc83', 1],
  ['#381a50', '#f7b6ff', 0],
  ['#281f49', '#95e1ff', 2],
];
export function drawCard(canvas, index, { score = 0, perfect = 0, friend } = {}) {
  const n = Number.isInteger(index) && cards[index] ? index : 0,
    card = cards[n];
  const [night, gold, part] = editions[n],
    cream = '#fff3cd',
    a = surface(225, 300);
  box(a, 0, 0, 225, 300, night);
  a.save();
  a.beginPath();
  a.rect(5, 5, 215, 174);
  a.clip();
  a.drawImage(sky(225, 300, part), 0, -1);
  tile(a, part ? pass(300, 184, part) : horizon(300, 185), 95);
  tile(a, [town, pineLine, castle][part](300, 183), [25, 43, 92, 60, 118, 182][n]);
  box(a, 5, 6, 215, 45, '#100d2f63');
  for (const s of [-1, 1]) {
    const x = 112 + s * 95;
    fir(a, x, 180, 75 + 13 * Number(s > 0), '#122447', '#bbdcff', true);
    present(a, x, 185);
  }
  glow(a, 109, 106, 74, gold, 0.55);
  box(a, 6, 173, 214, 8, '#cfeaff');
  box(a, 6, 173, 214, 3, cream);
  drawHero(a, n % 2 === 1 ? 90 : 109, 171, 1.4, {
    outfit: 4,
    pose: ['idle', 'win', 'idle', 'jump', 'win', 'win'][n],
    scale: 1.82,
    flip: n === 2,
  });
  if (n % 2 === 1)
    drawHero(a, 155, 171, 0.89, {
      skill: friend === '栗子' ? 'coffee' : 'dj',
      pose: 'win',
      flip: true,
      scale: 1.08,
    });
  for (let i = 0; i < 6; i++) {
    const x = [40, 177, 47, 164, 79, 187][i],
      y = [91, 106, 131, 71, 72, 134][i];
    if (i % 3 === n % 3) festiveStar(a, x, y);
    else cross(a, x, y, 2, gold);
  }
  a.restore();
  box(a, 4, 181, 217, 1, gold);
  box(a, 5, 183, 215, 72, cream);
  box(a, 5, 256, 215, 1, gold);
  for (let i = 0; i < 4; i++) {
    const off = 1 + i;
    const line = i % 2 ? night : gold;
    box(a, off, off, 225 - off * 2, 1, line);
    box(a, off, 299 - off, 225 - off * 2, 1, line);
    box(a, off, off, 1, 300 - off * 2, line);
    box(a, 224 - off, off, 1, 300 - off * 2, line);
  }
  for (const x of [8, 216]) for (const y of [8, 291]) bulb(a, x, y, gold, 5);
  canvas.width = 900;
  canvas.height = 1200;
  const c = canvas.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.drawImage(a.canvas, 0, 0, 900, 1200);
  c.textBaseline = 'middle';
  function label(str, x, y, size, col = cream, align = 'center', max = 822) {
    c.font = size + 'px Fusion, monospace';
    c.textAlign = align;
    c.fillStyle = col;
    c.fillText(str, x, y, max);
  }
  label('TARA', 60, 77, 42, gold, 'left');
  label('NO. 0' + (n + 1) + ' / 06', 839, 77, 36, gold, 'right');
  label('圣 诞 诸 葛 卡', 450, 148, 56, night);
  label('圣 诞 诸 葛 卡', 450, 142, 56, cream);
  label(card.title, 450, 806, 58, '#9e2442');
  card.fortune.split('\n').forEach((s, i) => label(s, 450, 895 + i * 56, 39, night));
  label('技能  ' + card.skill, 59, 1094, 35, gold, 'left', 323);
  label(friend ? '和' + friend + '一起登顶' : '圣诞树顶见！', 59, 1142, 32, cream, 'left', 338);
  label('星光  ' + score + '    完美  ' + perfect, 840, 1117, 37, cream, 'right', 405);
  canvas.setAttribute(
    'aria-label',
    [card.title, card.fortune, card.skill, friend].filter(Boolean).join('，'),
  );
  return canvas;
}
