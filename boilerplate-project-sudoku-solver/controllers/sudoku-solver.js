class SudokuSolver {
  validate(puzzleString) {
    if (!puzzleString) {
      return { valid: false, error: 'Required field missing' };
    }
    if (/[^1-9.]/.test(puzzleString)) {
      return { valid: false, error: 'Invalid characters in puzzle' };
    }
    if (puzzleString.length !== 81) {
      return { valid: false, error: 'Expected puzzle to be 81 characters long' };
    }
    return { valid: true };
  }

  checkRowPlacement(puzzleString, row, column, value) {
    const start = row * 9;
    for (let c = 0; c < 9; c++) {
      if (c !== column && puzzleString[start + c] === String(value)) {
        return false;
      }
    }
    return true;
  }

  checkColPlacement(puzzleString, row, column, value) {
    for (let r = 0; r < 9; r++) {
      if (r !== row && puzzleString[r * 9 + column] === String(value)) {
        return false;
      }
    }
    return true;
  }

  checkRegionPlacement(puzzleString, row, column, value) {
    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(column / 3) * 3;
    for (let r = startRow; r < startRow + 3; r++) {
      for (let c = startCol; c < startCol + 3; c++) {
        if ((r !== row || c !== column) && puzzleString[r * 9 + c] === String(value)) {
          return false;
        }
      }
    }
    return true;
  }

  solve(puzzleString) {
    const validation = this.validate(puzzleString);
    if (!validation.valid) {
      return false;
    }

    for (let i = 0; i < 81; i++) {
      if (puzzleString[i] !== '.') {
        const r = Math.floor(i / 9);
        const c = i % 9;
        const val = puzzleString[i];
        if (
          !this.checkRowPlacement(puzzleString, r, c, val) ||
          !this.checkColPlacement(puzzleString, r, c, val) ||
          !this.checkRegionPlacement(puzzleString, r, c, val)
        ) {
          return false;
        }
      }
    }

    const board = puzzleString.split('');

    const backtrack = () => {
      const emptyIdx = board.indexOf('.');
      if (emptyIdx === -1) return true;

      const r = Math.floor(emptyIdx / 9);
      const c = emptyIdx % 9;
      const currentStr = board.join('');

      for (let num = 1; num <= 9; num++) {
        const val = String(num);
        if (
          this.checkRowPlacement(currentStr, r, c, val) &&
          this.checkColPlacement(currentStr, r, c, val) &&
          this.checkRegionPlacement(currentStr, r, c, val)
        ) {
          board[emptyIdx] = val;
          if (backtrack()) return true;
          board[emptyIdx] = '.';
        }
      }
      return false;
    };

    if (!backtrack()) return false;
    return board.join('');
  }
}

module.exports = SudokuSolver;
