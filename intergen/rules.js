(function () {
  var TTT_LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  function tttWinner(board) {
    for (var i = 0; i < TTT_LINES.length; i++) {
      var line = TTT_LINES[i];
      var a = board[line[0]];
      if (a && a === board[line[1]] && a === board[line[2]]) {
        return { team: a, line: line };
      }
    }
    return null;
  }

  function tttDraw(board) {
    return !tttWinner(board) && board.every(function (cell) { return !!cell; });
  }

  function connectWinner(board) {
    var rows = 6;
    var cols = 7;
    var dirs = [[0, 1], [1, 0], [1, 1], [1, -1]];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var team = board[r][c];
        if (!team) continue;
        for (var d = 0; d < dirs.length; d++) {
          var cells = [[r, c]];
          for (var k = 1; k < 4; k++) {
            var rr = r + dirs[d][0] * k;
            var cc = c + dirs[d][1] * k;
            if (rr < 0 || cc < 0 || rr >= rows || cc >= cols || board[rr][cc] !== team) break;
            cells.push([rr, cc]);
          }
          if (cells.length === 4) return { team: team, cells: cells };
        }
      }
    }
    return null;
  }

  function connectDropRow(board, col) {
    for (var r = 5; r >= 0; r--) {
      if (!board[r][col]) return r;
    }
    return -1;
  }

  function matchOver(scores, need) {
    if (scores.red >= need) return "red";
    if (scores.green >= need) return "green";
    return null;
  }

  function higherScore(scores) {
    if (scores.red > scores.green) return "red";
    if (scores.green > scores.red) return "green";
    return "draw";
  }

  globalThis.GAMESDAY_RULES = {
    tttWinner: tttWinner,
    tttDraw: tttDraw,
    connectWinner: connectWinner,
    connectDropRow: connectDropRow,
    matchOver: matchOver,
    higherScore: higherScore
  };
})();
