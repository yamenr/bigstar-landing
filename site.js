/* ===== CONTACT DETAILS — עדכנו כאן ===== */
const CONTACT_EMAIL = "office@5starsnet.com";  // כל הפניות מהאתר נשלחות לכתובת הזו

/* wire up contact links */
const mailLink = document.getElementById('mailLink');
if(mailLink) mailLink.href = "mailto:" + CONTACT_EMAIL;
if(mailLink) mailLink.querySelector('span:last-child').textContent = CONTACT_EMAIL;

/* mobile menu */
const burger = document.getElementById('burger');
const menu = document.getElementById('menu');
burger.addEventListener('click', () => menu.classList.toggle('open'));
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));

/* contact form -> email (office@5starsnet.com) via FormSubmit (no mail-app fallback) */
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
    const res = await fetch('https://formsubmit.co/ajax/' + CONTACT_EMAIL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        'שם': name, 'טלפון': phone, 'חברה / תפקיד': company || '-', 'הודעה': msg || '-',
        _subject: subject, _template: 'table', _captcha: 'false'
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || String(data.success) === 'false') throw new Error(data.message || 'send failed');
    form.reset();
    note.textContent = (EN ? 'Thank you! Your message was sent.' : 'תודה! הפנייה נשלחה ונחזור אליכם בהקדם.');
    btn.textContent = (EN ? 'Sent ✓' : 'נשלח ✓');
  } catch (err) {
    console.error('FormSubmit error', err);
    note.textContent = (EN ? 'Sending failed. Please try again, or email us at: ' : 'השליחה לא הצליחה כרגע. נסו שוב בעוד רגע, או כתבו לנו ישירות: ') + CONTACT_EMAIL;
    btn.disabled = false; btn.textContent = (EN ? 'Send →' : 'שליחה →');
  }
});

/* scroll reveal */
const io = new IntersectionObserver((entries)=>{
  entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
},{threshold:.14});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
