function handler(event) {
  var request = event.request;
  var uri = request.uri;

  // Directory URLs: /smestaj/ -> /smestaj/index.html
  if (uri.endsWith('/')) {
    request.uri = uri + 'index.html';
    return request;
  }

  // Extensionless page URLs: /smestaj -> 301 /smestaj/
  if (!uri.includes('.')) {
    return {
      statusCode: 301,
      statusDescription: 'Moved Permanently',
      headers: {
        location: { value: uri + '/' },
      },
    };
  }

  return request;
}
