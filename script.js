/*
  =============================================
  GUESS THE NUMBER - JavaScript (script.js)
  =============================================
  This file controls all the LOGIC of the game:
  - Generating a random number
  - Checking the player's guess
  - Showing hints and feedback
  - Tracking attempts
  - Restarting the game

  HOW TO READ THIS FILE:
  It's split into sections. Each section has
  a comment explaining what it does.
  =============================================
*/


/* ===== 1. GAME CONFIGURATION =====================================
   These are the settings you can easily change
   without touching the rest of the code.
   ================================================================= */
const MAX_ATTEMPTS = 10;   // How many guesses the player gets
const MIN_NUMBER   = 1;    // Lowest possible secret number
const MAX_NUMBER   = 100;  // Highest possible secret number


/* ===== 2. GAME STATE VARIABLES ====================================
   These variables hold the current state of the game.
   They are updated as the game progresses.
   ================================================================= */
let secretNumber;     // The random number the player needs to guess
let attemptsLeft;     // How many guesses remain
let gameOver;         // true = game ended (win or lose), false = still playing
let guessHistory;     // Array (list) storing all the player's past guesses


/* ===== 3. GRABBING HTML ELEMENTS ==================================
   We grab references to the HTML elements we'll need to update.
   document.getElementById() finds an element by its id="..." attribute.
   ================================================================= */
const guessInput    = document.getElementById('guessInput');
const submitBtn     = document.getElementById('submitBtn');
const feedbackIcon  = document.getElementById('feedbackIcon');
const feedbackText  = document.getElementById('feedbackText');
const feedbackBox   = document.querySelector('.feedback');
const attemptsBar   = document.getElementById('attemptsBar');
const historyList   = document.getElementById('historyList');
const historySection = document.getElementById('historySection');


/* ===== 4. INITIALIZE THE GAME =====================================
   This function sets up a fresh new game.
   It runs once when the page loads AND when
   the "New Game" button is clicked.
   ================================================================= */
function initGame() {
  // Math.random() returns a decimal between 0 and 1 (e.g. 0.73)
  // Math.floor() removes the decimal part (rounds down)
  // So this gives a whole number between MIN_NUMBER and MAX_NUMBER
  secretNumber  = Math.floor(Math.random() * (MAX_NUMBER - MIN_NUMBER + 1)) + MIN_NUMBER;
  attemptsLeft  = MAX_ATTEMPTS;
  gameOver      = false;
  guessHistory  = [];

  // Reset the feedback box to its default state
  setFeedback('🎯', 'Make your first guess!', '');

  // Clear any previous guess chips from the history list
  historyList.innerHTML = '';

  // Hide the history section (shown only after first guess)
  historySection.classList.remove('visible');

  // Re-enable the input field and submit button
  guessInput.disabled = false;
  submitBtn.disabled  = false;

  // Focus the input so the player can start typing immediately
  guessInput.value = '';
  guessInput.focus();

  // Draw the attempt dots
  buildAttemptsBar();

  // Log to console so you can test/cheat during development!
  // Remove this line before sharing the finished game.
  console.log('🤫 Secret number (for testing):', secretNumber);
}


/* ===== 5. BUILD THE ATTEMPTS BAR ==================================
   Creates 10 dot elements inside #attemptsBar.
   Each dot represents one remaining attempt.
   ================================================================= */
function buildAttemptsBar() {
  attemptsBar.innerHTML = ''; // Clear any old dots first

  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    const dot = document.createElement('div');  // Create a <div>
    dot.classList.add('attempt-dot');           // Give it the CSS class
    dot.id = `dot-${i}`;                        // Unique id: dot-0, dot-1, etc.

    // Stagger the animation so dots appear one by one
    dot.style.animationDelay = `${i * 40}ms`;

    attemptsBar.appendChild(dot);  // Add dot to the bar in HTML
  }
}


/* ===== 6. SUBMIT GUESS ============================================
   Called when the player clicks "Submit" or presses Enter.
   This is the main game logic function.
   ================================================================= */
function submitGuess() {
  // If game is already over, do nothing
  if (gameOver) return;

  // Read the value from the input field
  // parseInt() converts the text string to a whole number
  const userGuess = parseInt(guessInput.value);

  // --- INPUT VALIDATION ---
  // Make sure the player actually typed a valid number
  if (isNaN(userGuess)) {
    // isNaN = "is Not a Number" — true if input was blank or non-numeric
    setFeedback('⚠️', 'Please enter a number first!', '');
    shakeCard();
    guessInput.focus();
    return;  // Stop here, don't process further
  }

  if (userGuess < MIN_NUMBER || userGuess > MAX_NUMBER) {
    setFeedback('⚠️', `Enter a number between ${MIN_NUMBER} and ${MAX_NUMBER}.`, '');
    shakeCard();
    guessInput.focus();
    return;
  }

  if (guessHistory.includes(userGuess)) {
    setFeedback('🔁', `You already tried ${userGuess}! Pick another.`, '');
    shakeCard();
    guessInput.focus();
    return;
  }

  // --- VALID GUESS: PROCESS IT ---

  // Decrease the remaining attempts count
  attemptsLeft--;

  // Add this guess to our history list
  guessHistory.push(userGuess);

  // Mark one dot as "used"
  markDotUsed(MAX_ATTEMPTS - attemptsLeft - 1);

  // Clear the input field for the next guess
  guessInput.value = '';
  guessInput.focus();

  // --- COMPARE GUESS TO SECRET NUMBER ---

  if (userGuess === secretNumber) {
    // 🎉 CORRECT GUESS!
    const attemptsUsed = MAX_ATTEMPTS - attemptsLeft;
    setFeedback(
      '🎉',
      `Correct! It was ${secretNumber}! You got it in ${attemptsUsed} attempt${attemptsUsed !== 1 ? 's' : ''}!`,
      'state-win'
    );
    addGuessChip(userGuess, 'chip-win');
    bounceCard();
    launchConfetti();
    endGame();

  } else if (attemptsLeft === 0) {
    // 💀 OUT OF ATTEMPTS — GAME OVER
    setFeedback(
      '💀',
      `Game over! The number was ${secretNumber}. Better luck next time!`,
      'state-over'
    );
    addGuessChip(userGuess, 'chip-high');
    endGame();

  } else if (userGuess > secretNumber) {
    // GUESS IS TOO HIGH
    const hint = getHotColdHint(userGuess);
    setFeedback('📈', `Too high! ${hint} (${attemptsLeft} left)`, 'state-high');
    addGuessChip(userGuess, 'chip-high');
    shakeCard();

  } else {
    // GUESS IS TOO LOW
    const hint = getHotColdHint(userGuess);
    setFeedback('📉', `Too low! ${hint} (${attemptsLeft} left)`, 'state-low');
    addGuessChip(userGuess, 'chip-low');
    shakeCard();
  }
}


/* ===== 7. HOT / COLD HINT =========================================
   Gives a proximity hint based on how close the guess is.
   This is a bonus feature to make the game more interesting.
   ================================================================= */
function getHotColdHint(guess) {
  const distance = Math.abs(secretNumber - guess);  // How far away is the guess?

  if (distance <= 3)  return '🔥 Burning hot!';
  if (distance <= 8)  return '🌶 Very warm!';
  if (distance <= 15) return '😐 Getting warmer...';
  if (distance <= 25) return '❄️ Quite cold.';
  return '🧊 Freezing!';
}


/* ===== 8. HELPER: SET FEEDBACK ====================================
   Updates the feedback box with a new icon, message, and CSS state.

   Parameters:
   - icon:      The emoji to show (e.g. '🎉')
   - message:   The text hint to display
   - stateClass: A CSS class for coloring ('state-win', 'state-high', etc.)
   ================================================================= */
function setFeedback(icon, message, stateClass) {
  // Remove any existing state classes first
  feedbackBox.classList.remove('state-high', 'state-low', 'state-win', 'state-over', 'shake', 'bounce');

  feedbackIcon.textContent = icon;
  feedbackText.textContent = message;

  // Add the new state class if one was provided
  if (stateClass) {
    feedbackBox.classList.add(stateClass);
  }
}


/* ===== 9. HELPER: ANIMATIONS ======================================
   These functions trigger CSS animations on the feedback box.
   We add the class, then remove it after animation ends
   so it can be triggered again next time.
   ================================================================= */
function shakeCard() {
  feedbackBox.classList.remove('shake');
  // Small timeout ensures the class is re-added even if it was just there
  void feedbackBox.offsetWidth;  // Trick to force browser to "notice" removal
  feedbackBox.classList.add('shake');
}

function bounceCard() {
  feedbackBox.classList.remove('bounce');
  void feedbackBox.offsetWidth;
  feedbackBox.classList.add('bounce');
}


/* ===== 10. HELPER: MARK ATTEMPT DOT ================================
   Turns a dot from orange (active) to dark gray (used).
   'index' is which dot to mark (0 = first, 9 = last).
   ================================================================= */
function markDotUsed(index) {
  const dot = document.getElementById(`dot-${index}`);
  if (dot) {
    dot.classList.add('used');
  }
}


/* ===== 11. HELPER: ADD GUESS CHIP =================================
   Adds a small badge showing the guess to the history list.
   'chipClass' controls the color (chip-high, chip-low, chip-win).
   ================================================================= */
function addGuessChip(guess, chipClass) {
  // Show the history section container if it's hidden
  historySection.classList.add('visible');

  // Create the chip element
  const chip = document.createElement('span');
  chip.classList.add('guess-chip', chipClass);
  chip.textContent = guess;

  // Add stagger delay so chips animate in one by one
  chip.style.animationDelay = `${(guessHistory.length - 1) * 50}ms`;

  historyList.appendChild(chip);
}


/* ===== 12. END GAME ================================================
   Called when the player wins or runs out of attempts.
   Disables input so they can't keep guessing.
   ================================================================= */
function endGame() {
  gameOver = true;
  guessInput.disabled = true;
  submitBtn.disabled  = true;
}


/* ===== 13. RESTART GAME ============================================
   Called when the "New Game" button is clicked.
   Just runs initGame() again to reset everything.
   ================================================================= */
function restartGame() {
  initGame();
}


/* ===== 14. ALLOW PRESSING "ENTER" TO SUBMIT =======================
   Listens for the Enter key on the input field.
   Calls submitGuess() just like clicking the button would.
   ================================================================= */
guessInput.addEventListener('keydown', function(event) {
  // event.key is the name of the key that was pressed
  if (event.key === 'Enter') {
    submitGuess();
  }
});


/* ===== 15. CONFETTI CELEBRATION ====================================
   Launches colorful particles on a correct guess.
   Creates many small <div> elements, animates them falling,
   then removes them from the page after the animation.
   ================================================================= */
function launchConfetti() {
  const colors = [
    '#ff6b35', '#4ecdc4', '#ffe66d',
    '#a8e6cf', '#ff8b94', '#c9b1ff'
  ];

  const count = 60;  // Number of confetti pieces

  for (let i = 0; i < count; i++) {
    const particle = document.createElement('div');
    particle.classList.add('confetti');

    // Random horizontal position across the card
    const startX = 30 + Math.random() * 40;  // 30%–70% from left
    particle.style.left   = startX + '%';
    particle.style.top    = '40%';            // Start from middle of page

    // Random color from our palette
    particle.style.background = colors[Math.floor(Math.random() * colors.length)];

    // Random size between 6px and 14px
    const size = 6 + Math.random() * 8;
    particle.style.width  = size + 'px';
    particle.style.height = size + 'px';

    // Random fall speed between 1.5 and 3 seconds
    const duration = 1.5 + Math.random() * 1.5;
    particle.style.animationDuration = duration + 's';

    // Stagger launch time so they don't all go at once
    particle.style.animationDelay = (Math.random() * 0.4) + 's';

    document.body.appendChild(particle);

    // Clean up: remove the element after its animation finishes
    particle.addEventListener('animationend', () => {
      particle.remove();
    });
  }
}


/* ===== 16. START THE GAME ==========================================
   This line runs when the page first loads.
   Everything above is just function definitions —
   initGame() is what actually kicks things off.
   ================================================================= */
initGame();
