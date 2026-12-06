"use strict";

module.exports = function(Userdetail) {
  // beforeRemote hook for replaceById (PUT) to merge existing data with request body
  // This runs BEFORE validation, so required fields from existing record are preserved
  Userdetail.beforeRemote('replaceById', function(ctx, instance, next) {
    // ctx.args.data is the request body
    // ctx.args.id is the ID being replaced
    // Fetch existing record and merge required fields
    Userdetail.findById(ctx.args.id, function(err, existing) {
      if (err) return next(err);
      if (!existing) return next(new Error('Userdetail not found'));
      
      // Merge existing required fields into request body if not provided
      if (!ctx.args.data) ctx.args.data = {};
      if (!ctx.args.data.email) ctx.args.data.email = existing.email;
      if (!ctx.args.data.userId) ctx.args.data.userId = existing.userId;
      
      next();
    });
  });

  Userdetail.observe('before save', function(ctx, next) {
    try {
      const token = ctx.options && ctx.options.accessToken;
      if (!token) {
        return next(new Error('Authentication required'));
      }

      const userId = String(token.userId);

      if (ctx.isNewInstance) {
        // On create, set userId from token
        ctx.instance.userId = userId;
        return next();
      }

      // On update (PUT or PATCH), verify ownership
      // PUT (replaceById): ID in ctx.instance.id or ctx.currentInstance.id, ctx.where is undefined
      // PATCH (updateAll/prototype.patchAttributes): ID in ctx.where.id or ctx.currentInstance.id
      const instanceId = (ctx.instance && ctx.instance.id) 
        || (ctx.currentInstance && ctx.currentInstance.id) 
        || (ctx.where && ctx.where.id);

      if (!instanceId) {
        return next(new Error('Userdetail ID not found in request'));
      }

      Userdetail.findById(instanceId, function(err, instance) {
        try {
          if (err) return next(err);
          if (!instance) return next(new Error('Userdetail not found'));
          if (String(instance.userId) !== userId) {
            return next(new Error('Forbidden: not your userdetail'));
          }

          // Ensure ctx.data exists (can be undefined for PUT replaceById)
          if (!ctx.data) {
            ctx.data = {};
          }

          // Preserve userId on PUT (PUT replaces entire document)
          // The frontend may not send userId in the body, so ensure it's kept
          ctx.data.userId = instance.userId;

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
