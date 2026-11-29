const canvas = document.getElementById("meuCanvas");
const ctx = canvas.getContext("2d");
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const gameHud = document.getElementById("gameHud");
const menuMessage = document.getElementById("menuMessage");
const scoreLabel = document.getElementById("score");
const coinsLabel = document.getElementById("coins");
const finalScore = document.getElementById("finalScore");
const doubleJumpChargesLabel = document.getElementById("doubleJumpCharges");
const rankingScreen = document.getElementById("rankingScreen");
const rankingList = document.getElementById("rankingList");

const keys = new Set();
const platforms = [];
const birds = [];
const coins = [];
const player = { x: 0, y: 0, width: 42, height: 58, speed: 300, velocityY: 0, platform: null, jumpKey: null };

const gravity = 1250;
const platformGap = 88;
let isPlaying = false;
let lastTime = 0;
let distance = 0;
let coinCount = 0;
let doubleJumpCharges = 0;
let scrollSpeed = 75;
let platformTimer = 0;
let platformRow = 0;
let birdTimer = 0;
let coinTimer = 0;
let sceneryOffset = 0;
const rankingStorageKey = "paperJumpFeverRanking";

function resizeCanvas() {
    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * pixelRatio;
    canvas.height = window.innerHeight * pixelRatio;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    if (isPlaying) keepPlayerInsideCanvas();
    else drawLandscape();
}

function getCanvasSize() {
    return { width: window.innerWidth, height: window.innerHeight };
}

function drawLandscape() {
    const { width, height } = getCanvasSize();
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#83c7cc");
    sky.addColorStop(0.65, "#f2c58d");
    sky.addColorStop(1, "#e29c6d");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "#ffe1a0";
    ctx.beginPath();
    ctx.arc(width * 0.78, height * 0.22, Math.min(width, height) * 0.09, 0, Math.PI * 2);
    ctx.fill();

    const cloudY = (height * 0.2 + sceneryOffset) % (height + 100) - 50;
    drawCloud(width * 0.17, cloudY, 1);
    drawCloud(width * 0.52, (cloudY + height * 0.55) % (height + 100) - 50, 0.7);

    ctx.fillStyle = "#6e9b71";
    ctx.beginPath();
    ctx.moveTo(0, height * 0.67);
    ctx.lineTo(width * 0.2, height * 0.48);
    ctx.lineTo(width * 0.38, height * 0.67);
    ctx.lineTo(width * 0.6, height * 0.43);
    ctx.lineTo(width, height * 0.66);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#4e785f";
    ctx.beginPath();
    ctx.moveTo(0, height * 0.78);
    ctx.lineTo(width * 0.3, height * 0.62);
    ctx.lineTo(width * 0.56, height * 0.77);
    ctx.lineTo(width * 0.82, height * 0.58);
    ctx.lineTo(width, height * 0.73);
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();
}

function drawCloud(x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = "rgba(255, 247, 220, 0.85)";
    ctx.beginPath();
    ctx.arc(0, 16, 22, 0, Math.PI * 2);
    ctx.arc(25, 4, 30, 0, Math.PI * 2);
    ctx.arc(57, 16, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawPlayer() {
    ctx.save();
    ctx.translate(player.x, player.y);
    ctx.fillStyle = "#fff6d5";
    ctx.strokeStyle = "#38273b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, 4);
    ctx.lineTo(player.width - 4, 4);
    ctx.lineTo(player.width - 4, player.height - 4);
    ctx.lineTo(4, player.height - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#a55048";
    ctx.fillRect(4, 4, player.width - 8, 14);
    ctx.strokeRect(4, 4, player.width - 8, 14);
    ctx.fillStyle = "#38273b";
    ctx.beginPath();
    ctx.arc(15, 31, 3, 0, Math.PI * 2);
    ctx.arc(28, 31, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawObjects(timestamp) {
    ctx.lineWidth = 3;
    platforms.forEach((platform) => {
        ctx.fillStyle = "#6e9b71";
        ctx.strokeStyle = "#38273b";
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
        ctx.strokeRect(platform.x, platform.y, platform.width, platform.height);
        ctx.fillStyle = "#e7b66c";
        ctx.fillRect(platform.x + 4, platform.y + 3, platform.width - 8, 4);
    });

    birds.forEach((bird) => {
        drawBird(bird, timestamp);
    });

    coins.forEach((coin) => {
        ctx.fillStyle = "#ffe1a0";
        ctx.strokeStyle = "#a55048";
        ctx.beginPath();
        ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff8df";
        ctx.fillRect(coin.x - 2, coin.y - coin.radius + 5, 4, coin.radius);
    });
}

function drawBird(bird, timestamp) {
    const flap = Math.sin(timestamp * 0.015) * 0.65;
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.fillStyle = "#38273b";

    ctx.save();
    ctx.translate(-8, 3);
    ctx.rotate(flap);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-18, -13);
    ctx.lineTo(-10, 5);
    ctx.lineTo(0, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(0, 3);
    ctx.rotate(-flap);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(14, -13);
    ctx.lineTo(10, 5);
    ctx.lineTo(0, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(0, 3, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(11, 0);
    ctx.lineTo(22, 3);
    ctx.lineTo(11, 6);
    ctx.closePath();
    ctx.fillStyle = "#e7b66c";
    ctx.fill();
    ctx.restore();
}

function keepPlayerInsideCanvas() {
    const { width } = getCanvasSize();
    player.x = Math.max(0, Math.min(player.x, width - player.width));
}

function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x &&
        a.y < b.y + b.height && a.y + a.height > b.y;
}

function createPlatform(width, y, column) {
    const columns = Math.max(2, Math.round(width / 200));
    const columnWidth = width / columns;
    const platformWidth = Math.min(120, Math.max(90, columnWidth * 0.65));
    const columnX = column === null
        ? (width - platformWidth) / 2
        : (column + 0.5) * columnWidth - platformWidth / 2 + (Math.random() - 0.5) * 24;
    const x = Math.max(0, Math.min(width - platformWidth, columnX));
    const platform = { x, y, width: platformWidth, height: 14, previousY: y };
    platforms.push(platform);
    return platform;
}

function addPlatformRow(width, y, row) {
    const columns = Math.max(2, Math.round(width / 200));
    const period = 2 * (columns - 1);
    const position = (row + Math.floor((columns - 1) / 2)) % period;
    const primary = position < columns ? position : period - position;
    createPlatform(width, y, primary);

    if (row % 2 === 0) {
        const nextPosition = (row + 1 + Math.floor((columns - 1) / 2)) % period;
        const alternative = nextPosition < columns ? nextPosition : period - nextPosition;
        createPlatform(width, y, alternative);
    }
}

function keepPlatformsAhead(width, playerY) {
    let highest = platforms.reduce((top, platform) => platform.y < top.y ? platform : top);
    while (highest.y > playerY - platformGap * 2) {
        addPlatformRow(width, highest.y - platformGap, platformRow++);
        highest = platforms.reduce((top, platform) => platform.y < top.y ? platform : top);
    }
}

function spawnBird(width) {
    birds.push({
        x: 30 + Math.random() * Math.max(0, width - 60),
        y: -28,
        width: 44,
        height: 26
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
    keepPlayerInsideCanvas();

    scrollSpeed = Math.min(95, scrollSpeed + deltaTime * 0.75);
    distance += scrollSpeed * deltaTime / 10;
    sceneryOffset = (sceneryOffset + scrollSpeed * deltaTime * 0.2) % (height + 100);
    platforms.forEach((platform) => {
        platform.previousY = platform.y;
        platform.y += scrollSpeed * deltaTime;
    });
    birds.forEach((bird) => { bird.y += scrollSpeed * deltaTime; });
    coins.forEach((coin) => { coin.y += scrollSpeed * deltaTime; });

    const hasPlatformSupport = player.platform && platforms.includes(player.platform) &&
        player.x < player.platform.x + player.platform.width &&
        player.x + player.width > player.platform.x;
    if (hasPlatformSupport) {
        player.y = player.platform.y - player.height;
        player.velocityY = 0;
    } else {
        player.platform = null;
        const previousBottom = player.y + player.height;
        player.velocityY += gravity * deltaTime;
        player.y += (player.velocityY + scrollSpeed) * deltaTime;

        if (player.velocityY >= 0) {
            const landedOn = platforms.find((platform) =>
                previousBottom <= platform.previousY &&
                player.y + player.height >= platform.y &&
                player.x < platform.x + platform.width &&
                player.x + player.width > platform.x
            );
            if (landedOn) {
                player.platform = landedOn;
                player.y = landedOn.y - player.height;
                player.velocityY = 0;
            }
        }
    }

    const cameraLine = height * 0.4;
    if (player.y < cameraLine) {
        const cameraShift = cameraLine - player.y;
        player.y = cameraLine;
        platforms.forEach((platform) => {
            platform.y += cameraShift;
            platform.previousY += cameraShift;
        });
        birds.forEach((bird) => { bird.y += cameraShift; });
        coins.forEach((coin) => { coin.y += cameraShift; });
        sceneryOffset = (sceneryOffset + cameraShift * 0.2) % (height + 100);
        distance += cameraShift / 10;
    }

    platformTimer += scrollSpeed * deltaTime;
    if (platformTimer >= platformGap) {
        const highest = platforms.reduce((top, platform) => platform.y < top.y ? platform : top);
        addPlatformRow(width, highest.y - platformGap, platformRow++);
        platformTimer -= platformGap;
    }
    keepPlatformsAhead(width, player.y);
    birdTimer += deltaTime;
    if (birdTimer > 1.35) {
        spawnBird(width);
        birdTimer = 0;
    }
    coinTimer += deltaTime;
    if (coinTimer > 0.7) {
        spawnCoin(width);
        coinTimer = 0;
    }

    const playerBox = { x: player.x + 4, y: player.y + 4, width: player.width - 8, height: player.height - 8 };
    const hitBird = birds.some((bird) => overlaps(playerBox, {
        x: bird.x - bird.width / 2,
        y: bird.y - bird.height / 2,
        width: bird.width,
        height: bird.height
    }));
    if (player.y + player.height > height || hitBird) {
        endGame();
        return;
    }

    for (let i = platforms.length - 1; i >= 0; i--) {
        if (platforms[i].y > height + platforms[i].height) {
            if (player.platform === platforms[i]) player.platform = null;
            platforms.splice(i, 1);
        }
    }
    for (let i = birds.length - 1; i >= 0; i--) {
        if (birds[i].y - birds[i].height > height) birds.splice(i, 1);
    }
    for (let i = coins.length - 1; i >= 0; i--) {
        const coin = coins[i];
        if (coin.y - coin.radius > height) {
            coins.splice(i, 1);
            continue;
        }
        const nearestX = Math.max(playerBox.x, Math.min(coin.x, playerBox.x + playerBox.width));
        const nearestY = Math.max(playerBox.y, Math.min(coin.y, playerBox.y + playerBox.height));
        if (Math.hypot(coin.x - nearestX, coin.y - nearestY) < coin.radius) {
            coins.splice(i, 1);
            coinCount++;
            if (coinCount % 10 === 0) doubleJumpCharges++;
        }
    }

    scoreLabel.textContent = `Pontos: ${Math.floor(distance) + coinCount * 25}`;
    coinsLabel.textContent = `Moedas: ${coinCount}`;
    doubleJumpChargesLabel.textContent = `Pulo duplo: ${doubleJumpCharges}`;
}

function loopDeAnimacao(timestamp) {
    const deltaTime = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    if (isPlaying) {
        update(deltaTime);
        drawLandscape();
        drawObjects(timestamp);
        drawPlayer();
    }
    requestAnimationFrame(loopDeAnimacao);
}

function startGame() {
    const { width, height } = getCanvasSize();
    player.x = (width - player.width) / 2;
    player.y = height * 0.58;
    player.velocityY = 0;
    player.jumpKey = null;
    distance = 0;
    coinCount = 0;
    doubleJumpCharges = 0;
    scrollSpeed = 75;
    platformTimer = 0;
    platformRow = 0;
    birdTimer = 0.5;
    coinTimer = 0;
    platforms.length = 0;
    birds.length = 0;
    coins.length = 0;
    const base = createPlatform(width, player.y + player.height, null);
    player.platform = base;
    for (let row = 0; row <= Math.ceil(height / platformGap) + 1; row++) {
        addPlatformRow(width, base.y - (row + 1) * platformGap, platformRow++);
    }
    scoreLabel.textContent = "Pontos: 0";
    coinsLabel.textContent = "Moedas: 0";
    doubleJumpChargesLabel.textContent = "Pulo duplo: 0";
    isPlaying = true;
    startScreen.hidden = true;
    gameOverScreen.hidden = true;
    gameHud.hidden = false;
}

function endGame() {
    isPlaying = false;
    gameHud.hidden = true;
    const pontuacao = Math.floor(distance) + coinCount * 25;
    saveRanking(pontuacao, coinCount);
    finalScore.textContent = `Pontuação: ${pontuacao} · Moedas: ${coinCount}`;
    gameOverScreen.hidden = false;
}

function saveRanking(pontuacao, moedas) {
    const ranking = getRanking();
    ranking.push({
        player: `Jogador ${ranking.length + 1}`,
        score: pontuacao,
        coins: moedas,
        date: new Date().toLocaleDateString("pt-BR")
    });
    ranking.sort((a, b) => b.score - a.score);
    try {
        localStorage.setItem(rankingStorageKey, JSON.stringify(ranking.slice(0, 10)));
    } catch {
        
    }
}

function getRanking() {
    try {
        const savedRanking = JSON.parse(localStorage.getItem(rankingStorageKey));
        return Array.isArray(savedRanking) ? savedRanking : [];
    } catch {
        return [];
    }
}

function showRanking() {
    const ranking = getRanking();
    rankingList.replaceChildren();

    if (ranking.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "ranking-empty";
        emptyItem.textContent = "Nenhuma partida registrada ainda.";
        rankingList.appendChild(emptyItem);
    } else {
        ranking.forEach((entry, index) => {
            const item = document.createElement("li");
            item.className = "ranking-item";
            item.innerHTML = `
                <span class="ranking-position">${index + 1}°</span>
                <span class="ranking-player">
                    <strong>${entry.player}</strong>
                    <small>${entry.date}</small>
                </span>
                <span class="ranking-coins">${entry.score} pts · ${entry.coins} moedas</span>
            `;
            rankingList.appendChild(item);
        });
    }

    startScreen.hidden = true;
    rankingScreen.hidden = false;
}

function returnFromRanking() {
    rankingScreen.hidden = true;
    startScreen.hidden = false;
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
    menuMessage.textContent = "A/D ou ←/→ para mover. Segure W, ↑ ou Espaço para saltar mais alto; cada 10 moedas concede um pulo duplo.";
});
document.getElementById("rankingButton").addEventListener("click", showRanking);
document.getElementById("rankingBackButton").addEventListener("click", returnFromRanking);

window.addEventListener("keydown", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(key)) event.preventDefault();
    if (isPlaying && !event.repeat && (["ArrowUp", "w", " "].includes(key) || event.code === "Space")) {
        if (player.platform) {
            player.velocityY = -560;
            player.platform = null;
            player.jumpKey = event.code === "Space" ? " " : key;
        } else if (doubleJumpCharges > 0) {
            player.velocityY = -560;
            doubleJumpCharges--;
            doubleJumpChargesLabel.textContent = `Pulo duplo: ${doubleJumpCharges}`;
            player.jumpKey = event.code === "Space" ? " " : key;
        }
    }
    keys.add(key);
});
window.addEventListener("keyup", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    keys.delete(key);
    if (player.jumpKey === key || (event.code === "Space" && player.jumpKey === " ")) {
        if (player.velocityY < 0) player.velocityY = Math.max(player.velocityY, -220);
        player.jumpKey = null;
    }
});
window.addEventListener("blur", () => {
    keys.clear();
    if (player.velocityY < 0) player.velocityY = Math.max(player.velocityY, -220);
    player.jumpKey = null;
});
window.addEventListener("resize", resizeCanvas);

resizeCanvas();
requestAnimationFrame(loopDeAnimacao);
