'use strict';

module.exports = function(Group) {
  Group.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));

    const userId = String(token.userId);

    if (ctx.isNewInstance) {
      ctx.instance.userId = userId;
      const Userdetail = Group.app.models.userdetail;
      Userdetail.findOne({where: {userId: userId}}, function(err, ud) {
        if (err) return next(err);
        if (ud) ctx.instance.userdetailId = ud.id;
        next();
      });
    } else {
      Group.findById(ctx.where.id, function(err, group) {
        if (err) return next(err);
        if (!group) return next(new Error('Group not found'));
        if (String(group.userId) !== userId) {
          return next(new Error('Forbidden: not group owner'));
        }
        delete ctx.data.userdetailId;
        delete ctx.data.userId;
        next();
      });
    }
  });
};
