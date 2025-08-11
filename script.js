// Global variables to track water intake data
let dailyGoal = 2000;      // Default daily water goal in milliliters
let currentIntake = 0;     // Current amount of water consumed today
let waterLog = [];         // Array to store all water intake entries with timestamps

// Function to load saved data from browser's local storage
function loadData() {
    // Get today's date as a string to use as storage key
    const today = new Date().toDateString();
    
    // Try to retrieve saved data for today from localStorage
    const savedData = localStorage.getItem('waterTracker_' + today);
    
    // If data exists for today, load it
    if (savedData) {
        const data = JSON.parse(savedData);
        // Load saved values or use defaults if data is missing
        dailyGoal = data.dailyGoal || 2000;
        currentIntake = data.currentIntake || 0;
        waterLog = data.waterLog || [];
    }
    
    // Update the goal input field with current goal value
    document.getElementById('dailyGoal').value = dailyGoal;
    
    // Refresh the display with loaded data
    updateDisplay();
}

// Function to save current data to browser's local storage
function saveData() {
    // Use today's date as the storage key (allows different data for different days)
    const today = new Date().toDateString();
    
    // Create data object with current state
    const data = {
        dailyGoal,
        currentIntake,
        waterLog
    };
    
    // Save data to localStorage as JSON string
    localStorage.setItem('waterTracker_' + today, JSON.stringify(data));
}

// Function to update the daily water intake goal
function setDailyGoal() {
    // Get the new goal value from the input field
    const newGoal = parseInt(document.getElementById('dailyGoal').value);
    
    // Validate that goal is within reasonable range (500ml to 5000ml)
    if (newGoal >= 500 && newGoal <= 5000) {
        dailyGoal = newGoal;
        updateDisplay();  // Refresh display with new goal
        saveData();       // Save the new goal to storage
    }
}

// Function to add water intake (used by preset buttons and custom input)
function addWater(amount) {
    // Add the amount to current intake total
    currentIntake += amount;
    
    // Create timestamp for this water intake
    const now = new Date();
    
    // Add entry to water log with amount and formatted time
    waterLog.push({
        amount: amount,
        time: now.toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
        })
    });
    
    // Update the display and save data
    updateDisplay();
    saveData();
    
    // Check if user just reached their daily goal (celebrate only once)
    if (currentIntake >= dailyGoal && currentIntake - amount < dailyGoal) {
        showCelebration();
    }
}

// Function to handle custom water amount input
function addCustomWater() {
    // Get the custom amount input element and its value
    const customInput = document.getElementById('customAmount');
    const amount = parseInt(customInput.value);
    
    // Validate that amount is positive and reasonable (max 2000ml per entry)
    if (amount > 0 && amount <= 2000) {
        addWater(amount);        // Add the water using main addWater function
        customInput.value = '';  // Clear the input field after adding
    }
}

// Function to update all visual elements on the page
function updateDisplay() {
    // Update the daily goal display text
    document.getElementById('goalDisplay').textContent = `Daily Goal: ${dailyGoal}ml`;
    
    // Update current intake amount display
    document.getElementById('currentAmount').textContent = currentIntake;
    
    // Calculate percentage of goal completed (max 100%)
    const percentage = Math.min((currentIntake / dailyGoal) * 100, 100);
    document.getElementById('progressPercentage').textContent = `${Math.round(percentage)}%`;
    
    // Update circular progress indicator
    const circumference = 534;  // Total circumference of the progress circle
    const progress = (percentage / 100) * circumference;  // Calculate progress arc length
    document.getElementById('progressCircle').style.strokeDasharray = `${progress} ${circumference}`;

    // Change progress circle color based on completion percentage
    const progressCircle = document.getElementById('progressCircle');
    if (percentage >= 100) {
        progressCircle.style.stroke = '#10b981';  // Green when goal reached
    } else if (percentage >= 75) {
        progressCircle.style.stroke = '#06b6d4';  // Cyan when 75%+ complete
    } else {
        progressCircle.style.stroke = '#0ea5e9';  // Blue for less than 75%
    }
    
    // Update the water intake history section
    updateHistory();
}

// Function to update the history list showing all water intake entries
function updateHistory() {
    const historyList = document.getElementById('historyList');
    
    // Show message if no water has been logged yet
    if (waterLog.length === 0) {
        historyList.innerHTML = `
            <div style="text-align: center; color: #64748b; padding: 20px;">
                No water logged yet. Start drinking! 💧
            </div>
        `;
        return;
    }
    
    // Create HTML for each water intake entry showing amount and time
    historyList.innerHTML = waterLog.map(entry => `
        <div class="history-item">
            <span>💧 ${entry.amount}ml</span>
            <span>${entry.time}</span>
        </div>
    `).join('');
}

// Function to show congratulatory message when daily goal is reached
function showCelebration() {
    const celebration = document.getElementById('celebration');
    celebration.style.display = 'block';  // Make celebration element visible
    
    // Hide celebration message after 3 seconds
    setTimeout(() => {
        celebration.style.display = 'none';
    }, 3000);
}

// Function to reset all data for the current day
function resetDaily() {
    // Ask for confirmation before resetting
    if (confirm('Are you sure you want to reset today\'s progress?')) {
        currentIntake = 0;   // Reset intake to zero
        waterLog = [];       // Clear the water log array
        updateDisplay();     // Refresh display
        saveData();          // Save the reset state
    }
}

// Add event listener for Enter key press on custom amount input
document.getElementById('customAmount').addEventListener('keypress', function(e) {
    // If Enter key is pressed, add the custom water amount
    if (e.key === 'Enter') {
        addCustomWater();
    }
});

// Load saved data when the page first loads
loadData();

