# GroupGate

GroupGate is a full-stack web application that helps students and developers find teammates for group projects, manage project groups and invitations, showcase courses and reference profiles, and evaluate team member performance after project completion.

## Tech Stack

- **Frontend:** React, React Router, Semantic UI React, Axios
- **Backend:** Node.js, LoopBack 3 REST API with role- and owner-based ACLs
- **Database:** MongoDB
- **Testing:** Mocha, Chai, Supertest (API & ACL integration tests) + Playwright (Headless Chromium E2E browser journeys)
- **Containerization:** Docker & Docker Compose

## Quick Start (Docker Compose)

1. Clone the repository:
   ```bash
   git clone git@github.com:otaxar/groupgate.git
   cd groupgate
   ```
2. Start the application and MongoDB:
   ```bash
   docker compose up -d --build
   ```
3. Open **http://localhost:3000** in your browser.

## Local Development & Testing

```bash
cd project
npm install --legacy-peer-deps

# Start the LoopBack + React server on port 3000
node .

# Run API & ACL integration tests (isolated test database)
npm test

# Run headless Chromium browser E2E journeys
./node_modules/.bin/mocha test/browser-e2e.spec.js --exit
```

## Features

1. **Authentication & Session Management:** Sign up, login, logout, and automatic token attachment with immediate UI state synchronization.
2. **My Profile:**
   - **Basic Info:** Edit username, email, and bio; upload and crop custom profile avatars.
   - **Ratings:** Inline category breakdown (Overall, Skills, Communication, Time Management, Activity) with progress indicators.
   - **Courses:** Add, edit, and remove project courses (auto-uppercased, duplicate-checked).
   - **Reference Profiles:** Add, edit, and remove external profile links (GitHub, LinkedIn, etc.).
3. **Groups:**
   - **Groups w/ Admin Rights:** Create, edit, and delete project groups; remove members inside the Edit Group modal; submit one-time post-project team ratings (automatically locks into `Members rated` once submitted).
   - **Groups w/ Member Rights Only:** View joined groups, see group admins/members, and rate teammates once per project.
4. **Other Users:** Browse registered users with avatar previews and course tags, filter users by course, inspect full user details, and invite users to owned groups.
5. **Invitations:** View sent and received invitations, filter by status (`All`, `Pending`, `Accepted`, `Declined`), cancel pending sent invites, and accept or decline received invites.
6. **Peer Ratings & Reputation:** Rate group teammates across four criteria (**Skills**, **Communication**, **Time Management**, and **Activity**); ratings are locked after submission (`Members rated`) to prevent duplicate votes and immediately update each member's overall and category averages across **My Profile** and **Other Users**.
