// State Management (using LET)
let score = 0;
let lvl = 1;
let isAuto = false;
let autoTimer = null;
let isDarkMode = true;
let themeIndex = 0;
let startMoment = Date.now();
let audioCtx = null;

// --- Audio Engine ---
function initAudio() {
    if (audioCtx === null) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playClick(frequency, volume, duration) {
    initAudio();
    if (!audioCtx) return;
    let osc = audioCtx.createOscillator();
    let gain = audioCtx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

function playRollSound() {
    for (let i = 0; i < 8; i++) {
        let timeOffset = i * 0.07;
        let freq = 120 + (Math.random() * 250);
        setTimeout(function () {
            playClick(freq, 0.04, 0.04);
        }, timeOffset * 1000);
    }
}

// --- Clock Systems ---
function runClocks() {
    let diff = Math.floor((Date.now() - startMoment) / 1000);
    let m = Math.floor(diff / 60);
    let s = diff % 60;
    if (m < 10) m = "0" + m;
    if (s < 10) s = "0" + s;
    document.getElementById('session-timer').innerText = m + ":" + s;
}
setInterval(runClocks, 1000);

// --- Aesthetics ---
function toggleTheme() {
    isDarkMode = !isDarkMode;
    let body = document.body;
    let icon = document.getElementById('theme-icon');
    if (isDarkMode) {
        body.classList.add('dark');
        icon.innerText = "☼";
    } else {
        body.classList.remove('dark');
        icon.innerText = "☾";
    }
    playClick(600, 0.02, 0.05);
}

function cycleSpec() {
    themeIndex = themeIndex + 1;
    if (themeIndex > 4) themeIndex = 0;
    let classes = document.body.classList;
    let i = 0;
    while (i <= 4) {
        classes.remove('spec-' + i);
        i++;
    }
    classes.add('spec-' + themeIndex);
    playClick(800, 0.02, 0.05);
}

window.addEventListener('keydown', function (e) {
    if (e.key.toLowerCase() === 't') cycleSpec();
});

// --- Dice Rendering Logic ---
function drawDice(diceId, value) {
    let diceElement = document.getElementById('dice' + diceId);
    let dots = diceElement.getElementsByClassName('dot');
    for (let i = 0; i < dots.length; i++) {
        dots[i].style.visibility = 'hidden';
    }

    // Core Logic for dot placement
    if (value === 1) {
        dots[4].style.visibility = 'visible';
    } else if (value === 2) {
        dots[0].style.visibility = 'visible'; dots[8].style.visibility = 'visible';
    } else if (value === 3) {
        dots[0].style.visibility = 'visible'; dots[4].style.visibility = 'visible'; dots[8].style.visibility = 'visible';
    } else if (value === 4) {
        dots[0].style.visibility = 'visible'; dots[2].style.visibility = 'visible'; dots[6].style.visibility = 'visible'; dots[8].style.visibility = 'visible';
    } else if (value === 5) {
        dots[0].style.visibility = 'visible'; dots[2].style.visibility = 'visible'; dots[4].style.visibility = 'visible'; dots[6].style.visibility = 'visible'; dots[8].style.visibility = 'visible';
    } else if (value === 6) {
        dots[0].style.visibility = 'visible'; dots[2].style.visibility = 'visible'; dots[3].style.visibility = 'visible'; dots[5].style.visibility = 'visible'; dots[6].style.visibility = 'visible'; dots[8].style.visibility = 'visible';
    }
}

// --- Game Engine Actions ---
function roll() {
    let d1 = document.getElementById('dice1');
    let d2 = document.getElementById('dice2');
    let btn = document.getElementById('roll-btn');
    let status = document.getElementById('status-line');

    if (!isAuto) btn.disabled = true;
    d1.classList.add('rolling');
    d2.classList.add('rolling');
    status.innerText = "Processing Resonance...";
    playRollSound();

    setTimeout(function () {
        d1.classList.remove('rolling');
        d2.classList.remove('rolling');
        if (!isAuto) btn.disabled = false;

        let v1 = Math.floor(Math.random() * 6) + 1;
        let v2 = Math.floor(Math.random() * 6) + 1;
        let sum = v1 + v2;

        drawDice(1, v1);
        drawDice(2, v2);
        playClick(400, 0.08, 0.1); // Lock sound
        calculateReward(v1, v2, sum);
    }, 600);
}

function calculateReward(v1, v2, sum) {
    let reward = sum * 100;
    let status = document.getElementById('status-line');

    if (v1 === v2) {
        reward = reward * 5;
        status.innerText = "Critical Sync (5.0x)";
    } else if (sum === 7 || sum === 11) {
        reward = reward * 1.5;
        status.innerText = "Prime Resonance (1.5x)";
    } else {
        status.innerText = "Stable Signal: " + sum;
    }

    score = score + reward;
    let threshold = lvl * 15000;
    if (score >= threshold) {
        lvl = lvl + 1;
        playClick(1000, 0.1, 0.4);
    }

    updateInterface(reward, sum);
    logEvent(v1, v2, reward);
}

function updateInterface(gain, sum) {
    document.getElementById('score-val').innerText = score.toString().padStart(5, '0');
    document.getElementById('lvl-label').innerText = "Stage_" + (lvl < 10 ? "0" + lvl : lvl);

    let xpNext = lvl * 15000;
    let xpPrev = (lvl - 1) * 15000;
    let progress = ((score - xpPrev) / (xpNext - xpPrev)) * 100;
    if (progress > 100) progress = 100;
    document.getElementById('xp-bar').style.width = progress + "%";
    document.getElementById('xp-pct').innerText = Math.floor(progress) + "%";
}

function toggleAuto() {
    isAuto = !isAuto;
    let btn = document.getElementById('auto-btn');
    let tag = document.getElementById('auto-tag');
    if (isAuto) {
        btn.style.backgroundColor = "var(--primary)";
        btn.style.color = "white";
        tag.style.display = "inline";
        roll();
        autoTimer = setInterval(roll, 2200);
    } else {
        btn.style.backgroundColor = "transparent";
        btn.style.color = "inherit";
        tag.style.display = "none";
        clearInterval(autoTimer);
    }
}

function logEvent(v1, v2, gain) {
    let feed = document.getElementById('log-feed');
    let tele = document.getElementById('telemetry');

    let div = document.createElement('div');
    div.className = "p-3 neo-box flex justify-between text-[10px] font-mono border-l-4 border-l-[var(--primary)] log-entry";
    div.innerHTML = "<span>[" + v1 + ":" + v2 + "] SIGNAL</span> <span class='text-[var(--primary)] font-bold'>+" + gain + "</span>";
    feed.prepend(div);

    let line = document.createElement('div');
    line.innerText = "> Value calc: " + gain;
    tele.prepend(line);

    if (feed.children.length > 15) feed.removeChild(feed.lastElementChild);
    if (tele.children.length > 10) tele.removeChild(tele.lastElementChild);
}

window.onload = function () {
    runClocks();
    drawDice(1, 1);
    drawDice(2, 1);
};