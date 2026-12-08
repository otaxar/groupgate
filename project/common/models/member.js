"use strict";

module.exports = function(Member) {
  Member.observe('before save', function(ctx, next) {
    const token = ctx.options && ctx.options.accessToken;
    if (!token) return next(new Error('Authentication required'));

    const userId = String(token.userId);

    if (ctx.isNewInstance) {
      // Check for duplicate member record (same groupId + userdetailId)
      const groupId = ctx.instance.groupId;
      const userdetailId = ctx.instance.userdetailId;
      
      if (groupId && userdetailId) {
        Member.findOne({where: {groupId: groupId, userdetailId: userdetailId}}, function(err, existing) {
          if (err) return next(err);
          if (existing) {
            // Duplicate found - return existing record instead of creating new one
            console.log('Duplicate member prevented for groupId:', groupId, 'userdetailId:', userdetailId);
            return next(new Error('DUPLICATE_MEMBER'));
          }
          
          // No duplicate, proceed with normal creation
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
        });
      } else {
        // Missing required fields, proceed anyway (will fail validation)
        ctx.instance.userId = userId;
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