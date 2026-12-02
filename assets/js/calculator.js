import { calculate, lookupApr, clamp, gbp } from './calc-core.js';

// Slider-free calculator: type a value, nudge it with - / + buttons, or tap a quick pick.

const root = document.getElementById('calc');
const defaults = JSON.parse(root.dataset.defaults);
const APPLY = window.CP_APPLY_URL || 'https://apply.carfinance247.co.uk/';
const $ = (id) => document.getElementById(id);

const PRICE_MIN = 3000;
const PRICE_MAX = 100000;
const TYPE_NOTES = {
  hp: 'You own the car at the end. Fixed monthly payments, no mileage limits.',
  pcp: 'Lower monthly payments. At the end you choose to keep, return or swap, and an agreed annual mileage applies.',
};

const state = { price: defaults.price, deposit: defaults.deposit, term: defaults.term, score: defaults.score, type: defaults.type };

const priceInput = $('price');
const depositInput = $('deposit');
const fmt = (n) => Number(n).toLocaleString('en-GB');
const parse = (s) => {
  const digits = String(s).replace(/[^\d]/g, '');
  return digits === '' ? NaN : parseInt(digits, 10);
};
const depositMax = (p) => Math.max(Math.floor((p - 500) / 100) * 100, 0);

// --- field behaviour ---------------------------------------------------------
function setPrice(value, { format = true } = {}) {
  state.price = clamp(value, PRICE_MIN, PRICE_MAX);
  if (format) priceInput.value = fmt(state.price);
  // The deposit can never reach the price.
  const max = depositMax(state.price);
  if (state.deposit > max) {
    state.deposit = max;
    depositInput.value = fmt(max);
  }
}

function setDeposit(value, { format = true } = {}) {
  state.deposit = clamp(value, 0, depositMax(state.price));
  if (format) depositInput.value = fmt(state.deposit);
}

function nudge(field, delta) {
  if (field === 'price') setPrice((Number.isFinite(parse(priceInput.value)) ? parse(priceInput.value) : state.price) + delta);
  else setDeposit((Number.isFinite(parse(depositInput.value)) ? parse(depositInput.value) : state.deposit) + delta);
  render();
}

// Typing: use the raw value for a live result; out-of-range values show a message and wait for blur.
priceInput.addEventListener('input', () => {
  const v = parse(priceInput.value);
  if (Number.isFinite(v) && v >= PRICE_MIN && v <= PRICE_MAX) setPrice(v, { format: false });
  render();
});
depositInput.addEventListener('input', () => {
  const v = parse(depositInput.value);
  if (Number.isFinite(v) && v <= depositMax(state.price)) setDeposit(v, { format: false });
  else if (depositInput.value.trim() === '') state.deposit = 0;
  render();
});
priceInput.addEventListener('blur', () => {
  const v = parse(priceInput.value);
  setPrice(Number.isFinite(v) ? v : state.price);
  render();
});
depositInput.addEventListener('blur', () => {
  const v = parse(depositInput.value);
  setDeposit(Number.isFinite(v) ? v : 0);
  render();
});
[priceInput, depositInput].forEach((el) =>
  el.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') el.blur();
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      nudge(el.id, (e.key === 'ArrowUp' ? 1 : -1) * 500);
    }
  }),
);

// - / + buttons: tap, or press and hold to repeat.
root.querySelectorAll('.step').forEach((btn) => {
  const field = btn.closest('[data-field]').dataset.field;
  const delta = parseInt(btn.dataset.step, 10);
  let hold, repeat;
  const stop = () => {
    clearTimeout(hold);
    clearInterval(repeat);
  };
  btn.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    nudge(field, delta);
    hold = setTimeout(() => (repeat = setInterval(() => nudge(field, delta), 90)), 450);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, stop));
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  // Keyboard activation (Enter / Space fire click with no pointer).
  btn.addEventListener('click', (e) => {
    if (e.detail === 0) nudge(field, delta);
  });
});

// Quick picks.
root.querySelectorAll('.chip').forEach((chip) =>
  chip.addEventListener('click', () => {
    const field = chip.closest('[data-field]').dataset.field;
    if (field === 'price') setPrice(parseInt(chip.dataset.set, 10));
    else if (chip.dataset.pct !== undefined) setDeposit(Math.round((state.price * parseInt(chip.dataset.pct, 10)) / 100 / 100) * 100);
    else setDeposit(parseInt(chip.dataset.set, 10));
    render();
  }),
);

// Button rows: term, credit profile, finance type.
root.querySelectorAll('[data-seg]').forEach((group) =>
  group.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const name = group.dataset.seg;
    state[name] = name === 'term' ? parseInt(b.dataset.value, 10) : b.dataset.value;
    group.querySelectorAll('button').forEach((x) => x.setAttribute('aria-checked', x === b ? 'true' : 'false'));
    render();
  }),
);

// --- output ----------------------------------------------------------------
function syncControls() {
  const max = depositMax(state.price);
  const set = (btn, off) => (btn.disabled = off);
  root.querySelectorAll('[data-field="price"] .step').forEach((b) => set(b, (parseInt(b.dataset.step, 10) < 0 && state.price <= PRICE_MIN) || (parseInt(b.dataset.step, 10) > 0 && state.price >= PRICE_MAX)));
  root.querySelectorAll('[data-field="deposit"] .step').forEach((b) => set(b, (parseInt(b.dataset.step, 10) < 0 && state.deposit <= 0) || (parseInt(b.dataset.step, 10) > 0 && state.deposit >= max)));

  root.querySelectorAll('[data-field="price"] .chip').forEach((c) => c.setAttribute('aria-pressed', String(state.price === parseInt(c.dataset.set, 10))));
  root.querySelectorAll('[data-field="deposit"] .chip').forEach((c) => {
    const target = c.dataset.pct !== undefined ? Math.min(Math.round((state.price * parseInt(c.dataset.pct, 10)) / 100 / 100) * 100, max) : parseInt(c.dataset.set, 10);
    c.setAttribute('aria-pressed', String(state.deposit === target));
  });

  $('deposit-hint').textContent =
    state.deposit === 0 ? 'No deposit.' : `${Math.round((state.deposit / state.price) * 100)}% of the vehicle price. Up to ${gbp(max, 0)} for this price.`;
  $('type-note').textContent = TYPE_NOTES[state.type];
}

function render() {
  const err = root.querySelector('.calc-error');
  const rawPrice = parse(priceInput.value);
  const rawDeposit = depositInput.value.trim() === '' ? 0 : parse(depositInput.value);
  const pcp = state.type === 'pcp';

  // The text boxes are the source of truth whenever they hold a valid value.
  if (Number.isFinite(rawPrice) && rawPrice >= PRICE_MIN && rawPrice <= PRICE_MAX) state.price = rawPrice;
  if (Number.isFinite(rawDeposit) && rawDeposit <= depositMax(state.price)) state.deposit = rawDeposit;
  const apr = lookupApr(state.score, state.price);

  let message = '';
  if (!Number.isFinite(rawPrice)) message = 'Please enter a vehicle price.';
  else if (rawPrice < PRICE_MIN || rawPrice > PRICE_MAX) message = `Vehicle price should be between ${gbp(PRICE_MIN, 0)} and ${gbp(PRICE_MAX, 0)}.`;
  else if (Number.isFinite(rawDeposit) && rawDeposit > depositMax(state.price)) message = `Your deposit can be up to ${gbp(depositMax(state.price), 0)} for this price.`;

  // A PCP final payment can't be bigger than the amount being financed: ask for a smaller deposit.
  let r;
  if (!message) {
    r = calculate(state.type, { price: state.price, deposit: state.deposit, term: state.term, apr });
    if (!(r.monthly > 0)) message = 'That deposit leaves too little to finance on a PCP. Try a smaller deposit, or choose HP.';
  }
  err.hidden = !message;
  err.textContent = message;
  priceInput.closest('.money-box').classList.toggle('is-invalid', Number.isFinite(rawPrice) ? rawPrice < PRICE_MIN || rawPrice > PRICE_MAX : true);
  depositInput.closest('.money-box').classList.toggle('is-invalid', Number.isFinite(rawDeposit) && rawDeposit > depositMax(state.price));
  priceInput.setAttribute('aria-invalid', String(priceInput.closest('.money-box').classList.contains('is-invalid')));
  depositInput.setAttribute('aria-invalid', String(depositInput.closest('.money-box').classList.contains('is-invalid')));

  syncControls();

  if (message) {
    ['r-monthly', 'bar-monthly'].forEach((id) => ($(id).textContent = '—'));
    return;
  }

  $('r-term').textContent = state.term;
  $('r-monthly').textContent = gbp(r.monthly);
  $('bar-monthly').textContent = gbp(r.monthly);
  $('r-apr').textContent = apr;
  $('mini-term').textContent = state.term;
  $('mini-apr').textContent = apr;
  $('r-apr2').textContent = apr + '%';
  $('r-price').textContent = gbp(state.price);
  $('r-deposit').textContent = gbp(state.deposit);
  $('r-credit').textContent = gbp(r.amountToFinance);
  $('r-final').textContent = gbp(r.finalPayment);
  $('r-interest').textContent = gbp(r.costOfCredit);
  $('r-total').textContent = gbp(r.totalRepayable);
  document.querySelectorAll('[data-pcp-only]').forEach((el) => (el.hidden = !pcp));
  document.querySelectorAll('[data-hp-only]').forEach((el) => (el.hidden = pcp));

  // Hand the figures over to the apply form.
  const href = `${APPLY}?amount=${state.price}&deposit=${state.deposit}&term=${state.term}&type=${state.type}`;
  document.querySelectorAll('#calc-result [data-apply], .calc-mini [data-apply]').forEach((a) => a.setAttribute('href', href));
}

render();
