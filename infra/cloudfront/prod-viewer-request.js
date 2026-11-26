// CloudFront viewer-request function for the production distribution.
// 1. www -> apex, 2. old WordPress 301 map, 3. WP infrastructure 410,
// 4. S3 directory URI rewrite (same behaviour as staging).
// Deploy: see docs/deploy/production.md.

var REDIRECTS = {
  '/index.php': '/',
  '/index.php/privatan-smestaj': '/smestaj/',
  '/privatan-smestaj': '/smestaj/',
  '/index.php/hotel-rooms': '/smestaj/',
  '/hotel-rooms': '/smestaj/',
  '/index.php/hotel-search': '/#dostupnost',
  '/hotel-search': '/#dostupnost',
  '/index.php/hotel-cart': '/#dostupnost',
  '/hotel-cart': '/#dostupnost',
  '/index.php/hotel-checkout': '/#dostupnost',
  '/hotel-checkout': '/#dostupnost',
  '/index.php/hotel-account': '/#dostupnost',
  '/hotel-account': '/#dostupnost',
  '/index.php/hotel-thank-you': '/#dostupnost',
  '/hotel-thank-you': '/#dostupnost',
  '/index.php/hotel-term-condition': '/uslovi-rezervacije/',
  '/hotel-term-condition': '/uslovi-rezervacije/',
  '/index.php/kontakt': '/#kontakt',
  '/kontakt': '/#kontakt',
  '/index.php/o-sokobanji': '/sokobanja/',
  '/o-sokobanji': '/sokobanja/',
  '/index.php/2023/05/17/akva-park-podina-sokobanja': '/sokobanja/atrakcije/akva-park/',
  '/index.php/2023/05/05/sokobanja-vremenska-prognoza': '/sokobanja/',
  '/index.php/2023/05/09/vauceri-sokobanja-srbija': '/sokobanja/',
  '/index.php/category/sokobanjske-novosti': '/sokobanja/',
  '/index.php/author/admin_gko8rn7i': '/',
  '/index.php/feed': '/',
  '/index.php/comments/feed': '/',
  '/index.php/hotel-rooms/feed': '/'
};

var GONE_PREFIXES = [
  '/xmlrpc.php',
  '/wp-login.php',
  '/wp-admin',
  '/wp-content',
  '/wp-includes',
  '/index.php/wp-json',
  '/index.php/wp-admin'
];

function redirect(location) {
  return {
    statusCode: 301,
    statusDescription: 'Moved Permanently',
    headers: { location: { value: location } }
  };
}

function handler(event) {
  var request = event.request;
  var uri = request.uri;

  // Defensive: API traffic must never be rewritten.
  if (uri.startsWith('/api/')) return request;

  var key = uri.toLowerCase();
  if (key.length > 1 && key.endsWith('/')) key = key.slice(0, -1);

  for (var i = 0; i < GONE_PREFIXES.length; i++) {
    var prefix = GONE_PREFIXES[i];
    if (key === prefix || key.startsWith(prefix + '/')) {
      return { statusCode: 410, statusDescription: 'Gone' };
    }
  }

  if (REDIRECTS[key]) {
    return redirect('https://podinario.rs' + REDIRECTS[key]);
  }

  // Old WordPress uploads lived under /images/ (custom upload base).
  if (key.startsWith('/images/')) {
    return redirect('https://podinario.rs/galerija/');
  }

  // Category/author archives beyond the known ones.
  if (key.startsWith('/index.php/category/') || key.startsWith('/index.php/author/')) {
    return redirect('https://podinario.rs/sokobanja/');
  }

  // www -> apex, keeping path and query string.
  var host = (request.headers.host && request.headers.host.value) || '';
  if (host.toLowerCase().startsWith('www.')) {
    var parts = [];
    var qs = request.querystring || {};
    for (var name in qs) {
      if (Object.prototype.hasOwnProperty.call(qs, name)) {
        parts.push(name + '=' + qs[name].value);
      }
    }
    var query = parts.length ? '?' + parts.join('&') : '';
    return redirect('https://podinario.rs' + uri + query);
  }

  // Directory URLs: /smestaj/ -> /smestaj/index.html
  if (uri.endsWith('/')) {
    request.uri = uri + 'index.html';
    return request;
  }

  // Extensionless page URLs: /smestaj -> 301 /smestaj/
  if (!uri.includes('.')) {
    return redirect(uri + '/');
  }

  return request;
}
