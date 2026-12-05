'use strict';

module.exports = function(Invite) {
  // Owner-aware finders
  Invite.findByFromUdId = function(userdetailId, filter, cb) {
    return Invite.find(Object.assign({where: {fromUdId: userdetailId}}, filter), cb);
  };
  Invite.findByToUdId = function(userdetailId, filter, cb) {
    return Invite.find(Object.assign({where: {toUdId: userdetailId}}, filter), cb);
  };
  // Owner-only update
  Invite.updateOwnInvite = function(id, data, ctx, cb) {
    const token = ctx && ctx.req && ctx.req.accessToken;
    if (!token) return cb(new Error('Unauthorized'));
    Invite.findById(id, function(err, invite) {
      if (err || !invite) return cb(err || new Error('Not found'));
      if (invite.fromUdId !== token.userId && invite.toUdId !== token.userId) {
        return cb(new Error('Forbidden'));
      }
      invite.updateAttributes(data, cb);
    });
  };
  // Remote method registration
  Invite.remoteMethod('findByFromUdId', {
    accepts: [{arg: 'userdetailId', type: 'string', required: true}, {arg: 'filter', type: 'object'}],
    returns: {arg: 'invites', type: ['invite'], root: true},
    http: {path: '/from/:userdetailId', verb: 'get'}
  });
  Invite.remoteMethod('findByToUdId', {
    accepts: [{arg: 'userdetailId', type: 'string', required: true}, {arg: 'filter', type: 'object'}],
    returns: {arg: 'invites', type: ['invite'], root: true},
    http: {path: '/to/:userdetailId', verb: 'get'}
  });
  Invite.remoteMethod('updateOwnInvite', {
    accepts: [
      {arg: 'id', type: 'string', required: true},
      {arg: 'data', type: 'object', required: true, http: {source: 'body'}},
      {arg: 'ctx', type: 'object', http: {source: 'context'}}
    ],
    returns: {arg: 'invite', type: 'invite', root: true},
    http: {path: '/:id/own', verb: 'patch'}
  });
};
