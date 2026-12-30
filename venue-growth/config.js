// Public form relay. The private CRM webhook stays on the server.
(() => {
  const ready = performance.now();
  async function elapsedMs() {
    // Count time since the form scripts loaded on a single monotonic clock. Autofill
    // waits for the existing spam threshold instead of losing a valid enquiry.
    const minimum = 1800;
    let elapsed = Math.floor(performance.now() - ready);
    while (elapsed < minimum) {
      await new Promise(resolve => setTimeout(resolve, minimum - elapsed + 5));
      elapsed = Math.floor(performance.now() - ready);
    }
    // Only the last day matters for a tab restored after a long absence.
    return Math.min(elapsed, 86400000);
  }
  window.AY_VENUE_FORM = Object.freeze({
    endpoint: 'https://ay-venue-capture.malachi109220.chatgpt.site/api/venue-enquiry',
    enabled: true,
    elapsedMs
  });
})();
