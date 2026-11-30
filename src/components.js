import { APPLY_URL, CTA_LABEL, company, trustpilot, reviewItems } from './site.js';

// Line icons for the USP cards (24px, drawn with currentColor).
const svg = (d) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICONS = {
  bolt: svg('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  check: svg('<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'),
  car: svg('<path d="M5 17H4a1.5 1.5 0 0 1-1.5-1.5v-2.7a2 2 0 0 1 1.5-1.9l2.2-.5 1.7-3A2 2 0 0 1 9.6 6.4h4.8a2 2 0 0 1 1.7 1l1.7 3 2.2.5a2 2 0 0 1 1.5 1.9v2.7A1.5 1.5 0 0 1 20 17h-1"/><path d="M10 17h4M6.8 10.4h10.4"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>'),
  bank: svg('<path d="M3 9 12 4l9 5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>'),
  bulb: svg('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>'),
  handshake: svg('<path d="m3 11 4-4 4 2 3-2 5 4"/><path d="m3 11 6 6a2 2 0 0 0 3 0l.5-.5M21 11l-5.5 5.5a2 2 0 0 1-3 0"/>'),
  lock: svg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  support: svg('<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/><path d="M19 20c0 1.5-2 2-5 2"/>'),
  id: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.4 1.8-2 3-2s2.4.6 3 2M15 10h3M15 13h3"/>'),
  wallet: svg('<path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h11"/><circle cx="16" cy="13.5" r="1.2"/>'),
  home: svg('<path d="m3 11 9-7 9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>'),
  card: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>'),
};

// Star rating line. Shows a placeholder until real Trustpilot figures are in src/site.js.
export const ratingLine = (cls = '') => {
  const { score, reviews, url } = trustpilot;
  const text = score && reviews ? `${score}/5 &middot; ${reviews} Trustpilot reviews` : '[Trustpilot rating to be supplied]';
  const inner = `<span class="stars" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span><span class="rating-text">${text}</span>`;
  return url
    ? `<a class="rating ${cls}" href="${url}" rel="noopener" target="_blank">${inner}</a>`
    : `<p class="rating ${cls}">${inner}</p>`;
};

// Intro blurb: who Creditplus is, with a link to the About page.
export const intro = () => `
<section class="section-space intro">
  <div class="page-shell narrow center">
    <p class="intro-text">Creditplus helps drivers find car finance that fits. We&rsquo;re a broker, not a lender, so one enquiry puts you in front of a panel of lenders, whatever your credit history. Simple, fair and free of jargon.</p>
    ${textLink('/about-us/', 'More about us')}
  </div>
</section>`;

// Reviews block: rating line plus review cards. Real reviews go in reviewItems (src/site.js).
export const reviews = () => `
<section class="section-space reviews">
  <div class="page-shell">
    <div class="center">
      <h2 class="type-h2">What drivers say.</h2>
      ${ratingLine('rating--lg')}
    </div>
    <ul class="review-cards">
      ${reviewItems
        .map(
          (r) => `<li class="review-card"><div class="tp-stars" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div><p class="review-text">${r.text}</p><p class="review-meta"><strong>${r.name}</strong> <span>${r.date}</span></p></li>`,
        )
        .join('')}
    </ul>
    ${trustpilot.url ? textLink(trustpilot.url, 'Read more reviews on Trustpilot') : ''}
  </div>
</section>`;

// "Still got questions?" panel shown beside the FAQ.
export const helpPanel = () => `
<aside class="card help-panel">
  <h3 class="type-h3">Still got questions?</h3>
  <p>Speak to our team. We&rsquo;re happy to help.</p>
  <p class="help-line"><strong>${company.phone}</strong></p>
  <p class="help-line">${company.hours}</p>
  ${textLink('/contact-us/', 'Contact us')}
</aside>`;

export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Responsive photo. Files are produced as assets/img/<slot>-{480,960,1600}.webp
// (and -2400 for the home hero when `wide` is set).
export const photo = (slot, alt, { eager = false, sizes = '(min-width: 1024px) 50vw, 100vw', wide = false } = {}) =>
  `<img src="/assets/img/${slot}-960.webp" srcset="/assets/img/${slot}-480.webp 480w, /assets/img/${slot}-960.webp 960w, /assets/img/${slot}-1600.webp 1600w${
    wide ? `, /assets/img/${slot}-2400.webp 2400w` : ''
  }" sizes="${sizes}" alt="${esc(alt)}" ${eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

// THE call to action. One label, one URL. `pos` is recorded as data-cta for future tracking.
export const applyButton = (cls = '', pos = 'cta') =>
  `<a class="btn ${cls}" href="${APPLY_URL}" data-apply data-cta="${pos}">${CTA_LABEL}<span class="arrow" aria-hidden="true">&rarr;</span></a>`;

export const button = (href, label, cls = '') =>
  `<a class="btn ${cls}" href="${href}">${label}<span class="arrow" aria-hidden="true">&rarr;</span></a>`;

export const textLink = (href, label, cls = '') =>
  `<a class="text-link ${cls}" href="${href}"><span class="text-link-label">${label}</span><span class="arrow" aria-hidden="true">&rarr;</span></a>`;

export const wordmark = (cls = '') => `<span class="wordmark ${cls}">Creditplus</span>`;

export const heading = ({ title, copy, center = false, light = false }) => `
<div class="section-heading${center ? ' is-center' : ''}${light ? ' is-light' : ''}">
  <h2 class="type-h2">${title}</h2>
  ${copy ? `<p class="type-lead">${copy}</p>` : ''}
</div>`;

// Full-bleed photo hero when `slot` is given, compact hero otherwise.
// Always leads with the big CTA unless `cta: false`.
export const pageHero = ({ title, copy, slot, alt, secondary, note = '', cta = true, wide = false, align = 'center' }) => {
  const ctas = cta
    ? `<div class="hero-cta">${applyButton('btn--lg', 'hero')}${secondary ? textLink(secondary.href, secondary.label) : ''}</div>`
    : '';
  return slot
    ? `
<section class="hero hero--bleed${align === 'left' ? ' hero--left' : ''}">
  <div class="hero-bg">${photo(slot, alt, { eager: true, sizes: align === 'left' ? '(max-width: 960px) 160vw, 100vw' : '100vw', wide })}</div>
  <div class="page-shell hero-inner">
    <h1 class="type-h1">${title}</h1>
    <p class="type-lead">${copy}</p>
    ${ctas}
    ${note}
  </div>
</section>`
    : `
<section class="hero hero--compact">
  <div class="page-shell hero-inner">
    <h1 class="type-h1">${title}</h1>
    <p class="type-lead">${copy}</p>
    ${ctas}
    ${note}
  </div>
</section>`;
};

// Mid-page banner removed by request; kept as a no-op so page files need no changes.
export const ctaStrip = () => '';

// Closing photo band, last thing before the footer on every page.
export const ctaBand = ({
  title = 'Ready to get moving?',
  copy = 'Get a no-obligation quote in minutes.',
} = {}) => `
<section class="cta-band">
  <div class="band-bg">${photo('home-hero', 'A grey estate car parked beside a winding road in a mountain valley', { sizes: '100vw' })}</div>
  <div class="page-shell cta-inner">
    <h2 class="type-h2">${title}</h2>
    <p class="type-lead">${copy}</p>
    ${applyButton('btn--lg', 'band')}
  </div>
</section>`;

export const steps = (items) => `
<ol class="steps">
  ${items
    .map(
      (s, i) => `<li class="card step"><span class="step-num" aria-hidden="true">${i + 1}</span><h3 class="type-h3">${s.title}</h3><p>${s.copy}</p></li>`,
    )
    .join('')}
</ol>`;

export const cards = (items, cols = 4) => `
<div class="cards cols-${cols}">
  ${items
    .map(
      (c) => `<div class="card"><span class="ico" aria-hidden="true">${ICONS[c.icon] || ''}</span><div class="card-body"><h3 class="type-h3">${c.title}</h3><p>${c.copy}</p></div></div>`,
    )
    .join('')}
</div>`;

let faqCount = 0;
export const faq = (items) => {
  const group = `faq${++faqCount}`;
  return `
<div class="faq" data-faq>
  ${items
    .map(
      (q, i) => `
  <div class="faq-item">
    <h3><button type="button" class="faq-q" aria-expanded="false" aria-controls="${group}-a${i}" id="${group}-q${i}">${q.q}<span class="faq-icon" aria-hidden="true"></span></button></h3>
    <div class="faq-answer" id="${group}-a${i}" role="region" aria-labelledby="${group}-q${i}"><div><p>${q.a}</p></div></div>
  </div>`,
    )
    .join('')}
</div>`;
};

export const faqJsonLd = (items) =>
  `<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((q) => ({
      '@type': 'Question',
      name: q.q.replace(/<[^>]+>/g, ''),
      acceptedAnswer: { '@type': 'Answer', text: q.a.replace(/<[^>]+>/g, '') },
    })),
  }).replace(/</g, '\\u003c')}</script>`;

export const legalBanner = () =>
  '<p class="draft-banner"><strong>Draft for review.</strong> This page must be checked by a qualified legal professional before launch.</p>';
