"use strict";

module.exports = function(Invite) {
  Invite.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));

    const userId = String(token.userId);
    
    // Get the userdetailId for the current user
    const Userdetail = Invite.app.models.userdetail;
    Userdetail.findOne({where: {userId: userId}}, function(err, ud) {
      if (err) return next(err);
      const currentUdId = ud ? String(ud.id) : null;

      if (ctx.isNewInstance) {
        // Set the owner (sender) from the access token
        ctx.instance.userId = userId;
        // Also set fromUdId from the token for consistency
        if (!ctx.instance.fromUdId && currentUdId) {
          ctx.instance.fromUdId = currentUdId;
        }
        
        // Populate fromName from sender's userdetail if missing
        if (!ctx.instance.fromName && currentUdId) {
          Userdetail.findById(currentUdId, function(err, senderUd) {
            if (err) return next(err);
            if (senderUd) ctx.instance.fromName = senderUd.username;
            // Populate toName from recipient's userdetail if missing
            if (!ctx.instance.toName && ctx.instance.toUdId) {
              Userdetail.findById(ctx.instance.toUdId, function(err, toUd) {
                if (err) return next(err);
                if (toUd) ctx.instance.toName = toUd.username;
                next();
              });
            } else {
              next();
            }
          });
        } else {
          // Populate toName from recipient's userdetail if missing
          if (!ctx.instance.toName && ctx.instance.toUdId) {
            Userdetail.findById(ctx.instance.toUdId, function(err, toUd) {
              if (err) return next(err);
              if (toUd) ctx.instance.toName = toUd.username;
              next();
            });
          } else {
            next();
          }
        }
      } else {
        // On update, verify the user is either sender or recipient
        Invite.findById(ctx.where.id, function(err, invite) {
          if (err) return next(err);
          if (!invite) return next(new Error('Invite not found'));
          
          // Check if current user is sender (fromUdId) or recipient (toUdId)
          // Use userdetailId for comparison
          const isSender = currentUdId && String(invite.fromUdId) === currentUdId;
          const isRecipient = currentUdId && String(invite.toUdId) === currentUdId;
          
          if (!isSender && !isRecipient) {
            return next(new Error('Forbidden: not your invite'));
          }
          
          // Preserve ownership fields
          delete ctx.data.userId;
          delete ctx.data.fromUdId;
          delete ctx.data.toUdId;
          delete ctx.data.fromName;
          delete ctx.data.toName;
          next();
        });
      }
    });
  });
};