'use strict';

module.exports = function(Rating) {
  Rating.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));

    const userId = String(token.userId);

    if (ctx.isNewInstance) {
      ctx.instance.userId = userId;
      const Userdetail = Rating.app.models.userdetail;
      Userdetail.findOne({where: {userId: userId}}, function(err, ud) {
        if (err) return next(err);
        ctx.instance.userdetailId = ud ? ud.id : userId;
        next();
      });
    } else {
      Rating.findById(ctx.where.id, function(err, rating) {
        if (err) return next(err);
        if (!rating) return next(new Error('Rating not found'));
        if (String(rating.userId) !== userId) {
          return next(new Error('Forbidden: not your rating'));
        }
        next();
      });
    }
  });
};
