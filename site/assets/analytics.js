/* GA4: consent-gated collection, explicit page views for hash routes. */
(() => {
  'use strict';
  const id = 'G-YR4837JKW5';
  const key = 'vcfstack.analytics-consent.v1';
  const base = '/vcf-vvf/';
  const production = location.hostname === 'raultovar82.github.io' && location.pathname.startsWith(base);
  const spa = document.currentScript?.hasAttribute('data-spa');
  let consent = null, started = false, ready = false, last = '', current = null;
  try { const saved = JSON.parse(localStorage.getItem(key)); if (Date.now() - saved.at < 180 * 86400000 && ['accepted', 'declined'].includes(saved.choice)) consent = saved.choice; } catch {}
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  function cleanReferrer(value) {
    try { const u = new URL(value); return u.protocol === 'https:' ? u.origin + u.pathname : ''; } catch { return ''; }
  }
  function locationForReport() {
    const u = new URL(location.href);
    u.hash = ''; u.search = '';
    if (spa) {
      const route = location.hash.match(/^#\/(inicio|soluciones|webinars|biblioteca)(?:\/([a-z0-9-]+))?$/);
      u.pathname = base + (route ? route[1] + (route[2] ? '/' + route[2] : '') : 'inicio');
    }
    const params = new URLSearchParams(location.search);
    for (const name of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
      const value = params.get(name);
      if (value && /^[a-zA-Z0-9_ .-]{1,100}$/.test(value)) u.searchParams.set(name, value);
    }
    return u.href;
  }
  function start() {
    if (!production || consent !== 'accepted' || started) return;
    started = true;
    window['ga-disable-' + id] = false;
    gtag('consent', 'default', {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'});
    gtag('consent', 'update', {analytics_storage:'granted'});
    gtag('js', new Date());
    gtag('config', id, {send_page_view:false, allow_google_signals:false, allow_ad_personalization_signals:false, cookie_path:base});
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(script);
  }
  function send() {
    if (!ready || !production || consent !== 'accepted' || current.url === last) return;
    start();
    gtag('event', 'page_view', {send_to:id, page_title:current.title, page_location:current.url, page_referrer:last || cleanReferrer(document.referrer), content_group:spa?'Portal':'Publicaciones'});
    last = current.url;
  }
  function page() { current = {url:locationForReport(), title:document.title}; ready = true; send(); }
  function choose(choice) {
    consent = choice;
    try { localStorage.setItem(key, JSON.stringify({choice, at:Date.now()})); } catch {}
    document.querySelector('#analytics-consent')?.remove();
    if (choice === 'accepted') { start(); send(); }
    else {
      window['ga-disable-' + id] = true;
      for (const cookie of document.cookie.split(';')) {
        const name = cookie.split('=')[0].trim();
        if (/^_ga(?:_|$)/.test(name)) document.cookie = name + '=; Max-Age=0; path=' + base + '; SameSite=Lax; Secure';
      }
      if (started) location.reload();
    }
  }
  function preferences() {
    document.querySelector('#analytics-consent')?.remove();
    const panel = document.createElement('section');
    panel.id = 'analytics-consent'; panel.className = 'analytics-consent';
    panel.setAttribute('aria-label', 'Preferencias de estadísticas');
    panel.innerHTML = '<div><strong>Estadísticas de VCFSTACK</strong><p>Con tu permiso utilizamos Google Analytics para medir visitas, contenido consultado y origen del tráfico. Puedes cambiar tu elección desde el pie de página.</p></div><div class="analytics-actions"><button class="button outline" data-consent="declined">Rechazar</button><button class="button" data-consent="accepted">Aceptar estadísticas</button></div>';
    panel.querySelectorAll('[data-consent]').forEach(b => b.addEventListener('click', () => choose(b.dataset.consent)));
    document.body.appendChild(panel);
  }
  window.vcfAnalytics = {page};
  function init() {
    const footer = document.querySelector('footer .legal') || document.querySelector('footer') || document.body;
    const button = document.createElement('button'); button.className = 'analytics-preferences'; button.type = 'button'; button.textContent = 'Preferencias de estadísticas'; button.addEventListener('click', preferences); footer.appendChild(button);
    if (consent === null) preferences();
    if (!spa) page();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true}); else init();
})();
