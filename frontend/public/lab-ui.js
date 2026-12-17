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

// Member Profile Catalogue custom element (auto-syncs with /lab-members/catalogue)
(() => {
  const CATALOGUE_URL = '/lab-members/catalogue';
  const POLL_INTERVAL_MS = 8000;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // Lightbox dialog kept outside Framer tree
  const lightbox = document.createElement('dialog');
  lightbox.className = 'hp-mc-dialog';
  lightbox.setAttribute('aria-labelledby', 'hp-mc-dlg-name');
  lightbox.innerHTML = `
    <div class="hp-mc-dialog-body">
      <div class="hp-mc-dialog-head">
        <div class="hp-mc-dialog-title-wrap">
          <h3 id="hp-mc-dlg-name" class="hp-mc-dialog-name"></h3>
          <span id="hp-mc-dlg-role" class="hp-mc-dialog-role"></span>
        </div>
        <button type="button" class="hp-mc-dialog-close" aria-label="Close profile gallery">&times;</button>
      </div>
      <div class="hp-mc-dialog-media">
        <img id="hp-mc-dlg-img" alt="" />
        <button type="button" class="hp-mc-dialog-nav hp-mc-dialog-prev" aria-label="Previous photo">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <button type="button" class="hp-mc-dialog-nav hp-mc-dialog-next" aria-label="Next photo">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
        </button>
      </div>
      <div id="hp-mc-dlg-thumbs" class="hp-mc-dialog-thumbs"></div>
    </div>`;
  document.body.append(lightbox);

  let activeMember = null;
  let activeIdx = 0;

  const dlgName = lightbox.querySelector('#hp-mc-dlg-name');
  const dlgRole = lightbox.querySelector('#hp-mc-dlg-role');
  const dlgImg = lightbox.querySelector('#hp-mc-dlg-img');
  const dlgThumbs = lightbox.querySelector('#hp-mc-dlg-thumbs');
  const dlgPrev = lightbox.querySelector('.hp-mc-dialog-prev');
  const dlgNext = lightbox.querySelector('.hp-mc-dialog-next');

  function renderLightboxImage() {
    if (!activeMember || !activeMember.images.length) return;
    const total = activeMember.images.length;
    activeIdx = ((activeIdx % total) + total) % total;
    const current = activeMember.images[activeIdx];
    dlgImg.src = current.url;
    dlgImg.alt = `${activeMember.name} - ${activeMember.title}`;
    const hasMany = total > 1;
    dlgPrev.hidden = !hasMany;
    dlgNext.hidden = !hasMany;
    dlgThumbs.hidden = !hasMany;
    if (hasMany) {
      dlgThumbs.innerHTML = activeMember.images
        .map(
          (img, i) => `
          <button type="button" class="hp-mc-dialog-thumb ${i === activeIdx ? 'is-active' : ''}" data-idx="${i}" aria-label="View photo ${i + 1}">
            <img src="${escapeHtml(img.url)}" alt="${escapeHtml(activeMember.name)} thumbnail ${i + 1}" loading="lazy" />
          </button>`
        )
        .join('');
    } else {
      dlgThumbs.innerHTML = '';
    }
  }

  function openLightbox(member, startIndex = 0) {
    activeMember = member;
    activeIdx = startIndex;
    dlgName.textContent = member.name;
    dlgRole.textContent = member.title;
    renderLightboxImage();
    if (!lightbox.open) lightbox.showModal();
  }

  lightbox.querySelector('.hp-mc-dialog-close').onclick = () => lightbox.close();
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.close();
  });
  dlgPrev.onclick = () => {
    activeIdx -= 1;
    renderLightboxImage();
  };
  dlgNext.onclick = () => {
    activeIdx += 1;
    renderLightboxImage();
  };
  dlgThumbs.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-idx]');
    if (!btn) return;
    activeIdx = Number(btn.dataset.idx);
    renderLightboxImage();
  });
  lightbox.addEventListener('keydown', (e) => {
    if (!lightbox.open) return;
    if (e.key === 'ArrowLeft') {
      activeIdx -= 1;
      renderLightboxImage();
    } else if (e.key === 'ArrowRight') {
      activeIdx += 1;
      renderLightboxImage();
    }
  });

  if (!customElements.get('member-catalogue')) {
    customElements.define(
      'member-catalogue',
      class extends HTMLElement {
        constructor() {
          super();
          this.members = [];
          this.signature = '';
          this.activeIndexes = new Map();
          this.pollTimer = null;
          this.onFocusOrVisible = () => {
            if (!document.hidden) this.loadCatalogue();
          };
        }

        connectedCallback() {
          if (!this.innerHTML) {
            this.renderSkeleton();
          }
          this.loadCatalogue();
          window.addEventListener('focus', this.onFocusOrVisible);
          document.addEventListener('visibilitychange', this.onFocusOrVisible);
          this.pollTimer = window.setInterval(() => {
            if (!document.hidden) this.loadCatalogue();
          }, POLL_INTERVAL_MS);
        }

        disconnectedCallback() {
          window.removeEventListener('focus', this.onFocusOrVisible);
          document.removeEventListener('visibilitychange', this.onFocusOrVisible);
          if (this.pollTimer) {
            clearInterval(this.pollTimer);
            this.pollTimer = null;
          }
        }

        renderSkeleton() {
          this.innerHTML = `<div class="hp-mc-grid">${Array.from({ length: 4 })
            .map(() => '<div class="hp-mc-skeleton" aria-hidden="true"></div>')
            .join('')}</div>`;
        }

        async loadCatalogue() {
          try {
            const res = await fetch(CATALOGUE_URL, { cache: 'no-store' });
            if (!res.ok) return;
            const data = await res.json();
            const list = Array.isArray(data.members) ? data.members : [];
            const nextSig = JSON.stringify(
              list.map((m) => [m.id, m.name, m.title, m.images.map((i) => i.url)])
            );
            if (nextSig === this.signature) return;
            this.signature = nextSig;
            this.members = list;
            this.renderGrid();
          } catch {
            if (!this.members.length) {
              this.innerHTML =
                '<div class="hp-mc-empty">Member profiles will appear here automatically once added.</div>';
            }
          }
        }

        setCardIndex(card, member, nextIndex) {
          const total = member.images.length;
          if (!total) return;
          const idx = ((nextIndex % total) + total) % total;
          this.activeIndexes.set(member.id, idx);

          const imgEl = card.querySelector('.hp-mc-img');
          const countEl = card.querySelector('.hp-mc-count');
          if (imgEl) {
            imgEl.src = member.images[idx].url;
          }
          if (countEl) {
            countEl.textContent = `${idx + 1} / ${total}`;
          }
          card.querySelectorAll('.hp-mc-thumb').forEach((btn, i) => {
            btn.classList.toggle('is-active', i === idx);
          });
        }

        renderGrid() {
          if (!this.members.length) {
            this.innerHTML =
              '<div class="hp-mc-empty">No member profiles found yet. Add member folders with images to display them here automatically.</div>';
            return;
          }

          const grid = document.createElement('div');
          grid.className = 'hp-mc-grid';

          for (const member of this.members) {
            const savedIdx = this.activeIndexes.get(member.id) || 0;
            const idx = savedIdx < member.images.length ? savedIdx : 0;
            this.activeIndexes.set(member.id, idx);
            const activeImg = member.images[idx];
            const hasMany = member.images.length > 1;

            const card = document.createElement('article');
            card.className = 'hp-mc-card';
            card.innerHTML = `
              <div class="hp-mc-stage" role="button" tabindex="0" aria-label="View ${escapeHtml(member.name)} (${escapeHtml(member.title)}) photos">
                <img class="hp-mc-img" src="${escapeHtml(activeImg.url)}" alt="${escapeHtml(member.name)} — ${escapeHtml(member.title)}" loading="lazy" />
                <div class="hp-mc-scrim-top"></div>
                ${hasMany ? '<div class="hp-mc-scrim-bottom"></div>' : ''}
                <div class="hp-mc-badge">
                  <h3 class="hp-mc-name">${escapeHtml(member.name)}</h3>
                  <span class="hp-mc-title">${escapeHtml(member.title)}</span>
                </div>
                ${
                  hasMany
                    ? `<span class="hp-mc-count">${idx + 1} / ${member.images.length}</span>
                       <button type="button" class="hp-mc-nav hp-mc-nav-prev" aria-label="Previous image of ${escapeHtml(member.name)}">
                         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
                       </button>
                       <button type="button" class="hp-mc-nav hp-mc-nav-next" aria-label="Next image of ${escapeHtml(member.name)}">
                         <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
                       </button>
                       <div class="hp-mc-thumbs" role="tablist" aria-label="${escapeHtml(member.name)} gallery">
                         ${member.images
                           .map(
                             (img, i) => `
                             <button type="button" class="hp-mc-thumb ${i === idx ? 'is-active' : ''}" data-idx="${i}" aria-label="Photo ${i + 1} of ${escapeHtml(member.name)}">
                               <img src="${escapeHtml(img.url)}" alt="${escapeHtml(member.name)} ${i + 1}" loading="lazy" />
                             </button>`
                           )
                           .join('')}
                       </div>`
                    : ''
                }
              </div>`;

            const stage = card.querySelector('.hp-mc-stage');
            stage.addEventListener('click', (e) => {
              if (e.target.closest('.hp-mc-nav') || e.target.closest('.hp-mc-thumbs')) return;
              openLightbox(member, this.activeIndexes.get(member.id) || 0);
            });
            stage.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                if (e.target !== stage) return;
                e.preventDefault();
                openLightbox(member, this.activeIndexes.get(member.id) || 0);
              }
            });

            if (hasMany) {
              const prevBtn = card.querySelector('.hp-mc-nav-prev');
              const nextBtn = card.querySelector('.hp-mc-nav-next');
              const thumbs = card.querySelector('.hp-mc-thumbs');

              prevBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.setCardIndex(card, member, (this.activeIndexes.get(member.id) || 0) - 1);
              });
              nextBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.setCardIndex(card, member, (this.activeIndexes.get(member.id) || 0) + 1);
              });
              thumbs.addEventListener('click', (e) => {
                const btn = e.target.closest('button[data-idx]');
                if (!btn) return;
                e.stopPropagation();
                this.setCardIndex(card, member, Number(btn.dataset.idx));
              });
            }

            grid.appendChild(card);
          }

          this.innerHTML = '';
          this.appendChild(grid);
        }
      }
    );
  }
})();

