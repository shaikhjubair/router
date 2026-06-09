/* ==========================================================================
   MY LIFE ROUTER - SKILL & CAREER ENGINE (ADVANCED JAVASCRIPT)
   Features: DOM Manipulation, XP Engine, Smooth Deletions, Form Handling
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. GLOBAL SYSTEM VARIABLES
    // ==========================================
    let currentXP = 450;
    const maxXP = 1000;
    let currentLevel = 12;

    const dom = {
        xpText: document.getElementById('xp-text'),
        xpProgress: document.getElementById('xp-progress'),
        globalLevel: document.getElementById('global-skill-level'),
        skillContainer: document.getElementById('skill-cards-container'),
        playlistContainer: document.getElementById('playlist-cards-container'),
        skillFilter: document.querySelector('.filter-actions select'),
        searchInput: document.querySelector('.search-bar input'),
        modals: document.querySelectorAll('.modal-overlay'),
        closeBtns: document.querySelectorAll('.btn-close-modal')
    };

    // ==========================================
    // 2. MODAL CONTROLLERS
    // ==========================================
    // Close modal when clicking outside the box
    dom.modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.remove('active');
        });
    });

    // Function to close specific modal
    const closeModal = (modalId) => {
        const modal = document.getElementById(modalId);
        if(modal) modal.classList.remove('active');
    };


    // ==========================================
    // 3. ADD NEW SKILL (FORM SUBMIT)
    // ==========================================
    const formAddSkill = document.getElementById('form-add-skill');
    if (formAddSkill) {
        formAddSkill.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get User Inputs
            const name = document.getElementById('skill-name').value;
            const category = document.getElementById('skill-category').value;
            const level = parseInt(document.getElementById('skill-level').value);
            
            // Styling logic based on category
            let icon, color, bgColor;
            if(category === 'Tech') { icon = '💻'; color = '#00f0ff'; bgColor = 'rgba(0,240,255,0.1)'; }
            else if(category === 'Business') { icon = '💼'; color = '#ffaa00'; bgColor = 'rgba(255,170,0,0.1)'; }
            else if(category === 'Language') { icon = '🌍'; color = '#00ff88'; bgColor = 'rgba(0,255,136,0.1)'; }
            else { icon = '🤝'; color = '#7a00ff'; bgColor = 'rgba(122,0,255,0.1)'; }

            // Level Logic
            const levelTexts = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
            const levelText = levelTexts[level - 1];
            
            let barsHTML = '';
            for(let i=1; i<=4; i++) {
                if(i <= level) {
                    barsHTML += `<div style="height: 6px; flex: 1; background: ${color}; border-radius: 3px; box-shadow: 0 0 5px ${color};"></div>`;
                } else {
                    barsHTML += `<div style="height: 6px; flex: 1; background: rgba(255,255,255,0.1); border-radius: 3px;"></div>`;
                }
            }

            // Create HTML element
            const newCard = document.createElement('div');
            newCard.className = 'skill-card';
            newCard.style.cssText = 'background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.05); border-radius: 12px; padding: 1.5rem; transition: transform 0.2s, box-shadow 0.2s; animation: slideIn 0.5s ease forwards;';
            newCard.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <div style="font-size: 2rem; filter: drop-shadow(0 0 5px ${color});">${icon}</div>
                        <div>
                            <h4 style="font-size: 1.2rem; color: #fff; font-weight: 700;">${name}</h4>
                            <span style="font-size: 0.75rem; color: ${color}; background: ${bgColor}; padding: 2px 8px; border-radius: 4px; text-transform: uppercase;">${category}</span>
                        </div>
                    </div>
                    <button class="btn-icon delete" style="background: rgba(255,0,122,0.1); color: #ff007a; border: none; padding: 5px; border-radius: 6px; cursor: pointer;">🗑️</button>
                </div>
                <div style="margin-bottom: 15px;">
                    <div style="display: flex; justify-content: space-between; font-size: 0.85rem; color: #aaa; margin-bottom: 5px;">
                        <span>Proficiency Level</span>
                        <span style="color: ${color}; font-weight: bold;">${levelText}</span>
                    </div>
                    <div style="display: flex; gap: 5px; width: 100%;">
                        ${barsHTML}
                    </div>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: #666;">
                    <span>Total Logged: <strong style="color: #fff;">0 Hrs</strong></span>
                    <span style="text-decoration: underline; cursor: pointer; color: #00f0ff;" onclick="document.getElementById('modal-log-hours').classList.add('active')">+ Log Time</span>
                </div>
            `;

            dom.skillContainer.prepend(newCard); // Add to top
            
            // Add to the Log Hours dropdown automatically
            const selectLog = document.getElementById('log-skill-select');
            if(selectLog) {
                const opt = document.createElement('option');
                opt.value = name.toLowerCase();
                opt.textContent = name;
                selectLog.appendChild(opt);
            }

            formAddSkill.reset();
            closeModal('modal-add-skill');
            showToast(`"${name}" added to database!`, '#00f0ff');
        });
    }

    // ==========================================
    // 4. ADD NEW PLAYLIST / COURSE
    // ==========================================
    const formAddPlaylist = document.getElementById('form-add-playlist');
    if (formAddPlaylist) {
        formAddPlaylist.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const name = document.getElementById('playlist-name').value;
            const author = document.getElementById('playlist-author').value;
            const total = document.getElementById('playlist-total').value;
            const deadline = document.getElementById('playlist-deadline').value;
            
            // Random Neon Colors
            const colors = ['#00f0ff', '#ffaa00', '#7a00ff', '#00ff88'];
            const color = colors[Math.floor(Math.random() * colors.length)];
            const colorBg = color + '20'; // 20% opacity hex

            const newCard = document.createElement('div');
            newCard.className = 'playlist-card';
            newCard.style.cssText = 'background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.05); border-radius: 16px; padding: 1.8rem; position: relative; overflow: hidden; transition: 0.3s; animation: slideIn 0.5s ease forwards;';
            newCard.innerHTML = `
                <div style="position: absolute; top: 0; left: 0; width: 5px; height: 100%; background: ${color}; box-shadow: 0 0 20px ${color};"></div>
                <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem;">
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <div style="width: 50px; height: 50px; background: ${colorBg}; border-radius: 12px; display: flex; justify-content: center; align-items: center; border: 1px solid ${color}50;">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                        </div>
                        <div>
                            <h4 style="font-size: 1.2rem; color: #fff; font-weight: 700;">${name}</h4>
                            <span style="font-size: 0.75rem; color: #aaa;">${author}</span>
                        </div>
                    </div>
                    <div style="background: rgba(255,51,102,0.1); color: #ff3366; padding: 5px 10px; border-radius: 8px; border: 1px solid rgba(255,51,102,0.3); font-size: 0.8rem; font-weight: bold; text-align: center;">
                        <span style="display: block;">Deadline</span>
                        <span>${deadline} Days Left</span>
                    </div>
                </div>
                <div style="background: rgba(0,0,0,0.5); padding: 15px; border-radius: 12px; margin-bottom: 1.5rem; border: 1px solid rgba(255,255,255,0.05);">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                        <span style="font-size: 0.85rem; color: #888; text-transform: uppercase;">Progress</span>
                        <span style="font-size: 0.9rem; color: #fff; font-weight: bold;">0 / ${total}</span>
                    </div>
                    <div style="width: 100%; height: 8px; background: rgba(255,255,255,0.1); border-radius: 10px;">
                        <div style="width: 0%; height: 100%; background: ${color}; border-radius: 10px; box-shadow: 0 0 10px ${color};"></div>
                    </div>
                </div>
                <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed rgba(255,255,255,0.1); padding-top: 15px;">
                    <button class="btn-text delete-playlist" style="color: #ff007a; font-size: 0.85rem; background:none; border:none; font-weight: 600; cursor: pointer;">Remove</button>
                    <button class="btn-primary" onclick="document.getElementById('modal-log-hours').classList.add('active')" style="background: ${colorBg}; border: 1px solid ${color}50; color: ${color}; padding: 6px 15px; border-radius: 8px; font-size: 0.85rem; font-weight: 600; cursor: pointer;">
                        + Log Progress
                    </button>
                </div>
            `;

            dom.playlistContainer.prepend(newCard);
            formAddPlaylist.reset();
            closeModal('modal-add-playlist');
            showToast(`Course "${name}" is being tracked!`, '#ffaa00');
        });
    }

    // ==========================================
    // 5. DELETE FUNCTIONALITY (SMART EVENT DELEGATION)
    // ==========================================
    
    // Delete Skills
    if(dom.skillContainer) {
        dom.skillContainer.addEventListener('click', (e) => {
            const deleteBtn = e.target.closest('.delete');
            if(deleteBtn) {
                const card = deleteBtn.closest('.skill-card');
                card.style.transform = 'scale(0.8)';
                card.style.opacity = '0';
                setTimeout(() => { card.remove(); showToast('Skill removed.', '#ff007a'); }, 300);
            }
        });
    }

    // Delete Playlists
    if(dom.playlistContainer) {
        dom.playlistContainer.addEventListener('click', (e) => {
            if(e.target.textContent === 'Remove' || e.target.classList.contains('delete-playlist')) {
                const card = e.target.closest('.playlist-card');
                card.style.transform = 'scale(0.8)';
                card.style.opacity = '0';
                setTimeout(() => { card.remove(); showToast('Course tracking removed.', '#ff007a'); }, 300);
            }
        });
    }

    // ==========================================
    // NEW: LOG PLAYLIST PROGRESS LOGIC
    // ==========================================
    if(dom.playlistContainer) {
        dom.playlistContainer.addEventListener('click', (e) => {
            // যদি "+ Log Video" অথবা "+ Log Hours" এ ক্লিক করা হয়
            if(e.target.textContent.includes('+ Log') && !e.target.classList.contains('delete-playlist')) {
                // ব্রাউজারের ডিফল্ট প্রম্পট দিয়ে ইনপুট নিচ্ছি
                let addVal = prompt("How much Video or time is complited?");
                addVal = parseInt(addVal);

                if(addVal && addVal > 0) {
                    const card = e.target.closest('.playlist-card');
                    
                    // প্রগ্রেস টেক্সট (যেমন "12 / 20") খুঁজছি
                    let spans = card.querySelectorAll('span');
                    let targetSpan;
                    spans.forEach(s => { if(s.textContent.includes('/')) targetSpan = s; });
                    
                    if(targetSpan) {
                        let textParts = targetSpan.textContent.split('/');
                        let current = parseInt(textParts[0].trim());
                        let totalString = textParts[1].trim(); // "20" বা "40 Hrs"
                        let total = parseInt(totalString);
                        
                        // প্রগ্রেস ক্যালকুলেশন
                        current += addVal;
                        if(current > total) current = total; // টোটালের বেশি যেন না যায়
                        targetSpan.textContent = `${current} / ${totalString}`;
                        
                        // প্রগ্রেস বার (Progress Bar Width) আপডেট
                        const progressBar = card.querySelector('div[style*="width:"] > div');
                        if(progressBar) {
                            let percent = Math.round((current / total) * 100);
                            progressBar.style.width = `${percent}%`;
                            
                            // নিচের পার্সেন্টেজ টেক্সট (60% Completed) আপডেট
                            const percentText = card.querySelector('div[style*="text-align: right"]');
                            if(percentText) percentText.textContent = `${percent}% Completed`;
                        }
                        
                        showToast(`Great! Logged ${addVal} progress!`, '#00f0ff');
                    }
                }
            }
        });
    }

    // ==========================================
    // 6. LOG HOURS & XP SYSTEM
    // ==========================================
    const formLogHours = document.getElementById('form-log-hours');
    if (formLogHours) {
        formLogHours.addEventListener('submit', function(e) {
            e.preventDefault();
            const hours = parseFloat(document.getElementById('log-hours-amount').value);
            const skillSelect = document.getElementById('log-skill-select');
            const skillName = skillSelect.options[skillSelect.selectedIndex].text;
            
            if(hours > 0) {
                // --- ADD THIS BLOCK TO UPDATE THE SKILL CARD ---
                const skillCards = document.querySelectorAll('.skill-card');
                skillCards.forEach(card => {
                    // কার্ডের টাইটেল খুঁজে বের করছি
                    const cardTitle = card.querySelector('h4').textContent.toLowerCase();
                    if (cardTitle === skillName.toLowerCase()) {
                        // কার্ডের ভেতরের 'strong' ট্যাগ (যেখানে 0 Hrs লেখা আছে) খুঁজে আপডেট করছি
                        const hoursDisplay = card.querySelector('strong');
                        let currentHours = parseFloat(hoursDisplay.textContent) || 0;
                        currentHours += hours;
                        hoursDisplay.textContent = currentHours + ' Hrs';
                    }
                });
                // ----------------------------------------------

                // Calculation: 1 Hour = 25 XP
                const xpGained = hours * 25;
                currentXP += xpGained;

                if (currentXP >= maxXP) {
                    currentLevel += 1;
                    currentXP = currentXP - maxXP; // Keep remainder
                    dom.globalLevel.textContent = `Level ${currentLevel}`;
                    dom.globalLevel.style.color = '#ffaa00';
                    setTimeout(() => dom.globalLevel.style.color = '#00f0ff', 1000);
                    showToast(`LEVEL UP! You reached Level ${currentLevel}! 🎉`, '#ffaa00');
                }

                // Update UI
                dom.xpText.textContent = `${currentXP} / ${maxXP} XP`;
                dom.xpProgress.style.width = `${(currentXP / maxXP) * 100}%`;
                
                showToast(`+${xpGained} XP Gained in ${skillName}!`, '#00ff88');
            }

            formLogHours.reset();
            closeModal('modal-log-hours');
        });
    }

    // ==========================================
    // 7. SEARCH & FILTERING SYSTEM
    // ==========================================
    
    // Category Filter
    if(dom.skillFilter) {
        dom.skillFilter.addEventListener('change', (e) => {
            const filter = e.target.value.toLowerCase();
            const cards = dom.skillContainer.querySelectorAll('.skill-card');
            
            cards.forEach(card => {
                const badge = card.querySelector('span[style*="uppercase"]').textContent.toLowerCase();
                if(filter === 'all' || badge.includes(filter)) {
                    card.style.display = 'block';
                    card.style.animation = 'slideIn 0.3s ease forwards';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    }

    // Search Bar Live Search
    if(dom.searchInput) {
        dom.searchInput.addEventListener('input', (e) => {
            const term = e.target.value.toLowerCase();
            const allCards = document.querySelectorAll('.skill-card, .playlist-card');
            
            allCards.forEach(card => {
                const title = card.querySelector('h4').textContent.toLowerCase();
                if(title.includes(term)) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            });
        });
    }

    // ==========================================
    // 8. UTILITY: TOAST NOTIFICATION
    // ==========================================
    function showToast(message, color) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed; bottom: 30px; right: 30px; 
            background: rgba(15,10,22,0.9); border-left: 4px solid ${color};
            color: #fff; padding: 15px 25px; border-radius: 8px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5); z-index: 9999;
            font-family: 'Poppins', sans-serif; font-size: 0.95rem; font-weight: 500;
            animation: slideUp 0.3s ease forwards;
        `;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideDown 0.3s ease forwards';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Add animation styles dynamically
    const style = document.createElement('style');
    style.innerHTML = `
        @keyframes slideIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(50px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideDown { from { opacity: 1; transform: translateY(0); } to { opacity: 0; transform: translateY(50px); } }
    `;
    document.head.appendChild(style);
});