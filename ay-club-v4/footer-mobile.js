/* Reuse each original link, including its page-relative path. Without JS
   the three lists remain visible. Only compact screens get disclosures. */
(() => {
  const map = document.querySelector('[data-ay-footer] .siteMap');
  if (!map || map.dataset.compactReady) return;
  const groups = Array.from(map.children);
  if (!groups.length || !groups.every(group => group.firstElementChild?.matches('strong'))) return;
  map.dataset.compactReady = 'true';
  const compact = matchMedia('(max-width:850px), (max-width:1000px) and (hover:none) and (pointer:coarse) and (max-height:540px)');
  const menus = groups.map(group => {
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    const title = group.firstElementChild.textContent.trim();
    summary.textContent = title === 'ADDING YOU' ? 'Our agency' : title === 'Club owners' ? 'For club owners' : title;
    details.append(summary);
    return details;
  });
  function sync() {
    const focus = document.activeElement;
    const current = map.contains(focus) ? focus : null;
    if (compact.matches) {
      groups.forEach((group, index) => {
        const panel = menus[index];
        if (group.contains(current)) panel.open = true;
        panel.append(...group.querySelectorAll('a'));
      });
      map.replaceChildren(...menus);
    } else if (map.firstElementChild === menus[0]) {
      menus.forEach((panel, index) => groups[index].append(...panel.querySelectorAll('a')));
      map.replaceChildren(...groups);
    }
    if (current?.isConnected) current.focus({preventScroll:true});
  }
  sync();
  compact.addEventListener('change', sync);
})();
