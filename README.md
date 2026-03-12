# Chess Game

A lightweight browser-based chess game built with plain HTML, CSS, and JavaScript.

## Overview

This project renders an interactive chessboard in the browser and lets two players play locally on the same device. The UI shows:

- the current turn
- game status updates
- valid move highlights
- check, checkmate, and stalemate states
- a one-click new game reset

## Tech Stack

- `index.html` for the page structure
- `style.css` for layout, board styling, and responsive behavior
- `app.js` for chess rules, move validation, and game state management

No build step or dependencies are required.

## Running the Project

Because this is a static frontend app, you can run it in either of these ways:

1. Open `index.html` directly in a browser.
2. Or serve the folder with any simple static server.

Example using Python:

```bash
python -m http.server
```

Then open `http://localhost:8000`.

## Gameplay

1. Click a piece belonging to the current player.
2. Valid destination squares will be highlighted.
3. Click a highlighted square to make the move.
4. Use the `New Game` button to reset the board.

## Implemented Rules

- Standard starting position
- Turn-based play for white and black
- Legal movement for pawns, rooks, knights, bishops, queens, and kings
- Capture rules
- Prevention of moves that leave your own king in check
- Check detection
- Checkmate detection
- Stalemate detection

## Current Limitations

The game does not currently implement some advanced chess rules:

- castling
- en passant
- pawn promotion
- draw by repetition
- fifty-move rule
- move history or undo
- AI opponent or online multiplayer

## Project Structure

```text
CHESS/
|-- index.html
|-- style.css
|-- app.js
|-- README.md
```

### Developer : Rishabh Modi

### CONTACT US : Rishabhpb26@gmail.com
