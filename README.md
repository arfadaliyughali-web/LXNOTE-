# LXNOTE — by LXPHERE Technology

LXNOTE is an AI-powered lecture and meeting companion for students.

## Current frontend foundation
- Responsive student dashboard and navigation.
- Lecture recording using browser microphone and MediaRecorder.
- Audio upload and playback.
- Lecture library, AI notes, AI tutor and meeting-account sections.
- Email sign-in and create-account interface for a local demonstration.
- Google and Microsoft sign-in buttons are placeholders pending OAuth configuration.

## Not production-ready yet
The local demo account is not secure production authentication. Browser recordings are not cloud-backed and may be lost when the browser session ends unless downloaded. Transcription, speaker diarization, AI summaries, tutor answers, and meeting-service integrations are not connected.

## Production architecture
1. Supabase Auth for secure email/password, Google OAuth and Microsoft OAuth.
2. Supabase Postgres for profiles, courses, meeting metadata, transcripts and notes.
3. Private Supabase Storage for audio and generated documents.
4. Supabase Edge Functions as an authenticated AI gateway.
5. Speech-to-text service for timestamps and speaker diarization.
6. AI providers such as Gemini, Groq and OpenRouter for summaries, study guides, quizzes and lecture Q&A.
7. Google Meet API, Microsoft Graph/Teams and Zoom integrations using each provider's approved OAuth scopes and APIs.
8. A consent-based desktop companion may be required for supported system-audio capture and screenshot/slide extraction.

## Security
Never place API keys, Supabase service-role keys, OAuth client secrets or private tokens in browser JavaScript or public GitHub files. Store secrets only in the server-side backend. Recording must be visible and consent-based.

## Roadmap
- [x] Build responsive frontend foundation.
- [x] Add browser microphone recording and audio upload.
- [x] Add local demo sign-in and registration interface.
- [ ] Configure Supabase Auth and real user accounts.
- [ ] Configure Google and Microsoft OAuth.
- [ ] Add private cloud storage and persistent lecture library.
- [ ] Add transcription, timestamps and speaker identification.
- [ ] Add AI summaries, notes, tutor and quizzes.
- [ ] Add authorised Google Meet, Teams and Zoom integrations.
- [ ] Add consent-based companion capture and slide extraction.
- [ ] Test security, accessibility and mobile performance.

The current demo account flow is only for interface testing. Do not use it to store real passwords or sensitive information.
