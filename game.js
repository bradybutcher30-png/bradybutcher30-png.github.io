// 1. Grab the HTML elements we need
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");
const startBtn = document.getElementById("startBtn");
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");
const statusMessage = document.getElementById("statusMessage");

// 2. Player object (groups related values together)
let player = {
  x: 185,
  y: 90,
  width: 30,
  height: 30,
  speed: 25
};

// 3. Game state variables
let obstacles = []; // Array that holds trees and flags
let score = 0;
let lives = 3;
let gameRunning = false;
let frameCount = 0;
let animationId;

// 4. Move player left or right (keeps them inside the canvas)
function movePlayer(direction) {
  if (!gameRunning) return;

  if (direction === "left" && player.x > 10) {
    player.x = player.x - player.speed;
  } else if (direction === "right" && player.x < canvas.width - player.width - 10) {
    player.x = player.x + player.speed;
  }
}

// Listen for keyboard arrow keys
document.addEventListener("keydown", function (event) {
  if (event.key === "ArrowLeft") {
    movePlayer("left");
  } else if (event.key === "ArrowRight") {
    movePlayer("right");
  }
});

// Listen for on-screen buttons
leftBtn.addEventListener("click", function () {
  movePlayer("left");
});
rightBtn.addEventListener("click", function () {
  movePlayer("right");
});

// 5. Add a new tree or gold flag to the obstacles array
function addObstacle() {
  // 25% chance to spawn a bonus flag, 75% chance to spawn a tree
  let type = Math.random() < 0.25 ? "flag" : "tree";
  let randomX = Math.floor(Math.random() * (canvas.width - 40)) + 10;

  let newObstacle = {
    x: randomX,
    y: canvas.height, // Start at the bottom
    size: 30,
    speed: 3,
    type: type
  };

  obstacles.push(newObstacle);
}

// 6. Draw the skier on the canvas
function drawPlayer() {
  ctx.fillStyle = "#d9381e"; // Red jacket
  ctx.fillRect(player.x, player.y, player.width, player.height);

  // Skis
  ctx.fillStyle = "#222222";
  ctx.fillRect(player.x + 4, player.y + player.height, 6, 12);
  ctx.fillRect(player.x + player.width - 10, player.y + player.height, 6, 12);
}

// 7. Function with a parameter to draw a single obstacle
function drawObstacle(obs) {
  if (obs.type === "tree") {
    // Draw a green pine tree triangle
    ctx.fillStyle = "#1b6b3a";
    ctx.beginPath();
    ctx.moveTo(obs.x + obs.size / 2, obs.y);
    ctx.lineTo(obs.x, obs.y + obs.size);
    ctx.lineTo(obs.x + obs.size, obs.y + obs.size);
    ctx.closePath();
    ctx.fill();
  } else {
    // Draw a gold bonus flag circle
    ctx.fillStyle = "#f4b400";
    ctx.beginPath();
    ctx.arc(obs.x + obs.size / 2, obs.y + obs.size / 2, obs.size / 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

// 8. Check if the player touches an obstacle
function isTouching(a, b) {
  return (
    a.x < b.x + b.size &&
    a.x + a.width > b.x &&
    a.y < b.y + b.size &&
    a.y + a.height > b.y
  );
}

// 9. Main game loop (runs over and over while playing)
function updateGame() {
  if (!gameRunning) return;

  // Clear the screen with snowy white background
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Spawn a new obstacle every 45 frames
  frameCount = frameCount + 1;
  if (frameCount % 45 === 0) {
    addObstacle();
  }

  // Loop through all obstacles in the array
  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obs = obstacles[i];

    // Move obstacle upward toward the skier
    obs.y = obs.y - obs.speed;
    drawObstacle(obs);

    // Check for collision
    if (isTouching(player, obs)) {
      if (obs.type === "flag") {
        score = score + 25;
        statusMessage.textContent = "Nice! +25 bonus flag!";
      } else {
        lives = lives - 1;
        statusMessage.textContent = "Ouch! You hit a tree!";
      }
      // Remove the obstacle after hitting it
      obstacles.splice(i, 1);
      scoreDisplay.textContent = score;
      livesDisplay.textContent = lives;
    } else if (obs.y + obs.size < 0) {
      // Remove obstacle that went off the top and reward points for dodging trees
      if (obs.type === "tree") {
        score = score + 10;
        scoreDisplay.textContent = score;
      }
      obstacles.splice(i, 1);
    }
  }

  // Draw the skier
  drawPlayer();

  // Check if player ran out of lives
  if (lives <= 0) {
    gameRunning = false;
    statusMessage.textContent = "Game Over! Final Score: " + score + ". Press Start Game to play again.";
    startBtn.textContent = "Play Again";
    return;
  }
  animationId = requestAnimationFrame(updateGame);
}

startBtn.addEventListener("click", function () {
  cancelAnimationFrame(animationId);
  player.x = 185;
  obstacles = [];
  score = 0;
  lives = 3;
  frameCount = 0;
  gameRunning = true;

  scoreDisplay.textContent = score;
  livesDisplay.textContent = lives;
  statusMessage.textContent = "Dodge the trees and grab the gold flags!";
  startBtn.textContent = "Restart";

  updateGame();
});