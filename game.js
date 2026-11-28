const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const gameHud = document.getElementById("gameHud");
const menuMessage = document.getElementById("menuMessage");
const scoreLabel = document.getElementById("score");
const coinsLabel = document.getElementById("coins");
const finalScore = document.getElementById("finalScore");

const keys = new Set();
const obstacles = [];
const coins = [];
const player = { x: 0, y: 0, width: 42, height: 58, speed: 300, velocityY: 0 };

const gravity = 1100;
let isPlaying = false;
let lastTime = 0;
let distance = 0;
let coinCount = 0;
let scrollSpeed = 190;
let obstacleTimer = 0;
let coinTimer = 0;
let sceneryOffset = 0;

function resizeCanvas() {
    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * pixelRatio;
    canvas.height = window.innerHeight * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    if (isPlaying) keepPlayerInsideCanvas();
    else drawLandscape();
}

function getCanvasSize() {
    return { width: window.innerWidth, height: window.innerHeight };
}

function drawLandscape() {
    const { width, height } = getCanvasSize();
    const sky = context.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#83c7cc");
    sky.addColorStop(0.65, "#f2c58d");
    sky.addColorStop(1, "#e29c6d");
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);

    context.fillStyle = "#ffe1a0";
    context.beginPath();
    context.arc(width * 0.78, height * 0.22, Math.min(width, height) * 0.09, 0, Math.PI * 2);
    context.fill();

    const cloudY = (height * 0.2 + sceneryOffset) % (height + 100) - 50;
    drawCloud(width * 0.17, cloudY, 1);
    drawCloud(width * 0.52, (cloudY + height * 0.55) % (height + 100) - 50, 0.7);

    context.fillStyle = "#6e9b71";
    context.beginPath();
    context.moveTo(0, height * 0.67);
    context.lineTo(width * 0.2, height * 0.48);
    context.lineTo(width * 0.38, height * 0.67);
    context.lineTo(width * 0.6, height * 0.43);
    context.lineTo(width, height * 0.66);
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.closePath();
    context.fill();

    context.fillStyle = "#4e785f";
    context.beginPath();
    context.moveTo(0, height * 0.78);
    context.lineTo(width * 0.3, height * 0.62);
    context.lineTo(width * 0.56, height * 0.77);
    context.lineTo(width * 0.82, height * 0.58);
    context.lineTo(width, height * 0.73);
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.closePath();
    context.fill();
}

function drawCloud(x, y, scale) {
    context.save();
    context.translate(x, y);
    context.scale(scale, scale);
    context.fillStyle = "rgba(255, 247, 220, 0.85)";
    context.beginPath();
    context.arc(0, 16, 22, 0, Math.PI * 2);
    context.arc(25, 4, 30, 0, Math.PI * 2);
    context.arc(57, 16, 20, 0, Math.PI * 2);
    context.fill();
    context.restore();
}

function drawPlayer() {
    context.save();
    context.translate(player.x, player.y);
    context.fillStyle = "#fff6d5";
    context.strokeStyle = "#38273b";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(4, 4);
    context.lineTo(player.width - 4, 4);
    context.lineTo(player.width - 4, player.height - 4);
    context.lineTo(4, player.height - 4);
    context.closePath();
    context.fill();
    context.stroke();

    context.fillStyle = "#a55048";
    context.fillRect(4, 4, player.width - 8, 14);
    context.strokeRect(4, 4, player.width - 8, 14);
    context.fillStyle = "#38273b";
    context.beginPath();
    context.arc(15, 31, 3, 0, Math.PI * 2);
    context.arc(28, 31, 3, 0, Math.PI * 2);
    context.fill();
    context.restore();
}

function drawObjects() {
    context.lineWidth = 3;
    obstacles.forEach((item) => {
        context.fillStyle = "#a55048";
        context.strokeStyle = "#38273b";
        context.fillRect(item.x, item.y, item.width, item.height);
        context.strokeRect(item.x, item.y, item.width, item.height);
        context.fillStyle = "#e7b66c";
        context.fillRect(item.x + 8, item.y + 8, item.width - 16, 5);
    });

    coins.forEach((coin) => {
        context.fillStyle = "#ffe1a0";
        context.strokeStyle = "#a55048";
        context.beginPath();
        context.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
        context.fill();
        context.stroke();
        context.fillStyle = "#fff8df";
        context.fillRect(coin.x - 2, coin.y - coin.radius + 5, 4, coin.radius);
    });
}

function keepPlayerInsideCanvas() {
    const { width } = getCanvasSize();
    player.x = Math.max(0, Math.min(player.x, width - player.width));
}

function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x &&
        a.y < b.y + b.height && a.y + a.height > b.y;
}

function spawnObstacle(width) {
    const obstacleWidth = 55 + Math.random() * Math.min(45, width * 0.2);
    obstacles.push({
        x: 12 + Math.random() * Math.max(0, width - obstacleWidth - 24),
        y: -50,
        width: obstacleWidth,
        height: 34 + Math.random() * 22
    });
}

function spawnCoin(width) {
    coins.push({ x: 20 + Math.random() * Math.max(0, width - 40), y: -20, radius: 11 });
}

function update(deltaTime) {
    const { width, height } = getCanvasSize();
    let horizontal = 0;
    if (keys.has("ArrowLeft") || keys.has("a")) horizontal--;
    if (keys.has("ArrowRight") || keys.has("d")) horizontal++;

    player.x += horizontal * player.speed * deltaTime;
    player.velocityY += gravity * deltaTime;
    player.y += player.velocityY * deltaTime;
    keepPlayerInsideCanvas();

    scrollSpeed = Math.min(360, scrollSpeed + deltaTime * 5);
    distance += scrollSpeed * deltaTime / 10;
    sceneryOffset = (sceneryOffset + scrollSpeed * deltaTime * 0.2) % (height + 100);
    obstacleTimer += deltaTime;
    coinTimer += deltaTime;
    if (obstacleTimer > 1.15) {
        spawnObstacle(width);
        obstacleTimer = 0;
    }
    if (coinTimer > 0.7) {
        spawnCoin(width);
        coinTimer = 0;
    }

    obstacles.forEach((item) => { item.y += scrollSpeed * deltaTime; });
    coins.forEach((coin) => { coin.y += scrollSpeed * deltaTime; });
    obstacles.splice(0, obstacles.findIndex((item) => item.y > height) + 1);
    coins.splice(0, coins.findIndex((coin) => coin.y > height) + 1);

    const playerBox = { x: player.x + 4, y: player.y + 4, width: player.width - 8, height: player.height - 8 };
    if (player.y + player.height > height || obstacles.some((item) => overlaps(playerBox, item))) {
        endGame();
        return;
    }

    for (let i = coins.length - 1; i >= 0; i--) {
        const coin = coins[i];
        const nearestX = Math.max(playerBox.x, Math.min(coin.x, playerBox.x + playerBox.width));
        const nearestY = Math.max(playerBox.y, Math.min(coin.y, playerBox.y + playerBox.height));
        if (Math.hypot(coin.x - nearestX, coin.y - nearestY) < coin.radius) {
            coins.splice(i, 1);
            coinCount++;
        }
    }

    scoreLabel.textContent = `Pontos: ${Math.floor(distance) + coinCount * 25}`;
    coinsLabel.textContent = `Moedas: ${coinCount}`;
}

function gameLoop(timestamp) {
    const deltaTime = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    if (isPlaying) {
        update(deltaTime);
        drawLandscape();
        drawObjects();
        drawPlayer();
    }
    requestAnimationFrame(gameLoop);
}

function startGame() {
    const { width, height } = getCanvasSize();
    player.x = (width - player.width) / 2;
    player.y = height * 0.58;
    player.velocityY = -420;
    distance = 0;
    coinCount = 0;
    scrollSpeed = 190;
    obstacleTimer = 0;
    coinTimer = 0;
    obstacles.length = 0;
    coins.length = 0;
    scoreLabel.textContent = "Pontos: 0";
    coinsLabel.textContent = "Moedas: 0";
    isPlaying = true;
    startScreen.hidden = true;
    gameOverScreen.hidden = true;
    gameHud.hidden = false;
}

function endGame() {
    isPlaying = false;
    gameHud.hidden = true;
    finalScore.textContent = `Pontuação: ${Math.floor(distance) + coinCount * 25} · Moedas: ${coinCount}`;
    gameOverScreen.hidden = false;
}

function returnToMenu() {
    isPlaying = false;
    gameHud.hidden = true;
    gameOverScreen.hidden = true;
    startScreen.hidden = false;
    menuMessage.textContent = "";
    drawLandscape();
}

document.getElementById("playButton").addEventListener("click", startGame);
document.getElementById("backButton").addEventListener("click", returnToMenu);
document.getElementById("restartButton").addEventListener("click", startGame);
document.getElementById("menuButton").addEventListener("click", returnToMenu);
document.getElementById("howToPlayButton").addEventListener("click", () => {
    menuMessage.textContent = "A/D ou ←/→ para mover; W, ↑ ou Espaço para saltar.";
});
document.getElementById("optionsButton").addEventListener("click", () => {
    menuMessage.textContent = "Opções estarão disponíveis em breve.";
});

window.addEventListener("keydown", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(key)) event.preventDefault();
    if (isPlaying && !event.repeat && (["ArrowUp", "w", " "].includes(key) || event.code === "Space")) {
        player.velocityY = -460;
    }
    keys.add(key);
});
window.addEventListener("keyup", (event) => {
    keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key);
});
window.addEventListener("blur", () => keys.clear());
window.addEventListener("resize", resizeCanvas);

resizeCanvas();
requestAnimationFrame(gameLoop);
