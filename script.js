(function () {
  'use strict';

  // Accordion behavior for modules and FAQ
  document.querySelectorAll('.accordion-trigger').forEach(function (button) {
    button.addEventListener('click', function () {
      var item = button.closest('.accordion-item');
      var isOpen = item.classList.contains('is-open');
      item.classList.toggle('is-open', !isOpen);
      button.setAttribute('aria-expanded', String(!isOpen));
    });
  });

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
      } catch (_) {
        // Keep original href if URL parsing fails
      }
    });
  }
})();
