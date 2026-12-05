"use strict";

var path = require("path");

module.exports = function(server) {
  // SPA fallback - catch-all route for client-side routing
  // This runs after all other routes are registered
  var router = server.loopback.Router();

  router.get('*', function(req, res, next) {
    // Skip API routes
    if (req.path.startsWith('/api') || req.path.startsWith('/explorer')) {
      return next();
    }

    // Skip if it looks like a static file (has extension)
    if (path.extname(req.path) !== '') {
      return next();
    }

    // Skip known static asset paths
    var staticPaths = ['/static', '/media', '/favicon.ico', '/manifest.json', '/robots.txt'];
    if (staticPaths.some(function(p) { return req.path.startsWith(p); })) {
      return next();
    }

    // Serve index.html for all other GET and HEAD requests
    if (req.method === 'GET' || req.method === 'HEAD') {
      var indexPath = path.resolve(__dirname, '../../client/index.html');
      return res.sendFile(indexPath);
    }

    next();
  });

  server.use(router);
};
