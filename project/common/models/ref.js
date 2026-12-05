'use strict';

module.exports = function(Ref) {
  Ref.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));

    const userId = String(token.userId);

    if (ctx.isNewInstance) {
      ctx.instance.userId = userId;
      const Userdetail = Ref.app.models.userdetail;
      Userdetail.findOne({where: {userId: userId}}, function(err, ud) {
        if (err) return next(err);
        if (ud) ctx.instance.userdetailId = ud.id;
        next();
      });
    } else {
      Ref.findById(ctx.where.id, function(err, ref) {
        if (err) return next(err);
        if (!ref) return next(new Error('Ref not found'));
        if (String(ref.userId) !== userId) {
          return next(new Error('Forbidden: not your ref'));
        }
        delete ctx.data.userdetailId;
        delete ctx.data.userId;
        next();
      });
    }
  });
};
