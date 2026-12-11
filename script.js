const questions = [
    {
        img: "https://pexels.com",
        options: ["Берлин", "Париж", "Мадрид", "Рим"],
        answer: 1
    },
    {
        img: "https://pexels.com",
        options: ["Чикаго", "Торонто", "Нью-Йорк", "Лос-Анджелес"],
        answer: 2
    },
    {
        img: "https://pexels.com",
        options: ["Токио", "Сеул", "Шанхай", "Сингапур"],
        answer: 0
    },
    {
        img: "https://pexels.com",
        options: ["Афины", "Барселона", "Неаполь", "Рим"],
        answer: 3
    },
    {
        img: "https://pexels.com",
        options: ["Дублин", "Лондон", "Эдинбург", "Амстердам"],
        answer: 1
    },
    {
        img: "https://pexels.com",
        options: ["Москва", "Санкт-Петербург", "Астана", "Минск"],
        answer: 0
    },
    {
        img: "https://pexels.com",
        options: ["Доха", "Эр-Рияд", "Дубай", "Абу-Даби"],
        answer: 2
    },
    {
        img: "https://pexels.com",
        options: ["Мельбурн", "Окленд", "Сидней", "Кейптаун"],
        answer: 2
    },
    {
        img: "https://pexels.com",
        options: ["Анкара", "Стамбул", "Каир", "Баку"],
        answer: 1
    },
    {
        img: "https://pexels.com",
        options: ["Вена", "Будапешт", "Варшава", "Прага"],
        answer: 3
    }
];

let currentStep = 0;
let score = 0;
let locked = false;

// Плавное появление блоков при прокрутке
const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
    });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Плавный спуск вниз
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

// Переход к началу викторины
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

// Возврат на главную
function goHome() {
    const home = document.getElementById('home-screen');
    const quiz = document.getElementById('quiz-screen');
    if (quiz.classList.contains('screen-active')) {
        quiz.classList.replace('screen-active', 'screen-hidden');
        setTimeout(() => home.classList.replace('screen-hidden', 'screen-active'), 250);
    }
}

// Отрисовка раунда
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

// Проверка ответа и автоматический переход к следующему раунду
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

    // Переход к следующему раунду через 1.2 секунды
    setTimeout(() => {
        currentStep++;
        if (currentStep < questions.length) {
            renderQuestion();
        } else {
            showResult();
        }
    }, 1200);
}

// Финальный экран
function showResult() {
    const gameBox = document.querySelector('.game-box');
    let rank = "Начинающий турист";
    if (score >= 80) rank = "Легенда картографии";
    else if (score >= 50) rank = "Опытный путешественник";

    gameBox.innerHTML = `
        <div class="result-box">
            <span class="hero-kicker">Викторина завершена</span>
            <h2>Твой результат</h2>
            <div class="result-score">${score} / ${questions.length * 10}</div>
            <p style="color: var(--text-muted); margin-bottom: 30px; font-size: 1.1rem;">Звание: <strong style="color: var(--text-primary);">${rank}</strong></p>
            <button class="primary-btn" onclick="goQuiz()">Сыграть ещё раз</button>
        </div>
    `;
}
