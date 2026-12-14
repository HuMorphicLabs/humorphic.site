(() => {
  const sections = [
    ['Research', '/#services'], ['About', '/about-us'], ['Features', '/#features'],
    ['Gallery', '/#showcase'], ['Robot', '/#pricing']
  ];
  const lab = [
    ['Anatomy', '/humorphic#anatomy'], ['Challenges', '/humorphic#challenges'],
    ['Journey', '/humorphic#journey'], ['Our work', '/humorphic#our-work'],
    ['Stats & team', '/humorphic#stats'], ['Technology', '/humorphic#tech-stack']
  ];
  const social = [
    ['Instagram', 'https://www.instagram.com/humorphic.labs/'],
    ['LinkedIn', 'https://www.linkedin.com/company/humorphic-labs/'],
    ['YouTube', 'https://youtube.com/@humorphiclabs']
  ];
  const links = items => items.map(([text, href]) =>
    `<a href="${href}" ${href.startsWith('https') ? 'target="_blank" rel="noopener noreferrer"' : ''}>${text}</a>`
  ).join('');
  const brand = logo => `<a class="hp-brand" href="/"><img src="/${logo}.png" alt="" width="46" height="46">HumorPHiC labs</a>`;
  const footerIcons = {
    '/about-us': 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.2',
    '/humorphic#anatomy': 'M15 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M3 10h18M9 10v5l-3 7M15 10v5l3 7M9 15h6',
    '/humorphic#challenges': 'M2 20 10 4l4 8 3-5 5 13ZM7 10l3 2 3-2',
    '/humorphic#journey': 'M7 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0M7 5h10a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h10M21 19a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    '/humorphic#our-work': 'M3 7h18v13H3zM8 7V4h8v3M3 12h18M12 11v3',
    '/humorphic#stats': 'M3 3v18h18M8 16v-5M13 16V5M18 16V9',
    '/humorphic#tech-stack': 'M8 7l-5 5 5 5M16 7l5 5-5 5M14 3l-4 18',
    '/#contact': 'M3 5h18v14H3zM3 5l9 8 9-8'
  };
  customElements.define('lab-navigation', class extends HTMLElement {
    connectedCallback() {
      this.innerHTML = `<nav aria-label="Main">${brand('copper')}
        <div class="hp-links">${links(sections)}</div>
        <a class="hp-action" href="/humorphic">Explore lab</a>
        <button aria-label="Toggle menu" aria-expanded="false" aria-controls="hp-menu"><span></span><span></span></button>
        <div id="hp-menu" hidden>${links(sections)}<hr>${links(lab)}<a href="/humorphic">Explore lab</a></div>
      </nav>`;
      const toggle = this.querySelector('button');
      const menu = this.querySelector('#hp-menu');
      const show = value => {
        toggle.setAttribute('aria-expanded', String(value));
        menu.hidden = !value;
      };
      toggle.onclick = () => show(menu.hidden);
      this.dismiss = e => { if (!this.contains(e.target) || e.target.closest('a')) show(false); };
      this.onKey = e => {
        if (e.key === 'Escape' && !menu.hidden) { show(false); toggle.focus(); }
      };
      document.addEventListener('click', this.dismiss);
      document.addEventListener('keydown', this.onKey);
    }
    disconnectedCallback() {
      document.removeEventListener('click', this.dismiss);
      document.removeEventListener('keydown', this.onKey);
    }
  });
  customElements.define('lab-footer', class extends HTMLElement {
    connectedCallback() {
      this.innerHTML = `<footer>
        <div>${brand('bronze')}<p>morphing Metal into a BEING</p><a href="/#contact" class="hp-action">Contact us</a></div>
        <div><strong>Explore</strong>${links(sections)}</div>
        <div><strong>Lab</strong>${links(lab)}</div>
        <div><strong>Social</strong>${links(social)}</div>
        <small>© ${new Date().getFullYear()} HumorPHiC labs</small>
      </footer>`;
      for (const link of this.querySelectorAll('a')) {
        const path = footerIcons[link.getAttribute('href')];
        if (path) link.insertAdjacentHTML('afterbegin', `<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`);
      }
    }
  });
})();
