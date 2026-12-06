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
      // Handle both PUT (ctx.instance.id) and PATCH (ctx.where.id) cases
      const instanceId = ctx.instance && ctx.instance.id ? ctx.instance.id : ctx.where && ctx.where.id;
      
      if (!instanceId) {
        return next(new Error('Userdetail ID not found in request'));
      }

      Userdetail.findById(instanceId, function(err, instance) {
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
