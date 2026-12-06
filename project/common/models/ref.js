"use strict";

module.exports = function(Ref) {
  // beforeRemote hook for replaceById (PUT) to merge existing data with request body
  // This runs BEFORE validation, so required fields from existing record are preserved
  Ref.beforeRemote('replaceById', function(ctx, instance, next) {
    // ctx.args.data is the request body
    // ctx.args.id is the ID being replaced
    // Fetch existing record and merge required fields
    Ref.findById(ctx.args.id, function(err, existing) {
      if (err) return next(err);
      if (!existing) return next(new Error('Ref not found'));
      
      // Merge existing required fields into request body if not provided
      if (!ctx.args.data) ctx.args.data = {};
      if (!ctx.args.data.provider) ctx.args.data.provider = existing.provider;
      if (!ctx.args.data.url) ctx.args.data.url = existing.url;
      if (!ctx.args.data.userId) ctx.args.data.userId = existing.userId;
      if (!ctx.args.data.userdetailId) ctx.args.data.userdetailId = existing.userdetailId;
      
      next();
    });
  });

  Ref.observe('before save', function(ctx, next) {
    try {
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
        return;
      }

      // On update (PUT or PATCH), verify ownership
      // PUT (replaceById): ID in ctx.instance.id or ctx.currentInstance.id, ctx.where is undefined
      // PATCH (updateAll/prototype.patchAttributes): ID in ctx.where.id or ctx.currentInstance.id
      const instanceId = (ctx.instance && ctx.instance.id) 
        || (ctx.currentInstance && ctx.currentInstance.id) 
        || (ctx.where && ctx.where.id);

      if (!instanceId) {
        return next(new Error('Ref ID not found in request'));
      }

      Ref.findById(instanceId, function(err, ref) {
        try {
          if (err) return next(err);
          if (!ref) return next(new Error('Ref not found'));
          if (String(ref.userId) !== userId) {
            return next(new Error('Forbidden: not your ref'));
          }

          // Ensure ctx.data exists
          if (!ctx.data) {
            ctx.data = {};
          }

          // Preserve userId and userdetailId on PUT (replaces entire document)
          ctx.data.userId = ref.userId;
          ctx.data.userdetailId = ref.userdetailId;

          next();
        } catch (err) {
          next(err);
        }
      });
    } catch (err) {
      next(err);
    }
  });
};