# Moments React Frontend Design

## Goal

Build a pure frontend React learning demo inspired by WeChat Moments. The app should show a mobile-first social feed where a user can publish text and images, like posts, and comment on posts. Data is stored locally in the browser for now, with a service layer that can later be replaced by backend API calls.

## Visual Direction

The page follows the approved mockup: a large scenic cover image, a floating profile avatar and username, a compact composer row, and a white timeline feed. Each post shows an avatar, blue nickname, content text, image grid, relative time, and an ellipsis action button. The action button opens a dark popover with like and comment actions. Likes and comments appear in a light gray interaction box below the post.

The design should feel close to a Moments-style mobile page without copying official WeChat logos or proprietary assets.

## Functional Scope

- Publish a post with text and up to nine images.
- Preview selected images before publishing.
- Show posts in newest-first order.
- Toggle like/unlike for the current demo user.
- Add and delete comments by the current demo user.
- Show relative time such as "刚刚", "12分钟前", "昨天", and dates.
- Persist posts to `localStorage`.
- Reset to seeded demo posts if no stored data exists.

## Architecture

- `src/types/moment.ts` defines shared types for users, posts, and comments.
- `src/data/demoData.ts` provides initial users, image URLs, and seeded posts.
- `src/services/momentService.ts` owns all local persistence and post mutations. This is the future backend boundary.
- `src/utils/time.ts` formats timestamps.
- `src/components/` contains focused UI components for the cover, composer, feed item, media grid, and interaction area.
- `src/App.tsx` composes the page and owns the current in-memory feed state.

## Testing

Use Vitest for unit tests around the service layer and time formatting. Use React Testing Library for core UI behavior: render seeded posts, publish a new post, toggle likes, and add comments.

## Non-Goals

- No real login, backend, database, cloud image upload, routing, or multi-user sync.
- No official WeChat branding or exact asset copying.
