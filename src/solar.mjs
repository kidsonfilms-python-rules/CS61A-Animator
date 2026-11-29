const canvas = document.querySelector('#solar-canvas');
const ctx = canvas.getContext('2d');
const form = document.querySelector('#solar-form');
const list = document.querySelector('#solar-planets');
const pause = document.querySelector('#solar-pause');
const starter = () => [
  { name: 'Azure', color: '#62c9ef', size: 8, orbit: 75, speed: 1, angle: 0 },
  { name: 'Coral', color: '#ff957c', size: 12, orbit: 135, speed: 0.55, angle: 2 },
];
let planets = starter();
let running = true;
let previous;

function updateList() {
  list.replaceChildren();
  planets.forEach((planet, index) => {
    const item = document.createElement('li');
    const label = document.createElement('span');
    label.textContent = planet.name;
    label.style.color = planet.color;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${planet.name}`);
    remove.addEventListener('click', () => { planets.splice(index, 1); updateList(); });
    item.append(label, remove);
    list.append(item);
  });
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const values = new FormData(form);
  planets.push({ name: String(values.get('name')).trim() || 'Planet', color: values.get('color'), size: Number(values.get('size')), orbit: Number(values.get('orbit')), speed: Number(values.get('speed')), angle: 0 });
  updateList();
});
pause.addEventListener('click', () => { running = !running; pause.textContent = running ? 'Pause' : 'Resume'; });
document.querySelector('#solar-reset').addEventListener('click', () => { planets = starter(); running = true; pause.textContent = 'Pause'; updateList(); });
function frame(now) {
  const elapsed = previous === undefined ? 0 : Math.min((now - previous) / 1000, 0.1);
  previous = now;
  const width = canvas.clientWidth, height = canvas.clientHeight;
  const dpr = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
  }
  if (width && height) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#0b1021'; ctx.fillRect(0, 0, width, height);
    ctx.translate(width / 2, height / 2);
    const scale = Math.min(width, height) / 410;
    ctx.scale(scale, scale);
    ctx.fillStyle = '#ffcf62'; ctx.shadowColor = '#ffb22f'; ctx.shadowBlur = 25;
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    for (const planet of planets) {
      if (running) planet.angle += planet.speed * elapsed * 0.5;
      ctx.strokeStyle = '#46516d'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, planet.orbit, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = planet.color; ctx.beginPath(); ctx.arc(Math.cos(planet.angle) * planet.orbit, Math.sin(planet.angle) * planet.orbit, planet.size, 0, Math.PI * 2); ctx.fill();
    }
  }
  requestAnimationFrame(frame);
}
updateList(); requestAnimationFrame(frame);
