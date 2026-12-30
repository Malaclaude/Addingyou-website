/* Optional analytics. No Google script, source storage or tagged links before opt-in. */
(() => {
  'use strict';
  if (window.ayAttribution) return;
  const id = 'G-S026T5P618';
  const booking = 'https://api.leadconnectorhq.com/widget/booking/YEBOPXxXgBoiwOjr1hJ1';
  const preference = 'ay.analytics.v1';
  const session = 'ay.visit.v1';
  const lifetime = 180 * 24 * 60 * 60;
  const visit = 30 * 60 * 1000;
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  const production = location.origin === 'https://addingyou.com';
  let choice = null;
  let frame, track, timer, opener;
  let source = {};
  let validUntil = 0;

  // Only fixed labels can leave this page. Never send raw URLs, terms or click IDs.
  // Exact assistant and publication hosts only. A Google or Bing search does not establish AI use.
  // Keep these explicit URL aliases in sync with the legacy process.html redirect.
  const referralHosts = new Map([
    ['chatgpt.com','chatgpt'], ['www.chatgpt.com','chatgpt'], ['chat.openai.com','chatgpt'],
    ['gemini.google.com','gemini'], ['claude.ai','claude'], ['www.claude.ai','claude'],
    ['perplexity.ai','perplexity'], ['www.perplexity.ai','perplexity'],
    ['copilot.microsoft.com','copilot'],
    ['gymbusinessnews.com','gymbusinessnews'],['www.gymbusinessnews.com','gymbusinessnews'],
    ['uksupremefitness.com','uksupremefitness'],['www.uksupremefitness.com','uksupremefitness'],
    ['northamptonshiresport.org','northamptonshiresport'],['www.northamptonshiresport.org','northamptonshiresport'],
    ['workoutuk.co.uk','workoutuk'],['www.workoutuk.co.uk','workoutuk']
  ]);
  const providers = new Set(referralHosts.values());
  function labels(input) {
    const {utm_source:raw, utm_medium:medium, utm_campaign:campaign, utm_content:content} = input || {};
    const provider = referralHosts.get(raw) || (providers.has(raw) ? raw : null);
    if (provider) {
      return medium === undefined || medium === 'referral' ? {utm_source:provider, utm_medium:'referral'} : {};
    }
    if (raw === 'ig' && medium === 'social') return {utm_source:'instagram', utm_medium:'social'};
    if (raw === 'google' && medium === 'wix_google_business_profile') {
      return {utm_source:'google',utm_medium:'organic',utm_campaign:'gbp',utm_content:'website'};
    }
    if (!['google','bing','duckduckgo','facebook','instagram','linkedin','meta'].includes(raw)
      || !['organic','cpc','paid_social','social','referral'].includes(medium)) return {};
    const out = {utm_source:raw, utm_medium:medium};
    if (raw === 'google' && medium === 'organic' && campaign === 'gbp') {
      out.utm_campaign = 'gbp';
      if (content === 'website' || content === 'booking') out.utm_content = content;
    }
    return out;
  }

  function referringSite() {
    if (!document.referrer) return null;
    const referring = new URL(document.referrer);
    if (!['http:', 'https:'].includes(referring.protocol) || referring.port) return null;
    const host = referring.hostname;
    if (referralHosts.has(host)) {
      return {origin:'https://' + host + '/', utm_source:referralHosts.get(host), utm_medium:'referral'};
    }
    const match = host.match(/^(?:www\.|m\.|l\.|lm\.)?(google\.co\.uk|google\.com|bing\.com|duckduckgo\.com|facebook\.com|instagram\.com|linkedin\.com)$/);
    if (!match) return null;
    const network = match[1].split('.')[0];
    return {
      origin: 'https://' + match[1] + '/',
      utm_source: network,
      utm_medium: ['google','bing','duckduckgo'].includes(network) ? 'organic' : 'social'
    };
  }

  function startVisit() {
    const query = new URLSearchParams(location.search);
    const tags = {};
    for (const name of ['utm_source','utm_medium','utm_campaign','utm_content']) {
      const values = query.getAll(name);
      if (values.length) tags[name] = values.length === 1 ? values[0] : null;
    }
    const referrer = referringSite();
    source = labels(tags);
    if (!source.utm_source && !query.has('utm_source') && !query.has('gclid') && !query.has('gbraid') && !query.has('wbraid')) {
      if (referrer) source = labels(referrer);
      else if (!document.referrer || new URL(document.referrer).origin === location.origin) {
        try {
          const previous = JSON.parse(sessionStorage.getItem(session));
          // A fresh consent decision cannot restore labels from an earlier visit.
          if (previous?.choice === choice.at && previous.until > Date.now()) source = labels(previous.tags);
        } catch { /* Storage can be unavailable. */ }
      }
    }
    validUntil = Date.now() + visit;
    try {
      if (source.utm_source) sessionStorage.setItem(session, JSON.stringify({tags:source, until:validUntil, choice:choice.at}));
      else sessionStorage.removeItem(session);
    } catch { /* In-memory labels only. */ }
    return referrer?.origin || '';
  }

  const allowed = () => choice?.yes === true && Date.now() < choice.at + lifetime * 1000;
  window.ayAttribution = () => allowed() && Date.now() < validUntil ? {...source} : {};

  function decorate() {
    const tags = window.ayAttribution();
    for (const link of document.querySelectorAll('a[href]')) {
      if (link.href !== booking && !link.hasAttribute('data-ay-tagged')) continue;
      const url = new URL(booking);
      for (const [key, value] of Object.entries(tags)) url.searchParams.set(key, value);
      link.href = url.href;
      link.toggleAttribute('data-ay-tagged', Boolean(url.search));
    }
  }

  // The empty frame keeps automatic GA link/form listeners off the page where
  // visitors enter details. Only canonical page data and fixed events go in.
  function startAnalytics(referrer) {
    if (!production || !canonical?.startsWith(location.origin + '/') || !allowed()) return;
    const url = new URL(canonical);
    if (url.pathname !== location.pathname.replace(/\/index\.html$/, '/')) return;
    frame = document.createElement('iframe');
    // A zero-height viewport can trigger a spurious automatic 90% scroll event.
    frame.style.cssText = 'position:fixed;inset:0 auto auto 0;width:1px;height:1px;border:0;visibility:hidden;pointer-events:none';
    frame.setAttribute('aria-hidden','true');
    frame.title = 'Optional analytics';
    frame.tabIndex = -1;
    frame.referrerPolicy = 'no-referrer';
    const active = frame;
    const queued = [];
    track = (name, options = {}) => {
      if (allowed() && queued.length < 20) queued.push([name, options]);
    };
    frame.addEventListener('load', () => {
      if (frame !== active || !allowed()) return;
      try {
        const w = active.contentWindow;
        if (w.location.pathname !== '/ay-club-v4/measurement-frame.html') return;
        configure(w, url, referrer, queued);
      } catch { /* An offline or blocked frame must not interrupt the main page. */ }
    }, {once:true});
    frame.src = '/ay-club-v4/measurement-frame.html';
    document.body.append(frame);
  }

  function configure(w, url, referrer, queued) {
    const doc = w.document;
    w.dataLayer = [];
    function gtag() { w.dataLayer.push(arguments); }
    gtag('consent', 'default', {
      analytics_storage:'granted', ad_storage:'denied',
      ad_user_data:'denied', ad_personalization:'denied'
    });
    gtag('js', new Date());
    const config = {
      send_page_view:false, page_location:url.origin + url.pathname, page_referrer:referrer,
      page_title:document.title, cookie_domain:'addingyou.com', cookie_expires:lifetime,
      cookie_update:false, cookie_flags:'SameSite=Lax;Secure',
      allow_google_signals:false, allow_ad_personalization_signals:false
    };
    const names = {utm_source:'campaign_source',utm_medium:'campaign_medium',utm_campaign:'campaign_name',utm_content:'campaign_content'};
    for (const [key,value] of Object.entries(source)) config[names[key]] = value;
    gtag('config', id, config);
    track = (name, options = {}) => {
      if (allowed()) gtag('event', name, {send_to:id, ...options});
    };
    track('page_view');
    for (const [name, options] of queued) track(name, options);
    const script = doc.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    doc.head.append(script);
  }

  function stopAnalytics() {
    track = null;
    if (frame) {
      try { frame.contentWindow['ga-disable-' + id] = true; } catch {}
      frame.remove();
      frame = null;
    }
    source = {};
    validUntil = 0;
    try { sessionStorage.removeItem(session); } catch {}
    try {
      for (const key of ['_ga','_ga_' + id.slice(2)]) {
        for (const domain of ['', '; Domain=addingyou.com']) {
          document.cookie = key + '=; Path=/; Max-Age=0; SameSite=Lax' + domain;
        }
      }
    } catch {}
    decorate();
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.ayCookies = '';
  button.textContent = 'Cookie settings';
  const footer = document.querySelector('footer.wrap');
  if (footer) footer.insertBefore(button, footer.querySelector('small'));
  else document.body.append(button);
  const panel = document.createElement('aside');
  panel.id = 'ay-cookie-panel';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby','ay-cookie-title');
  panel.innerHTML = '<strong id="ay-cookie-title">Analytics cookies</strong>' +
    '<button type="button" data-close aria-label="Close cookie settings">×</button>' +
    '<p>May we use Google Analytics and save how you found us to see which visits lead to enquiries? Change your choice in Cookie settings. <a href="/enquiry-privacy.html#cookies">Details</a></p>' +
    '<div><button type="button" data-choice="no">Reject</button><button type="button" data-choice="yes">Accept</button></div>';
  document.body.append(panel);
  function show(open) {
    // Keep the first prompt clear of small-screen contact buttons. Settings
    // opened deliberately always stay in view, even at the foot of the page.
    const opening = document.querySelector('.site-main > .hero, .site-main > .opening');
    if (open && !opener && opening?.querySelector('[data-ay-callback]')) opening.after(panel);
    else if (panel.parentNode !== document.body) document.body.append(panel);
    panel.hidden = !open;
    for (const item of document.querySelectorAll('[data-ay-cookies]')) {
      item.setAttribute('aria-controls',panel.id);
      item.setAttribute('aria-expanded',String(open));
    }
    if (open) {
      panel.querySelector('strong').textContent = 'Analytics cookies' + (choice ? (allowed() ? ' are on' : ' are off') : '');
      if (opener) panel.querySelector('[data-choice]').focus({preventScroll:true});
    } else {
      opener?.focus({preventScroll:true});
      opener = null;
    }
  }

  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(preference));
      if (typeof saved?.yes === 'boolean' && Number.isFinite(saved.at) && saved.at <= Date.now() && Date.now() < saved.at + lifetime * 1000) return saved;
      if (saved) {
        localStorage.removeItem(preference);
        stopAnalytics();
      }
    } catch {}
    return null;
  }
  function apply(next) {
    clearTimeout(timer);
    if (choice?.yes || next?.yes === false) stopAnalytics();
    choice = next;
    if (choice) {
      const check = () => {
        const left = choice.at + lifetime * 1000 - Date.now();
        if (left <= 0) { try { localStorage.removeItem(preference); } catch {} apply(null); }
        else {
          if (validUntil && validUntil <= Date.now()) {
            validUntil = 0;
            try { sessionStorage.removeItem(session); } catch {}
            decorate();
          }
          timer = setTimeout(check, Math.min(left, validUntil ? validUntil - Date.now() : 86400000));
        }
      };
      if (allowed()) {
        const referrer = startVisit();
        decorate();
        try { startAnalytics(referrer); } catch { /* Booking and contact always work. */ }
      }
      check();
    }
    show(!choice);
  }
  function refresh() {
    const saved = restore();
    if (choice?.at !== saved?.at || choice?.yes !== saved?.yes) apply(saved);
    else decorate();
  }

  document.addEventListener('click', event => {
    const target = event.target.closest?.('[data-ay-cookies],[data-close],[data-choice],a[href]');
    if (!target) return;
    if (target.matches('[data-ay-cookies]')) { opener = target; show(true); return; }
    if (panel.contains(target) && target.matches('[data-close]')) { show(false); return; }
    if (panel.contains(target) && target.hasAttribute('data-choice')) {
      const next = {yes:target.dataset.choice === 'yes', at:Date.now()};
      if (next.yes === choice?.yes) { show(false); return; }
      try { localStorage.setItem(preference, JSON.stringify(next)); } catch {}
      apply(next);
      return;
    }
    if (!allowed() || !target.matches('a[href]')) return;
    if (target.hasAttribute('data-ay-tagged') && validUntil <= Date.now()) decorate();
    if (target.href === booking || target.hasAttribute('data-ay-tagged')) track?.('booking_open');
    else if (target.protocol === 'tel:') track?.('click_to_call');
    else if (target.protocol === 'mailto:') track?.('email_click');
  }, true);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) show(false);
  });
  window.addEventListener('ay:enquiry-success', event => {
    const venue = event.detail?.form === 'venue' || location.pathname === '/venue-growth/';
    track?.('generate_lead', {form_name:venue ? 'venue' : 'callback'});
  });
  window.addEventListener('storage', event => {
    if (event.key === preference || event.key === null) refresh();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) refresh(); });
  apply(restore());
})();
