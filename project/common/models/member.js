"use strict";

module.exports = function(Member) {
  Member.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));

    const userId = String(token.userId);

    if (ctx.isNewInstance) {
      ctx.instance.userId = userId;
      // Only auto-set userdetailId if not already provided
      if (!ctx.instance.userdetailId) {
        const Userdetail = Member.app.models.userdetail;
        Userdetail.findOne({where: {userId: userId}}, function(err, ud) {
          if (err) return next(err);
          if (ud) ctx.instance.userdetailId = ud.id;
          next();
        });
      } else {
        next();
      }
    } else {
      Member.findById(ctx.where.id, function(err, member) {
        if (err) return next(err);
        if (!member) return next(new Error('Member not found'));
        if (String(member.userId) !== userId) {
          return next(new Error('Forbidden: not your membership'));
        }
        delete ctx.data.userdetailId;
        delete ctx.data.userId;
        next();
      });
    }
  });
};