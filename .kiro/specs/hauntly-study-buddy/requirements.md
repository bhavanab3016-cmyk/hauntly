# Requirements Document

## Introduction

Hauntly is a spooky study buddy website for students. It helps users plan their study schedule, track their progress, and provides gentle encouragement through a ghost companion. The application is built with plain HTML, CSS, and JavaScript, storing all data in the browser using localStorage. It features a setup screen, a rule-based 7-day plan builder, a Today screen with task completion tracking, and a ghost egg pet that advances with completed tasks. All interactions are firm but never shaming, and the app works without any API keys or server backend.

## Glossary

- **System**: The Hauntly web application
- **User**: A student using the Hauntly application
- **Goal**: A study objective set by the user during setup
- **Free Hour**: A time window when the user is available to study
- **Rest Day**: A day when the user does not want to study
- **Quiet Hours**: A time window when the user prefers no tasks to be scheduled
- **Task**: A unit of study work with a description and duration
- **Ghost Egg**: A visual pet that evolves through 4 stages as the user completes tasks
- **Done Button**: A button to mark a task as completed
- **Missed Button**: A button to mark a task as not completed today
- **Break Button**: A button to take a break from studying
- **Welcome-Back Mode**: A simplified session that appears after the user returns following a break

## Requirements

### Requirement 1: Setup Screen Configuration

**User Story:** As a student, I want to configure my study preferences on a setup screen, so that Hauntly can create a personalized plan for me.

#### Acceptance Criteria

1. WHERE the user visits Hauntly for the first time, THE System SHALL display a setup screen with configuration options

2. WHERE the setup screen is displayed, THE System SHALL allow the user to set 1 to 3 goals

3. WHERE the setup screen is displayed, THE System SHALL allow the user to specify free hours per day for studying

4. WHERE the setup screen is displayed, THE System SHALL allow the user to select a rest day for the week

5. WHERE the setup screen is displayed, THE System SHALL allow the user to define quiet hours when no tasks are scheduled

6. WHEN the user completes the setup screen, THE System SHALL save the configuration to localStorage

### Requirement 2: Rule-Based 7-Day Plan Builder

**User Story:** As a student, I want Hauntly to build a 7-day study plan using rules, so that I have a structured schedule to follow.

#### Acceptance Criteria

1. WHEN the user completes setup, THE System SHALL generate a 7-day plan based on free hours and rest day configuration

2. WHEN generating the plan, THE System SHALL distribute goals across the 7-day period proportionally to free hours available

3. WHEN a quiet hour is defined, THE System SHALL NOT assign any tasks during those hours

4. WHEN the rest day is configured, THE System SHALL assign no study tasks to that day

5. WHEN a task is scheduled, THE System SHALL store it with date, time, description, and duration

6. IF an error occurs during plan generation, THEN THE System SHALL display a friendly error message and allow the user to retry

### Requirement 3: Today Screen Task Management

**User Story:** As a student, I want to see today's tasks with Done and Missed buttons, so that I can track my progress easily.

#### Acceptance Criteria

1. WHEN the current day matches a scheduled task's date, THE System SHALL display that task on the Today screen

2. WHEN the user clicks Done for a task, THE System SHALL mark it as completed and store the completion

3. WHEN the user clicks Done for a task, THE System SHALL generate a ghost message celebrating the completion

4. WHEN the user clicks Missed for a task, THE System SHALL mark it as not completed

5. WHEN the user clicks Missed for a task, THE System SHALL generate a kind ghost message offering assistance

6. WHEN a task is marked as completed or missed, THE System SHALL store this status in localStorage

7. WHEN the Today screen is displayed, THE System SHALL show all tasks for the current day with their completion status

### Requirement 4: Missed Task Rescheduling

**User Story:** As a student, I want Hauntly to automatically reschedule missed tasks to the next available slot, so that I don't lose my progress.

#### Acceptance Criteria

1. WHEN a task is marked as Missed, THE System SHALL find the next free hour slot that does not conflict with the rest day

2. WHEN a next free slot is found, THE System SHALL move the missed task to that slot with the same description and duration

3. WHEN a task is rescheduled, THE System SHALL display a kind ghost message explaining the rescheduling

4. WHEN no suitable slot is found within the 7-day period, THE System SHALL offer to extend the plan or store the task for later

5. WHEN rescheduling, THE System SHALL never shame or blame the user for missing the task

### Requirement 5: Ghost Egg Progression

**User Story:** As a student, I want to see my ghost egg evolve through stages as I complete tasks, so that I have visual feedback on my progress.

#### Acceptance Criteria

1. WHEN the user completes a task, THE System SHALL calculate the percentage of the week's planned tasks completed

2. WHEN the completion percentage reaches 25%, 50%, 75%, or 100%, THE System SHALL advance the ghost egg to the next stage

3. WHEN the ghost egg reaches stage 4 (at 100% completion), THE System SHALL celebrate the achievement and keep the pet in stage 4 permanently

4. WHEN the user has completed 0 tasks, THE System SHALL display a ghost egg in stage 1

5. WHEN the user has completed 25% or more of the week's planned tasks, THE System SHALL display a ghost egg in stage 2

6. WHEN the user has completed 50% or more of the week's planned tasks, THE System SHALL display a ghost egg in stage 3

7. WHEN the user has completed 75% or more of the week's planned tasks, THE System SHALL display a ghost egg in stage 4

8. WHEN the ghost egg is displayed, THE System SHALL reference the appropriate image from the art folder (e.g., art/egg1.png)

9. IF an image file is missing, THEN THE System SHALL display a simple placeholder shape instead

### Requirement 6: Spooky Theme with Gentle Animations

**User Story:** As a student, I want a dark, spooky theme with gentle animations, so that Hauntly feels cozy and not overwhelming.

#### Acceptance Criteria

1. WHEN the application loads, THE System SHALL apply a dark night spooky theme with appropriate colors and styling

2. WHEN a task is completed, THE System SHALL play a gentle animation

3. WHEN a task is missed, THE System SHALL play a gentle animation that does not startle the user

4. WHEN the ghost egg stage changes, THE System SHALL play a gentle transition animation

5. WHEN a ghost message is displayed, THE System SHALL include a spooky but friendly visual treatment

6. WHEN the application is displayed on any screen, THE System SHALL maintain readability with large buttons and friendly text

### Requirement 7: Break Mode and Welcome-Back Feature

**User Story:** As a student, I want to take breaks and return to a special welcome-back mode, so that I can ease back into studying.

#### Acceptance Criteria

1. WHEN the user clicks the break button, THE System SHALL enter break mode

2. WHEN break mode is active, THE System SHALL stop displaying regular scheduled tasks

3. WHEN break mode is active, THE System SHALL show the ghost egg and a "welcome back" message

4. WHEN the user returns from break mode and clicks to resume, THE System SHALL offer one 5-minute task as a gentle welcome-back task

5. WHEN the user completes the welcome-back 5-minute task, THE System SHALL return to the regular schedule

6. WHEN the user completes the welcome-back task, THE System SHALL advance the ghost egg and generate a ghost message

### Requirement 8: LocalStorage Persistence

**User Story:** As a student, I want Hauntly to remember my progress, so that I don't lose data if I close or refresh the browser.

#### Acceptance Criteria

1. WHEN a configuration is saved, THE System SHALL store it in localStorage

2. WHEN a 7-day plan is generated, THE System SHALL store it in localStorage

3. WHEN a task is marked as done or missed, THE System SHALL update localStorage

4. WHEN the ghost egg stage changes, THE System SHALL update localStorage

5. WHEN the application loads, THE System SHALL check localStorage for existing data

6. IF valid data exists in localStorage, THE System SHALL restore the previous state

7. IF no valid data exists, THE System SHALL present the setup screen

8. WHEN all data is cleared, THE System SHALL return to initial setup state

### Requirement 9: Friendly and Non-Shaming Interface

**User Story:** As a student, I want Hauntly to be friendly and never shame me, so that I feel encouraged to keep studying.

#### Acceptance Criteria

1. WHEN a task is missed, THE System SHALL NOT use words like "failed", "quit", or "should have"

2. WHEN a task is missed, THE System SHALL offer a helpful suggestion or rescue option

3. WHEN the user returns after a break, THE System SHALL welcome them back warmly

4. WHEN any task is completed, THE System SHALL celebrate with a positive message

5. WHEN an error occurs, THE System SHALL display a friendly message without technical jargon

6. WHEN the ghost egg is displayed, THE System SHALL show a non-threatening, friendly ghost appearance

### Requirement 10: Simple and Intuitive Interface

**User Story:** As a student, I want a simple interface with large buttons, so that I can use Hauntly without confusion.

#### Acceptance Criteria

1. WHEN the setup screen is displayed, THE System SHALL present configuration options with clear labels

2. WHEN the Today screen is displayed, THE System SHALL show Done and Missed buttons with large tap targets

3. WHEN the break button is displayed, THE System SHALL make it clearly visible and distinguishable

4. WHEN ghost messages are displayed, THE System SHALL use large, readable text

5. WHEN the application is viewed on a mobile device, THE System SHALL adapt the layout for touch interaction

6. WHEN any screen loads, THE System SHALL complete within 3 seconds for users with standard internet