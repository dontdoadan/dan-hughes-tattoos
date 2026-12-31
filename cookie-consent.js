(() => {
  'use strict';

  const MEASUREMENT_ID = 'G-49LK5NS91S';
  const STORAGE_KEY = 'dht-cookie-consent-v1';

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };

  window.gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  let analyticsLoaded = false;

  function readChoice() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (_) {
      return null;
    }
  }

  function saveChoice(choice) {
    try {
      window.localStorage.setItem(STORAGE_KEY, choice);
    } catch (_) {
      // The preference still applies for this page view if storage is unavailable.
    }
  }

  function grantAnalytics() {
    window.gtag('consent', 'update', {
      analytics_storage: 'granted'
    });

    if (analyticsLoaded) return;
    analyticsLoaded = true;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(MEASUREMENT_ID);
    document.head.appendChild(script);

    window.gtag('js', new Date());
    window.gtag('config', MEASUREMENT_ID);
  }

  function removeAnalyticsCookies() {
    const names = document.cookie.split(';').map(item => item.trim().split('=')[0]);
    const googleNames = names.filter(name => name === '_ga' || name.indexOf('_ga_') === 0);
    const host = window.location.hostname;
    const siteDomain = host === 'danhughestattoos.co.uk' || host.endsWith('.danhughestattoos.co.uk')
      ? '.danhughestattoos.co.uk'
      : null;

    googleNames.forEach(name => {
      const expired = name + '=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      document.cookie = expired;
      document.cookie = expired + '; domain=' + window.location.hostname;
      if (siteDomain) document.cookie = expired + '; domain=' + siteDomain;
    });
  }

  const style = document.createElement('style');
  style.textContent = [
    '#dht-cookie-banner{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);width:min(740px,calc(100vw - 28px));padding:20px 22px;background:#171816;color:#f4f2ed;border:1px solid rgba(255,255,255,.2);border-radius:14px;box-shadow:0 18px 55px rgba(0,0,0,.34);z-index:2147483646;font:14px/1.55 Arial,Helvetica,sans-serif;box-sizing:border-box}',
    '#dht-cookie-banner[hidden],#dht-cookie-settings[hidden]{display:none!important}',
    '#dht-cookie-banner *{box-sizing:border-box}',
    '.dht-cookie-layout{display:flex;align-items:center;justify-content:space-between;gap:22px}',
    '.dht-cookie-copy{min-width:0;max-width:450px}',
    '.dht-cookie-copy strong{display:block;margin-bottom:5px;font-size:15px;font-weight:700;letter-spacing:.01em}',
    '.dht-cookie-copy p{margin:0;color:#d0d0ca;font-size:12px;line-height:1.6}',
    '.dht-cookie-copy a{color:#fff;text-decoration:underline;text-underline-offset:3px}',
    '.dht-cookie-actions{display:flex;flex-wrap:wrap;gap:8px;flex-shrink:0}',
    '#dht-cookie-banner button{min-height:42px;padding:0 14px;border:1px solid #d4d1c8;border-radius:7px;background:transparent;color:#f4f2ed;font:700 11px Arial,Helvetica,sans-serif;cursor:pointer}',
    '#dht-cookie-banner button[data-choice="accept"]{background:#f4f2ed;color:#171816}',
    '#dht-cookie-banner button:hover{filter:brightness(.9)}',
    '#dht-cookie-banner button:focus-visible,#dht-cookie-settings:focus-visible{outline:3px solid #b7d8c8;outline-offset:3px}',
    '#dht-cookie-settings{position:fixed;right:12px;bottom:12px;z-index:2147483645;padding:8px 11px;border:1px solid rgba(120,120,120,.4);border-radius:30px;background:rgba(20,20,20,.88);color:#f4f2ed;font:11px Arial,Helvetica,sans-serif;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.16)}',
    '@media(max-width:620px){#dht-cookie-banner{bottom:10px;padding:17px;border-radius:12px}.dht-cookie-layout{display:block}.dht-cookie-copy{max-width:none}.dht-cookie-actions{margin-top:13px}.dht-cookie-actions button{flex:1;min-width:120px}}'
  ].join('');
  document.head.appendChild(style);

  const banner = document.createElement('section');
  banner.id = 'dht-cookie-banner';
  banner.setAttribute('role', 'region');
  banner.setAttribute('aria-label', 'Cookie preferences');
  banner.hidden = true;
  banner.innerHTML = '<div class="dht-cookie-layout"><div class="dht-cookie-copy"><strong>Privacy and analytics</strong><p>We use Google Analytics to understand how visitors use this website. Analytics is optional and is only activated if you accept. Read the <a href="/privacy.html#cookies">privacy notice</a>.</p></div><div class="dht-cookie-actions"><button type="button" data-choice="reject">Reject optional</button><button type="button" data-choice="accept">Accept analytics</button></div></div>';

  const settings = document.createElement('button');
  settings.id = 'dht-cookie-settings';
  settings.type = 'button';
  settings.textContent = 'Cookie settings';
  settings.setAttribute('aria-label', 'Open cookie settings');
  settings.hidden = true;

  document.body.appendChild(banner);
  document.body.appendChild(settings);

  function showBanner(moveFocus) {
    banner.hidden = false;
    settings.hidden = true;
    if (moveFocus) banner.querySelector('[data-choice="reject"]').focus();
  }

  function hideBanner() {
    banner.hidden = true;
    settings.hidden = false;
  }

  function choose(choice) {
    saveChoice(choice);
    if (choice === 'accepted') {
      grantAnalytics();
    } else {
      window.gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
      removeAnalyticsCookies();
    }
    hideBanner();
  }

  banner.addEventListener('click', event => {
    const button = event.target.closest('button[data-choice]');
    if (!button) return;
    choose(button.dataset.choice === 'accept' ? 'accepted' : 'rejected');
  });

  settings.addEventListener('click', () => showBanner(true));

  const previousChoice = readChoice();
  if (previousChoice === 'accepted') {
    grantAnalytics();
    hideBanner();
  } else if (previousChoice === 'rejected') {
    hideBanner();
  } else {
    showBanner(false);
  }
})();