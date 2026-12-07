const chai = require('chai');
const assert = chai.assert;

const Solver = require('../controllers/sudoku-solver.js');
const { puzzlesAndSolutions } = require('../controllers/puzzle-strings.js');
let solver = new Solver();

suite('Unit Tests', () => {
  const validPuzzle = puzzlesAndSolutions[0][0];
  const validSolution = puzzlesAndSolutions[0][1];

  test('Logic handles a valid puzzle string of 81 characters', (done) => {
    assert.isTrue(solver.validate(validPuzzle).valid);
    done();
  });

  test('Logic handles a puzzle string with invalid characters (not 1-9 or .)', (done) => {
    const invalidCharPuzzle = validPuzzle.replace('.', 'A');
    assert.equal(solver.validate(invalidCharPuzzle).error, 'Invalid characters in puzzle');
    done();
  });

  test('Logic handles a puzzle string that is not 81 characters in length', (done) => {
    assert.equal(solver.validate('1.5..2.84..63').error, 'Expected puzzle to be 81 characters long');
    done();
  });

  test('Logic handles a valid row placement', (done) => {
    assert.isTrue(solver.checkRowPlacement(validPuzzle, 0, 1, '3'));
    done();
  });

  test('Logic handles an invalid row placement', (done) => {
    assert.isFalse(solver.checkRowPlacement(validPuzzle, 0, 1, '1'));
    done();
  });

  test('Logic handles a valid column placement', (done) => {
    assert.isTrue(solver.checkColPlacement(validPuzzle, 0, 1, '3'));
    done();
  });

  test('Logic handles an invalid column placement', (done) => {
    assert.isFalse(solver.checkColPlacement(validPuzzle, 0, 1, '6'));
    done();
  });

  test('Logic handles a valid region (3x3 grid) placement', (done) => {
    assert.isTrue(solver.checkRegionPlacement(validPuzzle, 0, 1, '3'));
    done();
  });

  test('Logic handles an invalid region (3x3 grid) placement', (done) => {
    assert.isFalse(solver.checkRegionPlacement(validPuzzle, 0, 1, '5'));
    done();
  });

  test('Valid puzzle strings pass the solver', (done) => {
    assert.isString(solver.solve(validPuzzle));
    done();
  });

  test('Invalid puzzle strings fail the solver', (done) => {
    const unsolvable = '115..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
    assert.isFalse(solver.solve(unsolvable));
    done();
  });

  test('Solver returns the expected solution for an incomplete puzzle', (done) => {
    assert.equal(solver.solve(validPuzzle), validSolution);
    done();
  });
});
