/**
 * ============================================================================
 * MY LIFE ROUTER - DIGITAL LIBRARY & AUDIO HUB ENGINE (ULTIMATE V2.0)
 * ============================================================================
 * Description: A massive, object-oriented, and highly scalable JavaScript 
 * engine designed for the Knowledge Command Center. 
 * Features:
 * - LocalStorage Database with Auto-Seeding
 * - Advanced CRUD operations for Books, Notes, and Audio Logs
 * - Dynamic Reading Progress Calculator
 * - Yearly Challenge Tracker
 * - Gemini AI Dynamic Librarian Insights
 * - Custom Toast Notification Engine
 * - Real-time Search & Filtering
 * ============================================================================
 */

// ============================================================================
// 1. UTILITY & HELPER FUNCTIONS
// ============================================================================
const Utils = {
    /**
     * Generate a unique ID
     * @param {string} prefix 
     * @returns {string}
     */
    generateID(prefix = 'id') {
        return prefix + '_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
    },

    /**
     * Format date to a readable string (e.g., "Jun 05, 2026")
     * @param {string|Date} dateString 
     * @returns {string}
     */
    formatDate(dateString) {
        const options = { month: 'short', day: '2-digit', year: 'numeric' };
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', options);
    },

    /**
     * Calculate percentage safely
     * @param {number} part 
     * @param {number} total 
     * @returns {number}
     */
    calcPercent(part, total) {
        if (!total || total <= 0) return 0;
        const pct = (part / total) * 100;
        return pct > 100 ? 100 : (pct < 0 ? 0 : Math.round(pct));
    },

    /**
     * Safe DOM Selector
     * @param {string} id 
     * @returns {HTMLElement|null}
     */
    getEl(id) {
        return document.getElementById(id);
    },

    /**
     * Safe Text Updater
     * @param {string} id 
     * @param {string} text 
     */
    setText(id, text) {
        const el = this.getEl(id);
        if (el) el.textContent = text;
    },

    /**
     * Safe Value Getter
     * @param {string} id 
     * @returns {string}
     */
    getVal(id) {
        const el = this.getEl(id);
        return el ? el.value.trim() : '';
    }
};

// ============================================================================
// 2. CUSTOM TOAST NOTIFICATION SYSTEM
// ============================================================================
const Toast = {
    containerId: 'toast-container',

    init() {
        if (!document.getElementById(this.containerId)) {
            const container = document.createElement('div');
            container.id = this.containerId;
            container.style.cssText = `
                position: fixed;
                bottom: 30px;
                right: 30px;
                display: flex;
                flex-direction: column;
                gap: 15px;
                z-index: 9999;
                pointer-events: none;
            `;
            document.body.appendChild(container);
        }
    },

    /**
     * Show a toast message
     * @param {string} message 
     * @param {string} type ('success', 'error', 'info')
     */
    show(message, type = 'info') {
        this.init();
        const container = document.getElementById(this.containerId);
        
        const toast = document.createElement('div');
        let bg = 'rgba(0,0,0,0.8)';
        let border = '#7a00ff';
        let icon = 'ℹ️';

        if (type === 'success') {
            border = '#00ff88';
            icon = '✅';
        } else if (type === 'error') {
            border = '#ff007a';
            icon = '⚠️';
        }

        toast.style.cssText = `
            background: ${bg};
            backdrop-filter: blur(10px);
            border-left: 4px solid ${border};
            color: #fff;
            padding: 15px 25px;
            border-radius: 8px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            font-family: 'Poppins', sans-serif;
            font-size: 0.95rem;
            display: flex;
            align-items: center;
            gap: 12px;
            transform: translateX(120%);
            transition: transform 0.4s cubic-bezier(0.68, -0.55, 0.26, 1.55), opacity 0.4s;
            opacity: 0;
        `;

        toast.innerHTML = `<span style="font-size: 1.2rem;">${icon}</span> <span>${message}</span>`;
        container.appendChild(toast);

        // Animate In
        requestAnimationFrame(() => {
            toast.style.transform = 'translateX(0)';
            toast.style.opacity = '1';
        });

        // Animate Out & Remove
        setTimeout(() => {
            toast.style.transform = 'translateX(120%)';
            toast.style.opacity = '0';
            setTimeout(() => {
                if (container.contains(toast)) container.removeChild(toast);
            }, 400);
        }, 3500);
    }
};

// ============================================================================
// 3. DATABASE & STATE MANAGEMENT (LOCAL STORAGE)
// ============================================================================
const LibDB = {
    key: 'LifeRouterLibrary_MasterDB_V3',
    
    state: {
        books: [],
        notes: [],
        podcasts: {
            title: "Lex Fridman Podcast",
            minutesListened: 120,
            lastUpdated: new Date().toISOString()
        },
        settings: {
            yearlyChallengeTarget: 30
        }
    },

    init() {
        try {
            const stored = localStorage.getItem(this.key);
            if (stored) {
                const parsedData = JSON.parse(stored);
                // Safe deep merge
                this.state = { ...this.state, ...parsedData };
                this.state.podcasts = { ...this.state.podcasts, ...(parsedData.podcasts || {}) };
                this.state.settings = { ...this.state.settings, ...(parsedData.settings || {}) };
            } else {
                // First time user - Seed Database
                this.seedInitialData();
            }
            console.log("Library Database Initialized.");
        } catch (error) {
            console.error("Critical Error loading Library DB:", error);
            Toast.show("Database load failed. Reverting to safe mode.", "error");
        }
    },

    save() {
        try {
            localStorage.setItem(this.key, JSON.stringify(this.state));
        } catch (error) {
            console.error("Failed to save state:", error);
            Toast.show("Failed to save changes. Storage full?", "error");
        }
    },

    seedInitialData() {
        console.log("Seeding initial mock data...");
        this.state.books = [
            { id: Utils.generateID('b'), title: 'Deep Work', author: 'Cal Newport', pages: 300, current: 300, status: 'completed', genre: 'Productivity', dateAdded: new Date().toISOString() },
            { id: Utils.generateID('b'), title: 'Atomic Habits', author: 'James Clear', pages: 320, current: 320, status: 'completed', genre: 'Self-Help', dateAdded: new Date().toISOString() },
            { id: Utils.generateID('b'), title: 'Zero to One', author: 'Peter Thiel', pages: 288, current: 142, status: 'reading', genre: 'Business', dateAdded: new Date().toISOString() },
            { id: Utils.generateID('b'), title: 'The Lean Startup', author: 'Eric Ries', pages: 336, current: 0, status: 'queued', genre: 'Startup', dateAdded: new Date().toISOString() }
        ];

        this.state.notes = [
            { id: Utils.generateID('n'), bookId: this.state.books[0].id, bookTitle: 'Deep Work', text: 'To produce at your peak level you need to work for extended periods with full concentration on a single task free from distraction.', page: '45', date: new Date().toISOString() },
            { id: Utils.generateID('n'), bookId: this.state.books[2].id, bookTitle: 'Zero to One', text: 'Doing what we already know how to do takes the world from 1 to n, adding more of something familiar. But every time we create something new, we go from 0 to 1.', page: '12', date: new Date().toISOString() }
        ];

        this.save();
    }
};

// ============================================================================
// 4. BOOKSHELF ENGINE (CRUD & RENDERING)
// ============================================================================
const BookshelfEngine = {
    init() {
        this.renderMasterList();
        this.renderCurrentlyReading();
        this.bindEvents();
    },

    bindEvents() {
        // Open Add Book Modal
        const btnAdd = Utils.getEl('btn-add-book');
        if (btnAdd) {
            btnAdd.addEventListener('click', () => {
                Utils.getEl('form-add-book').reset();
                Utils.getEl('modal-add-book').classList.add('active');
            });
        }

        // Form Submit: Add Book
        const formAdd = Utils.getEl('form-add-book');
        if (formAdd) {
            formAdd.addEventListener('submit', (e) => this.handleAddBook(e));
        }
    },

    handleAddBook(e) {
        e.preventDefault();
        const title = Utils.getVal('b-title');
        const author = Utils.getVal('b-author') || 'Unknown Author';
        const pages = parseInt(Utils.getVal('b-pages')) || 0;
        const genre = Utils.getVal('b-genre') || 'Uncategorized';

        if (!title || pages <= 0) {
            Toast.show("Please enter valid title and pages.", "error");
            return;
        }

        const newBook = {
            id: Utils.generateID('book'),
            title: title,
            author: author,
            pages: pages,
            current: 0,
            status: 'queued', // Default status
            genre: genre,
            dateAdded: new Date().toISOString()
        };

        LibDB.state.books.push(newBook);
        LibDB.save();
        
        Toast.show(`"${title}" added to library.`, "success");
        
        // Re-render everything
        this.renderMasterList();
        this.renderCurrentlyReading();
        ChallengeEngine.update();
        GeminiLibrarian.analyze();
        NotesEngine.populateBookSelect();
        
        Utils.getEl('modal-add-book').classList.remove('active');
        e.target.reset();
    },

    deleteBook(bookId, bookTitle) {
        if (confirm(`Are you sure you want to completely remove "${bookTitle}" from your library?`)) {
            // Remove book
            LibDB.state.books = LibDB.state.books.filter(b => b.id !== bookId);
            
            // Optionally remove associated notes
            LibDB.state.notes = LibDB.state.notes.filter(n => n.bookId !== bookId);

            LibDB.save();
            Toast.show(`"${bookTitle}" has been removed.`, "info");
            
            this.renderMasterList();
            this.renderCurrentlyReading();
            ChallengeEngine.update();
            NotesEngine.renderNotes();
            NotesEngine.populateBookSelect();
        }
    },

    setAsReading(bookId) {
        // Find current reading and set to queued
        LibDB.state.books.forEach(b => {
            if (b.status === 'reading') b.status = 'queued';
        });

        // Set new book to reading
        const target = LibDB.state.books.find(b => b.id === bookId);
        if (target) {
            target.status = 'reading';
            Toast.show(`Now reading: "${target.title}"`, "success");
        }

        LibDB.save();
        this.renderMasterList();
        this.renderCurrentlyReading();
    },

    renderMasterList(filterKeyword = '') {
        const container = Utils.getEl('master-bookshelf');
        if (!container) return;
        container.innerHTML = '';

        // Sort by date added (newest first)
        let booksToRender = [...LibDB.state.books].sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded));

        // Apply Search Filter if exists
        if (filterKeyword) {
            const kw = filterKeyword.toLowerCase();
            booksToRender = booksToRender.filter(b => 
                b.title.toLowerCase().includes(kw) || 
                b.author.toLowerCase().includes(kw) ||
                b.genre.toLowerCase().includes(kw)
            );
        }

        if (booksToRender.length === 0) {
            container.innerHTML = `<p style="color:#888; text-align:center; padding: 2rem;">No books found in the database.</p>`;
            return;
        }

        booksToRender.forEach(book => {
            let statusMarkup = '';
            let actionMarkup = '';
            let borderStyle = 'border: 1px solid rgba(255,255,255,0.05);';
            let opacity = '1';

            if (book.status === 'completed') {
                statusMarkup = `<span style="color: #00ff88; font-weight:600;">Completed</span>`;
                borderStyle = 'border: 1px solid rgba(0,255,136,0.2);';
                actionMarkup = `<button class="btn-icon" title="Finished" disabled style="opacity:0.5; cursor:not-allowed;">✅</button>`;
            } else if (book.status === 'reading') {
                statusMarkup = `<span style="color: #00f0ff; font-weight:600;">Currently Reading</span>`;
                borderStyle = 'border: 1px solid rgba(0,240,255,0.3);';
                actionMarkup = `<button class="btn-icon" title="Focusing" disabled style="opacity:0.5; cursor:not-allowed;">📖</button>`;
            } else {
                statusMarkup = `<span style="color: #ffaa00; font-weight:600;">Up Next (Queued)</span>`;
                opacity = '0.7';
                actionMarkup = `<button class="btn-icon" onclick="BookshelfEngine.setAsReading('${book.id}')" title="Start Reading" style="color:#00f0ff;">▶️</button>`;
            }

            const item = document.createElement('div');
            item.className = 'book-list-item';
            item.style.cssText = `display: flex; align-items: center; justify-content: space-between; padding: 1.2rem; background: rgba(0,0,0,0.25); border-radius: 12px; transition: transform 0.2s; opacity: ${opacity}; ${borderStyle}`;
            
            // Get first letter of title for cover
            const letter = book.title.charAt(0).toUpperCase();

            item.innerHTML = `
                <div style="display: flex; align-items: center; gap: 1.5rem; flex: 1;">
                    <div class="book-cover-mini" style="width: 50px; height: 75px; background: linear-gradient(135deg, #1a1a25, #0d0a14); border-radius: 4px; display: flex; justify-content: center; align-items: center; font-size: 1.5rem; font-weight: bold; color: #555; box-shadow: 2px 2px 8px rgba(0,0,0,0.5);">
                        ${letter}
                    </div>
                    <div>
                        <h4 style="font-size: 1.1rem; color: #fff; margin-bottom: 2px;">${book.title}</h4>
                        <p style="font-size: 0.85rem; color: #aaa;">${book.author} • ${statusMarkup}</p>
                        <p style="font-size: 0.75rem; color: #666; margin-top: 4px;">Genre: ${book.genre} | Progress: ${book.current}/${book.pages}</p>
                    </div>
                </div>
                <div style="display: flex; gap: 8px; flex-shrink: 0;">
                    ${actionMarkup}
                    <button class="btn-icon delete" onclick="BookshelfEngine.deleteBook('${book.id}', '${book.title.replace(/'/g, "\\'")}')" title="Remove Book">🗑️</button>
                </div>
            `;
            container.appendChild(item);
        });
    },

    renderCurrentlyReading() {
        const container = Utils.getEl('active-book-container');
        if (!container) return;
        
        const activeBook = LibDB.state.books.find(b => b.status === 'reading');
        
        if (!activeBook) {
            container.innerHTML = `
                <div style="text-align: center; color: #666; padding: 2rem 0; border: 1px dashed rgba(255,255,255,0.1); border-radius: 12px; background: rgba(0,0,0,0.2);">
                    <div style="font-size: 3rem; margin-bottom: 10px; opacity: 0.5;">📚</div>
                    <p style="font-size: 1rem; color: #aaa;">No active book selected.</p>
                    <p style="font-size: 0.8rem; margin-top: 5px;">Pick a book from the Master Bookshelf and click '▶️' to start reading.</p>
                </div>
            `;
            return;
        }

        const pct = Utils.calcPercent(activeBook.current, activeBook.pages);
        
        container.innerHTML = `
            <div class="active-book-card" style="display: flex; gap: 1.5rem; align-items: stretch; background: rgba(0,0,0,0.3); padding: 1.5rem; border-radius: 16px; border: 1px solid rgba(0,240,255,0.2); box-shadow: inset 0 0 20px rgba(0,240,255,0.05);">
                <div class="book-cover" style="width: 120px; height: 180px; background: linear-gradient(135deg, #1a1a25, #0a0a14); border-radius: 8px; display: flex; justify-content: center; align-items: center; box-shadow: 5px 5px 15px rgba(0,0,0,0.6); position: relative; overflow: hidden;">
                    <div style="position: absolute; top:0; left:0; width: 4px; height: 100%; background: #00f0ff;"></div>
                    <span style="font-size: 3.5rem; text-shadow: 0 5px 10px rgba(0,0,0,0.5);">📖</span>
                </div>
                
                <div class="book-info" style="flex: 1; display: flex; flex-direction: column; justify-content: center;">
                    <h4 style="font-size: 1.4rem; font-weight: 800; color: #fff; margin-bottom: 0.2rem; letter-spacing: 0.5px;">${activeBook.title}</h4>
                    <p style="font-size: 0.95rem; color: #aaa; margin-bottom: 1.5rem;">by ${activeBook.author}</p>
                    
                    <div class="reading-progress" style="margin-bottom: 1.5rem;">
                        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; font-size: 0.85rem; color: #ccc; font-weight: 600;">
                            <span>Page ${activeBook.current} of ${activeBook.pages}</span>
                            <span style="color: #00f0ff;">${pct}%</span>
                        </div>
                        <div class="progress-bar-container" style="width: 100%; height: 8px; background: rgba(255,255,255,0.05); border-radius: 10px; overflow: hidden; box-shadow: inset 0 1px 3px rgba(0,0,0,0.5);">
                            <div class="progress-bar-fill" style="width: ${pct}%; height: 100%; background: linear-gradient(90deg, #7a00ff, #00f0ff); border-radius: 10px; transition: width 0.5s ease; box-shadow: 0 0 10px rgba(0,240,255,0.5);"></div>
                        </div>
                    </div>
                    
                    <div class="book-actions" style="display: flex; gap: 1rem; flex-wrap: wrap;">
                        <button class="btn-primary" onclick="ReadingProgressEngine.openModal('${activeBook.id}')" style="padding: 0.5rem 1.2rem; font-size: 0.85rem; background: rgba(0,240,255,0.1); color: #00f0ff; border: 1px solid rgba(0,240,255,0.3); border-radius: 8px;">
                            ⚙️ Update Progress
                        </button>
                        <button class="btn-primary" onclick="NotesEngine.openModalForBook('${activeBook.id}')" style="padding: 0.5rem 1.2rem; font-size: 0.85rem; background: rgba(122,0,255,0.1); color: #dcd0e5; border: 1px solid rgba(122,0,255,0.3); border-radius: 8px;">
                            ✎ Add Note
                        </button>
                    </div>
                </div>
            </div>
        `;
    }
};

// ============================================================================
// 5. READING PROGRESS ENGINE (Page Updating Logic)
// ============================================================================
const ReadingProgressEngine = {
    init() {
        const formProg = Utils.getEl('form-update-progress');
        if (formProg) {
            formProg.addEventListener('submit', (e) => this.handleUpdate(e));
        }

        // Quick adjust buttons
        Utils.getEl('btn-prog-add')?.addEventListener('click', () => this.quickAdjust(true));
        Utils.getEl('btn-prog-sub')?.addEventListener('click', () => this.quickAdjust(false));
    },

    openModal(bookId) {
        const book = LibDB.state.books.find(b => b.id === bookId);
        if (!book) return;

        Utils.getEl('prog-book-id').value = book.id;
        Utils.getEl('prog-quick-pages').value = '';
        Utils.getEl('prog-set-pages').value = '';
        
        // Update placeholder to show current state
        Utils.getEl('prog-set-pages').placeholder = `Current: ${book.current}. Override here...`;
        
        Utils.getEl('modal-update-progress').classList.add('active');
    },

    quickAdjust(isAdding) {
        const input = Utils.getEl('prog-quick-pages');
        const amount = parseInt(input.value) || 0;
        if (amount <= 0) {
            Toast.show("Please enter a valid page number.", "error");
            return;
        }

        const bookId = Utils.getVal('prog-book-id');
        const book = LibDB.state.books.find(b => b.id === bookId);
        
        if (book) {
            let newTotal = isAdding ? (book.current + amount) : (book.current - amount);
            this.processUpdate(book, newTotal);
            Utils.getEl('modal-update-progress').classList.remove('active');
        }
    },

    handleUpdate(e) {
        e.preventDefault();
        const bookId = Utils.getVal('prog-book-id');
        const setPages = parseInt(Utils.getVal('prog-set-pages'));
        
        const book = LibDB.state.books.find(b => b.id === bookId);
        if (book && !isNaN(setPages)) {
            this.processUpdate(book, setPages);
        } else {
            Toast.show("Please enter a manual page number or use quick adjust.", "error");
        }
        
        Utils.getEl('modal-update-progress').classList.remove('active');
    },

    processUpdate(book, newTotal) {
        // Bounds checking
        if (newTotal < 0) newTotal = 0;
        if (newTotal > book.pages) newTotal = book.pages;

        const oldCurrent = book.current;
        book.current = newTotal;

        // Status checking
        if (book.current === book.pages && oldCurrent !== book.pages) {
            book.status = 'completed';
            Toast.show(`Congratulations! You finished "${book.title}"! 🎉`, "success");
        } else if (book.current < book.pages && book.status === 'completed') {
            // Reverted from completed back to reading
            book.status = 'reading';
        } else {
            Toast.show(`Progress saved: ${book.current}/${book.pages} pages.`, "info");
        }

        LibDB.save();
        BookshelfEngine.renderCurrentlyReading();
        BookshelfEngine.renderMasterList();
        ChallengeEngine.update();
        GeminiLibrarian.analyze();
    }
};

// ============================================================================
// 6. NOTES & HIGHLIGHTS ENGINE
// ============================================================================
const NotesEngine = {
    init() {
        this.renderNotes();
        this.populateBookSelect();
        
        const btnAdd = Utils.getEl('btn-add-note');
        if (btnAdd) {
            btnAdd.addEventListener('click', () => {
                this.populateBookSelect();
                Utils.getEl('form-add-note').reset();
                Utils.getEl('modal-add-note').classList.add('active');
            });
        }

        const formAdd = Utils.getEl('form-add-note');
        if (formAdd) {
            formAdd.addEventListener('submit', (e) => this.handleAddNote(e));
        }
    },

    populateBookSelect() {
        const select = Utils.getEl('note-book-select');
        if (!select) return;
        select.innerHTML = '';
        
        if (LibDB.state.books.length === 0) {
            select.options.add(new Option("No books available. Add a book first.", "none"));
            select.disabled = true;
            return;
        }
        
        select.disabled = false;
        LibDB.state.books.forEach(b => {
            select.options.add(new Option(b.title, b.id));
        });
    },

    openModalForBook(bookId) {
        this.populateBookSelect();
        const select = Utils.getEl('note-book-select');
        if (select) select.value = bookId;
        Utils.getEl('form-add-note').reset(); // clears textarea
        // re-set select just in case reset cleared it
        if (select) select.value = bookId;
        
        Utils.getEl('modal-add-note').classList.add('active');
    },

    handleAddNote(e) {
        e.preventDefault();
        const bookId = Utils.getVal('note-book-select');
        const text = Utils.getVal('note-text');
        const page = Utils.getVal('note-page') || 'General';

        if (bookId === 'none' || !text) {
            Toast.show("Please select a valid book and write a note.", "error");
            return;
        }

        const targetBook = LibDB.state.books.find(b => b.id === bookId);
        const bookTitle = targetBook ? targetBook.title : 'Unknown Book';

        const newNote = {
            id: Utils.generateID('note'),
            bookId: bookId,
            bookTitle: bookTitle,
            text: text,
            page: page,
            date: new Date().toISOString()
        };

        LibDB.state.notes.push(newNote);
        LibDB.save();
        
        Toast.show("Note securely saved to Brain Vault.", "success");
        this.renderNotes();
        GeminiLibrarian.analyze();
        
        Utils.getEl('modal-add-note').classList.remove('active');
    },

    deleteNote(noteId) {
        if (confirm("Permanently delete this note?")) {
            LibDB.state.notes = LibDB.state.notes.filter(n => n.id !== noteId);
            LibDB.save();
            Toast.show("Note deleted.", "info");
            this.renderNotes();
        }
    },

    renderNotes(filterKeyword = '') {
        const container = Utils.getEl('master-notes');
        if (!container) return;
        container.innerHTML = '';

        // Sort by newest
        let notesToRender = [...LibDB.state.notes].sort((a, b) => new Date(b.date) - new Date(a.date));

        // Apply filter
        if (filterKeyword) {
            const kw = filterKeyword.toLowerCase();
            notesToRender = notesToRender.filter(n => 
                n.text.toLowerCase().includes(kw) || 
                n.bookTitle.toLowerCase().includes(kw)
            );
        }

        if (notesToRender.length === 0) {
            container.innerHTML = `<p style="color:#888; text-align:center; padding: 2rem;">No notes recorded yet. Write something insightful!</p>`;
            return;
        }

        // Color palette for borders
        const colors = ['#7a00ff', '#ffaa00', '#00ff88', '#00f0ff', '#ff007a'];

        notesToRender.forEach((note, index) => {
            const color = colors[index % colors.length];
            const dateStr = Utils.formatDate(note.date);

            const card = document.createElement('div');
            card.className = 'note-card glass-panel';
            card.style.cssText = `
                padding: 1.5rem; 
                background: rgba(0,0,0,0.3); 
                border-top: 3px solid ${color}; 
                border-radius: 12px; 
                transition: transform 0.3s; 
                position: relative;
            `;

            card.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <span style="font-size: 0.8rem; color: #fff; background: ${color}44; border: 1px solid ${color}; padding: 3px 10px; border-radius: 20px; font-weight: 600;">
                        ${note.bookTitle}
                    </span>
                    <button class="btn-icon delete" onclick="NotesEngine.deleteNote('${note.id}')" title="Delete Note" style="padding: 4px; font-size: 0.8rem;">🗑️</button>
                </div>
                <p style="font-size: 1rem; color: #e0e0e0; line-height: 1.7; font-style: italic; margin-bottom: 1.5rem; position: relative; z-index: 2;">
                    "${note.text}"
                </p>
                <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,0.05); padding-top: 10px;">
                    <span style="font-size: 0.75rem; color: #888;">Logged: ${dateStr}</span>
                    <span style="font-size: 0.75rem; color: #666;">Page: ${note.page || 'N/A'}</span>
                </div>
            `;
            container.appendChild(card);
        });
    }
};

// ============================================================================
// 7. AUDIO & PODCAST ENGINE
// ============================================================================
const AudioEngine = {
    init() {
        this.render();
        
        // Open Modal
        Utils.getEl('btn-log-podcast')?.addEventListener('click', () => {
            this.openModal();
        });
        Utils.getEl('btn-edit-podcast')?.addEventListener('click', () => {
            this.openModal();
        });

        // Form Submit
        Utils.getEl('form-edit-podcast')?.addEventListener('submit', (e) => this.handleLog(e));
    },

    openModal() {
        const p = LibDB.state.podcasts;
        Utils.getEl('podcast-title-input').value = p.title || '';
        Utils.getEl('podcast-mins-input').value = ''; // Let them add new minutes, not overwrite total
        Utils.getEl('modal-edit-podcast').classList.add('active');
    },

    handleLog(e) {
        e.preventDefault();
        const title = Utils.getVal('podcast-title-input');
        const addMins = parseInt(Utils.getVal('podcast-mins-input')) || 0;

        if (!title || addMins < 0) {
            Toast.show("Invalid podcast data.", "error");
            return;
        }

        // If title changed drastically, maybe reset mins? For now, just accumulate.
        if (title !== LibDB.state.podcasts.title) {
            LibDB.state.podcasts.title = title;
            // LibDB.state.podcasts.minutesListened = 0; // Optional reset
        }

        LibDB.state.podcasts.minutesListened += addMins;
        LibDB.state.podcasts.lastUpdated = new Date().toISOString();
        
        LibDB.save();
        Toast.show(`Added ${addMins} mins to Audio Log.`, "success");
        this.render();
        Utils.getEl('modal-edit-podcast').classList.remove('active');
    },

    render() {
        const p = LibDB.state.podcasts;
        Utils.setText('display-podcast-title', p.title || "No Active Podcast");
        Utils.setText('display-podcast-time', p.minutesListened || "0");
    }
};

// ============================================================================
// 8. CHALLENGE & PROGRESS ENGINE
// ============================================================================
const ChallengeEngine = {
    init() {
        this.update();
    },

    update() {
        const target = LibDB.state.settings.yearlyChallengeTarget;
        // Count books where status is completed OR current pages == total pages (failsafe)
        const completedCount = LibDB.state.books.filter(b => b.status === 'completed' || (b.pages > 0 && b.current >= b.pages)).length;
        
        Utils.setText('books-read-count', completedCount);
        
        const pct = Utils.calcPercent(completedCount, target);
        
        const progressFill = Utils.getEl('yearly-challenge-progress');
        if (progressFill) {
            progressFill.style.width = `${pct}%`;
        }

        const statusText = Utils.getEl('challenge-status-text');
        if (statusText) {
            if (completedCount === 0) {
                statusText.textContent = "Start reading to build your empire.";
                statusText.style.color = "#888";
            } else if (completedCount >= target) {
                statusText.textContent = "Challenge Completed! You are a master.";
                statusText.style.color = "#00ff88";
            } else {
                statusText.textContent = `You are making solid progress. ${target - completedCount} books to go.`;
                statusText.style.color = "#00f0ff";
            }
        }
    }
};

// ============================================================================
// 9. SEARCH ENGINE (Real-time Filtering)
// ============================================================================
const SearchEngine = {
    init() {
        const searchInput = document.querySelector('.search-bar input');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                const keyword = e.target.value.trim();
                BookshelfEngine.renderMasterList(keyword);
                NotesEngine.renderNotes(keyword);
            });
        }
    }
};

// ============================================================================
// 10. GEMINI AI LIBRARIAN
// ============================================================================
const GeminiLibrarian = {
    analyze() {
        const el = Utils.getEl('gemini-library-text');
        if (!el) return;
        
        el.style.opacity = '0.3';
        
        setTimeout(() => {
            const state = LibDB.state;
            const completedCount = state.books.filter(b => b.status === 'completed').length;
            const activeBook = state.books.find(b => b.status === 'reading');
            const totalNotes = state.notes.length;
            const audioMins = state.podcasts.minutesListened;
            
            let insight = `"Jubair, Library Analysis Complete. `;

            // Book & Challenge Insight
            if (completedCount > 5) {
                insight += `Your reading momentum is excellent (${completedCount} books finished). `;
            } else {
                insight += `You've completed ${completedCount} books. Consistency is the key to building your tech empire. `;
            }

            // Active Book Insight
            if (activeBook) {
                const pct = Utils.calcPercent(activeBook.current, activeBook.pages);
                if (pct > 80) {
                    insight += `You are very close to finishing '${activeBook.title}' (${pct}%). Push through the final pages today! `;
                } else {
                    insight += `Maintain deep focus on '${activeBook.title}'. `;
                }
            } else {
                insight += `You have no active book selected. Choose one from the Master Bookshelf immediately to maintain cognitive growth. `;
            }

            // Notes Insight
            if (totalNotes < 2) {
                insight += `I notice you aren't logging many notes. High-retention learning requires active highlighting. `;
            } else {
                insight += `Your ${totalNotes} notes are securely stored in the Brain Vault for future logic building. `;
            }

            // Podcast Insight
            if (audioMins > 0) {
                insight += `Audio learning time (${audioMins} mins) is compounding your knowledge passively."`;
            } else {
                insight += `Consider utilizing podcasts during idle time to maximize input."`;
            }

            el.textContent = insight;
            el.style.opacity = '1';
        }, 1500); 
    }
};

// ============================================================================
// 11. MODAL OVERLAY CONTROLLER
// ============================================================================
const ModalController = {
    init() {
        // Close buttons logic
        document.querySelectorAll('.btn-close-modal').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const modal = e.target.closest('.modal-overlay');
                if (modal) modal.classList.remove('active');
            });
        });

        // Click outside to close (Optional, disabled for forms to prevent accidental data loss)
        // document.querySelectorAll('.modal-overlay').forEach(overlay => {
        //     overlay.addEventListener('click', (e) => {
        //         if (e.target === overlay) overlay.classList.remove('active');
        //     });
        // });
    }
};

// ============================================================================
// 12. CORE SYSTEM BOOTSTRAPPER
// ============================================================================
const LibrarySystem = {
    boot() {
        console.log("Life Router: Starting Digital Library Engine...");
        try {
            Toast.init();
            LibDB.init();
            BookshelfEngine.init();
            ReadingProgressEngine.init();
            NotesEngine.init();
            AudioEngine.init();
            ChallengeEngine.init();
            SearchEngine.init();
            ModalController.init();
            GeminiLibrarian.analyze();
            
            Toast.show("Library Systems Online & Synced.", "success");
        } catch (error) {
            console.error("Critical Engine Boot Failure:", error);
        }
    }
};

// ============================================================================
// IGNITION
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
    // Zero-Password logic applied: Boot system immediately on load
    LibrarySystem.boot();
});