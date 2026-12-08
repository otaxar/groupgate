"use strict";

module.exports = function(Rating) {
  Rating.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));

    const userId = String(token.userId);

    if (ctx.isNewInstance) {
      // userId = rater's User ID (for  ACL)
      ctx.instance.userId = userId;
      
      // userdetailId = rated user's UserDetail ID (from payload, should already be set by frontend)
      // raterUserdetailId = rater's UserDetail ID (looked up from token)
      const Userdetail = Rating.app.models.userdetail;
      Userdetail.findOne({where: {userId: userId}}, function(err, ud) {
        if (err) return next(err);
        if (ud) {
          ctx.instance.raterUserdetailId = ud.id;
        }
        // Don't overwrite userdetailId if already set in payload (it's the rated user)
        if (!ctx.instance.userdetailId) {
          ctx.instance.userdetailId = ud ? ud.id : userId;
        }
        next();
      });
    } else {
      // On update, verify ownership by userId (rater)
      Rating.findById(ctx.where.id, function(err, rating) {
        if (err) return next(err);
        if (!rating) return next(new Error('Rating not found'));
        if (String(rating.userId) !== userId) {
          return next(new Error('Forbidden: not your rating'));
        }
        // Preserve ownership fields
        delete ctx.data.userId;
        delete ctx.data.userdetailId;
        delete ctx.data.raterUserdetailId;
        next();
      });
    }
  });
};