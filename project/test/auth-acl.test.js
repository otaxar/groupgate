const request = require('supertest');
const LoopBack = require('loopback');
const path = require('path');

// Import the server
const app = require('../server/server');

// Use the test database
app.boot.db.connect('alt-lb-test');

describe('Authentication and ACL Tests', function() {
  let userAToken = null;
  let userBToken = null;

  before('Clean database', function(done) {
    app.boot.db.clean(function(err) {
      if (err) throw err;
      done();
    });
  });

  before('Start server', function(done) {
    app.start(function() {
      done();
    });
  });

  after('Stop server', function(done) {
    app.stop(function() {
      done();
    });
  });

  describe('User Registration and Login', function() {
    it('should register User A and get a valid AccessToken', function(done) {
      request(app.httpServer)
        .post('/api/users')
        .send({name: 'User A', email: 'usera@test.com', password: 'password123'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(201);
          expect(res.body.accessToken.id).to.not.be.null;
          userAToken = res.body.accessToken.id;
          done();
        });
    });

    it('should register User B and get a valid AccessToken', function(done) {
      request(app.httpServer)
        .post('/api/users')
        .send({name: 'User B', email: 'userb@test.com', password: 'password123'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(201);
          expect(res.body.accessToken.id).to.not.be.null;
          userBToken = res.body.accessToken.id;
          done();
        });
    });

    it('should login User A and get a valid AccessToken', function(done) {
      request(app.httpServer)
        .post('/api/users/usera@test.com/login')
        .send({password: 'password123'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.accessToken.id).to.not.be.null;
          userAToken = res.body.accessToken.id;
          done();
        });
    });

    it('should login User B and get a valid AccessToken', function(done) {
      request(app.httpServer)
        .post('/api/users/userb@test.com/login')
        .send({password: 'password123'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          expect(res.body.accessToken.id).to.not.be.null;
          userBToken = res.body.accessToken.id;
          done();
        });
    });
  });

  describe('Unauthenticated Access', function() {
    it('GET /api/groups should return 401', function(done) {
      request(app.httpServer)
        .get('/api/groups')
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(401);
          done();
        });
    });

    it('POST /api/groups should return 401', function(done) {
      request(app.httpServer)
        .post('/api/groups')
        .send({name: 'Test Group'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(401);
          done();
        });
    });

    it('GET /api/courses should return 401', function(done) {
      request(app.httpServer)
        .get('/api/courses')
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(401);
          done();
        });
    });

    it('POST /api/courses should return 401', function(done) {
      request(app.httpServer)
        .post('/api/courses')
        .send({name: 'Test Course'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(401);
          done();
        });
    });

    it('GET /api/ratings should return 401', function(done) {
      request(app.httpServer)
        .get('/api/ratings')
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(401);
          done();
        });
    });

    it('POST /api/ratings should return 401', function(done) {
      request(app.httpServer)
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
    it('POST /api/groups should create a group with User A\'s userId', function(done) {
      request(app.httpServer)
        .post('/api/groups')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'User A Group'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(201);
          const group = res.body;
          expect(group.userId).to.equal(userAToken.split('.')[1]); // Extract userId from token if needed, or check against user model
          done();
        });
    });

    it('POST /api/courses should create a course with User A\'s userId', function(done) {
      request(app.httpServer)
        .post('/api/courses')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'User A Course'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(201);
          const course = res.body;
          // Verify userId is stamped correctly based on model hooks
          expect(course.userId).to.equal(userAToken.split('.')[1]); 
          done();
        });
    });

    it('POST /api/ratings should create a rating with User A\'s userId', function(done) {
      request(app.httpServer)
        .post('/api/ratings')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({courseId: 1, rating: 5}) // Assuming courseId 1 exists or will be created
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(201);
          const rating = res.body;
          expect(rating.userId).to.equal(userAToken.split('.')[1]);
          done();
        });
    });
  });

  describe('Authenticated User A - Update/Delete Own Records', function() {
    let groupA = null;
    let courseA = null;
    let ratingA = null;

    before('Create records for User A', function(done) {
      request(app.httpServer)
        .post('/api/groups')
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'User A Group'})
        .end(function(err, res) {
          if (err) return done(err);
          groupA = res.body;
          
          request(app.httpServer)
            .post('/api/courses')
            .set('Authorization', 'Bearer ' + userAToken)
            .send({name: 'User A Course'})
            .end(function(err, res) {
              if (err) return done(err);
              courseA = res.body;

              request(app.httpServer)
                .post('/api/ratings')
                .set('Authorization', 'Bearer ' + userAToken)
                .send({courseId: courseA.id, rating: 5})
                .end(function(err, res) {
                  if (err) return done(err);
                  ratingA = res.body;
                  done();
                });
            });
        });
    });

    it('User A can update their own group', function(done) {
      request(app.httpServer)
        .patch('/api/groups/' + groupA.id)
        .set('Authorization', 'Bearer ' + userAToken)
        .send({name: 'Updated User A Group'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(200);
          done();
        });
    });

    it('User A can delete their own group', function(done) {
      request(app.httpServer)
        .del('/api/groups/' + groupA.id)
        .set('Authorization', 'Bearer ' + userAToken)
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(204);
          done();
        });
    });

    it('User B cannot update User A\'s group', function(done) {
      request(app.httpServer)
        .patch('/api/groups/' + groupA.id)
        .set('Authorization', 'Bearer ' + userBToken)
        .send({name: 'Hacked Group'})
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(401); // Or 403 depending on implementation
          done();
        });
    });

    it('User B cannot delete User A\'s group', function(done) {
      request(app.httpServer)
        .del('/api/groups/' + groupA.id)
        .set('Authorization', 'Bearer ' + userBToken)
        .end(function(err, res) {
          if (err) return done(err);
          expect(res.status).to.equal(401); // Or 403 depending on implementation
          done();
        });
    });
    
    // Repeat similar tests for courses and ratings if needed, or generalize
  });
});
