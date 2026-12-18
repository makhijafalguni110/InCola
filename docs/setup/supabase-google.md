# Connect NestIt to Supabase and Google sign-in

Time: about 30 minutes. Cost: free. Until you do this, NestIt runs in **demo mode** (fake sign-in, data stored only in your own browser).

## A. Create the Supabase project
1. Go to https://supabase.com and sign up (GitHub or email).
2. Click **New project**. Name it `nestit`, pick a strong database password (save it somewhere safe), choose the region closest to India (Mumbai / ap-south-1), and pick the **Free** plan.
3. Wait about 2 minutes until the project dashboard opens.

## B. Create the tables
4. In the left menu click **SQL Editor** -> **New query**.
5. Open the file `supabase/migrations/0001_init.sql` from this repo, copy everything, paste it into the editor, and click **Run**. You should see "Success. No rows returned".
6. Click **Table Editor**: you should now see `profiles` and `lifestyle_answers`.

## C. Create the Google sign-in key
7. Go to https://console.cloud.google.com and sign in. Create a new project (top bar -> New Project -> name it `NestIt`).
8. Search for **OAuth consent screen** -> choose **External** -> fill in app name `NestIt`, your support email, and developer email -> Save. Under Scopes keep the defaults (email, profile, openid). Add yourself as a test user while testing.
9. Go to **Credentials** -> **Create credentials** -> **OAuth client ID** -> Application type **Web application**.
10. Back in Supabase: **Authentication** -> **Providers** -> **Google**. Copy the **Callback URL** shown there (looks like `https://xxxx.supabase.co/auth/v1/callback`).
11. In Google, under **Authorized redirect URIs**, paste that Callback URL. Click **Create**. Copy the **Client ID** and **Client secret**.
12. In Supabase, on the Google provider page, switch it **Enabled**, paste the Client ID and Client secret, and **Save**.

## D. Tell Supabase where the site lives
13. In Supabase: **Authentication** -> **URL Configuration**.
14. Set **Site URL** to `http://localhost:3000` for now (change to your real domain at launch).
15. Under **Redirect URLs** add `http://localhost:3000/auth/callback` (and later `https://your-domain/auth/callback`). Save.

## E. Put the keys in the app
16. In Supabase: **Project Settings** -> **API**. Copy the **Project URL** and the **anon public** key. (Never use or share the `service_role` key.)
17. In the repo folder, copy `.env.example` to a new file named `.env.local` and fill:
    ```
    NEXT_PUBLIC_SUPABASE_URL=<Project URL>
    NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon public key>
    ```
18. Restart the app (`npm run dev`). Sign in with Google; your first sign-in should take you to onboarding.

## Notes
- **Consent (DPDP Act 2023):** every profile stores `consent_at`, the moment the user agreed to how we use their data. The sign-up form must not save a profile without it; the database refuses a profile with no consent time.
- **Phone verification is a demo for now** (code `123456`). Real SMS in India needs DLT registration before launch.
- Every table has Row Level Security: users can only read and edit their own rows.
