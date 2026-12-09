

// ===================================
// HABITFORGE - BACKEND LOGIN & REGISTER
// ===================================

const API_URL = "http://localhost:5000/api/auth";

// REGISTER
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim().toLowerCase();
        const password = document.getElementById("registerPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const message = document.getElementById("registerMessage");

        if (!name || !email || !password || !confirmPassword) {
            message.textContent = "Please fill all fields!";
            return;
        }

        if (password.length < 8) {
            message.textContent = "Password must be at least 8 characters!";
            return;
        }

        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match!";
            return;
        }

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            message.textContent = data.message;
            message.style.color = data.success ? "green" : "red";

            if (data.success) {
                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1000);
            }

        } catch (error) {
            message.textContent = "Backend connection failed!";
            message.style.color = "red";
        }
    });
}


// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("loginMessage");

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!data.success) {
                message.style.color = "red";
                message.textContent = data.message;
                return;
            }

            localStorage.setItem("habitforge_token", data.token);
            localStorage.setItem(
                "habitforge_currentUser",
                JSON.stringify(data.user)
            );

            message.style.color = "green";
            message.textContent = "Login successful!";

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 500);

        } catch (error) {
            message.style.color = "red";
            message.textContent = "Backend connection failed!";
        }
    });
}
