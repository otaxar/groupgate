'use strict';

module.exports = function(Group) {
  Group.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));
    
    // On create: force owner to current user
    if (ctx.isNewInstance) {
      ctx.instance.userId = token.userId;
    } else {
      // On update: verify ownership
      Group.findById(ctx.where.id, function(err, group) {
        if (err) return next(err);
        if (!group) return next(new Error('Group not found'));
        if (group.userId !== token.userId) {
          return next(new Error('Forbidden: not group owner'));
        }
        next();
      });
    }
  });
};
