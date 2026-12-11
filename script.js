const questions = [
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

let currentStep = 0, score = 0, locked = false;

window.addEventListener('DOMContentLoaded', () => {
    const nick = localStorage.getItem('zagadka_nick');
    updateNavMenu(nick);
    if (nick) openCabinet(true);
});

// Верхнее меню: Главная | Подарки за вход | Ник
function updateNavMenu(nick) {
    const nav = document.getElementById('nav-menu');
    if (!nav) return;
    nav.innerHTML = nick 
        ? `<a onclick="goHome()">Главная</a><a onclick="openGifts()">Подарки за вход</a><a class="nav-cab-btn" onclick="openCabinet()">👤 ${nick}</a>`
        : `<a onclick="scrollToId('about')">Правила</a><a onclick="scrollToId('modes')">Локации</a><a onclick="smoothScrollBottom()">Перейти к тесту</a>`;
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

function switchScreen(targetId, instant = false) {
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
    const rank = best >= 80 ? "Легенда картографии" : best >= 50 ? "Опытный путешественник" : "Начинающий турист";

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

function scrollToId(id) {
    goHome();
    setTimeout(() => document.getElementById(id).scrollIntoView({ behavior: 'smooth' }), 100);
}

function goQuiz() {
    currentStep = 0; score = 0;
    const nick = localStorage.getItem('zagadka_nick');
    document.getElementById('quiz-back-btn').textContent = nick ? '← В кабинет' : '← На главную';
    renderQuestion();
    switchScreen('quiz-screen');
}

function exitQuiz() {
    localStorage.getItem('zagadka_nick') ? openCabinet() : goHome();
}

function renderQuestion() {
    locked = false;
    const q = questions[currentStep];
    document.querySelector('.badge').textContent = `Раунд ${currentStep + 1} из ${questions.length} • Очки: ${score}`;
    document.querySelector('.game-box').innerHTML = `
        <h2 style="text-align: center; font-size: 1.75rem;">Какой город изображён на фото?</h2>
        <div class="img-wrap"><img src="${q.img}" alt="Город"></div>
        <div class="options">
            ${q.options.map((opt, idx) => `
                <button class="opt-btn" onclick="checkAnswer(${idx}, this)">
                    <span class="opt-text">${opt}</span><span class="opt-icon"></span>
                </button>`).join('')}
        </div>`;
}

function checkAnswer(selectedIdx, btn) {
    if (locked) return;
    locked = true;
    const q = questions[currentStep];
    const btns = document.querySelectorAll('.opt-btn');

    if (selectedIdx === q.answer) {
        btn.querySelector('.opt-icon').textContent = '✓';
        btn.classList.add('correct');
        score += 10;
    } else {
        btn.querySelector('.opt-icon').textContent = '✕';
        btn.classList.add('wrong');
        btns[q.answer].querySelector('.opt-icon').textContent = '✓';
        btns[q.answer].classList.add('correct');
    }
    document.querySelector('.badge').textContent = `Раунд ${currentStep + 1} из ${questions.length} • Очки: ${score}`;

    setTimeout(() => {
        currentStep++;
        currentStep < questions.length ? renderQuestion() : showResult();
    }, 1200);
}

function showResult() {
    const gameBox = document.querySelector('.game-box');
    const rank = score >= 80 ? "Легенда картографии" : score >= 50 ? "Опытный путешественник" : "Начинающий турист";
    const nick = localStorage.getItem('zagadka_nick');

    if (nick) {
        const best = Math.max(score, Number(localStorage.getItem('zagadka_best') || 0));
        localStorage.setItem('zagadka_best', best);
        gameBox.innerHTML = `
            <div class="result-box">
                <span class="hero-kicker">Раунд завершён</span>
                <h2>Отличная игра, ${nick}!</h2>
                <div class="result-score">${score} / ${questions.length * 10}</div>
                <p style="color: var(--text-muted); margin-bottom: 28px;">Твой личный рекорд: <strong style="color: var(--accent);">${best} очков</strong></p>
                <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
                    <button class="primary-btn" onclick="goQuiz()">Сыграть ещё раз</button>
                    <button class="back-btn" style="padding: 18px 28px; font-size: 1rem;" onclick="openCabinet()">В личный кабинет</button>
                </div>
            </div>`;
    } else {
        gameBox.innerHTML = `
            <div class="result-box">
                <span class="hero-kicker">Финиш</span>
                <h2>Понравилось разгадывать?</h2>
                <p style="color: var(--text-muted); max-width: 440px; margin: 10px auto 0;">
                    Ты набрал <strong style="color: var(--text-primary);">${score} из ${questions.length * 10}</strong> очков (${rank}). Введи свой ник, чтобы открыть личный кабинет!
                </p>
                <div class="nick-form">
                    <input type="text" id="nick-field" class="nick-input" placeholder="Придумай никнейм..." maxlength="18">
                    <button class="primary-btn" onclick="saveNickname()">Создать профиль</button>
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
    input.style.borderColor = 'rgba(244, 241, 234, 0.2)';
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
    document.getElementById('cab-welcome').textContent = `Привет, ${newNick}!`;
    closeNickModal();
}
// КОНЕЦ КОДА
