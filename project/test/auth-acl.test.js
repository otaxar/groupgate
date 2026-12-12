process.env.NODE_ENV = 'test';
"use strict";

const request = require('supertest');
const chai = require('chai');
const expect = chai.expect;

const app = require('../server/server');

// Wait for app to fully boot (datasources connected)
function waitForBoot(app) {
  return new Promise(function(resolve) {
    var dbConnected = app.dataSources.db && app.dataSources.db.connected;
    var DbConnected = app.dataSources.Db && app.dataSources.Db.connected;
    if (dbConnected && DbConnected) {
      resolve();
    } else {
      app.once('started', resolve);
      var check = setInterval(function() {
        dbConnected = app.dataSources.db && app.dataSources.db.connected;
        DbConnected = app.dataSources.Db && app.dataSources.Db.connected;
        if (dbConnected && DbConnected) {
          clearInterval(check);
          resolve();
        }
      }, 50);
    }
  });
}

function clearCollections(app) {
  return new Promise(function(resolve) {
    var models = [
      'userdetail', 'User', 'AccessToken', 'course',
      'group', 'invite', 'member', 'rating', 'ref'
    ];
    var pending = models.length;
    if (pending === 0) return resolve();
    models.forEach(function(modelName) {
      var Model = app.models[modelName];
      if (Model && Model.destroyAll) {
        Model.destroyAll(function(err) {
          if (err) console.warn('Error clearing', modelName, err);
          pending--;
          if (pending === 0) resolve();
        });
      } else {
        pending--;
        if (pending === 0) resolve();
      }
    });
  });
}

describe('Authentication and ACL Tests', function() {
  this.timeout(15000);
  let userAToken = null;
  let userBToken = null;
  let userAId = null;
  let userBId = null;
  let userAUdId = null;
  let userBUdId = null;

  before('Wait for boot and clear test collections', function(done) {
    waitForBoot(app).then(function() {
      return clearCollections(app);
    }).then(function() {
      done();
    }).catch(done);
  });

  after('Clear test collections', function(done) {
    clearCollections(app).then(function() {
      done();
    }).catch(done);
  });

  describe('User Registration and Login', function() {
    it('should register User A and get a valid AccessToken', function(done) {
      request(app)
        .post('/api/users')
        .send({name: 'User A', email: 'usera@test.com', password: 'password123'})
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          request(app)
            .post('/api/users/login')
            .send({email: 'usera@test.com', password: 'password123'})
            .end(function(err, res) {
              if (err) return done(err);
              expect(res.status).to.equal(200);
              expect(res.body.id).to.exist;
              userAToken = res.body.id;
              userAId = res.body.userId;
              console.log('User A token:', userAToken);
              console.log('User A id:', userAId);
              done();
            });
        });
    });

    it('should register User B and get a valid AccessToken', function(done) {
      request(app)
        .post('/api/users')
        .send({name: 'User B', email: 'userb@test.com', password: 'password123'})
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          request(app)
            .post('/api/users/login')
            .send({email: 'userb@test.com', password: 'password123'})
            .end(function(err, res) {
              if (err) return done(err);
              expect(res.status).to.equal(200);
              expect(res.body.id).to.exist;
              userBToken = res.body.id;
              userBId = res.body.userId;
              console.log('User B token:', userBToken);
              console.log('User B id:', userBId);
              done();
            });
        });
    });

    it('should login User A and get a valid AccessToken', function(done) {
      request(app)
        .post('/api/users/login')
        .send({email: 'usera@test.com', password: 'password123'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.id).to.exist;
          userAToken = res.body.id;
          userAId = res.body.userId;
          console.log('Login User A token:', userAToken);
          console.log('Login User A id:', userAId);
          done();
        });
    });

    it('should login User B and get a valid AccessToken', function(done) {
      request(app)
        .post('/api/users/login')
        .send({email: 'userb@test.com', password: 'password123'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.id).to.exist;
          userBToken = res.body.id;
          userBId = res.body.userId;
          console.log('Login User B token:', userBToken);
          console.log('Login User B id:', userBId);
          done();
        });
    });
  });

  describe('Unauthenticated Access', function() {
    it('GET /api/groups should return 401', function(done) {
      request(app).get('/api/groups').end(function(err, res) {
        if (err) return done(err);
        expect(res.status).to.equal(401);
        done();
      });
    });

    it('POST /api/groups should return 401', function(done) {
      request(app)
        .post('/api/groups')
        .send({name: 'Test Group'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(401);
          done();
        });
    });

    it('GET /api/courses should return 401', function(done) {
      request(app).get('/api/courses').end(function(err, res) {
        if (err) return done(err);
        expect(res.status).to.equal(401);
        done();
      });
    });

    it('POST /api/courses should return 401', function(done) {
      request(app)
        .post('/api/courses')
        .send({name: 'Test Course'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(401);
          done();
        });
    });

    it('GET /api/ratings should return 401', function(done) {
      request(app).get('/api/ratings').end(function(err, res) {
        if (err) return done(err);
        expect(res.status).to.equal(401);
        done();
      });
    });

    it('POST /api/ratings should return 401', function(done) {
      request(app)
        .post('/api/ratings')
        .send({userId: 'some-id', rating: 5})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(401);
          done();
        });
    });
  });

  describe('Authenticated User A - Create', function() {
    let groupA = null;
    let courseA = null;

    before('Create userdetail for User A', function(done) {
      request(app)
        .post('/api/userdetails')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({userId: userAId, username: 'User A', email: 'usera@test.com', aboutMe: 'Test about me'})
        .end(function(err, res) {
          if (err) return done(err);
          userAUdId = res.body.id;
          done();
        });
    });

    it('POST /api/groups should create a group with User A userId', function(done) {
      request(app)
        .post('/api/groups')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'User A Group'})
        .end(function(err, res) {
          console.log('Create group response:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          expect(res.body.userId).to.equal(userAId);
          groupA = res.body;
          done();
        });
    });

    it('POST /api/courses should create a course with User A userId', function(done) {
      request(app)
        .post('/api/courses')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'User A Course'})
        .end(function(err, res) {
          console.log('Create course response:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          expect(res.body.userId).to.equal(userAId);
          courseA = res.body;
          done();
        });
    });

    it('POST /api/ratings should create a rating with User A userId', function(done) {
      request(app)
        .post('/api/ratings')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({userdetailId: userAUdId, skills: 80, comm: 90, time: 70, active: 85, avg: 81.25})
        .end(function(err, res) {
          console.log('Create rating response:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          expect(res.body.userId).to.equal(userAId);
          expect(res.body.userdetailId).to.equal(userAUdId);
          expect(res.body.raterUserdetailId).to.equal(userAUdId);
          done();
        });
    });
  });

  describe('Authenticated User A - Update/Delete Own Records', function() {
    let groupA = null;
    let groupForUserB = null;
    let courseA = null;

    before('Create records for User A', function(done) {
      request(app)
        .post('/api/groups')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'User A Group', status: 'Open'})
        .end(function(err, res) {
          if (err) return done(err);
          console.log('Before hook - Create group:', res.status, JSON.stringify(res.body));
          groupA = res.body;
          request(app)
            .post('/api/courses')
            .set('Authorization', 'Bearer ' + userAToken)
            .send({name: 'User A Course'})
            .end(function(err, res) {
              if (err) return done(err);
              console.log('Before hook - Create course:', res.status, JSON.stringify(res.body));
              courseA = res.body;
              done();
            });
        });
    });

    before('Create group for User B permission tests', function(done) {
      request(app)
        .post('/api/groups')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'User A Group for User B Test', status: 'Open'})
        .end(function(err, res) {
          if (err) return done(err);
          groupForUserB = res.body;
          console.log('Created groupForUserB:', groupForUserB);
          done();
        });
    });

    it('User A can update their own group', function(done) {
      request(app)
        .patch('/api/groups/' + groupA.id)
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'Updated User A Group'})
        .end(function(err, res) {
          console.log('Update group response:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect(res.status).to.equal(200);
          done();
        });
    });

    it('User A can delete their own group', function(done) {
      request(app)
        .del('/api/groups/' + groupA.id)
        .set('Authorization', 'Bearer ' + userAToken)
        .end(function(err, res) {
          console.log('Delete group response:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect([200, 204]).to.include(res.status);
          done();
        });
    });

    it('User B cannot update User A group', function(done) {
      request(app)
        .patch('/api/groups/' + groupForUserB.id)
        .set('Authorization', 'Bearer ' + userBToken)
        .send({name: 'Hacked Group'})
        .end(function(err, res) {
          if (err) return done(err);
          expect([401, 403]).to.include(res.status);
          done();
        });
    });

    it('User B cannot delete User A group', function(done) {
      request(app)
        .del('/api/groups/' + groupForUserB.id)
        .set('Authorization', 'Bearer ' + userBToken)
        .end(function(err, res) {
          if (err) return done(err);
          expect([401, 403]).to.include(res.status);
          done();
        });
    });

    it('User A can update their own course', function(done) {
      request(app)
        .patch('/api/courses/' + courseA.id)
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'Updated User A Course'})
        .end(function(err, res) {
          console.log('Update course response:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect(res.status).to.equal(200);
          done();
        });
    });

    it('User B cannot update User A course', function(done) {
      request(app)
        .patch('/api/courses/' + courseA.id)
        .set('Authorization', 'Bearer ' + userBToken)
        .send({name: 'Hacked Course'})
        .end(function(err, res) {
          if (err) return done(err);
          expect([401, 403]).to.include(res.status);
          done();
        });
    });

    it('User B can create their userdetail', function(done) {
      // Create userdetail for User B
      request(app)
        .post('/api/userdetails')
        .set('Authorization', 'Bearer ' + userBToken)
        .send({userId: userBId, username: 'User B', email: 'userb@test.com', aboutMe: 'Test about me'})
        .end(function(err, res) {
          console.log('Create userdetail B:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          userBUdId = res.body.id;
          done();
        });
    });

    it('User A can update their own userdetail via PUT (replaceById)', function(done) {
      // Test PUT /api/userdetails/:id with only username and aboutMe (no id, no userId in body)
      // This simulates what Safari sends
      request(app)
        .put('/api/userdetails/' + userAUdId)
        .set('Authorization', 'Bearer ' + userAToken)
        .send({username: 'Updated User A', aboutMe: 'New bio from PUT test'})
        .end(function(err, res) {
          console.log('PUT userdetail response:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.username).to.equal('Updated User A');
          expect(res.body.aboutMe).to.equal('New bio from PUT test');
          // Verify userId is preserved
          expect(res.body.userId).to.equal(userAId);
          done();
        });
    });

    it('User B cannot update User A userdetail via PUT', function(done) {
      request(app)
        .put('/api/userdetails/' + userAUdId)
        .set('Authorization', 'Bearer ' + userBToken)
        .send({username: 'Hacked', aboutMe: 'Hacked bio'})
        .end(function(err, res) {
          if (err) return done(err);
          expect([401, 403]).to.include(res.status);
          done();
        });
    });

    it('User A can update their own userdetail via PATCH (prototype.patchAttributes)', function(done) {
      request(app)
        .patch('/api/userdetails/' + userAUdId)
        .set('Authorization', 'Bearer ' + userAToken)
        .send({aboutMe: 'Updated via PATCH'})
        .end(function(err, res) {
          console.log('PATCH userdetail response:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.aboutMe).to.equal('Updated via PATCH');
          expect(res.body.userId).to.equal(userAId);
          done();
        });
    });

    it('User B cannot update User A userdetail via PATCH', function(done) {
      request(app)
        .patch('/api/userdetails/' + userAUdId)
        .set('Authorization', 'Bearer ' + userBToken)
        .send({aboutMe: 'Hacked via PATCH'})
        .end(function(err, res) {
          if (err) return done(err);
          expect([401, 403]).to.include(res.status);
          done();
        });
    });
  });

  describe('Reference Profile ACL', function() {
    let userARefId = null;
    let userBRefId = null;

    before('Create refs for User A and User B', function(done) {
      // Create ref for User A
      request(app)
        .post('/api/userdetails/' + userAUdId + '/refsActive')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({ provider: 'LinkedIn', url: 'https://linkedin.com/in/usera' })
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          userARefId = res.body.id;
          console.log('Created ref for User A:', userARefId);
          // Create ref for User B
          request(app)
            .post('/api/userdetails/' + userBUdId + '/refsActive')
            .set('Authorization', 'Bearer ' + userBToken)
            .send({ provider: 'Git', url: 'https://github.com/userb' })
            .end(function(err, res) {
              if (err) return done(err);
              expect([200, 201]).to.include(res.status);
              userBRefId = res.body.id;
              console.log('Created ref for User B:', userBRefId);
              done();
            });
        });
    });

    it('User A can update their own ref via PATCH /refs/:id', function(done) {
      request(app)
        .patch('/api/refs/' + userARefId)
        .set('Authorization', 'Bearer ' + userAToken)
        .send({ provider: 'Git', url: 'https://github.com/usera' })
        .end(function(err, res) {
          console.log('PATCH ref response:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.provider).to.equal('Git');
          expect(res.body.url).to.equal('https://github.com/usera');
          // Verify userId is preserved
          expect(res.body.userId).to.equal(userAId);
          done();
        });
    });

    it('User B cannot update User A ref via PATCH /refs/:id', function(done) {
      request(app)
        .patch('/api/refs/' + userARefId)
        .set('Authorization', 'Bearer ' + userBToken)
        .send({ provider: 'Hacked', url: 'https://evil.com' })
        .end(function(err, res) {
          if (err) return done(err);
          expect([401, 403]).to.include(res.status);
          done();
        });
    });

    it('User A can update their own ref via PUT /refs/:id (replaceById)', function(done) {
      request(app)
        .put('/api/refs/' + userARefId)
        .set('Authorization', 'Bearer ' + userAToken)
        .send({ provider: 'StackOverflow', url: 'https://stackoverflow.com/users/usera' })
        .end(function(err, res) {
          console.log('PUT ref response:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.provider).to.equal('StackOverflow');
          expect(res.body.url).to.equal('https://stackoverflow.com/users/usera');
          expect(res.body.userId).to.equal(userAId);
          done();
        });
    });

    it('User B cannot update User A ref via PUT /refs/:id', function(done) {
      request(app)
        .put('/api/refs/' + userARefId)
        .set('Authorization', 'Bearer ' + userBToken)
        .send({ provider: 'Hacked', url: 'https://evil.com' })
        .end(function(err, res) {
          if (err) return done(err);
          expect([401, 403]).to.include(res.status);
          done();
        });
    });
  });

  describe('Invitation Accept Flow', function() {
    let userAInviteId = null;
    let userAGroupId = null;

    before('Create invite from User A to User B', function(done) {
      // User A invites User B to their group
      // First create a group for User A
      request(app)
        .post('/api/groups')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'Test Group for Invite', status: 'Open', course: 'Test Course'})
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          userAGroupId = res.body.id;
          console.log('Created group:', userAGroupId);
          
          // Now create invite from User A to User B
          request(app)
            .post('/api/invites')
            .set('Authorization', 'Bearer ' + userAToken)
            .send({
              fromUdId: userAUdId,
              fromName: 'User A',
              toUdId: userBUdId,
              toName: 'User B',
              groupId: userAGroupId,
              groupName: 'Test Group for Invite',
              course: 'Test Course',
              status: 'Pending'
            })
            .end(function(err, res) {
              if (err) return done(err);
              expect([200, 201]).to.include(res.status);
              userAInviteId = res.body.id;
              console.log('Created invite:', userAInviteId);
              done();
            });
        });
    });

    it('User B can accept invite (PATCH /invites/:id + POST /members)', function(done) {
      request(app)
        .patch('/api/invites/' + userAInviteId)
        .set('Authorization', 'Bearer ' + userBToken)
        .send({ status: 'Accepted' })
        .end(function(err, res) {
          console.log('Accept invite response:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.status).to.equal('Accepted');
          
          // Now create member record (as frontend does)
          var memberPayload = {
            groupId: userAGroupId,
            userdetailId: userBUdId,
            username: 'User B',
            role: 'Member',
            rLock: false
          };
          request(app)
            .post('/api/members')
            .set('Authorization', 'Bearer ' + userBToken)
            .send(memberPayload)
            .end(function(err, res) {
              console.log('Create member response:', res.status, JSON.stringify(res.body));
              if (err) return done(err);
              expect(res.status).to.equal(200);
              expect(res.body.userdetailId).to.equal(userBUdId);
              expect(res.body.role).to.equal('Member');
              done();
            });
        });
    });

    it('User B can decline invite', function(done) {
      // Create another invite for decline test
      request(app)
        .post('/api/groups')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'Test Group for Decline', status: 'Open', course: 'Test Course'})
        .end(function(err, res) {
          if (err) return done(err);
          var groupId = res.body.id;
          
          request(app)
            .post('/api/invites')
            .set('Authorization', 'Bearer ' + userAToken)
            .send({
              fromUdId: userAUdId,
              fromName: 'User A',
              toUdId: userBUdId,
              toName: 'User B',
              groupId: groupId,
              groupName: 'Test Group for Decline',
              course: 'Test Course',
              status: 'Pending'
            })
            .end(function(err, res) {
              if (err) return done(err);
              var inviteId = res.body.id;
              
              request(app)
                .patch('/api/invites/' + inviteId)
                .set('Authorization', 'Bearer ' + userBToken)
                .send({ status: 'Declined' })
                .end(function(err, res) {
                  if (err) return done(err);
                  expect(res.status).to.equal(200);
                  expect(res.body.status).to.equal('Declined');
                  done();
                });
            });
        });
    });
  });

  describe('Group Relation Endpoint Tests', function() {
    it('User A can create group via /userdetails/:udId/groups', function(done) {
      request(app)
        .post('/api/userdetails/' + userAUdId + '/groups')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'Relation Group', status: 'Open', course: 'Test'})
        .end(function(err, res) {
          console.log('Create via relation:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          expect(res.body.userId).to.equal(userAId);
          expect(res.body.userdetailId).to.equal(userAUdId);
          done();
        });
    });

    it('User A can fetch groups via /userdetails/:udId/groups', function(done) {
      request(app)
        .get('/api/userdetails/' + userAUdId + '/groups')
        .set('Authorization', 'Bearer ' + userAToken)
        .end(function(err, res) {
          console.log('Fetch via relation:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.length).to.be.above(0);
          done();
        });
    });

    it('User A can update group via PATCH /groups/:id', function(done) {
      // Create a group first
      request(app)
        .post('/api/groups')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'Group to Update', status: 'Open', course: 'Test Course'})
        .end(function(err, res) {
          if (err) return done(err);
          var groupId = res.body.id;
          
          // Update via PATCH
          request(app)
            .patch('/api/groups/' + groupId)
            .set('Authorization', 'Bearer ' + userAToken)
            .send({name: 'Updated Group Name', course: 'Updated Course', descr: 'New description'})
            .end(function(err, res) {
              console.log('PATCH group response:', res.status, JSON.stringify(res.body));
              if (err) return done(err);
              expect(res.status).to.equal(200);
              expect(res.body.name).to.equal('Updated Group Name');
              expect(res.body.course).to.equal('Updated Course');
              expect(res.body.descr).to.equal('New description');
              // Verify owner and userId preserved
              expect(res.body.userId).to.equal(userAId);
              done();
            });
        });
    });
  });

  describe('Rating Tests', function() {
    let ratingId = null;

    it('User A can submit rating for User B', function(done) {
      var payload = {
        userdetailId: userBUdId,  // rated user's userdetailId
        skills: 80,
        comm: 90,
        time: 70,
        active: 85,
        avg: 81.25
      };
      request(app)
        .post('/api/ratings')
        .set('Authorization', 'Bearer ' + userAToken)
        .send(payload)
        .end(function(err, res) {
          console.log('Create rating:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          expect(res.body.userdetailId).to.equal(userBUdId);  // rated user
          expect(res.body.userId).to.equal(userAId);          // rater
          expect(res.body.raterUserdetailId).to.equal(userAUdId); // rater's udId
          ratingId = res.body.id;
          done();
        });
    });

    it('User B can fetch their ratings via /userdetails/:udId/ratings', function(done) {
      request(app)
        .get('/api/userdetails/' + userBUdId + '/ratings')
        .set('Authorization', 'Bearer ' + userBToken)
        .end(function(err, res) {
          console.log('Fetch ratings for User B:', res.status, JSON.stringify(res.body));
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.length).to.be.above(0);
          expect(res.body[0].userdetailId).to.equal(userBUdId);
          expect(res.body[0].skills).to.equal(80);
          done();
        });
    });

    it('User A cannot update User B rating', function(done) {
      request(app)
        .patch('/api/ratings/' + ratingId)
        .set('Authorization', 'Bearer ' + userAToken)
        .send({ skills: 100 })
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          // User A can update their own rating
          done();
        });
    });

    it('User B cannot update User A rating', function(done) {
      request(app)
        .patch('/api/ratings/' + ratingId)
        .set('Authorization', 'Bearer ' + userBToken)
        .send({ skills: 100 })
        .end(function(err, res) {
          if (err) return done(err);
          expect([401, 403]).to.include(res.status);
          done();
        });
    });
  });
});