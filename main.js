document.addEventListener('DOMContentLoaded', () => {
    initAlligator();
    initExplorer();
    initQuiz();
});

// --- 1. The Hungry Alligator ---
function initAlligator() {
    const slider = document.getElementById('alligator-slider');
    const topJaw = document.querySelector('.top-jaw');
    const text = document.getElementById('alligator-text');

    function updateAlligator() {
        const angle = slider.value;
        // Rotate top jaw. Negative value to rotate up/counter-clockwise
        topJaw.style.transform = `rotate(-${angle}deg)`;

        let message = "";
        if (angle < 20) message = "Just a tiny nibble! (Small Angle)";
        else if (angle < 85) message = "Opening wider... (Acute Angle)";
        else if (angle >= 85 && angle <= 95) message = "Perfect corner! (Right Angle)";
        else if (angle > 95 && angle < 170) message = "Huge bite! (Obtuse Angle)";
        else message = "Flat as a pancake! (Straight Angle)";

        text.textContent = message;
    }

    slider.addEventListener('input', updateAlligator);
    updateAlligator(); // Init
}

// --- 2. Angle Explorer ---
function initExplorer() {
    const canvas = document.getElementById('angle-canvas');
    const ctx = canvas.getContext('2d');
    const feedback = document.getElementById('angle-feedback');
    const valueDisplay = document.getElementById('angle-value');

    let angle = 45; // Degrees
    let isDragging = false;
    const centerX = 50;
    const centerY = 250;
    const rayLength = 200;

    function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Draw Base Ray (Horizontal)
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(centerX + rayLength, centerY);
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#2C3E50';
        ctx.stroke();

        // Calculate tip of moving ray
        const rad = angle * (Math.PI / 180);
        const tipX = centerX + Math.cos(-rad) * rayLength;
        const tipY = centerY + Math.sin(-rad) * rayLength;

        // Draw Moving Ray
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.lineTo(tipX, tipY);
        ctx.strokeStyle = '#FF6B6B';
        ctx.stroke();

        // Draw Arc
        ctx.beginPath();
        ctx.arc(centerX, centerY, 50, 0, -rad, true);
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 107, 107, 0.2)';
        ctx.fill();

        // Draw Vertex
        ctx.beginPath();
        ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#2C3E50';
        ctx.fill();

        // Draw Drag Handle
        ctx.beginPath();
        ctx.arc(tipX, tipY, 15, 0, Math.PI * 2);
        ctx.fillStyle = '#FF6B6B';
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 3;
        ctx.stroke();

        updateFeedback();
    }

    function updateFeedback() {
        valueDisplay.textContent = `${Math.round(angle)}°`;

        if (Math.abs(angle - 90) < 5) {
            feedback.textContent = "Right Angle!";
            feedback.style.backgroundColor = "#2196F3"; // Blue
        } else if (angle < 90) {
            feedback.textContent = "Acute Angle";
            feedback.style.backgroundColor = "#4CAF50"; // Green
        } else {
            feedback.textContent = "Obtuse Angle";
            feedback.style.backgroundColor = "#FF9800"; // Orange
        }
    }

    function getAngleFromMouse(x, y) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = x - rect.left;
        const mouseY = y - rect.top;

        const dx = mouseX - centerX;
        const dy = mouseY - centerY; // y grows down

        // atan2(y, x). Remember y is inverted in canvas
        let theta = Math.atan2(-dy, dx);
        if (theta < 0) theta = 0; // Clamp to not go below horizontal
        if (theta > Math.PI) theta = Math.PI; // Clamp to 180

        return theta * (180 / Math.PI);
    }

    canvas.addEventListener('mousedown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        // Simple hit test for the handle (generous radius)
        const rad = angle * (Math.PI / 180);
        const tipX = centerX + Math.cos(-rad) * rayLength;
        const tipY = centerY + Math.sin(-rad) * rayLength;

        const dist = Math.sqrt((mouseX - tipX) ** 2 + (mouseY - tipY) ** 2);
        if (dist < 40) {
            isDragging = true;
        }
    });

    window.addEventListener('mousemove', (e) => {
        if (isDragging) {
            angle = getAngleFromMouse(e.clientX, e.clientY);
            draw();
        }
    });

    window.addEventListener('mouseup', () => {
        isDragging = false;
    });

    draw();
}

// --- 3. Quiz ---
function initQuiz() {
    const questions = [
        {
            text: "Which angle is smaller than a Right Angle?",
            options: ["Obtuse", "Acute", "Straight"],
            correct: 1
        },
        {
            text: "What do we call a perfect corner (90 degrees)?",
            options: ["Right Angle", "Wrong Angle", "Left Angle"],
            correct: 0
        },
        {
            text: "An angle that is wide open like a beach chair is...",
            options: ["Acute", "Tiny", "Obtuse"],
            correct: 2
        }
    ];

    let currentQ = 0;
    const qArea = document.getElementById('question-area');
    const oArea = document.getElementById('options-area');
    const feedback = document.getElementById('quiz-feedback');
    const nextBtn = document.getElementById('next-btn');

    function showQuestion() {
        const q = questions[currentQ];
        qArea.innerHTML = `<h3>${q.text}</h3>`;
        oArea.innerHTML = '';
        feedback.textContent = '';
        nextBtn.classList.add('hidden');

        q.options.forEach((opt, index) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-btn';
            btn.textContent = opt;
            btn.onclick = () => checkAnswer(index, btn);
            oArea.appendChild(btn);
        });
    }

    function checkAnswer(selectedIndex, btn) {
        const q = questions[currentQ];
        const buttons = oArea.querySelectorAll('.quiz-btn');

        // Disable all buttons
        buttons.forEach(b => b.disabled = true);

        if (selectedIndex === q.correct) {
            btn.classList.add('correct');
            feedback.textContent = "🎉 Correct! You're a geometry star!";
            feedback.style.color = "#4CAF50";
            nextBtn.classList.remove('hidden');
            fireConfetti();
        } else {
            btn.classList.add('wrong');
            buttons[q.correct].classList.add('correct'); // Show right answer
            feedback.textContent = "Oops! Not quite. Try the next one!";
            feedback.style.color = "#FF5252";
            nextBtn.classList.remove('hidden');
        }
    }

    nextBtn.onclick = () => {
        currentQ++;
        if (currentQ < questions.length) {
            showQuestion();
        } else {
            showCompletion();
            fireConfetti();
        }
    };

    function showCompletion() {
        qArea.innerHTML = "<h3>🎉 You finished the lesson! 🎉</h3>";
        oArea.innerHTML = "<p>Great job learning about angles!</p>";
        feedback.textContent = "";
        nextBtn.classList.add('hidden');
    }

    showQuestion();
}

// --- 4. Utilities ---
function fireConfetti() {
    const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#2C3E50', '#FF9800'];
    for (let i = 0; i < 50; i++) {
        const confetto = document.createElement('div');
        confetto.style.position = 'fixed';
        confetto.style.left = Math.random() * 100 + 'vw';
        confetto.style.top = '-10px';
        confetto.style.width = '10px';
        confetto.style.height = '10px';
        confetto.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetto.style.zIndex = '1000';
        confetto.style.pointerEvents = 'none';

        // Random animation properties
        const duration = Math.random() * 2 + 1;
        confetto.style.transition = `top ${duration}s linear, transform ${duration}s ease-in`;

        document.body.appendChild(confetto);

        // Trigger animation
        setTimeout(() => {
            confetto.style.top = '110vh';
            confetto.style.transform = `rotate(${Math.random() * 360}deg)`;
        }, 10);

        // Cleanup
        setTimeout(() => {
            confetto.remove();
        }, duration * 1000);
    }
}
