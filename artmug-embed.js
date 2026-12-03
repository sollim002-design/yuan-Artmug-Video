(() => {
  const frame = document.getElementById('yuan-shorts-frame');
  if (!frame || frame.dataset.connected) return;
  frame.dataset.connected = 'true';
  const origin = new URL(frame.src).origin;
  const page = new URL(location.href);
  page.hash = '';
  const isListing = page.searchParams.get('channel') === 'view';
  const sections = ['price', 'order'];
  let positions;

  // Let the listing scroll the entire form when options change.
  const detail = frame.closest('.detailinfo');
  if (detail) {
    for (const element of [detail, frame.closest('.showcontent')]) {
      if (!element) continue;
      element.style.setProperty('height', 'auto', 'important');
      element.style.setProperty('max-height', 'none', 'important');
      element.style.setProperty('overflow', 'visible', 'important');
    }
    const more = detail.nextElementSibling;
    if (more?.matches('.btn_open')) more.style.display = 'none';
    detail.querySelector('.btn_open')?.style.setProperty('display', 'none');
  }

  function jumpToHash() {
    const key = sections.find(id => location.hash === '#yuan-shorts-' + id);
    if (!key || !positions) return;
    const top = frame.getBoundingClientRect().top + window.scrollY + positions[key] - 64;
    window.scrollTo({ top, behavior: 'instant' });
  }

  window.addEventListener('message', event => {
    const data = event.data;
    if (event.origin !== origin || event.source !== frame.contentWindow || !data) return;
    if (data.type === 'yuan-shorts-height' && Number.isFinite(data.height) && data.height > 0) {
      frame.style.height = Math.ceil(data.height) + 'px';
      if (!isListing || !sections.every(key => Number.isFinite(data.positions?.[key]))) return;
      const firstMeasurement = !positions;
      positions = data.positions;
      frame.contentWindow.postMessage({ type: 'yuan-shorts-links', page: page.href, jump: true }, origin);
      if (firstMeasurement) requestAnimationFrame(jumpToHash);
    }
    if (data.type === 'yuan-shorts-jump' && positions && sections.includes(data.section)) {
      const hash = '#yuan-shorts-' + data.section;
      if (location.hash !== hash) history.pushState(history.state, '', hash);
      jumpToHash();
    }
  });
  window.addEventListener('hashchange', jumpToHash);
  function measure() {
    frame.contentWindow.postMessage({ type: 'yuan-shorts-measure' }, origin);
  }
  frame.addEventListener('load', measure);
  measure();
})();
