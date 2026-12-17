# Sidequest Berkeley

A field guide for the fifteen minutes between classes. Find a painted letter on Telegraph, listen for three sounds beside the creek, or frame the Campanile twice in one photo.

**[Open Sidequest](https://bhavanamaram.github.io/sidequest/) · [Watch the 18-second tour](https://bhavanamaram.github.io/sidequest/tour.mp4) · [Explore the map](https://bhavanamaram.github.io/sidequest/#explore)**

![An illustrated Berkeley map showing three collected stamps and progress by neighborhood](preview-map.jpg)

## A first outing

1. Meet Pip in **Room**. Set a spending cap, time on site, interests and a radius. Returning visitors can choose **Personalize**.
2. Pick a prompt or follow the little envelope on the map. Distance is measured in a straight line from downtown Berkeley or a location you choose to share with your browser.
3. Finish the outing with a note or photo. The daily stamp changes the map and your room. Two neighborhoods in one Monday–Sunday week earn a pennant. A three-day streak earns a star.
4. In **Passport**, choose a month and preview a JPEG collage. Notes stay out of the export.

| Room | Personalization |
| --- | --- |
| ![Pip in a decorated room](preview-room.jpg) | ![Interests, budget and distance options](preview-intro.jpg) |
| **Quest preview** | **Passport** |
| ![North Shattuck outing](preview-quest.jpg) | ![Scrapbook with sample stamps](preview-passport.jpg) |

The walkthrough and screenshots use a local sample journal.

## Double take

Two friends get one prompt. Each takes a photo independently. The pair unlocks when both submissions arrive. This bonus game leaves the daily streak alone.

```mermaid
sequenceDiagram
  participant A as Friend A
  participant DB as Postgres
  participant B as Friend B
  A->>DB: Invite a mutual friend
  B->>DB: Accept and submit
  A->>DB: Request reveal
  DB-->>A: Locked
  A->>DB: Submit
  B->>DB: Request reveal
  DB-->>B: Both photos
```

The client has no direct read grant on the paired-photo table. The database locks the row, verifies membership, prevents replacement and checks both submissions before returning either image. Removing a friendship deletes that pair’s Double take history. The regular feed shows only explicitly shared stamps to mutual friends, including friends added later.

## Architecture

```mermaid
flowchart LR
  Web[Static website] --> Local[Browser journal and preferences]
  Web --> Guide[Quest selection and SVG map]
  Guide --> Weather[Open-Meteo]
  Guide --> City[Berkeley open data]
  Web --> Worker[Optional local photo prompt model]
  Web --> Auth[Supabase Auth]
  Auth --> DB[Postgres policies and functions]
```

- **app.js / guide.js** handle routes, room artwork, progress, onboarding and Canvas exports. The illustrated map groups eight curated quest anchors into five areas. Percentages reflect those anchors, not all businesses in Berkeley.
- **field.js / prompt.js** fetch optional stops and compose photo challenges. The small model runs in a worker and scores a limited set of subjects and compositions. On supported browsers the built-in language model can write a prompt directly. First use of the worker can download roughly 100 MB.
- **account.js / circle.js / duets.js** handle email sign-in, private stamps, friend requests and paired submissions. Refresh Friends to check for updates.
- **sw.js** caches the website shell for repeat visits. Live listings, weather and account sync require connectivity.

## Run locally

From the repository root with Python 3 and Node 20 or newer, run

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local website](http://127.0.0.1:8000). No build step is required. The checked-in config connects to the hosted project. For isolated guest development, set both values in config.js to empty strings before opening the site.

### Set up an independent backend

1. Create a fresh Supabase project. Run [the web baseline](001_sidequest_web.sql) followed by [Double take](002_double_take.sql) in the SQL editor. These files are for a new database. The hosted project already has this schema.
2. Enable email links and configure the site URL and allowed redirects for the deployed path and local development.
3. Set the project URL and browser publishable key in config.js. Keep privileged keys out of the client.
4. Serve the root over HTTPS for location and offline support. The older Expo client and its supabase directory use a separate schema.

### Checks

```sh
node test.cjs
```

The Node suite runs the website scripts with simulated storage and account responses. It covers account separation, escaping, recommendations, friendship states, map completion, calendar boundaries and rewards. Run [the transaction-based privacy checks](privacy-test.sql) in an isolated test database after both migrations. The script rolls back its test records.

For a live smoke test use two independent browser profiles and two authorized inboxes. Verify email links, exchange friend codes, confirm a private stamp stays hidden, share it, then test the paired reveal before and after the second submission.

## Data and limits

[Berkeley park boundaries](https://data.cityofberkeley.info/resource/ixpz-824i.json) and [food inspection records](https://data.cityofberkeley.info/resource/izax-e46a.json) provide suggestions. Check opening hours, access and prices locally. Citywide [Open-Meteo](https://open-meteo.com/) conditions favor shorter stops during rain, heat or strong wind. Exact location stays in browser memory for local distance calculations.

Guest entries, preferences and bookmarks stay in browser storage. Signed-in stamps also sync to Postgres. Cached journals can persist on shared devices after sign-out. Photos are compressed before saving and browser storage limits still apply. The calendar follows the device’s local date.
