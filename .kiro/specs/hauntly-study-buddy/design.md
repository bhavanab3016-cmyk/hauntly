# Design Document: Hauntly Study Buddy

## Overview
Hauntly is a spooky but friendly study buddy website for students. It builds a 7-day study plan, shows today's tasks, and has a ghost egg that grows when the student completes real tasks. It never shames the student.

## Technology (follows the steering rules)
- Plain HTML, CSS and JavaScript only. No frameworks, no build tools, no server, no tests.
- Exactly three code files in the project root: index.html, style.css, app.js.
- Images live in the art folder in the project root.
- All data is saved in the browser with localStorage. No accounts, no API keys.

## Screens (all inside index.html, one shown at a time)
1. Setup: 1-3 goals, free hours per day, one rest day, quiet hours. Button: Save and build my plan.
2. Plan: the 7-day plan as simple day cards. Button: Go to Today.
3. Today: today's tasks. Each task has a large Done button and a large Missed button. A ghost message and the ghost egg are shown at the top.
4. Welcome-back: shown after the user takes a break or has been away. Shows one 5-minute task and a Resume button.
A Take a break button is always visible.

## Plan builder rules
- No tasks on the rest day.
- No tasks during quiet hours (quiet hours means no task is scheduled in that time; tasks are never made shorter).
- Spread the goals across the free hours of each day.

## Missed task
- Mark the task as missed and move it to the next free slot that is not on the rest day and not in quiet hours.
- Show a kind ghost message. Offer a rescue, never blame.

## Ghost egg
- 4 stages based on the share of planned tasks completed: stage 1 under 25%, stage 2 from 25%, stage 3 from 50%, stage 4 from 75%.
- At stage 4 the egg hatches into a pet. The pet stays forever. The stage never goes down and never resets to stage 1.
- Progress comes only from tasks marked Done.
- The pet never dies. If the user is away it looks sleepy or lonely, and any good day wakes it.

## Images (art folder, lowercase names)
art/egg1.png, art/egg2.png, art/egg3.png, art/egg4_hatched.png, art/pet_happy.png, art/pet_sleepy.png, art/bg_night.png.
If an image is missing, show a simple placeholder shape or emoji.

## Data saved in localStorage
- config (goals, free hours, rest day, quiet hours)
- plan (list of tasks with date, time, description, minutes, status)
- egg (stage, tasks completed, tasks planned)
- break (on or off, and the welcome-back task)

## Look and feel
- Dark navy night theme, soft purple ghost, warm accent colour for buttons.
- Large buttons (at least 44px tall), large friendly text.
- Gentle animations of 300 to 500 ms: fade for ghost messages, soft glow when the egg grows.

## Errors
- Friendly messages with no technical words. If saved data is broken, start fresh with a kind message.