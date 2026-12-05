'use strict';

module.exports = function(Course) {
  Course.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));

    const userId = String(token.userId);

    if (ctx.isNewInstance) {
      ctx.instance.userId = userId;
      const Userdetail = Course.app.models.userdetail;
      Userdetail.findOne({where: {userId: userId}}, function(err, ud) {
        if (err) return next(err);
        ctx.instance.userdetailId = ud ? ud.id : userId;
        next();
      });
    } else {
      Course.findById(ctx.where.id, function(err, course) {
        if (err) return next(err);
        if (!course) return next(new Error('Course not found'));
        if (String(course.userId) !== userId) {
          return next(new Error('Forbidden: not course owner'));
        }
        delete ctx.data.userdetailId;
        delete ctx.data.userId;
        next();
      });
    }
  });
};
