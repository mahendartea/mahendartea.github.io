import { createReel } from './kit/reel.js';
import { createGrade, applyLook } from './kit/grade.js';
import { typeFx } from './kit/type-fx.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobileCut = matchMedia('(max-width: 760px)').matches;

/* Mobile Cut: convert heavy interior scenes to native flow before createReel measures */
if (mobileCut) {
  ['thesis', 'systems', 'courtyard', 'credits'].forEach((name) => {
    const el = document.querySelector(`[data-scene="${name}"]`);
    if (!el) return;
    el.removeAttribute('data-cut');
    el.setAttribute('data-flow', '');
  });
}

/* --------------------------------------------------------------------------
 * 1. CURRICULUM BLUEPRINT DATA (Verified GitHub 16-session tracks)
 * -------------------------------------------------------------------------- */
const TRACKS = {
  'golang-backend': {
    folio: 'Track 01 · Blueprint Specification',
    title: 'Go Backend Architecture',
    repo: 'mahendartea/golang-backend',
    url: 'https://github.com/mahendartea/golang-backend',
    stack: 'Go · Fumadocs · PostgreSQL',
    format: '16 Self-Paced Sessions',
    summary: 'Designed for developers moving from scripting frameworks into strongly typed, concurrent Go services without skipping production architecture.',
    phases: [
      { range: 'Sessions 01 – 04', name: 'Language & Type Foundations', detail: 'Go idioms, interfaces, error semantics, and clean package boundaries.' },
      { range: 'Sessions 05 – 08', name: 'Concurrency & Verification', detail: 'Goroutines, channels, context cancellation, race detector, and table-driven tests.' },
      { range: 'Sessions 09 – 12', name: 'Web APIs & Persistence', detail: 'HTTP handlers, middleware chains, gRPC services, and PostgreSQL integration.' },
      { range: 'Sessions 13 – 16', name: 'Auth, Architecture & Ship', detail: 'Token security, layered service architecture, containerization, and production deployment.' },
    ],
  },
  'learn-ai': {
    folio: 'Track 02 · Blueprint Specification',
    title: 'Data Science & AI (SKKNI)',
    repo: 'mahendartea/Learn-AI',
    url: 'https://mahendartea.github.io/Learn-AI/',
    stack: 'MDX · Next.js · Python',
    format: '16 Sessions · SKKNI 299/2020',
    summary: 'An open Indonesian Data Science & AI learning portal aligning university lab practice directly with SKKNI No. 299/2020 national competency units.',
    phases: [
      { range: 'Sessions 01 – 04', name: 'Data Framing & Acquisition', detail: 'Problem scoping, structured data ingestion, cleaning pipelines, and exploratory analysis.' },
      { range: 'Sessions 05 – 08', name: 'Statistical Modeling & Features', detail: 'Distributions, correlation diagnostics, feature engineering, and validation splits.' },
      { range: 'Sessions 09 – 12', name: 'Machine Learning Pipelines', detail: 'Supervised classification, regression, clustering, and rigorous error evaluation.' },
      { range: 'Sessions 13 – 16', name: 'Deep Learning & Deployment', detail: 'Neural fundamentals, model packaging, ethical governance, and capstone review.' },
    ],
  },
  'php-oop': {
    folio: 'Track 03 · Blueprint Specification',
    title: 'PHP & Object-Oriented Design',
    repo: 'mahendartea/php-oop-course',
    url: 'https://github.com/mahendartea/php-oop-course',
    stack: 'PHP 8 · OOP · Laravel Prep',
    format: 'Structured University Track',
    summary: 'Bridges beginner procedural PHP directly into maintainable object-oriented architecture ready for modern Laravel applications.',
    phases: [
      { range: 'Sessions 01 – 04', name: 'Classes, State & Encapsulation', detail: 'Visibility rules, constructors, value objects, and disciplined method boundaries.' },
      { range: 'Sessions 05 – 08', name: 'Inheritance & Contracts', detail: 'Abstract classes, interfaces, polymorphism, and trait composition.' },
      { range: 'Sessions 09 – 12', name: 'Namespaces & Dependency Flow', detail: 'PSR-4 autoloading, Composer packaging, and constructor injection.' },
      { range: 'Sessions 13 – 16', name: 'MVC & Database Layering', detail: 'PDO repositories, request validation, and transition to Laravel service actions.' },
    ],
  },
  'python-core': {
    folio: 'Track 04 · Blueprint Specification',
    title: 'MetaCource Python',
    repo: 'mahendartea/MetaCource-Python',
    url: 'https://github.com/mahendartea/MetaCource-Python',
    stack: 'Python · Scripting · Analytics',
    format: 'Step-by-Step Curriculum',
    summary: 'Foundational Python curriculum taking students from first syntax to clean modular code for automation and data analysis.',
    phases: [
      { range: 'Sessions 01 – 04', name: 'Core Syntax & Control Flow', detail: 'Variables, collections, branching, and deterministic loop structures.' },
      { range: 'Sessions 05 – 08', name: 'Functions & Modularity', detail: 'Pure helper functions, argument unpacking, error handling, and file I/O.' },
      { range: 'Sessions 09 – 12', name: 'Data Structures & Tooling', detail: 'Comprehensions, virtual environments, JSON/CSV transforms, and API consumption.' },
      { range: 'Sessions 13 – 16', name: 'Applied Mini-Projects', detail: 'End-to-end automation utilities and structured analytical notebooks.' },
    ],
  },
  'belajar-rust': {
    folio: 'Track 05 · Blueprint Specification',
    title: 'Belajar Rust',
    repo: 'mahendartea/belajar-rust',
    url: 'https://mahendartea.github.io/belajar-rust/',
    stack: 'Rust · MDX · Systems',
    format: 'Open Indonesian Notes',
    summary: 'Active systems-programming track exploring memory safety, ownership semantics, and zero-cost abstractions in Rust.',
    phases: [
      { range: 'Sessions 01 – 04', name: 'Ownership & Borrowing', detail: 'Stack vs heap allocation, move semantics, references, and lifetime thinking.' },
      { range: 'Sessions 05 – 08', name: 'Enums, Traits & Pattern Safety', detail: 'Algebraic data types, Option/Result discipline, and trait bounds.' },
      { range: 'Sessions 09 – 12', name: 'CLI & Error Architecture', detail: 'Cargo workspaces, structured error types, and fast native binaries.' },
      { range: 'Sessions 13 – 16', name: 'Concurrency & Async Services', detail: 'Fearless concurrency primitives, message passing, and async service patterns.' },
    ],
  },
};

const TRACK_KEYS = Object.keys(TRACKS);

/* --------------------------------------------------------------------------
 * 2. TYPE DEPARTMENT DEFAULTS (Cast to page's own Cormorant Garamond face)
 * -------------------------------------------------------------------------- */
typeFx.defaults({ font: 'inherit', weight: 'inherit' });

const openingLine1Fx = typeFx(document.querySelector('#opening-line-1'), 'blur-resolve', {
  blur: 9,
  reduced,
});

const openingLine2Fx = typeFx(document.querySelector('#opening-line-2'), 'blur-resolve', {
  blur: 9,
  reduced,
});

const thesisReadFx = typeFx(document.querySelector('#thesis-statement'), 'read-fill', {
  colors: ['#e2d4bc'],
  reduced,
});

const courtyardTitleFx = typeFx(document.querySelector('#courtyard-title'), 'blur-resolve', {
  blur: 8,
  reduced,
});

const creditsEpigraphFx = typeFx(document.querySelector('#credits-epigraph'), 'blur-resolve', {
  blur: 8,
  reduced,
});

const odometerFxList = [...document.querySelectorAll('.odo-num')].map((el) => {
  const target = parseInt(el.dataset.target || '0', 10);
  const fx = typeFx(el, 'odometer', {
    text: ['0', String(target)],
    zeros: false,
    reduced,
  });
  return { fx, target };
});

/* State-bound interactive headline-swap: reduced:false so user switches always update */
const bpTitleEl = document.querySelector('#bp-title');
const bpSwapFx = typeFx(bpTitleEl, 'headline-swap', {
  text: [TRACKS['golang-backend'].title, TRACKS['golang-backend'].title],
  colors: ['#8c5a1b', '#1b140d'],
  pad: 0.08,
  reduced: false,
});
bpSwapFx.p = 1;

/* --------------------------------------------------------------------------
 * 3. REEL & GRADE R3 (Gordon Willis — The Godfather, 1972)
 * -------------------------------------------------------------------------- */
const lenis = (!reduced && !mobileCut && window.Lenis)
  ? new window.Lenis({ autoRaf: false, lerp: 0.1 })
  : null;

const reel = createReel({ lenis });

const R3_SPEC = {
  ground: '#120d09',
  ink: '#e2d4bc',
  palette: ['#120d09', '#1a130e', '#e2d4bc', '#c28a3e', '#ece2cf'],
};

const grade = createGrade({
  clock: reel,
  scope: 'media',
  spec: R3_SPEC,
});

applyLook(grade.look, {
  contrast: 1.18,
  saturation: 0.78,
  temperature: 0.28,
  tint: 0.02,
  lift: 0.025,
  split: 0.3,
  shadows: '#1a1410',
  highlights: '#d9b277',
  grain: 0.042,
  vignette: 0.34,
  halation: 0.1,
  halationColor: '#c98a3e',
  bloom: 0.04,
  fade: 0.05,
});

/* --------------------------------------------------------------------------
 * 4. SHOT ONE: LOADER + OPENING INTRO
 * -------------------------------------------------------------------------- */
const loaderEl = document.querySelector('#loader');

reel.intro((tl) => {
  if (reduced) {
    loaderEl?.classList.add('is-done');
    openingLine1Fx.still();
    openingLine2Fx.still();
    return;
  }
  openingLine1Fx.p = 0;
  openingLine2Fx.p = 0;
  tl.to('.loader-stamp', { opacity: 0, duration: 0.32, ease: 'power2.in' }, 0.12)
    .to('.loader-slat', {
      scaleY: 0,
      duration: 0.62,
      stagger: 0.055,
      ease: 'power3.inOut',
    }, 0.22)
    .set(loaderEl, { display: 'none' }, 1.15)
    .to(openingLine1Fx, { p: 1, duration: 0.58, ease: 'power2.out' }, 0.44)
    .to(openingLine2Fx, { p: 1, duration: 0.58, ease: 'power2.out' }, 0.56);
});

/* --------------------------------------------------------------------------
 * 5. SCENE CHOREOGRAPHY
 * -------------------------------------------------------------------------- */

/* Scene 01: Opening Poster — slow optical push on graded portrait */
reel.scene('opening', ({ main, exit, q }) => {
  main.fromTo(q('#hero-portrait'), { scale: 1 }, { scale: 1.075, ease: 'none' }, 0)
      .fromTo(q('.slat-occluder'), { yPercent: 0 }, { yPercent: -10, ease: 'none' }, 0);
  if (!mobileCut) {
    exit.to(q('.opening-copy'), { opacity: 0.2, duration: 0.8 }, 0.1);
  }
});

/* Scene 02: Architectural Doctrine — Venetian aperture cut + continuous read-fill + odometers */
reel.scene('thesis', ({ enter, main, frame }) => {
  if (!mobileCut) {
    enter.fromTo(frame, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'power2.inOut' }, 0);
    main.set(thesisReadFx, { p: 0 }, 0)
        .to(thesisReadFx, { p: 1, duration: 0.86, ease: 'none' }, 0.04);

    odometerFxList.forEach(({ fx }, idx) => {
      main.set(fx, { p: 0 }, 0)
          .to(fx, { p: 1, duration: 0.42, ease: 'power2.out' }, 0.16 + idx * 0.14);
    });
  } else {
    thesisReadFx.still();
    odometerFxList.forEach(({ fx }) => fx.still());
  }
});

/* Scene 03: Production Systems — Lateral camera truck across 6 dossier plates */
reel.scene('systems', ({ main, q, frame, el }) => {
  if (mobileCut || reduced) return;
  const track = q('#dossier-track')[0];
  if (!track) return;

  main.fromTo(
    track,
    { x: () => 0 },
    {
      x: () => {
        const innerW = frame.clientWidth - parseFloat(getComputedStyle(frame).paddingLeft) * 2;
        return -Math.max(0, track.scrollWidth - innerW);
      },
      ease: 'none',
    },
    0.04
  );

  /* Keyboard focus synchronization: Tabbing to any lateral plate scrolls the track into view */
  const plates = [...el.querySelectorAll('.dossier-plate')];
  plates.forEach((plate, idx) => {
    plate.addEventListener('focusin', () => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      const travel = Math.max(0, el.offsetHeight - window.innerHeight);
      const frac = plates.length > 1 ? idx / (plates.length - 1) : 0;
      const targetY = top + travel * (0.08 + frac * 0.84);
      if (lenis) {
        lenis.scrollTo(targetY, { immediate: true });
      } else {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      }
    });
  });
});

/* Scene 04: The Daylight Courtyard — Smash cut via vertical blind opening */
reel.scene('courtyard', ({ enter, main, frame }) => {
  if (!mobileCut) {
    enter.fromTo(frame, { clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0% 0 0% 0)', ease: 'power2.inOut' }, 0);
    main.set(courtyardTitleFx, { p: 0 }, 0)
        .to(courtyardTitleFx, { p: 1, duration: 0.32, ease: 'power2.out' }, 0.04);
  } else {
    courtyardTitleFx.still();
  }
});

/* Scene 06: End Credits — quiet resolve */
reel.scene('credits', ({ main }) => {
  if (!mobileCut) {
    main.set(creditsEpigraphFx, { p: 0 }, 0)
        .to(creditsEpigraphFx, { p: 1, duration: 0.45, ease: 'power2.out' }, 0.08);
  } else {
    creditsEpigraphFx.still();
  }
});

/* --------------------------------------------------------------------------
 * 6. INSTRUMENTS SYNC (Act Readout, Daylight Theme, 5-Slat Progress Bar)
 * -------------------------------------------------------------------------- */
const ACT_LABELS = {
  opening: 'Act I · The Study',
  thesis: 'Act II · Doctrine',
  systems: 'Act III · Systems',
  courtyard: 'Act IV · Courtyard',
  ledger: 'Act V · Ledger',
  credits: 'Act VI · Credits',
};

const hudActEl = document.querySelector('#hud-act');
const hudPctEl = document.querySelector('#hud-pct');
const slatBars = [...document.querySelectorAll('#slat-stack .slat-bar')];

let lastAct = '';

reel.onFrame((f) => {
  const act = reel.current() || f.scene || 'opening';
  if (act !== lastAct) {
    lastAct = act;
    if (hudActEl) hudActEl.textContent = ACT_LABELS[act] || ACT_LABELS.opening;
    document.documentElement.dataset.actTheme = act === 'courtyard' ? 'daylight' : 'study';
  }

  const p = Math.min(1, Math.max(0, f.progress));
  if (hudPctEl) hudPctEl.textContent = String(Math.round(p * 100)).padStart(2, '0') + '%';

  slatBars.forEach((bar, i) => {
    const start = i / slatBars.length;
    const end = (i + 1) / slatBars.length;
    const fill = Math.min(1, Math.max(0, (p - start) / (end - start)));
    bar.style.setProperty('--fill', fill.toFixed(3));
  });
});

/* --------------------------------------------------------------------------
 * 7. AUDIENCE'S PART: 16-SESSION CURRICULUM BLUEPRINT INSPECTOR
 * -------------------------------------------------------------------------- */
const tabButtons = [...document.querySelectorAll('.track-tab')];
const bpPanel = document.querySelector('#blueprint-panel');
const bpFolio = document.querySelector('#bp-folio');
const bpRepo = document.querySelector('#bp-repo');
const bpStack = document.querySelector('#bp-stack');
const bpFormat = document.querySelector('#bp-format');
const bpLink = document.querySelector('#bp-link');
const bpPhases = document.querySelector('#bp-phases');
const bpSummary = document.querySelector('#bp-summary');
const creditsContext = document.querySelector('#credits-context');
const creditsMailto = document.querySelector('#credits-mailto');

let currentTrackKey = 'golang-backend';
let swapTween = null;

function selectTrack(key, { animate = true, syncHash = true } = {}) {
  const data = TRACKS[key];
  if (!data) return;
  const prevTitle = TRACKS[currentTrackKey]?.title || data.title;
  currentTrackKey = key;

  tabButtons.forEach((btn) => {
    const active = btn.dataset.track === key;
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
    btn.tabIndex = active ? 0 : -1;
  });

  if (bpPanel) bpPanel.setAttribute('aria-labelledby', `tab-${key}`);
  if (bpFolio) bpFolio.textContent = data.folio;
  if (bpRepo) bpRepo.textContent = data.repo;
  if (bpStack) bpStack.textContent = data.stack;
  if (bpFormat) bpFormat.textContent = data.format;
  if (bpLink) bpLink.href = data.url;
  if (bpSummary) bpSummary.textContent = data.summary;

  if (bpPhases) {
    bpPhases.innerHTML = data.phases.map((ph) => `
      <div class="phase-card">
        <span class="phase-range">${ph.range}</span>
        <h4 class="phase-name">${ph.name}</h4>
        <p class="phase-detail">${ph.detail}</p>
      </div>
    `).join('');
  }

  /* Headline-swap transition on track title */
  if (swapTween) swapTween.kill();
  bpSwapFx.rebuild({
    text: [prevTitle, data.title],
    colors: ['#8c5a1b', '#1b140d'],
    pad: 0.08,
    reduced: false,
  });

  if (animate && !reduced) {
    bpSwapFx.p = 0;
    swapTween = window.gsap.to(bpSwapFx, { p: 1, duration: 0.45, ease: 'power2.inOut' });
  } else {
    bpSwapFx.p = 1;
  }

  /* Lasting consequence: bridge selection to End Credits inquiry */
  if (creditsContext) {
    creditsContext.textContent = `Inspected curriculum: ${data.title} — reference it directly in your inquiry`;
  }
  if (creditsMailto) {
    const subj = encodeURIComponent(`Inquiry — ${data.title} & System Architecture`);
    creditsMailto.href = `mailto:hendartea@gmail.com?subject=${subj}`;
  }

  if (syncHash) {
    history.replaceState(null, '', `#track=${key}`);
  }
}

tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => selectTrack(btn.dataset.track));
  btn.addEventListener('keydown', (e) => {
    const idx = TRACK_KEYS.indexOf(currentTrackKey);
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      e.preventDefault();
      const nextKey = TRACK_KEYS[(idx + 1) % TRACK_KEYS.length];
      selectTrack(nextKey);
      document.querySelector(`#tab-${nextKey}`)?.focus();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const prevKey = TRACK_KEYS[(idx - 1 + TRACK_KEYS.length) % TRACK_KEYS.length];
      selectTrack(prevKey);
      document.querySelector(`#tab-${prevKey}`)?.focus();
    }
  });
});

/* Restore track from URL hash if present */
const hashMatch = location.hash.match(/^#track=([a-z0-9-]+)$/);
if (hashMatch && TRACKS[hashMatch[1]]) {
  selectTrack(hashMatch[1], { animate: false, syncHash: false });
}

/* --------------------------------------------------------------------------
 * 8. INDEX DRAWER & KEYBOARD SHORTCUTS
 * -------------------------------------------------------------------------- */
const drawer = document.querySelector('#index-drawer');
const indexToggle = document.querySelector('#index-toggle');
const indexClose = document.querySelector('#index-close');

function setDrawer(open) {
  if (!drawer || !indexToggle) return;
  drawer.hidden = !open;
  indexToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (open) {
    drawer.querySelector('.index-link')?.focus();
  } else {
    indexToggle.focus();
  }
}

indexToggle?.addEventListener('click', () => setDrawer(drawer.hidden));
indexClose?.addEventListener('click', () => setDrawer(false));
drawer?.addEventListener('click', (e) => {
  if (e.target === drawer) setDrawer(false);
});

/* --------------------------------------------------------------------------
 * 8b. SUPPORT MODAL (PayPal · Trakteer · Saweria with QR + copy link)
 * -------------------------------------------------------------------------- */
const SUPPORT_PROVIDERS = {
  paypal: {
    label: 'PayPal',
    url: 'https://paypal.me/hendartea',
    handle: 'paypal.me/hendartea',
    qr: './assets/qr-paypal.svg',
  },
  trakteer: {
    label: 'Trakteer',
    url: 'https://trakteer.id/mahendar_dwi_payana',
    handle: 'trakteer.id/mahendar_dwi_payana',
    qr: './assets/qr-trakteer.svg',
  },
  saweria: {
    label: 'Saweria',
    url: 'https://saweria.co/hendartea',
    handle: 'saweria.co/hendartea',
    qr: './assets/qr-saweria.svg',
  },
};

const supportModal = document.querySelector('#support-modal');
const supportToggle = document.querySelector('#support-toggle');
const supportClose = document.querySelector('#support-close');
const supportMethods = [...document.querySelectorAll('.support-method')];
const supportPrimary = document.querySelector('#support-primary');
const supportPrimaryLabel = document.querySelector('#support-primary-label');
const supportHandle = document.querySelector('#support-handle');
const supportQr = document.querySelector('#support-qr');
const supportQrCaption = document.querySelector('#support-qrcaption');
const supportCopyBtn = document.querySelector('#support-copy');
const supportCopyLabel = document.querySelector('#support-copy-label');
const creditsSupport = document.querySelector('#credits-support');

let supportProviderId = 'trakteer';
let lastSupportTrigger = null;
let copyResetTimer = null;

function selectSupportProvider(id, { focus = false } = {}) {
  const provider = SUPPORT_PROVIDERS[id];
  if (!provider) return;
  supportProviderId = id;

  supportMethods.forEach((btn) => {
    const active = btn.dataset.provider === id;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', active ? 'true' : 'false');
    btn.tabIndex = active ? 0 : -1;
    if (active && focus) btn.focus();
  });

  if (supportPrimary) supportPrimary.href = provider.url;
  if (supportPrimaryLabel) supportPrimaryLabel.textContent = `Dukung via ${provider.label}`;
  if (supportHandle) {
    supportHandle.href = provider.url;
    supportHandle.textContent = provider.handle;
  }
  if (supportQr) {
    supportQr.src = provider.qr;
    supportQr.alt = `Kode QR untuk membuka ${provider.label}`;
  }
  if (supportQrCaption) supportQrCaption.textContent = `Pindai untuk membuka ${provider.label}`;
  resetSupportCopy();
}

function resetSupportCopy() {
  if (copyResetTimer) window.clearTimeout(copyResetTimer);
  copyResetTimer = null;
  supportCopyBtn?.classList.remove('is-copied');
  if (supportCopyLabel) supportCopyLabel.textContent = 'Salin tautan';
}

function openSupport(trigger = null) {
  if (!supportModal) return;
  lastSupportTrigger = trigger || document.activeElement;
  supportModal.hidden = false;
  supportToggle?.setAttribute('aria-expanded', 'true');
  document.documentElement.classList.add('support-open');
  lenis?.stop();
  selectSupportProvider(supportProviderId);
  supportClose?.focus();
}

function closeSupport() {
  if (!supportModal || supportModal.hidden) return;
  supportModal.hidden = true;
  supportToggle?.setAttribute('aria-expanded', 'false');
  document.documentElement.classList.remove('support-open');
  lenis?.start();
  resetSupportCopy();
  if (lastSupportTrigger && document.contains(lastSupportTrigger)) {
    lastSupportTrigger.focus();
  } else {
    supportToggle?.focus();
  }
  lastSupportTrigger = null;
}

supportToggle?.addEventListener('click', () => openSupport(supportToggle));
creditsSupport?.addEventListener('click', () => openSupport(creditsSupport));
supportClose?.addEventListener('click', closeSupport);
supportModal?.addEventListener('click', (e) => {
  if (e.target === supportModal || e.target.closest('[data-support-close]')) closeSupport();
});

supportMethods.forEach((btn) => {
  btn.addEventListener('click', () => selectSupportProvider(btn.dataset.provider));
  btn.addEventListener('keydown', (e) => {
    const ids = Object.keys(SUPPORT_PROVIDERS);
    const idx = ids.indexOf(supportProviderId);
    let nextId = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextId = ids[(idx + 1) % ids.length];
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextId = ids[(idx - 1 + ids.length) % ids.length];
    } else if (e.key === 'Home') {
      nextId = ids[0];
    } else if (e.key === 'End') {
      nextId = ids[ids.length - 1];
    }
    if (!nextId) return;
    e.preventDefault();
    selectSupportProvider(nextId, { focus: true });
  });
});

supportCopyBtn?.addEventListener('click', async () => {
  const provider = SUPPORT_PROVIDERS[supportProviderId];
  if (!provider) return;

  let ok = false;
  try {
    await navigator.clipboard.writeText(provider.url);
    ok = true;
  } catch {
    /* fall back to the legacy selection path below */
  }
  if (!ok) {
    try {
      const area = document.createElement('textarea');
      area.value = provider.url;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      ok = document.execCommand('copy');
      document.body.removeChild(area);
    } catch {
      ok = false;
    }
  }
  if (!ok) return;

  supportCopyBtn.classList.add('is-copied');
  if (supportCopyLabel) supportCopyLabel.textContent = 'Tautan disalin';
  if (copyResetTimer) window.clearTimeout(copyResetTimer);
  copyResetTimer = window.setTimeout(resetSupportCopy, 2400);
});

/* Keep keyboard focus inside the support sheet while it is open */
supportModal?.addEventListener('keydown', (e) => {
  if (e.key !== 'Tab') return;
  const focusables = [...supportModal.querySelectorAll(
    'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )].filter((el) => el.offsetParent !== null);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});

/* Smooth jump links */
document.querySelectorAll('[data-jump]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const targetName = link.dataset.jump;
    const targetEl = document.querySelector(`[data-scene="${targetName}"]`);
    if (!targetEl) return;
    e.preventDefault();
    if (!drawer.hidden) setDrawer(false);
    if (lenis) {
      lenis.scrollTo(targetEl, { immediate: false });
    } else {
      targetEl.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    }
  });
});

/* Global shortcuts: I for index, Esc to close, 1–5 to switch tracks */
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') return;

  if (e.key === 'Escape' && supportModal && !supportModal.hidden) {
    e.preventDefault();
    closeSupport();
    return;
  }
  if ((e.key === 's' || e.key === 'S') && supportModal) {
    e.preventDefault();
    if (supportModal.hidden) {
      if (drawer && !drawer.hidden) setDrawer(false);
      openSupport(supportToggle);
    } else {
      closeSupport();
    }
    return;
  }
  if (e.key === 'Escape' && drawer && !drawer.hidden) {
    e.preventDefault();
    setDrawer(false);
    return;
  }
  if ((e.key === 'i' || e.key === 'I') && drawer) {
    e.preventDefault();
    setDrawer(drawer.hidden);
    return;
  }
  if (e.key >= '1' && e.key <= '5' && (!drawer || drawer.hidden) && (!supportModal || supportModal.hidden)) {
    const idx = parseInt(e.key, 10) - 1;
    if (TRACK_KEYS[idx]) selectTrack(TRACK_KEYS[idx]);
  }
});

/* --------------------------------------------------------------------------
 * 9. START REEL AFTER FONTS READY
 * -------------------------------------------------------------------------- */
const startApp = () => {
  reel.start();
  grade.update();
};

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(startApp);
} else {
  startApp();
}
