'use strict';

module.exports = function(Group) {
  Group.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));

    // Resolve userdetailId from token.userId (User → Userdetail)
    const Userdetail = Group.app.models.userdetail;
    Userdetail.findOne({where: {userId: token.userId}}, function(err, ud) {
      if (err) return next(err);
      if (!ud) return next(new Error('Userdetail not found for user'));

      const userdetailId = ud.id;

      if (ctx.isNewInstance) {
        ctx.instance.userdetailId = userdetailId;
        ctx.instance.userId = token.userId;
      } else {
        Group.findById(ctx.where.id, function(err, group) {
          if (err) return next(err);
          if (!group) return next(new Error('Group not found'));
          if (group.userId !== token.userId) {
            return next(new Error('Forbidden: not group owner'));
          }
          // Prevent userdetailId change on update
          delete ctx.data.userdetailId;
          delete ctx.data.userId;
          next();
        });
      }
    });
  });
};
