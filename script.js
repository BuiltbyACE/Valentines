document.addEventListener('DOMContentLoaded', () => {
    // State management
    let currentAct = 1;
    
    // Elements
    const music = document.getElementById('bg-music');
    const acts = {
        1: document.getElementById('act-1'),
        2: document.getElementById('act-2'),
        3: document.getElementById('act-3'),
        4: document.getElementById('act-4'),
        5: document.getElementById('act-5'),
        'final': document.getElementById('final-scene')
    };

    // --- ACT 1 LOGIC ---
    const text1 = document.getElementById('opening-text-1');
    const text2 = document.getElementById('opening-text-2');
    const startBtn = document.getElementById('start-story');

    setTimeout(() => text1.classList.add('show'), 1000);
    setTimeout(() => text2.classList.add('show'), 3000);
    setTimeout(() => startBtn.classList.remove('hidden'), 5000);
    setTimeout(() => startBtn.classList.add('show'), 5100);

    startBtn.addEventListener('click', () => {
        music.play().catch(error => {
            console.log("Autoplay prevented by browser, playing on interaction instead.");
        });
        transitionToAct(2);
    });

    // --- ACT 2 LOGIC (Scroll Timeline) ---
    const observerOptions = {
        threshold: 0.5
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // If last scene in timeline, show button to next act
                if (entry.target.dataset.scene === "3") {
                    setTimeout(() => {
                        // Create a "Continue" button if it doesn't exist
                        if (!document.getElementById('to-act-3')) {
                            const btn = document.createElement('button');
                            btn.id = 'to-act-3';
                            btn.className = 'glow-button show';
                            btn.style.marginTop = '2rem';
                            btn.innerText = "Keep going...";
                            btn.onclick = () => transitionToAct(3);
                            entry.target.appendChild(btn);
                        }
                    }, 2000);
                }
            }
        });
    }, observerOptions);

    document.querySelectorAll('.memory-scene').forEach(scene => observer.observe(scene));

    // --- ACT 3 LOGIC (Love Catcher Game) ---
    const gameArea = document.getElementById('game-canvas');
    const player = document.getElementById('player');
    const scoreElement = document.getElementById('score');
    let score = 0;
    let gameActive = false;
    let heartSpawnInterval;

    function startGame() {
        if (gameActive) return;
        gameActive = true;
        score = 0;
        scoreElement.innerText = score;
        
        // Follow mouse
        gameArea.addEventListener('mousemove', (e) => {
            if (!gameActive) return;
            const rect = gameArea.getBoundingClientRect();
            let x = e.clientX - rect.left;
            // Keep within bounds
            x = Math.max(25, Math.min(rect.width - 25, x));
            player.style.left = x + 'px';
        });

        // Touch support
        gameArea.addEventListener('touchmove', (e) => {
            if (!gameActive) return;
            e.preventDefault();
            const rect = gameArea.getBoundingClientRect();
            let x = e.touches[0].clientX - rect.left;
            x = Math.max(25, Math.min(rect.width - 25, x));
            player.style.left = x + 'px';
        }, { passive: false });

        heartSpawnInterval = setInterval(spawnHeart, 600);
    }

    function spawnHeart() {
        if (!gameActive) return;
        const heart = document.createElement('div');
        heart.className = 'falling-heart';
        const heartIcons = ['❤️', '💖', '💝', '💗', '💓'];
        heart.innerText = heartIcons[Math.floor(Math.random() * heartIcons.length)];
        heart.style.left = Math.random() * (gameArea.clientWidth - 30) + 'px';
        heart.style.top = '-40px';
        gameArea.appendChild(heart);

        let top = -40;
        const fallSpeed = 3 + Math.random() * 3;
        
        const fallInterval = setInterval(() => {
            if (!gameActive) {
                clearInterval(fallInterval);
                heart.remove();
                return;
            }
            top += fallSpeed;
            heart.style.top = top + 'px';

            // Check collision
            const heartRect = heart.getBoundingClientRect();
            const playerRect = player.getBoundingClientRect();

            if (
                heartRect.bottom >= playerRect.top &&
                heartRect.right >= playerRect.left &&
                heartRect.left <= playerRect.right
            ) {
                clearInterval(fallInterval);
                heart.remove();
                score += 5;
                scoreElement.innerText = score;
                
                // Visual feedback
                player.style.transform = 'translateX(-50%) scale(1.2)';
                setTimeout(() => player.style.transform = 'translateX(-50%) scale(1)', 100);

                if (score >= 100) {
                    endGame();
                }
            }

            // Remove if missed
            if (top > gameArea.clientHeight) {
                clearInterval(fallInterval);
                heart.remove();
            }
        }, 16);
    }

    function endGame() {
        gameActive = false;
        clearInterval(heartSpawnInterval);
        
        const winMsg = document.createElement('div');
        winMsg.className = 'glow-button show';
        winMsg.style.position = 'absolute';
        winMsg.style.top = '50%';
        winMsg.style.left = '50%';
        winMsg.style.transform = 'translate(-50%, -50%)';
        winMsg.innerText = "Full of love! Continue...";
        winMsg.onclick = () => transitionToAct(4);
        gameArea.appendChild(winMsg);
        
        player.style.display = 'none';
        gameArea.style.cursor = 'default';
    }

    // --- ACT 4 LOGIC (Flowers) ---
    const flowerBtn = document.getElementById('give-flowers');
    const flowerContainer = document.getElementById('flower-container');
    const flowers = ['🌹', '🌸', '💐', '🌺', '🌷', '✨'];

    flowerBtn.addEventListener('click', () => {
        flowerBtn.style.display = 'none';
        
        // Spawn flowers
        for (let i = 0; i < 50; i++) {
            setTimeout(() => {
                const flower = document.createElement('div');
                flower.className = 'flower';
                flower.innerText = flowers[Math.floor(Math.random() * flowers.length)];
                flower.style.left = Math.random() * 100 + 'vw';
                flower.style.animationDuration = (Math.random() * 2 + 3) + 's';
                flowerContainer.appendChild(flower);
            }, i * 100);
        }

        // Warm up background
        document.body.style.transition = 'background 3s ease';
        document.body.style.background = 'radial-gradient(circle, #4a0000 0%, #0d0d0d 100%)';

        setTimeout(() => {
            transitionToAct(5);
        }, 6000);
    });

    // --- ACT 5 LOGIC (The Proposal) ---
    const noBtn = document.getElementById('no-btn');
    const yesBtn = document.getElementById('yes-btn');
    let noClickCount = 0;

    noBtn.addEventListener('mouseover', moveNoButton);
    noBtn.addEventListener('click', moveNoButton);

    function moveNoButton() {
        noClickCount++;
        
        // Random position
        const x = Math.random() * (window.innerWidth - noBtn.offsetWidth);
        const y = Math.random() * (window.innerHeight - noBtn.offsetHeight);
        
        noBtn.style.position = 'fixed';
        noBtn.style.left = x + 'px';
        noBtn.style.top = y + 'px';

        // Shrink "No", grow "Yes"
        const currentSize = 1 - (noClickCount * 0.1);
        if (currentSize > 0.2) {
            noBtn.style.transform = `scale(${currentSize})`;
        } else {
            noBtn.style.display = 'none';
        }

        yesBtn.style.transform = `scale(${1 + (noClickCount * 0.2)})`;

        // Change text
        const noTexts = ["Are you sure?", "Really?", "Think again!", "You don't mean that", "Try again 😅"];
        if (noClickCount <= noTexts.length) {
            noBtn.innerText = noTexts[noClickCount - 1];
        }
    }

    yesBtn.addEventListener('click', () => {
        transitionToAct('final');
        confettiExplosion();
    });

    // --- FINAL SCENE LOGIC ---
    const secretInput = document.getElementById('secret-input');
    const unlockBtn = document.getElementById('unlock-btn');
    const hiddenMsg = document.getElementById('hidden-message');

    unlockBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const enteredName = secretInput.value.toLowerCase().trim();
        if (enteredName === 'mama') {
            window.location.assign('secret.html');
        } else {
            secretInput.style.borderColor = 'red';
            secretInput.value = '';
            secretInput.placeholder = 'Try again...';
        }
    });

    document.getElementById('replay-btn').addEventListener('click', () => {
        location.reload();
    });

    // --- HELPER FUNCTIONS ---
    function transitionToAct(actNum) {
        // Hide all acts
        Object.values(acts).forEach(act => {
            act.classList.remove('active');
            act.classList.add('hidden');
        });

        // Show target act
        acts[actNum].classList.remove('hidden');
        setTimeout(() => {
            acts[actNum].classList.add('active');
        }, 10);

        currentAct = actNum;
        
        // Reset scroll for Act 2
        if (actNum === 2) {
            acts[2].scrollTop = 0;
        }

        // Start game for Act 3
        if (actNum === 3) {
            startGame();
        }

        // Special transition for Act 5 (dramatic darkness)
        if (actNum === 5) {
            document.body.style.background = '#000';
        }
    }

    function confettiExplosion() {
        const duration = 15 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        function randomInRange(min, max) {
          return Math.random() * (max - min) + min;
        }

        const interval = setInterval(function() {
          const timeLeft = animationEnd - Date.now();

          if (timeLeft <= 0) {
            return clearInterval(interval);
          }

          const particleCount = 50 * (timeLeft / duration);
          // since particles fall down, start a bit higher than random
          confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
          confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
        }, 250);
    }
});
