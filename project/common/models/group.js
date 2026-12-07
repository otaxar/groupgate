"use strict";

module.exports = function(Group) {
  Group.observe('before save', function(ctx, next) {
    try {
      const token = ctx.options && ctx.options.accessToken;
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const userId = String(token.userId);

      if (ctx.isNewInstance) {
        ctx.instance.userId = userId;
        // Set owner to the creator's username if userdetail exists
        const Userdetail = Group.app.models.userdetail;
        Userdetail.findOne({where: {userId: userId}}, function(err, ud) {
          try {
            if (err) return next(err);
            if (ud) {
              ctx.instance.userdetailId = ud.id;
              ctx.instance.owner = ud.username;
            }
            next();
          } catch (err) {
            next(err);
          }
        });
      } else {
        // Preserve owner and userdetailId on update
        if (!ctx.data) ctx.data = {};
        delete ctx.data.userdetailId;
        delete ctx.data.userId;
        delete ctx.data.owner;
        next();
      }
    } catch (err) {
      next(err);
    }
  });
};