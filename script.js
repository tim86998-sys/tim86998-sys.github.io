=// СПИСОК РАУНДОВ (можешь менять пути к своим картинкам и города)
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

// Плавное появление карточек при прокрутке главной страницы
const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Медленный плавный спуск к кнопке запуска теста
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

// Переход к нужному разделу из верхнего меню
function scrollToId(id) {
    goHome();
    setTimeout(() => {
        document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

// Запуск викторины
function goQuiz() {
    currentStep = 0;
    score = 0;
    renderQuestion();
    const home = document.getElementById('home-screen');
    const quiz = document.getElementById('quiz-screen');
    home.classList.replace('screen-active', 'screen-hidden');
    setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        quiz.classList.replace('screen-hidden', 'screen-active');
    }, 250);
}

// Возврат на главную страницу
function goHome() {
    const home = document.getElementById('home-screen');
    const quiz = document.getElementById('quiz-screen');
    if (quiz.classList.contains('screen-active')) {
        quiz.classList.replace('screen-active', 'screen-hidden');
        setTimeout(() => {
            home.classList.replace('screen-hidden', 'screen-active');
        }, 250);
    }
}

// Отрисовка текущего вопроса и кнопок
function renderQuestion() {
    locked = false;
    const q = questions[currentStep];
    const badge = document.querySelector('.badge');
    if (badge) {
        badge.textContent = `Раунд ${currentStep + 1} из ${questions.length} • Очки: ${score}`;
    }
    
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

// Проверка ответа со сдвигом текста и галочкой/крестиком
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
    if (badge) {
        badge.textContent = `Раунд ${currentStep + 1} из ${questions.length} • Очки: ${score}`;
    }

    setTimeout(() => {
        currentStep++;
        if (currentStep < questions.length) {
            renderQuestion();
        } else {
            showResult();
        }
    }, 1200);
}

// Финальный экран с вводом ника и сохранением профиля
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
                <span class="hero-kicker">Отличная игра, ${savedNick}!</span>
                <h2>Понравилось разгадывать?</h2>
                <div class="result-score">${score} / ${questions.length * 10}</div>
                <div class="profile-card">
                    <p style="color: var(--text-muted); font-size: 0.9rem;">Твой профиль знатока</p>
                    <p style="font-size: 1.2rem; font-weight: 700; margin: 6px 0;">👤 ${savedNick}</p>
                    <p style="color: var(--accent); font-weight: 600;">Личный рекорд: ${bestScore} очков</p>
                </div>
                <button class="primary-btn" onclick="goQuiz()">Сыграть ещё раз</button>
            </div>
        `;
    } else {
        gameBox.innerHTML = `
            <div class="result-box">
                <span class="hero-kicker">Финиш</span>
                <h2>Понравилось разгадывать?</h2>
                <p style="color: var(--text-muted); max-width: 440px; margin: 10px auto 0;">
                    Ты набрал <strong style="color: var(--text-primary);">${score} из ${questions.length * 10}</strong> очков (${rank}). Введи свой ник, чтобы сохранить результат в профиле!
                </p>
                <div class="nick-form">
                    <input type="text" id="nick-field" class="nick-input" placeholder="Придумай никнейм..." maxlength="18">
                    <button class="primary-btn" onclick="saveNickname()">Сохранить результат</button>
                </div>
            </div>
        `;
    }
}

// Сохранение ника игрока в память браузера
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
    showResult();
}
