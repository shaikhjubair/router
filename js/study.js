/**
 * ============================================================================
 * MY LIFE ROUTER - ACADEMIC COMMAND CENTER (STUDY.JS)
 * ============================================================================
 * Description: Core logic for handling courses, dynamic topics, study timers, 
 * exam tracking with 2-day warnings, and Gemini AI strategic assessments.
 * Includes Custom Confirm Modal and Stopwatch functionality.
 * ============================================================================
 */

// ----------------------------------------------------------------------------
// 1. APPLICATION STATE MANAGEMENT (Local Storage Database)
// ----------------------------------------------------------------------------
const defaultStudyState = {
    dailyTargetHours: 10,
    dailyLoggedSeconds: 0,
    lastLoginDate: new Date().toDateString(),
    courses: [
        {
            id: 'c1',
            title: 'Electrical Circuit',
            type: 'circuit',
            isRetake: false,
            topics: [
                { id: 't1', name: "Ohm's Law & Basic Concepts", completed: true },
                { id: 't2', name: "Kirchhoff's Voltage Law (KVL)", completed: false },
                { id: 't3', name: "Kirchhoff's Current Law (KCL)", completed: false },
                { id: 't4', name: "Thevenin's Theorem", completed: false }
            ]
        },
        {
            id: 'c2',
            title: 'Object Oriented Programming',
            type: 'code',
            isRetake: false,
            topics: [
                { id: 't5', name: "Classes, Objects & Constructors", completed: false },
                { id: 't6', name: "Inheritance & Polymorphism", completed: false }
            ]
        },
        {
            id: 'c3',
            title: 'OOP Lab',
            type: 'lab',
            isRetake: false,
            topics: [
                { id: 't7', name: "Lab Task 1: Basic Class Implementation", completed: true },
                { id: 't8', name: "Lab Task 2: Method Overloading", completed: false }
            ]
        },
        {
            id: 'c4',
            title: 'MATH 1151: Fundamental Calculus',
            type: 'math',
            isRetake: true,
            topics: [
                { id: 't9', name: "Limits and Continuity", completed: false },
                { id: 't10', name: "Derivatives and Rules", completed: false },
                { id: 't11', name: "Indefinite & Definite Integrals", completed: false }
            ]
        },
        {
            id: 'c5',
            title: 'Electronics Laboratory',
            type: 'hardware',
            isRetake: false,
            topics: [
                { id: 't12', name: "Experiment 1: Diode Characteristics", completed: false }
            ]
        }
    ],
    exams: [
        { id: 'e1', title: 'Class Test 1: Electrical Circuit', notes: 'Syllabus: KVL & KCL', date: new Date(Date.now() + 86400000 * 1).toISOString() },
        { id: 'e2', title: 'MATH 1151 Midterm', notes: 'Limits to Derivatives', date: new Date(Date.now() + 86400000 * 15).toISOString() }
    ]
};

// Initialize State
let AppState = JSON.parse(localStorage.getItem('LifeRouterStudyState')) || defaultStudyState;

// Reset daily logged time if it's a new day
const todayString = new Date().toDateString();
if (AppState.lastLoginDate !== todayString) {
    AppState.dailyLoggedSeconds = 0;
    AppState.lastLoginDate = todayString;
    saveState();
}

function saveState() {
    localStorage.setItem('LifeRouterStudyState', JSON.stringify(AppState));
    updateDailyProgressBar();
    triggerGeminiAnalysis();
}

// ----------------------------------------------------------------------------
// 2. DOM ELEMENTS CACHING
// ----------------------------------------------------------------------------
const DOM = {
    coursesList: document.getElementById('courses-list'),
    examListContainer: document.getElementById('exam-list-container'),
    
    // Timer
    timerDisplay: document.getElementById('main-timer-display'),
    timerStatus: document.querySelector('.timer-status'),
    btnTimerStart: document.getElementById('btn-timer-start'),
    btnTimerStop: document.getElementById('btn-timer-stop'),
    timerCourseSelect: document.getElementById('timer-course-select'),
    timerRingProgress: document.querySelector('.timer-ring-progress'),
    timerBox: document.querySelector('.study-timer-box'),
    
    // Daily Progress
    dailyStudyBar: document.getElementById('daily-study-bar'),
    timeLoggedText: document.querySelector('.time-logged'),
    
    // Gemini
    geminiText: document.getElementById('gemini-dynamic-text'),
    
    // Modals
    modalAddCourse: document.getElementById('modal-add-course'),
    modalAddTopic: document.getElementById('modal-add-topic'),
    modalAddExam: document.getElementById('modal-add-exam'),
    
    // Forms
    formAddCourse: document.getElementById('form-add-course'),
    formAddTopic: document.getElementById('form-add-topic'),
    formAddExam: document.getElementById('form-add-exam'),
    
    // Buttons
    btnAddCourse: document.getElementById('btn-add-course'),
    btnAddExam: document.getElementById('btn-add-exam'),
    closeModalBtns: document.querySelectorAll('.btn-close-modal')
};

// ----------------------------------------------------------------------------
// 3. CORE RENDERING ENGINE
// ----------------------------------------------------------------------------

function renderCourses() {
    DOM.coursesList.innerHTML = '';
    DOM.timerCourseSelect.innerHTML = '<option value="General Coding">General Python/AI Coding</option>';

    AppState.courses.forEach(course => {
        const option = document.createElement('option');
        option.value = course.title;
        option.textContent = course.title;
        DOM.timerCourseSelect.appendChild(option);

        const totalTopics = course.topics.length;
        const completedTopics = course.topics.filter(t => t.completed).length;
        const progressPercent = totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100);

        let iconSvg = '';
        if(course.type === 'circuit') iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 12h4l2-6 4 12 2-6h4"></path></svg>`;
        else if(course.type === 'code') iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`;
        else if(course.type === 'lab') iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3H15M10 9H14M3 21H21M7 21V9C7 5.68629 9.68629 3 13 3C16.3137 3 19 5.68629 19 9V21"></path></svg>`;
        else if(course.type === 'math') iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`;
        else iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect></svg>`;

        const retakeBadge = course.isRetake ? `<span class="badge warning-badge">Retake</span>` : '';

        let topicsHTML = '';
        course.topics.forEach(topic => {
            topicsHTML += `
                <li class="topic-item ${topic.completed ? 'completed' : ''}">
                    <label class="custom-checkbox">
                        <input type="checkbox" onchange="toggleTopic('${course.id}', '${topic.id}')" ${topic.completed ? 'checked' : ''}>
                        <span class="checkmark"></span>
                        <span class="topic-name">${topic.name}</span>
                    </label>
                    <button class="btn-icon delete-topic" onclick="deleteTopic('${course.id}', '${topic.id}')">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </li>
            `;
        });

        const courseEl = document.createElement('div');
        courseEl.className = 'course-card glass-panel';
        courseEl.innerHTML = `
            <div class="course-header" onclick="this.parentElement.classList.toggle('expanded')">
                <div class="course-title-group">
                    <div class="course-icon ${course.type}-icon">${iconSvg}</div>
                    <h3>${course.title} ${retakeBadge}</h3>
                </div>
                <div class="course-actions">
                    <span class="topic-count">${totalTopics} Topics</span>
                    <button class="btn-icon delete-course" onclick="event.stopPropagation(); deleteCourse('${course.id}')" title="Delete Course">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                    <svg class="chevron-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                </div>
            </div>
            <div class="course-body">
                <div class="topic-controls">
                    <div class="progress-mini">
                        <div class="progress-track"><div class="progress-fill" style="width: ${progressPercent}%;"></div></div>
                        <span>${progressPercent}% Completed</span>
                    </div>
                    <button class="btn-text add-topic-btn" onclick="openTopicModal('${course.id}')">+ Add Topic</button>
                </div>
                <ul class="topic-list">
                    ${topicsHTML}
                </ul>
            </div>
        `;
        DOM.coursesList.appendChild(courseEl);
    });
}

function renderExams() {
    DOM.examListContainer.innerHTML = '';
    AppState.exams.sort((a, b) => new Date(a.date) - new Date(b.date));

    const today = new Date();
    today.setHours(0,0,0,0);

    AppState.exams.forEach(exam => {
        const examDate = new Date(exam.date);
        const timeDiff = examDate.getTime() - today.getTime();
        const daysLeft = Math.ceil(timeDiff / (1000 * 3600 * 24));
        
        const monthNames = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
        const month = monthNames[examDate.getMonth()];
        const day = String(examDate.getDate()).padStart(2, '0');

        const isCritical = daysLeft <= 2 && daysLeft >= 0;
        const isPast = daysLeft < 0;

        let statusHTML = '';
        if (isPast) {
            statusHTML = `<div class="exam-days-left" style="color: #666;">Past Due</div>`;
        } else if (isCritical) {
            statusHTML = `
                <div class="exam-warning-badge">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                    ${daysLeft === 0 ? 'Today!' : daysLeft + ' Days Left!'}
                </div>
            `;
        } else {
            statusHTML = `<div class="exam-days-left">${daysLeft} Days Left</div>`;
        }

        const li = document.createElement('li');
        li.className = `exam-item ${isCritical ? 'critical' : 'normal'} ${isPast ? 'past-due' : ''}`;
        li.innerHTML = `
            <div class="exam-date-box">
                <span class="month">${month}</span>
                <span class="day">${day}</span>
            </div>
            <div class="exam-info">
                <h4>${exam.title}</h4>
                <p>${exam.notes}</p>
            </div>
            ${statusHTML}
            <button class="btn-icon delete-exam" onclick="deleteExam('${exam.id}')">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
        `;
        DOM.examListContainer.appendChild(li);
    });
}

function updateDailyProgressBar() {
    const totalSecondsNeeded = AppState.dailyTargetHours * 3600;
    let percentage = (AppState.dailyLoggedSeconds / totalSecondsNeeded) * 100;
    if(percentage > 100) percentage = 100;

    DOM.dailyStudyBar.style.width = `${percentage}%`;

    const hours = Math.floor(AppState.dailyLoggedSeconds / 3600);
    const mins = Math.floor((AppState.dailyLoggedSeconds % 3600) / 60);
    const formattedHours = String(hours).padStart(2, '0');
    const formattedMins = String(mins).padStart(2, '0');

    DOM.timeLoggedText.textContent = `Logged: ${formattedHours}:${formattedMins} / ${AppState.dailyTargetHours}:00 hrs`;
}

// ----------------------------------------------------------------------------
// 4. STOPWATCH ENGINE LOGIC (UPDATED)
// ----------------------------------------------------------------------------
let timerInterval = null;
let sessionSeconds = 0;
let isTimerRunning = false;

function formatTimerDisplay(totalSeconds) {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function startTimer() {
    if (isTimerRunning) return;
    
    const selectedCourse = DOM.timerCourseSelect.value;
    DOM.timerStatus.textContent = `Studying: ${selectedCourse}`;
    DOM.timerBox.classList.add('is-running');
    DOM.btnTimerStart.style.display = 'none';
    
    isTimerRunning = true;
    
    timerInterval = setInterval(() => {
        sessionSeconds++;
        AppState.dailyLoggedSeconds++;
        
        DOM.timerDisplay.textContent = formatTimerDisplay(sessionSeconds);
        updateDailyProgressBar();
        
        // Stopwatch ring logic: Fills up over 1 hour (3600 seconds)
        const circumference = 2 * Math.PI * 45; // 283
        const offset = circumference - ((sessionSeconds % 3600) / 3600) * circumference;
        DOM.timerRingProgress.style.strokeDashoffset = offset;
        
    }, 1000);
}

function stopTimer() {
    if (!isTimerRunning) return;
    
    clearInterval(timerInterval);
    isTimerRunning = false;
    
    DOM.timerBox.classList.remove('is-running');
    DOM.btnTimerStart.style.display = 'flex';
    DOM.timerStatus.textContent = "Ready to initialize";
    DOM.timerRingProgress.style.strokeDashoffset = 0;
    
    saveState(); 
    
    sessionSeconds = 0;
    DOM.timerDisplay.textContent = "00:00:00";
}

DOM.btnTimerStart.addEventListener('click', startTimer);
DOM.btnTimerStop.addEventListener('click', stopTimer);

// ----------------------------------------------------------------------------
// 5. CUSTOM CONFIRM MODAL LOGIC (NEW)
// ----------------------------------------------------------------------------
function customConfirm(title, message, onConfirmCallback) {
    const confirmModal = document.getElementById('modal-confirm');
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    
    confirmModal.classList.add('active');

    const btnYes = document.getElementById('btn-confirm-yes');
    const btnCancel = document.getElementById('btn-confirm-cancel');

    // Remove old event listeners by cloning
    const newBtnYes = btnYes.cloneNode(true);
    const newBtnCancel = btnCancel.cloneNode(true);
    btnYes.parentNode.replaceChild(newBtnYes, btnYes);
    btnCancel.parentNode.replaceChild(newBtnCancel, btnCancel);

    newBtnYes.addEventListener('click', () => {
        confirmModal.classList.remove('active');
        onConfirmCallback();
    });

    newBtnCancel.addEventListener('click', () => {
        confirmModal.classList.remove('active');
    });
}

// ----------------------------------------------------------------------------
// 6. COURSE & TOPIC CRUD OPERATIONS (UPDATED)
// ----------------------------------------------------------------------------

function toggleTopic(courseId, topicId) {
    const course = AppState.courses.find(c => c.id === courseId);
    if(course) {
        const topic = course.topics.find(t => t.id === topicId);
        if(topic) {
            topic.completed = !topic.completed;
            saveState();
            renderCourses();
        }
    }
}

function deleteTopic(courseId, topicId) {
    customConfirm("Delete Topic?", "Are you sure you want to delete this topic from the syllabus?", () => {
        const course = AppState.courses.find(c => c.id === courseId);
        if(course) {
            course.topics = course.topics.filter(t => t.id !== topicId);
            saveState();
            renderCourses();
        }
    });
}

function deleteCourse(courseId) {
    customConfirm("Delete Entire Course?", "WARNING: This will delete the course and all its topics. This action cannot be undone.", () => {
        AppState.courses = AppState.courses.filter(c => c.id !== courseId);
        saveState();
        renderCourses();
    });
}

function deleteExam(examId) {
    customConfirm("Remove Exam?", "Are you sure you want to remove this exam from the tracker?", () => {
        AppState.exams = AppState.exams.filter(e => e.id !== examId);
        saveState();
        renderExams();
    });
}

// ----------------------------------------------------------------------------
// 7. MODAL & FORM LOGIC
// ----------------------------------------------------------------------------
DOM.btnAddCourse.addEventListener('click', () => DOM.modalAddCourse.classList.add('active'));
DOM.btnAddExam.addEventListener('click', () => DOM.modalAddExam.classList.add('active'));

DOM.closeModalBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.target.closest('.modal-overlay').classList.remove('active');
    });
});

function openTopicModal(courseId) {
    document.getElementById('target-course-id').value = courseId;
    DOM.modalAddTopic.classList.add('active');
}

DOM.formAddCourse.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = e.target.querySelector('input[type="text"]').value;
    const type = e.target.querySelector('select').value;
    const isRetake = e.target.querySelector('input[type="checkbox"]').checked;
    
    const newCourse = {
        id: 'c' + Date.now(),
        title: title,
        type: type,
        isRetake: isRetake,
        topics: []
    };
    
    AppState.courses.push(newCourse);
    saveState();
    renderCourses();
    DOM.modalAddCourse.classList.remove('active');
    e.target.reset();
});

DOM.formAddTopic.addEventListener('submit', (e) => {
    e.preventDefault();
    const courseId = document.getElementById('target-course-id').value;
    const topicName = e.target.querySelector('input[type="text"]').value;
    
    const course = AppState.courses.find(c => c.id === courseId);
    if(course) {
        course.topics.push({
            id: 't' + Date.now(),
            name: topicName,
            completed: false
        });
        saveState();
        renderCourses();
    }
    
    DOM.modalAddTopic.classList.remove('active');
    e.target.reset();
});

DOM.formAddExam.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = e.target.querySelectorAll('input[type="text"]')[0].value;
    const notes = e.target.querySelectorAll('input[type="text"]')[1].value;
    const date = e.target.querySelector('input[type="date"]').value;
    
    AppState.exams.push({
        id: 'e' + Date.now(),
        title: title,
        notes: notes,
        date: new Date(date).toISOString()
    });
    
    saveState();
    renderExams();
    DOM.modalAddExam.classList.remove('active');
    e.target.reset();
});

// ----------------------------------------------------------------------------
// 8. GEMINI AI STRATEGY MONITOR
// ----------------------------------------------------------------------------
function triggerGeminiAnalysis() {
    DOM.geminiText.style.opacity = '0.4'; 
    
    setTimeout(() => {
        const today = new Date();
        today.setHours(0,0,0,0);
        
        let criticalExam = null;
        let examWarning = '';
        let retakeAdvice = '';
        let timerAdvice = '';

        const sortedExams = [...AppState.exams].sort((a, b) => new Date(a.date) - new Date(b.date));
        if (sortedExams.length > 0) {
            const nextExamDate = new Date(sortedExams[0].date);
            const daysLeft = Math.ceil((nextExamDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
            
            if (daysLeft >= 0 && daysLeft <= 2) {
                criticalExam = sortedExams[0];
                examWarning = `CRITICAL ALERT: You have "${criticalExam.title}" in ${daysLeft} days. Drop lower priority tasks and allocate at least 60% of today's study hours to ${criticalExam.notes}. `;
            }
        }

        const retakeCourse = AppState.courses.find(c => c.isRetake);
        if (retakeCourse) {
            const pendingTopics = retakeCourse.topics.filter(t => !t.completed).length;
            if (pendingTopics > 0) {
                retakeAdvice = `I notice you still have ${pendingTopics} pending topics in ${retakeCourse.title}. Clearing this retake is mathematically essential for boosting your 2.68 CGPA toward your Europe higher study target. `;
            }
        }

        const percentLogged = (AppState.dailyLoggedSeconds / (AppState.dailyTargetHours * 3600)) * 100;
        if (percentLogged < 20) {
            timerAdvice = `System shows low activity today. Initialize the Focus Timer immediately to stay on track for your 10-hour goal. Tech empires aren't built on 0 hours.`;
        } else if (percentLogged >= 100) {
            timerAdvice = `Outstanding execution. 10-hour daily target achieved. You are coding your way to success perfectly.`;
        } else {
            timerAdvice = `You are making steady progress today. Keep utilizing the Pomodoro timer to maintain deep focus without burnout.`;
        }

        let finalAdvice = `"System Analysis Complete. `;
        if (examWarning) {
            finalAdvice += examWarning + retakeAdvice + timerAdvice + `"`;
        } else if (retakeAdvice) {
            finalAdvice += retakeAdvice + timerAdvice + `"`;
        } else {
            finalAdvice += `All parameters normal. Continue executing your topics. ` + timerAdvice + `"`;
        }

        DOM.geminiText.textContent = finalAdvice;
        DOM.geminiText.style.opacity = '1';
        
    }, 800); 
}

// ----------------------------------------------------------------------------
// 9. SYSTEM INITIALIZATION
// ----------------------------------------------------------------------------
function init() {
    console.log("Initializing Academic Command Center...");
    renderCourses();
    renderExams();
    updateDailyProgressBar();
    triggerGeminiAnalysis();
}

document.addEventListener('DOMContentLoaded', init);