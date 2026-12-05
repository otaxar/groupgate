'use strict';

module.exports = function(Member) {
  Member.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));

    // Resolve userdetailId from token.userId (User → Userdetail)
    const Userdetail = Member.app.models.userdetail;
    Userdetail.findOne({where: {userId: token.userId}}, function(err, ud) {
      if (err) return next(err);
      if (!ud) return next(new Error('Userdetail not found for user'));

      const userdetailId = ud.id;

      if (ctx.isNewInstance) {
        ctx.instance.userdetailId = userdetailId;
        ctx.instance.userId = token.userId;
      } else {
        Member.findById(ctx.where.id, function(err, member) {
          if (err) return next(err);
          if (!member) return next(new Error('Member not found'));
          if (member.userId !== token.userId) {
            return next(new Error('Forbidden: not your membership'));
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
