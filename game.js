const canvas = document.getElementById("gameCanvas");
const context = canvas.getContext("2d");
const startScreen = document.getElementById("startScreen");
const gameHud = document.getElementById("gameHud");
const menuMessage = document.getElementById("menuMessage");

const keys = new Set();
const player = {
    x: 0,
    y: 0,
    width: 42,
    height: 58,
    speed: 280
};

let isPlaying = false;
let lastTime = 0;

function resizeCanvas() {
    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * pixelRatio;
    canvas.height = window.innerHeight * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    if (!isPlaying) {
        drawLandscape();
    } else {
        keepPlayerInsideCanvas();
    }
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

    drawCloud(width * 0.17, height * 0.2, 1);
    drawCloud(width * 0.52, height * 0.12, 0.7);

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

    context.fillStyle = "#d6a86e";
    context.fillRect(0, height * 0.82, width, height * 0.18);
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
    context.beginPath();
    context.moveTo(4, 4);
    context.lineTo(player.width - 4, 4);
    context.lineTo(player.width - 4, 18);
    context.lineTo(4, 18);
    context.closePath();
    context.fill();
    context.stroke();

    context.fillStyle = "#38273b";
    context.beginPath();
    context.arc(15, 31, 3, 0, Math.PI * 2);
    context.arc(28, 31, 3, 0, Math.PI * 2);
    context.fill();
    context.restore();
}

function keepPlayerInsideCanvas() {
    const { width, height } = getCanvasSize();
    player.x = Math.max(0, Math.min(player.x, width - player.width));
    player.y = Math.max(0, Math.min(player.y, height - player.height));
}

function update(deltaTime) {
    let horizontal = 0;
    let vertical = 0;
    if (keys.has("ArrowLeft") || keys.has("a")) horizontal -= 1;
    if (keys.has("ArrowRight") || keys.has("d")) horizontal += 1;
    if (keys.has("ArrowUp") || keys.has("w")) vertical -= 1;
    if (keys.has("ArrowDown") || keys.has("s")) vertical += 1;

    const length = Math.hypot(horizontal, vertical) || 1;
    player.x += (horizontal / length) * player.speed * deltaTime;
    player.y += (vertical / length) * player.speed * deltaTime;
    keepPlayerInsideCanvas();
}

function gameLoop(timestamp) {
    const deltaTime = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    if (isPlaying) {
        update(deltaTime);
        drawLandscape();
        drawPlayer();
    }
    requestAnimationFrame(gameLoop);
}

function startGame() {
    const { width, height } = getCanvasSize();
    player.x = (width - player.width) / 2;
    player.y = height * 0.7;
    isPlaying = true;
    startScreen.hidden = true;
    gameHud.hidden = false;
}

function returnToMenu() {
    isPlaying = false;
    gameHud.hidden = true;
    startScreen.hidden = false;
    menuMessage.textContent = "";
    drawLandscape();
}

document.getElementById("playButton").addEventListener("click", startGame);
document.getElementById("backButton").addEventListener("click", returnToMenu);
document.getElementById("howToPlayButton").addEventListener("click", () => {
    menuMessage.textContent = "Use as setas ou W, A, S e D para movimentar o personagem.";
});
document.getElementById("optionsButton").addEventListener("click", () => {
    menuMessage.textContent = "Opções estarão disponíveis em breve.";
});

window.addEventListener("keydown", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(key)) {
        event.preventDefault();
    }
    keys.add(key);
});

window.addEventListener("keyup", (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    keys.delete(key);
});

window.addEventListener("blur", () => keys.clear());
window.addEventListener("resize", resizeCanvas);
resizeCanvas();
requestAnimationFrame(gameLoop);
