# Google Sheets + Apps Script Setup (Free Backend)

This backend writes both forms to one Google Spreadsheet and sends email notifications plus submitter auto-replies through Gmail at zero cost.

## 1. Create the Google Sheet
1. Sign in to Google Sheets with `ruprajtech@gmail.com`.
2. Create a new blank spreadsheet named `Rupraj — Website Forms`.

## 2. Add the Apps Script
1. Inside the spreadsheet, open **Extensions → Apps Script** (or open `https://script.google.com` and click **New project**).
2. Delete the starter code in `Code.gs`.
3. Paste the full contents of `apps-script/Code.gs` from this repository.
4. **If you created the project manually at `script.google.com`:** copy the Spreadsheet ID from your Google Sheet address bar (`https://docs.google.com/spreadsheets/d/THIS_PART_IS_THE_ID/edit`) and paste it into `var SPREADSHEET_ID = '';` at the top of `Code.gs`.
5. Click **Save**.

## 3. Create the tabs and headers
1. In the Apps Script toolbar dropdown, select `setup`.
2. Click **Run**.
3. Approve the permission dialog (**Review permissions → choose `ruprajtech@gmail.com` → Advanced → Go to project (unsafe) → Allow**).
4. Return to the spreadsheet and confirm two tabs now exist:
   - `Project inquiries`
   - `Careers`

## 4. Deploy as a Web App
1. Click **Deploy → New deployment**.
2. Click the gear icon beside **Select type** and choose **Web app**.
3. Set:
   - **Description:** `Rupraj website forms v1`
   - **Execute as:** `Me (ruprajtech@gmail.com)`
   - **Who has access:** `Anyone`
4. Click **Deploy**.
5. Copy the Web App URL (ends in `/exec`).

## 5. Connect the website
1. Open `src/assets/js/config.js`.
2. Paste the `/exec` URL into `GAS_ENDPOINT`.
3. Run `node build.mjs` and redeploy `dist/` to Cloudflare Pages.

## 6. Test both forms
1. Submit a test enquiry from `/contact/` — confirm a new row appears in `Project inquiries`, an email arrives at `ruprajtech@gmail.com`, and the submitter receives the auto-reply.
2. Submit a test profile from `/careers/` — confirm a new row appears in `Careers`, an email arrives at `ruprajtech@gmail.com`, and the submitter receives the auto-reply.
3. With JavaScript disabled in browser dev tools, submit once more and confirm the confirmation page opens in a new tab.
4. Delete your test rows afterwards.

## Updating the script later
When editing `Code.gs`, go to **Deploy → Manage deployments → Edit → Version: New version → Deploy** so the existing `/exec` URL stays the same.
