#!/usr/bin/env node
/**
 * Backfill userId for rating, member, ref models using in-memory MongoDB
 * Run once after deploying ownerKey changes:
 *   node scripts/backfill-userId.js
 */

'use strict';

const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const path = require('path');

// Add project root to module path
require('module').Module._initPaths();
process.chdir(path.join(__dirname, '..'));

async function runMigration() {
  console.log('=== GroupGate Backfill Migration (In-Memory MongoDB) ===');

  // Start in-memory MongoDB
  console.log('Starting in-memory MongoDB...');
  const mongod = await MongoMemoryServer.create({
    instance: { dbName: 'alt-lb' }
  });
  const uri = mongod.getUri();
  console.log(`MongoDB URI: ${uri}`);

  // Connect mongoose
  await mongoose.connect(uri);
  console.log('Connected to in-memory MongoDB');

  // Define schemas matching the models
  const userdetailSchema = new mongoose.Schema({
    userId: String,
    email: String,
    username: String
  }, { collection: 'userdetail' });

  const ratingSchema = new mongoose.Schema({
    userdetailId: String,
    userId: String,
    skills: Number,
    comm: Number,
    time: Number,
    active: Number,
    avg: Number
  }, { collection: 'rating' });

  const memberSchema = new mongoose.Schema({
    userdetailId: String,
    userId: String,
    groupId: String,
    username: String,
    role: String,
    rLock: Boolean
  }, { collection: 'member' });

  const refSchema = new mongoose.Schema({
    userdetailId: String,
    userId: String,
    provider: String,
    url: String
  }, { collection: 'ref' });

  const groupSchema = new mongoose.Schema({
    owner: String,
    userId: String,
    name: String,
    status: String
  }, { collection: 'group' });

  const Userdetail = mongoose.model('Userdetail', userdetailSchema);
  const Rating = mongoose.model('Rating', ratingSchema);
  const Member = mongoose.model('Member', memberSchema);
  const Ref = mongoose.model('Ref', refSchema);
  const Group = mongoose.model('Group', groupSchema);

  // First, check if we have any data
  const [udCount, ratingCount, memberCount, refCount, groupCount] = await Promise.all([
    Userdetail.countDocuments(),
    Rating.countDocuments(),
    Member.countDocuments(),
    Ref.countDocuments(),
    Group.countDocuments()
  ]);

  console.log(`\nCurrent counts:`);
  console.log(`  userdetail: ${udCount}`);
  console.log(`  rating: ${ratingCount}`);
  console.log(`  member: ${memberCount}`);
  console.log(`  ref: ${refCount}`);
  console.log(`  group: ${groupCount}`);

  if (udCount === 0) {
    console.log('\nNo userdetail data found. Skipping backfill.');
    await mongoose.disconnect();
    await mongod.stop();
    return;
  }

  // Build userdetailId -> userId map
  const userdetails = await Userdetail.find({}, 'userId').lean();
  const udMap = {};
  userdetails.forEach(ud => {
    if (ud._id && ud.userId) {
      udMap[ud._id.toString()] = ud.userId;
    }
  });
  console.log(`\nBuilt map of ${Object.keys(udMap).length} userdetailId -> userId`);

  // Backfill rating
  let updated = 0;
  const ratings = await Rating.find({ userId: { $exists: false } }).lean();
  console.log(`\n[rating] Found ${ratings.length} docs without userId`);
  for (const r of ratings) {
    const userId = udMap[r.userdetailId];
    if (userId) {
      await Rating.updateOne({ _id: r._id }, { $set: { userId } });
      updated++;
    }
  }
  console.log(`[rating] Updated ${updated} documents`);

  // Backfill member
  updated = 0;
  const members = await Member.find({ userId: { $exists: false } }).lean();
  console.log(`\n[member] Found ${members.length} docs without userId`);
  for (const m of members) {
    const userId = udMap[m.userdetailId];
    if (userId) {
      await Member.updateOne({ _id: m._id }, { $set: { userId } });
      updated++;
    }
  }
  console.log(`[member] Updated ${updated} documents`);

  // Backfill ref
  updated = 0;
  const refs = await Ref.find({ userId: { $exists: false } }).lean();
  console.log(`\n[ref] Found ${refs.length} docs without userId`);
  for (const r of refs) {
    const userId = udMap[r.userdetailId];
    if (userId) {
      await Ref.updateOne({ _id: r._id }, { $set: { userId } });
      updated++;
    }
  }
  console.log(`[ref] Updated ${updated} documents`);

  // Backfill group (owner -> userId)
  updated = 0;
  const groups = await Group.find({ userId: { $exists: false }, owner: { $exists: true } }).lean();
  console.log(`\n[group] Found ${groups.length} docs without userId but with owner`);
  for (const g of groups) {
    await Group.updateOne({ _id: g._id }, { $set: { userId: g.owner } });
    updated++;
  }
  console.log(`[group] Updated ${updated} documents`);

  // Verify
  console.log('\n=== Verification ===');
  const [rMissing, mMissing, refMissing, gMissing] = await Promise.all([
    Rating.countDocuments({ userId: { $exists: false } }),
    Member.countDocuments({ userId: { $exists: false } }),
    Ref.countDocuments({ userId: { $exists: false } }),
    Group.countDocuments({ userId: { $exists: false } })
  ]);
  console.log(`rating missing userId: ${rMissing}`);
  console.log(`member missing userId: ${mMissing}`);
  console.log(`ref missing userId: ${refMissing}`);
  console.log(`group missing userId: ${gMissing}`);

  await mongoose.disconnect();
  await mongod.stop();
  console.log('\n=== Migration Complete ===');
}

runMigration().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});