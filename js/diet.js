/**
 * ============================================================================
 * MY LIFE ROUTER - HEALTH, DIET & FITNESS ENGINE (ULTIMATE EDITION v3.1)
 * ============================================================================
 * FIXED: Removed missing UI object references to prevent Core Engine crashes.
 * Everything uses pure, bulletproof standard DOM queries now.
 * ============================================================================
 */

// ============================================================================
// 1. GLOBAL VAULT UNLOCKER (HTML BOUND TO PREVENT RELOADS)
// ============================================================================
window.handleVaultUnlock = function(e) {
    e.preventDefault(); 
    const pin = document.getElementById('vault-pin').value;
    const errorMsg = document.getElementById('vault-error-msg');
    const lockBox = document.querySelector('.lock-box');
    const overlay = document.getElementById('finance-lock-screen');
    
    if (pin === "2025") {
        overlay.style.opacity = '0';
        errorMsg.style.opacity = '0';
        setTimeout(() => {
            overlay.style.display = 'none';
            overlay.classList.remove('active');
            CoreSystem.boot(); // Initialize the engine securely
        }, 600);
    } else {
        errorMsg.style.opacity = '1';
        lockBox.classList.add('shake');
        document.getElementById('vault-pin').value = '';
        setTimeout(() => lockBox.classList.remove('shake'), 400);
    }
};

// ============================================================================
// 2. DATABASE & STATE MANAGEMENT (LOCAL STORAGE)
// ============================================================================
const AppDB = {
    key: 'LifeRouterHealth_Ultra_V3',
    
    state: {
        budget: { limit: 3500, spent: 0 },
        sleep: { isActive: false, start: null, lastDur: "0h 0m", debt: 0 },
        hydration: { current: 0, target: 10 },
        workout: { pushups: 0, squats: 0, core: 0, pullups: 0 },
        fasting: { mon: true, thu: true },
        habits: { sugar: true },
        
        // Dynamic Meals Database
        meals: [
            { id: 'm1', emoji: '🥚', title: 'Morning Protein', desc: '1-2 Boiled Eggs', color: '#ffaa00', cost: 25, checked: false },
            { id: 'm2', emoji: '🍗', title: 'Lunch (Mess)', desc: 'Chicken/Fish + Rice', color: '#00ff88', cost: 65, checked: false },
            { id: 'm3', emoji: '🥣', title: 'Light Dinner', desc: 'Doi-Chira / Ruti-Dim', color: '#00f0ff', cost: 40, checked: false },
            { id: 'm4', emoji: '🥜', title: 'Good Fats', desc: 'Handful of Peanuts', color: '#7a00ff', cost: 15, checked: false }
        ],
        
        // Dynamic Lifestyle Database
        lifestyle: [
            { id: 'l1', title: 'Tech Skill Development', desc: 'Coding, AI learning & logic', checked: false },
            { id: 'l2', title: 'Hardware & Friends', desc: 'Helping friends with PC tasks', checked: false },
            { id: 'l3', title: 'Personal Relationships', desc: 'Taking care of personal bonds', checked: false }
        ],
        lastLogin: new Date().toDateString()
    },

    init() {
        try {
            const stored = localStorage.getItem(this.key);
            if (stored) {
                const parsed = JSON.parse(stored);
                // Safe merge to prevent missing properties in older versions
                this.state = { ...this.state, ...parsed }; 
                this.checkDailyReset();
            } else {
                this.save();
            }
        } catch(e) { console.error("Database initialization failed:", e); }
    },

    save() {
        localStorage.setItem(this.key, JSON.stringify(this.state));
    },

    checkDailyReset() {
        const today = new Date().toDateString();
        if (this.state.lastLogin !== today) {
            // Reset daily trackers
            this.state.workout.pushups = 0;
            this.state.workout.squats = 0;
            this.state.workout.core = 0;
            this.state.workout.pullups = 0;
            this.state.hydration.current = 0;
            this.state.meals.forEach(m => m.checked = false);
            this.state.lifestyle.forEach(l => l.checked = false);
            
            // Note: Sleep Debt and Budget are continuous, not reset daily.
            
            this.state.lastLogin = today;
            this.save();
        }
    }
};

// ============================================================================
// 3. SLEEP ENGINE (DEEP RECOVERY ANALYTICS)
// ============================================================================
const SleepEngine = {
    timerId: null,
    targetSecs: 28800, // 8 Hours (8 * 60 * 60)

    init() {
        this.bindEvents();
        this.render();
        if (AppDB.state.sleep.isActive) this.runTicker();
    },

    bindEvents() {
        document.getElementById('btn-start-sleep')?.addEventListener('click', () => this.start());
        document.getElementById('btn-wake-up')?.addEventListener('click', () => this.stop());
        
        // Manual Edit
        document.getElementById('btn-edit-sleep')?.addEventListener('click', () => {
            document.getElementById('modal-edit-sleep').classList.add('active');
        });

        document.getElementById('form-edit-sleep')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const h = parseInt(document.getElementById('sleep-edit-h').value) || 0;
            const m = parseInt(document.getElementById('sleep-edit-m').value) || 0;
            this.forceLogData(h, m);
            document.getElementById('modal-edit-sleep').classList.remove('active');
            e.target.reset();
        });
    },

    render() {
        const s = AppDB.state.sleep;
        const badge = document.getElementById('sleep-status-indicator');
        const section = document.querySelector('.sleep-engine-section');
        
        if (s.isActive) {
            badge.className = 'sleep-status-badge active';
            badge.textContent = "Engine Active - Recovering Vitality";
            document.getElementById('btn-start-sleep').style.display = 'none';
            document.getElementById('btn-wake-up').style.display = 'flex';
            section?.classList.add('is-sleeping');
        } else {
            badge.className = 'sleep-status-badge inactive';
            badge.textContent = "Currently Awake - Engine Idle";
            document.getElementById('btn-start-sleep').style.display = 'flex';
            document.getElementById('btn-wake-up').style.display = 'none';
            section?.classList.remove('is-sleeping');
            document.getElementById('current-sleep-time').textContent = "00:00:00";
            
            const ring = document.getElementById('sleep-ring-fill');
            if(ring) ring.style.strokeDashoffset = 2 * Math.PI * 90;
        }

        document.getElementById('stat-last-sleep').textContent = s.lastDur;
        document.getElementById('stat-sleep-debt').textContent = s.debt > 0 ? `${s.debt} Hrs` : "0 Hrs";
        document.getElementById('stat-sleep-debt').style.color = s.debt === 0 ? '#00ff88' : '#ffaa00';
    },

    start() {
        AppDB.state.sleep.isActive = true;
        AppDB.state.sleep.start = Date.now();
        AppDB.save();
        this.render();
        this.runTicker();
    },

    runTicker() {
        if(this.timerId) clearInterval(this.timerId);
        
        this.timerId = setInterval(() => {
            if(!AppDB.state.sleep.isActive) return clearInterval(this.timerId);
            
            const elapsed = Math.floor((Date.now() - AppDB.state.sleep.start) / 1000);
            const h = String(Math.floor(elapsed / 3600)).padStart(2, '0');
            const m = String(Math.floor((elapsed % 3600) / 60)).padStart(2, '0');
            const s = String(elapsed % 60).padStart(2, '0');
            
            document.getElementById('current-sleep-time').textContent = `${h}:${m}:${s}`;
            
            // Circle Math
            const circ = 2 * Math.PI * 90;
            const pct = Math.min(elapsed / this.targetSecs, 1);
            document.getElementById('sleep-ring-fill').style.strokeDashoffset = circ - (pct * circ);
        }, 1000);
    },

    stop() {
        const elapsed = Math.floor((Date.now() - AppDB.state.sleep.start) / 1000);
        const h = Math.floor(elapsed / 3600);
        const m = Math.floor((elapsed % 3600) / 60);
        this.forceLogData(h, m);
    },

    forceLogData(h, m) {
        const s = AppDB.state.sleep;
        s.isActive = false;
        clearInterval(this.timerId);
        
        s.lastDur = `${h}h ${m}m`;
        
        // Debt Calculation (Optimal is 7-8 hours)
        if (h < 7) {
            const addedDebt = 7 - h - (m/60);
            s.debt = parseFloat((s.debt + addedDebt).toFixed(1));
        } else if (h >= 8 && s.debt > 0) {
            s.debt = Math.max(0, s.debt - 1); // Recover 1 hour
        }
        
        AppDB.save();
        this.render();
        VitalityEngine.calculate();
        GeminiAI.analyze();
    }
};

// ============================================================================
// 4. HYDRATION PHYSICS ENGINE
// ============================================================================
const HydrationEngine = {
    init() {
        this.render();
        
        document.getElementById('btn-add-water')?.addEventListener('click', () => {
            document.getElementById('water-modal-current').textContent = AppDB.state.hydration.current;
            document.getElementById('modal-log-water').classList.add('active');
        });

        document.getElementById('form-log-water')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const addAmount = parseInt(document.getElementById('water-add-amount').value) || 0;
            
            AppDB.state.hydration.current += addAmount;
            if(AppDB.state.hydration.current > AppDB.state.hydration.target) {
                AppDB.state.hydration.current = AppDB.state.hydration.target; // Cap at 10
            }
            
            AppDB.save();
            this.render();
            VitalityEngine.calculate();
            document.getElementById('modal-log-water').classList.remove('active');
            e.target.reset();
        });
    },

    render() {
        const hState = AppDB.state.hydration;
        document.getElementById('water-current').textContent = hState.current;
        
        const pct = (hState.current / hState.target) * 100;
        document.getElementById('water-fill-level').style.height = `${pct}%`;
        
        // Update markers purely visually
        const markers = document.querySelectorAll('.water-markers div');
        markers.forEach((m, idx) => {
            if (idx < (hState.current / 2)) {
                m.style.background = '#00f0ff';
                m.style.border = 'none';
            } else {
                m.style.background = 'rgba(255,255,255,0.1)';
                m.style.border = '1px solid rgba(255,255,255,0.2)';
            }
        });
    }
};

// ============================================================================
// 5. DIET & MEAL BUDGETING ENGINE
// ============================================================================
const DietEngine = {
    init() {
        this.render();
        this.bindEvents();
    },

    bindEvents() {
        document.getElementById('btn-add-meal')?.addEventListener('click', () => {
            document.getElementById('form-manage-meal').reset();
            document.getElementById('meal-edit-id').value = '';
            document.getElementById('meal-modal-title').textContent = 'Add Custom Meal';
            document.getElementById('modal-meal-manager').classList.add('active');
        });

        document.getElementById('form-manage-meal')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('meal-edit-id').value;
            const emoji = document.getElementById('meal-emoji').value;
            const title = document.getElementById('meal-title').value;
            const desc = document.getElementById('meal-desc').value;
            const color = document.getElementById('meal-color').value;
            const cost = parseFloat(document.getElementById('meal-cost').value) || 0;

            if (id) {
                const idx = AppDB.state.meals.findIndex(m => m.id === id);
                if(idx > -1) AppDB.state.meals[idx] = { id, emoji, title, desc, color, cost, checked: AppDB.state.meals[idx].checked };
            } else {
                AppDB.state.meals.push({ id: 'm'+Date.now(), emoji, title, desc, color, cost, checked: false });
            }
            
            AppDB.save();
            this.render();
            VitalityEngine.calculate();
            GeminiAI.analyze();
            document.getElementById('modal-meal-manager').classList.remove('active');
        });
    },

    render() {
        const list = document.getElementById('dynamic-meal-list');
        if(!list) return;
        list.innerHTML = '';
        
        let dailyCost = 0;

        AppDB.state.meals.forEach(m => {
            if(m.checked) dailyCost += m.cost;
            
            const li = document.createElement('li');
            li.className = `meal-item ${m.checked ? 'completed' : ''}`;
            li.style.borderLeft = m.checked ? `3px solid ${m.color}` : '1px solid var(--border-glass)';
            if(m.checked) li.style.background = 'rgba(0,0,0,0.4)';
            
            li.innerHTML = `
                <div class="meal-icon" style="background: ${m.color}22; color: ${m.color};">${m.emoji}</div>
                <div class="meal-details" style="flex:1;">
                    <h4 style="font-size: 1rem; color: #fff; margin-bottom: 2px;">${m.title}</h4>
                    <p style="font-size: 0.8rem; color: #aaa;">${m.desc} • <strong style="color:${m.color}">৳${m.cost}</strong></p>
                </div>
                <div style="display:flex; gap:10px; align-items:center;">
                    <button class="btn-icon" onclick="DietEngine.editMeal('${m.id}')" style="padding:5px;">✏️</button>
                    <button class="btn-icon delete" onclick="DietEngine.deleteMeal('${m.id}')" style="padding:5px;">🗑️</button>
                    <label class="custom-checkbox" style="margin-left: 10px;">
                        <input type="checkbox" onchange="DietEngine.toggleMeal('${m.id}', this.checked)" ${m.checked ? 'checked' : ''}>
                        <span class="checkmark"></span>
                    </label>
                </div>
            `;
            list.appendChild(li);
        });

        // Update Global Budget (৳3500 Constraint)
        AppDB.state.budget.spent = dailyCost;
        AppDB.save();
        const left = AppDB.state.budget.limit - dailyCost;
        const pct = Math.min((dailyCost / AppDB.state.budget.limit) * 100, 100);
        
        const bLabel = document.getElementById('budget-label');
        const bMini = document.getElementById('budget-text-mini');
        const bProg = document.getElementById('budget-progress');

        if(bLabel) bLabel.textContent = `৳ ${left} / ${AppDB.state.budget.limit} Limit`;
        if(bMini) bMini.textContent = `৳${AppDB.state.budget.limit} (Left: ৳${left})`;
        if(bProg) bProg.style.width = `${pct}%`;
        
        if (pct > 90) { 
            if(bProg) bProg.style.background = 'var(--accent-danger)'; 
            if(bLabel) bLabel.style.color = 'var(--accent-danger)'; 
        } else { 
            if(bProg) bProg.style.background = 'linear-gradient(90deg, #ffaa00, #00ff88)'; 
            if(bLabel) bLabel.style.color = '#00ff88'; 
        }
    },

    toggleMeal(id, isChecked) {
        const m = AppDB.state.meals.find(x => x.id === id);
        if(m) { 
            m.checked = isChecked; 
            AppDB.save(); 
            this.render(); 
            VitalityEngine.calculate();
        }
    },
    
    editMeal(id) {
        const m = AppDB.state.meals.find(x => x.id === id);
        if(m) {
            document.getElementById('meal-edit-id').value = m.id;
            document.getElementById('meal-emoji').value = m.emoji;
            document.getElementById('meal-title').value = m.title;
            document.getElementById('meal-desc').value = m.desc;
            document.getElementById('meal-color').value = m.color;
            document.getElementById('meal-cost').value = m.cost;
            document.getElementById('meal-modal-title').textContent = 'Edit Meal';
            document.getElementById('modal-meal-manager').classList.add('active');
        }
    },

    deleteMeal(id) {
        if(confirm("Delete this meal from the database?")) {
            AppDB.state.meals = AppDB.state.meals.filter(x => x.id !== id);
            AppDB.save();
            this.render();
            VitalityEngine.calculate();
        }
    }
};

// ============================================================================
// 6. FITNESS & WORKOUT MATRIX
// ============================================================================
const WorkoutEngine = {
    init() {
        this.render();
        document.getElementById('btn-log-workout')?.addEventListener('click', () => {
            document.getElementById('modal-log-workout').classList.add('active');
        });

        document.getElementById('form-log-workout')?.addEventListener('submit', (e) => {
            e.preventDefault();
            AppDB.state.workout.pushups = parseInt(document.getElementById('input-pushups').value) || 0;
            AppDB.state.workout.squats = parseInt(document.getElementById('input-squats').value) || 0;
            AppDB.state.workout.core = parseInt(document.getElementById('input-core').value) || 0;
            AppDB.state.workout.pullups = parseInt(document.getElementById('input-pullups').value) || 0;
            
            AppDB.save();
            this.render();
            VitalityEngine.calculate();
            GeminiAI.analyze();
            
            document.getElementById('modal-log-workout').classList.remove('active');
            e.target.reset();
        });
    },

    render() {
        const w = AppDB.state.workout;
        
        // FIXED: Using direct document.getElementById instead of missing UI object
        document.getElementById('val-pushups').textContent = w.pushups;
        document.getElementById('val-squats').textContent = w.squats;
        document.getElementById('val-core').textContent = w.core;
        document.getElementById('val-pullups').textContent = w.pullups;
        
        document.getElementById('fill-pushups').style.width = `${Math.min((w.pushups/50)*100, 100)}%`;
        document.getElementById('fill-squats').style.width = `${Math.min((w.squats/50)*100, 100)}%`;
        document.getElementById('fill-core').style.width = `${Math.min((w.core/3)*100, 100)}%`;
        document.getElementById('fill-pullups').style.width = `${Math.min((w.pullups/15)*100, 100)}%`;
    }
};

// ============================================================================
// 7. LIFESTYLE, HABITS & SUGAR RULES
// ============================================================================
const HabitEngine = {
    init() {
        this.renderHabits();
        this.bindFastingSugar();
        
        document.getElementById('btn-edit-habits')?.addEventListener('click', () => {
            document.getElementById('form-manage-habit').reset();
            document.getElementById('habit-edit-id').value = '';
            document.getElementById('modal-edit-habits').classList.add('active');
        });
        
        document.getElementById('form-manage-habit')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('habit-edit-id').value;
            const title = document.getElementById('habit-title').value;
            const desc = document.getElementById('habit-desc').value;
            
            if(id) {
                const idx = AppDB.state.lifestyle.findIndex(x => x.id === id);
                if(idx > -1) AppDB.state.lifestyle[idx] = {id, title, desc, checked: AppDB.state.lifestyle[idx].checked};
            } else {
                AppDB.state.lifestyle.push({id: 'l'+Date.now(), title, desc, checked: false});
            }
            AppDB.save();
            this.renderHabits();
            VitalityEngine.calculate();
            document.getElementById('modal-edit-habits').classList.remove('active');
        });
    },

    renderHabits() {
        const list = document.getElementById('dynamic-habit-list');
        if(!list) return;
        list.innerHTML = '';
        
        AppDB.state.lifestyle.forEach(l => {
            const li = document.createElement('li');
            li.className = 'balance-item';
            li.innerHTML = `
                <div class="balance-info">
                    <h4>${l.title}</h4>
                    <p>${l.desc}</p>
                </div>
                <div style="display:flex; gap:10px; align-items:center;">
                    <button class="btn-icon delete" onclick="HabitEngine.deleteHabit('${l.id}')" style="padding:5px;">🗑️</button>
                    <label class="custom-checkbox">
                        <input type="checkbox" onchange="HabitEngine.toggleHabit('${l.id}', this.checked)" ${l.checked ? 'checked':''}>
                        <span class="checkmark"></span>
                    </label>
                </div>
            `;
            list.appendChild(li);
        });
    },
    
    toggleHabit(id, chk) {
        const l = AppDB.state.lifestyle.find(x => x.id === id);
        if(l) { l.checked = chk; AppDB.save(); VitalityEngine.calculate(); }
    },
    
    deleteHabit(id) {
        if(confirm("Delete this habit from tracking?")) {
            AppDB.state.lifestyle = AppDB.state.lifestyle.filter(x => x.id !== id);
            AppDB.save();
            this.renderHabits();
            VitalityEngine.calculate();
        }
    },

    bindFastingSugar() {
        const sm = document.getElementById('fast-mon');
        const st = document.getElementById('fast-thu');
        const fState = AppDB.state.fasting;
        
        const setFast = (el, chk) => {
            const inp = el.querySelector('input');
            if(inp) inp.checked = chk;
            chk ? el.classList.add('active') : el.classList.remove('active');
        };
        
        if(sm) {
            setFast(sm, fState.mon);
            sm.querySelector('input')?.addEventListener('change', (e) => { 
                AppDB.state.fasting.mon = e.target.checked; AppDB.save(); setFast(sm, e.target.checked); 
            });
        }
        if(st) {
            setFast(st, fState.thu);
            st.querySelector('input')?.addEventListener('change', (e) => { 
                AppDB.state.fasting.thu = e.target.checked; AppDB.save(); setFast(st, e.target.checked); 
            });
        }

        const sug = document.getElementById('sugar-toggle');
        if(sug) {
            sug.checked = AppDB.state.habits.sugar;
            const updateBox = (c) => {
                const box = document.querySelector('#sugar-rule-box .rule-box');
                if(!box) return;
                if(!c) { box.style.background = 'rgba(255,51,102,0.2)'; box.style.borderColor = '#ff3366'; }
                else { box.style.background = 'transparent'; box.style.borderColor = 'transparent'; }
            };
            updateBox(sug.checked);
            
            sug.addEventListener('change', (e) => {
                AppDB.state.habits.sugar = e.target.checked; 
                AppDB.save(); 
                updateBox(e.target.checked); 
                VitalityEngine.calculate(); 
                GeminiAI.analyze();
            });
        }
    }
};

// ============================================================================
// 8. GLOBAL VITALITY SCORE (NEW ENGINE)
// ============================================================================
const VitalityEngine = {
    calculate() {
        let max = 0;
        let earned = 0;
        const s = AppDB.state;

        // 1. Meals (10 points each)
        s.meals.forEach(m => { max += 10; if(m.checked) earned += 10; });
        
        // 2. Lifestyle (10 points each)
        s.lifestyle.forEach(l => { max += 10; if(l.checked) earned += 10; });

        // 3. Sugar Rule (High Value: 20 points)
        max += 20; if(s.habits.sugar) earned += 20;

        // 4. Hydration (Up to 10 points)
        max += 10; earned += Math.min((s.hydration.current / s.hydration.target) * 10, 10);

        // 5. Workouts (10 points per target hit)
        max += 40; // 4 exercises
        if(s.workout.pushups >= 50) earned += 10;
        if(s.workout.squats >= 50) earned += 10;
        if(s.workout.core >= 3) earned += 10;
        if(s.workout.pullups >= 15) earned += 10;

        // 6. Sleep Debt Penalty
        if(s.sleep.debt > 0) earned -= (s.sleep.debt * 5); // Lose 5 points per hour of debt
        
        // Final Math
        let score = Math.round((earned / max) * 100) || 0;
        if(score < 0) score = 0;
        if(score > 100) score = 100;
        
        // FIXED: Using direct document.getElementById instead of missing UI object
        const scoreTextEl = document.getElementById('global-vitality-text');
        if (scoreTextEl) scoreTextEl.textContent = `${score}%`;
        
        const ring = document.getElementById('global-vitality-ring');
        if(ring) {
            ring.style.strokeDasharray = `${score}, 100`;
            if (score >= 80) ring.setAttribute('stroke', '#00ff88');
            else if (score >= 50) ring.setAttribute('stroke', '#00f0ff');
            else ring.setAttribute('stroke', '#ff007a');
        }
    }
};

// ============================================================================
// 9. GEMINI AI ASSESSMENT ENGINE (COMPLEX DECISION TREE)
// ============================================================================
const GeminiAI = {
    analyze() {
        const el = document.getElementById('gemini-health-text');
        if (!el) return;
        el.style.opacity = '0.3'; // Processing effect
        
        setTimeout(() => {
            const s = AppDB.state;
            const leftBudget = s.budget.limit - s.budget.spent;
            const pushD = 50 - s.workout.pushups;
            const hDeficit = s.hydration.target - s.hydration.current;
            
            let insight = `"Jubair, biometric sync complete. `;

            // Budget Layer
            if (leftBudget < 0) insight += `CRITICAL: You exceeded the ৳3500 diet budget! Stop all external food purchases immediately. `;
            else if (leftBudget < 500) insight += `Warning: Only ৳${leftBudget} left in budget. Rely strictly on Mess food & Doi-Chira. `;
            else insight += `Diet budget stable (৳${leftBudget} remaining). Low-cost dinner strategy is active. `;

            // Sleep Layer
            if (s.sleep.debt >= 4) insight += `Sleep debt is ${s.sleep.debt}hrs. This severely degrades AI cognitive performance. Force 8:30 PM sleep tonight! `;
            else if (s.sleep.debt > 0) insight += `You have ${s.sleep.debt}hrs of sleep debt. Aim for a 9-hour cycle to recover. `;
            else insight += `Sleep recovery optimal. Brain fully primed for Python and Data Science. `;

            // Habit & Fitness Layer
            if (!s.habits.sugar) insight += `Sugar intake detected! This breaks the fat-loss rule. Recalibrate discipline. `;
            else if (hDeficit > 4) insight += `Dehydration Warning: You are ${hDeficit} glasses short. Drink water to maintain metabolism. `;
            else if (pushD > 0) insight += `Lagging on stamina. Need ${pushD} more push-ups. Do not ignore physical hardware while building software."`;
            else insight += `Physical and hydration targets achieved. Proceed with your Tech Empire construction."`;

            el.textContent = insight;
            el.style.opacity = '1';
        }, 1200); 
    }
};

// ============================================================================
// 10. SYSTEM MODAL CONTROLLER
// ============================================================================
const Modals = {
    init() {
        document.querySelectorAll('.btn-close-modal').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.modal-overlay').classList.remove('active');
            });
        });
    }
};

// ============================================================================
// 11. SYSTEM BOOTSTRAP (CORE ENGINE)
// ============================================================================
const CoreSystem = {
    boot() {
        console.log("Life Router: Body & Mind Engine Initialized.");
        try {
            AppDB.init();
            SleepEngine.init();
            HydrationEngine.init();
            DietEngine.init();
            WorkoutEngine.init();
            HabitEngine.init();
            Modals.init();
            VitalityEngine.calculate(); // Now this will work perfectly!
            GeminiAI.analyze();
        } catch (err) {
            console.error("Engine Boot Failure:", err);
        }
    }
};

// Start system purely from JS event after Vault unlocks.
document.addEventListener('DOMContentLoaded', () => {
    const unlockForm = document.getElementById('vault-unlock-form');
    if (unlockForm) {
        unlockForm.addEventListener('submit', window.handleVaultUnlock);
    }
});