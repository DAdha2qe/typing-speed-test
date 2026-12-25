// Texts for typing (English sentences)
const TEXTS = [
    "The quick brown fox jumps over the lazy dog while the sun sets behind the mountains.",
    "Programming is the art of telling another human what one wants the computer to do.",
    "Success is not final, failure is not fatal: it is the courage to continue that counts.",
    "The only way to do great work is to love what you do and never settle for less.",
    "In the middle of difficulty lies opportunity, so keep pushing forward every single day.",
    "Simplicity is the ultimate sophistication, and clarity is the key to great design.",
    "A journey of a thousand miles begins with a single step, so take that step today.",
    "Creativity is intelligence having fun, and curiosity is the engine of achievement."
];

// DOM
const textDisplay = document.getElementById('textDisplay');
const input = document.getElementById('input');
const wpmEl = document.getElementById('wpm');
const accuracyEl = document.getElementById('accuracy');
const timerEl = document.getElementById('timer');
const bestEl = document.getElementById('best');
const restartBtn = document.getElementById('restartBtn');
const statusEl = document.getElementById('status');

// State
let currentText = '';
let timeLeft = 60;
let timer = null;
let started = false;
let finished = false;
let totalTyped = 0;
let correctTyped = 0;

// Load best WPM
function loadBest() {
    const best = localStorage.getItem('typing-best-wpm');
    bestEl.textContent = best ? `${best} WPM` : '—';
}

// Save best
function saveBest(wpm) {
    const best = localStorage.getItem('typing-best-wpm');
    if (!best || wpm > parseInt(best)) {
        localStorage.setItem('typing-best-wpm', wpm);
    }
}

// Pick random text
function pickText() {
    return TEXTS[Math.floor(Math.random() * TEXTS.length)];
}

// Render text with character spans
function renderText() {
    textDisplay.innerHTML = '';
    currentText.split('').forEach((char, index) => {
        const span = document.createElement('span');
        span.className = 'char';
        if (char === ' ') {
            span.classList.add('space');
            span.textContent = ' ';
        } else {
            span.textContent = char;
        }
        span.dataset.index = index;
        textDisplay.appendChild(span);
    });
    highlightCurrent(0);
}

// Highlight current character
function highlightCurrent(index) {
    const chars = textDisplay.querySelectorAll('.char');
    chars.forEach(c => c.classList.remove('current'));
    if (chars[index]) {
        chars[index].classList.add('current');
    }
}

// Update character states based on input
function updateChars() {
    const typed = input.value;
    const chars = textDisplay.querySelectorAll('.char');

    chars.forEach((span, i) => {
        span.classList.remove('correct', 'incorrect');
        if (i < typed.length) {
            if (typed[i] === currentText[i]) {
                span.classList.add('correct');
            } else {
                span.classList.add('incorrect');
            }
        }
    });

    highlightCurrent(typed.length);

    // Count stats
    totalTyped = typed.length;
    correctTyped = 0;
    for (let i = 0; i < typed.length; i++) {
        if (typed[i] === currentText[i]) correctTyped++;
    }

    // Accuracy
    const accuracy = totalTyped > 0 ? Math.round((correctTyped / totalTyped) * 100) : 100;
    accuracyEl.textContent = `${accuracy}%`;

    // WPM (standard: correct chars / 5 / minutes)
    const elapsed = 60 - timeLeft;
    if (elapsed > 0) {
        const wpm = Math.round((correctTyped / 5) / (elapsed / 60));
        wpmEl.textContent = wpm;
    }

    // Check if finished text
    if (typed.length >= currentText.length) {
        finish();
    }
}

// Start timer
function startTimer() {
    if (started) return;
    started = true;
    statusEl.textContent = 'Typing...';
    statusEl.classList.remove('finished');

    timer = setInterval(() => {
        timeLeft--;
        timerEl.textContent = `${timeLeft}s`;

        // Update WPM live
        const elapsed = 60 - timeLeft;
        if (elapsed > 0) {
            const wpm = Math.round((correctTyped / 5) / (elapsed / 60));
            wpmEl.textContent = wpm;
        }

        if (timeLeft <= 0) {
            finish();
        }
    }, 1000);
}

// Finish test
function finish() {
    if (finished) return;
    finished = true;
    clearInterval(timer);
    input.disabled = true;

    const elapsed = 60 - timeLeft;
    const finalWpm = elapsed > 0 ? Math.round((correctTyped / 5) / (elapsed / 60)) : 0;
    const accuracy = totalTyped > 0 ? Math.round((correctTyped / totalTyped) * 100) : 100;

    wpmEl.textContent = finalWpm;
    accuracyEl.textContent = `${accuracy}%`;
    statusEl.textContent = `Done! ${finalWpm} WPM · ${accuracy}% accuracy`;
    statusEl.classList.add('finished');

    saveBest(finalWpm);
    loadBest();
}

// Restart
function restart() {
    clearInterval(timer);
    timer = null;
    started = false;
    finished = false;
    timeLeft = 60;
    totalTyped = 0;
    correctTyped = 0;
    input.disabled = false;
    input.value = '';
    wpmEl.textContent = '0';
    accuracyEl.textContent = '100%';
    timerEl.textContent = '60s';
    statusEl.textContent = 'Ready';
    statusEl.classList.remove('finished');

    currentText = pickText();
    renderText();
    loadBest();
    input.focus();
}

// Events
input.addEventListener('input', () => {
    if (!started && input.value.length > 0) {
        startTimer();
    }
    if (!finished) {
        updateChars();
    }
});

restartBtn.addEventListener('click', restart);

// Init
restart();
