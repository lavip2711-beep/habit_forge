

// ===================================
// HABITFORGE - MAIN APPLICATION
// ===================================

// Get logged-in user
const currentUser = JSON.parse(
    localStorage.getItem("habitforge_currentUser") || "null"
);

// ===================================
// BACKEND API CONNECTION
// ===================================

const API_URL = "http://localhost:5000/api/habits";
const AUTH_API_URL = "http://localhost:5000/api/auth";

function getToken() {
    return localStorage.getItem("habitforge_token");
}

// Calendar completion history
let calendarHistory = [];

// Get habits
function getHabits() {
    return JSON.parse(
        localStorage.getItem("habitforge_habits") || "[]"
    );
}

// Save habits
function saveHabits(habits) {
    localStorage.setItem(
        "habitforge_habits",
        JSON.stringify(habits)
    );
}
// ===================================
// LOAD HABITS FROM BACKEND
// ===================================

async function loadHabitsFromBackend() {
    try {
        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            console.error("Load Habits Error:", data.message);
            return;
        }

        const mappedHabits = data.habits.map(habit => ({
            id: habit.id,
            name: habit.habit_name,
            description: habit.description,
            frequency: habit.frequency,
            completedDate: "",
            completedDates: []
        }));

        saveHabits(mappedHabits);

        renderHabits();
        updateDashboard();
        updateProfile();

    } catch (error) {
        console.error("Backend Load Error:", error);
    }
}

// Get XP
function getXP() {
    return Number(localStorage.getItem("habitforge_xp") || 0);
}

// Save XP
function saveXP(xp) {
    localStorage.setItem("habitforge_xp", xp);
}
// ===================================
// LOAD USER XP FROM BACKEND
// ===================================

async function loadUserProfile() {
    try {
        const response = await fetch(`${AUTH_API_URL}/me`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            console.error("Load Profile Error:", data.message);
            return;
        }

        // Save latest XP from MySQL
        saveXP(data.user.xp);

        // Update dashboard and profile
        updateDashboard();
        updateProfile();

    } catch (error) {
        console.error("Backend Profile Error:", error);
    }
}

// Today's date
function getToday() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}
// Get completed dates of a habit
function getCompletedDates(habit) {
    return habit.completedDates || (
        habit.completedDate ? [habit.completedDate] : []
    );
}

// Get user level
function getLevel(xp) {
    return Math.floor(xp / 100) + 1;
}

// Logout
function logout() {
    localStorage.removeItem("habitforge_currentUser");
    window.location.href = "login.html";
}

// ===================================
// DASHBOARD
// ===================================

function updateDashboard() {
    if (!currentUser) {
        return;
    }

    const userName = document.getElementById("userName");
    const xpElement = document.getElementById("xp");
    const levelElement = document.getElementById("level");
    const totalHabits = document.getElementById("totalHabits");
    const completedToday = document.getElementById("completedToday");

    const habits = getHabits();
    const xp = getXP();

    const completed = habits.filter(function(habit) {
        return habit.completedDate === getToday();
    }).length;

    if (userName) userName.textContent = currentUser.name;
    if (xpElement) xpElement.textContent = xp;
    if (levelElement) levelElement.textContent = getLevel(xp);
    if (totalHabits) totalHabits.textContent = habits.length;
    if (completedToday) completedToday.textContent = completed;

    const progressFill = document.getElementById("progressFill");
    const progressText = document.getElementById("progressText");

    const percentage = habits.length > 0
        ? Math.round((completed / habits.length) * 100)
        : 0;

    if (progressFill) {
        progressFill.style.width = percentage + "%";
    }

    if (progressText) {
        progressText.textContent = percentage + "% completed today";
    }

    renderDashboardHabits();
}


// ===================================
// ADD HABIT
// ===================================


const habitForm = document.getElementById("habitForm");

if (habitForm) {
    habitForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const habitInput = document.getElementById("habitInput");
        const habitName = habitInput.value.trim();

        const description =
            document.getElementById("habitDescription")?.value.trim() || "";

        const frequency =
            document.getElementById("habitFrequency")?.value || "Daily";

        if (!habitName) {
            alert("Please enter a habit name!");
            return;
        }

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${getToken()}`
                },
                body: JSON.stringify({
                    habit_name: habitName,
                    description: description,
                    frequency: frequency
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                alert(data.message || "Could not add habit");
                return;
            }

            habitForm.reset();

            alert("Habit added successfully!");

            await loadHabitsFromBackend();

        } catch (error) {
            console.error("Add Habit Error:", error);
            alert("Backend connection failed!");
        }
    });
}



// ===================================
// COMPLETE HABIT
// ===================================
// ===================================
// COMPLETE HABIT - BACKEND API
// ===================================


async function completeHabit(id) {
    try {
        const response = await fetch(`${API_URL}/${id}/complete`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            alert(data.message || "Could not complete habit!");
            return;
        }

        // Get latest XP directly from MySQL
        await loadUserProfile();
        // Show XP animation only if function exists
        if (typeof showXPAnimation === "function") {
            showXPAnimation("+10 XP 🎉");
        }

        // Refresh data
        await loadHabitsFromBackend();

        updateDashboard();
        updateProfile();
        renderAchievements();
        renderWeeklyChart();

        alert("Habit completed! You earned 10 XP 🎉");

    } catch (error) {
        console.error("Complete Habit Error:", error);
        alert("Error: " + error.message);
    }
}



// ===================================
// DELETE HABIT
// ===================================

// ===================================
// DELETE HABIT - BACKEND API
// ===================================

async function deleteHabit(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this habit?"
    );

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE",
            headers: {
                "Authorization": `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            alert(data.message || "Could not delete habit!");
            return;
        }

        alert("Habit deleted successfully!");

        await loadHabitsFromBackend();

        updateDashboard();
        renderAchievements();
        renderWeeklyChart();

    } catch (error) {
        console.error("Delete Habit Error:", error);
        alert("Backend connection failed!");
    }
}


// ===================================
// RENDER HABITS PAGE
// ===================================

function renderHabits() {
    const habitList = document.getElementById("habitList");

    if (!habitList) return;

    const habits = getHabits();

    habitList.innerHTML = "";

    if (habits.length === 0) {
        habitList.innerHTML = "<p>No habits added yet. Add your first habit!</p>";
        return;
    }

    habits.forEach(function(habit) {
        const item = document.createElement("div");
        item.className = "habit-item";

        const name = document.createElement("span");
        name.textContent = habit.name;

        if (habit.completedDate === getToday()) {
            name.textContent += " ✓";
        }

        const actions = document.createElement("div");
        actions.className = "habit-actions";

        const completeButton = document.createElement("button");
        completeButton.className = "complete-btn";
        completeButton.textContent =
            habit.completedDate === getToday() ? "Completed" : "Complete";

        completeButton.disabled = habit.completedDate === getToday();

        completeButton.addEventListener("click", function() {
            completeHabit(habit.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteHabit(habit.id);
        });

        actions.appendChild(completeButton);
        actions.appendChild(deleteButton);

        item.appendChild(name);
        item.appendChild(actions);

        habitList.appendChild(item);
    });
}
// ===================================
// ACHIEVEMENT BADGES
// ===================================

function renderAchievements() {
    const container = document.getElementById("achievements");
    if (!container) return;

    const habits = getHabits();
    const xp = getXP();

    const totalCompletions = habits.reduce(function(total, habit) {
        return total + getCompletedDates(habit).length;
    }, 0);

    const achievements = [
        {
            name: "First Step",
            icon: "🌱",
            description: "Add your first habit",
            unlocked: habits.length >= 1
        },
        {
            name: "Habit Builder",
            icon: "🏆",
            description: "Add 5 habits",
            unlocked: habits.length >= 5
        },
        {
            name: "XP Master",
            icon: "⚡",
            description: "Earn 100 XP",
            unlocked: xp >= 100
        },
        {
            name: "Consistency King",
            icon: "🔥",
            description: "Complete 7 habits",
            unlocked: totalCompletions >= 7
        }
    ];

    container.innerHTML = "";

    achievements.forEach(function(achievement) {
        const card = document.createElement("div");
        card.className = "achievement-card";

        if (!achievement.unlocked) {
            card.classList.add("locked");
        }

        card.innerHTML = `
            <div class="achievement-icon">${achievement.icon}</div>
            <h3>${achievement.name}</h3>
            <p>${achievement.description}</p>
            <span>${achievement.unlocked ? "UNLOCKED ✓" : "LOCKED 🔒"}</span>
        `;

        container.appendChild(card);
    });
}


// ===================================
// WEEKLY PROGRESS CHART
// ===================================

function renderWeeklyChart() {
    const chart = document.getElementById("weeklyChart");
    if (!chart) return;

    const today = new Date();
    const day = today.getDay();

    // Monday is the first day of the week
    const monday = new Date(today);
    monday.setDate(today.getDate() - ((day + 6) % 7));

    const weekData = [];

    for (let i = 0; i < 7; i++) {
        const date = new Date(monday);
        date.setDate(monday.getDate() + i);

        const dateString =
            `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

        let count = 0;

        getHabits().forEach(function(habit) {
            if (getCompletedDates(habit).includes(dateString)) {
                count++;
            }
        });

        weekData.push({
            day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
            count: count
        });
    }

    const maxCount = Math.max(1, ...weekData.map(item => item.count));

    chart.innerHTML = "";

    weekData.forEach(function(item) {
        const column = document.createElement("div");
        column.className = "chart-column";

        const value = document.createElement("span");
        value.className = "chart-value";
        value.textContent = item.count;

        const barArea = document.createElement("div");
        barArea.className = "chart-bar-area";

        const bar = document.createElement("div");
        bar.className = "chart-bar";

        const height = item.count === 0
            ? 4
            : Math.max(8, (item.count / maxCount) * 100);

        bar.style.height = height + "%";

        const label = document.createElement("span");
        label.className = "chart-label";
        label.textContent = item.day;

        barArea.appendChild(bar);

        column.appendChild(value);
        column.appendChild(barArea);
        column.appendChild(label);

        chart.appendChild(column);
    });
}

// ===================================
// DASHBOARD HABITS
// ===================================

function renderDashboardHabits() {
    renderAchievements();
    renderWeeklyChart();
    const dashboardHabits = document.getElementById("dashboardHabits");

    if (!dashboardHabits) return;

    const habits = getHabits();

    dashboardHabits.innerHTML = "";

    if (habits.length === 0) {
        dashboardHabits.textContent = "No habits added yet!";
        return;
    }

    habits.forEach(function(habit) {
        const item = document.createElement("div");
        item.className = "habit-item";

        const name = document.createElement("span");
        name.textContent = habit.name;

        const status = document.createElement("span");
        status.textContent =
            habit.completedDate === getToday() ? "✓ Completed" : "Pending";

        item.appendChild(name);
        item.appendChild(status);

        dashboardHabits.appendChild(item);
    });
}


// ===================================
// PROFILE PAGE
// ===================================

function updateProfile() {
    if (!currentUser) return;

    const profileName = document.getElementById("profileName");
    const profileEmail = document.getElementById("profileEmail");
    const profileXP = document.getElementById("profileXP");
    const profileLevel = document.getElementById("profileLevel");
    const profileHabits = document.getElementById("profileHabits");
    const profileAvatar = document.getElementById("profileAvatar");

    const habits = getHabits();
    const xp = getXP();

    if (profileName) profileName.textContent = currentUser.name;
    if (profileEmail) profileEmail.textContent = currentUser.email;
    if (profileXP) profileXP.textContent = xp;
    if (profileLevel) profileLevel.textContent = getLevel(xp);
    if (profileHabits) profileHabits.textContent = habits.length;

    if (profileAvatar) {
        profileAvatar.textContent = currentUser.name.charAt(0).toUpperCase();
    }
}


// ===================================
// CALENDAR PAGE
// ===================================

let calendarDate = new Date();
// ===================================
// LOAD CALENDAR HISTORY FROM BACKEND
// ===================================

async function loadCalendarHistory() {
    try {
        const response = await fetch(`${API_URL}/calendar`, {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${getToken()}`
            }
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            console.error("Calendar History Error:", data.message);
            return;
        }

       calendarHistory = data.history.map(item => ({
    date: String(item.completion_date).slice(0, 10),
    habit_name: item.habit_name
}));

        renderCalendar();

    } catch (error) {
        console.error("Backend Calendar Error:", error);
    }
}

function renderCalendar() {
    const calendarGrid = document.getElementById("calendarGrid");
    const monthTitle = document.getElementById("monthTitle");

    if (!calendarGrid || !monthTitle) return;

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const monthName = calendarDate.toLocaleString("default", {
        month: "long"
    });

    monthTitle.textContent = `${monthName} ${year}`;

    calendarGrid.innerHTML = "";

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    weekdays.forEach(function(day) {
        const heading = document.createElement("div");
        heading.className = "calendar-weekday";
        heading.textContent = day;
        calendarGrid.appendChild(heading);
    });

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        calendarGrid.appendChild(empty);
    }

    const completedDates = calendarHistory.map(item => item.date);
    for (let day = 1; day <= totalDays; day++) {
        const cell = document.createElement("div");
        cell.className = "calendar-day";
        cell.textContent = day;

        const dateString =
            `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        if (dateString === getToday()) {
            cell.classList.add("today");
        }

        if (completedDates.includes(dateString)) {
            cell.classList.add("completed");
        }

        calendarGrid.appendChild(cell);
    }
}

const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");

if (prevMonth) {
    prevMonth.addEventListener("click", function() {
        calendarDate.setMonth(calendarDate.getMonth() - 1);
        renderCalendar();
    });
}

if (nextMonth) {
    nextMonth.addEventListener("click", function() {
        calendarDate.setMonth(calendarDate.getMonth() + 1);
        renderCalendar();
    });
}


// ===================================
// START APPLICATION
// ===================================
document.addEventListener("DOMContentLoaded", function() {
    updateDashboard();
    renderHabits();
    updateProfile();
    renderCalendar();
    loadCalendarHistory();

    // Load latest XP and Level from Backend
    loadUserProfile();
});