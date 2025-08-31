const TEST_DURATION = 60; // seconds
const PHRASES = [
     "Practice makes progress, not perfection, and that progress comes from staying patient and consistent. When you type, keep your hands relaxed, your posture upright, and your eyes focused on the text rather than the keyboard.",
    "JavaScript powers the interactive web, from tiny widgets to full applications, making it one of the most influential programming languages of our time. It enables developers to build dynamic experiences, such as image slides.",
    "Discipline beats motivation because consistency always outlasts fleeting bursts of inspiration. Relying on motivation alone makes progress unpredictable, but discipline creates a steady rhythm that guarantees improvement over time.",
    "Typing efficiently is about rhythm, posture, and consistent practice, all working together to create a smooth and natural flow. A steady rhythm helps your fingers move across the keyboard without hesitation, reducing unnecessary pauses."
];

let target = '';
let timer = null;
let timeLeft = TEST_DURATION;
let started = false;
let idx = 0;
let correct = 0;
let mistakes = 0;

// ======= DOM =======
const timingEl = document.getElementById('timing');
const wpmEl = document.getElementById('wpm');
const accEl = document.getElementById('accuracy');
const promptEl = document.getElementById('prompt');
const inputEl = document.getElementById('input');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const banner = document.getElementById('banner');

function chooseText() {
    target = PHRASES[Math.floor(Math.random() * PHRASES.length)];
    renderPrompt();
}

function renderPrompt() {
    promptEl.innerHTML = '';
    for (let i = 0; i < target.length; i++) {
        const span = document.createElement('span');
        span.textContent = target[i];
        if (i === 0) span.classList.add('active');
        promptEl.appendChild(span);
    }
}

function resetAll() {
    clearInterval(timer); timer = null;
    timeLeft = TEST_DURATION;
    started = false; idx = 0; correct = 0; mistakes = 0;
    inputEl.value = '';
    inputEl.disabled = true;
    timingEl.textContent = timeLeft + 's';
    wpmEl.textContent = '0';
    accEl.textContent = '100%';
    banner.style.display = 'none';
    chooseText();
    startBtn.disabled = false;
    inputEl.blur();
}

function start() {
    if (started) return;
    started = true;
    inputEl.disabled = false;
    inputEl.focus();
    startBtn.disabled = true;
    banner.style.display = 'none';

    timer = setInterval(() => {
        timeLeft--; timingEl.textContent = timeLeft + 's';
        computeStats();
        if (timeLeft <= 0) { endTest(); }
    }, 1000);
}

function endTest() {
    clearInterval(timer); timer = null; started = false; inputEl.disabled = true; startBtn.disabled = false;
    const { wpm, accuracy } = computeStats();
    banner.textContent = `Time's up! WPM: ${wpm} • Accuracy: ${accuracy}%`;
    banner.style.display = 'block';
}

function computeStats() {
    const wordsTyped = inputEl.value.trim().length ? inputEl.value.trim().split(/\s+/).length : 0;
    const elapsed = TEST_DURATION - timeLeft;
    const minutes = Math.max(elapsed / 60, 1 / 60); // avoid zero
    const wpm = Math.round(wordsTyped / minutes);
    const totalTyped = correct + mistakes;
    const accuracy = totalTyped ? Math.max(0, Math.round((correct / totalTyped) * 100)) : 100;
    wpmEl.textContent = wpm;
    accEl.textContent = accuracy + '%';
    return { wpm, accuracy };
}

// ======= Typing logic =======
inputEl.addEventListener('input', () => {
    if (!started) return;
    const chars = promptEl.querySelectorAll('span');
    const typed = inputEl.value;

    // Compare character by character
    const upto = Math.min(typed.length, target.length);
    correct = 0; mistakes = 0;

    for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        ch.classList.remove('correct', 'wrong', 'active');
        if (i < upto) {
            if (typed[i] === target[i]) { ch.classList.add('correct'); correct++; }
            else { ch.classList.add('wrong'); mistakes++; }
        }
    }
    // Active caret highlight
    const nextIndex = Math.min(typed.length, chars.length - 1);
    if (chars[nextIndex]) chars[nextIndex].classList.add('active');

    // End early if finished
    if (typed.length >= target.length) { endTest(); }

    computeStats();
});

// ======= Events =======
startBtn.addEventListener('click', start);
resetBtn.addEventListener('click', resetAll);

window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
        e.preventDefault();
        resetAll();
        start();
    }
});

chooseText();
timingEl.textContent = TEST_DURATION + 's';