'use strict';

module.exports = function(Ref) {
  Ref.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));

    // Resolve userdetailId from token.userId
    const Userdetail = Ref.app.models.userdetail;
    Userdetail.findOne({where: {userId: token.userId}}, function(err, ud) {
      if (err) return next(err);
      if (!ud) return next(new Error('Userdetail not found for user'));

      const userdetailId = ud.id;

      if (ctx.isNewInstance) {
        ctx.instance.userdetailId = userdetailId;
        ctx.instance.userId = token.userId;
      } else {
        Ref.findById(ctx.where.id, function(err, ref) {
          if (err) return next(err);
          if (!ref) return next(new Error('Ref not found'));
          if (ref.userId !== token.userId) {
            return next(new Error('Forbidden: not your ref'));
          }
          delete ctx.data.userdetailId;
          delete ctx.data.userId;
          next();
        });
      }
    });
  });
};