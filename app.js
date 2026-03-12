// Chess Game Logic

class ChessGame {
    constructor() {
        this.board = [
            ["r", "n", "b", "q", "k", "b", "n", "r"],
            ["p", "p", "p", "p", "p", "p", "p", "p"],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            ["P", "P", "P", "P", "P", "P", "P", "P"],
            ["R", "N", "B", "Q", "K", "B", "N", "R"]
        ];
        
        this.pieceSymbols = {
            "K": "♔", "Q": "♕", "R": "♖", "B": "♗", "N": "♘", "P": "♙",
            "k": "♚", "q": "♛", "r": "♜", "b": "♝", "n": "♞", "p": "♟"
        };
        
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.gameStatus = 'playing';
        this.kingPositions = { white: [7, 4], black: [0, 4] };
        
        this.initializeBoard();
        this.attachEventListeners();
    }
    
    initializeBoard() {
        const chessboard = document.getElementById('chessboard');
        chessboard.innerHTML = '';
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const square = document.createElement('div');
                square.className = `chess-square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`;
                square.dataset.row = row;
                square.dataset.col = col;
                
                const piece = this.board[row][col];
                if (piece) {
                    const pieceElement = document.createElement('span');
                    pieceElement.className = `chess-piece ${this.isWhitePiece(piece) ? 'white' : 'black'}`;
                    pieceElement.textContent = this.pieceSymbols[piece];
                    square.appendChild(pieceElement);
                }
                
                chessboard.appendChild(square);
            }
        }
        
        this.updateGameStatus();
    }
    
    attachEventListeners() {
        document.getElementById('chessboard').addEventListener('click', (e) => {
            const square = e.target.closest('.chess-square');
            if (square) {
                this.handleSquareClick(square);
            }
        });
        
        document.getElementById('new-game').addEventListener('click', () => {
            this.resetGame();
        });
    }
    
    handleSquareClick(square) {
        if (this.gameStatus !== 'playing') return;
        
        const row = parseInt(square.dataset.row);
        const col = parseInt(square.dataset.col);
        
        if (this.selectedSquare) {
            if (this.selectedSquare.row === row && this.selectedSquare.col === col) {
                // Deselect current piece
                this.clearSelection();
                return;
            }
            
            // Try to move piece
            if (this.isValidMove(this.selectedSquare.row, this.selectedSquare.col, row, col)) {
                this.makeMove(this.selectedSquare.row, this.selectedSquare.col, row, col);
                this.clearSelection();
                this.switchTurn();
                this.updateGameStatus();
                return;
            } else {
                // Invalid move, try to select new piece if it belongs to current player
                this.clearSelection();
            }
        }
        
        // Select new piece
        const piece = this.board[row][col];
        if (piece && this.isPieceOwnedByCurrentPlayer(piece)) {
            this.selectPiece(row, col);
        }
    }
    
    selectPiece(row, col) {
        this.clearSelection();
        this.selectedSquare = { row, col };
        
        const square = document.querySelector(`[data-row="${row}"][data-col="${col}"]`);
        square.classList.add('selected');
        
        // Highlight valid moves
        this.highlightValidMoves(row, col);
    }
    
    clearSelection() {
        document.querySelectorAll('.chess-square').forEach(square => {
            square.classList.remove('selected', 'valid-move', 'has-piece');
        });
        this.selectedSquare = null;
    }
    
    highlightValidMoves(row, col) {
        const validMoves = this.getValidMoves(row, col);
        
        validMoves.forEach(move => {
            const square = document.querySelector(`[data-row="${move.row}"][data-col="${move.col}"]`);
            if (square) {
                square.classList.add('valid-move');
                
                if (this.board[move.row][move.col]) {
                    square.classList.add('has-piece');
                }
            }
        });
    }
    
    getValidMoves(row, col) {
        const piece = this.board[row][col];
        if (!piece) return [];
        
        let moves = [];
        
        switch (piece.toLowerCase()) {
            case 'p':
                moves = this.getPawnMoves(row, col);
                break;
            case 'r':
                moves = this.getRookMoves(row, col);
                break;
            case 'n':
                moves = this.getKnightMoves(row, col);
                break;
            case 'b':
                moves = this.getBishopMoves(row, col);
                break;
            case 'q':
                moves = this.getQueenMoves(row, col);
                break;
            case 'k':
                moves = this.getKingMoves(row, col);
                break;
        }
        
        // Filter out moves that would put own king in check
        return moves.filter(move => !this.wouldBeInCheck(row, col, move.row, move.col));
    }
    
    getPawnMoves(row, col) {
        const piece = this.board[row][col];
        const isWhite = this.isWhitePiece(piece);
        const direction = isWhite ? -1 : 1;
        const startRow = isWhite ? 6 : 1;
        const moves = [];
        
        // Forward move
        if (this.isValidPosition(row + direction, col) && !this.board[row + direction][col]) {
            moves.push({ row: row + direction, col });
            
            // Double move from starting position
            if (row === startRow && !this.board[row + 2 * direction][col]) {
                moves.push({ row: row + 2 * direction, col });
            }
        }
        
        // Diagonal captures
        for (let dc of [-1, 1]) {
            const newRow = row + direction;
            const newCol = col + dc;
            if (this.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (targetPiece && this.isWhitePiece(targetPiece) !== isWhite) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
        
        return moves;
    }
    
    getRookMoves(row, col) {
        const moves = [];
        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
        
        for (let [dr, dc] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dr * i;
                const newCol = col + dc * i;
                
                if (!this.isValidPosition(newRow, newCol)) break;
                
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece) {
                    moves.push({ row: newRow, col: newCol });
                } else {
                    if (this.isWhitePiece(this.board[row][col]) !== this.isWhitePiece(targetPiece)) {
                        moves.push({ row: newRow, col: newCol });
                    }
                    break;
                }
            }
        }
        
        return moves;
    }
    
    getBishopMoves(row, col) {
        const moves = [];
        const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
        
        for (let [dr, dc] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dr * i;
                const newCol = col + dc * i;
                
                if (!this.isValidPosition(newRow, newCol)) break;
                
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece) {
                    moves.push({ row: newRow, col: newCol });
                } else {
                    if (this.isWhitePiece(this.board[row][col]) !== this.isWhitePiece(targetPiece)) {
                        moves.push({ row: newRow, col: newCol });
                    }
                    break;
                }
            }
        }
        
        return moves;
    }
    
    getKnightMoves(row, col) {
        const moves = [];
        const knightMoves = [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];
        
        for (let [dr, dc] of knightMoves) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (this.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece || this.isWhitePiece(this.board[row][col]) !== this.isWhitePiece(targetPiece)) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
        
        return moves;
    }
    
    getQueenMoves(row, col) {
        return [...this.getRookMoves(row, col), ...this.getBishopMoves(row, col)];
    }
    
    getKingMoves(row, col) {
        const moves = [];
        const kingMoves = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        
        for (let [dr, dc] of kingMoves) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (this.isValidPosition(newRow, newCol)) {
                const targetPiece = this.board[newRow][newCol];
                if (!targetPiece || this.isWhitePiece(this.board[row][col]) !== this.isWhitePiece(targetPiece)) {
                    moves.push({ row: newRow, col: newCol });
                }
            }
        }
        
        return moves;
    }
    
    isValidMove(fromRow, fromCol, toRow, toCol) {
        if (!this.isValidPosition(toRow, toCol)) return false;
        
        const validMoves = this.getValidMoves(fromRow, fromCol);
        return validMoves.some(move => move.row === toRow && move.col === toCol);
    }
    
    makeMove(fromRow, fromCol, toRow, toCol) {
        const piece = this.board[fromRow][fromCol];
        
        // Update king position if moving king
        if (piece.toLowerCase() === 'k') {
            this.kingPositions[this.isWhitePiece(piece) ? 'white' : 'black'] = [toRow, toCol];
        }
        
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        
        this.updateBoardDisplay();
    }
    
    updateBoardDisplay() {
        const squares = document.querySelectorAll('.chess-square');
        
        squares.forEach(square => {
            const row = parseInt(square.dataset.row);
            const col = parseInt(square.dataset.col);
            const piece = this.board[row][col];
            
            square.innerHTML = '';
            square.classList.remove('in-check');
            
            if (piece) {
                const pieceElement = document.createElement('span');
                pieceElement.className = `chess-piece ${this.isWhitePiece(piece) ? 'white' : 'black'}`;
                pieceElement.textContent = this.pieceSymbols[piece];
                square.appendChild(pieceElement);
            }
        });
        
        // Highlight king if in check
        this.highlightCheck();
    }
    
    switchTurn() {
        this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
        const turnElement = document.getElementById('current-turn');
        if (turnElement) {
            turnElement.textContent = this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1);
        }
    }
    
    isInCheck(color) {
        const kingPos = this.kingPositions[color];
        if (!kingPos) return false;
        
        const opponentColor = color === 'white' ? 'black' : 'white';
        
        // Check if any opponent piece can attack the king
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && (this.isWhitePiece(piece) ? 'white' : 'black') === opponentColor) {
                    const moves = this.getPieceMoves(row, col, piece);
                    if (moves.some(move => move.row === kingPos[0] && move.col === kingPos[1])) {
                        return true;
                    }
                }
            }
        }
        
        return false;
    }
    
    getPieceMoves(row, col, piece) {
        // Get raw moves without check validation to avoid infinite recursion
        const originalPiece = this.board[row][col];
        let moves = [];
        
        switch (piece.toLowerCase()) {
            case 'p':
                moves = this.getPawnMovesRaw(row, col);
                break;
            case 'r':
                moves = this.getRookMovesRaw(row, col);
                break;
            case 'n':
                moves = this.getKnightMovesRaw(row, col);
                break;
            case 'b':
                moves = this.getBishopMovesRaw(row, col);
                break;
            case 'q':
                moves = [...this.getRookMovesRaw(row, col), ...this.getBishopMovesRaw(row, col)];
                break;
            case 'k':
                moves = this.getKingMovesRaw(row, col);
                break;
        }
        
        return moves;
    }
    
    getPawnMovesRaw(row, col) {
        const piece = this.board[row][col];
        const isWhite = this.isWhitePiece(piece);
        const direction = isWhite ? -1 : 1;
        const moves = [];
        
        // Forward move
        if (this.isValidPosition(row + direction, col) && !this.board[row + direction][col]) {
            moves.push({ row: row + direction, col });
        }
        
        // Diagonal captures
        for (let dc of [-1, 1]) {
            const newRow = row + direction;
            const newCol = col + dc;
            if (this.isValidPosition(newRow, newCol) && this.board[newRow][newCol]) {
                moves.push({ row: newRow, col: newCol });
            }
        }
        
        return moves;
    }
    
    getRookMovesRaw(row, col) {
        const moves = [];
        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
        
        for (let [dr, dc] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dr * i;
                const newCol = col + dc * i;
                
                if (!this.isValidPosition(newRow, newCol)) break;
                
                moves.push({ row: newRow, col: newCol });
                
                if (this.board[newRow][newCol]) break;
            }
        }
        
        return moves;
    }
    
    getBishopMovesRaw(row, col) {
        const moves = [];
        const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
        
        for (let [dr, dc] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dr * i;
                const newCol = col + dc * i;
                
                if (!this.isValidPosition(newRow, newCol)) break;
                
                moves.push({ row: newRow, col: newCol });
                
                if (this.board[newRow][newCol]) break;
            }
        }
        
        return moves;
    }
    
    getKnightMovesRaw(row, col) {
        const moves = [];
        const knightMoves = [[2, 1], [2, -1], [-2, 1], [-2, -1], [1, 2], [1, -2], [-1, 2], [-1, -2]];
        
        for (let [dr, dc] of knightMoves) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (this.isValidPosition(newRow, newCol)) {
                moves.push({ row: newRow, col: newCol });
            }
        }
        
        return moves;
    }
    
    getKingMovesRaw(row, col) {
        const moves = [];
        const kingMoves = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        
        for (let [dr, dc] of kingMoves) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (this.isValidPosition(newRow, newCol)) {
                moves.push({ row: newRow, col: newCol });
            }
        }
        
        return moves;
    }
    
    wouldBeInCheck(fromRow, fromCol, toRow, toCol) {
        // Simulate move
        const originalPiece = this.board[toRow][toCol];
        const movingPiece = this.board[fromRow][fromCol];
        const color = this.isWhitePiece(movingPiece) ? 'white' : 'black';
        
        this.board[toRow][toCol] = movingPiece;
        this.board[fromRow][fromCol] = null;
        
        // Update king position temporarily if moving king
        let originalKingPos;
        if (movingPiece.toLowerCase() === 'k') {
            originalKingPos = [...this.kingPositions[color]];
            this.kingPositions[color] = [toRow, toCol];
        }
        
        const inCheck = this.isInCheck(color);
        
        // Restore board
        this.board[fromRow][fromCol] = movingPiece;
        this.board[toRow][toCol] = originalPiece;
        
        // Restore king position
        if (originalKingPos) {
            this.kingPositions[color] = originalKingPos;
        }
        
        return inCheck;
    }
    
    hasValidMoves(color) {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && (this.isWhitePiece(piece) ? 'white' : 'black') === color) {
                    if (this.getValidMoves(row, col).length > 0) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
    
    updateGameStatus() {
        const inCheck = this.isInCheck(this.currentPlayer);
        const hasValidMoves = this.hasValidMoves(this.currentPlayer);
        const statusElement = document.getElementById('game-status');
        
        if (inCheck && !hasValidMoves) {
            this.gameStatus = 'checkmate';
            statusElement.textContent = `Checkmate! ${this.currentPlayer === 'white' ? 'Black' : 'White'} wins`;
            statusElement.className = 'status status--checkmate';
        } else if (!hasValidMoves) {
            this.gameStatus = 'stalemate';
            statusElement.textContent = 'Stalemate!';
            statusElement.className = 'status status--info';
        } else if (inCheck) {
            this.gameStatus = 'check';
            statusElement.textContent = 'Check!';
            statusElement.className = 'status status--check';
        } else {
            this.gameStatus = 'playing';
            statusElement.textContent = 'Game in Progress';
            statusElement.className = 'status status--info';
        }
    }
    
    highlightCheck() {
        if (this.isInCheck(this.currentPlayer)) {
            const kingPos = this.kingPositions[this.currentPlayer];
            const kingSquare = document.querySelector(`[data-row="${kingPos[0]}"][data-col="${kingPos[1]}"]`);
            if (kingSquare) {
                kingSquare.classList.add('in-check');
            }
        }
    }
    
    resetGame() {
        this.board = [
            ["r", "n", "b", "q", "k", "b", "n", "r"],
            ["p", "p", "p", "p", "p", "p", "p", "p"],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            ["P", "P", "P", "P", "P", "P", "P", "P"],
            ["R", "N", "B", "Q", "K", "B", "N", "R"]
        ];
        
        this.currentPlayer = 'white';
        this.selectedSquare = null;
        this.gameStatus = 'playing';
        this.kingPositions = { white: [7, 4], black: [0, 4] };
        
        const turnElement = document.getElementById('current-turn');
        if (turnElement) {
            turnElement.textContent = 'White';
        }
        
        this.initializeBoard();
    }
    
    isWhitePiece(piece) {
        return piece && piece === piece.toUpperCase();
    }
    
    isPieceOwnedByCurrentPlayer(piece) {
        const isWhite = this.isWhitePiece(piece);
        return (this.currentPlayer === 'white' && isWhite) || (this.currentPlayer === 'black' && !isWhite);
    }
    
    isValidPosition(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }
}

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ChessGame();
});