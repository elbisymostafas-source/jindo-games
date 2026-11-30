
const categories = [
  "كل الألعاب", "أكشن", "مغامرات", "سباق", "رياضة",
  "ذكاء", "رعب", "قتال", "منصات", "محاكاة",
  "استراتيجية", "ألغاز", "تعليمية", "أركيد", "تحديات"
];

const games = [
  { id: "snake", name: "لعبة الثعبان", icon: "🐍", category: "أركيد", description: "اجمع الطعام وكبر الثعبان." },
  { id: "xo", name: "إكس أو", icon: "❌", category: "ذكاء", description: "تحدى الكمبيوتر في إكس أو." },
  { id: "memory", name: "لعبة الذاكرة", icon: "🧠", category: "ألغاز", description: "اعثر على الصور المتشابهة." },
  { id: "guess", name: "خمن الرقم", icon: "🔢", category: "تحديات", description: "اكتشف الرقم الصحيح." },
  { id: "rps", name: "حجر ورقة مقص", icon: "✊", category: "رياضة", description: "العب ضد الكمبيوتر." },
  { id: "click", name: "اختبار السرعة", icon: "⚡", category: "تحديات", description: "اضغط بسرعة واجمع النقاط." },

  { id: "race", name: "سباق العربيات", icon: "🏎️", category: "سباق", description: "قد عربيتك وتجنب السيارات." },
  { id: "parkour", name: "مغامرة الباركور", icon: "🏃", category: "منصات", description: "اقفز فوق العقبات واجمع النجوم." },
  { id: "laser", name: "مسدسات الليزر", icon: "🔫", category: "أكشن", description: "صوّب على الأهداف الكرتونية." },
  { id: "mole", name: "اضرب الخلد", icon: "🐹", category: "تحديات", description: "اضغط على الخلد قبل اختفائه." },
  { id: "stars", name: "صائد النجوم", icon: "⭐", category: "مغامرات", description: "اجمع النجوم وتجنب العقبات." },
  { id: "horror3d", name: "The Dark House", icon: "🏚️", category: "رعب", description: "استكشف البيت المظلم واجمع المفاتيح قبل أن يمسك بك الظل." }
];

const $ = id => document.getElementById(id);

let selectedCategory = "كل الألعاب";
let cleanupGame = null;

function createCategories() {
  categories.forEach(category => {
    const button = document.createElement("button");
    button.className = "category-btn";
    button.textContent = category;

    button.addEventListener("click", () => {
      selectedCategory = category;

      document.querySelectorAll(".category-btn").forEach(btn => {
        btn.classList.toggle("active", btn === button);
      });

      $("sectionTitle").textContent = category;
      renderGames();
    });

    $("categories").appendChild(button);
  });

  $("categories").firstElementChild.classList.add("active");
}

function renderGames() {
  const search = $("search").value.trim().toLowerCase();

  const filtered = games.filter(game => {
    const categoryMatch =
      selectedCategory === "كل الألعاب" ||
      game.category === selectedCategory;

    return categoryMatch && game.name.toLowerCase().includes(search);
  });

  $("gameCount").textContent = filtered.length + " لعبة";
  $("gamesGrid").innerHTML = "";

  if (!filtered.length) {
    $("gamesGrid").textContent = "لا توجد ألعاب هنا.";
    return;
  }

  filtered.forEach(game => {
    const card = document.createElement("div");
    card.className = "game-card";

    const cover = document.createElement("div");
    cover.className = "game-cover";
    cover.textContent = game.icon;

    const info = document.createElement("div");
    info.className = "game-info";

    const title = document.createElement("h3");
    title.textContent = game.name;

    const description = document.createElement("p");
    description.textContent = game.description;

    const button = document.createElement("button");
    button.textContent = "العب الآن";
    button.addEventListener("click", () => openGame(game));

    info.append(title, description, button);
    card.append(cover, info);
    $("gamesGrid").appendChild(card);
  });
}

$("search").addEventListener("input", renderGames);

function openGame(game) {
  stopCurrentGame();

  $("gameTitle").textContent = game.name;
  $("gameArea").innerHTML = "";
  $("gameModal").classList.add("show");

  const starters = {
    snake: startSnake,
    xo: startXO,
    memory: startMemory,
    guess: startGuess,
    rps: startRPS,
    click: startClick,
    race: startRace,
    parkour: startParkour,
    laser: startLaser,
    mole: startMole,
    stars: startStars,
    horror3d: startHorror3D
  };

  starters[game.id]();
}

function stopCurrentGame() {
  if (cleanupGame) {
    cleanupGame();
    cleanupGame = null;
  }
}

function closeGame() {
  stopCurrentGame();
  $("gameModal").classList.remove("show");
  $("gameArea").innerHTML = "";
}

$("closeGame").addEventListener("click", closeGame);

$("gameModal").addEventListener("click", event => {
  if (event.target === $("gameModal")) closeGame();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeGame();
});

function button(text, action) {
  const b = document.createElement("button");
  b.className = "game-btn";
  b.textContent = text;
  b.addEventListener("click", action);
  return b;
}

function say(text) {
  const p = document.createElement("p");
  p.className = "game-message";
  p.textContent = text;
  $("gameArea").appendChild(p);
  return p;
}

function canvasGame() {
  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 420;
  canvas.id = "activeCanvas";
  canvas.className = "game-canvas";
  $("gameArea").appendChild(canvas);
  return canvas.getContext("2d");
}

/* 1 - الثعبان */

function startSnake() {
  const area = $("gameArea");

  area.innerHTML = `
    <p class="instructions">استخدم الأسهم للتحرك واجمع الطعام.</p>
    <p class="game-message" id="snakeScore">النقاط: 0</p>
  `;

  const ctx = canvasGame();
  const canvas = $("activeCanvas");
  const size = 18;
  const cells = 20;

  let snake, food, dx, dy, score, timer, running, over;

  function reset() {
    clearInterval(timer);
    snake = [{ x: 10, y: 10 }];
    food = { x: 5, y: 5 };
    dx = 0; dy = 0;
    score = 0;
    running = false;
    over = false;
    $("snakeScore").textContent = "النقاط: 0";
    draw();
  }

  function draw() {
    ctx.fillStyle = "#061019";
    ctx.fillRect(0, 0, 360, 360);

    ctx.fillStyle = "#19e6a1";
    snake.forEach(part => {
      ctx.fillRect(part.x * size + 1, part.y * size + 1, 16, 16);
    });

    ctx.fillStyle = "#ff5555";
    ctx.fillRect(food.x * size + 3, food.y * size + 3, 12, 12);
  }

  function tick() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };
    const eating = head.x === food.x && head.y === food.y;
    const body = eating ? snake : snake.slice(0, -1);

    if (
      head.x < 0 || head.y < 0 ||
      head.x >= cells || head.y >= cells ||
      body.some(p => p.x === head.x && p.y === head.y)
    ) {
      clearInterval(timer);
      over = true;
      say("انتهت اللعبة! نقاطك: " + score);
      return;
    }

    snake.unshift(head);

    if (eating) {
      score++;
      $("snakeScore").textContent = "النقاط: " + score;

      do {
        food = {
          x: Math.floor(Math.random() * cells),
          y: Math.floor(Math.random() * cells)
        };
      } while (snake.some(p => p.x === food.x && p.y === food.y));
    } else {
      snake.pop();
    }

    draw();
  }

  function keyHandler(e) {
    const dirs = {
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0]
    };

    if (!dirs[e.key]) return;
    e.preventDefault();

    const [nx, ny] = dirs[e.key];

    if (nx === -dx && dx !== 0) return;
    if (ny === -dy && dy !== 0) return;

    if (over) return;

    dx = nx;
    dy = ny;

    if (!running) {
      running = true;
      timer = setInterval(tick, 130);
    }
  }

  document.addEventListener("keydown", keyHandler);
  area.appendChild(button("إعادة اللعب", reset));
  reset();

  cleanupGame = () => {
    clearInterval(timer);
    document.removeEventListener("keydown", keyHandler);
  };
}

/* 2 - إكس أو */

function startXO() {
  const area = $("gameArea");
  let board = Array(9).fill("");
  let finished = false;

  const status = document.createElement("p");
  status.className = "game-message";
  status.textContent = "أنت X والكمبيوتر O";
  area.appendChild(status);

  const boardBox = document.createElement("div");
  boardBox.className = "xo-board";
  area.appendChild(boardBox);

  function winner() {
    const lines = [
      [0,1,2], [3,4,5], [6,7,8],
      [0,3,6], [1,4,7], [2,5,8],
      [0,4,8], [2,4,6]
    ];

    for (const [a,b,c] of lines) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }

    return board.every(Boolean) ? "تعادل" : null;
  }

  function draw() {
    boardBox.innerHTML = "";

    board.forEach((value, i) => {
      const cell = document.createElement("button");
      cell.className = "xo-cell";
      cell.textContent = value;

      cell.addEventListener("click", () => {
        if (finished || board[i]) return;

        board[i] = "X";
        let result = winner();

        if (result) {
          finish(result);
          draw();
          return;
        }

        const empty = board.map((v, j) => v ? null : j).filter(v => v !== null);
        const choice = empty[Math.floor(Math.random() * empty.length)];
        board[choice] = "O";

        result = winner();
        if (result) finish(result);

        draw();
      });

      boardBox.appendChild(cell);
    });
  }

  function finish(result) {
    finished = true;
    status.textContent =
      result === "تعادل" ? "تعادل!" :
      result === "X" ? "أنت فزت! 🎉" :
      "الكمبيوتر فاز!";
  }

  function restart() {
    board = Array(9).fill("");
    finished = false;
    status.textContent = "أنت X والكمبيوتر O";
    draw();
  }

  area.appendChild(button("إعادة اللعب", restart));
  draw();
  cleanupGame = () => {};
}

/* 3 - الذاكرة */

function startMemory() {
  const area = $("gameArea");
  const symbols = ["🐱","🐶","🚀","⚽","🍎","🎮","⭐","🚗"];
  const cards = [...symbols, ...symbols].sort(() => Math.random() - .5);

  let first = null, second = null, locked = false;
  let matches = 0, timeout;

  const status = say("اعثر على كل الأزواج!");
  const board = document.createElement("div");
  board.className = "memory-board";
  area.appendChild(board);

  cards.forEach(symbol => {
    const b = document.createElement("button");
    b.className = "memory-card";
    b.textContent = "؟";
    b.dataset.symbol = symbol;

    b.addEventListener("click", () => {
      if (locked || b === first || b.classList.contains("matched")) return;

      b.textContent = symbol;

      if (!first) {
        first = b;
        return;
      }

      second = b;
      locked = true;

      if (first.dataset.symbol === second.dataset.symbol) {
        first.classList.add("matched");
        second.classList.add("matched");
        matches++;
        first = null;
        second = null;
        locked = false;

        if (matches === 8) status.textContent = "ممتاز! فزت 🎉";
      } else {
        timeout = setTimeout(() => {
          first.textContent = "؟";
          second.textContent = "؟";
          first = null;
          second = null;
          locked = false;
        }, 800);
      }
    });

    board.appendChild(b);
  });

  area.appendChild(button("لعبة جديدة", startMemory));
  cleanupGame = () => clearTimeout(timeout);
}

/* 4 - تخمين الرقم */

function startGuess() {
  const area = $("gameArea");
  const secret = Math.floor(Math.random() * 100) + 1;
  let attempts = 0, finished = false;

  area.innerHTML = `
    <h3>خمن رقمًا من 1 إلى 100</h3>
    <p class="instructions">حاول الوصول للرقم الصحيح.</p>
    <input id="guessInput" type="number" min="1" max="100" placeholder="الرقم">
    <p class="game-message" id="guessResult"></p>
    <div id="guessButtons"></div>
  `;

  function check() {
    if (finished) return;

    const value = Number($("guessInput").value);
    if (!Number.isInteger(value) || value < 1 || value > 100) {
      $("guessResult").textContent = "اكتب رقمًا صحيحًا من 1 إلى 100.";
      return;
    }

    attempts++;

    if (value === secret) {
      $("guessResult").textContent = `مبروك! فزت في ${attempts} محاولة 🎉`;
      finished = true;
    } else {
      $("guessResult").textContent = value < secret ? "الرقم أكبر ⬆️" : "الرقم أصغر ⬇️";
    }

    $("guessInput").value = "";
  }

  $("guessButtons").appendChild(button("تخمين", check));
  $("guessButtons").appendChild(button("لعبة جديدة", startGuess));

  $("guessInput").addEventListener("keydown", e => {
    if (e.key === "Enter") check();
  });

  cleanupGame = () => {};
}

/* 5 - حجر ورقة مقص */

function startRPS() {
  const area = $("gameArea");
  const choices = [
    { name: "حجر", icon: "✊" },
    { name: "ورقة", icon: "✋" },
    { name: "مقص", icon: "✌️" }
  ];

  area.innerHTML = `
    <h3>اختار حركتك!</h3>
    <div class="rps-buttons" id="rpsButtons"></div>
    <p class="game-message" id="rpsResult"></p>
    <p id="rpsScore">فوزك: 0 | فوز الكمبيوتر: 0</p>
  `;

  let playerScore = 0, computerScore = 0;

  choices.forEach(choice => {
    const b = document.createElement("button");
    b.textContent = choice.icon;
    b.title = choice.name;

    b.addEventListener("click", () => {
      const computer = choices[Math.floor(Math.random() * 3)];
      let result;

      if (choice.name === computer.name) {
        result = "تعادل!";
      } else if (
        (choice.name === "حجر" && computer.name === "مقص") ||
        (choice.name === "ورقة" && computer.name === "حجر") ||
        (choice.name === "مقص" && computer.name === "ورقة")
      ) {
        playerScore++;
        result = "أنت فزت! 🎉";
      } else {
        computerScore++;
        result = "الكمبيوتر فاز!";
      }

      $("rpsResult").textContent =
        `أنت ${choice.icon} | الكمبيوتر ${computer.icon} — ${result}`;

      $("rpsScore").textContent =
        `فوزك: ${playerScore} | فوز الكمبيوتر: ${computerScore}`;
    });

    $("rpsButtons").appendChild(b);
  });

  cleanupGame = () => {};
}

/* 6 - اختبار السرعة */

function startClick() {
  const area = $("gameArea");
  let score = 0, started = false, timeLeft = 10, timer = null;

  area.innerHTML = `
    <h3>اضغط أكبر عدد ممكن خلال 10 ثوانٍ!</h3>
    <p class="game-message" id="clickTime">الوقت: 10</p>
    <h2 id="clickScore">0</h2>
    <div id="clickControls"></div>
  `;

  const b = button("ابدأ التحدي", () => {
    if (started) return;

    score = 0;
    timeLeft = 10;
    started = true;
    $("clickScore").textContent = "0";
    $("clickTime").textContent = "الوقت: 10";
    b.textContent = "اضغط هنا بسرعة!";

    timer = setInterval(() => {
      timeLeft--;
      $("clickTime").textContent = "الوقت: " + timeLeft;

      if (timeLeft <= 0) {
        clearInterval(timer);
        started = false;
        b.textContent = "ابدأ من جديد";
        $("clickTime").textContent = "انتهى الوقت! نتيجتك: " + score;
      }
    }, 1000);
  });

  b.addEventListener("click", () => {
    if (!started) return;
    score++;
    $("clickScore").textContent = score;
  });

  $("clickControls").appendChild(b);
  cleanupGame = () => clearInterval(timer);
}

/* 7 - سباق العربيات */

function startRace() {
  const area = $("gameArea");

  area.innerHTML = `
    <p class="instructions">استخدم السهمين يمين وشمال أو الأزرار لتجنب السيارات.</p>
    <p class="game-message" id="raceScore">النقاط: 0</p>
  `;

  const ctx = canvasGame();
  const canvas = $("activeCanvas");

  let car = 160;
  let obstacles = [];
  let score = 0;
  let frame = 0;
  let running = false;
  let over = false;
  let timer;

  const keys = {};

  function draw() {
    ctx.fillStyle = "#26343a";
    ctx.fillRect(0, 0, 360, 420);

    ctx.fillStyle = "#e5e5e5";
    ctx.fillRect(85, 0, 5, 420);
    ctx.fillRect(270, 0, 5, 420);

    for (let y = -40; y < 420; y += 80) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(175, (y + frame * 5) % 420, 6, 40);
    }

    obstacles.forEach(o => {
      ctx.fillStyle = "#e64c4c";
      ctx.fillRect(o.x, o.y, 42, 65);
      ctx.fillStyle = "#b8e7ff";
      ctx.fillRect(o.x + 7, o.y + 9, 28, 15);
    });

    ctx.fillStyle = "#19e6a1";
    ctx.fillRect(car, 330, 40, 65);
    ctx.fillStyle = "#b8e7ff";
    ctx.fillRect(car + 7, 340, 26, 16);
  }

  function tick() {
    if (over) return;

    if (keys.ArrowLeft || keys.a) car -= 5;
    if (keys.ArrowRight || keys.d) car += 5;
    car = Math.max(95, Math.min(225, car));

    frame++;

    if (frame % 48 === 0) {
      obstacles.push({
        x: 100 + Math.floor(Math.random() * 3) * 65,
        y: -70
      });
    }

    obstacles.forEach(o => o.y += 4);

    obstacles = obstacles.filter(o => {
      if (o.y > 430) {
        score++;
        $("raceScore").textContent = "النقاط: " + score;
        return false;
      }
      return true;
    });

    if (obstacles.some(o =>
      car < o.x + 42 && car + 40 > o.x &&
      330 < o.y + 65 && 395 > o.y
    )) {
      over = true;
      clearInterval(timer);
      say("اصطدمت! نتيجتك: " + score);
    }

    draw();
  }

  function keyDown(e) {
    keys[e.key] = true;
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
  }

  function keyUp(e) {
    keys[e.key] = false;
  }

  document.addEventListener("keydown", keyDown);
  document.addEventListener("keyup", keyUp);

  function start() {
    car = 160;
    obstacles = [];
    score = 0;
    frame = 0;
    over = false;
    $("raceScore").textContent = "النقاط: 0";
    timer = setInterval(tick, 30);
  }

  const controls = document.createElement("div");
  controls.className = "control-row";

  const left = button("⬅️ شمال", () => car = Math.max(95, car - 25));
  const right = button("يمين ➡️", () => car = Math.min(225, car + 25));
  controls.append(left, right);
  area.appendChild(controls);
  area.appendChild(button("ابدأ / أعد السباق", start));

  draw();
  cleanupGame = () => {
    clearInterval(timer);
    document.removeEventListener("keydown", keyDown);
    document.removeEventListener("keyup", keyUp);
  };
}

/* 8 - الباركور */

function startParkour() {
  const area = $("gameArea");

  area.innerHTML = `
    <p class="instructions">اضغط Space أو زر اقفز لتخطي الحواجز.</p>
    <p class="game-message" id="parkourScore">النقاط: 0</p>
  `;

  const ctx = canvasGame();
  let playerY = 320;
  let velocity = 0;
  let obstacles = [];
  let score = 0;
  let frame = 0;
  let over = false;
  let timer;

  function jump() {
    if (over) return;
    if (playerY >= 320) velocity = -12;
  }

  function draw() {
    ctx.fillStyle = "#092333";
    ctx.fillRect(0, 0, 360, 420);

    ctx.fillStyle = "#19e6a1";
    ctx.fillRect(0, 365, 360, 55);

    ctx.fillStyle = "#087bd5";
    ctx.fillRect(45, playerY, 35, 45);

    obstacles.forEach(o => {
      ctx.fillStyle = "#ffb347";
      ctx.fillRect(o.x, 335, 28, 30);
    });

    ctx.fillStyle = "#ffe66d";
    ctx.font = "22px Arial";
    ctx.fillText("🏃", 45, playerY + 30);
  }

  function tick() {
    if (over) return;

    frame++;
    playerY += velocity;
    velocity += .6;

    if (playerY > 320) {
      playerY = 320;
      velocity = 0;
    }

    if (frame % 65 === 0) {
      obstacles.push({ x: 370 });
    }

    obstacles.forEach(o => o.x -= 5);

    obstacles = obstacles.filter(o => {
      if (o.x < -30) {
        score++;
        $("parkourScore").textContent = "النقاط: " + score;
        return false;
      }
      return true;
    });

    if (obstacles.some(o =>
      45 + 35 > o.x && 45 < o.x + 28 &&
      playerY + 45 > 335
    )) {
      over = true;
      clearInterval(timer);
      say("انتهى الباركور! نقاطك: " + score);
    }

    draw();
  }

  function keyHandler(e) {
    if (e.code === "Space" || e.key === "ArrowUp") {
      e.preventDefault();
      jump();
    }
  }

  document.addEventListener("keydown", keyHandler);

  area.appendChild(button("اقفز!", jump));
  area.appendChild(button("ابدأ من جديد", start));

  function start() {
    clearInterval(timer);
    playerY = 320;
    velocity = 0;
    obstacles = [];
    score = 0;
    frame = 0;
    over = false;
    $("parkourScore").textContent = "النقاط: 0";
    timer = setInterval(tick, 30);
    draw();
  }

  draw();
  cleanupGame = () => {
    clearInterval(timer);
    document.removeEventListener("keydown", keyHandler);
  };
}

/* 9 - مسدسات الليزر الخيالية */

function startLaser() {
  const area = $("gameArea");

  area.innerHTML = `
    <p class="instructions">
      لعبة تصويب خيالية: اضغط على الأهداف المضيئة بالماوس واجمع النقاط.
    </p>
    <p class="game-message" id="laserScore">النقاط: 0</p>
  `;

  const ctx = canvasGame();
  const canvas = $("activeCanvas");

  let targets = [];
  let score = 0;
  let timer;
  let over = false;

  function addTarget() {
    targets.push({
      x: 25 + Math.random() * 290,
      y: 35 + Math.random() * 320,
      size: 15 + Math.random() * 12,
      color: ["#19e6a1", "#ffcc55", "#39a9ff"][Math.floor(Math.random() * 3)]
    });
  }

  function draw() {
    ctx.fillStyle = "#081a2b";
    ctx.fillRect(0, 0, 360, 420);

    targets.forEach(t => {
      ctx.beginPath();
      ctx.fillStyle = t.color;
      ctx.arc(t.x, t.y, t.size, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.strokeStyle = "white";
      ctx.lineWidth = 2;
      ctx.arc(t.x, t.y, t.size - 6, 0, Math.PI * 2);
      ctx.stroke();
    });
  }

  function hit(e) {
    if (over) return;

    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * canvas.width / rect.width;
    const y = (e.clientY - rect.top) * canvas.height / rect.height;

    const index = targets.findIndex(t =>
      Math.hypot(t.x - x, t.y - y) < t.size + 5
    );

    if (index !== -1) {
      targets.splice(index, 1);
      score++;
      $("laserScore").textContent = "النقاط: " + score;
      addTarget();
      draw();
    }
  }

  canvas.addEventListener("click", hit);

  for (let i = 0; i < 5; i++) addTarget();
  draw();

  timer = setInterval(() => {
    if (over) return;
    targets.forEach(t => {
      t.x += Math.random() * 8 - 4;
      t.y += Math.random() * 8 - 4;
      t.x = Math.max(20, Math.min(340, t.x));
      t.y = Math.max(20, Math.min(400, t.y));
    });
    draw();
  }, 250);

  area.appendChild(button("إعادة اللعب", startLaser));

  cleanupGame = () => {
    over = true;
    clearInterval(timer);
    canvas.removeEventListener("click", hit);
  };
}

/* 10 - اضرب الخلد */

function startMole() {
  const area = $("gameArea");
  let score = 0, time = 20, active = -1, timer, interval;
  let finished = false;

  area.innerHTML = `
    <h3>اضغط على الخلد!</h3>
    <p class="game-message" id="moleTime">الوقت: 20</p>
    <p class="game-message" id="moleScore">النقاط: 0</p>
    <div class="mole-grid" id="moleGrid"></div>
  `;

  const grid = $("moleGrid");

  function draw() {
    grid.innerHTML = "";

    for (let i = 0; i < 9; i++) {
      const b = document.createElement("button");
      b.className = "mole-hole" + (i === active ? " active" : "");
      b.textContent = i === active ? "🐹" : "🕳️";

      b.addEventListener("click", () => {
        if (finished) return;

        if (i === active) {
          score++;
          $("moleScore").textContent = "النقاط: " + score;
          active = Math.floor(Math.random() * 9);
          draw();
        }
      });

      grid.appendChild(b);
    }
  }

  function start() {
    clearInterval(timer);
    clearInterval(interval);

    score = 0;
    time = 20;
    finished = false;
    active = Math.floor(Math.random() * 9);

    $("moleTime").textContent = "الوقت: 20";
    $("moleScore").textContent = "النقاط: 0";

    draw();

    interval = setInterval(() => {
      active = Math.floor(Math.random() * 9);
      draw();
    }, 700);

    timer = setInterval(() => {
      time--;
      $("moleTime").textContent = "الوقت: " + time;

      if (time <= 0) {
        finished = true;
        clearInterval(timer);
        clearInterval(interval);
        say("انتهى الوقت! نتيجتك: " + score);
      }
    }, 1000);
  }

  area.appendChild(button("ابدأ من جديد", start));
  start();

  cleanupGame = () => {
    clearInterval(timer);
    clearInterval(interval);
  };
}

/* 11 - صائد النجوم */

function startStars() {
  const area = $("gameArea");

  area.innerHTML = `
    <p class="instructions">حرّك اللاعب بالأسهم أو الأزرار واجمع النجوم وتجنب الحواجز.</p>
    <p class="game-message" id="starsScore">النجوم: 0</p>
  `;

  const ctx = canvasGame();
  const canvas = $("activeCanvas");

  let player = 160;
  let stars = [];
  let blocks = [];
  let score = 0;
  let frame = 0;
  let over = false;
  let timer;
  const keys = {};

  function draw() {
    ctx.fillStyle = "#081a2b";
    ctx.fillRect(0, 0, 360, 420);

    ctx.fillStyle = "#19e6a1";
    ctx.fillRect(player, 350, 38, 38);

    ctx.font = "24px Arial";
    stars.forEach(s => ctx.fillText("⭐", s.x, s.y));
    blocks.forEach(b => {
      ctx.fillStyle = "#ff5555";
      ctx.fillRect(b.x, b.y, 30, 30);
    });
  }

  function tick() {
    if (over) return;

    if (keys.ArrowLeft || keys.a) player -= 5;
    if (keys.ArrowRight || keys.d) player += 5;

    player = Math.max(0, Math.min(322, player));

    frame++;

    if (frame % 45 === 0) {
      stars.push({ x: Math.random() * 330, y: -25 });
    }

    if (frame % 70 === 0) {
      blocks.push({ x: Math.random() * 330, y: -30 });
    }

    stars.forEach(s => s.y += 3);
    blocks.forEach(b => b.y += 4);

    stars = stars.filter(s => {
      if (s.y > 350 && s.y < 390 && s.x > player - 15 && s.x < player + 50) {
        score++;
        $("starsScore").textContent = "النجوم: " + score;
        return false;
      }
      return s.y < 430;
    });

    if (blocks.some(b =>
      player < b.x + 30 && player + 38 > b.x &&
      350 < b.y + 30 && 388 > b.y
    )) {
      over = true;
      clearInterval(timer);
      say("اصطدمت! جمعت " + score + " نجمة.");
    }

    draw();
  }

  function down(e) {
    keys[e.key] = true;
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) e.preventDefault();
  }

  function up(e) {
    keys[e.key] = false;
  }

  document.addEventListener("keydown", down);
  document.addEventListener("keyup", up);

  function start() {
    clearInterval(timer);
    player = 160;
    stars = [];
    blocks = [];
    score = 0;
    frame = 0;
    over = false;
    $("starsScore").textContent = "النجوم: 0";
    timer = setInterval(tick, 30);
    draw();
  }

  const controls = document.createElement("div");
  controls.className = "control-row";
  controls.append(
    button("⬅️", () => player = Math.max(0, player - 25)),
    button("➡️", () => player = Math.min(322, player + 25))
  );

  area.appendChild(controls);
  area.appendChild(button("ابدأ من جديد", start));

  draw();
  cleanupGame = () => {
    clearInterval(timer);
    document.removeEventListener("keydown", down);
    document.removeEventListener("keyup", up);
  };
}


/* 12 - The Dark House: لعبة رعب ثلاثية الأبعاد */
function startHorror3D() {
  const area = $("gameArea");
  area.innerHTML = '<div class="horror-hud"><strong>THE DARK HOUSE</strong><span id="horrorKeys">المفاتيح: 0 / 3</span><p id="horrorMessage">اجمع المفاتيح الثلاثة وافتح باب الخروج. تحرك بـ W A S D.</p></div><div class="horror-stage" id="horrorStage"><p class="horror-loading">جاري تجهيز البيت المظلم...</p></div><div class="horror-controls"><button class="game-btn" data-move="forward">▲</button><div><button class="game-btn" data-move="left">◀</button><button class="game-btn" data-move="back">▼</button><button class="game-btn" data-move="right">▶</button></div><button class="game-btn" id="horrorRestart">إعادة اللعبة</button></div><p class="instructions">على الكمبيوتر: اضغط داخل المشهد لتفعيل الماوس، ثم استخدم WASD للنظر والحركة. على الهاتف استخدم الأزرار.</p>';
  const stage = $("horrorStage"), message = $("horrorMessage"), keyLabel = $("horrorKeys");
  let stopped=false, raf=0, renderer=null, scene=null, camera=null, monster=null, exitDoor=null;
  let yaw=0, pitch=0, pointerLocked=false, found=0, won=false, lost=false;
  const pressed={}, touchMove={}, walls=[], keys3D=[];
  let resizeHandler=null;
  function loadThree() {
    if (window.THREE) return Promise.resolve();
    if (window.__jindoThreeLoading) return window.__jindoThreeLoading;
    window.__jindoThreeLoading = new Promise((resolve,reject)=>{
      const s=document.createElement("script");
      s.src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
      s.onload=resolve; s.onerror=()=>reject(new Error("تعذر تحميل مكتبة 3D. تأكد من اتصال الإنترنت."));
      document.head.appendChild(s);
    });
    return window.__jindoThreeLoading;
  }
  function addWall(x,z,w,d) {
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,3.2,d),new THREE.MeshStandardMaterial({color:0x252832,roughness:1}));
    m.position.set(x,1.6,z); scene.add(m);
    walls.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
  }
  function resize() {
    if (!renderer || !camera) return;
    const w=Math.max(300,stage.clientWidth), h=Math.max(230,Math.min(520,Math.round(w*.62)));
    renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
  }
  function endGame(text,success) {
    if (won||lost||stopped) return;
    won=success; lost=!success; message.textContent=text; message.classList.add("horror-result");
  }
  function build() {
    scene=new THREE.Scene(); scene.background=new THREE.Color(0x03050a); scene.fog=new THREE.FogExp2(0x05070c,.052);
    camera=new THREE.PerspectiveCamera(72,1,.1,80); camera.position.set(0,1.65,9);
    renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"low-power"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)); renderer.shadowMap.enabled=false;
    renderer.outputEncoding=THREE.sRGBEncoding; renderer.domElement.className="horror-canvas";
    stage.innerHTML=""; stage.appendChild(renderer.domElement); resize();
    scene.add(new THREE.HemisphereLight(0x68748a,0x101018,.32));
    const glow=new THREE.PointLight(0x244b70,.65,18); glow.position.set(0,2.4,1); scene.add(glow);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(26,26),new THREE.MeshStandardMaterial({color:0x151820,roughness:1}));
    floor.rotation.x=-Math.PI/2; scene.add(floor);
    const ceiling=new THREE.Mesh(new THREE.PlaneGeometry(26,26),new THREE.MeshStandardMaterial({color:0x090b10,side:THREE.DoubleSide}));
    ceiling.rotation.x=Math.PI/2; ceiling.position.y=3.2; scene.add(ceiling);
    addWall(0,-12.5,26,1); addWall(0,12.5,26,1); addWall(-12.5,0,1,26); addWall(12.5,0,1,26);
    /* ممرات مفتوحة حتى يستطيع اللاعب الوصول إلى المفاتيح وباب الخروج */
    exitDoor=new THREE.Mesh(new THREE.BoxGeometry(2.2,2.8,.25),new THREE.MeshStandardMaterial({color:0x35251e}));
    exitDoor.position.set(0,1.4,-11.85); scene.add(exitDoor);
    const lamp=new THREE.PointLight(0x9b4b35,.9,6); lamp.position.set(0,2.7,-10); scene.add(lamp);
    const beam=new THREE.SpotLight(0xc8e5ff,2.8,18,Math.PI/5,.45,1.4); camera.add(beam); beam.target.position.set(0,0,-1); camera.add(beam.target); scene.add(camera);
    [[-9,1,7],[8,1,-1],[-3,1,-10]].forEach(([x,y,z])=>{
      const g=new THREE.Group();
      const mat=new THREE.MeshStandardMaterial({color:0xffd45c,emissive:0x9b6812,emissiveIntensity:1.3});
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.22,.065,8,18),mat); ring.rotation.y=Math.PI/2; g.add(ring);
      const stem=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.5,8),mat); stem.rotation.z=Math.PI/2; stem.position.x=.28; g.add(stem);
      g.position.set(x,y,z); scene.add(g); keys3D.push(g);
    });
    monster=new THREE.Group();
    const monsterMat=new THREE.MeshStandardMaterial({color:0x11131b,roughness:1});
    const body=new THREE.Mesh(new THREE.CylinderGeometry(.38,.5,1.25,10),monsterMat); body.position.y=1.05; monster.add(body);
    const lower=new THREE.Mesh(new THREE.SphereGeometry(.39,10,8),monsterMat); lower.position.y=.48; monster.add(lower);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.42,12,10),new THREE.MeshStandardMaterial({color:0x20232c})); head.position.y=1.85; monster.add(head);
    [-.15,.15].forEach(x=>{const eye=new THREE.Mesh(new THREE.SphereGeometry(.065,8,8),new THREE.MeshBasicMaterial({color:0xff334c})); eye.position.set(x,1.9,-.35); monster.add(eye);});
    monster.position.set(1,0,-5); scene.add(monster);
    renderer.domElement.addEventListener("click",()=>{if(!stopped&&!won&&!lost&&renderer.domElement.requestPointerLock) renderer.domElement.requestPointerLock();});
    resizeHandler=resize; window.addEventListener("resize",resizeHandler);
    document.addEventListener("pointerlockchange",pointerChange);
    document.addEventListener("mousemove",mouseMove);
    document.addEventListener("keydown",keyDown); document.addEventListener("keyup",keyUp);
    animate();
  }
  function pointerChange(){pointerLocked=!!renderer&&document.pointerLockElement===renderer.domElement;}
  function mouseMove(e){if(!pointerLocked||stopped)return; yaw-=e.movementX*.0022; pitch=Math.max(-.65,Math.min(.65,pitch-e.movementY*.0018));}
  function keyDown(e){const k=e.key.toLowerCase(); if(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"].includes(k))e.preventDefault(); pressed[k]=true;}
  function keyUp(e){pressed[e.key.toLowerCase()]=false;}
  function collides(x,z){const r=.38;if(Math.abs(x)>11.4||Math.abs(z)>11.4)return true;return walls.some(w=>x+r>w.minX&&x-r<w.maxX&&z+r>w.minZ&&z-r<w.maxZ);}
  function animate(){
    if(stopped||!renderer)return; raf=requestAnimationFrame(animate);
    const f=(pressed.w||pressed.arrowup||touchMove.forward?1:0)-(pressed.s||pressed.arrowdown||touchMove.back?1:0);
    const s=(pressed.d||pressed.arrowright||touchMove.right?1:0)-(pressed.a||pressed.arrowleft||touchMove.left?1:0);
    const dx=(Math.sin(yaw)*f+Math.cos(yaw)*s)*.105, dz=(-Math.cos(yaw)*f+Math.sin(yaw)*s)*.105;
    if(!collides(camera.position.x+dx,camera.position.z))camera.position.x+=dx;
    if(!collides(camera.position.x,camera.position.z+dz))camera.position.z+=dz;
    camera.rotation.order="YXZ"; camera.rotation.y=yaw; camera.rotation.x=pitch;
    keys3D.forEach((k,i)=>{if(!k.visible)return;k.rotation.y+=.035;k.position.y=1+Math.sin(Date.now()*.003+i)*.12;if(camera.position.distanceTo(k.position)<1.15){k.visible=false;found++;keyLabel.textContent="المفاتيح: "+found+" / 3";message.textContent=found===3?"جمعت كل المفاتيح! اتجه إلى باب الخروج.":"وجدت مفتاحًا! أكمل البحث...";if(found===3)exitDoor.material=new THREE.MeshStandardMaterial({color:0x147b5b,emissive:0x06442e});}});
    const v=new THREE.Vector3(camera.position.x-monster.position.x,0,camera.position.z-monster.position.z), distance=v.length();
    if(distance>.001){v.normalize();monster.position.addScaledVector(v,.018);monster.rotation.y=Math.atan2(v.x,v.z);}
    if(distance<1.25)endGame("أمسك بك الظل! اضغط إعادة اللعبة وحاول مرة أخرى.",false);
    if(found===3&&camera.position.distanceTo(exitDoor.position)<2.2)endGame("نجحت في الهروب من البيت المظلم! 🎉",true);
    renderer.render(scene,camera);
  }
  function restart(){
    stopped=true; cancelAnimationFrame(raf);
    if(renderer){renderer.dispose();renderer.domElement.remove();}
    stopped=false; raf=0; found=0; won=false; lost=false; yaw=0; pitch=0;
    Object.keys(pressed).forEach(k=>delete pressed[k]); keys3D.length=0; walls.length=0;
    keyLabel.textContent="المفاتيح: 0 / 3"; message.textContent="اجمع المفاتيح الثلاثة وافتح باب الخروج. تحرك بـ W A S D."; message.classList.remove("horror-result");
    loadThree().then(build).catch(err=>{stage.textContent=err.message;});
  }
  area.querySelectorAll("[data-move]").forEach(b=>{
    const dir=b.dataset.move, down=e=>{e.preventDefault();touchMove[dir]=true;}, up=e=>{e.preventDefault();touchMove[dir]=false;};
    b.addEventListener("pointerdown",down); ["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,up));
  });
  $("horrorRestart").addEventListener("click",restart);
  loadThree().then(build).catch(err=>{stage.textContent=err.message;});
  cleanupGame=()=>{
    stopped=true; cancelAnimationFrame(raf);
    if(renderer){renderer.dispose();renderer.domElement.remove();}
    if(document.pointerLockElement)document.exitPointerLock();
    document.removeEventListener("pointerlockchange",pointerChange);
    document.removeEventListener("mousemove",mouseMove);
    document.removeEventListener("keydown",keyDown); document.removeEventListener("keyup",keyUp);
    if(resizeHandler)window.removeEventListener("resize",resizeHandler);
  };
}

/* تشغيل الموقع */

createCategories();
renderGames();

/* ترحيب الموقع وموسيقى خلفية أصلية مولّدة برمجيًا */
let jindoAudioContext = null;
let jindoMusicTimer = null;
let jindoMusicStep = 0;
function toggleJindoMusic() {
  const control = document.getElementById("musicToggle");
  if (!control) return;
  if (jindoMusicTimer) {
    clearInterval(jindoMusicTimer);
    jindoMusicTimer = null;
    control.textContent = "♫ تشغيل الموسيقى";
    control.classList.remove("playing");
    return;
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) { control.textContent = "الصوت غير مدعوم"; return; }
  jindoAudioContext = jindoAudioContext || new AudioCtx();
  jindoAudioContext.resume();
  const melody = [392,494,587,494,440,523,659,523,392,494,587,784,659,587,494,440];
  function playNote() {
    if (!jindoAudioContext) return;
    const now = jindoAudioContext.currentTime;
    const osc = jindoAudioContext.createOscillator();
    const gain = jindoAudioContext.createGain();
    osc.type = "sine";
    osc.frequency.value = melody[jindoMusicStep % melody.length];
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    osc.connect(gain); gain.connect(jindoAudioContext.destination);
    osc.start(now); osc.stop(now + 0.44);
    jindoMusicStep++;
  }
  playNote();
  jindoMusicTimer = setInterval(playNote, 430);
  control.textContent = "♫ إيقاف الموسيقى";
  control.classList.add("playing");
}
document.addEventListener("DOMContentLoaded", () => {
  const welcome = document.getElementById("welcomeScreen");
  const enter = document.getElementById("enterSite");
  const music = document.getElementById("musicToggle");
  if (enter && welcome) enter.addEventListener("click", () => welcome.classList.add("hidden"));
  if (music) music.addEventListener("click", toggleJindoMusic);
});
