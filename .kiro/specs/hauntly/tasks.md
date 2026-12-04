# Implementation Plan: Hauntly Study Buddy (Simplified)

## Overview

This implementation focuses on the core workflow: setup → plan generation → daily tracking → ghost egg progression. We'll use plain HTML, CSS, and JavaScript with global functions (no ES modules). The main changes from the original:

- Task 10 now handles everything related to screen management, initialization, persistence, and error handling
- Focus on the main user flow: Setup → Plan → Today → Break

## Tasks

- [ ] 1. Set up HTML structure and CSS
  - Create index.html with setup, plan, and today screens (remove welcome screen)
  - Ensure ghost message and ghost egg containers are properly structured
  - Verify CSS includes spooky color palette and responsive styles
  - _Requirements: Setup, Plan, Today screens; Spooky theme_

- [ ] 2. Implement basic JavaScript structure and state management
  - Create app.js with global state object containing: config, plan, tasks, ghostEgg
  - Define helper functions: `saveToLocalStorage()`, `loadFromLocalStorage()`
  - Set up basic structure for data cleanup functionality
  - _Requirements: State management, LocalStorage_

- [ ] 3. Implement setup screen functionality
  - Add event listeners to goal inputs (at least 1 required)
  - Validate hours input (1-23 range)
  - Validate rest day selection
  - Validate quiet hours (end must be after start)
  - Show error messages for invalid inputs
  - _Requirements: Setup validation_

- [ ] 4. Implement plan generation logic
  - Create `generatePlan()` function that takes config and generates 7-day plan
  - Distribute tasks across days respecting rest day
  - Avoid scheduling tasks during quiet hours
  - Return plan object with day-by-day breakdown
  - _Requirements: Plan generation_

- [ ] 5. Implement plan screen rendering
  - Create `renderPlan(plan)` function to display 7-day plan
  - Display each day with its scheduled tasks
  - Add "Go to Today" button functionality
  - _Requirements: Plan display_

- [ ] 6. Implement today screen display
  - Create `renderTodayTasks()` function to show today's tasks
  - Update ghost egg display with completion status
  - Update ghost message based on progress
  - Calculate and display tasks completed vs planned
  - _Requirements: Today screen_

- [ ] 7. Implement task completion tracking
  - Add done/missed buttons for each task
  - Implement `completeTask(taskId)` function
  - Implement `markMissed(taskId)` function
  - Update ghost egg progression based on completion
  - Save progress to localStorage
  - _Requirements: Task tracking_

- [ ] 8. Implement ghost egg progression system
  - Create `updateGhostEgg()` function to change egg stage based on completion
  - Stage 1 (0-25%): 🥚 (Egg)
  - Stage 2 (26-50%): 🐣 (Hatchling)
  - Stage 3 (51-75%): 👻 (Ghost)
  - Stage 4 (76-100%): ✨ (Hatched Ghost)
  - Update visual representation when stage changes
  - _Requirements: Egg progression_

- [x] 10. Implement screen manager, initialization, persistence, data cleanup, and error handling
  - ✅ Complete `saveToLocalStorage()` to save: config, plan, tasks, ghostEgg
  - ✅ Complete `loadFromLocalStorage()` to restore all state
  - ✅ Implement `clearAllData()` to reset everything (show setup screen after)
  - ✅ Add error handling with friendly error messages for:
    - Storage quota exceeded
    - Corrupted data
    - Invalid state
  - ✅ Handle save failures gracefully with user-friendly messages
  - _Requirements: Persistence, Error handling, Data cleanup_

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- All code uses global functions (no ES modules)
- Use plain JavaScript, HTML, and CSS in root files only
- Focus on the core workflow: Setup → Plan → Today

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1", "2"] },
    { "id": 1, "tasks": ["3", "4"] },
    { "id": 2, "tasks": ["5", "6"] },
    { "id": 3, "tasks": ["7", "8"] },
    { "id": 4, "tasks": ["10"] }
  ]
}
```
