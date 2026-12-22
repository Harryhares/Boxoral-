# BOXORAL — Campus Issue Reporting

A responsive React web application for campus issue reporting and suggestions. This is **not** a school management system. It does not manage enrolment, fees, academic records, exams, grades, or timetables.

## Included in this starter

- Reporter and administrator dashboard views.
- Issue and suggestion submission forms.
- Report search, type/status filters, detail view, assignment and status updates.
- Institution-scoped demonstration data for University of Buea and Landmark University.
- Local browser persistence for demo submissions.
- Supabase client configuration and a tenant-aware SQL schema with Row Level Security (RLS) policies.
- Responsive navigation and layout for desktop and mobile.

## Requirements

- Node.js 20.19+ or 22.12+ (Node 22 LTS recommended).
- npm 10+.
- Windows, macOS or Linux.

Docker is not used.

## 1. Install and run

Open PowerShell in the `boxoral-web` project folder:

```powershell
node -v
npm -v
npm install
npm run dev
```

Vite will print a local address, usually `http://localhost:5173`. Open that address in your browser. Keep the terminal open while developing.

## 2. Verify the application

Run these commands from the project folder:

```powershell
npm run typecheck
npm run build
npm run preview
```

- `typecheck` checks TypeScript without producing a build.
- `build` creates the production bundle in `dist/`.
- `preview` serves the production bundle locally (normally at `http://localhost:4173`).

A successful build should finish without TypeScript or Vite errors.

## 3. Test the main workflows

1. Open the Overview page and inspect the dashboard cards and recent reports.
2. Select **Report an issue**. Complete the title, category, location and description, then submit.
3. Open **All reports**. Search for the report and test the status and type filters.
4. Open a report. In Administrator view, change its status and assign it to a team.
5. Switch to Reporter view and confirm that administrator-only update controls are not shown.
6. Submit a suggestion and open the Suggestions page.
7. Switch the workspace institution from University of Buea to Landmark University. The seeded records shown should belong only to that institution.
8. Refresh the browser. Local demo submissions should remain because they are stored in browser local storage.
9. Resize the browser to a phone width and test the navigation menu and forms.

## 4. Logo assets

- `public/logos/boxoral-mark.png` — compact mark used in the sidebar and favicon.
- `public/logos/boxoral-horizontal.png` — horizontal brand lockup asset for future login and public landing pages.

If you replace a logo, keep the same filenames or update the references in `src/App.tsx` and `index.html`.

## 5. Supabase connection (optional; not required for local preview)

The app currently uses local demonstration data. To prepare a Supabase project:

1. Create a Supabase project.
2. Copy `.env.example` to `.env`.
3. Add your project URL and **publishable/anon client key** to `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. In the Supabase SQL editor, review and run `supabase/schema.sql`.
5. Create institution rows and user profile rows. Each profile must have exactly one `institution_id` and a role (`reporter`, `staff`, or `admin`).
6. Enable and test Supabase Auth before connecting live user workflows.
7. Restart Vite after changing `.env`.

Never put a Supabase service-role key in a `VITE_` variable or in frontend code. The service-role key bypasses RLS and must remain server-side.

### Important security boundary

The current UI's institution filter and local demo records are for demonstration only; they are not a security boundary. Production tenant isolation must be enforced by Supabase RLS and verified using separate authenticated accounts from separate institutions. Do not deploy this as a live multi-school service until authentication, profile provisioning, RLS tests, storage policies (if attachments are added), and server-side role enforcement are complete.

## 6. Current limitations

- No real authentication or password reset flow yet.
- No live database writes; Supabase is configured as a client foundation only.
- No email/SMS notifications or file attachments.
- The demo role switch is for previewing the interface, not access control.
- The demo institution selector is for testing tenant-separated sample data, not a production institution switcher.

## 7. Authentication preview

The authentication routes are `/login`, `/signup`, and `/forgot-password`.

Development-only mock accounts:

| Role | Institution | Email | Password |
|---|---|---|---|
| Administrator | University of Buea | `ub.admin@boxoral.demo` | `Admin123!` |
| Reporter | University of Buea | `ub.reporter@boxoral.demo` | `Reporter123!` |
| Administrator | Landmark University | `landmark.admin@boxoral.demo` | `Admin123!` |
| Reporter | Landmark University | `landmark.reporter@boxoral.demo` | `Reporter123!` |

Public signup always creates a Reporter. Institution membership is fixed in the mock session and cannot be changed by an authenticated user.

This is frontend demonstration authentication only. Password recovery is simulated, passwords are not production credentials, and real authorization must be implemented by a server/authentication provider.

## 8. Role-based dashboards

Administrator routes are `/admin/dashboard/*` and include overview, reports, suggestions, teams, activity, and institution settings.

Reporter routes are `/reporter/dashboard/*` and include overview, issue submission, personal reports, personal suggestions, and notifications.

Institution and reporter filtering is centralized in `src/dashboard/dashboard.service.ts`. Mock updates are persisted in browser local storage, but this remains demonstration-only and not a production tenant-security boundary.

## Project structure

```text
boxoral-web/
  public/logos/       Brand assets
  src/lib/            Types, demo data and Supabase client
  src/App.tsx          Main application and interactions
  src/styles.css       Responsive UI styles
  supabase/schema.sql  Multi-tenant database schema and RLS policies
  .env.example         Optional Supabase configuration
```
