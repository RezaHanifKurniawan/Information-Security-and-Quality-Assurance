'use strict';

const crypto = require('crypto');

module.exports = function (app) {
  const books = [];

  function generateObjectId() {
    return crypto.randomBytes(12).toString('hex');
  }

  app.route('/api/books')
    .get(function (req, res) {
      const formatted = books.map((b) => ({
        _id: b._id,
        title: b.title,
        commentcount: b.comments.length
      }));
      return res.json(formatted);
    })

    .post(function (req, res) {
      const title = req.body.title;
      if (!title) {
        return res.send('missing required field title');
      }

      const newBook = {
        _id: generateObjectId(),
        title,
        comments: []
      };
      books.push(newBook);

      return res.json({
        _id: newBook._id,
        title: newBook.title
      });
    })

    .delete(function (req, res) {
      books.length = 0;
      return res.send('complete delete successful');
    });

  app.route('/api/books/:id')
    .get(function (req, res) {
      const bookid = req.params.id;
      const book = books.find((b) => b._id === bookid);

      if (!book) {
        return res.send('no book exists');
      }

      return res.json({
        _id: book._id,
        title: book.title,
        comments: book.comments
      });
    })

    .post(function (req, res) {
      const bookid = req.params.id;
      const comment = req.body.comment;

      if (!comment) {
        return res.send('missing required field comment');
      }

      const book = books.find((b) => b._id === bookid);
      if (!book) {
        return res.send('no book exists');
      }

      book.comments.push(comment);

      return res.json({
        _id: book._id,
        title: book.title,
        comments: book.comments
      });
    })

    .delete(function (req, res) {
      const bookid = req.params.id;
      const index = books.findIndex((b) => b._id === bookid);

      if (index === -1) {
        return res.send('no book exists');
      }

      books.splice(index, 1);
      return res.send('delete successful');
    });
};
