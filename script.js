// 1. БАЗОВЫЙ ТЕСТ (на главной странице — оставляем как есть)
const baseQuestions = [
    { img: "images/1.jpg", options: ["Берлин", "Париж", "Мадрид", "Рим"], answer: 1 },
    { img: "images/2.jpg", options: ["Чикаго", "Торонто", "Нью-Йорк", "Лос-Анджелес"], answer: 2 },
    { img: "images/3.jpg", options: ["Токио", "Сеул", "Шанхай", "Сингапур"], answer: 0 },
    { img: "images/4.jpg", options: ["Афины", "Барселона", "Неаполь", "Рим"], answer: 3 },
    { img: "images/5.jpg", options: ["Дублин", "Лондон", "Эдинбург", "Амстердам"], answer: 1 },
    { img: "images/6.jpg", options: ["Москва", "Санкт-Петербург", "Астана", "Минск"], answer: 0 },
    { img: "images/7.jpg", options: ["Доха", "Эр-Рияд", "Дубай", "Абу-Даби"], answer: 2 },
    { img: "images/8.jpg", options: ["Мельбурн", "Окленд", "Сидней", "Кейптаун"], answer: 2 },
    { img: "images/9.jpg", options: ["Вена", "Будапешт", "Варшава", "Прага"], answer: 3 },
    { img: "images/10.jpg", options: ["Анкара", "Стамбул", "Каир", "Баку"], answer: 1 }
];

// 2. РЕЖИМ 1: СПОКОЙНЫЙ (папка mode1/) — добавляй свои раунды по образцу ниже
const calmQuestions = [
    // { img: "mode1/1.jpg", options: ["Город 1", "Город 2", "Город 3", "Город 4"], answer: 0 },
    // { img: "mode1/2.jpg", options: ["Город 1", "Город 2", "Город 3", "Город 4"], answer: 1 },
];

// 3. РЕЖИМ 2: БЫСТРЫЙ (папка mode2/) — добавляй свои раунды по образцу ниже
const fastQuestions = [
    // { img: "mode2/1.jpg", options: ["Город 1", "Город 2", "Город 3", "Город 4"], answer: 0 },
    // { img: "mode2/2.jpg", options: ["Город 1", "Город 2", "Город 3", "Город 4"], answer: 2 },
];

// 4. РЕЖИМ 3: ХАРДКОР (папка mode3/) — вписывай только путь к фото и название города
const hardcoreQuestions = [
    // { img: "mode3/1.jpg", city: "Название города" },
    // { img: "mode3/2.jpg", city: "Название города" },
];

let activeList = [];
let currentStep = 0, score = 0, locked = false;
let currentMode = 'base';
let lives = 3;
let timerInterval = null;

window.addEventListener('DOMContentLoaded', () => {
    const nick = localStorage.getItem('zagadka_nick');
    updateNavMenu(nick);
    if (nick) openCabinet(true);
});

function updateNavMenu(nick) {
    const nav = document.getElementById('nav-menu');
    if (!nav) return;
    nav.innerHTML = nick 
        ? `<a onclick="goHome()">Главная</a><a onclick="openGifts()">Скорые обновления</a><a class="nav-cab-btn" onclick="openCabinet()">👤 ${nick}</a>`
        : `<a onclick="smoothScrollBottom()">Начать тест</a>`;
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

function switchScreen(targetId, instant = false) {
    clearInterval(timerInterval);
    ['home-screen', 'cabinet-screen', 'gifts-screen', 'quiz-screen'].forEach(id => {
        const el = document.getElementById(id);
        if (el && id !== targetId) {
            el.classList.remove('screen-active');
            el.classList.add('screen-hidden');
        }
    });
    const target = document.getElementById(targetId);
    if (!target) return;
    if (instant) {
        target.classList.remove('screen-hidden');
        target.classList.add('screen-active');
    } else {
        setTimeout(() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
            target.classList.remove('screen-hidden');
            target.classList.add('screen-active');
        }, 200);
    }
}

function goHome() { switchScreen('home-screen'); }
function openGifts() { switchScreen('gifts-screen'); }

function openCabinet(instant = false) {
    const nick = localStorage.getItem('zagadka_nick') || 'Игрок';
    const best = Number(localStorage.getItem('zagadka_best') || 0);
    const rank = best >= 180 ? "Легенда Хардкора" : best >= 100 ? "Мастер картографии" : best >= 50 ? "Опытный путешественник" : "Начинающий турист";

    document.getElementById('cab-welcome').textContent = `Привет, ${nick}!`;
    document.getElementById('cab-best-score').textContent = `Рекорд: ${best} очков`;
    document.getElementById('cab-rank').textContent = `Звание: ${rank}`;
    switchScreen('cabinet-screen', instant);
}
function smoothScrollBottom() {
    goHome();
    setTimeout(() => {
        const target = document.getElementById('bottom-start');
        const diff = target.getBoundingClientRect().top;
        const startY = window.scrollY;
        let startTime = null;
        function step(t) {
            if (!startTime) startTime = t;
            const p = Math.min((t - startTime) / 1500, 1);
            const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
            window.scrollTo(0, startY + diff * ease);
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }, 100);
}

function goQuiz(mode = 'base') {
    currentMode = mode;
    currentStep = 0;
    score = 0;
    lives = mode === 'calm' ? 3 : mode === 'hardcore' ? 1 : 99;
    
    if (mode === 'calm') activeList = calmQuestions;
    else if (mode === 'fast') activeList = fastQuestions;
    else if (mode === 'hardcore') activeList = hardcoreQuestions;
    else activeList = baseQuestions;

    const nick = localStorage.getItem('zagadka_nick');
    document.getElementById('quiz-back-btn').textContent = nick ? '← В кабинет' : '← На главную';

    // Если в папке режима пока нет добавленных вопросов — показываем заглушку
    if (activeList.length === 0) {
        document.getElementById('quiz-badge').textContent = 'Режим пуст';
        document.querySelector('.game-box').innerHTML = `
            <div class="result-box" style="padding: 36px 16px;">
                <span class="mono-label">ОЖИДАНИЕ КОНТЕНТА</span>
                <h2 style="margin: 10px 0;">Фотографии ещё не добавлены</h2>
                <p class="muted-text" style="max-width: 420px; margin: 0 auto 28px;">
                    Загрузи картинки в папку <strong>${mode === 'calm' ? 'mode1' : mode === 'fast' ? 'mode2' : 'mode3'}/</strong> и впиши города в <strong>script.js</strong>.
                </p>
                <button class="solid-btn" onclick="exitQuiz()">Вернуться назад</button>
            </div>`;
        switchScreen('quiz-screen');
        return;
    }

    renderQuestion();
    switchScreen('quiz-screen');
}

function exitQuiz() {
    clearInterval(timerInterval);
    localStorage.getItem('zagadka_nick') ? openCabinet() : goHome();
}

function updateBadge() {
    const badge = document.getElementById('quiz-badge');
    if (!badge) return;
    if (currentMode === 'calm') {
        badge.textContent = `${'❤️'.repeat(lives)} • Раунд ${currentStep + 1}/${activeList.length} • Очки: ${score}`;
    } else if (currentMode === 'fast') {
        badge.textContent = `⚡ Быстрый • Раунд ${currentStep + 1}/${activeList.length} • Очки: ${score}`;
    } else if (currentMode === 'hardcore') {
        badge.textContent = `💀 1 Жизнь • Раунд ${currentStep + 1}/${activeList.length} • Очки: ${score}`;
    } else {
        badge.textContent = `Раунд ${currentStep + 1} из ${activeList.length} • Очки: ${score}`;
    }
}

function renderQuestion() {
    clearInterval(timerInterval);
    locked = false;
    const q = activeList[currentStep];
    updateBadge();

    if (currentMode === 'hardcore') {
        document.querySelector('.game-box').innerHTML = `
            <h2 style="text-align: center; font-size: 1.7rem;">Угадай город по фрагменту</h2>
            <div class="img-wrap"><img id="round-img" class="hardcore-zoom" src="${q.img}" alt="Фрагмент города"></div>
            <div class="hardcore-form">
                <input type="text" id="hardcore-input" class="hardcore-input" placeholder="Впиши название города..." autocomplete="off" onkeydown="if(event.key==='Enter') checkHardcoreAnswer()">
                <button class="solid-btn" style="padding: 15px 24px;" onclick="checkHardcoreAnswer()">Ответить</button>
            </div>
            <div id="hardcore-feedback" class="hardcore-feedback"></div>
        `;
        setTimeout(() => {
            const inp = document.getElementById('hardcore-input');
            if (inp) inp.focus();
        }, 100);
        return;
    }

    const hasTimer = (currentMode === 'fast');
    const timerHtml = hasTimer ? `<div class="timer-wrap"><div class="timer-bar" id="timer-bar"></div></div>` : '';

    document.querySelector('.game-box').innerHTML = `
        <h2 style="text-align: center; font-size: 1.7rem;">Какой город изображён на фото?</h2>
        ${timerHtml}
        <div class="img-wrap"><img id="round-img" src="${q.img}" alt="Город"></div>
        <div class="options">
            ${q.options.map((opt, idx) => `
                <button class="opt-btn" onclick="checkAnswer(${idx}, this)">
                    <span class="opt-text">${opt}</span><span class="opt-icon"></span>
                </button>`).join('')}
        </div>`;

    if (hasTimer) startTimer(6000);
}

function checkHardcoreAnswer() {
    if (locked) return;
    const input = document.getElementById('hardcore-input');
    const feedback = document.getElementById('hardcore-feedback');
    const userText = input.value.trim().toLowerCase().replace(/ё/g, 'е');
    if (!userText) { input.style.borderColor = '#ef4444'; return; }

    locked = true;
    const q = activeList[currentStep];
    const rightCity = q.city.trim().toLowerCase().replace(/ё/g, 'е');

    const img = document.getElementById('round-img');
    if (img) img.classList.remove('hardcore-zoom');

    if (userText === rightCity) {
        input.classList.add('correct');
        feedback.style.color = '#4ade80';
        feedback.textContent = `✓ Верно! Это ${q.city}`;
        score += 25;
        updateBadge();
        setTimeout(() => {
            currentStep++;
            currentStep < activeList.length ? renderQuestion() : showResult(false);
        }, 1400);
    } else {
        input.classList.add('wrong');
        feedback.style.color = '#f87171';
        feedback.textContent = `✕ Неверно! Правильный ответ: ${q.city}`;
        lives = 0;
        updateBadge();
        setTimeout(() => showResult(true), 1600);
    }
}

function startTimer(duration) {
    let timeLeft = duration;
    const bar = document.getElementById('timer-bar');
    timerInterval = setInterval(() => {
        timeLeft -= 100;
        if (bar) bar.style.width = `${Math.max(0, (timeLeft / duration) * 100)}%`;
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            handleFail(null);
        }
    }, 100);
}

function handleFail(wrongBtn) {
    if (locked) return;
    locked = true;
    clearInterval(timerInterval);

    const q = activeList[currentStep];
    const btns = document.querySelectorAll('.opt-btn');

    if (wrongBtn) {
        wrongBtn.querySelector('.opt-icon').textContent = '✕';
        wrongBtn.classList.add('wrong');
    }
    btns[q.answer].querySelector('.opt-icon').textContent = '✓';
    btns[q.answer].classList.add('correct');

    if (currentMode === 'calm') lives--;
    updateBadge();

    setTimeout(() => {
        if (currentMode === 'calm' && lives <= 0) showResult(true);
        else {
            currentStep++;
            currentStep < activeList.length ? renderQuestion() : showResult(false);
        }
    }, 1250);
}

function checkAnswer(selectedIdx, btn) {
    if (locked) return;
    const q = activeList[currentStep];

    if (selectedIdx === q.answer) {
        locked = true;
        clearInterval(timerInterval);
        btn.querySelector('.opt-icon').textContent = '✓';
        btn.classList.add('correct');
        score += (currentMode === 'fast') ? 15 : 10;
        updateBadge();
        setTimeout(() => {
            currentStep++;
            currentStep < activeList.length ? renderQuestion() : showResult(false);
        }, 1200);
    } else {
        handleFail(btn);
    }
}

function showResult(isGameOver) {
    const gameBox = document.querySelector('.game-box');
    const maxScore = currentMode === 'fast' ? activeList.length * 15 : currentMode === 'hardcore' ? activeList.length * 25 : activeList.length * 10;
    const nick = localStorage.getItem('zagadka_nick');

    if (nick) {
        const best = Math.max(score, Number(localStorage.getItem('zagadka_best') || 0));
        localStorage.setItem('zagadka_best', best);
        const title = isGameOver ? `Жизни закончились, ${nick}!` : `Отличная игра, ${nick}!`;
        const kicker = isGameOver ? 'ПОРАЖЕНИЕ' : 'РАУНД ЗАВЕРШЁН';

        gameBox.innerHTML = `
            <div class="result-box">
                <span class="mono-label">${kicker}</span>
                <h2>${title}</h2>
                <div class="result-score">${score} / ${maxScore}</div>
                <p class="muted-text" style="margin-bottom: 28px;">Твой личный рекорд: <strong style="color: var(--accent);">${best} очков</strong></p>
                <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
                    <button class="solid-btn" onclick="goQuiz('${currentMode}')">Сыграть ещё раз</button>
                    <button class="outline-btn" onclick="openCabinet()">К выбору режимов</button>
                </div>
            </div>`;
    } else {
        gameBox.innerHTML = `
            <div class="result-box">
                <span class="mono-label">ФИНИШ</span>
                <h2>Понравилось разгадывать?</h2>
                <p class="muted-text" style="max-width: 440px; margin: 10px auto 0;">
                    Ты набрал <strong style="color: var(--text);">${score} из ${maxScore}</strong> очков. Введи ник, чтобы открыть личный кабинет и 3 новых режима!
                </p>
                <div class="nick-form">
                    <input type="text" id="nick-field" class="nick-input" placeholder="Придумай никнейм..." maxlength="18">
                    <button class="solid-btn" onclick="saveNickname()">Создать профиль</button>
                </div>
            </div>`;
    }
}

function saveNickname() {
    const input = document.getElementById('nick-field');
    const nick = input.value.trim();
    if (!nick) { input.style.borderColor = '#ef4444'; return; }
localStorage.setItem('zagadka_nick', nick);
localStorage.setItem('zagadka_best', score);
updateNavMenu(nick);
openCabinet();
}
function openNickModal() {
const input = document.getElementById('modal-nick-input');
input.value = localStorage.getItem('zagadka_nick') || '';
input.style.borderColor = 'var(--border-strong)';
document.getElementById('nick-modal').classList.add('open');
setTimeout(() => input.focus(), 100);
}
function closeNickModal() {
document.getElementById('nick-modal').classList.remove('open');
}
function confirmNewNick() {
const input = document.getElementById('modal-nick-input');
const newNick = input.value.trim();
if (!newNick) { input.style.borderColor = '#ef4444'; return; }
localStorage.setItem('zagadka_nick', newNick);
updateNavMenu(newNick);
document.getElementById('cab-welcome').textContent = Привет, ${newNick}!;
closeNickModal();
}
// КОНЕЦ КОДА
