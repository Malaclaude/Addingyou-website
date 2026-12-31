/* Independent opt-ins. No Google or Microsoft script before its own affirmative choice. */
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
    // Two reviewed public ad-group labels. No unique click identifiers or search terms.
    if (raw === 'google' && medium === 'cpc' && campaign === 'ay_uk_clubs' && ['gym','health_club'].includes(content)) {
      out.utm_campaign = 'ay_uk_clubs';
      out.utm_content = content;
    }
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

  // Only this explicitly reviewed set of public pages is eligible for replay.
  // Empty configuration is intentionally inert. Never read a project ID from a URL.
  const clarityProject = '101nwppqyau';
  const replayAvailable = /^[a-z0-9]{6,24}$/.test(clarityProject);
  const replayPages = new Set([
    '/', '/about/', '/services.html', '/contact.html', '/how-it-works/',
    '/founding-memberships/', '/membership-growth/', '/membership-consulting/',
    '/work.html', '/work/1iron-indoor-golf/', '/work/elevate/', '/work/howe-and-co/',
    '/blog.html', '/blog-facebook-ads.html', '/blog-ai-in-business.html', '/blog-grow-sport-ai.html',
    '/guides/sell-founding-gym-memberships/', '/guides/gym-marketing-agency-costs/'
  ]);
  const replayChoice = saved => saved?.replayVersion === 1 && saved?.replay === true;
  let replayScript, suspended = false;

  function cleanAddress(url) {
    if (url.origin !== 'https://addingyou.com' || url.username || url.password ||
      !replayPages.has(url.pathname)) return false;
    if (url.hash && !['#book','#clubs','#contact','#faq','#journey','#work','#services',
      '#top','#main','#up','#fee','#compare','#payback','#checklist',
      '#booking-system','#padel-and-gym','#team','#before-signing','#after-opening','#launch-cost',
      '#ownership','#evidence','#campaign-fee','#northampton'].includes(url.hash)) return false;
    if (!url.search) return true;
    // An approved tag mixed with an arbitrary key, click identifier or duplicate
    // must not release the complete URL to session replay.
    if (!/^\?utm_[a-z]+=[a-z0-9_.-]+(?:&utm_[a-z]+=[a-z0-9_.-]+)*$/.test(url.search)) return false;
    const pairs = [...url.searchParams];
    const raw = Object.fromEntries(pairs);
    const safe = labels(raw);
    if (!safe.utm_source || pairs.length !== Object.keys(raw).length) return false;
    return pairs.every(([key,value]) => safe[key] === value ||
      (key === 'utm_source' && (referralHosts.get(value) === safe.utm_source ||
        (value === 'ig' && safe.utm_source === 'instagram'))));
  }

  function cleanReplayPage() {
    if (!production || window.self !== window.top || navigator.globalPrivacyControl === true ||
        canonical !== location.origin + location.pathname || !cleanAddress(new URL(location.href))) return false;
    if (document.referrer) {
      const from = new URL(document.referrer);
      if (from.origin === location.origin) {
        if (!cleanAddress(from)) return false;
      } else if (from.protocol !== 'https:' || from.href !== from.origin + '/' || !referringSite()) return false;
    }
    if (document.querySelector('#ay-callback[open], [data-clarity-unmask]')) return false;
    for (const field of document.querySelectorAll('form,input,select,textarea,[contenteditable]')) {
      if (field.closest('#ay-cookie-panel')) continue;
      if (!field.closest('dialog#ay-callback') || field.value) return false;
    }
    return true;
  }

  function eraseReplayData() {
    try { sessionStorage.removeItem('_cltk'); } catch {}
    try {
      for (const name of ['_clck','_clsk']) {
        for (const domain of ['', '; Domain=addingyou.com']) {
          document.cookie = name + '=; Path=/; Max-Age=0; SameSite=Lax' + domain;
        }
      }
    } catch {}
  }

  function startReplay() {
    if (!replayAvailable || !replayChoice(choice) || replayScript || suspended ||
        window.clarity || !cleanReplayPage()) return;
    document.body.setAttribute('data-clarity-mask','true');
    // Do not initialise a cookieless tracker while undecided. The case of both
    // ConsentV2 keys is significant. There is never consent for advertising.
    const tag = document.createElement('script');
    replayScript = tag;
    window.clarity = function() {
      if (replayScript !== tag && arguments[0] !== 'stop') return;
      (window.clarity.q = window.clarity.q || []).push(arguments);
    };
    window.clarity('consentv2',{ad_Storage:'denied', analytics_Storage:'granted'});
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.clarity.ms/tag/' + clarityProject;
    document.head.append(tag);
  }

  function stopReplay(withdrawn) {
    const active = replayScript;
    if (active) {
      replayScript = null;
      active.remove();
      // A denied ConsentV2 update alone can restart cookieless recording. Stop
      // first, discard any pending grant and unload this document on withdrawal.
      try {
        if (Array.isArray(window.clarity?.q)) window.clarity.q.length = 0;
        window.clarity?.('stop');
        if (withdrawn) window.clarity?.('consentv2',{ad_Storage:'denied', analytics_Storage:'denied'});
      } catch {}
    }
    if (withdrawn) {
      eraseReplayData();
      if (active && !suspended) location.reload();
    }
  }

  // Stop before the dialog opens. Never resume after it was used on this page.
  function protectInputs(event) {
    if (!event.target.closest?.('[data-ay-callback],#ay-callback')) return;
    suspended = true;
    stopReplay(false);
  }
  for (const name of ['click','focusin','beforeinput']) window.addEventListener(name, protectInputs, true);
  for (const name of ['hashchange','popstate']) {
    window.addEventListener(name, () => {
      if (replayScript && !cleanAddress(new URL(location.href))) {
        suspended = true;
        stopReplay(false);
      }
    }, true);
  }
  document.querySelector('#ay-callback')?.setAttribute('data-clarity-mask','true');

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
  panel.setAttribute('data-clarity-mask','true');
  panel.innerHTML = `<strong id="ay-cookie-title">Optional cookies</strong>
    <button type="button" data-close aria-label="Close cookie settings">×</button>
    <p id="ay-cookie-overview">Google Analytics counts visits and enquiries. Microsoft Clarity session replay is off unless you choose it separately. <a href="/enquiry-privacy.html#cookies">Details</a></p>
    <p id="ay-cookie-current" hidden></p>
    <button type="button" data-customise aria-expanded="false" aria-controls="ay-options">Choose separately</button>
    <fieldset id="ay-options" hidden>
      <legend>Choose either, both or neither</legend>
      <label><input type="checkbox" id="ay-google" autocomplete="off"><span><b>Google Analytics</b>Measure visits, sources, contact clicks and successful enquiries.</span></label>
      <label><input type="checkbox" id="ay-replay" autocomplete="off"><span><b>Microsoft Clarity session replay</b>Replay masked clicks, movement and scrolling on selected pages to improve the site. We deny ad storage.</span></label>
      <p>Change your mind in Cookie settings. <a href="/enquiry-privacy.html#cookies">How we use cookies</a></p>
    </fieldset>
    <div><button type="button" data-choice="no">Reject all</button><button type="button" data-choice="yes">Google only</button></div>`;
  document.body.append(panel);
  const overview = panel.querySelector('#ay-cookie-overview');
  const current = panel.querySelector('#ay-cookie-current');
  const customise = panel.querySelector('[data-customise]');
  const options = panel.querySelector('#ay-options');
  const google = panel.querySelector('#ay-google');
  const replay = panel.querySelector('#ay-replay');
  const save = panel.querySelector('[data-choice="yes"]');
  if (!replayAvailable) {
    overview.innerHTML = 'Google Analytics counts visits and enquiries. Change your mind in Cookie settings. <a href="/enquiry-privacy.html#cookies">Details</a>';
  }
  function setOptions(expanded) {
    overview.hidden = expanded;
    current.hidden = !choice || expanded;
    current.textContent = 'Google ' + (allowed() ? 'on' : 'off') +
      (replayAvailable ? ' · Replay ' + (replayChoice(choice) ? 'on' : 'off') : '');
    options.hidden = !expanded;
    customise.hidden = expanded || !replayAvailable;
    customise.setAttribute('aria-expanded',String(expanded));
    google.checked = allowed();
    replay.checked = replayChoice(choice);
    save.textContent = expanded ? 'Save choices' : replayAvailable ? 'Google only' : 'Allow Google';
    panel.scrollTop = 0;
    if (expanded) google.focus({preventScroll:true});
  }
  customise.addEventListener('click', () => setOptions(true));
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
      setOptions(false);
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
    const analyticsRunning = allowed() && next?.yes;
    if (!analyticsRunning && (choice?.yes || next?.yes === false)) stopAnalytics();
    if (analyticsRunning && validUntil > Date.now() && source.utm_source) {
      // Changing only replay must not break an existing, unexpired Google visit.
      try { sessionStorage.setItem(session, JSON.stringify({tags:source, until:validUntil, choice:next.at})); } catch {}
    }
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
      if (allowed() && !analyticsRunning) {
        const referrer = startVisit();
        decorate();
        try { startAnalytics(referrer); } catch { /* Booking and contact always work. */ }
      }
      check();
    }
    show(!choice);
    if (replayChoice(choice)) {
      try { startReplay(); } catch { /* Third-party outages never block contact. */ }
    } else stopReplay(true);
  }
  function refresh() {
    const saved = restore();
    if (choice?.at !== saved?.at || choice?.yes !== saved?.yes || replayChoice(choice) !== replayChoice(saved)) apply(saved);
    else decorate();
  }

  document.addEventListener('click', event => {
    const target = event.target.closest?.('[data-ay-cookies],[data-close],[data-choice],a[href]');
    if (!target) return;
    if (target.matches('[data-ay-cookies]')) { opener = target; show(true); return; }
    if (panel.contains(target) && target.matches('[data-close]')) { show(false); return; }
    if (panel.contains(target) && target.hasAttribute('data-choice')) {
      const positive = target.dataset.choice === 'yes';
      const next = {
        yes:positive && (options.hidden || google.checked),
        replay:positive && replayAvailable && !options.hidden && replay.checked,
        replayVersion:1, at:Date.now()
      };
      if (choice && next.yes === choice.yes && next.replay === replayChoice(choice)) {
        if (!next.replay) eraseReplayData();
        show(false);
        return;
      }
      try { localStorage.setItem(preference, JSON.stringify(next)); }
      catch {
        // When persistence fails an old saved grant must not be restored.
        try { localStorage.removeItem(preference); } catch {}
      }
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
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && replayScript) refresh();
  });
  apply(restore());
})();
