'use strict';

const express = require('express');
const SudokuSolver = require('../controllers/sudoku-solver.js');

module.exports = function (app) {
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  let solver = new SudokuSolver();

  app.route('/api/check').post((req, res) => {
    const { puzzle, coordinate, value } = req.body || {};

    if (!puzzle || !coordinate || !value) {
      return res.json({ error: 'Required field(s) missing' });
    }

    const validation = solver.validate(puzzle);
    if (!validation.valid) {
      return res.json({ error: validation.error });
    }

    if (!/^[A-Ia-i][1-9]$/.test(coordinate)) {
      return res.json({ error: 'Invalid coordinate' });
    }

    if (!/^[1-9]$/.test(String(value))) {
      return res.json({ error: 'Invalid value' });
    }

    const row = coordinate.toUpperCase().charCodeAt(0) - 65;
    const col = Number(coordinate[1]) - 1;
    const valStr = String(value);

    const conflicts = [];
    if (!solver.checkRowPlacement(puzzle, row, col, valStr)) conflicts.push('row');
    if (!solver.checkColPlacement(puzzle, row, col, valStr)) conflicts.push('column');
    if (!solver.checkRegionPlacement(puzzle, row, col, valStr)) conflicts.push('region');

    if (conflicts.length > 0) {
      return res.json({ valid: false, conflict: conflicts });
    }

    return res.json({ valid: true });
  });

  app.route('/api/solve').post((req, res) => {
    const { puzzle } = req.body || {};

    if (!puzzle) {
      return res.json({ error: 'Required field missing' });
    }

    const validation = solver.validate(puzzle);
    if (!validation.valid) {
      return res.json({ error: validation.error });
    }

    const solution = solver.solve(puzzle);
    if (!solution) {
      return res.json({ error: 'Puzzle cannot be solved' });
    }

    return res.json({ solution });
  });
};
