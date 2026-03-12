# SocialBook

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Facebook-style social feed app
- Create post with text input
- Posts displayed in a feed (like, comment count, share button)
- "Copy Code" / share embed code button on each post (generates a shareable embed snippet and copies it to clipboard)
- User avatar, name, timestamp on each post
- Like button with count toggle
- Comment section per post (expandable)
- Stories bar at top (static UI)
- Left sidebar with navigation links (Home, Friends, Groups, Watch)
- Right sidebar with suggested friends

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend: posts (create, list, like/unlike), comments (add, list per post)
2. Frontend: Layout with left nav, center feed, right sidebar
3. Feed: PostCard with like, comment, copy-code (embed snippet) button
4. Create post box at top of feed
5. Stories row
