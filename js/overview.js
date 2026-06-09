/**
 * ============================================================================
 * MY LIFE ROUTER - MASTER JAVASCRIPT LOGIC (OVERVIEW DASHBOARD)
 * ============================================================================
 * * Description: 
 * This file contains the core logic for the Life Router application. 
 * It handles state management, UI rendering, local storage synchronization, 
 * task timers (Pomodoro), expense tracking, and Gemini AI assessment simulations.
 * * Architecture: Vanilla JavaScript (ES6+), Module Pattern Simulation.
 * ============================================================================
 */

// ----------------------------------------------------------------------------
// 1. APPLICATION STATE MANAGEMENT (DATABASE SIMULATION)
// ----------------------------------------------------------------------------
const AppState = {
    user: {
        name: "Shaikh Jubair",
        email: "shaikh.jubair.2025@gmail.com",
        role: "AI Engineer & Tech Entrepreneur",
        institution: "United International University",
        department: "CSE",
        currentCGPA: 2.68,
        targetCGPA: 3.50
    },
    goals: {
        primary: "Build a tech empire & become a successful tech entrepreneur",
        secondary: "Higher study in Europe",
        dailyStudyTargetHours: 10
    },
    study: {
        completedHoursToday: 6.5,
        tasks: [
            { id: 1, name: "Algorithm Analysis Practice", status: "completed" },
            { id: 2, name: "MATH 1151: Fundamental Calculus Revision", status: "pending" },
            { id: 3, name: "Data Structures and Algorithms (DSA) II", status: "pending" }
        ]
    },
    skills: {
        python: { level: 75, focus: "AI & Data Science" },
        dataScience: { level: 40, focus: "Pandas, Numpy, Scikit-learn" },
        english: { level: 100, focus: "15-20 min daily conversation" },
        webDev: { level: 60, focus: "HTML, JS, Vercel, EmailJS" }
    },
    expenses: {
        balance: 12450,
        transactions: [
            { id: 1, type: "food", title: "Lunch", amount: -150, time: "Today, 2:30 PM" },
            { id: 2, type: "transport", title: "Bus Ticket (Shohoz)", amount: -800, time: "Yesterday" }
        ]
    },
    spiritual: {
        prayers: [
            { name: "Fajr", status: "completed" },
            { name: "Dhuhr", status: "completed" },
            { name: "Asr", status: "current" },
            { name: "Maghrib", status: "pending" },
            { name: "Isha", status: "pending" }
        ],
        readingPage: 45
    },
    timer: {
        timeLeft: 25 * 60, // 25 minutes in seconds
        isRunning: false,
        mode: "Focus Mode", // 'Focus Mode' or 'Break'
        intervalId: null
    }
};

// ----------------------------------------------------------------------------
// 2. DOM ELEMENTS CACHING
// ----------------------------------------------------------------------------
const DOM = {
    // Topbar & Profile
    profileName: document.querySelector('.user-info h4'),
    profileRole: document.querySelector('.user-info p'),
    searchBar: document.querySelector('.search-bar input'),
    logoutBtn: document.querySelector('.logout-btn'),

    // Gemini Assessment
    geminiStatus: document.querySelector('.gemini-status'),
    geminiInsightText: document.querySelector('.insight-text'),

    // Study Widget
    studyProgressValue: document.querySelector('.progress-value'),
    studyCircularProgress: document.querySelector('.circular-progress'),
    studyTaskList: document.querySelector('.task-list'),

    // Skills Widget
    skillBarsContainer: document.querySelector('.skill-bars'),

    // Expense Widget
    balanceDisplay: document.querySelector('.balance-display h2'),
    addExpenseBtn: document.querySelector('.add-btn'),
    transactionsContainer: document.querySelector('.recent-transactions'),

    // Timer Widget
    timerDisplay: document.querySelector('.timer-circle h2'),
    timerModeDisplay: document.querySelector('.timer-circle p'),
    playBtn: document.querySelector('.btn-icon.play'),
    resetBtn: document.querySelector('.btn-icon.reset'),

    // Spiritual Widget
    prayerGrid: document.querySelector('.prayer-grid'),
    readingProgress: document.querySelector('.reading-progress .highlight-text')
};

// ----------------------------------------------------------------------------
// 3. CORE UTILITY FUNCTIONS
// ----------------------------------------------------------------------------

/**
 * Save current state to LocalStorage
 */
function saveStateToStorage() {
    localStorage.setItem('LifeRouterState', JSON.stringify(AppState));
    console.log("System State Synchronized.");
}

/**
 * Load state from LocalStorage
 */
function loadStateFromStorage() {
    const savedState = localStorage.getItem('LifeRouterState');
    if (savedState) {
        const parsedState = JSON.parse(savedState);
        // Merge saved state with default state to prevent missing properties
        Object.assign(AppState, parsedState);
    }
}

/**
 * Format time in MM:SS format
 * @param {number} seconds 
 * @returns {string} Formatted time string
 */
function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

/**
 * Format currency to BDT
 * @param {number} amount 
 * @returns {string} Formatted currency string
 */
function formatCurrency(amount) {
    return `৳ ${amount.toLocaleString('en-IN')}`;
}

// ----------------------------------------------------------------------------
// 4. UI RENDERING MODULES
// ----------------------------------------------------------------------------

/**
 * Renders user profile information in the topbar
 */
function renderProfile() {
    if (DOM.profileName) DOM.profileName.textContent = AppState.user.name;
    if (DOM.profileRole) DOM.profileRole.textContent = "Admin Node";
}

/**
 * Renders the Study Tracker Widget
 */
function renderStudyWidget() {
    if (!DOM.studyProgressValue || !DOM.studyTaskList) return;

    // Update Progress Ring
    DOM.studyProgressValue.textContent = `${AppState.study.completedHoursToday}h`;
    
    // Calculate percentage based on 10 hour target
    const percentage = (AppState.study.completedHoursToday / AppState.goals.dailyStudyTargetHours) * 100;
    const conicDegree = (percentage / 100) * 360;
    
    // Dynamic styling for the circular progress ring
    DOM.studyCircularProgress.style.background = `conic-gradient(#00f0ff ${conicDegree}deg, rgba(255,255,255,0.05) ${conicDegree}deg)`;

    // Render Tasks
    DOM.studyTaskList.innerHTML = ''; // Clear existing
    AppState.study.tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'task-item';
        
        const isCompleted = task.status === 'completed';
        
        li.innerHTML = `
            <span class="task-name" style="${isCompleted ? 'text-decoration: line-through; opacity: 0.7;' : ''}">${task.name}</span>
            <span class="task-status ${isCompleted ? 'complete' : 'pending'}">
                ${isCompleted ? 'Done' : 'Pending'}
            </span>
        `;
        
        // Add click listener to toggle task status
        li.addEventListener('click', () => {
            task.status = isCompleted ? 'pending' : 'completed';
            saveStateToStorage();
            renderStudyWidget();
            triggerGeminiAssessment(); // Re-evaluate logic when task is clicked
        });
        
        DOM.studyTaskList.appendChild(li);
    });
}

/**
 * Renders the Skill Development Widget dynamically
 */
function renderSkillWidget() {
    if (!DOM.skillBarsContainer) return;
    
    DOM.skillBarsContainer.innerHTML = '';
    
    const skillsArray = [
        { name: "Python (AI Focus)", data: AppState.skills.python },
        { name: "Data Science Concepts", data: AppState.skills.dataScience },
        { name: "Web Dev & Vercel", data: AppState.skills.webDev }
    ];

    skillsArray.forEach(skill => {
        const div = document.createElement('div');
        div.className = 'skill-track';
        
        const isComplete = skill.data.level >= 100;
        const colorStyle = isComplete ? 'background: #00ff88;' : '';
        const levelText = isComplete ? 'Completed' : `${skill.data.level}%`;

        div.innerHTML = `
            <div class="skill-info">
                <span>${skill.name}</span>
                <span>${levelText}</span>
            </div>
            <div class="bar-bg">
                <div class="bar-fill" style="width: ${skill.data.level}%; ${colorStyle}"></div>
            </div>
        `;
        DOM.skillBarsContainer.appendChild(div);
    });
    
    // Explicitly add the Daily English requirement
    const englishDiv = document.createElement('div');
    englishDiv.className = 'skill-track';
    englishDiv.innerHTML = `
        <div class="skill-info">
            <span>English Conv. (15 min)</span>
            <span>${AppState.skills.english.level >= 100 ? 'Completed' : 'Pending'}</span>
        </div>
        <div class="bar-bg">
            <div class="bar-fill" style="width: ${AppState.skills.english.level}%; background: ${AppState.skills.english.level >= 100 ? '#00ff88' : 'var(--gradient-primary)'};"></div>
        </div>
    `;
    DOM.skillBarsContainer.appendChild(englishDiv);
}

/**
 * Renders the Expense Manager Widget
 */
function renderExpenseWidget() {
    if (!DOM.balanceDisplay || !DOM.transactionsContainer) return;

    DOM.balanceDisplay.textContent = formatCurrency(AppState.expenses.balance);
    DOM.transactionsContainer.innerHTML = '';

    AppState.expenses.transactions.forEach(trans => {
        const div = document.createElement('div');
        div.className = 'transaction';
        
        let iconSvg = '';
        let iconClass = '';
        
        if (trans.type === 'food') {
            iconClass = 'food';
            iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path></svg>`;
        } else {
            iconClass = 'transport';
            iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>`;
        }

        const amountClass = trans.amount < 0 ? 'negative' : 'positive';
        const amountDisplay = trans.amount < 0 ? `-৳ ${Math.abs(trans.amount)}` : `+৳ ${trans.amount}`;

        div.innerHTML = `
            <div class="trans-icon ${iconClass}">${iconSvg}</div>
            <div class="trans-details">
                <p>${trans.title}</p>
                <span>${trans.time}</span>
            </div>
            <div class="trans-amount ${amountClass}">${amountDisplay}</div>
        `;
        
        DOM.transactionsContainer.appendChild(div);
    });
}

/**
 * Renders Spiritual Widget Data
 */
function renderSpiritualWidget() {
    if (!DOM.prayerGrid || !DOM.readingProgress) return;

    DOM.prayerGrid.innerHTML = '';
    AppState.spiritual.prayers.forEach(prayer => {
        const div = document.createElement('div');
        div.className = `prayer-item ${prayer.status}`;
        div.textContent = prayer.name;
        
        // Make prayers clickable to update status
        div.addEventListener('click', () => {
            if (prayer.status === 'completed') {
                prayer.status = 'pending';
            } else if (prayer.status === 'pending') {
                prayer.status = 'completed';
            } else {
                prayer.status = 'completed'; // If current, move to completed
            }
            saveStateToStorage();
            renderSpiritualWidget();
        });

        DOM.prayerGrid.appendChild(div);
    });

    DOM.readingProgress.textContent = `Page ${AppState.spiritual.readingPage}`;
}

// ----------------------------------------------------------------------------
// 5. TASK MANAGER & POMODORO TIMER MODULE
// ----------------------------------------------------------------------------

/**
 * Updates the visual timer on the dashboard
 */
function updateTimerDisplay() {
    if (!DOM.timerDisplay) return;
    DOM.timerDisplay.textContent = formatTime(AppState.timer.timeLeft);
    DOM.timerModeDisplay.textContent = AppState.timer.mode;
}

/**
 * Core Timer Logic
 */
function timerTick() {
    if (AppState.timer.timeLeft > 0) {
        AppState.timer.timeLeft--;
        updateTimerDisplay();
    } else {
        // Timer Finished
        clearInterval(AppState.timer.intervalId);
        AppState.timer.isRunning = false;
        
        // Toggle Modes between Focus and Break
        if (AppState.timer.mode === "Focus Mode") {
            alert("Focus session complete! Taking a 5 minute break.");
            AppState.timer.mode = "Break Time";
            AppState.timer.timeLeft = 5 * 60; // 5 min break
        } else {
            alert("Break over! Time to get back to the tech empire.");
            AppState.timer.mode = "Focus Mode";
            AppState.timer.timeLeft = 25 * 60; // 25 min focus
        }
        
        updatePlayButtonUI();
        updateTimerDisplay();
        saveStateToStorage();
    }
}

/**
 * Updates Play/Pause button styling
 */
function updatePlayButtonUI() {
    if (!DOM.playBtn) return;
    
    if (AppState.timer.isRunning) {
        // Change to Pause Icon
        DOM.playBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>`;
        DOM.playBtn.style.background = "var(--accent-danger)";
        DOM.playBtn.style.boxShadow = "0 0 15px rgba(255, 0, 85, 0.4)";
    } else {
        // Change to Play Icon
        DOM.playBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`;
        DOM.playBtn.style.background = "rgba(255,255,255,0.05)";
        DOM.playBtn.style.boxShadow = "none";
    }
}

/**
 * Toggles Timer state (Play/Pause)
 */
function toggleTimer() {
    if (AppState.timer.isRunning) {
        // Pause it
        clearInterval(AppState.timer.intervalId);
        AppState.timer.isRunning = false;
    } else {
        // Start it
        AppState.timer.intervalId = setInterval(timerTick, 1000);
        AppState.timer.isRunning = true;
    }
    updatePlayButtonUI();
    saveStateToStorage();
}

/**
 * Resets Timer completely
 */
function resetTimer() {
    clearInterval(AppState.timer.intervalId);
    AppState.timer.isRunning = false;
    AppState.timer.mode = "Focus Mode";
    AppState.timer.timeLeft = 25 * 60;
    updateTimerDisplay();
    updatePlayButtonUI();
    saveStateToStorage();
}

// ----------------------------------------------------------------------------
// 6. GEMINI AI ASSESSMENT MODULE (SIMULATION)
// ----------------------------------------------------------------------------

/**
 * Simulates analyzing user data and generating a personalized AI insight
 * This acts as the placeholder until real API integration.
 */
function triggerGeminiAssessment() {
    if (!DOM.geminiInsightText || !DOM.geminiStatus) return;

    // Visual loading state
    DOM.geminiStatus.innerHTML = `<span class="status-dot active"></span> Analyzing Node...`;
    DOM.geminiInsightText.style.opacity = 0.5;

    // Analyze State
    const pendingTasks = AppState.study.tasks.filter(t => t.status === 'pending').length;
    const isMathPending = AppState.study.tasks.some(t => t.name.includes('MATH 1151') && t.status === 'pending');
    
    let aiResponse = "";

    // Generate dynamic responses based on current state
    if (pendingTasks === 0) {
        aiResponse = `"Outstanding execution, Jubair. You've cleared all study nodes today. Keep this momentum; this is exactly how tech empires are built. Don't forget your 15-minute English conversation before logging off."`;
    } else if (AppState.study.completedHoursToday < 5) {
        aiResponse = `"System alert: You are trailing behind your 10-hour daily target. Less than 5 hours logged. Remember your goal for Europe and the CGPA boost required. Focus up and initialize a Pomodoro session immediately."`;
    } else if (isMathPending) {
        aiResponse = `"You hit ${AppState.study.completedHoursToday} hours today, solid progress. However, 'MATH 1151' revision is still pending. Since you need to retake this, prioritize clearing it to boost that ${AppState.user.currentCGPA} CGPA towards your target."`;
    } else {
        aiResponse = `"Consistent progress noted. Your AI & Python foundations are strengthening. Keep focusing on Algorithm Analysis to sharpen your problem-solving skills for future tech ventures."`;
    }

    // Simulate Network Delay
    setTimeout(() => {
        DOM.geminiInsightText.innerHTML = aiResponse;
        DOM.geminiInsightText.style.opacity = 1;
        DOM.geminiStatus.innerHTML = `<span class="status-dot"></span> Gemini AI Active`;
    }, 1500);
}

// ----------------------------------------------------------------------------
// 7. EVENT LISTENERS & INTERACTION SETUP
// ----------------------------------------------------------------------------

function setupEventListeners() {
    // Timer Controls
    if (DOM.playBtn) DOM.playBtn.addEventListener('click', toggleTimer);
    if (DOM.resetBtn) DOM.resetBtn.addEventListener('click', resetTimer);

    // Sidebar Navigation (Visual Toggle)
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            // Prevent default just for visual demo if href is empty or self
            if (this.querySelector('a').getAttribute('href') === 'overview.html') {
                e.preventDefault();
            }
            navItems.forEach(nav => nav.classList.remove('active'));
            this.classList.add('active');
        });
    });

    // Search Bar Interaction
    if (DOM.searchBar) {
        DOM.searchBar.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') {
                const query = e.target.value;
                alert(`System Search initialized for: "${query}". Module routing pending...`);
                e.target.value = '';
            }
        });
    }

    // Add Expense Simulation
    if (DOM.addExpenseBtn) {
        DOM.addExpenseBtn.addEventListener('click', () => {
            const amount = prompt("Enter expense amount (in BDT):");
            if (amount && !isNaN(amount)) {
                const numAmount = parseFloat(amount);
                const title = prompt("Enter expense description:");
                
                if (title) {
                    // Update State
                    AppState.expenses.balance -= numAmount;
                    AppState.expenses.transactions.unshift({
                        id: Date.now(),
                        type: "food", // default mock type
                        title: title,
                        amount: -numAmount,
                        time: "Just Now"
                    });
                    
                    // Keep only last 3 transactions for UI limits
                    if(AppState.expenses.transactions.length > 3) {
                        AppState.expenses.transactions.pop();
                    }

                    saveStateToStorage();
                    renderExpenseWidget();
                }
            }
        });
    }

    // Logout Functionality
    if (DOM.logoutBtn) {
        DOM.logoutBtn.addEventListener('click', () => {
            const confirmLogout = confirm("Are you sure you want to log out of the Router?");
            if (confirmLogout) {
                // Clear state if strictly needed, or just redirect
                window.location.href = "index.html";
            }
        });
    }
}

// ----------------------------------------------------------------------------
// 8. SYSTEM INITIALIZATION (BOOTSTRAP)
// ----------------------------------------------------------------------------

/**
 * Bootstraps the entire dashboard application
 */
function initDashboard() {
    console.log("Initializing Life Router System...");
    
    // 1. Load persisted data
    loadStateFromStorage();
    
    // 2. Render all UI modules
    renderProfile();
    renderStudyWidget();
    renderSkillWidget();
    renderExpenseWidget();
    renderSpiritualWidget();
    updateTimerDisplay();
    updatePlayButtonUI();
    
    // 3. Setup event interactions
    setupEventListeners();
    
    // 4. Trigger initial AI assessment
    triggerGeminiAssessment();

    console.log("System Initialized Successfully.");
}

// Execute initialization when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', initDashboard);

// ============================================================================
// END OF LIFE ROUTER DASHBOARD LOGIC
// ============================================================================