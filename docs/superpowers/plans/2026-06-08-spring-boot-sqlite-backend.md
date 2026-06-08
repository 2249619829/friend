# Spring Boot SQLite Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Spring Boot backend using SQLite and local image uploads, then connect the existing React Moments frontend to its REST API.

**Architecture:** Create `backend/` as a Maven Spring Boot app with controller, service, repository, DTO, and file-storage layers. Keep uploaded files in `backend/uploads/`, SQLite data in `backend/data/moments.db`, and use Vite proxying so the frontend calls `/api/**` through Spring Boot on `127.0.0.1:8082`.

**Tech Stack:** Spring Boot, Maven, Java 17+, Spring Web, Spring JDBC, SQLite JDBC, React, TypeScript, Vite, Vitest.

---

## File Structure

- `backend/pom.xml`: Spring Boot dependencies and build config.
- `backend/src/main/resources/application.properties`: port, datasource, upload settings.
- `backend/src/main/resources/schema.sql`: SQLite table creation.
- `backend/src/main/java/com/example/moments/MomentsApplication.java`: backend entry point.
- `backend/src/main/java/com/example/moments/config/WebConfig.java`: `/uploads/**` static file mapping.
- `backend/src/main/java/com/example/moments/model/*.java`: domain records.
- `backend/src/main/java/com/example/moments/dto/*.java`: API request/response records.
- `backend/src/main/java/com/example/moments/repository/MomentRepository.java`: SQL persistence.
- `backend/src/main/java/com/example/moments/service/*.java`: business logic and file storage.
- `backend/src/main/java/com/example/moments/controller/MomentController.java`: REST endpoints.
- `backend/src/test/java/com/example/moments/MomentApiIntegrationTest.java`: MockMvc API tests.
- `src/services/momentService.ts`: async frontend API client.
- `src/components/MomentComposer.tsx`: submit `File[]`.
- `src/App.tsx`: async load and mutations.
- `vite.config.ts`: proxy `/api` and `/uploads` to Spring Boot.

## Tasks

- [ ] Add backend Maven project and failing MockMvc tests for list, create, like, comment, and delete-comment APIs.
- [ ] Implement schema, DTOs, repository, service, controller, upload storage, and static file serving.
- [ ] Run backend tests until they pass.
- [ ] Add failing frontend tests for async API loading, multipart publishing, liking, and commenting.
- [ ] Update React service and components to use backend APIs.
- [ ] Run frontend tests until they pass.
- [ ] Run backend and frontend together, verify API and browser flows manually.
