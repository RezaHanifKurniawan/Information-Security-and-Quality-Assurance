'use strict';

const crypto = require('crypto');

module.exports = function (app) {
  const issuesStore = {};

  function generateObjectId() {
    return crypto.randomBytes(12).toString('hex');
  }

  app.route('/api/issues/:project')

    .get(function (req, res) {
      const project = req.params.project;
      const projectIssues = issuesStore[project] || [];
      const filters = req.query;

      const filtered = projectIssues.filter((issue) => {
        for (const key in filters) {
          if (key === 'open') {
            const boolVal = filters[key] === 'true';
            if (issue.open !== boolVal) return false;
          } else if (String(issue[key]) !== String(filters[key])) {
            return false;
          }
        }
        return true;
      });

      return res.json(filtered);
    })

    .post(function (req, res) {
      const project = req.params.project;
      const { issue_title, issue_text, created_by, assigned_to, status_text } = req.body;

      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: 'required field(s) missing' });
      }

      const now = new Date().toISOString();
      const newIssue = {
        _id: generateObjectId(),
        issue_title,
        issue_text,
        created_by,
        assigned_to: assigned_to || '',
        status_text: status_text || '',
        created_on: now,
        updated_on: now,
        open: true
      };

      if (!issuesStore[project]) {
        issuesStore[project] = [];
      }
      issuesStore[project].push(newIssue);

      return res.json(newIssue);
    })

    .put(function (req, res) {
      const project = req.params.project;
      const { _id, ...updates } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      const validFields = ['issue_title', 'issue_text', 'created_by', 'assigned_to', 'status_text', 'open'];
      const fieldsToUpdate = {};

      for (const key of validFields) {
        if (updates[key] !== undefined && updates[key] !== '') {
          fieldsToUpdate[key] = key === 'open' ? (updates[key] === 'false' || updates[key] === false ? false : true) : updates[key];
        }
      }

      if (Object.keys(fieldsToUpdate).length === 0) {
        return res.json({ error: 'no update field(s) sent', _id });
      }

      const projectIssues = issuesStore[project] || [];
      const index = projectIssues.findIndex((item) => item._id === _id);

      if (index === -1) {
        return res.json({ error: 'could not update', _id });
      }

      projectIssues[index] = {
        ...projectIssues[index],
        ...fieldsToUpdate,
        updated_on: new Date().toISOString()
      };

      return res.json({ result: 'successfully updated', _id });
    })

    .delete(function (req, res) {
      const project = req.params.project;
      const { _id } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      const projectIssues = issuesStore[project] || [];
      const index = projectIssues.findIndex((item) => item._id === _id);

      if (index === -1) {
        return res.json({ error: 'could not delete', _id });
      }

      projectIssues.splice(index, 1);

      return res.json({ result: 'successfully deleted', _id });
    });
};
