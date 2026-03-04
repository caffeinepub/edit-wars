# Edit Wars – Video Editing Marketplace

## Current State
New project. No existing code or backend.

## Requested Changes (Diff)

### Add
- Dual user registration: Editors and Clients
- Editor profile: name, age, email, years of experience, software used, portfolio links, skill rating (S/A/B/C)
- Client profile: name, company (optional), email, contact details
- Project posting by clients: content type (Ad, Reel, YouTube Video, YouTube Short, Post, Other), description, editing style, deadline, budget min/max
- Bidding system: editors submit bids with proposed price and estimated delivery time
- Client manually selects winning editor from bid list
- Project workflow: client uploads raw footage link, editor delivers final video link, client approves
- Skill rating system: editors start at C; clients can leave reviews that influence rating over time
- Notifications: in-app notification feed for editors when new projects are posted
- Dashboard views for both user types

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend actors:
   - UserActor: register/login for editors and clients, store profiles
   - ProjectActor: create/list/get projects, manage project status
   - BidActor: submit bids, list bids per project, select winning bid
   - ReviewActor: submit reviews for editors after job completion, recalculate rating
   - NotificationActor: store and retrieve in-app notifications per editor

2. Frontend pages:
   - Landing page with role selection (Editor / Client)
   - Editor registration form
   - Client registration form
   - Editor dashboard: available projects, active bids, notifications
   - Client dashboard: post project, view bids per project, select winner
   - Project detail page
   - Editor profile page (public, shows rating + portfolio)
   - Bid submission modal
   - Review submission after project completion

3. File uploads handled via blob-storage component for portfolio samples and raw/edited footage
4. Authorization component for login/session management
