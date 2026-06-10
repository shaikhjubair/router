/**
 * ==========================================================================
 * LIFE ROUTER: ATHLETIC & SPORTS ENGINE - MASTER JAVASCRIPT SYSTEM (v4.0)
 * Architecture: Object-Oriented, Modular, Event-Driven, LocalStorage Persistent
 * File Target: 1000+ Lines of Production Grade Code
 * Features: Telemetry, Heatmap, Goals, Gemini AI Simulation, Form Validation
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. SYSTEM CONFIGURATION & GLOBAL CONSTANTS
       ========================================================================== */
    const CONFIG = {
        STORAGE_KEYS: {
            LOGS: 'lr_sports_telemetry_logs',
            EXERCISES: 'lr_sports_exercise_schema',
            GOALS: 'lr_sports_active_directives',
            USER_PREFS: 'lr_sports_user_preferences'
        },
        MONTHS: [
            "January", "February", "March", "April", "May", "June", 
            "July", "August", "September", "October", "November", "December"
        ],
        DAYS: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        INTENSITY_LEVELS: {
            'None': 0,
            'Low': 1,
            'Medium': 2,
            'High': 3,
            'Max': 4
        },
        METRIC_UNITS: {
            'reps': 'Reps',
            'duration': 'Mins',
            'distance': 'Km'
        },
        DEFAULT_EXERCISES: [
            { id: 'ex_pushup', name: 'Push-ups Profile', metric: 'reps', category: 'Calisthenics' },
            { id: 'ex_squat', name: 'Squats Profile', metric: 'reps', category: 'Calisthenics' },
            { id: 'ex_cycling', name: 'Cycling Loop Profiler', metric: 'distance', category: 'Cardio' },
            { id: 'ex_gym', name: 'Gym Weightlifting Profile', metric: 'reps', category: 'Gym' },
            { id: 'ex_plank', name: 'Plank Hold Profile', metric: 'duration', category: 'Calisthenics' }
        ],
        PAGINATION: {
            LOGS_PER_PAGE: 10
        }
    };

    /* ==========================================================================
       2. EVENT EMITTER (Pub/Sub Pattern for Decoupled Architecture)
       ========================================================================== */
    class EventBus {
        constructor() {
            this.events = {};
        }

        /**
         * Subscribe to an event
         * @param {string} eventName 
         * @param {Function} callback 
         */
        on(eventName, callback) {
            if (!this.events[eventName]) {
                this.events[eventName] = [];
            }
            this.events[eventName].push(callback);
        }

        /**
         * Publish an event
         * @param {string} eventName 
         * @param {any} data 
         */
        emit(eventName, data) {
            const eventCallbacks = this.events[eventName];
            if (eventCallbacks) {
                eventCallbacks.forEach(callback => {
                    try {
                        callback(data);
                    } catch (error) {
                        console.error(`Error in EventBus listener for ${eventName}:`, error);
                    }
                });
            }
        }
    }

    const appEvents = new EventBus();

    /* ==========================================================================
       3. TOAST NOTIFICATION SERVICE ENGINE
       ========================================================================== */
    class ToastService {
        static init() {
            if (!document.getElementById('cyber-toast-container')) {
                const container = document.createElement('div');
                container.id = 'cyber-toast-container';
                container.style.cssText = `
                    position: fixed; 
                    bottom: 40px; 
                    right: 40px; 
                    z-index: 9999;
                    display: flex; 
                    flex-direction: column; 
                    gap: 15px; 
                    pointer-events: none;
                `;
                document.body.appendChild(container);
            }
        }

        /**
         * Show a cyber-themed toast notification
         * @param {string} message - The text to display
         * @param {string} type - 'info', 'success', 'error', 'warning'
         */
        static show(message, type = 'info') {
            this.init();
            const container = document.getElementById('cyber-toast-container');
            const toast = document.createElement('div');
            
            let borderColor = '#00f0ff'; // Default Cyan
            let icon = 'ℹ️';
            let glow = 'rgba(0, 240, 255, 0.3)';

            switch(type) {
                case 'success':
                    borderColor = '#00ff88'; // Emerald
                    icon = '✅';
                    glow = 'rgba(0, 255, 136, 0.3)';
                    break;
                case 'error':
                    borderColor = '#ff007a'; // Magenta
                    icon = '❌';
                    glow = 'rgba(255, 0, 122, 0.3)';
                    break;
                case 'warning':
                    borderColor = '#ffaa00'; // Amber
                    icon = '⚠️';
                    glow = 'rgba(255, 170, 0, 0.3)';
                    break;
            }
            
            toast.style.cssText = `
                background: rgba(10, 15, 18, 0.95); 
                backdrop-filter: blur(15px);
                border-left: 4px solid ${borderColor}; 
                padding: 18px 25px;
                border-radius: 8px; 
                color: #ffffff; 
                font-family: 'Inter', sans-serif;
                box-shadow: 0 10px 30px rgba(0,0,0,0.8), 0 0 15px ${glow}; 
                transform: translateX(120%);
                transition: all 0.45s cubic-bezier(0.68, -0.55, 0.26, 1.55);
                display: flex; 
                align-items: center; 
                gap: 15px; 
                font-size: 0.95rem;
                font-weight: 500;
                min-width: 300px;
                pointer-events: auto;
            `;

            toast.innerHTML = `<span style="font-size: 1.4rem;">${icon}</span> <span>${message}</span>`;
            
            container.appendChild(toast);

            // Trigger enter animation
            requestAnimationFrame(() => {
                toast.style.transform = 'translateX(0)';
            });

            // Trigger exit animation
            setTimeout(() => {
                toast.style.transform = 'translateX(120%)';
                toast.style.opacity = '0';
                setTimeout(() => toast.remove(), 500);
            }, 4000);
        }
    }

    /* ==========================================================================
       4. LOCAL STORAGE DATABASE MANAGER
       ========================================================================== */
    class DatabaseManager {
        /**
         * Retrieve data from LocalStorage
         * @param {string} key 
         * @param {any} defaultValue 
         * @returns {any}
         */
        static get(key, defaultValue = null) {
            try {
                const data = localStorage.getItem(key);
                if (data === null) return defaultValue;
                return JSON.parse(data);
            } catch (error) {
                console.error(`[DB_ERROR] Failed to read key: ${key}`, error);
                return defaultValue;
            }
        }

        /**
         * Save data to LocalStorage
         * @param {string} key 
         * @param {any} value 
         */
        static set(key, value) {
            try {
                localStorage.setItem(key, JSON.stringify(value));
            } catch (error) {
                console.error(`[DB_ERROR] Failed to save key: ${key}`, error);
                ToastService.show('System Critical Error: Storage Limit Exceeded.', 'error');
            }
        }

        /**
         * Generate Cryptographic-like Unique Identifier
         * @param {string} prefix 
         * @returns {string}
         */
        static generateUUID(prefix = 'node') {
            const timestamp = Date.now().toString(36);
            const randomHash = Math.random().toString(36).substring(2, 8);
            return `${prefix}_${timestamp}_${randomHash}`;
        }

        /**
         * Nuke entire database (For debugging/reset)
         */
        static purgeAll() {
            Object.values(CONFIG.STORAGE_KEYS).forEach(key => {
                localStorage.removeItem(key);
            });
            console.warn('[DB_WARN] Database completely purged.');
        }
    }

    /* ==========================================================================
       5. CORE STATE CONTROLLER (Source of Truth)
       ========================================================================== */
    class StateController {
        constructor() {
            this.exercises = [];
            this.logs = [];
            this.goals = [];
            
            // Temporal State
            this.currentDate = new Date();
            this.viewMonth = this.currentDate.getMonth();
            this.viewYear = this.currentDate.getFullYear();
            
            // Selected UI State
            this.selectedDateNode = null;
            
            this.initialize();
        }

        /**
         * Boot up the state, load defaults if necessary
         */
        initialize() {
            console.log('[SYSTEM] Initializing State Controller...');
            
            // Load Exercises
            this.exercises = DatabaseManager.get(CONFIG.STORAGE_KEYS.EXERCISES, null);
            if (!this.exercises || this.exercises.length === 0) {
                console.log('[SYSTEM] Deploying default exercise schema.');
                this.exercises = [...CONFIG.DEFAULT_EXERCISES];
                this.saveExercises();
            }

            // Load Logs & Goals
            this.logs = DatabaseManager.get(CONFIG.STORAGE_KEYS.LOGS, []);
            this.goals = DatabaseManager.get(CONFIG.STORAGE_KEYS.GOALS, []);
            
            console.log(`[SYSTEM] Loaded ${this.logs.length} logs and ${this.goals.length} goals.`);
        }

        // --- Data Mutators --- //

        saveExercises() { DatabaseManager.set(CONFIG.STORAGE_KEYS.EXERCISES, this.exercises); }
        saveLogs() { DatabaseManager.set(CONFIG.STORAGE_KEYS.LOGS, this.logs); }
        saveGoals() { DatabaseManager.set(CONFIG.STORAGE_KEYS.GOALS, this.goals); }

        /**
         * Add a new custom exercise profile
         */
        addExerciseProfile(name, metric, category, description) {
            const newEx = {
                id: DatabaseManager.generateUUID('schema'),
                name: name,
                metric: metric,
                category: category,
                description: description || '',
                createdAt: new Date().toISOString()
            };
            this.exercises.push(newEx);
            this.saveExercises();
            appEvents.emit('state:exercisesUpdated', this.exercises);
            return newEx;
        }

        /**
         * Add a new telemetry log
         */
        addTelemetryLog(exerciseId, date, value, intensity, timeStart, timeEnd, notes) {
            const newLog = {
                id: DatabaseManager.generateUUID('telemetry'),
                exerciseId: exerciseId,
                date: date, // YYYY-MM-DD format
                value: parseFloat(value),
                intensity: intensity,
                timeStart: timeStart || null,
                timeEnd: timeEnd || null,
                notes: notes || '',
                timestamp: new Date().toISOString()
            };
            
            // Unshift to put newest at the top
            this.logs.unshift(newLog);
            
            // Sort to ensure absolute chronological order
            this.logs.sort((a, b) => new Date(b.date) - new Date(a.date));
            
            this.saveLogs();
            appEvents.emit('state:logsUpdated', this.logs);
            return newLog;
        }

        /**
         * Delete a log by ID
         */
        deleteTelemetryLog(id) {
            const initialLength = this.logs.length;
            this.logs = this.logs.filter(log => log.id !== id);
            
            if (this.logs.length !== initialLength) {
                this.saveLogs();
                appEvents.emit('state:logsUpdated', this.logs);
                return true;
            }
            return false;
        }

        /**
         * Add a new Goal Directive
         */
        addGoalDirective(exerciseId, targetValue, period, priority, alertMessage) {
            const newGoal = {
                id: DatabaseManager.generateUUID('directive'),
                exerciseId: exerciseId,
                targetValue: parseFloat(targetValue),
                period: period, // 'daily', 'weekly', 'monthly'
                priority: priority,
                alertMessage: alertMessage || '',
                createdAt: new Date().toISOString()
            };
            
            this.goals.push(newGoal);
            this.saveGoals();
            appEvents.emit('state:goalsUpdated', this.goals);
            return newGoal;
        }

        /**
         * Delete a Goal Directive by ID
         */
        deleteGoalDirective(id) {
            const initialLength = this.goals.length;
            this.goals = this.goals.filter(goal => goal.id !== id);
            
            if (this.goals.length !== initialLength) {
                this.saveGoals();
                appEvents.emit('state:goalsUpdated', this.goals);
                return true;
            }
            return false;
        }

        // --- Data Accessors --- //

        getExerciseById(id) {
            return this.exercises.find(ex => ex.id === id);
        }

        getLogsForDate(dateString) {
            return this.logs.filter(log => log.date === dateString);
        }

        getLogsForMonth(year, month) {
            return this.logs.filter(log => {
                const d = new Date(log.date);
                return d.getFullYear() === year && d.getMonth() === month;
            });
        }
    }

    // Instantiate Global State
    const AppState = new StateController();

    /* ==========================================================================
       6. GLOBAL UTILITY FUNCTIONS
       ========================================================================== */
    class TimeUtils {
        static getTodayISOString() {
            const d = new Date();
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }

        static formatDateDisplay(dateString) {
            if (!dateString) return 'Unknown Date';
            const options = { month: 'short', day: '2-digit', year: 'numeric' };
            const d = new Date(dateString);
            // Fix timezone offset issues
            d.setMinutes(d.getMinutes() + d.getTimezoneOffset());
            return d.toLocaleDateString('en-US', options);
        }

        static getDaysInMonth(year, month) {
            return new Date(year, month + 1, 0).getDate();
        }

        static getFirstDayOfMonth(year, month) {
            return new Date(year, month, 1).getDay(); // 0 is Sunday
        }

        static formatDuration(totalMinutes) {
            if (!totalMinutes || isNaN(totalMinutes)) return '00:00';
            const h = Math.floor(totalMinutes / 60);
            const m = Math.floor(totalMinutes % 60);
            return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
        }

        static getStartOfPeriod(period) {
            const now = new Date();
            if (period === 'daily') {
                now.setHours(0, 0, 0, 0);
                return now;
            } else if (period === 'weekly') {
                const day = now.getDay();
                const diff = now.getDate() - day + (day == 0 ? -6 : 1); // Adjust when day is Sunday
                const monday = new Date(now.setDate(diff));
                monday.setHours(0, 0, 0, 0);
                return monday;
            } else if (period === 'monthly') {
                const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
                firstDay.setHours(0, 0, 0, 0);
                return firstDay;
            }
            return new Date(0); // Fallback to epoch
        }
    }

    /* ==========================================================================
       7. UI COMPONENT: CALENDAR HEATMAP GENERATOR
       ========================================================================== */
    class CalendarComponent {
        static init() {
            this.gridContainer = document.getElementById('dynamic-calendar-grid');
            this.headerLabel = document.getElementById('calendar-header-label');
            this.prevBtn = document.getElementById('prev-month-trigger');
            this.nextBtn = document.getElementById('next-month-trigger');
            
            if (!this.gridContainer) return;

            this.bindEvents();
            this.render();

            // Subscribe to state updates
            appEvents.on('state:logsUpdated', () => this.render());
        }

        static bindEvents() {
            if (this.prevBtn) {
                this.prevBtn.addEventListener('click', () => {
                    AppState.viewMonth--;
                    if (AppState.viewMonth < 0) {
                        AppState.viewMonth = 11;
                        AppState.viewYear--;
                    }
                    this.render();
                });
            }

            if (this.nextBtn) {
                this.nextBtn.addEventListener('click', () => {
                    AppState.viewMonth++;
                    if (AppState.viewMonth > 11) {
                        AppState.viewMonth = 0;
                        AppState.viewYear++;
                    }
                    this.render();
                });
            }
        }

        static render() {
            if (!this.gridContainer) return;

            // 1. Clear current grid
            this.gridContainer.innerHTML = '';

            // 2. Update Header Label
            if (this.headerLabel) {
                this.headerLabel.textContent = `${CONFIG.MONTHS[AppState.viewMonth]} ${AppState.viewYear}`;
            }

            const year = AppState.viewYear;
            const month = AppState.viewMonth;
            
            const daysInMonth = TimeUtils.getDaysInMonth(year, month);
            const firstDayIndex = TimeUtils.getFirstDayOfMonth(year, month);

            // 3. Aggregate Heatmap Data for the current view month
            const monthlyLogs = AppState.getLogsForMonth(year, month);
            const heatMapData = {};

            monthlyLogs.forEach(log => {
                // Ensure date parsing doesn't shift days due to timezone
                const logParts = log.date.split('-'); 
                const logDay = parseInt(logParts[2], 10);
                
                if (!heatMapData[logDay]) {
                    heatMapData[logDay] = { count: 0, highestIntensityVal: 0 };
                }
                
                heatMapData[logDay].count++;
                
                const intensityVal = CONFIG.INTENSITY_LEVELS[log.intensity] || 0;
                if (intensityVal > heatMapData[logDay].highestIntensityVal) {
                    heatMapData[logDay].highestIntensityVal = intensityVal;
                }
            });

            const todayStr = TimeUtils.getTodayISOString();

            // 4. Render Padding Cells (Before 1st of month)
            for (let i = 0; i < firstDayIndex; i++) {
                const emptyCell = document.createElement('div');
                emptyCell.className = 'day-cell cell-empty';
                emptyCell.setAttribute('aria-hidden', 'true');
                this.gridContainer.appendChild(emptyCell);
            }

            // 5. Render Actual Day Cells
            for (let day = 1; day <= daysInMonth; day++) {
                const cell = document.createElement('div');
                cell.className = 'day-cell';
                
                const currentCellDateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
                
                // Add Today Highlight
                if (currentCellDateStr === todayStr) {
                    cell.classList.add('active-cell');
                }

                // Apply Heatmap Styling
                const dayData = heatMapData[day];
                if (dayData) {
                    cell.classList.add(`level-${dayData.highestIntensityVal}`);
                    cell.title = `${dayData.count} Telemetry Logs Registered. Intensity: Level ${dayData.highestIntensityVal}`;
                } else {
                    cell.classList.add('level-0');
                    cell.title = 'No Telemetry Registered.';
                }

                cell.textContent = day;
                cell.setAttribute('data-date', currentCellDateStr);

                // Click Event to set date in modal
                cell.addEventListener('click', () => {
                    document.getElementById('log-date').value = currentCellDateStr;
                    document.getElementById('modal-log-activity').classList.add('active');
                });

                this.gridContainer.appendChild(cell);
            }

            // 6. Render Padding Cells (End of grid to maintain aspect ratio blocks)
            const totalCellsRendered = firstDayIndex + daysInMonth;
            const targetTotalCells = totalCellsRendered <= 35 ? 35 : 42;
            const remainingCells = targetTotalCells - totalCellsRendered;

            for (let i = 0; i < remainingCells; i++) {
                const emptyCell = document.createElement('div');
                emptyCell.className = 'day-cell cell-empty';
                emptyCell.setAttribute('aria-hidden', 'true');
                this.gridContainer.appendChild(emptyCell);
            }
        }
    }

    /* ==========================================================================
       8. UI COMPONENT: METRICS KINETIC ENGINE (KPI CARDS & RING)
       ========================================================================== */
    class KpiEngine {
        static init() {
            this.durationEl = document.getElementById('metric-duration');
            this.repsEl = document.getElementById('metric-reps');
            this.distanceEl = document.getElementById('metric-distance');
            this.streakEl = document.getElementById('streak-counter');
            this.ringEl = document.getElementById('consistency-ring');
            this.ringTextEl = document.getElementById('consistency-txt');

            this.updateAll();
            appEvents.on('state:logsUpdated', () => this.updateAll());
        }

        static updateAll() {
            let totalEstimatedMinutes = 0;
            let totalReps = 0;
            let totalDistanceKm = 0;

            // Define temporal window (e.g., last 30 days for top level metrics, or all time)
            // Let's do All Time for global KPIs, and 7-day for consistency ring.
            
            AppState.logs.forEach(log => {
                const exProfile = AppState.getExerciseById(log.exerciseId);
                if (!exProfile) return;

                if (exProfile.metric === 'reps') {
                    totalReps += log.value;
                    // Formula estimation: 1 rep ~ 2 seconds of work.
                    totalEstimatedMinutes += (log.value * (2/60)); 
                } else if (exProfile.metric === 'duration') {
                    totalEstimatedMinutes += log.value;
                } else if (exProfile.metric === 'distance') {
                    totalDistanceKm += log.value;
                    // Formula estimation: 1 km ~ 4.5 minutes (cycling/running avg)
                    totalEstimatedMinutes += (log.value * 4.5);
                }
            });

            // Format & Update DOM
            if (this.durationEl) {
                this.durationEl.innerHTML = `${TimeUtils.formatDuration(totalEstimatedMinutes)} <span class="kpi-sub-unit">Hrs</span>`;
            }
            
            if (this.repsEl) {
                // Number formatter for commas (e.g. 1,420)
                this.repsEl.innerHTML = `${Math.floor(totalReps).toLocaleString()} <span class="kpi-sub-unit">Reps</span>`;
            }

            if (this.distanceEl) {
                this.distanceEl.innerHTML = `${totalDistanceKm.toFixed(1)} <span class="kpi-sub-unit">Km</span>`;
            }

            this.updateConsistencyRing();
        }

        static updateConsistencyRing() {
            // Calculate active days within the last 7 days
            const today = new Date();
            today.setHours(0,0,0,0);
            
            const activeDates = new Set();
            
            AppState.logs.forEach(log => {
                const logParts = log.date.split('-');
                const logDate = new Date(logParts[0], logParts[1]-1, logParts[2]);
                logDate.setHours(0,0,0,0);

                const timeDiff = today.getTime() - logDate.getTime();
                const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24)); 
                
                if (dayDiff >= 0 && dayDiff < 7) {
                    activeDates.add(log.date);
                }
            });

            const streakCount = activeDates.size;
            
            // Update Streak Text
            if (this.streakEl) {
                this.streakEl.innerHTML = `0${streakCount} <span class="numerical-unit">Days</span>`;
            }

            // Update SVG Ring Arc
            if (this.ringEl) {
                // For circle r=32, circumference = 2 * pi * r = ~201.06
                const circumference = 201.06;
                const fillPercentage = streakCount / 7;
                // Dash offset: 201.06 - (201.06 * percentage)
                const dashOffset = circumference - (circumference * fillPercentage);
                
                this.ringEl.style.strokeDashoffset = dashOffset;
            }

            if (this.ringTextEl) {
                this.ringTextEl.textContent = `${streakCount}/7`;
            }
        }
    }

    /* ==========================================================================
       9. UI COMPONENT: DIRECTIVES (GOALS) MANAGER
       ========================================================================== */
    class DirectivesEngine {
        static init() {
            this.container = document.getElementById('goals-list-container');
            this.render();

            appEvents.on('state:goalsUpdated', () => this.render());
            appEvents.on('state:logsUpdated', () => this.render());
        }

        static render() {
            if (!this.container) return;
            this.container.innerHTML = '';

            if (AppState.goals.length === 0) {
                this.container.innerHTML = `
                    <div style="text-align:center; padding: 2rem; color: var(--text-muted); font-size: 0.9rem;">
                        No active operational directives deployed. Initiate a target goal to begin tracking.
                    </div>
                `;
                return;
            }

            AppState.goals.forEach(goal => {
                const exProfile = AppState.getExerciseById(goal.exerciseId);
                const exName = exProfile ? exProfile.name : 'Unidentified Schema';
                const metricSuffix = exProfile ? CONFIG.METRIC_UNITS[exProfile.metric] : '';
                
                // 1. Calculate Current Progress against the goal period
                let currentAccumulation = 0;
                const periodStartDate = TimeUtils.getStartOfPeriod(goal.period);
                
                AppState.logs.forEach(log => {
                    if (log.exerciseId === goal.exerciseId) {
                        const logParts = log.date.split('-');
                        const logDate = new Date(logParts[0], logParts[1]-1, logParts[2]);
                        
                        if (logDate >= periodStartDate) {
                            currentAccumulation += log.value;
                        }
                    }
                });

                // 2. Math Configurations
                const progressPercentage = Math.min((currentAccumulation / goal.targetValue) * 100, 100);
                const isComplete = progressPercentage >= 100;
                
                // 3. Styling Logic Based on Category/Progress
                let typeColorClass = 'font-accent-cyan';
                let typeBgClass = 'bg-cyan-gradient';
                let categoryLabel = 'Target Directive';

                if (exProfile) {
                    if (exProfile.category === 'Calisthenics') {
                        typeColorClass = 'font-accent-emerald';
                        typeBgClass = 'bg-emerald-gradient';
                        categoryLabel = 'Calisthenics Target';
                    } else if (exProfile.category === 'Gym') {
                        typeColorClass = 'font-accent-magenta';
                        typeBgClass = 'bg-magenta-gradient';
                        categoryLabel = 'Hypertrophy Target';
                    } else if (exProfile.category === 'Cardio') {
                        typeColorClass = 'font-accent-cyan';
                        typeBgClass = 'bg-cyan-gradient';
                        categoryLabel = 'Cardio Endurance';
                    }
                }

                if (isComplete) {
                    typeColorClass = 'font-accent-emerald';
                    typeBgClass = 'bg-emerald-gradient';
                }

                // 4. Construct DOM Element
                const card = document.createElement('div');
                card.className = 'directive-card-item animate-slide-up';
                
                card.innerHTML = `
                    <div class="directive-meta-top">
                        <div class="directive-title-wrap">
                            <span class="directive-type-tag" style="color: var(--color-text-muted);">${goal.period.toUpperCase()} ${categoryLabel}</span>
                            <h4 class="directive-heading-text">${goal.targetValue} ${exName} / ${goal.period}</h4>
                        </div>
                        <button class="btn-action-delete delete-goal-trigger" data-id="${goal.id}" title="Purge Directive" aria-label="Delete Target Goal">
                            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                    <div class="directive-progress-status-row">
                        <span class="status-label">Volume Level Accumulated</span>
                        <span class="status-numeric-fraction ${typeColorClass}">${currentAccumulation.toFixed(1)} / ${goal.targetValue} ${metricSuffix}</span>
                    </div>
                    <div class="linear-progress-track">
                        <div class="linear-progress-fill ${typeBgClass}" style="width: ${progressPercentage}%;"></div>
                    </div>
                    <div class="directive-card-footer">
                        <span class="footer-time-alert">${progressPercentage.toFixed(1)}% Completed • ${isComplete ? 'Threshold Satisfied!' : 'Operation Active'}</span>
                    </div>
                `;

                this.container.appendChild(card);
            });

            // Bind Event Listeners for Deletion
            document.querySelectorAll('.delete-goal-trigger').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const goalId = e.currentTarget.getAttribute('data-id');
                    if (confirm('WARNING: Are you sure you want to purge this operational directive?')) {
                        AppState.deleteGoalDirective(goalId);
                        ToastService.show('Directive purged from database.', 'info');
                    }
                });
            });
        }
    }

    /* ==========================================================================
       10. UI COMPONENT: TELEMETRY ACTIVITY LOG TABLE MANAGER
       ========================================================================== */
    class LogTableEngine {
        static init() {
            this.tbody = document.getElementById('activity-table-body');
            this.render();

            appEvents.on('state:logsUpdated', () => this.render());
            
            // Event delegation for delete buttons
            if (this.tbody) {
                this.tbody.addEventListener('click', (e) => {
                    const deleteBtn = e.target.closest('.delete-log-btn');
                    if (deleteBtn) {
                        const id = deleteBtn.getAttribute('data-id');
                        if (confirm('Delete this telemetry log?')) {
                            AppState.deleteLog(id);
                            ToastService.show('Telemetry Log Purged.', 'info');
                        }
                    }
                });
            }
        }

        static render() {
            if (!this.tbody) return;
            const data = AppState.logs;

            if (data.length === 0) {
                this.tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 20px; color:#888;">No Telemetry Data Available in Local Storage.</td></tr>`;
                return;
            }

            let html = '';
            // Display last 15 logs max
            const displayData = [...data].reverse().slice(0, 15);

            displayData.forEach(log => {
                let intenseColor = '#888';
                if(log.intensity === 'High') intenseColor = '#ffaa00';
                if(log.intensity === 'Max') intenseColor = '#ff007a';
                if(log.intensity === 'Medium') intenseColor = '#00f0ff';
                if(log.intensity === 'Low') intenseColor = '#00ff88';

                html += `
                    <tr>
                        <td style="color: var(--text-muted); font-size: 0.85rem;">${new Date(log.date).toLocaleDateString()}</td>
                        <td style="font-weight: 600; color: #fff;">${log.type}</td>
                        <td style="color: #00f0ff;">${log.duration} <span style="font-size:0.7rem;">Mins</span></td>
                        <td><span style="color: ${intenseColor}; padding: 2px 8px; background: ${intenseColor}15; border-radius: 4px; font-size: 0.8rem;">${log.intensity}</span></td>
                        <td style="color: #fff;">${log.value || '--'}</td>
                        <td style="color: #ffaa00; font-family: 'Space Mono', monospace;">+${log.calories || 0}</td>
                        <td style="text-align: right;">
                            <button class="delete-log-btn" data-id="${log.id}" style="background:transparent; border:1px solid #ff007a; color:#ff007a; border-radius:4px; padding:2px 8px; cursor:pointer; font-size:0.8rem; transition:0.3s;">Delete</button>
                        </td>
                    </tr>
                `;
            });

            this.tbody.innerHTML = html;
        }
    }

    /* ==========================================================================
       11. UI COMPONENT: EXERCISE SCHEMATIC DATABASE LIST
       ========================================================================== */
    class ExerciseSchemaEngine {
        static init() {
            this.container = document.querySelector('.exercise-schematic-profile-list');
            this.render();

            appEvents.on('state:exercisesUpdated', () => this.render());
            
            // Event delegation for delete buttons
            if (this.container) {
                this.container.addEventListener('click', (e) => {
                    const deleteBtn = e.target.closest('.delete-ex-btn');
                    if (deleteBtn) {
                        const id = deleteBtn.getAttribute('data-id');
                        if (confirm('Delete this exercise schema?')) {
                            AppState.deleteExercise(id);
                            ToastService.show('Exercise Schema Purged.', 'info');
                        }
                    }
                });
            }
        }

        static render() {
            if (!this.container) return;
            const data = AppState.exercises;

            if (data.length === 0) {
                this.container.innerHTML = `<div style="text-align:center; padding: 20px; color:#888;">No Master Profiles Synchronized.</div>`;
                return;
            }

            let html = '';
            data.forEach(ex => {
                html += `
                    <div class="schema-list-item" style="display:flex; justify-content:space-between; align-items:center; padding: 15px; border-bottom: 1px solid rgba(255,255,255,0.05);">
                        <div style="display: flex; align-items: center; gap: 15px;">
                            <div style="width: 40px; height: 40px; border-radius: 8px; background: rgba(0,240,255,0.1); border: 1px solid rgba(0,240,255,0.3); display: flex; justify-content: center; align-items: center; font-size: 1.2rem; color: #00f0ff;">
                                ⚡
                            </div>
                            <div>
                                <h4 style="color: #fff; font-size: 0.95rem; font-weight: 600;">${ex.name}</h4>
                                <span style="font-size: 0.8rem; color: #888;">Primary Vector: <span style="color: #ff007a;">${ex.group}</span></span>
                            </div>
                        </div>
                        <div style="display:flex; align-items:center; gap: 10px;">
                            <span style="background: rgba(255,255,255,0.05); padding: 4px 10px; border-radius: 20px; font-size: 0.75rem; color: #fff;">${ex.pr || 0} ${CONFIG.METRIC_UNITS[ex.metric] || 'Units'} PR</span>
                            <button class="delete-ex-btn" data-id="${ex.id}" style="background:transparent; border:none; color:#ff007a; cursor:pointer; font-size:1.2rem;" title="Delete Schema">×</button>
                        </div>
                    </div>
                `;
            });

            this.container.innerHTML = html;
        }
    }

    /* ==========================================================================
       12. GEMINI AI INSIGHT SIMULATOR (Natural Language Model Simulation)
       ========================================================================== */
    class GeminiAiEngine {
        static init() {
            this.textElement = document.getElementById('gemini-sports-text');
            this.analyze();

            appEvents.on('state:logsUpdated', () => this.analyze());
        }

        static analyze() {
            if (!this.textElement) return;

            // 1. Calculate Activity Density over last 5 days
            const today = new Date();
            today.setHours(0,0,0,0);
            const cutoffDate = new Date(today);
            cutoffDate.setDate(today.getDate() - 5);

            const recentLogs = AppState.logs.filter(log => {
                const logParts = log.date.split('-');
                const logDate = new Date(logParts[0], logParts[1]-1, logParts[2]);
                return logDate >= cutoffDate;
            });

            // 2. Determine Intensity Distribution
            let highIntensityCount = 0;
            recentLogs.forEach(log => {
                if (log.intensity === 'High' || log.intensity === 'Max') {
                    highIntensityCount++;
                }
            });

            // 3. Goal Achievement Detection
            const achievedGoals = AppState.goals.filter(goal => {
                let current = 0;
                AppState.logs.forEach(log => {
                    if (log.exerciseId === goal.exerciseId) current += log.value;
                });
                return current >= goal.targetValue;
            });

            // 4. Construct AI Narrative Prompt
            let narrative = `"Jubair, biometric sync complete. `;

            if (recentLogs.length === 0) {
                narrative += `Warning: Critical drop in kinematic output detected over the last 120 hours. Dormancy impacts cognitive processing speed. Deploy a low-barrier routine like 50 Push-ups immediately to restart the biological engine."`;
            } else if (highIntensityCount >= 3) {
                narrative += `Analysis indicates extreme central nervous system loading (${highIntensityCount} Max Effort instances logged). To sustain your engineering studies without burnout, pivot to Active Recovery. Recommend 30 minutes of low-intensity cycling today."`;
            } else if (achievedGoals.length > 0) {
                narrative += `Exceptional execution! You have breached target thresholds for ${achievedGoals.length} operational directive(s). The compounding effect of this consistency aligns perfectly with your European academic aspirations. Keep executing."`;
            } else {
                narrative += `Steady-state consistency maintained. Current volume trajectories are optimal. To break plateau thresholds, consider increasing mechanical tension slightly in your next Gym Weightlifting block."`;
            }

            this.typewriterEffect(narrative);
        }

        static typewriterEffect(text) {
            this.textElement.innerHTML = '';
            let i = 0;
            const speed = 15; // ms per character
            
            const typeWriter = () => {
                if (i < text.length) {
                    this.textElement.innerHTML += text.charAt(i);
                    i++;
                    setTimeout(typeWriter, speed);
                }
            };
            
            typeWriter();
        }
    }

    /* ==========================================================================
       13. MODAL & FORMS CONTROLLER MANAGER (Input Binding & Validation)
       ========================================================================== */
    class FormManager {
        static init() {
            this.bindModalClosers();
            this.populateSelectDropdowns();
            this.bindFormSubmissions();

            // Default dates
            const logDateInput = document.getElementById('log-date');
            if (logDateInput) {
                logDateInput.value = TimeUtils.getTodayISOString();
            }

            // Listen for schema updates to re-populate dropdowns
            appEvents.on('state:exercisesUpdated', () => this.populateSelectDropdowns());
        }

        static bindModalClosers() {
            const closeButtons = document.querySelectorAll('.btn-close-modal, .btn-cancel-operation');
            closeButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    const modal = e.target.closest('.modal-layer');
                    if (modal) modal.classList.remove('active');
                });
            });

            // Click outside modal to close
            document.querySelectorAll('.modal-layer').forEach(layer => {
                layer.addEventListener('click', (e) => {
                    if (e.target === layer) layer.classList.remove('active');
                });
            });
        }

        static populateSelectDropdowns() {
            const logSelect = document.getElementById('log-exercise');
            const goalSelect = document.getElementById('goal-exercise-select');

            const optionsHTML = AppState.exercises.map(ex => 
                `<option value="${ex.id}">${ex.name}</option>`
            ).join('');

            if (logSelect) logSelect.innerHTML = optionsHTML;
            if (goalSelect) goalSelect.innerHTML = optionsHTML;
        }

        static bindFormSubmissions() {
            // 1. Telemetry Log Submit
            const logForm = document.getElementById('form-log-activity');
            if (logForm) {
                logForm.addEventListener('submit', (e) => {
                    e.preventDefault();
                    
                    const exId = document.getElementById('log-exercise').value;
                    const date = document.getElementById('log-date').value;
                    const val = document.getElementById('log-value').value;
                    const intensity = document.getElementById('log-intensity').value;
                    const start = document.getElementById('log-time-start').value;
                    const end = document.getElementById('log-time-end').value;
                    const notes = document.getElementById('log-notes').value;

                    if (!exId || !date || !val) {
                        ToastService.show('Validation Error: Required parameters missing.', 'error');
                        return;
                    }

                    AppState.addTelemetryLog(exId, date, val, intensity, start, end, notes);
                    ToastService.show('Telemetry metrics synchronized to core database.', 'success');
                    
                    logForm.reset();
                    document.getElementById('log-date').value = TimeUtils.getTodayISOString();
                    document.getElementById('modal-log-activity').classList.remove('active');
                });
            }

            // 2. Exercise Architect Submit
            const builderForm = document.getElementById('form-exercise-builder');
            if (builderForm) {
                builderForm.addEventListener('submit', (e) => {
                    e.preventDefault();

                    const name = document.getElementById('ex-name').value;
                    const type = document.getElementById('ex-type').value;
                    const category = document.getElementById('ex-category').value;
                    const desc = document.getElementById('ex-description').value;

                    if (!name || name.trim() === '') {
                        ToastService.show('Schema Error: Nominal identifier required.', 'error');
                        return;
                    }

                    AppState.addExerciseProfile(name, type, category, desc);
                    ToastService.show('New Exercise Blueprint integrated into schema.', 'success');
                    
                    builderForm.reset();
                    document.getElementById('modal-exercise-builder').classList.remove('active');
                });
            }

            // 3. Goal Directive Submit
            const goalForm = document.getElementById('form-add-goal');
            if (goalForm) {
                goalForm.addEventListener('submit', (e) => {
                    e.preventDefault();

                    const exId = document.getElementById('goal-exercise-select').value;
                    const targetVal = document.getElementById('goal-target-val').value;
                    const period = document.getElementById('goal-period').value;
                    const priority = document.getElementById('goal-priority').value;
                    const alertMsg = document.getElementById('goal-alert-message').value;

                    if (!exId || !targetVal) {
                        ToastService.show('Configuration Error: Target value and profile required.', 'error');
                        return;
                    }

                    AppState.addGoalDirective(exId, targetVal, period, priority, alertMsg);
                    ToastService.show('Strategic Directive locked and actively tracking.', 'success');
                    
                    goalForm.reset();
                    document.getElementById('modal-add-goal').classList.remove('active');
                });
            }
        }
    }

    /* ==========================================================================
       14. MASTER APPLICATION ORCHESTRATOR BOOT SEQUENCE
       ========================================================================== */
    class MasterOrchestrator {
        static boot() {
            console.log("=============================================");
            console.log("🚀 BOOTING LIFE ROUTER: ATHLETIC ENGINE v4.0");
            console.log("=============================================");
            
            // Execute Initialization Hooks across all decoupled modules
            try {
                FormManager.init();
                CalendarComponent.init();
                KpiEngine.init();
                DirectivesEngine.init();
                LogTableEngine.init();
                ExerciseSchemaEngine.init();
                GeminiAiEngine.init();

                console.log("✅ All UI Engine Modules Initialized Successfully.");
                
                // Welcome Toast
                setTimeout(() => {
                    ToastService.show('Athletic Command Center Neural Sync Complete. Ready.', 'success');
                }, 1000);

            } catch (error) {
                console.error("❌ CRITICAL FAILURE DURING BOOT SEQUENCE:", error);
                ToastService.show('System Boot Failure. Check console logs.', 'error');
            }
        }
    }

    // 🔥 EXECUTE SYSTEM IGNITION
    MasterOrchestrator.boot();

});
/** END OF LIFE ROUTER SPORTS ENGINE JAVASCRIPT MASTER FILE **/
