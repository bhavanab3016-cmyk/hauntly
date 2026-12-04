// Hauntly Study Buddy - Main Application Logic (Task 10)
// Handles screen management, initialization, state persistence, and error handling
// Using plain JavaScript with global functions (no ES modules)

// Storage Key Constants
const STORAGE_KEYS = {
  CONFIG: 'hauntly_configuration',
  PLAN: 'hauntly_plan',
  EGG: 'hauntly_ghostEgg',
  BREAK_MODE: 'hauntly_breakMode',
  LAST_SYNC: 'hauntly_lastSync'
};

// Global State Object
const AppState = {
  config: null,
  plan: null,
  ghostEgg: null,
  breakMode: false
};

// Screen ID Constants
const SCREENS = {
  SETUP: 'setup-screen',
  PLAN: 'plan-screen',
  TODAY: 'today-screen',
  WELCOME: 'welcome-screen'
};

/**
 * Saves data to localStorage
 * @param {string} key - The storage key to use
 * @param {object} data - The data object to save
 * @returns {boolean} true if successful, false if failed
 */
function saveToLocalStorage(key, data) {
  try {
    const serializedData = JSON.stringify(data);
    localStorage.setItem(key, serializedData);
    console.log(`[AppState] Saved data for key: ${key}`);
    return true;
  } catch (error) {
    console.error(`[AppState] Error saving data for key "${key}":`, error);
    return false;
  }
}

/**
 * Loads data from localStorage
 * @param {string} key - The storage key to load
 * @returns {object|null} The parsed data object, or null if not found/corrupted
 */
function loadFromLocalStorage(key) {
  try {
    const serializedData = localStorage.getItem(key);
    if (serializedData === null) {
      return null;
    }
    const data = JSON.parse(serializedData);
    return data;
  } catch (error) {
    console.error(`[AppState] Error loading data for key "${key}":`, error);
    return null;
  }
}

/**
 * Clears specific data from localStorage
 * @param {string} key - The storage key to remove
 * @returns {boolean} true if successful, false if failed
 */
function clearFromLocalStorage(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`[AppState] Error clearing data for key "${key}":`, error);
    return false;
  }
}

/**
 * Clears all Hauntly data from localStorage
 * @returns {boolean} true if successful, false if failed
 */
function clearAllData() {
  try {
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('hauntly_')) {
        localStorage.removeItem(key);
      }
    });
    return true;
  } catch (error) {
    console.error('[AppState] Error clearing all data:', error);
    return false;
  }
}

/**
 * Shows a specific screen and hides others
 * @param {string} screenId - The ID of the screen to show
 */
function showScreen(screenId) {
  try {
    // Get all screen elements
    const allScreens = document.querySelectorAll('.screen');
    
    // Hide all screens
    allScreens.forEach(screen => {
      screen.classList.add('hidden');
      screen.style.display = 'none';
    });
    
    // Show the requested screen
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
      targetScreen.classList.remove('hidden');
      targetScreen.style.display = 'flex';
      console.log(`[AppState] Showing screen: ${screenId}`);
    } else {
      console.error(`[AppState] Screen not found: ${screenId}`);
    }
  } catch (error) {
    console.error('[AppState] Error showing screen:', error);
    showFriendlyError('Could not load that screen. Please try again.');
  }
}

/**
 * Determines which screen to show based on state
 */
function determineInitialScreen() {
  try {
    // Check for break mode first
    const breakModeData = loadFromLocalStorage(STORAGE_KEYS.BREAK_MODE);
    if (breakModeData && breakModeData.active) {
      console.log('[AppState] Break mode detected, showing welcome screen');
      return SCREENS.WELCOME;
    }
    
    // Check for configuration
    const config = loadFromLocalStorage(STORAGE_KEYS.CONFIG);
    if (!config) {
      console.log('[AppState] No configuration found, showing setup screen');
      return SCREENS.SETUP;
    }
    
    // Check for plan
    const plan = loadFromLocalStorage(STORAGE_KEYS.PLAN);
    if (!plan || plan.length === 0) {
      console.log('[AppState] No valid plan found, showing setup screen');
      return SCREENS.SETUP;
    }
    
    // Default to today screen
    console.log('[AppState] Loading today screen');
    return SCREENS.TODAY;
  } catch (error) {
    console.error('[AppState] Error determining initial screen:', error);
    return SCREENS.SETUP;
  }
}

/**
 * Initializes the application
 * Loads data from localStorage, validates, and shows appropriate screen
 */
function initializeApp() {
  try {
    console.log('[AppState] Initializing...');
    
    // Check for corrupted data
    const config = loadFromLocalStorage(STORAGE_KEYS.CONFIG);
    if (config === null) {
      console.log('[AppState] No configuration found - first time user');
    }
    
    // Show appropriate initial screen
    const initialScreen = determineInitialScreen();
    showScreen(initialScreen);
    
    // Set up event listeners for navigation
    setupNavigationListeners();
    
    console.log('[AppState] Initialization complete');
  } catch (error) {
    console.error('[AppState] Initialization error:', error);
    showFriendlyError('Sorry, something went wrong during startup. Please try reloading.');
  }
}

/**
 * Sets up navigation event listeners
 */
function setupNavigationListeners() {
  // Setup screen: save button click
  document.addEventListener('click', (e) => {
    if (e.target.id === 'save-config-btn') {
      console.log('[AppState] Setup save button clicked');
      // The SetupScreen module handles its own save logic
    }
  });
  
  // Plan screen: Go to Today button
  document.addEventListener('click', (e) => {
    if (e.target.id === 'go-to-today-btn') {
      console.log('[AppState] Navigating to Today screen');
      showScreen(SCREENS.TODAY);
      
      // Load today's tasks
      const plan = loadFromLocalStorage(STORAGE_KEYS.PLAN);
      if (plan) {
        const todayTasks = plan.filter(task => task.date === getTodayDate());
        saveToLocalStorage(STORAGE_KEYS.TODAY_TASKS, todayTasks);
        
        // Show the today screen with tasks
        const container = document.getElementById('today-screen');
        if (container) {
          container.innerHTML = renderTodayTasks();
          setupTodayScreenListeners(container);
        }
      }
    }
  });
  
  // Plan screen: Go to Setup button
  document.addEventListener('click', (e) => {
    if (e.target.id === 'go-to-setup-btn') {
      console.log('[AppState] Navigating to Setup screen');
      showScreen(SCREENS.SETUP);
    }
  });
  
  // Break button handler
  document.addEventListener('click', (e) => {
    if (e.target.id === 'take-break-btn') {
      console.log('[AppState] Break button clicked');
      
      // Set break mode
      saveToLocalStorage(STORAGE_KEYS.BREAK_MODE, {
        active: true,
        startTime: new Date().toISOString()
      });
      
      // Show welcome screen
      showScreen(SCREENS.WELCOME);
    }
  });
}

/**
 * Gets today's date in YYYY-MM-DD format
 * @returns {string} Today's date string
 */
function getTodayDate() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today.toISOString().split('T')[0];
}

/**
 * Shows a friendly error message
 * @param {string} message - Error message to display
 */
function showFriendlyError(message) {
  try {
    // Create error message element if it doesn't exist
    let errorMessage = document.getElementById('global-error-message');
    
    if (!errorMessage) {
      errorMessage = document.createElement('div');
      errorMessage.id = 'global-error-message';
      errorMessage.className = 'ghost-message error';
      errorMessage.setAttribute('role', 'alert');
      errorMessage.setAttribute('aria-live', 'assertive');
      errorMessage.style.position = 'fixed';
      errorMessage.style.top = '20px';
      errorMessage.style.left = '50%';
      errorMessage.style.transform = 'translateX(-50%)';
      errorMessage.style.zIndex = '1000';
      errorMessage.style.maxWidth = '400px';
      
      document.body.appendChild(errorMessage);
    }
    
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
      errorMessage.style.display = 'none';
    }, 5000);
  } catch (error) {
    console.error('[AppState] Error showing friendly error:', error);
    alert(message); // Fallback to basic alert
  }
}

/**
 * Initializes the application when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', () => {
  console.log('DOMContentLoaded: Initializing Hauntly');
  initializeApp();
});

// Export functions globally for use by other modules
window.saveToLocalStorage = saveToLocalStorage;
window.loadFromLocalStorage = loadFromLocalStorage;
window.clearFromLocalStorage = clearFromLocalStorage;
window.clearAllData = clearAllData;
window.showScreen = showScreen;
window.determineInitialScreen = determineInitialScreen;
window.initializeApp = initializeApp;
window.setupNavigationListeners = setupNavigationListeners;
window.getTodayDate = getTodayDate;
window.showFriendlyError = showFriendlyError;
