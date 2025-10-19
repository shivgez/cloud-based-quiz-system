document.addEventListener('DOMContentLoaded', () => {

    // --- DOM ELEMENTS ---
    const pages = document.querySelectorAll('.page');
    const loginForm = document.getElementById('login-form');
    const loginError = document.getElementById('login-error');
    
    // Admin Elements
    const adminDashboard = document.getElementById('admin-dashboard');
    const createQuizForm = document.getElementById('create-quiz-form');
    const questionsContainer = document.getElementById('questions-container');
    const addQuestionBtn = document.getElementById('add-question-btn');
    const adminLogoutBtn = document.getElementById('admin-logout-btn');

    // User Elements
    const userDashboard = document.getElementById('user-dashboard');
    const welcomeMessage = document.getElementById('welcome-message');
    const userLogoutBtn = document.getElementById('user-logout-btn');
    const tabLinks = document.querySelectorAll('.tab-link');
    const tabContents = document.querySelectorAll('.tab-content');
    const quizzesTab = document.getElementById('quizzes-tab');
    const historyTab = document.getElementById('history-tab');

    // Quiz Elements
    const quizPage = document.getElementById('quiz-page');
    const currentQuizTitle = document.getElementById('current-quiz-title');
    const questionCounter = document.getElementById('question-counter');
    const questionText = document.getElementById('question-text');
    const optionsArea = document.getElementById('options-area');
    const nextQuestionBtn = document.getElementById('next-question-btn');

    // Score Elements
    const scorePage = document.getElementById('score-page');
    const scoreText = document.getElementById('score-text');
    const backToDashboardBtn = document.getElementById('back-to-dashboard-btn');

    // --- MOCK DATA (Replace with Backend API calls) ---
    const mockUsers = {
        admin: { password: 'admin', role: 'admin' },
        user: { password: 'user', role: 'user' }
    };

    let quizzes = [
        {
            id: 1,
            title: 'Basic JavaScript Quiz',
            questions: [
                { text: 'What does "DOM" stand for?', options: ['Document Object Model', 'Data Object Model', 'Desktop Object Manager', 'Digital Ordinance Map'], correct: 0 },
                { text: 'Which keyword is used to declare a variable that cannot be reassigned?', options: ['var', 'let', 'const', 'static'], correct: 2 }
            ]
        }
    ];
    let userHistory = [];

    // --- APP STATE ---
    let currentUser = null;
    let currentQuiz = null;
    let currentQuestionIndex = 0;
    let userAnswers = [];
    let questionNumber = 0;


    // --- FUNCTIONS ---

    // Navigation
    function showPage(pageId) {
        pages.forEach(page => {
            page.classList.remove('active');
        });
        document.getElementById(pageId).classList.add('active');
    }

    // Login
    function handleLogin(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        if (mockUsers[username] && mockUsers[username].password === password) {
            currentUser = { username, role: mockUsers[username].role };
            loginError.textContent = '';
            if (currentUser.role === 'admin') {
                renderAdminDashboard();
                showPage('admin-dashboard');
            } else {
                renderUserDashboard();
                showPage('user-dashboard');
            }
        } else {
            loginError.textContent = 'Invalid username or password.';
        }
    }

    // Logout
    function handleLogout() {
        currentUser = null;
        loginForm.reset();
        showPage('login-page');
    }

    // Admin: Render Dashboard
    function renderAdminDashboard() {
        // For now, this just shows the create form.
        // In a real app, you'd list existing quizzes here too.
        createQuizForm.reset();
        questionsContainer.innerHTML = '';
        addQuestionBlock(); // Add the first question block
    }

    // Admin: Add Question Block to Form
    function addQuestionBlock() {
        questionNumber++;
        const block = document.createElement('div');
        block.className = 'question-block';
        block.innerHTML = `
            <h4>Question ${questionNumber}</h4>
            <div class="input-group">
                <label>Question Text</label>
                <input type="text" class="question-text-input" required>
            </div>
            <div class="input-group">
                <label>Options (provide 4)</label>
                <input type="text" class="option-input" placeholder="Option 1" required>
                <input type="text" class="option-input" placeholder="Option 2" required>
                <input type="text" class="option-input" placeholder="Option 3" required>
                <input type="text" class="option-input" placeholder="Option 4" required>
            </div>
            <div class="input-group">
                <label>Correct Answer</label>
                <select class="correct-answer-select" required>
                    <option value="0">Option 1</option>
                    <option value="1">Option 2</option>
                    <option value="2">Option 3</option>
                    <option value="3">Option 4</option>
                </select>
            </div>
        `;
        questionsContainer.appendChild(block);
    }
    
    // Admin: Save Quiz
    function handleSaveQuiz(e) {
        e.preventDefault();
        const title = document.getElementById('quiz-title').value;
        const questionBlocks = document.querySelectorAll('.question-block');
        const newQuestions = [];

        questionBlocks.forEach(block => {
            const text = block.querySelector('.question-text-input').value;
            const options = Array.from(block.querySelectorAll('.option-input')).map(input => input.value);
            const correct = parseInt(block.querySelector('.correct-answer-select').value, 10);
            newQuestions.push({ text, options, correct });
        });

        const newQuiz = {
            id: quizzes.length + 1,
            title,
            questions: newQuestions
        };

        quizzes.push(newQuiz);
        alert('Quiz saved successfully!');
        questionNumber = 0;
        renderAdminDashboard();
    }


    // User: Render Dashboard
    function renderUserDashboard() {
        welcomeMessage.textContent = `Welcome, ${currentUser.username}!`;
        renderAvailableQuizzes();
        renderHistory();
        // Default to quizzes tab
        showTab('quizzes');
    }

    // User: Render Available Quizzes
    function renderAvailableQuizzes() {
        quizzesTab.innerHTML = '<h3>Click on a quiz to start</h3>';
        if (quizzes.length === 0) {
            quizzesTab.innerHTML += '<p>No quizzes available right now.</p>';
            return;
        }
        quizzes.forEach(quiz => {
            const quizCard = document.createElement('div');
            quizCard.className = 'quiz-item-card';
            quizCard.innerHTML = `
                <h3>${quiz.title}</h3>
                <button class="btn primary-btn start-quiz-btn" data-quiz-id="${quiz.id}">Start Quiz</button>
            `;
            quizzesTab.appendChild(quizCard);
        });
    }

    // User: Render History
    function renderHistory() {
        historyTab.innerHTML = '<h3>Your Past Attempts</h3>';
        if (userHistory.length === 0) {
            historyTab.innerHTML += '<p>You have not attempted any quizzes yet.</p>';
            return;
        }
        
        const historyTable = document.createElement('table');
        historyTable.innerHTML = `
            <thead>
                <tr>
                    <th>Quiz Title</th>
                    <th>Score</th>
                    <th>Date</th>
                </tr>
            </thead>
            <tbody>
                ${userHistory.map(item => `
                    <tr>
                        <td>${item.title}</td>
                        <td>${item.score} / ${item.total}</td>
                        <td>${new Date(item.date).toLocaleString()}</td>
                    </tr>
                `).join('')}
            </tbody>
        `;
        historyTab.appendChild(historyTable);
    }
    
    // User: Switch Tabs
    function showTab(tabId) {
        tabContents.forEach(content => content.classList.remove('active'));
        tabLinks.forEach(link => link.classList.remove('active'));
        
        document.getElementById(`${tabId}-tab`).classList.add('active');
        document.querySelector(`.tab-link[data-tab="${tabId}"]`).classList.add('active');
    }

    // Quiz Logic: Start Quiz
    function startQuiz(quizId) {
        currentQuiz = quizzes.find(q => q.id === quizId);
        currentQuestionIndex = 0;
        userAnswers = [];
        currentQuizTitle.textContent = currentQuiz.title;
        loadQuestion();
        showPage('quiz-page');
    }

    // Quiz Logic: Load a Question
    function loadQuestion() {
        const question = currentQuiz.questions[currentQuestionIndex];
        questionCounter.textContent = `Question ${currentQuestionIndex + 1} of ${currentQuiz.questions.length}`;
        questionText.textContent = question.text;
        optionsArea.innerHTML = '';

        question.options.forEach((option, index) => {
            const optionBtn = document.createElement('button');
            optionBtn.className = 'option-btn';
            optionBtn.textContent = option;
            optionBtn.dataset.index = index;
            optionBtn.onclick = () => selectAnswer(index, optionBtn);
            optionsArea.appendChild(optionBtn);
        });
        
        nextQuestionBtn.style.display = 'none';
    }
    
    // Quiz Logic: Select an Answer
    function selectAnswer(selectedIndex, selectedButton) {
        userAnswers[currentQuestionIndex] = selectedIndex;
        
        // Disable all options after one is clicked
        document.querySelectorAll('.option-btn').forEach(btn => {
            btn.disabled = true;
            // Show correct answer
            if (parseInt(btn.dataset.index) === currentQuiz.questions[currentQuestionIndex].correct) {
                btn.classList.add('correct');
            }
        });

        // Mark user's choice
        if (selectedIndex !== currentQuiz.questions[currentQuestionIndex].correct) {
            selectedButton.classList.add('wrong');
        }

        nextQuestionBtn.style.display = 'block';
        if (currentQuestionIndex === currentQuiz.questions.length - 1) {
            nextQuestionBtn.textContent = 'Finish Quiz';
        } else {
            nextQuestionBtn.textContent = 'Next Question';
        }
    }

    // Quiz Logic: Go to Next Question or Finish
    function handleNextQuestion() {
        currentQuestionIndex++;
        if (currentQuestionIndex < currentQuiz.questions.length) {
            loadQuestion();
        } else {
            finishQuiz();
        }
    }

    // Quiz Logic: Finish Quiz and Show Score
    function finishQuiz() {
        let score = 0;
        userAnswers.forEach((answer, index) => {
            if (answer === currentQuiz.questions[index].correct) {
                score++;
            }
        });

        const total = currentQuiz.questions.length;
        scoreText.textContent = `Your score is: ${score} / ${total}`;
        
        // Save to history
        userHistory.push({
            title: currentQuiz.title,
            score: score,
            total: total,
            date: new Date().toISOString()
        });

        showPage('score-page');
    }


    // --- EVENT LISTENERS ---
    loginForm.addEventListener('submit', handleLogin);
    adminLogoutBtn.addEventListener('click', handleLogout);
    userLogoutBtn.addEventListener('click', handleLogout);

    addQuestionBtn.addEventListener('click', addQuestionBlock);
    createQuizForm.addEventListener('submit', handleSaveQuiz);
    
    tabLinks.forEach(link => {
        link.addEventListener('click', () => showTab(link.dataset.tab));
    });

    // Event delegation for starting quizzes
    quizzesTab.addEventListener('click', e => {
        if (e.target.classList.contains('start-quiz-btn')) {
            const quizId = parseInt(e.target.dataset.quizId, 10);
            startQuiz(quizId);
        }
    });

    nextQuestionBtn.addEventListener('click', handleNextQuestion);

    backToDashboardBtn.addEventListener('click', () => {
        renderUserDashboard();
        showPage('user-dashboard');
    });

    // --- INITIALIZATION ---
    showPage('login-page');
});

