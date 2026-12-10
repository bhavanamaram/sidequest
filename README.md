# Sidequest Berkeley

Find a small outing within your spending cap, record what you saw, and swap discoveries with friends. The project includes a native Expo client, a Supabase backend, and a standalone Berkeley field guide.

## Native iOS and Android

From a computer with Node 20.19.4+ and npm, install the native dependencies:

```sh
cd native
npm install
cp .env.example .env
```

Create a Supabase project with email/password authentication enabled. From the repository root, use the Supabase CLI to link the project and apply the database migration:

```sh
supabase init
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase secrets set GOOGLE_PLACES_KEY=YOUR_PLACES_KEY OPENAI_API_KEY=YOUR_OPENAI_KEY
supabase functions deploy mission
```

Use a Google Cloud key with Places API (New) and billing enabled. Restrict it to that API. The mission function queries current nearby place records and excludes places explicitly reported closed. The model selects from those records and writes a mission. Time and budget are user allowances, not verified trip estimates. Provider usage can incur charges.

In native/.env, set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to the project's URL and public anon key. Keep the AI and Places keys in function secrets. Use a Supabase project configured for the JWT verification mode supported by your deployed function.

Run npm start from native, then open a compatible Expo SDK 54 development client. For local native builds use npm run ios with full Xcode installed, or npm run android with Android Studio and an emulator or attached device.

Create an account, confirm the email if prompted, and pick a handle. Draw a mission under Today. The app requests foreground location and falls back to downtown Berkeley when permission is declined. Record a private note or add a photo and choose the Friends audience. Connect two accounts by handle and accept the request to see shared recaps. Pull fresh results with Refresh feed.

## Browser field guide

Open index.html in a browser, or run python3 -m http.server 8000 at the repository root and visit http://localhost:8000. Today, Explore, Friends, Journal, and Profile have distinct routes. This edition uses six illustrated Berkeley outings and local storage, and works without service accounts. The native client handles cloud missions and the account-based feed.

## Source layout

- native/ — Expo app and mobile configuration
- supabase/migrations/ — profiles, friend requests, recaps, private photo storage and access policies
- supabase/functions/mission/ — authenticated live venue lookup and AI generation
- index.html, style.css, places.js, art.js, app.js — local field guide

## Release status

The native source and backend require configuration and device testing before distribution. No store binaries or hosted backend are included.
