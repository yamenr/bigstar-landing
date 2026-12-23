/* ===== CONTACT DETAILS — עדכנו כאן ===== */
const CONTACT_EMAIL = "office@5starsnet.com";  // כל הפניות מהאתר נשלחות לכתובת הזו

const FORM_KEY = '416fde6d-8f01-4bee-9af4-fa33e9d42c7b';  // Web3Forms public key, delivers to office@

/* wire up contact links */
const mailLink = document.getElementById('mailLink');
if(mailLink) mailLink.href = "mailto:" + CONTACT_EMAIL;
if(mailLink) mailLink.querySelector('span:last-child').textContent = CONTACT_EMAIL;

/* mobile menu */
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
burger.addEventListener('click', () => menu.classList.toggle('open'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));

/* contact form -> email (office@5starsnet.com) via Web3Forms */
const EN = document.documentElement.lang === 'en';
const cf = document.getElementById('contactForm');
if (cf) cf.addEventListener('submit', async function(e){
  e.preventDefault();
  const form = this;
  if (form._honey.value) return; // spam bot
  const name = document.getElementById('name').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const company = document.getElementById('company').value.trim();
  const msg = document.getElementById('msg').value.trim();
  if(!name || !phone){ alert((EN ? 'Please enter your name and phone' : 'נא למלא שם וטלפון')); return; }

  const btn = document.getElementById('sendBtn');
  const note = document.getElementById('formNote');
  const subject = 'פנייה חדשה מהאתר — ' + name;
  btn.disabled = true; btn.textContent = (EN ? 'Sending...' : 'שולח...');

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        'שם': name, 'טלפון': phone, 'חברה / תפקיד': company || '-', 'הודעה': msg || '-',
        access_key: FORM_KEY, subject: subject, from_name: '5starsnet.com'
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success !== true) throw new Error(data.message || 'send failed');
    form.reset();
    note.textContent = (EN ? 'Thank you! Your message was sent.' : 'תודה! הפנייה נשלחה ונחזור אליכם בהקדם.');
    btn.textContent = (EN ? 'Sent ✓' : 'נשלח ✓');
  } catch (err) {
    console.error('Form error', err);
    note.textContent = (EN ? 'Sending failed. Please try again, or email us at: ' : 'השליחה לא הצליחה כרגע. נסו שוב בעוד רגע, או כתבו לנו ישירות: ') + CONTACT_EMAIL;
    btn.disabled = false; btn.textContent = (EN ? 'Send →' : 'שליחה →');
  }
});

/* scroll reveal */
const io = new IntersectionObserver((entries)=>{
  entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
},{threshold:.14});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

/* gold dust: canvas[data-dust] holds the number of specks */
{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tones = ['255,240,190', '255,222,125', '245,194,66', '214,150,40'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  document.querySelectorAll('canvas[data-dust]').forEach(cv => {
    const c = cv.getContext('2d'), n = +cv.dataset.dust, big = n > 50;
    let W = 0, H = 0, run = false, last = 0;
    const born = (p, first) => {
      // most specks start around the star, some trail along the letters
      const star = Math.random() < .62;
      p.x = star ? rnd(.14, .56) : rnd(.35, .9);
      p.y = star ? rnd(.12, .72) : rnd(.35, .85);
      p.vx = rnd(-.012, .03); p.vy = rnd(-.012, .04);
      p.r = big ? (Math.random() < .12 ? rnd(1.6, 2.5) : rnd(.4, 1.4)) : rnd(.4, 1.1);
      p.t = tones[Math.random() * tones.length | 0];
      p.life = rnd(2.4, 6); p.age = first ? rnd(0, p.life) : 0;
      p.tw = rnd(2, 6); p.ph = rnd(0, 6.3);
      return p;
    };
    const dots = Array.from({ length: n }, () => born({}, true));
    const size = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    };
    const draw = dt => {
      c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'lighter';
      for (const p of dots) {
        p.age += dt; if (p.age > p.life) born(p);
        p.x += p.vx * dt; p.y += p.vy * dt;
        const a = Math.sin(Math.PI * p.age / p.life) * (.6 + .4 * Math.sin(p.age * p.tw + p.ph));
        if (a <= 0) continue;
        const x = p.x * W, y = p.y * H;
        c.fillStyle = `rgba(${p.t},${a})`;
        c.beginPath(); c.arc(x, y, p.r, 0, 6.3); c.fill();
        if (p.r > .9) { c.fillStyle = `rgba(${p.t},${a * .16})`; c.beginPath(); c.arc(x, y, p.r * 3.4, 0, 6.3); c.fill(); }
        if (p.r > 1.6) {
          const l = p.r * 4.5 * a; c.strokeStyle = `rgba(${p.t},${a * .8})`; c.lineWidth = .7;
          c.beginPath(); c.moveTo(x - l, y); c.lineTo(x + l, y); c.moveTo(x, y - l); c.lineTo(x, y + l); c.stroke();
        }
      }
    };
    const loop = now => { if (!run) return; draw(Math.min((now - last) / 1000, .05)); last = now; requestAnimationFrame(loop); };
    new ResizeObserver(() => { size(); if (still || !run) draw(0); }).observe(cv);
    if (!still) new IntersectionObserver(([e]) => {
      const on = e.isIntersecting; if (on && !run) { run = true; last = performance.now(); requestAnimationFrame(loop); } run = on;
    }).observe(cv);
  });
}
