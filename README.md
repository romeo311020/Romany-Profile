# ENG. ROMANY GARGES — Portfolio v2

Arabic-first, responsive multi-page portfolio with a black, white, and silver visual identity using plain HTML, CSS, and JavaScript.

## Pages
- `index.html` — home
- `projects.html` — project cards and category filters
- `services.html` — services and service-request shortcuts
- `contact.html` — WhatsApp, Instagram, email, GitHub and email-draft form

## Upload to the existing GitHub repository
Upload the files in this folder to the **root** of `romany-garges-portfolio`, replacing `index.html`, `style.css`, `script.js`, and `README.md` when GitHub asks. Add the three new HTML pages. Keep the existing `profile.jpg` in the repository root; the home page reads it from `profile.jpg`.

## Before publishing
1. Replace the Instagram link in `contact.html` with your real profile URL.
2. Replace the WhatsApp URL with your full international phone number (Egypt: country code 20, without the leading 0), for example `https://wa.me/201XXXXXXXXX`.
3. Review project descriptions and links so they accurately describe your current work.
4. This contact form opens an email draft using `mailto:`; it does not send or store messages on a server.
5. The language button currently switches navigation direction and labels, but the detailed page copy is Arabic-first. Full translation of all page content can be added in the next pass.

## Publish
GitHub repository → Settings → Pages → Deploy from a branch → `main` → `/(root)` → Save.


## Current repository notes
- The home page profile image path is set to `assets/profile.jpg`, matching the existing repository structure shown by the user.
- Before publishing, replace `201XXXXXXXXX` in `contact.html` with the real WhatsApp number in international format and replace `REPLACE_WITH_YOUR_USERNAME` with the real Instagram username.
- This package uses a monochrome black, white, and silver palette; it does not intentionally reuse the reference site's colors.


## Version 3 updates
- Responsive mobile refinements and viewport configured to discourage pinch zoom (some browsers/accessibility settings may override this).
- Contact form opens WhatsApp with a prefilled message using Egypt international number `201027675035`.
- Instagram link points to `kerolles_ayad`.
- EDUVO features app-download, GitHub Pages, and Vercel links and a featured label.
- Added Mina Diad math platform and Masarak educational platform (marked under maintenance).
- Keep `assets/profile.jpg` in place.

## Supabase projects dashboard
1. Create a Supabase project and open **SQL Editor**. Run the contents of `supabase.sql` to create the projects table, security policies, seed the five existing projects, and add three entries clearly marked as unbuilt concepts.
2. In **Authentication → Users**, create an administrator user with email and password. Copy that user's UUID and run the membership insert at the bottom of `supabase.sql`, replacing the placeholder UUID.
3. Copy the project's URL and public anon key from **Project Settings → API** into `supabase-config.js`. The anon key is intended for browser use; never put a `service_role` key in this file.
4. Publish the folder over HTTPS or run it through a local web server. Open `admin.html` and sign in to add, edit, publish, or remove projects.

Row-level security allows visitors to read published projects and only listed administrators to change project data. When Supabase is configured, its published projects replace the static project cards on the home and projects pages. Without configuration, the existing static cards remain available.


## Password recovery
- In Supabase Authentication → URL Configuration, set Site URL to `https://romany-profile.vercel.app` and allow `https://romany-profile.vercel.app/**` in Redirect URLs.
- The admin login page includes a “نسيت كلمة المرور؟” action. It sends recovery links back to `admin.html?reset-password=1`, where the admin can set a new password.
- Use the newest recovery email link only once. Supabase's built-in email service has low sending limits; if the project reaches its email rate limit, wait for the limit window to reset or configure custom SMTP under Supabase Authentication → SMTP Settings.
