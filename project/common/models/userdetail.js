"use strict";

module.exports = function(Userdetail) {
  Userdetail.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    const userId = String(token.userId);

    if (ctx.isNewInstance) {
      // On create, set userId from token
      ctx.instance.userId = userId;
      next();
    } else {
      // On update, verify ownership
      Userdetail.findById(ctx.where.id, function(err, instance) {
        if (err) return next(err);
        if (!instance) return next(new Error('Userdetail not found'));
        if (String(instance.userId) !== userId) {
          return next(new Error('Forbidden: not your userdetail'));
        }
        // Prevent changing userId
        delete ctx.data.userId;
        next();
      });
    }
  });
};
