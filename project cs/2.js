var gridSize; // Grid size entered by the user
var fielderCount = 1; // Number of fielders
var score = 0; // Player's score
var scores = [0, 1, 2, 3, 4, 6];
var achievements = {
  fours: { name: 'Four Hitter', condition: 0, completed: false },
  sixes: { name: 'Six Hitter', condition: 0, completed: false }
};
var lives = 3;
var powerUps = [
  { type: 'increase-Score', value: 10},
  { type: 'reveal', duration: 200 }
];
var target;
var playerName;
function playSound(soundFile) {
  var audio = new Audio(soundFile);
  audio.play();
}

// Prompt the user to enter the grid size and target
function promptGridSize() {
  playerName= parseInt(prompt('Enter the playerName:'));
  gridSize = parseInt(prompt('Enter the grid size:'));
  target = Math.floor(Math.random() * 31) + 20; // Random target between 20 and 50
  achievements.fours.condition = parseInt(prompt('Enter the number of fours for the achievement:'));
  achievements.sixes.condition = parseInt(prompt('Enter the number of sixes for the achievement:'));
  document.documentElement.style.setProperty('--n', gridSize);
  document.getElementById('target').textContent = target;
  document.getElementById('target').style.color = 'red'; // Change target color to red
  document.getElementById('lifes').style.color = 'red'; // Change lifes color to red
  
}

// Generate the game board
function generateBoard() {
  var board = document.querySelector('.board');
  board.innerHTML = '';

  for (var i = 0; i < gridSize * gridSize; i++) {
    var block = document.createElement('div');
    block.className = 'block';
    block.addEventListener('click', clickBlock);
    board.appendChild(block);
  }

  allocateFielders();
  allocatePowerUps(); // Allocate power-ups on the board
}

// Allocate random fielders on the board
function allocateFielders() {
  var blocks = document.querySelectorAll('.block');
  var fielderIndices = generateRandomIndices(fielderCount, gridSize * gridSize);

  blocks.forEach(function (block, index) {
    if (fielderIndices.includes(index)) {
      block.classList.add('fielder');
    }
  });
}

// Allocate random power-ups on the board
function allocatePowerUps() {
  var blocks = document.querySelectorAll('.block');
  var powerUpIndices = generateRandomIndices(4, gridSize * gridSize); // Assume 4 power-ups
  powerUpIndices.forEach(function (index) {
    var block = blocks[index];
    var powerUp = powerUps[Math.floor(Math.random() * powerUps.length)];
    block.classList.add('power-up');
    block.dataset.powerUp = powerUp.type;
  });
}

// Handle block click event
function clickBlock(event) {
  var block = event.target;

  if (block.classList.contains('fielder')) {
    playSound('out.mp3');
    block.style.backgroundColor = 'red';
    setTimeout(function () {
      endGame(false);
    }, 1000);
  } else if (block.classList.contains('power-up')) {
    block.style.backgroundColor = 'green';
    activatePowerUp(block.dataset.powerUp); // Activate the power-up
  } else {
    var run = Math.floor(Math.random() * scores.length); 

    if (scores[run] === 6 || scores[run] === 4) {
      block.style.backgroundColor = 'blue';
      score += scores[run];
      block.textContent = scores[run];
      if (scores[run] === 6) {
        playSound('six.mp3');
        // Play the crowd cheering sound for score 6
        if (!achievements.sixes.completed && score >= achievements.sixes.condition) {
          achievements.sixes.completed = true;
        }
      } else if (scores[run] === 4) {
        playSound('four.mp3');
        if (!achievements.fours.completed && score >= achievements.fours.condition) {
          achievements.fours.completed = true;
        // Play the crowd cheering sound for score 4
        }
      }
    } else if (scores[run] === 0) {
      playSound('no run.mp3');
      block.style.backgroundColor = 'white';
      score += scores[run];
      block.textContent = scores[run];
    } else {
      playSound('hit.mp3');
      block.style.backgroundColor = 'orange';
      score += scores[run];
      block.textContent = scores[run];
    }

    document.getElementById('score').textContent = score;
    block.removeEventListener('click', clickBlock);

    if (score >= target) {
      setTimeout(function () {
        playSound('score.mp3');
        setTimeout(function () {
          endGame(true);
        }, 1000);
      }, 500);
    }
  }
}

// Activate the power-up
function activatePowerUp(powerUpType) {
  if (powerUpType === 'increase-Score') {// Example: increased score by 10
    playSound('powerup.mp3');
    
    score += 10;
    
    document.getElementById('score').textContent = score;
    if (score>=target){
      endGame(true);
    }
  } else if (powerUpType === 'reveal') {
    playSound('reveal.mp3');
    var fielderBlocks = document.querySelectorAll('.fielder');
    fielderBlocks.forEach(function (block) {
      block.style.backgroundColor = 'yellow';
    });

    setTimeout(function () {
      fielderBlocks.forEach(function (block) {
        block.style.backgroundColor = '';
      });
    }, 200);
  }
}

// End the game and disable block clicks
function endGame(isWin) {
  var blocks = document.querySelectorAll('.block');
  blocks.forEach(function (block) {
    block.removeEventListener('click', clickBlock);
  });

  if (isWin) {
    playSound('win.mp3');
    alert('You Win! Final Score: ' + score);
    displayAchievements();
  } else {
    var lifesElement = document.getElementById('lifes');
    var remainingLifes = parseInt(lifesElement.textContent);
    remainingLifes--;

    lifesElement.textContent = remainingLifes;

    if (remainingLifes === 0) {
      playSound('lost.mp3');
      alert('You Lost! Final Score: ' + score);
      displayAchievements();
    } else {
      alert('You are Out! Remaining Lifes: ' + remainingLifes);
      generateBoard(); // Start a new game with the updated lives
    }
  }
}

// Display the completed achievements
function displayAchievements() {
  var completedAchievements = Object.keys(achievements)
    .filter(function (key) {
      return achievements[key].completed;
    })
    .map(function (key) {
      return achievements[key].name;
    });

  if (completedAchievements.length > 0) {
    alert('Completed Achievements: ' + completedAchievements.join(', '));
  }
}

// Start a new game
function newGame() {
  playSound('ipl.mp3');
  score = 0;
  lives = 3;
  document.getElementById('score').textContent = score;
  document.getElementById('lifes').textContent = '3';
  promptGridSize();
  generateBoard();
  
}

// Generate an array of random indices
function generateRandomIndices(count, max) {
  var indices = [];
  while (indices.length < count) {
    var index = Math.floor(Math.random() * max);
    if (!indices.includes(index)) {
      indices.push(index);
    }
  }
  return indices;
}

// Start the game
promptGridSize(); // Prompt for the initial grid size and target
generateBoard();
