document.addEventListener("DOMContentLoaded", function () {
  const grid = document.getElementById("grid");
  const status = document.getElementById("status");
  const nextBtn = document.getElementById("nextBtn");
  const helpBtn = document.getElementById("helpBtn");
  const musicBtn = document.getElementById("musicBtn");
  const soundBtn = document.getElementById("soundBtn");
  const pathTypeElement = document.getElementById("pathType");
  const pathTypeButtons = document.querySelectorAll(".path-type-btn");

  const clickSound = document.getElementById("clickSound");
  const winSound = document.getElementById("winSound");
  const loseSound = document.getElementById("loseSound");
  const bgMusic = document.getElementById("bgMusic");

  const rows = 8;
  const cols = 10;
  let cubes = [];
  let path = [];
  let gameActive = false;
  let userPath = [];
  let currentPathType = "zigzag";
  let soundEnabled = true;
  let musicEnabled = false;

  function initializeGrid() {
    grid.innerHTML = "";
    cubes = [];
    path = [];
    userPath = [];
    gameActive = false;

    status.textContent = "Move your mouse over the red start to begin!";
    status.style.color = "#ffdd00";

    for (let i = 0; i < rows; i++) {
      cubes[i] = [];
      for (let j = 0; j < cols; j++) {
        const cube = document.createElement("div");
        cube.className = "cube";
        cube.dataset.row = i;
        cube.dataset.col = j;

        cube.addEventListener("mouseenter", () => handleCubeEnter(i, j));

        grid.appendChild(cube);
        cubes[i][j] = cube;
      }
    }

    generatePath();
  }

  function playSound(sound) {
    if (soundEnabled) {
      sound.currentTime = 0;
      sound.play().catch((e) => console.log("Audio play failed:", e));
    }
  }

  function toggleMusic() {
    musicEnabled = !musicEnabled;
    if (musicEnabled) {
      bgMusic.play().catch((e) => console.log("Music play failed:", e));
      musicBtn.textContent = "🔊 Music";
    } else {
      bgMusic.pause();
      musicBtn.textContent = "🔇 Music";
    }
  }

  function toggleSound() {
    soundEnabled = !soundEnabled;
    soundBtn.textContent = soundEnabled ? "🔊 Sound" : "🔇 Sound";
  }

  function setPathType(type) {
    playSound(clickSound);
    currentPathType = type;
    pathTypeButtons.forEach((btn) => {
      if (btn.dataset.type === type) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    let typeName = "";
    switch (type) {
      case "zigzag":
        typeName = "Random Zigzag";
        break;
      case "spiral":
        typeName = "Spiral Pattern";
        break;
      case "maze":
        typeName = "Maze-like";
        break;
    }

    pathTypeElement.textContent = `Path Type: ${typeName}`;
    initializeGrid();
  }

  function showHelp() {
    playSound(clickSound);
    alert(
      "How to Play:\n\n1. Move your mouse over the red START cube to begin\n2. Navigate to the green FINISH cube\n3. Follow the blue path or find your own shortcut\n4. If you move over a gray cube, you lose!\n5. Click 'New Path' to generate a different path"
    );
  }

  function generatePath() {
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        cubes[i][j].classList.remove(
          "start",
          "finish",
          "path",
          "error",
          "user-path"
        );
      }
    }

    const startRow = Math.floor(Math.random() * rows);
    cubes[startRow][0].classList.add("start");

    const finishRow = Math.floor(rows / 2);
    cubes[finishRow][cols - 1].classList.add("finish");

    switch (currentPathType) {
      case "zigzag":
        generateZigzagPath(startRow, finishRow);
        break;
      case "spiral":
        generateSpiralPath(startRow, finishRow);
        break;
      case "maze":
        generateMazePath(startRow, finishRow);
        break;
      default:
        generateZigzagPath(startRow, finishRow);
    }

    gameActive = false;
    userPath = [];
  }

  function generateZigzagPath(startRow, finishRow) {
    let currentRow = startRow;
    let currentCol = 0;

    path = [{ row: currentRow, col: currentCol }];

    while (currentCol < cols - 1 || currentRow !== finishRow) {
      if (currentRow !== finishRow) {
        if (Math.random() < 0.7) {
          currentRow += currentRow < finishRow ? 1 : -1;
        } else if (currentCol < cols - 1) {
          currentCol++;
        }
      }
      else if (currentCol < cols - 1) {
        if (Math.random() < 0.8) {
          currentCol++;
        } else {
          if (
            currentRow > 0 &&
            (Math.random() < 0.5 || currentRow === rows - 1)
          ) {
            currentRow--;
          } else if (currentRow < rows - 1) {
            currentRow++;
          }
        }
      }

      currentRow = Math.max(0, Math.min(rows - 1, currentRow));
      currentCol = Math.max(0, Math.min(cols - 1, currentCol));

      path.push({ row: currentRow, col: currentCol });

      if (path.length > rows * cols * 2) {
        break;
      }
    }

    ensurePathToFinish(currentRow, currentCol, finishRow);

    removeDuplicatePathSteps();

    markPath();
  }

  function generateSpiralPath(startRow, finishRow) {
    let currentRow = startRow;
    let currentCol = 0;

    path = [{ row: currentRow, col: currentCol }];

    let direction = "right";
    let steps = 1;
    let stepCount = 0;
    let turns = 0;

    while (currentCol < cols - 1 || currentRow !== finishRow) {
      switch (direction) {
        case "right":
          if (currentCol < cols - 1) currentCol++;
          break;
        case "down":
          if (currentRow < rows - 1) currentRow++;
          break;
        case "left":
          if (currentCol > 0) currentCol--;
          break;
        case "up":
          if (currentRow > 0) currentRow--;
          break;
      }

      path.push({ row: currentRow, col: currentCol });
      stepCount++;

      if (stepCount >= steps) {
        turns++;
        stepCount = 0;

        switch (direction) {
          case "right":
            direction = "down";
            break;
          case "down":
            direction = "left";
            break;
          case "left":
            direction = "up";
            break;
          case "up":
            direction = "right";
            break;
        }

        if (turns % 2 === 0) {
          steps++;
        }
      }

      if (path.length > rows * cols * 2) {
        break;
      }
    }

    ensurePathToFinish(currentRow, currentCol, finishRow);

    removeDuplicatePathSteps();

    markPath();
  }

  function generateMazePath(startRow, finishRow) {
    let currentRow = startRow;
    let currentCol = 0;

    path = [{ row: currentRow, col: currentCol }];

    while (currentCol < cols - 1 || currentRow !== finishRow) {
      if (currentRow !== finishRow) {
        if (Math.random() < 0.6) {
          currentRow += currentRow < finishRow ? 1 : -1;
        } else {
          const moves = [];
          if (currentCol < cols - 1) moves.push("right");
          if (currentRow > 0) moves.push("up");
          if (currentRow < rows - 1) moves.push("down");

          if (moves.length > 0) {
            const move = moves[Math.floor(Math.random() * moves.length)];
            switch (move) {
              case "right":
                currentCol++;
                break;
              case "up":
                currentRow--;
                break;
              case "down":
                currentRow++;
                break;
            }
          }
        }
      }
      else if (currentCol < cols - 1) {
        if (Math.random() < 0.7) {
          currentCol++;
        } else {
          if (
            currentRow > 0 &&
            (Math.random() < 0.5 || currentRow === rows - 1)
          ) {
            currentRow--;
          } else if (currentRow < rows - 1) {
            currentRow++;
          }
        }
      }

      currentRow = Math.max(0, Math.min(rows - 1, currentRow));
      currentCol = Math.max(0, Math.min(cols - 1, currentCol));

      path.push({ row: currentRow, col: currentCol });

      if (path.length > rows * cols * 2) {
        break;
      }
    }

    ensurePathToFinish(currentRow, currentCol, finishRow);

    removeDuplicatePathSteps();

    markPath();
  }

  function ensurePathToFinish(currentRow, currentCol, finishRow) {
    if (currentRow !== finishRow || currentCol !== cols - 1) {
      while (currentCol < cols - 1) {
        currentCol++;
        path.push({ row: currentRow, col: currentCol });
      }
      while (currentRow !== finishRow) {
        if (currentRow < finishRow) {
          currentRow++;
        } else {
          currentRow--;
        }
        path.push({ row: currentRow, col: currentCol });
      }
    }
  }

  function removeDuplicatePathSteps() {
    const uniquePath = [];
    const seen = new Set();

    for (const step of path) {
      const key = `${step.row},${step.col}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniquePath.push(step);
      }
    }

    path = uniquePath;
  }

  function markPath() {
    for (const step of path) {
      if (
        !cubes[step.row][step.col].classList.contains("start") &&
        !cubes[step.row][step.col].classList.contains("finish")
      ) {
        cubes[step.row][step.col].classList.add("path");
      }
    }
  }

  function handleCubeEnter(row, col) {
    if (!gameActive) {
      if (cubes[row][col].classList.contains("start")) {
        gameActive = true;
        userPath = [{ row, col }];
        status.textContent = "Find your way to the green finish!";
      }
      return;
    }

    const alreadyVisited = userPath.some(
      (coord) => coord.row === row && coord.col === col
    );
    if (alreadyVisited) {
      return; 
    }

    const lastPos = userPath[userPath.length - 1];
    const rowDiff = Math.abs(row - lastPos.row);
    const colDiff = Math.abs(col - lastPos.col);

    const isAdjacent = rowDiff <= 1 && colDiff <= 1;

    if (isAdjacent) {
      const isValid =
        cubes[row][col].classList.contains("start") ||
        cubes[row][col].classList.contains("finish") ||
        cubes[row][col].classList.contains("path");

      if (isValid) {
        userPath.push({ row, col });

        if (
          !cubes[row][col].classList.contains("start") &&
          !cubes[row][col].classList.contains("finish")
        ) {
          cubes[row][col].classList.add("user-path");
        }

        if (cubes[row][col].classList.contains("finish")) {
          status.innerHTML =
            '<div class="win-message">You Win! Path Completed in ' +
            userPath.length +
            " moves!</div>";
          playSound(winSound);
          gameActive = false;
        }
      } else {
        cubes[row][col].classList.add("error");
        status.textContent = "Game Over! Your mouse went off the path!";
        status.style.color = "#ff5252";
        playSound(loseSound);
        gameActive = false;
      }
    }
  }

  nextBtn.addEventListener("click", function () {
    playSound(clickSound);
    initializeGrid();
  });

  helpBtn.addEventListener("click", showHelp);
  musicBtn.addEventListener("click", toggleMusic);
  soundBtn.addEventListener("click", toggleSound);

  pathTypeButtons.forEach((btn) => {
    btn.addEventListener("click", () => setPathType(btn.dataset.type));
  });

  initializeGrid();
});
