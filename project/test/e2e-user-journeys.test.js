process.env.NODE_ENV = 'test';
'use strict';

const request = require('supertest');
const app = require('../server/server');
const expect = require('chai').expect;

describe('E2E User Journeys', function() {
  this.timeout(30000);

  let aliceToken = null;
  let bobToken = null;
  let aliceId = null;
  let bobId = null;
  let aliceUdId = null;
  let bobUdId = null;
  let aliceGroupId = null;
  let inviteId = null;
  let aliceCourseId = null;
  let aliceRefId = null;

  before('Wait for boot and clear test collections', function(done) {
    // Wait for server to be ready
    const checkBoot = () => {
      return request(app).get('/api/Users').then(() => true).catch(() => false);
    };
    
    const waitForBoot = () => {
      return new Promise((resolve) => {
        const interval = setInterval(() => {
          checkBoot().then(ready => {
            if (ready) {
              clearInterval(interval);
              resolve();
            }
          });
        }, 100);
      });
    };

    const clearCollections = () => {
      // Collections are cleared by the existing test's before hook
      // We just need to wait a bit for any previous tests to complete
      return new Promise(resolve => setTimeout(resolve, 500));
    };

    waitForBoot().then(() => clearCollections()).then(() => done()).catch(done);
  });

  // ============================================================
  // JOURNEY 1: Auth & Profile
  // ============================================================
  describe('Journey 1: Auth & Profile', function() {
    it('Alice registers', function(done) {
      request(app)
        .post('/api/Users')
        .send({ email: 'alice@test.com', password: 'password123' })
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          done();
        });
    });

    it('Alice logs in', function(done) {
      request(app)
        .post('/api/Users/login')
        .send({ email: 'alice@test.com', password: 'password123' })
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          aliceToken = res.body.id;
          aliceId = res.body.userId;
          done();
        });
    });

    it('Bob registers', function(done) {
      request(app)
        .post('/api/Users')
        .send({ email: 'bob@test.com', password: 'password123' })
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          done();
        });
    });

    it('Bob logs in', function(done) {
      request(app)
        .post('/api/Users/login')
        .send({ email: 'bob@test.com', password: 'password123' })
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          bobToken = res.body.id;
          bobId = res.body.userId;
          done();
        });
    });

    it('Alice creates userdetail', function(done) {
      request(app)
        .post('/api/userdetails')
        .set('Authorization', 'Bearer ' + aliceToken)
        .send({ userId: aliceId, username: 'Alice', email: 'alice@test.com', aboutMe: 'Alice bio' })
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          aliceUdId = res.body.id;
          expect(res.body.username).to.equal('Alice');
          expect(res.body.userId).to.equal(aliceId);
          done();
        });
    });

    it('Bob creates userdetail', function(done) {
      request(app)
        .post('/api/userdetails')
        .set('Authorization', 'Bearer ' + bobToken)
        .send({ userId: bobId, username: 'Bob', email: 'bob@test.com', aboutMe: 'Bob bio' })
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          bobUdId = res.body.id;
          expect(res.body.username).to.equal('Bob');
          expect(res.body.userId).to.equal(bobId);
          done();
        });
    });

    it('Alice updates her userdetail (PUT /userdetails/:udId)', function(done) {
      request(app)
        .put('/api/userdetails/' + aliceUdId)
        .set('Authorization', 'Bearer ' + aliceToken)
        .send({ username: 'Alice Updated', email: 'alice@test.com', aboutMe: 'Updated bio' })
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.username).to.equal('Alice Updated');
          expect(res.body.aboutMe).to.equal('Updated bio');
          expect(res.body.userId).to.equal(aliceId); // preserved
          done();
        });
    });

    // Course CRUD
    it('Alice adds a course (POST /userdetails/:udId/coursesTaken)', function(done) {
      request(app)
        .post('/api/userdetails/' + aliceUdId + '/coursesTaken')
        .set('Authorization', 'Bearer ' + aliceToken)
        .send({ name: 'React Course', descr: 'Learn React', url: 'https://react.dev', git: 'https://github.com/alice/react' })
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          aliceCourseId = res.body.id;
          expect(res.body.name).to.equal('React Course');
          expect(res.body.userdetailId).to.equal(aliceUdId);
          expect(res.body.userId).to.equal(aliceId);
          done();
        });
    });

    it('Alice edits her course (PUT /userdetails/:udId/coursesTaken/:id)', function(done) {
      request(app)
        .put('/api/userdetails/' + aliceUdId + '/coursesTaken/' + aliceCourseId)
        .set('Authorization', 'Bearer ' + aliceToken)
        .send({ name: 'React Advanced', descr: 'Advanced React', url: 'https://react.dev', git: 'https://github.com/alice/react-adv' })
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.name).to.equal('React Advanced');
          expect(res.body.descr).to.equal('Advanced React');
          done();
        });
    });

    it('Alice deletes her course (DELETE /userdetails/:udId/coursesTaken/:id)', function(done) {
      request(app)
        .del('/api/userdetails/' + aliceUdId + '/coursesTaken/' + aliceCourseId)
        .set('Authorization', 'Bearer ' + aliceToken)
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 204]).to.include(res.status);
          done();
        });
    });

    // Reference Profile CRUD
    it('Alice adds a reference profile (POST /userdetails/:udId/refsActive)', function(done) {
      request(app)
        .post('/api/userdetails/' + aliceUdId + '/refsActive')
        .set('Authorization', 'Bearer ' + aliceToken)
        .send({ provider: 'GitHub', url: 'https://github.com/alice' })
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          aliceRefId = res.body.id;
          expect(res.body.provider).to.equal('GitHub');
          expect(res.body.userdetailId).to.equal(aliceUdId);
          expect(res.body.userId).to.equal(aliceId);
          done();
        });
    });

    it('Alice edits her reference profile (PATCH /refs/:id)', function(done) {
      request(app)
        .patch('/api/refs/' + aliceRefId)
        .set('Authorization', 'Bearer ' + aliceToken)
        .send({ provider: 'GitLab', url: 'https://gitlab.com/alice' })
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.provider).to.equal('GitLab');
          expect(res.body.url).to.equal('https://gitlab.com/alice');
          done();
        });
    });

    it('Alice deletes her reference profile (DELETE /userdetails/:udId/refsActive/:id)', function(done) {
      request(app)
        .del('/api/userdetails/' + aliceUdId + '/refsActive/' + aliceRefId)
        .set('Authorization', 'Bearer ' + aliceToken)
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 204]).to.include(res.status);
          done();
        });
    });
  });

  // ============================================================
  // JOURNEY 2: Groups
  // ============================================================
  describe('Journey 2: Groups', function() {
    it('Alice creates a group (POST /groups)', function(done) {
      request(app)
        .post('/api/groups')
        .set('Authorization', 'Bearer ' + aliceToken)
        .send({ name: 'Alice Group', status: 'Open', course: 'React', descr: 'Group for React projects' })
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          aliceGroupId = res.body.id;
          expect(res.body.name).to.equal('Alice Group');
          expect(res.body.userId).to.equal(aliceId);
          expect(res.body.userdetailId).to.equal(aliceUdId);
          expect(res.body.owner).to.equal('Alice Updated');
          done();
        });
    });

    it('Alice edits the group (PATCH /groups/:id)', function(done) {
      request(app)
        .patch('/api/groups/' + aliceGroupId)
        .set('Authorization', 'Bearer ' + aliceToken)
        .send({ name: 'Alice Group Updated', course: 'React Native', descr: 'Updated description' })
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.name).to.equal('Alice Group Updated');
          expect(res.body.course).to.equal('React Native');
          expect(res.body.descr).to.equal('Updated description');
          // owner and userId preserved
          expect(res.body.userId).to.equal(aliceId);
          expect(res.body.owner).to.equal('Alice Updated');
          done();
        });
    });

    it('Alice fetches her admin groups (GET /groups?filter=...)', function(done) {
      request(app)
        .get('/api/groups?filter=' + encodeURIComponent(JSON.stringify({ where: { or: [{ userId: aliceId }, { userdetailId: aliceUdId }] } })))
        .set('Authorization', 'Bearer ' + aliceToken)
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.length).to.be.above(0);
          const group = res.body.find(g => g.id === aliceGroupId);
          expect(group).to.exist;
          expect(group.name).to.equal('Alice Group Updated');
          done();
        });
    });
  });

  // ============================================================
  // JOURNEY 3: Invitations & Membership
  // ============================================================
  describe('Journey 3: Invitations & Membership', function() {
    it('Alice invites Bob to her group (POST /invites)', function(done) {
      request(app)
        .post('/api/invites')
        .set('Authorization', 'Bearer ' + aliceToken)
        .send({
          fromUdId: aliceUdId,
          fromName: 'Alice Updated',
          toUdId: bobUdId,
          toName: 'Bob',
          groupId: aliceGroupId,
          groupName: 'Alice Group Updated',
          course: 'React Native',
          status: 'Pending'
        })
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          inviteId = res.body.id;
          expect(res.body.fromUdId).to.equal(aliceUdId);
          expect(res.body.toUdId).to.equal(bobUdId);
          expect(res.body.toName).to.equal('Bob');
          expect(res.body.fromName).to.equal('Alice Updated');
          done();
        });
    });

    it('Alice sees sent invitation with toName (GET /invites?filter=fromUdId)', function(done) {
      request(app)
        .get('/api/invites?filter=' + encodeURIComponent(JSON.stringify({ where: { fromUdId: aliceUdId } })))
        .set('Authorization', 'Bearer ' + aliceToken)
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          const invite = res.body.find(i => i.id === inviteId);
          expect(invite).to.exist;
          expect(invite.toName).to.equal('Bob');
          expect(invite.fromName).to.equal('Alice Updated');
          done();
        });
    });

    it('Bob sees received invitation with fromName (GET /invites?filter=toUdId)', function(done) {
      request(app)
        .get('/api/invites?filter=' + encodeURIComponent(JSON.stringify({ where: { toUdId: bobUdId } })))
        .set('Authorization', 'Bearer ' + bobToken)
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          const invite = res.body.find(i => i.id === inviteId);
          expect(invite).to.exist;
          expect(invite.fromName).to.equal('Alice Updated');
          expect(invite.toName).to.equal('Bob');
          done();
        });
    });

    it('Bob accepts invitation (PATCH /invites/:id + POST /members)', function(done) {
      request(app)
        .patch('/api/invites/' + inviteId)
        .set('Authorization', 'Bearer ' + bobToken)
        .send({ status: 'Accepted' })
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.status).to.equal('Accepted');

          // Now create member record
          request(app)
            .post('/api/members')
            .set('Authorization', 'Bearer ' + bobToken)
            .send({
              groupId: aliceGroupId,
              userdetailId: bobUdId,
              username: 'Bob',
              role: 'Member',
              rLock: false
            })
            .end(function(err, res) {
              if (err) return done(err);
              expect([200, 201]).to.include(res.status);
              expect(res.body.userdetailId).to.equal(bobUdId);
              expect(res.body.groupId).to.equal(aliceGroupId);
              expect(res.body.role).to.equal('Member');
              done();
            });
        });
    });

    it('Bob sees the group under Member Groups (GET /userdetails/:bobUdId/members)', function(done) {
      request(app)
        .get('/api/userdetails/' + bobUdId + '/members')
        .set('Authorization', 'Bearer ' + bobToken)
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          const membership = res.body.find(m => m.groupId === aliceGroupId);
          expect(membership).to.exist;
          expect(membership.userdetailId).to.equal(bobUdId);
          done();
        });
    });

    it('Bob fetches the group and sees Alice as admin (GET /groups/:id)', function(done) {
      request(app)
        .get('/api/groups/' + aliceGroupId)
        .set('Authorization', 'Bearer ' + bobToken)
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.owner).to.equal('Alice Updated'); // Alice is the admin
          expect(res.body.userId).to.equal(aliceId);
          done();
        });
    });

    it('Bob does NOT see the group under his admin groups', function(done) {
      request(app)
        .get('/api/groups?filter=' + encodeURIComponent(JSON.stringify({ where: { or: [{ userId: bobId }, { userdetailId: bobUdId }] } })))
        .set('Authorization', 'Bearer ' + bobToken)
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          // Bob should NOT see Alice's group in his admin groups
          const group = res.body.find(g => g.id === aliceGroupId);
          expect(group).to.not.exist;
          done();
        });
    });
  });

  // ============================================================
  // JOURNEY 4: Ratings
  // ============================================================
  describe('Journey 4: Ratings', function() {
    it('Alice rates Bob (POST /ratings)', function(done) {
      request(app)
        .post('/api/ratings')
        .set('Authorization', 'Bearer ' + aliceToken)
        .send({
          userdetailId: bobUdId, // rated user
          skills: 90,
          comm: 85,
          time: 80,
          active: 95,
          avg: 87.5
        })
        .end(function(err, res) {
          if (err) return done(err);
          expect([200, 201]).to.include(res.status);
          expect(res.body.userdetailId).to.equal(bobUdId); // rated user
          expect(res.body.userId).to.equal(aliceId); // rater
          expect(res.body.raterUserdetailId).to.equal(aliceUdId); // rater's udId
          expect(res.body.skills).to.equal(90);
          done();
        });
    });

    it('Bob fetches his ratings (GET /userdetails/:bobUdId/ratings)', function(done) {
      request(app)
        .get('/api/userdetails/' + bobUdId + '/ratings')
        .set('Authorization', 'Bearer ' + bobToken)
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.length).to.be.above(0);
          const rating = res.body[0];
          expect(rating.userdetailId).to.equal(bobUdId);
          expect(rating.skills).to.equal(90);
          expect(rating.comm).to.equal(85);
          expect(rating.time).to.equal(80);
          expect(rating.active).to.equal(95);
          done();
        });
    });
  });
});
