# Moments React Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a pure frontend React Moments-style feed with posting, local image previews, likes, comments, relative time, and local persistence.

**Architecture:** Use React + Vite + TypeScript. Keep UI components focused and place all persistence/mutation behavior in `src/services/momentService.ts` so it can later be swapped for backend API calls.

**Tech Stack:** React, TypeScript, Vite, Vitest, React Testing Library, CSS, localStorage.

---

## File Structure

- `package.json`: scripts and dependencies.
- `vite.config.ts`: Vite and Vitest config.
- `tsconfig*.json`: TypeScript config.
- `index.html`: app shell.
- `src/main.tsx`: React entry.
- `src/App.tsx`: page state and composition.
- `src/types/moment.ts`: Moment, user, and comment types.
- `src/data/demoData.ts`: demo users, image URLs, and seed posts.
- `src/services/momentService.ts`: localStorage load/save and mutations.
- `src/utils/time.ts`: relative time formatting.
- `src/components/*.tsx`: cover, composer, feed item, media grid, interaction box.
- `src/styles.css`: visual system and responsive styling.
- `src/test/*.test.tsx`: service, utility, and app behavior tests.

## Tasks

- [ ] Create project configuration and install dependencies.
- [ ] Write failing tests for time formatting and local post mutations.
- [ ] Implement types, demo data, time utilities, and service layer.
- [ ] Write failing UI tests for publishing, liking, and commenting.
- [ ] Implement React components and app state flow.
- [ ] Style the page to match the approved mockup.
- [ ] Run tests, build, launch the dev server, and verify in browser.
