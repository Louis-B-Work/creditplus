import { pageHero, heading, faq, faqJsonLd, ctaBand, ctaStrip, applyButton, photo } from '../components.js';
import { calculatorDefaults as d } from '../site.js';

const calcFaqs = [
  {
    q: 'How accurate is the calculator?',
    a: 'It&rsquo;s an illustration based on the figures you enter. Your actual payment depends on the lender, the rate you are offered, and your circumstances, so treat it as a guide rather than a quote.',
  },
  {
    q: 'What is APR?',
    a: 'APR stands for Annual Percentage Rate. It&rsquo;s the yearly cost of borrowing, including interest and mandatory fees, shown as a percentage. The rate you&rsquo;re offered depends on your circumstances.',
  },
  {
    q: 'What is the PCP final payment?',
    a: 'On a PCP, part of the cost is deferred to a final amount at the end of the agreement. Paying it lets you keep the car. A bigger final payment means lower monthly payments, but you&rsquo;ll owe more at the end.',
  },
];

const fmt = (n) => Number(n).toLocaleString('en-GB');

// A money field: type a value, nudge it with the - / + buttons, or tap a quick pick. No sliders.
const money = ({ id, label, value, step, hint }) => `
<div class="field" data-field="${id}">
  <label class="field-label" for="${id}">${label}</label>
  <div class="money">
    <button type="button" class="step" data-step="${-step}" aria-label="Decrease ${label.toLowerCase()} by &pound;${fmt(step)}">&minus;</button>
    <span class="money-box"><span class="money-prefix" aria-hidden="true">&pound;</span><input id="${id}" type="text" inputmode="numeric" autocomplete="off" enterkeyhint="done" value="${fmt(value)}" aria-describedby="${id}-hint"></span>
    <button type="button" class="step" data-step="${step}" aria-label="Increase ${label.toLowerCase()} by &pound;${fmt(step)}">+</button>
  </div>
  <p class="fineprint field-hint" id="${id}-hint">${hint}</p>
</div>`;

const seg = (name, label, items, active, cls = '') => `
<div class="field">
  <p class="field-label" id="${name}-label">${label}</p>
  <div class="seg seg--${items.length} ${cls}" role="radiogroup" aria-labelledby="${name}-label" data-seg="${name}">
    ${items.map(([v, t]) => `<button type="button" role="radio" aria-checked="${v === active}" data-value="${v}">${t}</button>`).join('')}
  </div>
</div>`;

export const calculator = () => `
${pageHero({
  title: 'Car finance <span class="accent">calculator.</span>',
  copy: 'Find out how much you could borrow, and what it might cost each month. It&rsquo;s an illustration only, and it won&rsquo;t affect your credit score.',
  cta: false,
})}

<section class="section-space calc-section">
  <div class="page-shell">
    <div class="calc" id="calc" data-defaults='${JSON.stringify(d)}'>
      <div class="calc-mini">
        <p class="calc-mini-text"><span class="calc-mini-label"><span id="mini-term">48</span> payments of</span> <strong id="bar-monthly">&pound;0</strong> <span class="calc-mini-apr">at <span id="mini-apr">10.9</span>% APR</span></p>
        ${applyButton('btn--sm', 'calc-mini')}
      </div>
      <div class="calc-inputs card">
        ${money({
          id: 'price',
          label: 'Vehicle price',
          value: d.price,
          step: 500,
          hint: 'From &pound;3,000 to &pound;100,000. Type an amount, or press and hold + or &minus; to change it quickly.',
        })}
        ${money({
          id: 'deposit',
          label: 'Deposit',
          value: d.deposit,
          step: 500,
          hint: '',
        })}
        ${seg('term', 'Finance term (months)', [[24, '24'], [36, '36'], [48, '48'], [60, '60']], d.term)}
        ${seg('score', 'Your credit profile', [['excellent', 'Excellent'], ['good', 'Good'], ['fair', 'Fair'], ['poor', 'Poor']], d.score, 'seg--score')}
        <p class="fineprint field-hint score-hint">Choose the band that best matches your credit history. Not sure? Pick Fair.</p>
        ${seg('type', 'Type of finance', [['hp', 'HP<span class="seg-long"> (Hire Purchase)</span>'], ['pcp', 'PCP']], d.type)}
        <p class="fineprint field-hint" id="type-note" aria-live="polite"></p>
        <p class="calc-error" role="alert" hidden></p>
      </div>

      <div class="calc-result" id="calc-result">
        <div class="card result-card" aria-live="polite">
          <p class="result-label"><span id="r-term">48</span> monthly payments of</p>
          <p class="result-figure" id="r-monthly">&pound;0</p>
          <p class="result-apr">at <strong id="r-apr">10.9</strong>% APR</p>
          ${applyButton('btn--lg btn--block', 'result')}
          <h2 class="breakdown-title">Breakdown</h2>
          <dl class="result-list">
            <div><dt>Amount to finance</dt><dd id="r-credit">&pound;0</dd></div>
            <div data-pcp-only hidden><dt>Optional final payment</dt><dd id="r-final">&pound;0</dd></div>
            <div data-hp-only><dt>Option-to-purchase fee</dt><dd>&pound;10</dd></div>
            <div><dt>Total cost of credit</dt><dd id="r-interest">&pound;0</dd></div>
            <div><dt>Total repayable</dt><dd id="r-total">&pound;0</dd></div>
          </dl>
          <p class="fineprint" data-pcp-only hidden>If you go over the agreed annual mileage on a PCP, you may need to pay excess mileage charges, which can vary between lenders.</p>
          <p class="fineprint">For illustration purposes only. The rate and payment you may be offered will be based on your individual circumstances. Credit is subject to status. Creditplus is a credit broker, not a lender. [Representative example to be supplied]</p>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section-space bg-mist">
  <div class="page-shell split">
    <div class="split-copy">
      ${heading({ title: 'What moves your payment.' })}
      <ul class="checks">
        <li><strong>Deposit:</strong> a bigger deposit means you borrow less.</li>
        <li><strong>Term:</strong> longer terms lower the monthly cost but increase the total cost of credit.</li>
        <li><strong>Credit profile:</strong> the better your credit history, the lower the rate you may be offered.</li>
        <li><strong>PCP:</strong> deferring part of the cost to a final payment lowers the monthly payment.</li>
      </ul>
    </div>
    <div class="split-media">${photo('calculator', 'A young couple leaning on a car while looking at their phones')}</div>
  </div>
</section>

${ctaStrip()}

<section class="section-space">
  <div class="page-shell narrow">
    ${heading({ title: 'About the calculator.', center: true })}
    ${faq(calcFaqs)}
  </div>
</section>
${faqJsonLd(calcFaqs)}
${ctaBand()}
`;
