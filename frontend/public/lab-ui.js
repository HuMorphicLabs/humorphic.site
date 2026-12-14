// Keep the dialog outside the animated Framer tree so it survives breakpoint changes.
const panel = document.createElement('dialog');
panel.className = 'lab-contact';
panel.setAttribute('aria-labelledby', 'contact-heading');
panel.innerHTML = `
  <button aria-label="Close contact options" autofocus>×</button>
  <h2 id="contact-heading">Contact Humorphic</h2>
  <p>Choose where to message our team.</p>
  <div>
    <a href="https://www.instagram.com/humorphic.labs/" target="_blank" rel="noopener noreferrer">
      <span><svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.7" r=".5"/></svg></span>Instagram
    </a>
    <a href="https://www.linkedin.com/company/humorphic-labs/" target="_blank" rel="noopener noreferrer">
      <span><svg viewBox="0 0 24 24" fill="white"><circle cx="5" cy="5" r="2.1"/><path d="M3 9h4v12H3zM10 9h3.7v1.7C16 7 22 8 22 14v7h-4v-6c0-4-4-4-4 0v6h-4z"/></svg></span>LinkedIn
    </a>
  </div>`;
document.body.append(panel);
panel.querySelector('button').onclick = () => panel.close();
panel.addEventListener('click', event => {
  if (event.target === panel && !panel.matches(':hover')) panel.close();
});
for (const tile of panel.querySelectorAll('a')) {
  tile.onpointermove = event => {
    const rect = tile.getBoundingClientRect();
    tile.style.setProperty('--x', (0.5 - (event.clientY-rect.top)/rect.height)*36+'deg');
    tile.style.setProperty('--y', ((event.clientX-rect.left)/rect.width-0.5)*36+'deg');
  };
  tile.onpointerleave = () => tile.removeAttribute('style');
}
function openContact() {
  if (!panel.open) panel.showModal();
}
document.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (link?.textContent.trim() !== 'Contact us') return;
  event.preventDefault();
  event.stopImmediatePropagation();
  openContact();
}, true);
function checkContact() {
  if (location.hash === '#contact') {
    openContact();
    history.replaceState(null, '', location.pathname + location.search);
  }
}
window.addEventListener('hashchange', checkContact);
checkContact();

