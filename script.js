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

let currentStep = 0;
let score = 0;
let locked = false;

window.addEventListener('DOMContentLoaded', () => {
    const savedNick = localStorage.getItem('zagadka_nick');
    updateNavMenu(savedNick);
    if (savedNick) {
        openCabinet(true);
    }
});

function updateNavMenu(nick) {
    const navMenu = document.getElementById('nav-menu');
    if (nick) {
        navMenu.innerHTML = `
            <a onclick="goHome()">Главная</a>
            <a class="nav-cab-btn" onclick="openCabinet()">👤 ${nick}</a>
        `;
    } else {
        navMenu.innerHTML = `
            <a onclick="scrollToId('about')">Правила</a>
            <a onclick="scrollToId('modes')">Локации</a>
            <a onclick="smoothScrollBottom()">Перейти к тесту</a>
        `;
    }
}

const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
    });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

function switchScreen(targetId, instant = false) {
    const screens = ['home-screen', 'cabinet-screen', 'quiz-screen'];
    screens.forEach(id => {
        const el = document.getElementById(id);
        if (id !== targetId) {
            el.classList.remove('screen-active');
            el.classList.add('screen-hidden');
        }
    });

    const target = document.getElementById(targetId);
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

function goHome() {
    switchScreen('home-screen');
}

function openCabinet(instant = false) {
    const nick = localStorage.getItem('zagadka_nick') || 'Игрок';
    const best = Number(localStorage.getItem('zagadka_best') || 0);
    
    let rank = "Начинающий турист";
    if (best >= 80) rank = "Легенда картографии";
    else if (best >= 50) rank = "Опытный путешественник";

    document.getElementById('cab-welcome').textContent = `Привет, ${nick}!`;
    document.getElementById('cab-best-score').textContent = `${best} очков`;
    document.getElementById('cab-rank').textContent = `Звание: ${rank}`;

    switchScreen('cabinet-screen', instant);
}

function smoothScrollBottom() {
    goHome();
    setTimeout(() => {
        const target = document.getElementById('bottom-start');
        const targetY = target.getBoundingClientRect().top + window.scrollY;
        const startY = window.scrollY;
        const diff = targetY - startY;
        const duration = 1500;
        let startTime = null;

        function step(currentTime) {
            if (!startTime) startTime = currentTime;
            const progress = Math.min((currentTime - startTime) / duration, 1);
            const ease = progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2;
            window.scrollTo(0, startY + diff * ease);
            if (progress < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }, 100);
}

function scrollToId(id) {
    goHome();
    setTimeout(() => document.getElementById(id).scrollIntoView({ behavior: 'smooth' }), 100);
}

function goQuiz() {
    currentStep = 0;
    score = 0;
    const savedNick = localStorage.getItem('zagadka_nick');
    document.getElementById('quiz-back-btn').textContent = savedNick ? '← В кабинет' : '← На главную';
    renderQuestion();
    switchScreen('quiz-screen');
}

function exitQuiz() {
    const savedNick = localStorage.getItem('zagadka_nick');
    if (savedNick) {
        openCabinet();
    } else {
        goHome();
    }
}

function renderQuestion() {
    locked = false;
    const q = questions[currentStep];
    const badge = document.querySelector('.badge');
    if (badge) badge.textContent = `Раунд ${currentStep + 1} из ${questions.length} • Очки: ${score}`;
    
    const gameBox = document.querySelector('.game-box');
    gameBox.innerHTML = `
        <h2 style="text-align: center; font-size: 1.75rem;">Какой город изображён на фото?</h2>
        <div class="img-wrap">
            <img src="${q.img}" alt="Загаданный город">
        </div>
        <div class="options">
            ${q.options.map((opt, idx) => `
                <button class="opt-btn" onclick="checkAnswer(${idx}, this)">
                    <span class="opt-text">${opt}</span>
                    <span class="opt-icon"></span>
                </button>
            `).join('')}
        </div>
    `;
}

function checkAnswer(selectedIdx, btn) {
    if (locked) return;
    locked = true;
    
    const q = questions[currentStep];
    const allBtns = document.querySelectorAll('.opt-btn');

    if (selectedIdx === q.answer) {
        btn.querySelector('.opt-icon').textContent = '✓';
        btn.classList.add('correct');
        score += 10;
    } else {
        btn.querySelector('.opt-icon').textContent = '✕';
        btn.classList.add('wrong');
        
        const rightBtn = allBtns[q.answer];
        if (rightBtn) {
            rightBtn.querySelector('.opt-icon').textContent = '✓';
            rightBtn.classList.add('correct');
        }
    }

    const badge = document.querySelector('.badge');
    if (badge) badge.textContent = `Раунд ${currentStep + 1} из ${questions.length} • Очки: ${score}`;

    setTimeout(() => {
        currentStep++;
        if (currentStep < questions.length) {
            renderQuestion();
        } else {
            showResult();
        }
    }, 1200);
}

function showResult() {
    const gameBox = document.querySelector('.game-box');
    let rank = "Начинающий турист";
    if (score >= 80) rank = "Легенда картографии";
    else if (score >= 50) rank = "Опытный путешественник";

    const savedNick = localStorage.getItem('zagadka_nick');

    if (savedNick) {
        const prevBest = Number(localStorage.getItem('zagadka_best') || 0);
        const bestScore = Math.max(score, prevBest);
        localStorage.setItem('zagadka_best', bestScore);

        gameBox.innerHTML = `
            <div class="result-box">
                <span class="hero-kicker">Раунд завершён</span>
                <h2>Отличная игра, ${savedNick}!</h2>
                <div class="result-score">${score} / ${questions.length * 10}</div>
                <p style="color: var(--text-muted); margin-bottom: 28px;">Твой личный рекорд: <strong style="color: var(--accent);">${bestScore} очков</strong></p>
                <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
                    <button class="primary-btn" onclick="goQuiz()">Сыграть ещё раз</button>
                    <button class="back-btn" style="padding: 18px 28px; font-size: 1rem;" onclick="openCabinet()">В личный кабинет</button>
                </div>
            </div>
        `;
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
            </div>
        `;
    }
}

function saveNickname() {
    const input = document.getElementById('nick-field');
    const nick = input.value.trim();
    if (!nick) {
        input.style.borderColor = '#ef4444';
        input.placeholder = 'Сначала впиши имя!';
        return;
    }
    localStorage.setItem('zagadka_nick', nick);
    localStorage.setItem('zagadka_best', score);
    updateNavMenu(nick);
    openCabinet();
}

// Открытие размытого окна смены ника (подставляет прошлый ник, чтобы пользователь сам его стёр)
function openNickModal() {
    const modal = document.getElementById('nick-modal');
    const input = document.getElementById('modal-nick-input');
    input.value = localStorage.getItem('zagadka_nick') || '';
    input.style.borderColor = 'rgba(244, 241, 234, 0.2)';
    modal.classList.add('open');
    setTimeout(() => input.focus(), 100);
}

function closeNickModal() {
    document.getElementById('nick-modal').classList.remove('open');
}

function confirmNewNick() {
    const input = document.getElementById('modal-nick-input');
    const newNick = input.value.trim();
    if (!newNick) {
        input.style.borderColor = '#ef4444';
        input.placeholder = 'Впиши новый ник!';
        return;
    }
