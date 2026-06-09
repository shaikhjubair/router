// 1. Particle Background Animation Logic
        const canvas = document.getElementById('particles');
        const ctx = canvas.getContext('2d');
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        let particlesArray = [];
        const numberOfParticles = 100;

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2;
                this.speedX = Math.random() * 1 - 0.5;
                this.speedY = Math.random() * 1 - 0.5;
                this.color = 'rgba(255, 255, 255, 0.3)';
            }
            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                // Bounce off edges
                if (this.x > canvas.width || this.x < 0) this.speedX = -this.speedX;
                if (this.y > canvas.height || this.y < 0) this.speedY = -this.speedY;
            }
            draw() {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        function initParticles() {
            particlesArray = [];
            for (let i = 0; i < numberOfParticles; i++) {
                particlesArray.push(new Particle());
            }
        }

        function animateParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            for (let i = 0; i < particlesArray.length; i++) {
                particlesArray[i].update();
                particlesArray[i].draw();
                
                // Draw connecting lines
                for (let j = i; j < particlesArray.length; j++) {
                    const dx = particlesArray[i].x - particlesArray[j].x;
                    const dy = particlesArray[i].y - particlesArray[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    if (distance < 100) {
                        ctx.beginPath();
                        ctx.strokeStyle = `rgba(255, 255, 255, ${0.1 - distance/1000})`;
                        ctx.lineWidth = 0.5;
                        ctx.moveTo(particlesArray[i].x, particlesArray[i].y);
                        ctx.lineTo(particlesArray[j].x, particlesArray[j].y);
                        ctx.stroke();
                    }
                }
            }
            requestAnimationFrame(animateParticles);
        }

        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            initParticles();
        });

        initParticles();
        animateParticles();

        // 2. Login Authentication Logic (Temporary/Simulation for HTML phase)
        function handleLogin(event) {
            event.preventDefault(); // Prevent form from refreshing the page
            
            const passwordInput = document.getElementById('master-password').value;
            const errorMsg = document.getElementById('error-msg');
            const loginBtn = document.querySelector('.login-btn');

            // Visual feedback on button click
            loginBtn.innerHTML = "Authenticating...";
            loginBtn.style.opacity = "0.8";

            setTimeout(() => {
                // Here we will later integrate Firebase/Supabase logic.
                // For now, let's use a dummy password to test the flow.
                const dummyPassword = "admin"; // Change this later!

                if (passwordInput === dummyPassword) {
                    errorMsg.style.opacity = "0";
                    loginBtn.innerHTML = "Access Granted! redirecting...";
                    loginBtn.style.background = "linear-gradient(90deg, #00ff88, #00b3ff)";
                    
                    // Redirect to the Overview Dashboard
                    setTimeout(() => {
                        window.location.href = "overview.html";
                    }, 1000);
                } else {
                    // Show error
                    loginBtn.innerHTML = "Initialize System";
                    loginBtn.style.opacity = "1";
                    errorMsg.style.opacity = "1";
                    
                    // Shake animation for error
                    const loginBox = document.querySelector('.login-box');
                    loginBox.style.transform = "translateX(-10px)";
                    setTimeout(() => loginBox.style.transform = "translateX(10px)", 100);
                    setTimeout(() => loginBox.style.transform = "translateX(-10px)", 200);
                    setTimeout(() => loginBox.style.transform = "translateX(0)", 300);
                }
            }, 800); // Simulate network delay
        }