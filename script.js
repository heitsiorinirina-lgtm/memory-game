// ============= SEQUENCE MEMORY GAME =============
class SequenceMemoryGame {
  constructor() {
    this.sequence = [];
    this.playerSequence = [];
    this.level = 1;
    this.score = 0;
    this.gameActive = false;
    this.colors = ["red", "green", "blue", "yellow"];
    this.speed = 600;
    this.init();
  }

  init() {
    this.startBtn = document.getElementById("sequence-start");
    this.resetBtn = document.getElementById("sequence-reset");
    this.levelDisplay = document.getElementById("sequence-level");
    this.scoreDisplay = document.getElementById("sequence-score");

    this.buttons = {};
    this.colors.forEach((color) => {
      this.buttons[color] = document.getElementById(color);
      this.buttons[color].addEventListener("click", () =>
        this.handleColorClick(color),
      );
    });

    this.startBtn.addEventListener("click", () => this.startGame());
    this.resetBtn.addEventListener("click", () => this.resetGame());
  }

  startGame() {
    this.sequence = [];
    this.playerSequence = [];
    this.level = 1;
    this.score = 0;
    this.gameActive = true;
    this.speed = 600;

    this.startBtn.style.display = "none";
    this.resetBtn.style.display = "block";

    this.updateDisplay();
    this.nextLevel();
  }

  nextLevel() {
    this.playerSequence = [];
    const randomColor = this.colors[Math.floor(Math.random() * 4)];
    this.sequence.push(randomColor);

    setTimeout(() => this.playSequence(), 500);
  }

  playSequence() {
    let delay = 0;
    this.gameActive = false;

    this.sequence.forEach((color, index) => {
      setTimeout(() => {
        this.activateColor(color);
      }, delay);
      delay += this.speed + 200;
    });

    setTimeout(() => {
      this.gameActive = true;
    }, delay);
  }

  activateColor(color) {
    const button = this.buttons[color];
    button.classList.add("active");

    setTimeout(() => {
      button.classList.remove("active");
    }, this.speed);
  }

  handleColorClick(color) {
    if (!this.gameActive) return;

    this.activateColor(color);
    this.playerSequence.push(color);

    const index = this.playerSequence.length - 1;

    if (this.playerSequence[index] !== this.sequence[index]) {
      this.gameOver();
      return;
    }

    if (this.playerSequence.length === this.sequence.length) {
      this.level++;
      this.score += this.level * 10;
      this.speed = Math.max(300, this.speed - 30);
      this.updateDisplay();

      setTimeout(() => this.nextLevel(), 1000);
    }
  }

  gameOver() {
    this.gameActive = false;
    alert(
      `Game Over! You reached level ${this.level} with a score of ${this.score}!`,
    );
    this.resetGame();
  }

  resetGame() {
    this.sequence = [];
    this.playerSequence = [];
    this.level = 1;
    this.score = 0;
    this.gameActive = false;
    this.speed = 600;

    this.startBtn.style.display = "block";
    this.resetBtn.style.display = "none";

    this.updateDisplay();
  }

  updateDisplay() {
    this.levelDisplay.textContent = this.level;
    this.scoreDisplay.textContent = this.score;
  }
}

// ============= NUMBER MEMORY GAME =============
class NumberMemoryGame {
  constructor() {
    this.grid = null;
    this.cards = [];
    this.flipped = [];
    this.matched = [];
    this.gridSize = 4;
    this.moves = 0;
    this.pairs = 0;
    this.startTime = null;
    this.timerInterval = null;
    this.gameActive = false;
    this.init();
  }

  init() {
    this.startBtn = document.getElementById("number-start");
    this.resetBtn = document.getElementById("number-reset");
    this.gridElement = document.getElementById("number-memory-grid");
    this.movesDisplay = document.getElementById("number-moves");
    this.pairsDisplay = document.getElementById("number-pairs");
    this.timeDisplay = document.getElementById("number-time");

    document
      .getElementById("number-easy")
      .addEventListener("click", () => this.setDifficulty(3));
    document
      .getElementById("number-medium")
      .addEventListener("click", () => this.setDifficulty(4));
    document
      .getElementById("number-hard")
      .addEventListener("click", () => this.setDifficulty(5));

    this.startBtn.addEventListener("click", () => this.startGame());
    this.resetBtn.addEventListener("click", () => this.resetGame());
  }

  setDifficulty(size) {
    this.gridSize = size;
    document
      .querySelectorAll("#number-easy, #number-medium, #number-hard")
      .forEach((btn) => {
        btn.classList.remove("is-primary");
      });
    if (size === 3)
      document.getElementById("number-easy").classList.add("is-primary");
    else if (size === 4)
      document.getElementById("number-medium").classList.add("is-primary");
    else document.getElementById("number-hard").classList.add("is-primary");
  }

  startGame() {
    this.cards = [];
    this.flipped = [];
    this.matched = [];
    this.moves = 0;
    this.pairs = 0;
    this.gameActive = true;

    this.startBtn.style.display = "none";
    this.resetBtn.style.display = "block";

    this.createGrid();
    this.startTimer();
  }

  createGrid() {
    const totalCards = this.gridSize * this.gridSize;
    const pairs = totalCards / 2;

    // Create pairs of numbers
    for (let i = 1; i <= pairs; i++) {
      this.cards.push(i, i);
    }

    // Shuffle array
    this.cards = this.cards.sort(() => Math.random() - 0.5);

    this.gridElement.innerHTML = "";
    this.gridElement.className = `memory-grid grid-${this.gridSize}x${this.gridSize}`;

    this.cards.forEach((number, index) => {
      const card = document.createElement("div");
      card.className = "memory-card";
      card.textContent = "?";
      card.dataset.index = index;
      card.dataset.number = number;
      card.addEventListener("click", () => this.flipCard(card));
      this.gridElement.appendChild(card);
    });
  }

  flipCard(card) {
    if (
      !this.gameActive ||
      this.flipped.length > 1 ||
      card.classList.contains("matched")
    )
      return;

    card.classList.add("flipped");
    card.textContent = card.dataset.number;
    this.flipped.push(card);

    if (this.flipped.length === 2) {
      this.moves++;
      this.movesDisplay.textContent = this.moves;
      this.checkMatch();
    }
  }

  checkMatch() {
    const [card1, card2] = this.flipped;

    if (card1.dataset.number === card2.dataset.number) {
      setTimeout(() => {
        card1.classList.add("matched");
        card2.classList.add("matched");
        this.pairs++;
        this.pairsDisplay.textContent = this.pairs;
        this.flipped = [];

        if (this.pairs === (this.gridSize * this.gridSize) / 2) {
          this.gameWon();
        }
      }, 500);
    } else {
      setTimeout(() => {
        card1.classList.remove("flipped");
        card2.classList.remove("flipped");
        card1.textContent = "?";
        card2.textContent = "?";
        this.flipped = [];
      }, 1000);
    }
  }

  startTimer() {
    this.startTime = Date.now();
    this.timerInterval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
      this.timeDisplay.textContent = elapsed + "s";
    }, 100);
  }

  gameWon() {
    this.gameActive = false;
    clearInterval(this.timerInterval);
    const time = this.timeDisplay.textContent;
    alert(
      `Congratulations! You completed the game in ${this.moves} moves and ${time}!`,
    );
    this.resetGame();
  }

  resetGame() {
    this.cards = [];
    this.flipped = [];
    this.matched = [];
    this.moves = 0;
    this.pairs = 0;
    this.gameActive = false;

    clearInterval(this.timerInterval);
    this.startBtn.style.display = "block";
    this.resetBtn.style.display = "none";
    this.gridElement.innerHTML = "";
    this.movesDisplay.textContent = "0";
    this.pairsDisplay.textContent = "0";
    this.timeDisplay.textContent = "0s";
  }
}

// ============= SPACE MEMORY GAME =============
class SpaceMemoryGame {
  constructor() {
    this.pattern = [];
    this.playerPattern = [];
    this.level = 1;
    this.score = 0;
    this.gameActive = false;
    this.tiles = [];
    this.found = 0;
    this.speed = 800;
    this.init();
  }

  init() {
    this.startBtn = document.getElementById("space-start");
    this.resetBtn = document.getElementById("space-reset");
    this.gridElement = document.getElementById("space-memory-grid");
    this.levelDisplay = document.getElementById("space-level");
    this.scoreDisplay = document.getElementById("space-score");
    this.foundDisplay = document.getElementById("space-found");
    this.totalDisplay = document.getElementById("space-total");

    this.startBtn.addEventListener("click", () => this.startGame());
    this.resetBtn.addEventListener("click", () => this.resetGame());
  }

  startGame() {
    this.pattern = [];
    this.playerPattern = [];
    this.level = 1;
    this.score = 0;
    this.found = 0;
    this.gameActive = true;
    this.speed = 800;

    this.startBtn.style.display = "none";
    this.resetBtn.style.display = "block";

    this.createGrid();
    this.nextLevel();
  }

  createGrid() {
    this.gridElement.innerHTML = "";
    this.tiles = [];

    for (let i = 0; i < 12; i++) {
      const tile = document.createElement("div");
      tile.className = "space-tile";
      tile.dataset.index = i;
      tile.addEventListener("click", () => this.handleTileClick(i));
      this.gridElement.appendChild(tile);
      this.tiles.push(tile);
    }
  }

  nextLevel() {
    this.playerPattern = [];
    this.found = 0;

    // Add new tiles to pattern
    const numTilesThisLevel = Math.min(2 + this.level, 4);

    for (let i = 0; i < numTilesThisLevel; i++) {
      const randomIndex = Math.floor(Math.random() * this.tiles.length);
      this.pattern.push(randomIndex);
    }

    this.totalDisplay.textContent = this.pattern.length;
    this.updateDisplay();

    setTimeout(() => this.playPattern(), 500);
  }

  playPattern() {
    this.gameActive = false;
    let delay = 0;

    this.pattern.forEach((index) => {
      setTimeout(() => {
        this.activateTile(index);
      }, delay);
      delay += this.speed + 300;
    });

    setTimeout(() => {
      this.gameActive = true;
    }, delay);
  }

  activateTile(index) {
    const tile = this.tiles[index];
    tile.classList.add("active");

    setTimeout(() => {
      tile.classList.remove("active");
    }, this.speed);
  }

  handleTileClick(index) {
    if (!this.gameActive) return;

    this.activateTile(index);
    this.playerPattern.push(index);

    const currentIndex = this.playerPattern.length - 1;

    if (this.playerPattern[currentIndex] !== this.pattern[currentIndex]) {
      this.gameOver();
      return;
    }

    if (this.playerPattern[currentIndex] === this.pattern[currentIndex]) {
      this.found++;
      this.foundDisplay.textContent = this.found;
    }

    if (this.playerPattern.length === this.pattern.length) {
      this.level++;
      this.score += this.level * 15;
      this.speed = Math.max(400, this.speed - 50);

      setTimeout(() => this.nextLevel(), 1000);
    }
  }

  gameOver() {
    this.gameActive = false;
    alert(
      `Game Over! You reached level ${this.level} with a score of ${this.score}!`,
    );
    this.resetGame();
  }

  resetGame() {
    this.pattern = [];
    this.playerPattern = [];
    this.level = 1;
    this.score = 0;
    this.found = 0;
    this.gameActive = false;
    this.speed = 800;

    this.startBtn.style.display = "block";
    this.resetBtn.style.display = "none";

    this.updateDisplay();
    this.gridElement.innerHTML = "";
    this.tiles = [];
  }

  updateDisplay() {
    this.levelDisplay.textContent = this.level;
    this.scoreDisplay.textContent = this.score;
  }
}

// ============= INITIALIZE GAMES =============
document.addEventListener("DOMContentLoaded", () => {
  new SequenceMemoryGame();
  new NumberMemoryGame();
  new SpaceMemoryGame();
});
