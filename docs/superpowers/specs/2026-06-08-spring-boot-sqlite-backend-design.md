# Spring Boot SQLite Backend Design

## Goal

Add a Spring Boot backend for the Moments React demo. The backend stores moments in SQLite, stores uploaded images as local files, and exposes REST APIs consumed by the existing React frontend.

## Architecture

The project becomes a simple full-stack learning app:

- React/Vite remains at the repository root.
- Spring Boot lives in `backend/`.
- The frontend calls `/api/**`; Vite proxies those requests to Spring Boot on `http://127.0.0.1:8082`.
- Spring Boot serves uploaded files from `/uploads/**`.
- SQLite data is stored in `backend/data/moments.db`.
- Uploaded images are stored in `backend/uploads/`.

## Backend Layers

- `MomentsApplication`: Spring Boot entry point.
- `MomentController`: REST API endpoints.
- `MomentService`: business operations for creating moments, liking, commenting, and deleting comments.
- `MomentRepository`: SQL reads/writes through `JdbcTemplate`.
- `FileStorageService`: validates and saves uploaded image files.
- DTO classes: request/response shapes used by the API.

## Database

Use four tables:

- `moments`: moment id, author fields, content, created time.
- `moment_images`: one row per image, with `sort_order` for display order.
- `moment_likes`: one row per liked user per moment.
- `moment_comments`: comment id, moment id, author fields, content, created time.

This schema keeps image, like, and comment data independent and close to how a real backend would model the feature.

## API

- `GET /api/moments`: returns moments newest first.
- `POST /api/moments`: accepts `multipart/form-data` with `content` and optional `images`.
- `POST /api/moments/{id}/like`: toggles the current demo user's like.
- `POST /api/moments/{id}/comments`: accepts JSON `{ "content": "..." }`.
- `DELETE /api/moments/{id}/comments/{commentId}`: deletes the current demo user's own comment.

For this learning version, authentication is not implemented. The backend uses a fixed demo user matching the frontend: `小雨晴`.

## Frontend Changes

- `MomentComposer` keeps selected image `File` objects instead of converting them to base64 before submit.
- `momentService.ts` becomes an async API client using `fetch`.
- `App.tsx` loads data from the backend on mount and awaits mutations.
- Vite config proxies `/api` and `/uploads` to Spring Boot.

## Error Handling

- Empty post content is allowed only when images are present.
- Empty comments return a client error.
- Missing moments return `404`.
- Uploaded files must be images.
- The app keeps the existing frontend visual design.

## Testing

- Backend uses Spring Boot integration tests with MockMvc and an isolated SQLite database.
- Frontend tests mock `fetch` and verify that publish, like, and comment flows call the API client and update UI state.
