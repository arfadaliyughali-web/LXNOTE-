# LXNOTE backend — Firebase

We are using **Firebase** as the first backend for LXNOTE instead of creating another Supabase project. Firebase covers the core requirements in one service: Authentication, Firestore database, Cloud Storage and Cloud Functions. Elasticsearch is not selected as the primary backend because it is a search/analytics engine, not a complete student account + relational/document database + file storage platform.

## Create the project

1. Open https://console.firebase.google.com/
2. Choose **Add project** and name it **LXNOTE**.
3. Google Analytics is optional; turn it off for the first development build if you want fewer setup steps.
4. In Build → Authentication → Get started, enable **Email/Password** and **Google** providers.
5. In Build → Firestore Database, create a database in a region near your users where available. Choose production mode.
6. In Build → Storage, get started and select a nearby supported region.
7. In Project settings → General → Your apps, register a Web app named LXNOTE and copy its Firebase web configuration.
8. Publish the included `firestore.rules` and `storage.rules` using Firebase Console or Firebase CLI.

## Important security

- Firebase web config is designed to be included in a browser app; it is not a server secret.
- Never put service-account JSON, Admin SDK credentials, private API keys, or AI provider secrets in GitHub/browser JavaScript.
- The included rules isolate each student's records under their authenticated UID and make data private by default.
- Configure authorized domains for the GitHub Pages domain before testing Google sign-in.
- Do not use the local demo sign-in for real passwords or sensitive student information.

## Planned data model

- `users/{uid}`: display name, email, preferences, createdAt.
- `users/{uid}/lectures/{lectureId}`: title, course, status, storagePath, duration, createdAt.
- `users/{uid}/lectures/{lectureId}/transcriptSegments/{segmentId}`: text, startMs, endMs, speaker.
- `users/{uid}/notes/{noteId}`: lectureId, title, content, updatedAt.

Audio files live in private Storage at `users/{uid}/lectures/{fileName}`.

## Build sequence

1. Firebase project and providers.
2. Connect real sign-up/sign-in and Google OAuth.
3. Save lecture metadata to Firestore and audio to private Storage.
4. Add server-side transcription and speaker diarization.
5. Add AI summaries, revision notes, quizzes and lecture Q&A through Cloud Functions.
6. Add authorised Google Meet, Microsoft Teams and Zoom workflows.

## Cost note

Firebase has no charge to create an account, but individual services have plan, quota, region and billing requirements. Check current pricing before enabling paid services or adding a billing account. Recording/transcription workloads can generate usage costs.
