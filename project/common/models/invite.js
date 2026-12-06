"use strict";

module.exports = function(Invite) {
  Invite.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));

    const userId = String(token.userId);

    if (ctx.isNewInstance) {
      // Set the owner (sender) from the access token
      ctx.instance.userId = userId;
      // Also set fromUdId from the token for consistency
      if (!ctx.instance.fromUdId) {
        const Userdetail = Invite.app.models.userdetail;
        Userdetail.findOne({where: {userId: userId}}, function(err, ud) {
          if (err) return next(err);
          if (ud) ctx.instance.fromUdId = ud.id;
          next();
        });
      } else {
        next();
      }
    } else {
      // On update, verify the user is either sender or recipient
      Invite.findById(ctx.where.id, function(err, invite) {
        if (err) return next(err);
        if (!invite) return next(new Error('Invite not found'));
        if (String(invite.fromUdId) !== userId && String(invite.toUdId) !== userId) {
          return next(new Error('Forbidden: not your invite'));
        }
        // Preserve ownership fields
        delete ctx.data.userId;
        delete ctx.data.fromUdId;
        delete ctx.data.toUdId;
        next();
      });
    }
  });
};