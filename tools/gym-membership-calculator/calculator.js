/* All monetary inputs and thresholds use whole pence. No requests or storage. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const put = (id, value) => { get(id).textContent = value; };
  const fields = Array.from(get('figures').querySelectorAll('input'));
  const bounds = {ads:9999999.99, other:9999999.99, margin:99999.99, months:120};
  const missing = 'Unavailable';
  const digits = new Intl.NumberFormat('en-GB', {maximumFractionDigits: 0});
  const pounds = new Intl.NumberFormat('en-GB', {style:'currency', currency:'GBP'});
  const amount = p => pounds.format(p / 100).replace(/\.00$/, '');
  const number = n => digits.format(n);
  const plural = (n, word) => number(n) + ' ' + word + (n === 1 ? '' : 's');
  const percent = ratio => ratio === 0 ? '0%' : ratio === 1 ? '100%' :
    ratio < .0005 ? 'Under 0.1%' : ratio >= .9995 ? 'Over 99.9%' : +(ratio * 100).toFixed(1) + '%';
  const duration = n => {
    if (!Number.isFinite(n)) return missing;
    if (n === 0) return '0 months';
    if (n < .01) return 'Under 0.01 months';
    const value = +n.toFixed(2);
    return value.toLocaleString('en-GB') + (value === 1 ? ' month' : ' months');
  };

  function parse(input) {
    let value = input.value.trim();
    const cash = input.inputMode === 'decimal';
    const max = bounds[input.id] ?? 999999;
    const min = input.id === 'months' ? 1 : 0;
    if (!value) return 'Enter a figure.';
    if (cash) value = value.replace(/^£\s*/, '');
    if (!/^(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{0,2})?|\.\d{1,2})$/.test(value)) {
      return cash ? 'Use pounds and up to two decimal places.' : 'Use a whole number.';
    }
    value = value.replaceAll(',', '');
    if (!cash && value.includes('.')) return 'Use a whole number.';
    if (Number(value) < min || Number(value) > max) {
      return 'Use ' + min + ' to ' + (cash ? amount(Math.round(max * 100)) : number(max)) + '.';
    }
    // Multiplication followed by rounding restores precision for values such as £1.15.
    return cash ? Math.round(Number(value) * 100) : Number(value);
  }

  function calculate({ads,other,enquiries,booked,attended,joined,margin,months}) {
    const spend = ads + other;
    const target = margin * months;
    const cover = target * joined;
    const budget = cover - other;
    const remaining = cover - spend;
    const needed = !spend ? 0 : target ? Math.ceil(spend / target) : null;
    return {
      spend, target, cover, budget, remaining, needed,
      lead:enquiries ? Math.round(ads / enquiries) : null,
      limit:enquiries && budget >= 0 ? Math.floor(budget / enquiries) : null,
      cac:joined ? Math.round(spend / joined) : null,
      payback:joined && margin ? spend / (joined * margin) : null,
      rates:[booked/enquiries, attended/booked, joined/attended]
    };
  }

  function check() {
    const data = Object.fromEntries(fields.map(input => [input.id, parse(input)]));
    for (const [later, earlier, message] of [
      ['joined','attended','Paid joins cannot exceed visits.'],
      ['attended','booked','Visits cannot exceed bookings.'],
      ['booked','enquiries','Bookings cannot exceed enquiries.']
    ]) {
      if (typeof data[later] === 'number' && typeof data[earlier] === 'number' && data[later] > data[earlier]) data[later] = message;
    }
    const errors = [];
    fields.forEach(input => {
      const message = data[input.id];
      const error = get(input.id + '-error');
      error.hidden = typeof message !== 'string';
      if (!error.hidden) {
        errors.push(input);
        error.textContent = message;
        input.setAttribute('aria-invalid', 'true');
      } else {
        input.removeAttribute('aria-invalid');
      }
    });
    const invalid = errors.length > 0;
    get('report').hidden = get('conversion').hidden = get('print').disabled = invalid;
    get('invalid-summary').hidden = !invalid;
    if (invalid) {
      put('invalid-summary', 'Check ' + errors.map(el => el.labels[0].textContent.toLowerCase()).join(', ') + ' to see your results.');
      put('announcement', '');
      return null;
    }
    return data;
  }

  function stage(name, ratio) {
    const valid = Number.isFinite(ratio);
    put(name + '-rate', valid ? percent(ratio) : 'No data');
    get(name + '-fill').style.width = (valid ? ratio * 100 : 0) + '%';
  }

  function scenario(x, y) {
    if (!x.margin) return 'With no contribution from each new member, more paid joins cannot cover positive costs.';
    if (!x.enquiries) return 'Enter a group of enquiries to estimate an ad limit. The cost per lead depends on how many people enquired.';
    if (y.needed > x.enquiries) {
      return 'Even if everyone who enquired joined, you’d still need ' + plural(y.needed - x.enquiries, 'additional member') + ' at the same total cost.';
    }
    if (y.needed > x.attended) {
      return 'Even if every trial visitor joined, you would need ' + plural(y.needed - x.attended, 'more paying member') + ' at the same total cost.';
    }
    if (x.joined <= 1) return 'Each paying member can cover up to ' + amount(y.target) + ' in acquisition costs over ' + plural(x.months, 'month') + '.';
    const fewer = (x.joined - 1) * y.target - y.spend;
    const delta = fewer === 0 ? 'break even exactly' : fewer > 0 ? 'have ' + amount(fewer) + ' left after campaign costs' : 'fall ' + amount(-fewer) + ' short';
    return 'With one fewer join, you’d ' + delta + ' after ' + plural(x.months, 'month') + '.';
  }

  let announcement;
  function render() {
    clearTimeout(announcement);
    const x = check();
    if (!x) return;
    const y = calculate(x);
    const isExample = fields.every(el => el.value === el.defaultValue);
    put('context', isExample ? 'Try the example or enter your figures.' : 'Results update as you type.');
    const state = y.remaining === 0 ? 'At break-even' : y.remaining > 0 ? 'Within budget' : 'Above budget';
    put('state', (isExample ? 'Example · ' : '') + (x.enquiries ? state : 'No enquiries yet'));
    get('results').dataset.state = y.remaining < 0 ? 'below' : 'within';
    const cap = y.limit === null ? (x.enquiries ? 'No budget' : 'No data') : amount(y.limit);
    put('ceiling',cap);
    get('ceiling').classList.toggle('long',cap.length > 9);
    put('unit', 'Maximum ad spend per enquiry');
    let decision;
    if (y.budget < 0) {
      decision = 'Even with free leads, other costs exceed the expected contribution by ' + amount(-y.budget) + '.';
    } else if (!x.joined) {
      decision = 'No paid joins yet. There is no evidence to support further ad spend from this group.';
    } else if (!x.margin) {
      decision = 'There is no monthly contribution to put towards acquiring members.';
    } else {
      const delta = y.remaining > 0 ? amount(y.remaining) + ' left after campaign costs' :
        y.remaining < 0 ? 'a shortfall of ' + amount(-y.remaining) : 'no margin for a missed payment';
      decision = 'If ' + plural(x.joined,'member') + (x.joined === 1 ? ' pays' : ' pay') + ' for ' + plural(x.months,'month') + ', you have ' + delta + '.';
    }
    put('decision', decision);
    put('lead', y.lead === null ? missing : amount(y.lead));
    put('lead-limit', y.limit === null ? missing : cap);
    const scale = Math.max(x.ads, y.budget, 1);
    get('paid-bar').style.width = (x.enquiries ? x.ads / scale * 100 : 0) + '%';
    get('limit-bar').style.width = (x.enquiries ? Math.max(0, y.budget) / scale * 100 : 0) + '%';
    put('cac',y.cac === null ? missing : amount(y.cac));
    put('per-member',amount(y.target));
    put('budget', y.budget < 0 ? 'No budget' : amount(y.budget));
    put('needed', y.needed === null ? 'Unreachable' : number(y.needed));
    put('payback', y.payback === null ? missing : duration(y.payback));
    put('scenario',scenario(x, y));
    put('conversion-detail', x.enquiries ? number(x.joined) + ' of ' + number(x.enquiries) + ' joined. That’s ' + percent(x.joined / x.enquiries) + ' of all enquiries.' : 'Enter your enquiries and trial numbers above to compare each step.');
    ['booking','visit','join'].forEach((name,i) => stage(name, y.rates[i]));
    announcement = setTimeout(() => {
      put('announcement','Maximum ad spend per enquiry. ' + cap + '. ' + decision + ' Acquisition cost per member. ' + get('cac').textContent + '.');
    },450);
  }

  get('reset').addEventListener('click', () => {
    fields.forEach(input => { input.value = input.defaultValue; });
    render();
    fields[0].focus({preventScroll:true});
  });
  get('print').addEventListener('click', () => window.print());
  get('copy').addEventListener('click', async () => {
    const address = document.querySelector('link[rel="canonical"]').href;
    try {
      await navigator.clipboard.writeText(address);
      put('copy-status','Link copied. It opens the example without your figures.');
    } catch {
      put('copy-status','Copy this link to share the example. ' + address);
    }
  });
  get('figures').addEventListener('input', render);
  get('figures').addEventListener('keydown',event=>{
    if (event.key === 'Enter') {
      event.preventDefault();
      const next = fields[fields.indexOf(event.target) + 1];
      (next || get('figures').querySelector('[aria-invalid]') || get('results')).focus();
    }
  });
  window.addEventListener('pageshow',render);
  render();
  get('figures').disabled = false;
  ['reset','print','copy'].forEach(id => { get(id).hidden = false; });
})();
