'use strict';

const crypto = require('crypto');

module.exports = function (app) {
  const boards = {};

  function generateObjectId() {
    return crypto.randomBytes(12).toString('hex');
  }

  function sanitizeReply(reply) {
    return {
      _id: reply._id,
      text: reply.text,
      created_on: reply.created_on
    };
  }

  function sanitizeThread(thread, limitReplies = false) {
    const sortedReplies = [...thread.replies].sort(
      (a, b) => new Date(b.created_on) - new Date(a.created_on)
    );
    const selectedReplies = limitReplies ? sortedReplies.slice(0, 3) : sortedReplies;

    return {
      _id: thread._id,
      text: thread.text,
      created_on: thread.created_on,
      bumped_on: thread.bumped_on,
      replies: selectedReplies.map(sanitizeReply),
      replycount: thread.replies.length
    };
  }

  app.route('/api/threads/:board')
    .post((req, res) => {
      const board = req.params.board;
      const { text, delete_password } = req.body;
      const now = new Date().toISOString();

      const newThread = {
        _id: generateObjectId(),
        text,
        created_on: now,
        bumped_on: now,
        reported: false,
        delete_password,
        replies: []
      };

      if (!boards[board]) {
        boards[board] = [];
      }
      boards[board].push(newThread);

      return res.redirect(`/b/${board}/`);
    })

    .get((req, res) => {
      const board = req.params.board;
      const threadList = boards[board] || [];

      const recentThreads = [...threadList]
        .sort((a, b) => new Date(b.bumped_on) - new Date(a.bumped_on))
        .slice(0, 10)
        .map((thread) => sanitizeThread(thread, true));

      return res.json(recentThreads);
    })

    .delete((req, res) => {
      const board = req.params.board;
      const { thread_id, delete_password } = req.body;
      const threadList = boards[board] || [];
      const index = threadList.findIndex((t) => t._id === thread_id);

      if (index === -1 || threadList[index].delete_password !== delete_password) {
        return res.send('incorrect password');
      }

      threadList.splice(index, 1);
      return res.send('success');
    })

    .put((req, res) => {
      const board = req.params.board;
      const { thread_id, report_id } = req.body;
      const targetId = thread_id || report_id;
      const threadList = boards[board] || [];
      const thread = threadList.find((t) => t._id === targetId);

      if (!thread) {
        return res.send('thread not found');
      }

      thread.reported = true;
      return res.send('reported');
    });

  app.route('/api/replies/:board')
    .post((req, res) => {
      const board = req.params.board;
      const { thread_id, text, delete_password } = req.body;
      const threadList = boards[board] || [];
      const thread = threadList.find((t) => t._id === thread_id);

      if (!thread) {
        return res.status(404).send('thread not found');
      }

      const now = new Date().toISOString();
      const newReply = {
        _id: generateObjectId(),
        text,
        created_on: now,
        delete_password,
        reported: false
      };

      thread.bumped_on = now;
      thread.replies.push(newReply);

      return res.redirect(`/b/${board}/${thread_id}`);
    })

    .get((req, res) => {
      const board = req.params.board;
      const { thread_id } = req.query;
      const threadList = boards[board] || [];
      const thread = threadList.find((t) => t._id === thread_id);

      if (!thread) {
        return res.status(404).send('thread not found');
      }

      return res.json(sanitizeThread(thread, false));
    })

    .delete((req, res) => {
      const board = req.params.board;
      const { thread_id, reply_id, delete_password } = req.body;
      const threadList = boards[board] || [];
      const thread = threadList.find((t) => t._id === thread_id);

      if (!thread) {
        return res.send('incorrect password');
      }

      const reply = thread.replies.find((r) => r._id === reply_id);
      if (!reply || reply.delete_password !== delete_password) {
        return res.send('incorrect password');
      }

      reply.text = '[deleted]';
      return res.send('success');
    })

    .put((req, res) => {
      const board = req.params.board;
      const { thread_id, reply_id } = req.body;
      const threadList = boards[board] || [];
      const thread = threadList.find((t) => t._id === thread_id);

      if (!thread) {
        return res.send('thread not found');
      }

      const reply = thread.replies.find((r) => r._id === reply_id);
      if (!reply) {
        return res.send('reply not found');
      }

      reply.reported = true;
      return res.send('reported');
    });
};
