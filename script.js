
// NAVIGATION
function goTo(id) {
    document.getElementById(id).scrollIntoView({
        behavior: "smooth"
    });
}

// PROFILE
function saveProfile() {
    const name = document.getElementById("username").value.trim();

    if (!name) {
        document.getElementById("profileMessage").textContent =
            "Please enter a nickname!";
        return;
    }

    localStorage.setItem("aibrosName", name);

    document.getElementById("welcome").textContent =
        "Welcome, " + name + "! 💜";

    document.getElementById("profileMessage").textContent =
        "Profile saved successfully!";
}

function clearProfile() {
    localStorage.removeItem("aibrosName");

    document.getElementById("username").value = "";
    document.getElementById("welcome").textContent = "Welcome, Coder!";
    document.getElementById("profileMessage").textContent =
        "Profile cleared!";
}

window.addEventListener("DOMContentLoaded", () => {
    const name = localStorage.getItem("aibrosName");

    if (name) {
        document.getElementById("welcome").textContent =
            "Welcome back, " + name + "! 💜";
        document.getElementById("username").value = name;
    }
});

// GAME SYSTEM
let gameTimer = null;
let reactionTimer = null;
let gameKeys = {};

function startGame(type) {
    clearInterval(gameTimer);
    clearTimeout(reactionTimer);

    if (type === "catch") {
        codeCatcher();
    }

    if (type === "reaction") {
        reactionGame();
    }

    if (type === "guess") {
        numberGame();
    }
}

// GAME 1: CODE CATCHER
function codeCatcher() {
    const area = document.getElementById("gameArea");

    area.innerHTML = `
        <h3>⌨️ CODE CATCHER</h3>
        <p>Catch &lt;/&gt; and avoid bugs!</p>
        <p>Score: <span id="score">0</span>
        | Lives: <span id="lives">3</span></p>

        <canvas id="catchCanvas" width="700" height="260"></canvas>

        <br>
        <button id="leftBtn">⬅ LEFT</button>
        <button id="rightBtn">RIGHT ➡</button>
        <button onclick="startGame('catch')">RESTART</button>
        <p id="catchMessage">Press a direction to move!</p>
    `;

    const canvas = document.getElementById("catchCanvas");
    const ctx = canvas.getContext("2d");

    let player = 325;
    let items = [];
    let score = 0;
    let lives = 3;
    let frame = 0;
    let running = true;

    function draw() {
        ctx.clearRect(0, 0, 700, 260);

        ctx.font = "28px Arial";
        ctx.textAlign = "center";
        ctx.fillText("⌨️", player + 25, 240);

        items.forEach(item => {
            ctx.fillText(
                item.bug ? "🐛" : "</>",
                item.x,
                item.y
            );
        });
    }

    function loop() {
        if (!running) return;

        frame++;

        if (gameKeys.left) player -= 6;
        if (gameKeys.right) player += 6;

        player = Math.max(0, Math.min(650, player));

        if (frame % 40 === 0) {
            items.push({
                x: 20 + Math.random() * 660,
                y: 0,
                bug: Math.random() < 0.3,
                speed: 2 + Math.random() * 2
            });
        }

        items.forEach((item, index) => {
            item.y += item.speed;

            if (
                item.y > 205 &&
                item.y < 252 &&
                Math.abs(item.x - (player + 25)) < 35
            ) {
                if (item.bug) {
                    lives--;
                } else {
                    score += 10;
                }

                document.getElementById("score").textContent = score;
                document.getElementById("lives").textContent = lives;

                item.y = 999;

                if (lives <= 0) {
                    running = false;
                    document.getElementById("catchMessage").textContent =
                        "GAME OVER! Final score: " + score;
                }
            }
        });

        items = items.filter(item => item.y < 280);

        draw();

        if (running) {
            gameTimer = setTimeout(loop, 25);
        }
    }

    function holdButton(id, direction) {
        const button = document.getElementById(id);

        button.addEventListener("pointerdown", event => {
            event.preventDefault();
            gameKeys[direction] = true;
        });

        ["pointerup", "pointerleave", "pointercancel"].forEach(event => {
            button.addEventListener(event, () => {
                gameKeys[direction] = false;
            });
        });
    }

    gameKeys = { left: false, right: false };

    holdButton("leftBtn", "left");
    holdButton("rightBtn", "right");

    draw();
    loop();
}

// KEYBOARD CONTROLS
document.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") gameKeys.left = true;
    if (event.key === "ArrowRight") gameKeys.right = true;
});

document.addEventListener("keyup", event => {
    if (event.key === "ArrowLeft") gameKeys.left = false;
    if (event.key === "ArrowRight") gameKeys.right = false;
});

// GAME 2: REACTION TEST
function reactionGame() {
    const area = document.getElementById("gameArea");

    area.innerHTML = `
        <h3>⚡ REACTION TEST</h3>
        <p>Wait until the box turns green, then click it!</p>

        <button id="reactionStart">START</button>

        <div id="reactionBox"
        style="padding:45px;background:#29294d;margin-top:15px;
        border-radius:12px;cursor:pointer;">
        Press START to begin!
        </div>

        <p id="reactionMessage"></p>
    `;

    let ready = false;
    let startTime = 0;

    document.getElementById("reactionStart").onclick = () => {
        ready = false;

        const box = document.getElementById("reactionBox");

        box.style.background = "#8b294a";
        box.textContent = "WAIT FOR GREEN...";

        document.getElementById("reactionMessage").textContent = "";

        reactionTimer = setTimeout(() => {
            ready = true;
            startTime = performance.now();

            box.style.background = "#16834a";
            box.textContent = "CLICK NOW!";
        }, 1500 + Math.random() * 2500);
    };

    document.getElementById("reactionBox").onclick = () => {
        const box = document.getElementById("reactionBox");

        if (!ready) {
            clearTimeout(reactionTimer);
            ready = false;
            box.textContent = "Too early! Press START again.";
            box.style.background = "#8b294a";
            return;
        }

        ready = false;

        const time = Math.round(performance.now() - startTime);

        box.textContent = "NICE REACTION!";

        document.getElementById("reactionMessage").textContent =
            "Your reaction time: " + time + " milliseconds!";
    };
}

// GAME 3: NUMBER GUESS
function numberGame() {
    const area = document.getElementById("gameArea");

    let secret = Math.floor(Math.random() * 50) + 1;
    let tries = 7;
    let finished = false;

    area.innerHTML = `
        <h3>🔢 NUMBER GUESS</h3>
        <p>Guess a number between 1 and 50.</p>

        <input type="number" id="guessInput"
        min="1" max="50" placeholder="Enter your guess">

        <button id="guessButton">GUESS</button>
        <button id="newGameButton">NEW GAME</button>

        <p id="guessMessage">You have 7 tries!</p>
        <p>Tries remaining: <span id="tries">7</span></p>
    `;

    document.getElementById("guessButton").onclick = () => {
        if (finished) return;

        const value = Number(
            document.getElementById("guessInput").value
        );

        if (!Number.isInteger(value) || value < 1 || value > 50) {
            document.getElementById("guessMessage").textContent =
                "Enter a whole number from 1 to 50!";
            return;
        }

        tries--;

        document.getElementById("tries").textContent = tries;

        if (value === secret) {
            document.getElementById("guessMessage").textContent =
                "CORRECT! YOU WON! 🎉";
            finished = true;
        } else if (tries === 0) {
            document.getElementById("guessMessage").textContent =
                "GAME OVER! The answer was " + secret;
            finished = true;
        } else {
            document.getElementById("guessMessage").textContent =
                value < secret ? "Too low! Try higher." : "Too high! Try lower.";
        }
    };

    document.getElementById("newGameButton").onclick = () => {
        numberGame();
    };
}

// CODING PLAYGROUND
const originalHTML = document.getElementById("htmlCode").value;
const originalCSS = document.getElementById("cssCode").value;
const originalJS = document.getElementById("jsCode").value;

function runCode() {
    const html = document.getElementById("htmlCode").value;
    const css = document.getElementById("cssCode").value;
    const js = document.getElementById("jsCode").value;

    const documentContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <style>${css.replace(/<\/style/gi, "<\\/style")}</style>
        </head>
        <body>
            ${html}
            <script>
                ${js.replace(/<\/script/gi, "<\\/script")}
            <\/script>
        </body>
        </html>
    `;

    document.getElementById("preview").srcdoc = documentContent;
}

function resetCode() {
    document.getElementById("htmlCode").value = originalHTML;
    document.getElementById("cssCode").value = originalCSS;
    document.getElementById("jsCode").value = originalJS;

    runCode();
}
