'use strict';

module.exports = function(Rating) {
  Rating.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));

    if (ctx.isNewInstance) {
      ctx.instance.userId = token.userId;
    } else {
      Rating.findById(ctx.where.id, function(err, rating) {
        if (err) return next(err);
        if (!rating) return next(new Error('Rating not found'));
        if (rating.userId !== token.userId) {
          return next(new Error('Forbidden: not your rating'));
        }
        next();
      });
    }
  });
};
