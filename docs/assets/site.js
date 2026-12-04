// Hero knob: stretches the title (variable font width) and shifts the riso overprint.
const knob = document.querySelector('[data-stretch]');
if (knob) {
  const out = document.querySelector('[data-stretch-out]');
  const root = document.documentElement;
  const apply = () => {
    const v = Number(knob.value);
    const t = (v - 100) / 50; // -1 .. 1
    root.style.setProperty('--wdth', v);
    root.style.setProperty('--mis-x', `${0.05 + t * 0.06}em`);
    root.style.setProperty('--mis-y', `${0.03 - t * 0.03}em`);
    if (out) out.textContent = v;
  };
  knob.addEventListener('input', apply);
  apply();
}

// Copy-code buttons
const toast = document.createElement('div');
toast.className = 'toast';
toast.setAttribute('role', 'status');
document.body.append(toast);
let toastTimer;
const say = (msg) => {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
};

document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', async () => {
    const src = document.getElementById(btn.dataset.copy);
    try {
      await navigator.clipboard.writeText(src.textContent);
      say('Code copied. Paste it into strudel.cc');
    } catch {
      say('Copy failed. Select the code and copy it by hand');
    }
  });
});
