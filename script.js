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

const calmQuestions = [
    { img: "mode1/1.jpg", options: ["Мадрид", "Барселона", "Валенсия", "Лиссабон"], answer: 1 },
    { img: "mode1/2.jpg", options: ["Брюгге", "Копенгаген", "Амстердам", "Стокгольм"], answer: 2 },
    { img: "mode1/3.jpg", options: ["Сеул", "Токио", "Осака", "Тайбэй"], answer: 0 },
    { img: "mode1/4.jpg", options: ["Флоренция", "Милан", "Неаполь", "Венеция"], answer: 3 },
    { img: "mode1/5.jpg", options: ["Буэнос-Айрес", "Рио-де-Жанейро", "Сантьяго", "Лима"], answer: 1 },
    { img: "mode1/6.jpg", options: ["Сиэтл", "Бостон", "Сан-Франциско", "Ванкувер"], answer: 2 },
    { img: "mode1/7.jpg", options: ["Будапешт", "Вена", "Прага", "Братислава"], answer: 0 },
    { img: "mode1/8.jpg", options: ["Гонконг", "Куала-Лумпур", "Бангкок", "Сингапур"], answer: 3 },
    { img: "mode1/9.jpg", options: ["Порту", "Лиссабон", "Севилья", "Афины"], answer: 1 },
    { img: "mode1/10.jpg", options: ["Москва", "Казань", "Санкт-Петербург", "Калининград"], answer: 2 },
    { img: "mode1/11.jpg", options: ["Осло", "Хельсинки", "Стокгольм", "Таллин"], answer: 2 },
    { img: "mode1/12.jpg", options: ["Нью-Йорк", "Чикаго", "Торонто", "Детройт"], answer: 1 },
    { img: "mode1/13.jpg", options: ["Киото", "Сеул", "Пекин", "Ханой"], answer: 0 },
    { img: "mode1/14.jpg", options: ["Дублин", "Манчестер", "Белфаст", "Эдинбург"], answer: 3 },
    { img: "mode1/15.jpg", options: ["Берлин", "Мюнхен", "Цюрих", "Вена"], answer: 1 },
    { img: "mode1/16.jpg", options: ["Шанхай", "Тайбэй", "Гонконг", "Макао"], answer: 2 },
    { img: "mode1/17.jpg", options: ["Казань", "Нижний Новгород", "Уфа", "Екатеринбург"], answer: 0 },
    { img: "mode1/18.jpg", options: ["Рим", "Болонья", "Флоренция", "Верона"], answer: 2 },
    { img: "mode1/19.jpg", options: ["Калгари", "Монреаль", "Сиэтл", "Ванкувер"], answer: 3 },
    { img: "mode1/20.jpg", options: ["Ереван", "Тбилиси", "Баку", "Батуми"], answer: 1 }
];

const fastQuestions = [];
const hardcoreQuestions = [];

let activeList = [], currentStep = 0, score = 0, locked = false;
let currentMode = 'base', lives = 3, streak = 0, timerInterval = null;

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
    target.classList.remove('screen-hidden');
    target.classList.add('screen-active');
    if (!instant) window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goHome() { switchScreen('home-screen'); }
function openGifts() { switchScreen('gifts-screen'); }

function openCabinet(instant = false) {
    const nick = localStorage.getItem('zagadka_nick') || 'Игрок';
    const best = Number(localStorage.getItem('zagadka_best') || 0);
    document.getElementById('cab-welcome').textContent = `Привет, ${nick}!`;
    document.getElementById('cab-best-score').textContent = `Рекорд: ${best} очков`;
    switchScreen('cabinet-screen', instant);
}

function smoothScrollBottom() {
    goHome();
    setTimeout(() => {
        const target = document.getElementById('bottom-start');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

function getSmartQuestions(fullList, mode) {
    const storageKey = `zagadka_seen_${mode}`;
    let seen = JSON.parse(localStorage.getItem(storageKey) || '[]');

    const shuffle = (arr) => {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
    };

    let unseen = shuffle(fullList.filter(q => !seen.includes(q.img)));

    if (unseen.length === 0) {
        localStorage.removeItem(storageKey);
        return shuffle(fullList);
    }

    if (unseen.length < fullList.length) {
        const seenPool = shuffle(fullList.filter(q => seen.includes(q.img)));
        localStorage.removeItem(storageKey);
        return [...unseen, ...seenPool];
    }

    return unseen;
}

function markQuestionSeen(mode, imgPath) {
    const storageKey = `zagadka_seen_${mode}`;
    let seen = JSON.parse(localStorage.getItem(storageKey) || '[]');
    if (!seen.includes(imgPath)) {
        seen.push(imgPath);
        localStorage.setItem(storageKey, JSON.stringify(seen));
    }
}

function goQuiz(mode = 'base') {
    currentMode = mode; currentStep = 0; score = 0; streak = 0;
    lives = mode === 'calm' ? 3 : mode === 'hardcore' ? 1 : 99;
    const rawList = mode === 'calm' ? calmQuestions : mode === 'fast' ? fastQuestions : mode === 'hardcore' ? hardcoreQuestions : baseQuestions;

    const nick = localStorage.getItem('zagadka_nick');
    document.getElementById('quiz-back-btn').textContent = nick ? '← В кабинет' : '← На главную';

    if (rawList.length === 0) {
        document.getElementById('quiz-badge').textContent = 'Режим пуст';
        document.querySelector('.game-box').innerHTML = `
            <div class="result-box" style="padding: 36px 16px;">
                <span class="mono-label">ОЖИДАНИЕ КОНТЕНТА</span>
                <h2 style="margin: 10px 0;">Фотографии ещё не добавлены</h2>
                <p class="muted-text" style="max-width: 420px; margin: 0 auto 28px;">Загрузи картинки в папку <strong>${mode === 'calm' ? 'mode1' : mode === 'fast' ? 'mode2' : 'mode3'}/</strong> и впиши города в <strong>script.js</strong>.</p>
                <button class="solid-btn" onclick="exitQuiz()">Вернуться назад</button>
            </div>`;
        switchScreen('quiz-screen');
        return;
    }

    activeList = getSmartQuestions(rawList, mode);
    renderQuestion();
    switchScreen('quiz-screen');
}

function exitQuiz() {
    clearInterval(timerInterval);
    localStorage.getItem('zagadka_nick') ? openCabinet() : goHome();
}

function getFireHtml() {
    if (currentMode !== 'calm' || streak < 3) return '';
    const lvl = streak >= 8 ? 3 : streak >= 5 ? 2 : 1;
    const outerColor = lvl === 3 ? '#facc15' : lvl === 2 ? '#ef4444' : '#f97316';
    const innerColor = lvl === 3 ? '#ffffff' : lvl === 2 ? '#facc15' : '#fde047';

    return `<span class="streak-badge streak-lvl-${lvl}" title="Серия побед: ${streak}">
        <svg class="fire-svg" viewBox="0 0 24 24">
            <path fill="${outerColor}" d="M13.5 2C13.5 2 14.2 5.2 12.1 7.4C10.5 9.1 8 9.8 8 13.5C8 17.1 10.9 20 14.5 20C18.1 20 21 17.1 21 13.5C21 8.8 17.2 4.5 13.5 2Z"/>
            <path fill="${innerColor}" d="M14 10.5C14 10.5 14.5 12.3 13.2 13.5C12.3 14.4 11 14.8 11 16.8C11 18.6 12.4 20 14.2 20C16 20 17.5 18.6 17.5 16.8C17.5 14.2 15.8 11.9 14 10.5Z"/>
        </svg>
        <span>${streak}x</span>
    </span>`;
}

function updateBadge() {
    const badge = document.getElementById('quiz-badge');
    if (!badge) return;
    if (currentMode === 'calm') {
        badge.innerHTML = `<span>${'❤️'.repeat(lives)} • Раунд ${currentStep + 1}/${activeList.length} • Очки: ${score}</span>${getFireHtml()}`;
    } else if (currentMode === 'fast') {
        badge.textContent = `⚡ Быстрый • Раунд ${currentStep + 1}/${activeList.length} • Очки: ${score}`;
    } else if (currentMode === 'hardcore') {
        badge.textContent = `💀 1 Жизнь • Раунд ${currentStep + 1}/${activeList.length} • Очки: ${score}`;
    } else {
        badge.textContent = `Раунд ${currentStep + 1} из ${activeList.length} • Очки: ${score}`;
    }
}

function showFloatingPoints(pts, isBonus) {
    const el = document.createElement('div');
    el.className = `pts-popup ${isBonus ? 'bonus' : ''}`;
    el.textContent = isBonus ? `+${pts} 🔥 СЕРИЯ!` : `+${pts}`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1000);
}

function triggerHeartBreak() {
    const overlay = document.createElement('div');
    overlay.className = 'heart-break-overlay';
    const svgHeart = `<svg viewBox="0 0 24 24" fill="#ef4444"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
    overlay.innerHTML = `<div class="heart-split-wrap"><div class="heart-half left">${svgHeart}</div><div class="heart-half right">${svgHeart}</div></div>`;
    document.body.appendChild(overlay);
    setTimeout(() => overlay.remove(), 1550);
}
function renderQuestion() {
    clearInterval(timerInterval); locked = false;
    const q = activeList[currentStep];
    markQuestionSeen(currentMode, q.img);
    updateBadge();

    if (currentMode === 'hardcore') {
        document.querySelector('.game-box').innerHTML = `
            <h2 style="text-align: center; font-size: 1.7rem;">Угадай город по фрагменту</h2>
            <div class="img-wrap"><img id="round-img" class="hardcore-zoom" src="${q.img}" alt="Фрагмент"></div>
            <div class="hardcore-form">
                <input type="text" id="hardcore-input" class="hardcore-input" placeholder="Впиши название города..." autocomplete="off" onkeydown="if(event.key==='Enter') checkHardcoreAnswer()">
                <button class="solid-btn" style="padding: 15px 24px;" onclick="checkHardcoreAnswer()">Ответить</button>
            </div>
            <div id="hardcore-feedback" class="hardcore-feedback"></div>`;
        setTimeout(() => { const inp = document.getElementById('hardcore-input'); if (inp) inp.focus(); }, 100);
        return;
    }

    const timerHtml = (currentMode === 'fast') ? `<div class="timer-wrap"><div class="timer-bar" id="timer-bar"></div></div>` : '';
    document.querySelector('.game-box').innerHTML = `
        <h2 style="text-align: center; font-size: 1.7rem;">Какой город изображён на фото?</h2>
        ${timerHtml}
        <div class="img-wrap"><img id="round-img" src="${q.img}" alt="Город"></div>
        <div class="options">
            ${q.options.map((opt, idx) => `<button class="opt-btn" onclick="checkAnswer(${idx}, this)"><span class="opt-text">${opt}</span><span class="opt-icon"></span></button>`).join('')}
        </div>`;
    if (currentMode === 'fast') startTimer(6000);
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
        input.classList.add('correct'); feedback.style.color = '#4ade80'; feedback.textContent = `✓ Верно! Это ${q.city}`;
        score += 25; updateBadge();
        setTimeout(() => { currentStep++; currentStep < activeList.length ? renderQuestion() : showResult(false); }, 1400);
    } else {
        input.classList.add('wrong'); feedback.style.color = '#f87171'; feedback.textContent = `✕ Неверно! Правильный ответ: ${q.city}`;
        lives = 0; updateBadge();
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
            handleTimeOut();
        }
    }, 100);
}

function handleTimeOut() {
    if (locked) return;
    locked = true;
    const q = activeList[currentStep];
    const btns = document.querySelectorAll('.opt-btn');
    btns.forEach((btn, i) => {
        btn.disabled = true;
        if (i === q.answer) {
            btn.classList.add('correct');
            const icon = btn.querySelector('.opt-icon');
            if (icon) icon.textContent = '✓';
        }
    });
    setTimeout(() => {
        currentStep++;
        currentStep < activeList.length ? renderQuestion() : showResult(false);
    }, 1200);
}

function checkAnswer(idx, btn) {
    if (locked) return;
    locked = true;
    clearInterval(timerInterval);

    const q = activeList[currentStep];
    const btns = document.querySelectorAll('.opt-btn');
    btns.forEach(b => b.disabled = true);

    if (idx === q.answer) {
        btn.classList.add('correct');
        const icon = btn.querySelector('.opt-icon');
        if (icon) icon.textContent = '✓';

        let earned = currentMode === 'fast' ? 15 : 10;
        let isBonus = false;

        if (currentMode === 'calm') {
            streak++;
            if (streak >= 8) { earned = 25; isBonus = true; }
            else if (streak >= 5) { earned = 20; isBonus = true; }
            else if (streak >= 3) { earned = 15; isBonus = true; }
            showFloatingPoints(earned, isBonus);
        }

        score += earned;
        updateBadge();
        setTimeout(() => {
            currentStep++;
            currentStep < activeList.length ? renderQuestion() : showResult(false);
        }, 1000);
    } else {
        btn.classList.add('wrong');
        const icon = btn.querySelector('.opt-icon');
        if (icon) icon.textContent = '✕';
        const rightBtn = btns[q.answer];
        if (rightBtn) {
            rightBtn.classList.add('correct');
            const rIcon = rightBtn.querySelector('.opt-icon');
            if (rIcon) rIcon.textContent = '✓';
        }
        if (currentMode === 'calm') {
            streak = 0;
            lives--;
            updateBadge();
            triggerHeartBreak();
            if (lives <= 0) {
                setTimeout(() => showResult(true), 1550);
                return;
            }
            setTimeout(() => {
                currentStep++;
                currentStep < activeList.length ? renderQuestion() : showResult(false);
            }, 1550);
            return;
        }
        setTimeout(() => {
            currentStep++;
            currentStep < activeList.length ? renderQuestion() : showResult(false);
        }, 1200);
    }
}

function showResult(isGameOver) {
    clearInterval(timerInterval);
    const nick = localStorage.getItem('zagadka_nick');
    const ptsPerQ = currentMode === 'hardcore' ? 25 : currentMode === 'fast' ? 15 : 10;
    const maxScore = currentMode === 'calm' ? 405 : activeList.length * ptsPerQ;
    const gameBox = document.querySelector('.game-box');

    if (nick) {
        const oldBest = Number(localStorage.getItem('zagadka_best') || 0);
        const isNewRecord = score > oldBest;
        if (isNewRecord) localStorage.setItem('zagadka_best', score);

        gameBox.innerHTML = `
            <div class="result-box">
                <span class="mono-label">${isGameOver ? 'ИГРА ОКОНЧЕНА' : 'ФИНИШ'}</span>
                <h2>${isGameOver ? 'Закончились жизни!' : isNewRecord ? 'Новый рекорд!' : 'Отличная игра!'}</h2>
                <p class="muted-text" style="max-width: 440px; margin: 10px auto 26px;">Ты набрал <strong style="color: var(--text);">${score}</strong> из <strong>${maxScore}</strong> очков.</p>
                <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
                    <button class="solid-btn" onclick="goQuiz('${currentMode}')">Сыграть ещё</button>
                    <button class="outline-btn" onclick="openCabinet()">В кабинет</button>
                </div>
            </div>`;
    } else {
        gameBox.innerHTML = `
            <div class="result-box">
                <span class="mono-label">ФИНИШ</span>
                <h2>Понравилось разгадывать?</h2>
                <p class="muted-text" style="max-width: 440px; margin: 10px auto 0;">Ты набрал <strong style="color: var(--text);">${score}</strong> из <strong>${maxScore}</strong> очков. Введи ник, чтобы открыть личный кабинет!</p>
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
    document.getElementById('nick-modal').classList.add('open');
}

function closeNickModal() {
    document.getElementById('nick-modal').classList.remove('open');
}

function confirmNewNick() {
    const input = document.getElementById('modal-nick-input');
    const newNick = input.value.trim();
    if (!newNick) return;
    localStorage.setItem('zagadka_nick', newNick);
    updateNavMenu(newNick);
    document.getElementById('cab-welcome').textContent = `Привет, ${newNick}!`;
    closeNickModal();
}
