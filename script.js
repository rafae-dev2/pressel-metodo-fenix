(function () {
  'use strict';

  var PIXEL_CONFIG = {
    contentName: 'Programa Fenix',
    contentCategory: 'Educacao',
    checkoutPlatform: 'hotmart',
    value: 1597.00,
    currency: 'BRL'
  };

  function trackMeta(method, eventName, params) {
    if (typeof window.fbq === 'function') {
      window.fbq(method, eventName, params || {});
    }
  }

  function getSectionName(el) {
    var sec = el.closest('header, section, footer, .mobile-bar, .hero-card');
    if (!sec) return 'pagina';
    if (sec.id) return sec.id;
    if (sec.tagName === 'HEADER') return 'header';
    if (sec.tagName === 'FOOTER') return 'footer';
    if (sec.classList.contains('mobile-bar') || sec.classList.contains('mobile-sticky-cta')) return 'barra_mobile';
    if (sec.classList.contains('hero')) return 'hero';
    return sec.className.split(' ')[0] || 'pagina';
  }

  function buildPayload() {
    var data = {
      content_name: PIXEL_CONFIG.contentName,
      content_category: PIXEL_CONFIG.contentCategory,
      content_type: 'product'
    };
    if (typeof PIXEL_CONFIG.value === 'number') {
      data.value = PIXEL_CONFIG.value;
      data.currency = PIXEL_CONFIG.currency;
    }
    return data;
  }

  // Accordion behavior for modules and FAQ
  document.querySelectorAll('.accordion-trigger').forEach(function (button) {
    button.addEventListener('click', function () {
      var item = button.closest('.accordion-item');
      var isOpen = item.classList.contains('is-open');
      item.classList.toggle('is-open', !isOpen);
      button.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  // One-click coupon copy + Meta custom event
  document.querySelectorAll('.btn-copy').forEach(function (button) {
    button.addEventListener('click', function () {
      var code = button.getAttribute('data-coupon') || 'FENIXCRIPTO';
      var originalText = button.textContent;

      trackMeta('trackCustom', 'CopiouCupom', {
        produto: PIXEL_CONFIG.contentName,
        cupom: code,
        secao: getSectionName(button)
      });

      function showCopied() {
        button.textContent = 'Cupom copiado! ✓';
        button.classList.add('is-copied');
        setTimeout(function () {
          button.textContent = originalText;
          button.classList.remove('is-copied');
        }, 2500);
      }

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(showCopied).catch(function () {
          fallbackCopy(code, showCopied);
        });
      } else {
        fallbackCopy(code, showCopied);
      }
    });
  });

  function fallbackCopy(text, done) {
    var input = document.createElement('input');
    input.value = text;
    document.body.appendChild(input);
    input.select();
    try {
      document.execCommand('copy');
    } catch (_) {}
    document.body.removeChild(input);
    done();
  }

  // Preserve campaign tracking parameters (utm_*, gclid, src, sck) on checkout links
  var allowedParams = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'gclid',
    'src',
    'sck'
  ];

  var currentParams = new URLSearchParams(window.location.search);
  var extraParams = [];

  allowedParams.forEach(function (key) {
    var val = currentParams.get(key);
    if (val) {
      extraParams.push([key, val]);
    }
  });

  if (extraParams.length > 0) {
    document.querySelectorAll('a.cta-link').forEach(function (link) {
      try {
        var url = new URL(link.href);
        extraParams.forEach(function (pair) {
          if (!url.searchParams.has(pair[0])) {
            url.searchParams.set(pair[0], pair[1]);
          }
        });
        link.href = url.toString();
      } catch (_) {}
    });
  }

  // Standard ViewContent event
  trackMeta('track', 'ViewContent', buildPayload());

  // Checkout click tracking (Standard InitiateCheckout + Custom CliqueCheckout)
  document.querySelectorAll('a[href*="pay.hotmart.com"], a[href*="entrega.logzz.com.br"]').forEach(function (link) {
    link.addEventListener('click', function () {
      var payload = buildPayload();
      trackMeta('track', 'InitiateCheckout', payload);

      var custom = {
        produto: PIXEL_CONFIG.contentName,
        plataforma_checkout: PIXEL_CONFIG.checkoutPlatform,
        texto_botao: (link.textContent || '').replace(/\s+/g, ' ').trim(),
        secao: getSectionName(link),
        url_destino: link.href
      };
      if (typeof PIXEL_CONFIG.value === 'number') {
        custom.value = PIXEL_CONFIG.value;
        custom.currency = PIXEL_CONFIG.currency;
      }
      trackMeta('trackCustom', 'CliqueCheckout', custom);
    });
  });
})();
