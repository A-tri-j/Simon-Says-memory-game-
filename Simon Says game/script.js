let gameseq = [];
let userseq = [];

let btns = ["yellow", "red", "purple", "green"];
let started = false;
let level = 0;
let highScore = localStorage.getItem("highScore") || 0;

let h2 = document.querySelector("h2");
let startBtn = document.querySelector("#startBtn");
let replayBtn = document.querySelector("#replayBtn");
let modeToggle = document.querySelector("#modeToggle");
let scoreBoard = document.querySelector("#scoreBoard");

// 🎵 Sounds
const sounds = {
    red: new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg"),
    yellow: new Audio("https://actions.google.com/sounds/v1/cartoon/wood_plank_flicks.ogg"),
    green: new Audio("https://actions.google.com/sounds/v1/cartoon/clang_and_wobble.ogg"),
    purple: new Audio("https://actions.google.com/sounds/v1/cartoon/boing.ogg"),
    wrong: new Audio("https://actions.google.com/sounds/v1/alarms/beep_short.ogg")
};

let strictMode = false; // you can add a toggle later

// Start Game
function startGame() {
    if (!started) {
        console.log("Game started");
        started = true;
        level = 0;
        gameseq = [];
        userseq = [];
        replayBtn.disabled = false; // enable replay button
        levelup();
    }
}

// Game button flash
function gameFlash(btn, color) {
    btn.classList.add("flash");
    sounds[color].play();
    setTimeout(function () {
        btn.classList.remove("flash");
    }, 300);
}

// User button flash
function userFlash(btn, color) {
    btn.classList.add("userflash");
    sounds[color].play();
    setTimeout(function () {
        btn.classList.remove("userflash");
    }, 300);
}

// Level up logic
function levelup() {
    userseq = []; // reset user sequence for new level
    level++;
    updateScore();

    let randIdx = Math.floor(Math.random() * 4);
    let randColor = btns[randIdx];
    let randBtn = document.querySelector(`.${randColor}`);

    gameseq.push(randColor);

    console.log("Game sequence:", gameseq);

    gameFlash(randBtn, randColor);
}

// User button press
function btnPress() {
    let btn = this;
    let userColor = btn.getAttribute("id");
    userseq.push(userColor);

    userFlash(btn, userColor);

    checkans(userseq.length - 1);
}

// Check answer
function checkans(idx) {
    if (userseq[idx] === gameseq[idx]) {
        if (userseq.length === gameseq.length) {
            setTimeout(levelup, 1000);
        }
    } else {
        sounds.wrong.play();
        h2.innerHTML = `Game Over! Your Score was <b>${level}</b><br>Press Start or Replay to try again.`;
        document.body.classList.add("game-over");

        setTimeout(function () {
            document.body.classList.remove("game-over");
        }, 500);

        // 👉 End game properly
        endGame();
    }
}

// End game handler
function endGame() {
    // Save score to leaderboard AFTER game ends
    saveScore(level);

    if (strictMode) {
        reset();
    } else {
        // soft reset but keep sequence
        replaySequence();
        userseq = [];
    }
}

// Replay current sequence (hint)
function replaySequence() {
    if (gameseq.length === 0) return;
    let i = 0;
    let replayInterval = setInterval(() => {
        let color = gameseq[i];
        let btn = document.querySelector(`.${color}`);
        gameFlash(btn, color);
        i++;
        if (i >= gameseq.length) clearInterval(replayInterval);
    }, 600);
}

// Update Scoreboard
function updateScore() {
    if (level > highScore) {
        highScore = level;
        localStorage.setItem("highScore", highScore);
    }
    scoreBoard.innerText = `Level: ${level} | High Score: ${highScore}`;
}

// Reset game
function reset() {
    started = false;
    gameseq = [];
    userseq = [];
    level = 0;
    replayBtn.disabled = true; // disable replay button
    updateScore();
}

// Button click listeners
let allbtns = document.querySelectorAll(".btn");
for (let btn of allbtns) {
    btn.addEventListener("click", btnPress);
}

// Event Listeners
startBtn.addEventListener("click", () => {
    reset();
    startGame();
});

replayBtn.addEventListener("click", () => {
    reset();
    startGame();
});

modeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
});

// Mobile tap anywhere to start
document.body.addEventListener("touchstart", () => {
    if (!started) {
        reset();
        startGame();
    }
});

// === Leaderboard Feature ===
let leaderboard = JSON.parse(localStorage.getItem("leaderboard")) || [];

// Save score after game over
function saveScore(score) {
    let playerName = prompt("Enter your name:", "Player");
    if (!playerName) playerName = "Anonymous";

    leaderboard.push({ name: playerName, score: score });

    // Sort leaderboard (highest score first)
    leaderboard.sort((a, b) => b.score - a.score);

    // Keep only top 5
    leaderboard = leaderboard.slice(0, 5);

    // Save to localStorage
    localStorage.setItem("leaderboard", JSON.stringify(leaderboard));

    updateLeaderboard();
}

// Update leaderboard UI
function updateLeaderboard() {
    let leaderboardList = document.querySelector("#leaderboardList");
    leaderboardList.innerHTML = "";

    leaderboard.forEach((entry, index) => {
        let li = document.createElement("li");
        li.textContent = `${index + 1}. ${entry.name} - ${entry.score}`;
        leaderboardList.appendChild(li);
    });
}

// Load leaderboard on page load
updateLeaderboard();

// === Clear Leaderboard Feature ===
document.querySelector("#clearLeaderboard").addEventListener("click", () => {
    if (confirm("Are you sure you want to clear the leaderboard?")) {
        localStorage.removeItem("leaderboard");   // delete leaderboard data
        leaderboard = [];                         
        updateLeaderboard();                      
    }
});
