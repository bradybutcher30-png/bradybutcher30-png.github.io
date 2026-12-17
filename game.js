const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreDisplay = document.getElementById("score");
const livesDisplay = document.getElementById("lives");
const startBtn = document.getElementById("startBtn");
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");
const statusMessage = document.getElementById("statusMessage");

let player = {
  x: 185,
  y: 90,
  width: 30,
  height: 30,
  speed: 25
};

let obstacles = [];
let score = 0;
let lives = 3;
let gameRunning = false;
let frameCount = 0;
let animationId;


function movePlayer(direction) {
  if (!gameRunning) return;

  if (direction === "left" && player.x > 10) {
    player.x = player.x - player.speed;
  } else if (direction === "right" && player.x < canvas.width - player.width - 10) {
    player.x = player.x + player.speed;
  }
}

document.addEventListener("keydown", function (event) {
  if (event.key === "ArrowLeft") {
    movePlayer("left");
  } else if (event.key === "ArrowRight") {
    movePlayer("right");
  }
});

leftBtn.addEventListener("click", function () {
  movePlayer("left");
});
rightBtn.addEventListener("click", function () {
  movePlayer("right");
});


function addObstacle() {

  let type = Math.random() < 0.25 ? "flag" : "tree";
  let randomX = Math.floor(Math.random() * (canvas.width - 40)) + 10;

  let newObstacle = {
    x: randomX,
    y: canvas.height, 
    size: 30,
    speed: 3,
    type: type
  };

  obstacles.push(newObstacle);
}


function drawPlayer() {
  ctx.fillStyle = "#d9381e";
  ctx.fillRect(player.x, player.y, player.width, player.height);


  ctx.fillStyle = "#222222";
  ctx.fillRect(player.x + 4, player.y + player.height, 6, 12);
  ctx.fillRect(player.x + player.width - 10, player.y + player.height, 6, 12);
}

function drawObstacle(obs) {
  if (obs.type === "tree") {
    
    ctx.fillStyle = "#1b6b3a";
    ctx.beginPath();
    ctx.moveTo(obs.x + obs.size / 2, obs.y);
    ctx.lineTo(obs.x, obs.y + obs.size);
    ctx.lineTo(obs.x + obs.size, obs.y + obs.size);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = "#f4b400";
    ctx.beginPath();
    ctx.arc(obs.x + obs.size / 2, obs.y + obs.size / 2, obs.size / 2, 0, Math.PI * 2);
    ctx.fill();
  }
}


function isTouching(a, b) {
  return (
    a.x < b.x + b.size &&
    a.x + a.width > b.x &&
    a.y < b.y + b.size &&
    a.y + a.height > b.y
  );
}

function updateGame() {
  if (!gameRunning) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  frameCount = frameCount + 1;
  if (frameCount % 45 === 0) {
    addObstacle();
  }


  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obs = obstacles[i];

    obs.y = obs.y - obs.speed;
    drawObstacle(obs);

    if (isTouching(player, obs)) {
      if (obs.type === "flag") {
        score = score + 25;
        statusMessage.textContent = "Nice! +25 bonus flag!";
      } else {
        lives = lives - 1;
        statusMessage.textContent = "Ouch! You hit a tree!";
      }

      obstacles.splice(i, 1);
      scoreDisplay.textContent = score;
      livesDisplay.textContent = lives;
    } else if (obs.y + obs.size < 0) {
    
      if (obs.type === "tree") {
        score = score + 10;
        scoreDisplay.textContent = score;
      }
      obstacles.splice(i, 1);
    }
  }

 
  drawPlayer();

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