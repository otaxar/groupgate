'use strict';

module.exports = function enableAuthentication(server) {
  // enable authentication
  server.enableAuth();

  // Configure AccessToken TTL (14 days in seconds)
  const AccessToken = server.models.AccessToken;
  AccessToken.settings.ttl = 1209600;
  AccessToken.settings.scopes = [];
};
