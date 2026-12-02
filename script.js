
// ==========================================
// JiNDO GAMES - Main JavaScript
// ==========================================

const games = [
  { id: "snake", name: "Snake", emoji: "🐍", category: "كلاسيكية", desc: "اجمع الطعام وكبّر الثعبان." },
  { id: "xo", name: "X-O", emoji: "❌", category: "ذكاء", desc: "تحدى الكمبيوتر في لعبة إكس أو." },
  { id: "memory", name: "Memory", emoji: "🧠", category: "ذكاء", desc: "اختبر ذاكرتك واكتشف الأزواج." },
  { id: "guess", name: "Guess Number", emoji: "🔢", category: "ذكاء", desc: "اكتشف الرقم الصحيح." },
  { id: "rps", name: "Rock Paper Scissors", emoji: "✊", category: "كلاسيكية", desc: "حجر ورقة مقص." },
  { id: "click", name: "Click Speed", emoji: "⚡", category: "تحديات", desc: "اختبر سرعة ضغطاتك." },
  { id: "racing", name: "Car Racing", emoji: "🏎️", category: "سباق", desc: "تجنب السيارات واجمع النقاط." },
  { id: "parkour", name: "Parkour", emoji: "🏃", category: "مغامرات", desc: "اقفز فوق العقبات." },
  { id: "laser", name: "Laser Escape", emoji: "🔴", category: "تحديات", desc: "تجنب أشعة الليزر." },
  { id: "mole", name: "Whack a Mole", emoji: "🐹", category: "تحديات", desc: "اضغط على الخلد بسرعة." },
  { id: "stars", name: "Star Catcher", emoji: "⭐", category: "مغامرات", desc: "اجمع النجوم وتجنب العقبات." },
  { id: "horror3d", name: "The Dark House", emoji: "👻", category: "رعب", desc: "استكشف البيت المظلم واجمع المفاتيح." }
];

const categories = [
  "الكل", "كلاسيكية", "ذكاء", "تحديات", "سباق",
  "مغامرات", "رعب", "أكشن", "رياضة", "ألغاز",
  "منصات", "سرعة", "استراتيجية", "مغامرات 3D", "أخرى"
];

let selectedCategory = "الكل";
let currentGame = null;
let gameTimers = [];
let gameFrames = [];
let gameCleanups = [];
let audioContext = null;
let musicPlaying = false;
let musicTimer = null;
let musicStep = 0;

// ==========================================
// عناصر الموقع
// ==========================================

const gamesGrid = document.getElementById("gamesGrid");
const searchInput = document.getElementById("search");
const categoriesBox = document.getElementById("categories");
const gameModal = document.getElementById("gameModal");
const gameArea = document.getElementById("gameArea");
const gameTitle = document.getElementById("gameTitle");
const gameCount = document.getElementById("gameCount");
const sectionTitle = document.getElementById("sectionTitle");

function renderCategories() {
  categoriesBox.innerHTML = "";

  categories.forEach(category => {
    const button = document.createElement("button");
    button.className = "category-btn" +
      (selectedCategory === category ? " active" : "");
    button.textContent = category;

    button.addEventListener("click", () => {
      selectedCategory = category;
      renderCategories();
      renderGames();
    });

    categoriesBox.appendChild(button);
  });
}

function renderGames() {
  const search = searchInput.value.trim().toLowerCase();

  const filtered = games.filter(game => {
    const matchesCategory =
      selectedCategory === "الكل" ||
      game.category === selectedCategory;

    const matchesSearch =
      game.name.toLowerCase().includes(search) ||
      game.desc.toLowerCase().includes(search);

    return matchesCategory && matchesSearch;
  });

  gamesGrid.innerHTML = "";
  gameCount.textContent = filtered.length + " لعبة";
  sectionTitle.textContent =
    selectedCategory === "الكل" ? "كل الألعاب" : selectedCategory;

  if (filtered.length === 0) {
    gamesGrid.innerHTML =
      '<div class="no-games">لم يتم العثور على ألعاب.</div>';
    return;
  }

  filtered.forEach(game => {
    const card = document.createElement("article");
    card.className = "game-card";

    const image = document.createElement("div");
    image.className = "game-image";
    image.textContent = game.emoji;

    const info = document.createElement("div");
    info.className = "game-info";

    const name = document.createElement("h3");
    name.textContent = game.name;

    const description = document.createElement("p");
    description.textContent = game.desc;

    const playButton = document.createElement("button");
    playButton.className = "play-btn";
    playButton.textContent = "▶ العب الآن";
    playButton.addEventListener("click", () => openGame(game.id));

    info.append(name, description, playButton);
    card.append(image, info);
    gamesGrid.appendChild(card);
  });
}

searchInput.addEventListener("input", renderGames);

renderCategories();
renderGames();

// ==========================================
// شاشة الترحيب
// ==========================================

document.getElementById("enterSite").addEventListener("click", () => {
  document.getElementById("welcomeScreen").classList.add("hidden");
});

// ==========================================
// الموسيقى
// ==========================================

function playMusicNote(frequency, duration = 0.2) {
  if (!audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(0.045, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioContext.currentTime + duration
  );

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function startMusic() {
  if (!audioContext) {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      alert("المتصفح لا يدعم تشغيل الموسيقى.");
      return;
    }

    audioContext = new AudioContextClass();
  }

  audioContext.resume();
  musicPlaying = true;

  const melody = [
    261.63, 329.63, 392.00, 329.63,
    293.66, 349.23, 440.00, 349.23,
    261.63, 329.63, 392.00, 523.25,
    440.00, 392.00, 329.63, 293.66
  ];

  musicTimer = setInterval(() => {
    if (!musicPlaying) return;

    playMusicNote(melody[musicStep % melody.length], 0.22);
    musicStep++;
  }, 250);

  document.getElementById("musicToggle").textContent = "🔇 إيقاف الموسيقى";
}

function stopMusic() {
  musicPlaying = false;
  clearInterval(musicTimer);
  document.getElementById("musicToggle").textContent = "🔊 تشغيل الموسيقى";
}

document.getElementById("musicToggle").addEventListener("click", () => {
  if (musicPlaying) stopMusic();
  else startMusic();
});

// ==========================================
// نظام فتح وإغلاق الألعاب
// ==========================================

function clearGameTasks() {
  gameTimers.forEach(timer => { clearInterval(timer); clearTimeout(timer); });
  gameTimers = [];
  gameFrames.forEach(frame => cancelAnimationFrame(frame));
  gameFrames = [];
  gameCleanups.forEach(cleanup => { try { cleanup(); } catch (error) { console.warn("Game cleanup:", error); } });
  gameCleanups = [];
  document.onkeydown = null;
  document.onkeyup = null;
}

function addCleanup(cleanup) {
  gameCleanups.push(cleanup);
  return cleanup;
}

function addMobileControls(directionKeys = [], action = null) {
  const wrap = document.createElement("div");
  wrap.className = "mobile-controls";
  wrap.setAttribute("aria-label", "أزرار التحكم باللمس");
  const group = document.createElement("div");
  group.className = "control-group";
  const positions = [
    {key:"ArrowUp",label:"▲",col:2,row:1},
    {key:"ArrowLeft",label:"◀",col:1,row:2},
    {key:"ArrowDown",label:"▼",col:2,row:2},
    {key:"ArrowRight",label:"▶",col:3,row:2}
  ];
  function sendKey(key, down) {
    document.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", {
      key, code:key === " " ? "Space" : key, bubbles:true, cancelable:true
    }));
  }
  directionKeys.forEach(key => {
    const pos = positions.find(item => item.key === key);
    if (!pos) return;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = pos.label;
    button.style.gridColumn = String(pos.col);
    button.style.gridRow = String(pos.row);
    button.setAttribute("aria-label", key);
    button.addEventListener("pointerdown", event => { event.preventDefault(); sendKey(key,true); });
    ["pointerup","pointercancel","pointerleave"].forEach(type => button.addEventListener(type, () => sendKey(key,false)));
    group.appendChild(button);
  });
  if (directionKeys.length) wrap.appendChild(group);
  if (action) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "action-control";
    button.textContent = action.label;
    button.addEventListener("pointerdown", event => {
      event.preventDefault();
      if (action.callback) action.callback();
      else { sendKey(action.key || " ",true); setTimeout(() => sendKey(action.key || " ",false),90); }
    });
    wrap.appendChild(button);
  }
  gameArea.appendChild(wrap);
  return wrap;
}

function addTimer(timer) {
  gameTimers.push(timer);
  return timer;
}

function addFrame(frame) {
  gameFrames.push(frame);
  return frame;
}

function openGame(id) {
  closeGame();

  const game = games.find(item => item.id === id);
  if (!game) return;

  currentGame = id;
  gameTitle.textContent = game.name;
  gameModal.classList.add("show");

  const launchers = {
    snake: startSnake,
    xo: startXO,
    memory: startMemory,
    guess: startGuess,
    rps: startRPS,
    click: startClick,
    racing: startRacing,
    parkour: startParkour,
    laser: startLaser,
    mole: startMole,
    stars: startStars,
    horror3d: startHorror3D
  };

  if (launchers[id]) launchers[id]();
}

function closeGame() {
  clearGameTasks();
  currentGame = null;
  gameModal.classList.remove("show");
  gameArea.innerHTML = "";
}

document.getElementById("closeGame").addEventListener("click", closeGame);

gameModal.addEventListener("click", event => {
  if (event.target === gameModal) closeGame();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && gameModal.classList.contains("show")) {
    closeGame();
  }
});

function gameMessage(text) {
  let message = gameArea.querySelector(".game-message");

  if (!message) {
    message = document.createElement("p");
    message.className = "game-message";
    gameArea.appendChild(message);
  }

  message.textContent = text;
}

function restartButton(callback, keepCurrentTasks = false) {
  const button = document.createElement("button");
  button.textContent = "إعادة اللعب";
  button.addEventListener("click", () => {
    if (!keepCurrentTasks) clearGameTasks();
    callback();
  });
  gameArea.appendChild(button);
}

// ==========================================
// 1 - Snake
// ==========================================

function startSnake() {
  gameArea.innerHTML = `
    <p>استخدم الأسهم لتحريك الثعبان.</p>
    <p>النقاط: <b id="snakeScore">0</b></p>
    <canvas id="snakeCanvas" width="360" height="360"></canvas>
    <p class="game-message" id="snakeMessage">اجمع الطعام!</p>
  `;

  const canvas = document.getElementById("snakeCanvas");
  const ctx = canvas.getContext("2d");

  const size = 18;
  let snake, food, dx, dy, score, over;

  function reset() {
    snake = [{ x: 9, y: 9 }, { x: 8, y: 9 }];
    food = { x: 15, y: 12 };
    dx = 1;
    dy = 0;
    score = 0;
    over = false;
    document.getElementById("snakeScore").textContent = "0";
    document.getElementById("snakeMessage").textContent = "اجمع الطعام!";
    draw();
  }

  function draw() {
    ctx.fillStyle = "#07131a";
    ctx.fillRect(0, 0, 360, 360);

    ctx.fillStyle = "#00e6a0";
    snake.forEach(part => {
      ctx.fillRect(part.x * size, part.y * size, size - 2, size - 2);
    });

    ctx.fillStyle = "#ff4757";
    ctx.fillRect(food.x * size, food.y * size, size - 2, size - 2);
  }

  function tick() {
    if (over) return;

    const head = {
      x: snake[0].x + dx,
      y: snake[0].y + dy
    };

    if (
      head.x < 0 || head.x >= 20 ||
      head.y < 0 || head.y >= 20 ||
      snake.some(part => part.x === head.x && part.y === head.y)
    ) {
      over = true;
      document.getElementById("snakeMessage").textContent =
        "انتهت اللعبة! نقاطك: " + score;
      return;
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
      score += 10;
      document.getElementById("snakeScore").textContent = score;

      food = {
        x: Math.floor(Math.random() * 20),
        y: Math.floor(Math.random() * 20)
      };
    } else {
      snake.pop();
    }

    draw();
  }

  document.onkeydown = event => {
    const keys = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0]
    };

    if (!keys[event.key]) return;
    event.preventDefault();

    const [newX, newY] = keys[event.key];

    if (newX !== -dx || newY !== -dy) {
      dx = newX;
      dy = newY;
    }
  };

  addMobileControls(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);
  addTimer(setInterval(tick, 130));
  restartButton(reset, true);
  reset();
}

// ==========================================
// 2 - X-O
// ==========================================

function startXO() {
  let board = Array(9).fill("");
  let finished = false;

  gameArea.innerHTML = `
    <h3>أنت X والكمبيوتر O</h3>
    <div id="xoBoard" style="display:grid;grid-template-columns:repeat(3,85px);gap:7px;justify-content:center;margin:20px auto"></div>
    <p class="game-message" id="xoMessage">دورك!</p>
  `;

  const boardBox = document.getElementById("xoBoard");
  const message = document.getElementById("xoMessage");

  function winner() {
    const lines = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];

    for (const line of lines) {
      const [a,b,c] = line;
      if (board[a] && board[a] === board[b] && board[b] === board[c]) {
        return board[a];
      }
    }

    return board.every(Boolean) ? "draw" : null;
  }

  function render() {
    boardBox.innerHTML = "";

    board.forEach((value, index) => {
      const cell = document.createElement("button");
      cell.textContent = value || " ";
      cell.style.height = "80px";
      cell.style.fontSize = "30px";

      cell.addEventListener("click", () => {
        if (finished || board[index]) return;

        board[index] = "X";
        render();

        let result = winner();
        if (result) return end(result);

        const empty = board
          .map((v, i) => v ? null : i)
          .filter(v => v !== null);

        if (!empty.length) return;

        const computerMove =
          empty[Math.floor(Math.random() * empty.length)];

        board[computerMove] = "O";
        render();

        result = winner();
        if (result) end(result);
      });

      boardBox.appendChild(cell);
    });
  }

  function end(result) {
    finished = true;
    message.textContent =
      result === "draw" ? "تعادل!" :
      result === "X" ? "مبروك! لقد فزت!" :
      "الكمبيوتر فاز!";
  }

  function reset() {
    board = Array(9).fill("");
    finished = false;
    message.textContent = "دورك!";
    render();
  }

  restartButton(reset);
  render();
}

// ==========================================
// 3 - Memory
// ==========================================

function startMemory() {
  const symbols = ["🚀", "🎮", "👾", "🔥", "⭐", "💎"];
  let cards = [...symbols, ...symbols].sort(() => Math.random() - 0.5);
  let selected = [];
  let matched = [];
  let locked = false;

  gameArea.innerHTML = `
    <h3>اعثر على كل زوج متشابه</h3>
    <div id="memoryBoard" style="display:grid;grid-template-columns:repeat(4,65px);gap:8px;justify-content:center;margin:20px auto"></div>
    <p class="game-message" id="memoryMessage">الأزواج: 0 / 6</p>
  `;

  const board = document.getElementById("memoryBoard");
  const message = document.getElementById("memoryMessage");

  function render() {
    board.innerHTML = "";

    cards.forEach((symbol, index) => {
      const button = document.createElement("button");
      button.style.width = "65px";
      button.style.height = "65px";
      button.style.fontSize = "25px";

      button.textContent =
        matched.includes(index) || selected.includes(index)
          ? symbol : "❔";

      button.disabled = matched.includes(index);

      button.addEventListener("click", () => {
        if (locked || selected.includes(index) ||
            matched.includes(index)) return;

        selected.push(index);
        render();

        if (selected.length === 2) {
          locked = true;

          addTimer(setTimeout(() => {
            if (cards[selected[0]] === cards[selected[1]]) {
              matched.push(...selected);
            }

            selected = [];
            locked = false;

            message.textContent = "الأزواج: " + matched.length / 2 + " / 6";

            render();

            if (matched.length === cards.length) {
              message.textContent = "ممتاز! لقد فزت!";
            }
          }, 650));
        }
      });

      board.appendChild(button);
    });
  }

  restartButton(() => startMemory());
  render();
}

// ==========================================
// 4 - Guess Number
// ==========================================

function startGuess() {
  let secret = Math.floor(Math.random() * 100) + 1;
  let attempts = 0;

  gameArea.innerHTML = `
    <h3>اختر رقمًا من 1 إلى 100</h3>
    <input id="guessInput" type="number" min="1" max="100" placeholder="اكتب رقمك">
    <button id="guessButton">تحقق</button>
    <p class="game-message" id="guessMessage">ابدأ التخمين!</p>
  `;

  const input = document.getElementById("guessInput");
  const message = document.getElementById("guessMessage");

  function check() {
    const value = Number(input.value);

    if (!Number.isInteger(value) || value < 1 || value > 100) {
      message.textContent = "اكتب رقمًا صحيحًا من 1 إلى 100.";
      return;
    }

    attempts++;

    if (value === secret) {
      message.textContent =
        "أحسنت! وجدت الرقم في " + attempts + " محاولة.";
      document.getElementById("guessButton").disabled = true;
    } else if (value < secret) {
      message.textContent = "الرقم أكبر من ذلك!";
    } else {
      message.textContent = "الرقم أصغر من ذلك!";
    }
  }

  document.getElementById("guessButton").addEventListener("click", check);
  input.addEventListener("keydown", e => {
    if (e.key === "Enter") check();
  });

  restartButton(() => startGuess());
}

// ==========================================
// 5 - Rock Paper Scissors
// ==========================================

function startRPS() {
  gameArea.innerHTML = `
    <h3>اختر حركتك</h3>
    <div style="display:flex;justify-content:center;flex-wrap:wrap">
      <button data-choice="حجر">✊ حجر</button>
      <button data-choice="ورقة">✋ ورقة</button>
      <button data-choice="مقص">✌️ مقص</button>
    </div>
    <p class="game-message" id="rpsMessage">اختر لتبدأ!</p>
  `;

  const choices = ["حجر", "ورقة", "مقص"];
  const message = document.getElementById("rpsMessage");

  gameArea.querySelectorAll("[data-choice]").forEach(button => {
    button.addEventListener("click", () => {
      const player = button.dataset.choice;
      const computer = choices[Math.floor(Math.random() * 3)];

      let result;

      if (player === computer) result = "تعادل!";
      else if (
        (player === "حجر" && computer === "مقص") ||
        (player === "ورقة" && computer === "حجر") ||
        (player === "مقص" && computer === "ورقة")
      ) result = "أنت فزت!";
      else result = "الكمبيوتر فاز!";

      message.textContent =
        "أنت: " + player + " | الكمبيوتر: " + computer + " | " + result;
    });
  });

  restartButton(() => startRPS());
}

// ==========================================
// 6 - Click Speed
// ==========================================

function startClick() {
  let score = 0;
  let time = 10;
  let started = false;
  let finished = false;

  gameArea.innerHTML = `
    <h3>اضغط أكبر عدد ممكن خلال 10 ثوانٍ!</h3>
    <p>الوقت: <b id="clickTime">10</b></p>
    <p>النقاط: <b id="clickScore">0</b></p>
    <button id="clickButton" style="font-size:22px;padding:25px 45px">ابدأ واضغط!</button>
    <p class="game-message" id="clickMessage">استعد!</p>
  `;

  const button = document.getElementById("clickButton");
  const message = document.getElementById("clickMessage");

  button.addEventListener("click", () => {
    if (finished) return;

    if (!started) {
      started = true;

      addTimer(setInterval(() => {
        time--;
        document.getElementById("clickTime").textContent = time;

        if (time <= 0) {
          finished = true;
          button.disabled = true;
          message.textContent = "انتهى الوقت! نتيجتك: " + score;
        }
      }, 1000));
    }

    score++;
    document.getElementById("clickScore").textContent = score;
  });

  restartButton(() => startClick());
}

// ==========================================
// 7 - Car Racing
// ==========================================

function startRacing() {
  gameArea.innerHTML = `
    <p>استخدم الأسهم يمين وشمال.</p>
    <p>النقاط: <b id="raceScore">0</b></p>
    <canvas id="raceCanvas" width="320" height="430"></canvas>
    <p class="game-message" id="raceMessage">تجنب السيارات!</p>
  `;

  const canvas = document.getElementById("raceCanvas");
  const ctx = canvas.getContext("2d");

  let player = 140;
  let enemy = { x: 70, y: -80 };
  let score = 0;
  let speed = 3;
  let over = false;
  let left = false;
  let right = false;

  document.onkeydown = e => {
    if (e.key === "ArrowLeft") left = true;
    if (e.key === "ArrowRight") right = true;
  };

  document.onkeyup = e => {
    if (e.key === "ArrowLeft") left = false;
    if (e.key === "ArrowRight") right = false;
  };

  addMobileControls(["ArrowLeft","ArrowRight"]);

  function drawCar(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 38, 65);
    ctx.fillStyle = "#111";
    ctx.fillRect(x + 5, y + 10, 28, 15);
    ctx.fillRect(x + 5, y + 43, 28, 12);
  }

  function frame() {
    if (currentGame !== "racing") return;

    ctx.fillStyle = "#183b28";
    ctx.fillRect(0, 0, 320, 430);

    ctx.fillStyle = "#444";
    ctx.fillRect(45, 0, 230, 430);

    ctx.strokeStyle = "#fff";
    ctx.setLineDash([20, 20]);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(160, 0);
    ctx.lineTo(160, 430);
    ctx.stroke();
    ctx.setLineDash([]);

    if (!over) {
      if (left) player -= 5;
      if (right) player += 5;
      player = Math.max(50, Math.min(232, player));

      enemy.y += speed;

      if (enemy.y > 450) {
        enemy.y = -80;
        enemy.x = 55 + Math.random() * 190;
        score++;
        speed += 0.12;
        document.getElementById("raceScore").textContent = score;
      }

      if (
        player < enemy.x + 38 &&
        player + 38 > enemy.x &&
        350 < enemy.y + 65 &&
        415 > enemy.y
      ) {
        over = true;
        document.getElementById("raceMessage").textContent =
          "انتهت اللعبة! نقاطك: " + score;
      }
    }

    drawCar(player, 350, "#00e6a0");
    drawCar(enemy.x, enemy.y, "#ff4757");

    if (!over) addFrame(requestAnimationFrame(frame));
  }

  frame();
  restartButton(() => startRacing());
}

// ==========================================
// 8 - Parkour
// ==========================================

function startParkour() {
  gameArea.innerHTML = `
    <p>اضغط Space للقفز فوق الحواجز.</p>
    <p>النقاط: <b id="parkourScore">0</b></p>
    <canvas id="parkourCanvas" width="360" height="220"></canvas>
    <p class="game-message" id="parkourMessage">انطلق!</p>
  `;

  const canvas = document.getElementById("parkourCanvas");
  const ctx = canvas.getContext("2d");

  let y = 150;
  let velocity = 0;
  let obstacle = 360;
  let score = 0;
  let over = false;

  function jump() {
    if (!over && y >= 149) velocity = -10;
  }

  document.onkeydown = e => {
    if (e.code === "Space" || e.key === "ArrowUp") {
      e.preventDefault();
      jump();
    }
  };

  canvas.addEventListener("click", jump);

  addMobileControls([], {label:"اقفز",key:" "});

  function frame() {
    if (currentGame !== "parkour") return;

    ctx.fillStyle = "#0b2430";
    ctx.fillRect(0, 0, 360, 220);

    ctx.fillStyle = "#00b7ff";
    ctx.fillRect(0, 185, 360, 35);

    if (!over) {
      velocity += 0.5;
      y += velocity;

      if (y > 150) {
        y = 150;
        velocity = 0;
      }

      obstacle -= 4;

      if (obstacle < -20) {
        obstacle = 360 + Math.random() * 100;
        score++;
        document.getElementById("parkourScore").textContent = score;
      }

      if (obstacle < 65 && obstacle > 15 && y > 115) {
        over = true;
        document.getElementById("parkourMessage").textContent =
          "اصطدمت بالحاجز! نقاطك: " + score;
      }
    }

    ctx.fillStyle = "#00e6a0";
    ctx.fillRect(45, y, 28, 35);

    ctx.fillStyle = "#ff4757";
    ctx.fillRect(obstacle, 145, 20, 40);

    if (!over) addFrame(requestAnimationFrame(frame));
  }

  frame();
  restartButton(() => startParkour());
}

// ==========================================
// 9 - Laser Escape
// ==========================================

function startLaser() {
  gameArea.innerHTML = `
    <p>استخدم الأسهم لتحريك المربع الأزرق وتجنب الليزر.</p>
    <p>النقاط: <b id="laserScore">0</b></p>
    <canvas id="laserCanvas" width="340" height="300"></canvas>
    <p class="game-message" id="laserMessage">ابق بعيداً عن الخط الأحمر!</p>
  `;

  const canvas = document.getElementById("laserCanvas");
  const ctx = canvas.getContext("2d");

  let player = { x: 160, y: 260 };
  let lasers = [];
  let score = 0;
  let over = false;
  let keys = {};

  document.onkeydown = e => { keys[e.key] = true; };
  document.onkeyup = e => { keys[e.key] = false; };

  addMobileControls(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);

  function frame() {
    if (currentGame !== "laser") return;

    ctx.fillStyle = "#07131a";
    ctx.fillRect(0, 0, 340, 300);

    if (!over) {
      if (keys.ArrowLeft) player.x -= 4;
      if (keys.ArrowRight) player.x += 4;
      if (keys.ArrowUp) player.y -= 4;
      if (keys.ArrowDown) player.y += 4;

      player.x = Math.max(8, Math.min(315, player.x));
      player.y = Math.max(8, Math.min(275, player.y));

      if (Math.random() < 0.035) {
        lasers.push({
          x: Math.random() * 320,
          y: -10,
          speed: 3 + Math.random() * 3
        });
      }

      lasers.forEach(laser => {
        laser.y += laser.speed;

        if (
          Math.abs(player.x - laser.x) < 15 &&
          Math.abs(player.y - laser.y) < 15
        ) {
          over = true;
          document.getElementById("laserMessage").textContent =
            "انتهت اللعبة! نقاطك: " + score;
        }
      });

      lasers = lasers.filter(laser => laser.y < 320);

      score++;
      document.getElementById("laserScore").textContent =
        Math.floor(score / 10);
    }

    ctx.fillStyle = "#00b7ff";
    ctx.fillRect(player.x - 9, player.y - 9, 18, 18);

    ctx.fillStyle = "#ff334f";
    lasers.forEach(laser => {
      ctx.fillRect(laser.x - 15, laser.y, 30, 5);
    });

    if (!over) addFrame(requestAnimationFrame(frame));
  }

  frame();
  restartButton(() => startLaser());
}

// ==========================================
// 10 - Whack a Mole
// ==========================================

function startMole() {
  let score = 0;
  let time = 20;
  let active = -1;
  let finished = false;

  gameArea.innerHTML = `
    <h3>اضغط على الخلد عندما يظهر!</h3>
    <p>الوقت: <b id="moleTime">20</b> | النقاط: <b id="moleScore">0</b></p>
    <div id="moleBoard" style="display:grid;grid-template-columns:repeat(3,75px);gap:10px;justify-content:center;margin:20px auto"></div>
    <p class="game-message" id="moleMessage">ابدأ!</p>
  `;

  const board = document.getElementById("moleBoard");
  const message = document.getElementById("moleMessage");

  function render() {
    board.innerHTML = "";

    for (let i = 0; i < 9; i++) {
      const button = document.createElement("button");
      button.textContent = active === i ? "🐹" : "🕳️";
      button.style.width = "75px";
      button.style.height = "70px";
      button.style.fontSize = "28px";

      button.addEventListener("click", () => {
        if (finished || active !== i) return;

        score++;
        active = -1;
        document.getElementById("moleScore").textContent = score;
        render();
      });

      board.appendChild(button);
    }
  }

  addTimer(setInterval(() => {
    if (finished) return;

    active = Math.floor(Math.random() * 9);
    render();
  }, 700));

  addTimer(setInterval(() => {
    time--;
    document.getElementById("moleTime").textContent = time;

    if (time <= 0) {
      finished = true;
      active = -1;
      render();
      message.textContent = "انتهى الوقت! نقاطك: " + score;
    }
  }, 1000));

  restartButton(() => startMole());
  render();
}

// ==========================================
// 11 - Star Catcher
// ==========================================

function startStars() {
  gameArea.innerHTML = `
    <p>استخدم الأسهم لجمع النجوم وتجنب المربعات الحمراء.</p>
    <p>النجوم: <b id="starScore">0</b></p>
    <canvas id="starCanvas" width="340" height="350"></canvas>
    <p class="game-message" id="starMessage">اجمع أكبر عدد من النجوم!</p>
  `;

  const canvas = document.getElementById("starCanvas");
  const ctx = canvas.getContext("2d");

  let player = 160;
  let star = { x: 60, y: 30 };
  let enemy = { x: 220, y: -50 };
  let score = 0;
  let over = false;
  let left = false;
  let right = false;

  document.onkeydown = e => {
    if (e.key === "ArrowLeft") left = true;
    if (e.key === "ArrowRight") right = true;
  };

  document.onkeyup = e => {
    if (e.key === "ArrowLeft") left = false;
    if (e.key === "ArrowRight") right = false;
  };

  addMobileControls(["ArrowLeft","ArrowRight"]);

  function frame() {
    if (currentGame !== "stars") return;

    ctx.fillStyle = "#0b1924";
    ctx.fillRect(0, 0, 340, 350);

    if (!over) {
      if (left) player -= 5;
      if (right) player += 5;
      player = Math.max(10, Math.min(310, player));

      enemy.y += 3;

      if (enemy.y > 350) {
        enemy.y = -30;
        enemy.x = Math.random() * 310;
      }

      if (Math.abs(player - star.x) < 20 &&
          Math.abs(300 - star.y) < 20) {
        score++;
        star.x = Math.random() * 310;
        star.y = 30 + Math.random() * 200;
        document.getElementById("starScore").textContent = score;
      }

      if (Math.abs(player - enemy.x) < 20 &&
          Math.abs(300 - enemy.y) < 20) {
        over = true;
        document.getElementById("starMessage").textContent =
          "انتهت اللعبة! مجموع النجوم: " + score;
      }
    }

    ctx.font = "25px Arial";
    ctx.fillText("⭐", star.x, star.y);
    ctx.fillText("🔴", enemy.x, enemy.y);
    ctx.fillText("🚀", player - 12, 305);

    if (!over) addFrame(requestAnimationFrame(frame));
  }

  frame();
  restartButton(() => startStars());
}

// ==========================================
// 12 - The Dark House (3D)
// ==========================================

function loadThreeJS(callback) {
  if (window.THREE) {
    callback();
    return;
  }

  const existing = document.querySelector(
    'script[data-three-library="true"]'
  );

  if (existing) {
    existing.addEventListener("load", callback, { once: true });
    return;
  }

  const script = document.createElement("script");
  script.src =
    "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  script.dataset.threeLibrary = "true";

  script.onload = callback;
  script.onerror = () => {
    gameArea.innerHTML =
      "<p>تعذر تحميل مكتبة 3D. تأكد من اتصال الإنترنت ثم حاول مرة أخرى.</p>";
  };

  document.head.appendChild(script);
}

function startHorror3D() {
  gameArea.innerHTML = `
    <h3>🏚️ The Dark House</h3>
    <p>اجمع المفاتيح الثلاثة وابحث عن باب الخروج.</p>
    <p>على الكمبيوتر: W A S D للحركة والأسهم للنظر. على الهاتف: استخدم أزرار التحكم أسفل المشهد.</p>
    <p>المفاتيح: <b id="keysFound">0 / 3</b></p>
    <button id="start3D">ابدأ المغامرة</button>
    <div id="horrorScene" style="width:100%;height:430px;background:#020609;margin-top:12px;border-radius:10px;overflow:hidden"></div>
    <p class="game-message" id="horrorMessage">البيت مظلم... ابحث عن المفاتيح!</p>
  `;

  const startButton = document.getElementById("start3D");

  startButton.addEventListener("click", () => {
    startButton.disabled = true;
    loadThreeJS(createHorrorWorld);
  });
}

function createHorrorWorld() {
  if (currentGame !== "horror3d" || !window.THREE) return;

  const container = document.getElementById("horrorScene");
  const THREE = window.THREE;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020509);
  scene.fog = new THREE.Fog(0x020509, 5, 23);

  const camera = new THREE.PerspectiveCamera(
    75,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );

  camera.position.set(0, 1.6, 7);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  container.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0x25303c, 0.55));

  const flashlight = new THREE.SpotLight(
    0xffe7b0, 3, 16, Math.PI / 5, 0.4, 1
  );

  flashlight.position.copy(camera.position);
  scene.add(flashlight);
  scene.add(flashlight.target);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 30),
    new THREE.MeshStandardMaterial({ color: 0x20242b, roughness: 1 })
  );

  floor.rotation.x = -Math.PI / 2;
  floor.position.z = -5;
  scene.add(floor);

  const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0x273039,
    roughness: 1
  });

  function wall(x, y, z, sx, sy, sz) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(sx, sy, sz),
      wallMaterial
    );

    mesh.position.set(x, y, z);
    scene.add(mesh);
  }

  wall(-5, 2, -5, 0.5, 4, 30);
  wall(5, 2, -5, 0.5, 4, 30);
  wall(0, 4, -5, 10, 0.3, 30);
  wall(0, 2, -20, 10, 4, 0.5);

  for (let z = -2; z > -19; z -= 5) {
    wall(-2.5, 1.5, z, 0.4, 3, 1.5);
    wall(2.5, 1.5, z - 2, 0.4, 3, 1.5);
  }

  const keys = [];
  const keyPositions = [
    [-3.5, 0.8, -4],
    [3.5, 0.8, -10],
    [-3.5, 0.8, -16]
  ];

  keyPositions.forEach(position => {
    const key = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.07, 8, 16),
      new THREE.MeshStandardMaterial({
        color: 0xffd447,
        emissive: 0x8a4b00
      })
    );

    key.position.set(...position);
    scene.add(key);
    keys.push(key);
  });

  const exit = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 2.5, 0.2),
    new THREE.MeshStandardMaterial({
      color: 0x00aa77,
      emissive: 0x004422
    })
  );

  exit.position.set(0, 1.25, -19);
  scene.add(exit);

  // ظل غامض بعيد عن اللاعب
  const ghost = new THREE.Mesh(
    new THREE.SphereGeometry(0.65, 16, 16),
    new THREE.MeshStandardMaterial({
      color: 0x141d31,
      emissive: 0x10152c
    })
  );

  ghost.position.set(0, 1.3, -15);
  scene.add(ghost);

  const eyes = new THREE.Mesh(
    new THREE.SphereGeometry(0.12, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x88ccff })
  );

  const eye2 = eyes.clone();
  ghost.add(eyes);
  ghost.add(eye2);
  eyes.position.set(-0.22, 0.15, 0.55);
  eye2.position.set(0.22, 0.15, 0.55);

  const keysPressed = {};
  let collected = 0;
  let yaw = 0;
  let pitch = 0;
  let ended = false;

  function onKeyDown(event) {
    keysPressed[event.key.toLowerCase()] = true;
  }

  function onKeyUp(event) {
    keysPressed[event.key.toLowerCase()] = false;
  }

  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);

  addCleanup(() => {
    document.removeEventListener("keydown", onKeyDown);
    document.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("resize", onResize);
    renderer.dispose();
    if (renderer.domElement.parentNode) renderer.domElement.parentNode.removeChild(renderer.domElement);
  });

  function onResize() {
    if (!container.isConnected) return;
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }
  window.addEventListener("resize", onResize);
  addMobileControls(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"]);
  const movePad = document.createElement("div");
  movePad.className = "mobile-controls";
  movePad.innerHTML = '<button type="button">⬆️ تقدم</button><button type="button">⬇️ تراجع</button><button type="button">↩️ يسار</button><button type="button">↪️ يمين</button>';
  ["w","s","a","d"].forEach((key,index) => {
    const button = movePad.querySelectorAll("button")[index];
    const down = event => { event.preventDefault(); document.dispatchEvent(new KeyboardEvent("keydown",{key,bubbles:true})); };
    const up = () => document.dispatchEvent(new KeyboardEvent("keyup",{key,bubbles:true}));
    button.addEventListener("pointerdown",down);
    ["pointerup","pointercancel","pointerleave"].forEach(type => button.addEventListener(type,up));
  });
  gameArea.appendChild(movePad);
  const clock = new THREE.Clock();

  function animate() {
    if (currentGame !== "horror3d" || ended) return;

    const delta = Math.min(clock.getDelta(), 0.05);

    const direction = new THREE.Vector3(
      -Math.sin(yaw), 0, -Math.cos(yaw)
    );

    const right = new THREE.Vector3(
      Math.cos(yaw), 0, -Math.sin(yaw)
    );

    if (keysPressed.w) camera.position.addScaledVector(direction, 3 * delta);
    if (keysPressed.s) camera.position.addScaledVector(direction, -3 * delta);
    if (keysPressed.a) camera.position.addScaledVector(right, -3 * delta);
    if (keysPressed.d) camera.position.addScaledVector(right, 3 * delta);

    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -4.3, 4.3);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -18.5, 8);

    if (keysPressed.arrowleft) yaw += 1.8 * delta;
    if (keysPressed.arrowright) yaw -= 1.8 * delta;
    if (keysPressed.arrowup) pitch = Math.min(0.7, pitch + delta);
    if (keysPressed.arrowdown) pitch = Math.max(-0.7, pitch - delta);

    camera.rotation.order = "YXZ";
    camera.rotation.set(pitch, yaw, 0);

    flashlight.position.copy(camera.position);
    flashlight.target.position.copy(direction).add(camera.position);

    keys.forEach((key, index) => {
      if (!key) return;
      key.rotation.y += delta * 2;

      if (camera.position.distanceTo(key.position) < 1.2) {
        scene.remove(key);
        keys[index] = null;
        collected++;

        document.getElementById("keysFound").textContent =
          collected + " / 3";
      }
    });

    // تحرك الظل ببطء داخل البيت
    ghost.position.x +=
      (camera.position.x - ghost.position.x) * delta * 0.12;

    ghost.position.z +=
      (camera.position.z - 2 - ghost.position.z) * delta * 0.06;

    if (
      collected === 3 &&
      camera.position.distanceTo(exit.position) < 2
    ) {
      ended = true;
      document.getElementById("horrorMessage").textContent =
        "🎉 مبروك! وجدت المفاتيح وخرجت من البيت!";
    }

    renderer.render(scene, camera);

    if (!ended) addFrame(requestAnimationFrame(animate));
  }

  animate();
}

// ==========================================
// نهاية JiNDO GAMES
// ==========================================

console.log("JiNDO GAMES is ready!");

// PWA: تثبيت الموقع والتشغيل دون إنترنت بعد الزيارة الأولى
let deferredInstallPrompt = null;
async function installSite() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    document.getElementById("installNotice")?.remove();
    return;
  }
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  alert(isIOS
    ? "لتثبيت الموقع على iPhone أو iPad: افتح الموقع في Safari، اضغط مشاركة، ثم اختر إضافة إلى الشاشة الرئيسية."
    : "افتح قائمة المتصفح ⋮ ثم اختر تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية. افتح كل لعبة تريد استخدامها دون إنترنت مرة واحدة أثناء الاتصال.");
}
function showInstallNotice() {
  if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) return;
  if (document.getElementById("installNotice")) return;
  const notice = document.createElement("section");
  notice.id = "installNotice";
  notice.className = "install-notice";
  notice.innerHTML = '<p><strong>🎮 ثبّت JiNDO GAMES على جهازك!</strong><br>افتحه بسهولة، والعب دون إنترنت بعد تحميل الألعاب أول مرة.</p><div class="notice-actions"><button class="notice-install" id="noticeInstall">تثبيت الموقع</button><button class="notice-close" id="noticeClose">ليس الآن</button></div>';
  document.body.appendChild(notice);
  notice.querySelector("#noticeClose").addEventListener("click", () => notice.remove());
  notice.querySelector("#noticeInstall").addEventListener("click", installSite);
}
window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  deferredInstallPrompt = event;
});
window.addEventListener("appinstalled", () => document.getElementById("installNotice")?.remove());
document.getElementById("installApp")?.addEventListener("click", installSite);
window.addEventListener("load", () => {
  setTimeout(showInstallNotice, 900);
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("./sw.js").catch(error => console.warn("Service worker:", error));
  }
});
