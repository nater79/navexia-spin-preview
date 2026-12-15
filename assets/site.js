const select = selector => document.querySelector(selector);
for (const article of document.querySelectorAll('article')) {
  const label = document.createElement('b');
  label.textContent = 'Matching NAICS';
  article.append(label);
  for (const id of article.dataset.codes.split(' ')) {
    const row = select('#n' + id).cloneNode(true);
    row.removeAttribute('id');
    article.append(row);
  }
}
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
function switcher(menu, panels) {
  const items = [...select(panels).children];
  const buttons = items.map((item, i) => {
    const button = document.createElement('button');
    button.textContent = item.dataset.step ? (i+1) + '. ' + item.dataset.step : item.querySelector('h3').textContent;
    button.onclick = () => {
      if (item.dataset.step) delivery.pause();
      show(i);
    };
    button.onkeydown = event => {
      const targets = {
        ArrowRight:i+1, ArrowDown:i+1, ArrowLeft:i-1, ArrowUp:i-1,
        Home:0, End:items.length-1
      };
      if (!Object.hasOwn(targets,event.key)) return;
      event.preventDefault();
      const next = buttons[(targets[event.key]+items.length)%items.length];
      next.focus();
      next.click();
    };
    select(menu).append(button);
    return button;
  });
  let current;
  function show(index) {
    current = index;
    select(menu).style.setProperty('--progress', (index+1)/items.length);
    items.forEach((item,i) => {
      item.hidden = index !== i;
      buttons[i].setAttribute('aria-pressed', String(i === index));
    });
  }
  show(0);
  return () => show((current+1)%items.length);
}
switcher('#choices','#result');
const nextStep = switcher('#steps','#stage');

function autoplay(toggle, advance, delay, region) {
  const button = select(toggle);
  let timer;
  function setPlaying(play) {
    clearInterval(timer);
    timer = play ? setInterval(advance, delay) : null;
    button.hidden = !motion.matches;
    button.textContent = play ? 'Pause' : 'Resume';
    if (region) region.setAttribute('aria-live', play ? 'off' : 'polite');
  }
  button.onclick = () => setPlaying(!timer);
  motion.addEventListener('change', () => setPlaying(motion.matches));
  setPlaying(motion.matches);
  return {pause: () => setPlaying(false)};
}
const delivery = autoplay('#stepToggle',nextStep,7000,select('#stage'));
const nodes = [...document.querySelectorAll('.console li')];
let active = 0;
function highlight() {
  nodes.forEach((node,i) => node.classList.toggle('active',i === active));
  select('.console ol').style.setProperty('--position',active);
}
highlight();
autoplay('#flowToggle', () => {
  active = (active+1)%nodes.length;
  highlight();
},2400);

const sourcing = select('#sourceExample');
sourcing.hidden = false;
sourcing.onclick = () => {
  select('#choices button:nth-child(5)').click();
  select('#result').focus();
};

// Project a folded surface of points onto the hero.
const canvas = select('canvas');
const ctx = canvas.getContext('2d');
function draw() {
  const scale = Math.min(devicePixelRatio,2);
  const w = canvas.width = canvas.clientWidth * scale;
  const h = canvas.height = canvas.clientHeight * scale;
  ctx.fillStyle = '#64ffde';
  for(let i=0;i<100;i++){
    const v=i/100;
    ctx.globalAlpha=.17+.8*Math.pow(Math.cos(v*6),4);
    for(let j=0;j<178;j++){
      const u=j/177;
      const x=u*w;
      const y=h*(.51+.24*Math.sin(u*6.8+v*2.6-1.1)+
        (v-.5)*(.5+.23*Math.cos(u*10))+.08*Math.sin(u*12-v*4));
      ctx.beginPath();
      ctx.arc(x,y,scale*(.55+1.25*v)*Math.min(1,w/scale/650),0,Math.PI*2);
      ctx.fill();
    }
  }
}
if(ctx) new ResizeObserver(draw).observe(canvas);
