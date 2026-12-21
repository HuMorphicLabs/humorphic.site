/**
 * =========================================================================
 * HUMORPHIC LAB — TEAM CAROUSEL MEMBER DATA & MODAL CONTROLLER
 * =========================================================================
 *
 * Edit `window.TEAM_CAROUSEL_MEMBERS` below to update any member's details:
 *   - `id`            : Unique member identifier (used for matching)
 *   - `cardImage`     : Ghibli/stylized card photo path (e.g. '/team/akshansh.jpg'
 *                       or '/lab-members/media/Akshansh/Akshansh%201.jpeg')
 *   - `originalImage` : Real/original portrait in `frontend/public/team/original/`
 *                       (automatically falls back to `cardImage` if missing)
 *   - `name`          : Display name
 *   - `role`          : Role or team title
 *   - `bio`           : Short bio shown in the modal
 *   - `linkedin`      : Full LinkedIn URL (hidden if empty)
 *   - `github`        : Full GitHub URL (hidden if empty)
 */

window.TEAM_CAROUSEL_MEMBERS = [
  {
    id: 'akshansh',
    cardImage: '/lab-members/media/Akshansh/Akshansh%201.jpeg',
    originalImage: '/team/original/akshansh.jpg',
    name: 'Akshansh Tamrakar',
    role: 'Club Founder/president',
    bio: 'Leading team coordination, task allocation, and full-system hardware/software integration for the Humorphic humanoid robot.',
    linkedin: '',
    github: '',
  },
  {
    id: 'juned',
    cardImage: '/lab-members/media/Junaid/Junaid%201.png',
    originalImage: '/team/original/juned.jpg',
    name: 'Juned Khan',
    role: 'Team Lead - Stimulation & Virtual Testing',
    bio: 'Overseeing virtual robot simulation, motor movement verification, and kinematics validation before physical deployment.',
    linkedin: '',
    github: '',
  },
  {
    id: 'sachin',
    cardImage: '/lab-members/media/Sachin/Sachin%201.png',
    originalImage: '/team/original/sachin.jpg',
    name: 'Sachin Vishwakarma',
    role: 'Team Lead - Artificial Intelligence (AI)',
    bio: 'Directing AI research, autonomous perception pipelines, and intelligent behavior integration for the robotics platform.',
    linkedin: '',
    github: '',
  },
  {
    id: 'pavan',
    cardImage: '/lab-members/media/Pavan/Pavan%201.png',
    originalImage: '/team/original/pavan.jpg',
    name: 'Pavan Sen',
    role: 'Stimulation & Virtual Testing',
    bio: 'Validating joint trajectories, actuator response, and virtual testing scenarios inside the Humorphic Lab simulation stack.',
    linkedin: '',
    github: '',
  },
  {
    id: 'rahul',
    cardImage: '/lab-members/media/Rahul/Rahul%201.png',
    originalImage: '/team/original/rahul.jpg',
    name: 'Rahul Tamrakar',
    role: 'Media & Communication',
    bio: 'Documenting hardware milestones, benchtop tests, and visual storytelling for HumorPHiC labs.',
    linkedin: '',
    github: '',
  },
  {
    id: 'rishi',
    cardImage: '/lab-members/media/Rishi/Rishi%201.png',
    originalImage: '/team/original/rishi.jpg',
    name: 'Rishi Vishwakarma',
    role: 'Artificial Intelligence (AI)',
    bio: 'Building and testing AI software modules and perception workflows for autonomous humanoid operation.',
    linkedin: '',
    github: '',
  },
  {
    id: 'Rama',
    cardImage: '/lab-members/media/Rama/Rama%201.png',
    originalImage: '/team/original/Rama.jpg',
    name: 'Rama Vishwakarma',
    role: 'Artificial Intelligence (AI)',
    bio: 'Building and testing AI software modules and perception workflows for autonomous humanoid operation.',
    linkedin: '',
    github: '',
  },
  {
    id: 'Priyangi',
    cardImage: '/lab-members/media/Priyangi/Priyangi%201.png',
    originalImage: '/team/original/Priyangi.jpg',
    name: 'Priyangi Soni',
    role: 'Artificial Intelligence (AI)',
    bio: 'Building and testing AI software modules and perception workflows for autonomous humanoid operation.',
    linkedin: '',
    github: '',
  },
];

(() => {
  if (typeof document === 'undefined') return;

  let backdropEl = null;
  let lastTriggerEl = null;
  let prevHtmlOverflow = '';
  let prevBodyOverflow = '';

  const LINKEDIN_ICON =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>';

  const GITHUB_ICON =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"/></svg>';

  function normalizeText(value) {
    return String(value || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  }

  function stripQuery(url) {
    return String(url || '').split('?')[0];
  }

  function ensureModal() {
    if (backdropEl) return backdropEl;

    backdropEl = document.createElement('div');
    backdropEl.className = 'hp-team-modal-backdrop';
    backdropEl.setAttribute('aria-hidden', 'true');
    backdropEl.innerHTML = `
      <div class="hp-team-modal" role="dialog" aria-modal="true" aria-labelledby="hp-team-modal-name">
        <button type="button" class="hp-team-modal-close" aria-label="Close member details">&times;</button>
        <div class="hp-team-modal-grid">
          <div class="hp-team-modal-media">
            <img class="hp-team-modal-img object-cover object-top" alt="" />
          </div>
          <div class="hp-team-modal-body">
            <span class="hp-team-modal-badge">Inside the Robotics Lab</span>
            <h2 id="hp-team-modal-name" class="hp-team-modal-name"></h2>
            <p class="hp-team-modal-role"></p>
            <p class="hp-team-modal-bio"></p>
            <div class="hp-team-modal-socials" hidden></div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(backdropEl);

    const closeBtn = backdropEl.querySelector('.hp-team-modal-close');
    closeBtn.addEventListener('click', closeTeamMemberModal);

    backdropEl.addEventListener('click', (event) => {
      if (event.target === backdropEl) {
        closeTeamMemberModal();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && backdropEl.classList.contains('is-open')) {
        event.preventDefault();
        closeTeamMemberModal();
      }
    });

    return backdropEl;
  }

  function resolveMember(itemOrIndex, index) {
    const members = Array.isArray(window.TEAM_CAROUSEL_MEMBERS)
      ? window.TEAM_CAROUSEL_MEMBERS
      : [];

    if (typeof itemOrIndex === 'number') {
      return members[itemOrIndex % Math.max(members.length, 1)] || null;
    }

    const item = itemOrIndex && typeof itemOrIndex === 'object' ? itemOrIndex : {};
    const itemNameNorm = normalizeText(item.name);
    const itemSrcBase = stripQuery(item.src || item.cardImage);

    const matched =
      members.find((m) => itemNameNorm && normalizeText(m.name) === itemNameNorm) ||
      members.find((m) => itemSrcBase && stripQuery(m.cardImage) === itemSrcBase) ||
      (typeof index === 'number' && members.length > 0
        ? members[index % members.length]
        : null);

    return {
      id: matched?.id || normalizeText(item.name) || `member-${(index ?? 0) + 1}`,
      cardImage: item.src || matched?.cardImage || '',
      originalImage: matched?.originalImage || '',
      name: item.name || matched?.name || 'Team Member',
      role: item.title || matched?.role || 'Robotics Lab Member',
      bio:
        matched?.bio ||
        'Placeholder bio — update member background and robotics subsystem contributions in frontend/public/team-members.js.',
      linkedin: matched?.linkedin || '',
      github: matched?.github || '',
    };
  }

  function buildSocialLink(href, label, iconSvg) {
    const link = document.createElement('a');
    link.className = 'hp-team-modal-social';
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.setAttribute('aria-label', label);
    link.title = label;
    link.innerHTML = `${iconSvg}<span>${label}</span>`;
    return link;
  }

  function openTeamMemberModal(itemOrIndex, index, triggerEl) {
    const member = resolveMember(itemOrIndex, index);
    if (!member) return;

    const modalRoot = ensureModal();
    lastTriggerEl = triggerEl || document.activeElement;

    const imgEl = modalRoot.querySelector('.hp-team-modal-img');
    const nameEl = modalRoot.querySelector('.hp-team-modal-name');
    const roleEl = modalRoot.querySelector('.hp-team-modal-role');
    const bioEl = modalRoot.querySelector('.hp-team-modal-bio');
    const socialsEl = modalRoot.querySelector('.hp-team-modal-socials');
    const closeBtn = modalRoot.querySelector('.hp-team-modal-close');

    const fallbackSrc = member.cardImage || '';
    const primarySrc = member.originalImage || fallbackSrc;

    imgEl.dataset.fallbackApplied = '';
    imgEl.onerror = () => {
      if (
        !imgEl.dataset.fallbackApplied &&
        fallbackSrc &&
        imgEl.getAttribute('src') !== fallbackSrc
      ) {
        imgEl.dataset.fallbackApplied = '1';
        imgEl.src = fallbackSrc;
      }
    };
    imgEl.src = primarySrc;
    imgEl.alt = member.name || 'Robotics lab member';

    nameEl.textContent = member.name;
    roleEl.textContent = member.role;
    bioEl.textContent = member.bio;

    socialsEl.innerHTML = '';
    const linkedin = (member.linkedin || '').trim();
    const github = (member.github || '').trim();
    if (linkedin) {
      socialsEl.appendChild(buildSocialLink(linkedin, 'LinkedIn', LINKEDIN_ICON));
    }
    if (github) {
      socialsEl.appendChild(buildSocialLink(github, 'GitHub', GITHUB_ICON));
    }
    socialsEl.hidden = !linkedin && !github;

    if (!modalRoot.classList.contains('is-open')) {
      prevHtmlOverflow = document.documentElement.style.overflow;
      prevBodyOverflow = document.body.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      document.documentElement.dataset.teamModalOpen = '1';
    }

    modalRoot.setAttribute('aria-hidden', 'false');
    requestAnimationFrame(() => {
      modalRoot.classList.add('is-open');
      closeBtn.focus({ preventScroll: true });
    });
  }

  function closeTeamMemberModal() {
    if (!backdropEl || !backdropEl.classList.contains('is-open')) return;

    backdropEl.classList.remove('is-open');
    backdropEl.setAttribute('aria-hidden', 'true');
    document.documentElement.style.overflow = prevHtmlOverflow;
    document.body.style.overflow = prevBodyOverflow;
    delete document.documentElement.dataset.teamModalOpen;

    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus({ preventScroll: true });
    }
    lastTriggerEl = null;
  }

  window.openTeamMemberModal = openTeamMemberModal;
  window.closeTeamMemberModal = closeTeamMemberModal;
})();
