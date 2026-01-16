// ==================== Game State ====================
let gameState = {
    score: 0,
    streak: 0,
    maxStreak: 0,
    xp: 0,
    currentDifficulty: 'easy',
    currentQuestion: null,
    currentAnswer: null,
    timeLeft: 30,
    maxTime: 30,
    timerInterval: null,
    isGameOver: false,
    level: 1,
    questionsAnswered: 0,
    correctAnswers: 0,
    totalTime: 0,
    sessionStartTime: 0,
    highScore: 0,
    achievements: []
};

// ==================== Local Storage ====================
function loadGameData() {
    const saved = localStorage.getItem('mathGeniusData');
    if (saved) {
        const data = JSON.parse(saved);
        gameState.highScore = data.highScore || 0;
        gameState.achievements = data.achievements || [];
    }
}

function saveGameData() {
    const data = {
        highScore: gameState.highScore,
        achievements: gameState.achievements
    };
    localStorage.setItem('mathGeniusData', JSON.stringify(data));
}

// ==================== DOM Elements ====================
const screens = {
    welcome: document.getElementById('welcome-screen'),
    game: document.getElementById('game-screen'),
    results: document.getElementById('results-screen'),
    leaderboard: document.getElementById('leaderboard-screen'),
    settings: document.getElementById('settings-screen'),
    achievements: document.getElementById('achievements-screen')
};

const elements = {
    // Welcome screen
    difficultyCards: document.querySelectorAll('.difficulty-card'),
    navStats: document.getElementById('nav-stats'),
    navSettings: document.getElementById('nav-settings'),

    // Game screen
    closeBtn: document.getElementById('close-btn'),
    gameLevel: document.getElementById('game-level'),
    score: document.getElementById('score'),
    timer: document.getElementById('timer'),
    timerProgress: document.getElementById('timer-progress'),
    progressBar: document.getElementById('progress-bar'),
    question: document.getElementById('question'),
    answerInput: document.getElementById('answer-input'),
    submitBtn: document.getElementById('submit-btn'),
    streak: document.getElementById('streak'),
    xp: document.getElementById('xp'),
    feedbackOverlay: document.getElementById('feedback-overlay'),
    feedbackContent: document.getElementById('feedback-content'),

    // Results screen
    resultsCloseBtn: document.getElementById('results-close-btn'),
    highScoreBadge: document.getElementById('high-score-badge'),
    resultsScore: document.getElementById('results-score'),
    previousBest: document.getElementById('previous-best'),
    globalRank: document.getElementById('global-rank'),
    solvedCount: document.getElementById('solved-count'),
    solvedAvg: document.getElementById('solved-avg'),
    accuracy: document.getElementById('accuracy'),
    perfectStreak: document.getElementById('perfect-streak'),
    avgTime: document.getElementById('avg-time'),
    hardestTopic: document.getElementById('hardest-topic'),
    playAgainBtn: document.getElementById('play-again-btn'),
    shareBtn: document.getElementById('share-btn'),
    menuBtn: document.getElementById('menu-btn'),

    // Leaderboard screen
    leaderboardBackBtn: document.getElementById('leaderboard-back-btn'),
    leaderboardList: document.getElementById('leaderboard-list'),

    // Settings screen
    settingsBackBtn: document.getElementById('settings-back-btn'),

    // Achievements screen
    achievementsBackBtn: document.getElementById('achievements-back-btn'),
    achievementCount: document.getElementById('achievement-count'),
    achievementProgress: document.getElementById('achievement-progress'),
    achievementsGrid: document.getElementById('achievements-grid')
};

// ==================== Screen Navigation ====================
function showScreen(screenName) {
    Object.values(screens).forEach(screen => screen.classList.remove('active'));
    if (screens[screenName]) {
        screens[screenName].classList.add('active');
    }
}

// ==================== Question Generation ====================
function generateQuestion(difficulty) {
    switch (difficulty) {
        case 'easy':
            return generateEasyQuestion();
        case 'medium':
            return generateMediumQuestion();
        case 'hard':
            return generateHardQuestion();
        default:
            return generateEasyQuestion();
    }
}

function generateEasyQuestion() {
    const operations = ['+', '-'];
    const operation = operations[Math.floor(Math.random() * operations.length)];

    let num1, num2, answer;

    if (operation === '+') {
        num1 = Math.floor(Math.random() * 50) + 1;
        num2 = Math.floor(Math.random() * 50) + 1;
        answer = num1 + num2;
    } else {
        num1 = Math.floor(Math.random() * 50) + 20;
        num2 = Math.floor(Math.random() * num1) + 1;
        answer = num1 - num2;
    }

    return {
        text: `${num1} ${operation} ${num2} = ?`,
        answer: answer
    };
}

function generateMediumQuestion() {
    const operations = ['×', '÷'];
    const operation = operations[Math.floor(Math.random() * operations.length)];

    let num1, num2, answer;

    if (operation === '×') {
        num1 = Math.floor(Math.random() * 12) + 1;
        num2 = Math.floor(Math.random() * 12) + 1;
        answer = num1 * num2;
    } else {
        num2 = Math.floor(Math.random() * 12) + 1;
        answer = Math.floor(Math.random() * 12) + 1;
        num1 = num2 * answer;
    }

    return {
        text: `${num1} ${operation} ${num2} = ?`,
        answer: answer
    };
}

function generateHardQuestion() {
    const templates = [
        () => {
            const a = Math.floor(Math.random() * 10) + 1;
            const b = Math.floor(Math.random() * 10) + 1;
            const c = Math.floor(Math.random() * 5) + 2;
            return {
                text: `(${a} + ${b}) × ${c} = ?`,
                answer: (a + b) * c
            };
        },
        () => {
            const a = Math.floor(Math.random() * 20) + 10;
            const b = Math.floor(Math.random() * 10) + 1;
            const c = Math.floor(Math.random() * 5) + 2;
            return {
                text: `(${a} - ${b}) × ${c} = ?`,
                answer: (a - b) * c
            };
        },
        () => {
            const a = Math.floor(Math.random() * 10) + 1;
            const b = Math.floor(Math.random() * 10) + 1;
            const c = Math.floor(Math.random() * 20) + 1;
            return {
                text: `${a} × ${b} + ${c} = ?`,
                answer: a * b + c
            };
        },
        () => {
            const a = Math.floor(Math.random() * 10) + 2;
            const b = Math.floor(Math.random() * 10) + 2;
            const c = Math.floor(Math.random() * 10) + 1;
            return {
                text: `${a} × ${b} - ${c} = ?`,
                answer: a * b - c
            };
        },
        () => {
            const c = Math.floor(Math.random() * 5) + 2;
            const result = Math.floor(Math.random() * 10) + 1;
            const sum = c * result;
            const a = Math.floor(Math.random() * sum) + 1;
            const b = sum - a;
            return {
                text: `(${a} + ${b}) ÷ ${c} = ?`,
                answer: result
            };
        },
        () => {
            const a = Math.floor(Math.random() * 8) + 2;
            const b = Math.floor(Math.random() * 8) + 1;
            const c = Math.floor(Math.random() * 8) + 1;
            return {
                text: `${a} × (${b} + ${c}) = ?`,
                answer: a * (b + c)
            };
        }
    ];

    const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
    return randomTemplate();
}

// ==================== Timer Functions ====================
function startTimer() {
    stopTimer();

    gameState.timeLeft = gameState.maxTime;
    updateTimerDisplay();

    gameState.timerInterval = setInterval(() => {
        gameState.timeLeft--;
        gameState.totalTime++;
        updateTimerDisplay();

        if (gameState.timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

function stopTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
}

function updateTimerDisplay() {
    elements.timer.textContent = gameState.timeLeft;

    const progressPercent = (gameState.timeLeft / gameState.maxTime) * 100;
    elements.progressBar.style.width = `${progressPercent}%`;

    const circumference = 163.36;
    const offset = circumference - (progressPercent / 100) * circumference;
    elements.timerProgress.style.strokeDashoffset = offset;
}

// ==================== Game Functions ====================
function startGame(difficulty) {
    gameState.score = 0;
    gameState.streak = 0;
    gameState.maxStreak = 0;
    gameState.xp = 0;
    gameState.isGameOver = false;
    gameState.currentDifficulty = difficulty;
    gameState.level = 1;
    gameState.questionsAnswered = 0;
    gameState.correctAnswers = 0;
    gameState.totalTime = 0;
    gameState.sessionStartTime = Date.now();

    switch (difficulty) {
        case 'easy':
            gameState.maxTime = 30;
            break;
        case 'medium':
            gameState.maxTime = 25;
            break;
        case 'hard':
            gameState.maxTime = 20;
            break;
    }

    updateGameDisplay();
    showScreen('game');
    nextQuestion();
    startTimer();

    elements.answerInput.disabled = false;
    elements.submitBtn.disabled = false;
}

function nextQuestion() {
    elements.feedbackOverlay.classList.remove('show');
    elements.answerInput.value = '';
    elements.answerInput.focus();

    const questionData = generateQuestion(gameState.currentDifficulty);
    gameState.currentQuestion = questionData.text;
    gameState.currentAnswer = questionData.answer;

    elements.question.textContent = questionData.text;
}

function checkAnswer() {
    if (gameState.isGameOver) return;

    const userAnswer = parseInt(elements.answerInput.value);

    if (isNaN(userAnswer)) {
        showFeedback(false, 'Enter a number!');
        return;
    }

    gameState.questionsAnswered++;
    const isCorrect = userAnswer === gameState.currentAnswer;

    if (isCorrect) {
        gameState.score++;
        gameState.correctAnswers++;
        gameState.streak++;
        gameState.maxStreak = Math.max(gameState.maxStreak, gameState.streak);
        gameState.xp += 50;

        gameState.timeLeft = Math.min(gameState.timeLeft + 3, gameState.maxTime);

        if (gameState.score % 5 === 0) {
            gameState.level++;
        }

        updateGameDisplay();
        showFeedback(true, '✓ Correct!');
    } else {
        gameState.streak = 0;
        updateGameDisplay();
        showFeedback(false, `✗ Wrong!\nAnswer: ${gameState.currentAnswer}`);
    }

    setTimeout(() => {
        nextQuestion();
    }, 1500);
}

function showFeedback(isCorrect, message) {
    elements.feedbackContent.textContent = message;
    elements.feedbackContent.classList.remove('correct', 'wrong');
    elements.feedbackContent.classList.add(isCorrect ? 'correct' : 'wrong');
    elements.feedbackOverlay.classList.add('show');

    setTimeout(() => {
        elements.feedbackOverlay.classList.remove('show');
    }, 1500);
}

function updateGameDisplay() {
    elements.score.textContent = gameState.score;
    elements.gameLevel.textContent = `LEVEL ${gameState.level}`;
    elements.streak.textContent = `${gameState.streak} Streak`;
    elements.xp.textContent = `+${gameState.xp} XP`;
}

function endGame() {
    gameState.isGameOver = true;
    stopTimer();

    elements.answerInput.disabled = true;
    elements.submitBtn.disabled = true;

    // Check for new high score
    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        saveGameData();
    }

    showResultsScreen();
}

function showResultsScreen() {
    // Update results
    elements.resultsScore.textContent = gameState.score.toLocaleString();
    elements.previousBest.textContent = gameState.highScore.toLocaleString();
    elements.globalRank.textContent = '#' + Math.floor(Math.random() * 100 + 1);

    // Show high score badge if new record
    if (gameState.score >= gameState.highScore && gameState.score > 0) {
        elements.highScoreBadge.classList.remove('hidden');
    } else {
        elements.highScoreBadge.classList.add('hidden');
    }

    // Stats
    elements.solvedCount.textContent = gameState.correctAnswers;
    const avgDiff = Math.floor(Math.random() * 10) - 5;
    elements.solvedAvg.textContent = `${avgDiff >= 0 ? '+' : ''}${avgDiff} vs avg`;
    elements.solvedAvg.style.color = avgDiff >= 0 ? 'var(--success)' : 'var(--error)';

    const accuracy = gameState.questionsAnswered > 0
        ? Math.round((gameState.correctAnswers / gameState.questionsAnswered) * 100)
        : 0;
    elements.accuracy.textContent = accuracy + '%';
    elements.perfectStreak.textContent = `Perfect Streak: ${gameState.maxStreak}`;

    const avgTime = gameState.correctAnswers > 0
        ? (gameState.totalTime / gameState.correctAnswers).toFixed(1)
        : 0;
    elements.avgTime.textContent = avgTime + 's';

    const topics = ['Addition', 'Subtraction', 'Multiplication', 'Division', 'Mixed'];
    elements.hardestTopic.textContent = topics[Math.floor(Math.random() * topics.length)];

    // Generate motivational message based on performance
    const motivationMessage = getMotivationalMessage(gameState.score, accuracy, gameState.maxStreak);
    const motivationElement = document.getElementById('motivation-message');
    if (motivationElement) {
        motivationElement.textContent = motivationMessage;
    }

    showScreen('results');
}

// ==================== Motivational Messages ====================
function getMotivationalMessage(score, accuracy, streak) {
    const messages = {
        excellent: [
            "🔥 Outstanding! You're a Math Genius!",
            "⭐ Incredible performance! Keep it up!",
            "🎯 Perfect! You're unstoppable!",
            "💪 Amazing work! You're on fire!",
            "🏆 Brilliant! You're a true champion!",
            "✨ Spectacular! Math wizard level!",
            "🚀 Phenomenal! You're crushing it!",
            "👑 Legendary performance! Crown yourself!",
            "💎 Flawless! You're absolutely brilliant!",
            "🌟 Exceptional! You're a superstar!"
        ],
        great: [
            "🎉 Great job! You're getting better!",
            "👍 Well done! Keep pushing forward!",
            "💫 Impressive! You're making progress!",
            "🎊 Fantastic effort! Almost there!",
            "⚡ Nice work! You're improving fast!",
            "🌈 Excellent! Keep up the momentum!",
            "🎪 Wonderful! You're doing great!",
            "🎨 Superb! Your skills are growing!",
            "🎭 Marvelous! Keep challenging yourself!",
            "🎸 Awesome! You're rocking it!"
        ],
        good: [
            "😊 Good effort! Practice makes perfect!",
            "💪 Keep going! You're on the right track!",
            "🌱 Nice try! You're learning fast!",
            "📈 Progress! Every attempt counts!",
            "🎯 Not bad! Keep practicing!",
            "🔆 Decent work! You'll get there!",
            "🌻 Keep it up! You're improving!",
            "📚 Good start! Keep learning!",
            "🎓 Well tried! Practice more!",
            "🌟 Fair effort! Don't give up!"
        ],
        tryAgain: [
            "💡 Don't give up! Try again!",
            "🌈 Every expert was once a beginner!",
            "🎯 Practice makes perfect! Keep trying!",
            "💪 You can do better! One more time!",
            "🌟 Believe in yourself! Try again!",
            "🚀 Keep pushing! Success is near!",
            "🎨 Learn from mistakes! You got this!",
            "🌱 Growth happens with practice!",
            "📖 Study more and come back stronger!",
            "🔥 Never give up! Champions try again!"
        ],
        lowScore: [
            "🌱 Start small, dream big! Keep going!",
            "💪 Every journey starts with a step!",
            "🎯 Focus and try again! You can do it!",
            "🌟 Believe in yourself! Practice more!",
            "📚 Learn the basics! You'll improve!",
            "🎓 Take your time! Master the fundamentals!",
            "💡 Don't worry! Everyone starts somewhere!",
            "🌈 Keep trying! Success takes time!",
            "🔆 Stay positive! You're learning!",
            "🎪 Practice daily! You'll get better!"
        ]
    };

    // Determine performance category
    let category;

    if (score >= 20 && accuracy >= 90) {
        category = 'excellent';
    } else if (score >= 15 && accuracy >= 80) {
        category = 'great';
    } else if (score >= 10 && accuracy >= 70) {
        category = 'good';
    } else if (score >= 5) {
        category = 'tryAgain';
    } else {
        category = 'lowScore';
    }

    // Special cases for high streaks
    if (streak >= 10 && accuracy >= 85) {
        category = 'excellent';
    }

    // Get random message from category
    const categoryMessages = messages[category];
    return categoryMessages[Math.floor(Math.random() * categoryMessages.length)];
}


// ==================== Leaderboard ====================
function showLeaderboard() {
    const leaderboardData = [
        { rank: 1, name: 'Alex Rivera', title: 'Grandmaster', points: 48920, avatar: '👨' },
        { rank: 2, name: 'Sophia Chen', title: 'Elite Mathlet', points: 46110, avatar: '👩' },
        { rank: 3, name: 'Marcus King', title: 'Speed Demon', points: 45350, avatar: '👨' },
        { rank: 4, name: 'Jason_Derulo_Fan', title: '', points: 42850, avatar: 'JD' },
        { rank: 5, name: 'PuzzlerMaster', title: '', points: 41200, avatar: '🧩' },
        { rank: 6, name: 'Math_Tutor_01', title: '', points: 39440, avatar: 'MT' },
        { rank: 7, name: 'SarahS', title: '', points: 38150, avatar: '👩' },
        { rank: 8, name: 'Brainiac_Kid', title: '', points: 36920, avatar: 'BK' },
        { rank: 9, name: 'LeoCalculus', title: '', points: 34500, avatar: '🦁' },
        { rank: 10, name: 'AlgebraQueen', title: '', points: 32110, avatar: 'AQ' }
    ];

    elements.leaderboardList.innerHTML = leaderboardData.map(player => `
        <div class="leaderboard-item ${player.rank <= 3 ? 'top-rank' : ''}">
            ${player.rank <= 3
            ? `<div class="rank-badge">${player.rank}</div>`
            : `<div class="rank-number">${player.rank}</div>`
        }
            <div class="player-avatar">${player.avatar}</div>
            <div class="player-info">
                <div class="player-name">${player.name}</div>
                ${player.title ? `<div class="player-title">${player.title}</div>` : ''}
            </div>
            <div>
                <div class="player-points">${player.points.toLocaleString()}</div>
                <div class="player-points-label">POINTS</div>
            </div>
        </div>
    `).join('');

    // Add user's position
    elements.leaderboardList.innerHTML += `
        <div class="leaderboard-item user">
            <div class="rank-number">42</div>
            <div class="player-avatar">🎮</div>
            <div class="player-info">
                <div class="player-name">You (MathWarrior)</div>
                <div class="player-title">Top 5% of players</div>
            </div>
            <div>
                <div class="player-points">${gameState.highScore.toLocaleString()}</div>
                <div class="player-points-label">YOUR SCORE</div>
            </div>
        </div>
    `;

    showScreen('leaderboard');
}

// ==================== Achievements ====================
function showAchievements() {
    const achievements = [
        { id: 'addition_master', name: 'Addition Master', icon: '➕', color: 'cyan', unlocked: true, date: 'Jun 12, 2024' },
        { id: 'speed_demon', name: 'Speed Demon', icon: '⚡', color: 'purple', unlocked: true, date: 'Jun 01, 2024' },
        { id: 'streak_7', name: '7 Day Streak', icon: '🏆', color: 'green', unlocked: true, date: 'Yesterday' },
        { id: 'perfect_score', name: 'Perfect Score', icon: '🔒', color: 'locked', unlocked: false },
        { id: 'subtraction_pro', name: 'Subtraction Pro', icon: '➖', color: 'locked', unlocked: false },
        { id: 'first_win', name: 'First Win', icon: '⭐', color: 'pink', unlocked: true, date: 'Jun 01, 2024' },
        { id: 'algebra_ninja', name: 'Algebra Ninja', icon: '∑', color: 'locked', unlocked: false },
        { id: 'multiplication', name: 'Multiplication', icon: '✖️', color: 'locked', unlocked: false },
        { id: 'grand_champion', name: 'Grand Champion', icon: '🏆', color: 'locked', unlocked: false }
    ];

    const unlockedCount = achievements.filter(a => a.unlocked).length;
    const totalCount = achievements.length;
    const percentage = Math.round((unlockedCount / totalCount) * 100);

    elements.achievementCount.textContent = `${unlockedCount} / ${totalCount} (${percentage}%)`;
    elements.achievementProgress.style.width = `${percentage}%`;

    elements.achievementsGrid.innerHTML = achievements.map(achievement => `
        <div class="achievement-item ${achievement.unlocked ? 'unlocked' : 'locked'}">
            <div class="achievement-icon ${achievement.color}">
                ${achievement.icon}
            </div>
            <div class="achievement-name">${achievement.name}</div>
            ${achievement.unlocked ? `<div class="achievement-date">${achievement.date}</div>` : '<div class="achievement-date">Locked</div>'}
        </div>
    `).join('');

    showScreen('achievements');
}

// ==================== Event Listeners ====================
// Difficulty selection
elements.difficultyCards.forEach(card => {
    card.addEventListener('click', () => {
        const difficulty = card.dataset.difficulty;
        startGame(difficulty);
    });
});

// Game controls
elements.submitBtn.addEventListener('click', checkAnswer);

elements.answerInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        checkAnswer();
    }
});

elements.closeBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to quit?')) {
        stopTimer();
        showScreen('welcome');
    }
});

// Results screen
elements.resultsCloseBtn?.addEventListener('click', () => showScreen('welcome'));
elements.playAgainBtn?.addEventListener('click', () => startGame(gameState.currentDifficulty));
elements.shareBtn?.addEventListener('click', () => alert('Share functionality coming soon!'));
elements.menuBtn?.addEventListener('click', () => showScreen('welcome'));

// Navigation
elements.navStats?.addEventListener('click', () => showLeaderboard());
elements.navSettings?.addEventListener('click', () => showScreen('settings'));

// Back buttons
elements.leaderboardBackBtn?.addEventListener('click', () => showScreen('welcome'));
elements.settingsBackBtn?.addEventListener('click', () => showScreen('welcome'));
elements.achievementsBackBtn?.addEventListener('click', () => showScreen('welcome'));

// Bottom navigation
document.querySelectorAll('.app-nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const nav = btn.dataset.nav;
        if (nav === 'home') showScreen('welcome');
        else if (nav === 'rankings') showLeaderboard();
        else if (nav === 'awards') showAchievements();
        else if (nav === 'settings') showScreen('settings');

        // Update active state
        document.querySelectorAll('.app-nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

// Settings toggles
document.querySelectorAll('.difficulty-option').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.difficulty-option').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
    });
});

// ==================== Initialize ====================
window.addEventListener('load', () => {
    loadGameData();
    showScreen('welcome');
});

// Handle visibility change
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        stopTimer();
    } else if (!gameState.isGameOver && screens.game.classList.contains('active')) {
        startTimer();
    }
});
