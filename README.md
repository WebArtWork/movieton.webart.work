# Movieton

Movieton is a mobile app that finds a movie from something you remember about it: a line, a short
clip or a described scene. Think of it as a music recognizer for movies. This repository holds the
marketing site and the static preview of the app screens. The app features themselves are not built
yet.

Live domain: `movieton.webart.work`

---

# Status

| Part | State |
| --- | --- |
| Landing page (`/`) | Done, English and Ukrainian |
| App screens (`/search`, `/shorts`, `/library`, `/profile`) | Static previews with sample data, no logic |
| Feedback panel | Works through our Firebase project once the setup below is done |
| Subtitle database, speech to text, matching, accounts, suggestions | Not started |

Everything that looks like a result, a saved movie or a suggestion in this repo is sample data.
Posters are gradients, not real artwork, and the film titles are illustrative.

---

# The idea

People often remember a movie without its title. They remember a line, a face or a scene on a
train. Movieton takes that fragment, compares it with movie subtitles and returns a short list of
films that could be the one.

Two rules shape the product:

- The user never gets a single guess. Movieton returns several possible movies, best match first,
  and the user picks the right one.
- The user can ask in the language they watched the film in, because the subtitle database is
  planned to cover many languages.

---

# How a search works

1. **Ask.** The user says a line, records or picks a short video clip, or types what they remember.
   A half remembered quote is enough.
2. **Get the words.** Voice and video are turned into text with the speech recognition that is
   built into the phone. Typed text skips this step.
3. **Search subtitles.** The text is compared with a database of movie subtitles in many languages.
4. **Rank.** Each possible movie gets a match score, and the list is ordered from the best fit down.
5. **Pick.** The user opens the right movie from the list, or saves it to watch later.

This flow is what the landing page describes, and the Search and Results screens preview it.

---

# Product areas

The bottom menu has three places. The profile is reached from the icon in the topbar.

| Screen | Route | Purpose |
| --- | --- | --- |
| Find a movie | `/search` | Search by voice, video or text, plus recent searches |
| Shorts | `/shorts` | A feed of YouTube trailers for the titles For you suggests, to swipe through, with like, save and share; trailers already seen are left out |
| Library | `/library` | Tabs: For you (suggestions from what you watched and liked), Want to watch, Watched, a calendar of followed shows, and Browse by genre |
| Profile | `/profile` | Account card with Google sign-in, counters, and the language and theme settings |

How the areas connect:

- A search result can be saved to Want to watch or marked watched, and both live in the Library. What you watch and like shapes the For you tab.
- A trailer in Shorts can be saved the same way. The Shorts feed follows For you, and titles you have
  seen there (kept on the device) or already have in the Library do not come back.

---

# Planned data and logic

These parts do not exist yet. This section records the intent so the design stays consistent.

**Subtitle database.** Subtitles for movies in many languages. The app starts with English and
Ukrainian and the database should grow to more languages. Matching should work on the line as the
user heard it, dubbed or subtitled.

**Matching.** Fuzzy by design. Users remember half a quote or only the situation, so exact string
matching is not enough. The output is a ranked list with a score per movie and the subtitle
language the match was found in.

**Speech to text.** Uses the native recognition on the device for voice and for the audio of a
clip. The server only sees the resulting text.

**Personalization.** Like, save and skip signals build the For you suggestions and shape the
Shorts feed.

**Accounts.** Google is the only way to sign in. Needed for the saved list, likes and suggestions. A guest can still search.

Open questions to settle before building:

- Where subtitles come from and under which license
- How scores are calculated and what counts as a match worth showing
- Shorts plays trailers from TMDB's YouTube links in YouTube's embedded player; whether covering
  that player with a swipe layer fits YouTube's terms is still to be confirmed
- Which platforms launch first (the app is a mobile app, platforms are not announced)
- What is stored for guests and for signed in users

---

# The website

Angular 22 with server side prerendering, Tailwind CSS 4 and SCSS. The build produces static HTML
in `dist/app/browser`, which is deployed as a static site.

## Commands

```
npm install
npm start          # dev server on http://localhost:4200
npm run build      # production prerender plus the SEO files
```

## Structure

```
src/app/
  layouts/topbar    logo, current page name, profile icon (sticky)
  layouts/footer    pinned rounded menu on every page; full footer on the landing page only
  pages/            landing, search, shorts, library (with For you), profile, not-found
  shared/           settings card (language and theme), sample movie data
src/i18n/           shared translations
src/i18n/landing/   landing page translations
src/data/company/   company.json: name, title, description, site URL
```

## Things worth knowing

**Translations.** Two languages: English (`en`, source text) and Ukrainian (`ua`). Each `.json` is a
list of strings, and the Ukrainian list has the same order and length as the English one. The
English text in a template is the key, so a changed sentence must be changed in both the template
and the JSON files. The landing page keeps its own bundle in `src/i18n/landing/` and loads it on
that page. Never use the em dash in any text.

**Language detection.** On a first visit the site picks English or Ukrainian from the browser
language (`uk` is mapped to `ua`), then from the timezone. A saved choice always wins. The same
rule is mirrored in the startup script in `src/index.html` so the loading screen covers the English
prerender. The language and theme controls are on the profile and sign pages, not in the topbar.

**Icons.** The Material Symbols font in `src/assets/fonts` is a small custom subset. An icon that is
not in it shows as a plain letter. Check the font before using a new icon name, and add the glyph
to the file first.

**Theme.** Dark is the default. Colors come from CSS variables in `src/styles/_theme.scss`.

**Prerender safety.** Browser only code must be guarded. Prerendered pages always contain the
English text, and translations apply in the browser.

**Sample data.** The preview pages read from `src/app/shared/sample-movies.ts`. Replace it when real
data exists.

## Find a movie (Wyzie and TMDB)

The Find a movie page works against real data.

- **One line** of dialogue goes to Wyzie `GET /quote`. **Two or more lines** (one per row) go to
  `POST /identify`, which scores the candidates. Voice input uses the browser's speech recognition
  (English or Ukrainian, following the app language) and fills the same text box.
- TMDB adds the poster, description and rating for each match (looked up by IMDb id).
- Recent searches are kept in the browser only. Video search shows as "Soon": it needs a paid Wyzie key.
- Code: `src/app/feature/search/movie-search.service.ts` and `src/app/pages/search/`.

Keys go in `src/environments/environment.prod.ts` (`wyzie.key`, `tmdb.key`). Both run in the browser,
so anyone can read them: use a free Wyzie key (sub.wyzie.io/redeem) and a TMDB key you can rotate.
`/identify` refuses browser-safe (`wyzie-pub-`) keys. Without a Wyzie key the page shows
"Search is not connected yet." Without a TMDB key results show without posters.

## Feedback, sign-in and Firebase

The project uses its own Firebase project, `movieton-app` (web config in
`src/environments/environment.prod.ts`; it is public by design).

- **Feedback.** `@wawjs/ngx-feedback` adds a panel on every page. The chat icon next to the profile
  icon in the topbar opens it, and so does `Alt+Shift+F`. Feedback is stored in Firestore under the
  project id `movieton`. File attachments and screenshots are off until storage is wired up
  (`upload` in `app.config.ts`). The panel text is English only for now.
- **Sign-in.** `AuthService` (`src/app/feature/auth`) signs in with Google only. A visitor starts
  as an anonymous user, which the feedback panel creates the first time someone writes. Signing in
  with Google links the Google account to that same user, so the id and the feedback written before
  stay. If the Google account already has an id from another device, the user switches to it and the
  old id is saved in `feedbackUserLinks/{newId}` so the old data can be attached to the account.
- **Rules.** `firestore.rules` holds the rules: the feedback rules from the package plus
  `feedbackUserLinks`. Deploy them with:

```
firebase login
npm run rules
```

One time setup in the Firebase console for `movieton-app`:

1. Create the Firestore database.
2. Authentication, Sign-in method: enable **Anonymous** and **Google**.
3. Authentication, Settings, Authorized domains: add `localhost` and `movieton.webart.work`.
4. To reply to feedback and mark messages used, add a document `feedbackTeam/{uid}` for each team
   account (any field, for example `name`). The uid is shown in Authentication, Users.

Without the deployed rules the panel shows "Something went wrong".

## Founder chats and administration

The landing page links to `/chat/denys` and `/chat/alina`. Conversations are private to the Firebase
user who opened them and administrators. A guest can resume chats in the same browser while their
anonymous Firebase session is retained. Linking a new Google identity preserves that UID. Switching
to an existing Google account uses that account's own conversations.

1. Deploy `firestore.rules` using `npm run rules`.
2. In Firebase AI Logic, enable the Gemini Developer API and enforce App Check for the web app.
   The public reCAPTCHA Enterprise site key and model name are in the environment configuration.
3. Sign in with the verified Google account `ceo@webart.work`. The app creates its own `admins/{uid}`
   entry and initializes missing `aiProfiles/denys` and `aiProfiles/alina` documents. Open the admin
   icon to access `/admin/conversations`.
4. To provision another administrator, create `admins/{uid}` in the Firebase console with
   `email` equal to the user's verified Google email and `active: true`. Set `active: false` to
   revoke an additional administrator. Edit the `aiProfiles` documents to configure assistant biographies,
   expertise, communication styles and instructions.
5. For local `npm start`, use localhost and register the App Check debug token printed in the browser
   console under App Check, Manage debug tokens. Keep debug tokens out of source control.

The Spark-compatible implementation calls AI Logic from the user's browser. Replies are persisted
with a Firestore transaction, and an administrator can invalidate an in-flight reply by taking over.
The browser must remain open or reopen the conversation for AI processing to complete. Client-generated
AI messages are untrusted content, including messages labeled as AI. Firestore checks identity,
ownership, message sequencing and status transitions, but cannot attest to a model's actual output.

## Deployment

GitHub Actions builds the app and pushes `dist/app/browser` to `gh-pages`, with the `CNAME` file for
the custom domain. The workflow is `.github/workflows/deploy.yml`.

## Code style

Tabs, single quotes, 100 character lines (`.editorconfig`, `.prettierrc`). Standalone components,
signals for state, Signal Forms for forms, Tailwind first and SCSS only where Tailwind does not fit.
More detail for contributors and AI tools is in `AGENTS.md`.
