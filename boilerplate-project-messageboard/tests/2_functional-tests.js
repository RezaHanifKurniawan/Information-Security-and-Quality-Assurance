const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function () {
  let threadId1;
  let threadId2;
  let replyId;

  test('Creating a new thread: POST request to /api/threads/{board}', function (done) {
    chai
      .request(server)
      .post('/api/threads/testboard')
      .redirects(0)
      .send({ text: 'First thread', delete_password: 'pass1' })
      .end(function (err, res) {
        assert.include([200, 302], res.status);
        chai
          .request(server)
          .post('/api/threads/testboard')
          .redirects(0)
          .send({ text: 'Second thread', delete_password: 'pass1' })
          .end(function (err2, res2) {
            assert.include([200, 302], res2.status);
            done();
          });
      });
  });

  test('Viewing the 10 most recent threads with 3 replies each: GET request to /api/threads/{board}', function (done) {
    chai
      .request(server)
      .get('/api/threads/testboard')
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAtMost(res.body.length, 10);
        assert.property(res.body[0], '_id');
        assert.property(res.body[0], 'text');
        assert.property(res.body[0], 'created_on');
        assert.property(res.body[0], 'bumped_on');
        assert.isArray(res.body[0].replies);
        assert.notProperty(res.body[0], 'reported');
        assert.notProperty(res.body[0], 'delete_password');
        threadId1 = res.body[0]._id;
        threadId2 = res.body[1]._id;
        done();
      });
  });

  test('Deleting a thread with the incorrect password: DELETE request to /api/threads/{board} with an invalid delete_password', function (done) {
    chai
      .request(server)
      .delete('/api/threads/testboard')
      .send({ thread_id: threadId1, delete_password: 'wrongpassword' })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.text, 'incorrect password');
        done();
      });
  });

  test('Reporting a thread: PUT request to /api/threads/{board}', function (done) {
    chai
      .request(server)
      .put('/api/threads/testboard')
      .send({ thread_id: threadId1 })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.text, 'reported');
        done();
      });
  });

  test('Creating a new reply: POST request to /api/replies/{board}', function (done) {
    chai
      .request(server)
      .post('/api/replies/testboard')
      .redirects(0)
      .send({
        thread_id: threadId1,
        text: 'First reply',
        delete_password: 'replypass'
      })
      .end(function (err, res) {
        assert.include([200, 302], res.status);
        done();
      });
  });

  test('Viewing a single thread with all replies: GET request to /api/replies/{board}', function (done) {
    chai
      .request(server)
      .get('/api/replies/testboard?thread_id=' + threadId1)
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body._id, threadId1);
        assert.isArray(res.body.replies);
        assert.isAtLeast(res.body.replies.length, 1);
        assert.notProperty(res.body, 'reported');
        assert.notProperty(res.body, 'delete_password');
        assert.notProperty(res.body.replies[0], 'reported');
        assert.notProperty(res.body.replies[0], 'delete_password');
        replyId = res.body.replies[0]._id;
        done();
      });
  });

  test('Reporting a reply: PUT request to /api/replies/{board}', function (done) {
    chai
      .request(server)
      .put('/api/replies/testboard')
      .send({ thread_id: threadId1, reply_id: replyId })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.text, 'reported');
        done();
      });
  });

  test('Deleting a reply with the incorrect password: DELETE request to /api/replies/{board} with an invalid delete_password', function (done) {
    chai
      .request(server)
      .delete('/api/replies/testboard')
      .send({
        thread_id: threadId1,
        reply_id: replyId,
        delete_password: 'wrongreplypassword'
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.text, 'incorrect password');
        done();
      });
  });

  test('Deleting a reply with the correct password: DELETE request to /api/replies/{board} with a valid delete_password', function (done) {
    chai
      .request(server)
      .delete('/api/replies/testboard')
      .send({
        thread_id: threadId1,
        reply_id: replyId,
        delete_password: 'replypass'
      })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.text, 'success');
        done();
      });
  });

  test('Deleting a thread with the correct password: DELETE request to /api/threads/{board} with a valid delete_password', function (done) {
    chai
      .request(server)
      .delete('/api/threads/testboard')
      .send({ thread_id: threadId2, delete_password: 'pass1' })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.text, 'success');
        done();
      });
  });
});
