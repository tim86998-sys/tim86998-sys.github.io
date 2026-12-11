const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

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
    setTimeout(() => {
        document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
    }, 100);
}

function goQuiz() {
    const home = document.getElementById('home-screen');
    const quiz = document.getElementById('quiz-screen');
    home.classList.replace('screen-active', 'screen-hidden');
    setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        quiz.classList.replace('screen-hidden', 'screen-active');
    }, 250);
}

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
