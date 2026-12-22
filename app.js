// Vow's website. Everything reads fine without this file: the monitors start
// out blocked, and the download is a plain link.
const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- the two monitors: you open YouTube, Vow covers both ---------- */
const desk = $('desk');
let deskTimer = null;
function drift(wait) {
  clearTimeout(deskTimer);
  desk.dataset.state = 'drift';
  deskTimer = setTimeout(() => (desk.dataset.state = 'blocked'), wait);
}
if (!calm) drift(1500);
$('closeTab').addEventListener('click', () => {
  clearTimeout(deskTimer);
  desk.dataset.state = 'work';
  $('deskSay').textContent = 'YouTube closed. Both screens are open again.';
  $('reopen').focus({ preventScroll: true });
});
$('reopen').addEventListener('click', () => {
  drift(calm ? 0 : 700);
  $('deskSay').textContent = 'YouTube opened. Vow covered both screens.';
  setTimeout(() => $('closeTab').focus({ preventScroll: true }), calm ? 20 : 760);
});

/* ---------- the block screen, on this page ---------- */
const takeover = $('takeover');
const reply = $('tkReply');
$('tryIt').addEventListener('click', () => {
  reply.hidden = true;
  $('tkWhy').value = '';
  $('tkForm').hidden = false;
  takeover.showModal();
  $('tkWhy').focus();
});
$('tkLeave').addEventListener('click', () => takeover.close());
$('tkForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!$('tkWhy').value.trim()) {
    reply.textContent = 'Type a reason first, or close the tab.';
    reply.hidden = false;
    return $('tkWhy').focus();
  }
  $('tkForm').hidden = true;
  reply.textContent = 'On your PC, the judge would now decide if that holds up. This is only a web page, so close the tab and carry on.';
  reply.hidden = false;
  $('tkLeave').focus();
});
$('tkWhy').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    $('tkForm').requestSubmit();
  }
});

/* ---------- the pill: which block of the day you're in ---------- */
const pill = $('pill');
const blocks = [...document.querySelectorAll('[data-block]')];
const marks = [...pill.querySelectorAll('.track a')];
pill.hidden = false;
pill.classList.add('off');
let queued = false;
function place() {
  queued = false;
  const mid = innerHeight * 0.55;
  const past = blocks.filter((b) => b.getBoundingClientRect().top < mid);
  const cur = past[past.length - 1];
  const last = blocks[blocks.length - 1].getBoundingClientRect().bottom;
  pill.classList.toggle('off', !cur || last < mid);
  if (!cur) return;
  $('nowTime').textContent = cur.dataset.time;
  $('nowName').textContent = cur.dataset.block;
  marks.forEach((m) => (m.hash === '#' + cur.id ? m.setAttribute('aria-current', 'true') : m.removeAttribute('aria-current')));
}
addEventListener('scroll', () => {
  if (!queued) requestAnimationFrame(place);
  queued = true;
}, { passive: true });
addEventListener('resize', place);
place();

/* ---------- on a phone or a Mac: take the link to your PC ---------- */
const platform = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || '';
if (!/^win/i.test(platform)) {
  $('elsewhere').hidden = false;
  $('heroGet').href = '#download'; // the note is down there; no point fetching an .exe here
}
$('copyLink').addEventListener('click', async () => {
  const link = location.href.split('#')[0];
  const note = $('elsewhere');
  note.setAttribute('role', 'status');
  try {
    await navigator.clipboard.writeText(link);
    note.textContent = 'Link copied. Open it on a Windows PC.';
  } catch (_) {
    note.textContent = 'On a Windows PC, go to ' + link;
  }
});
