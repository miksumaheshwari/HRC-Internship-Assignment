# Intern 1 Admin and Dashboard Demo

A simple React + Vite practice app for the Intern 1 Admin/Dashboard part of the wider hotel, restaurant, and cafe portal. It includes login, registration, forgot-password, shared navigation, a KPI dashboard with a CSS chart, staff management, and Admin, Manager, Receptionist, and Waiter views. It is not the complete multi-team portal.

## Start the app

1. Extract this folder and open `intern1-demo-app` in VS Code.
2. Open **Terminal -> New Terminal**. The terminal path should end in `intern1-demo-app` (the folder containing this file).
3. Run these commands one at a time:

   ```powershell
   npm.cmd install
   npm.cmd run dev
   ```

4. Open the `Local:` address printed by Vite in your browser.

## How the demo works

- Register a sample profile with a name, email, password, and demo role. The first profile is Admin only if no Admin exists; later public signups can choose Receptionist or Waiter.
- Login checks that profile in this browser. The header shows the saved name, email, and role. Use Log out to return to the login screen.
- The assigned role controls which demo pages appear in the sidebar. Admin or Manager assigns or changes account roles in Staff management. Public registration cannot create Admin or Manager profiles.
- Staff records can be added, edited in a popup, deleted, and searched. Admin and Manager views can also change the saved role for registered demo accounts from Staff management. They can edit a login profile's name/email, set a new password, or delete that demo profile there.
- Dashboard KPIs, weekly sales chart, orders, and reports use sample JSON data. Sales editing and sales-history screens are not included.
- Dashboard metrics, sample staff, and role configuration are stored as JSON files under `src/data/`.
- The Orders page has a sample searchable menu, category and availability filters, a quantity cart, rupee totals, and a KOT board. Orders move through New → Preparing → Ready → Served and are saved in this browser under `dineflow-demo-orders-v1`.
- **Manage menu** on Orders / KOT opens controls to add items, edit prices, and delete items. These changes are saved in this browser under `dineflow-demo-menu-v1`; existing cart lines and orders keep their saved prices.
- Tables & rooms uses `src/data/locationsData.json` for sample locations and stores availability in `dineflow-demo-locations-v1`. The order form offers available locations and marks the selected one occupied when creating an order.
- Billing reads the same saved orders and lets a staff member mark a demo bill as billed. It does not calculate tax, create a legal invoice, or take/process payments.
- Forgot-password only explains the demo limitation; it does not send an email or change a password.

## Where data is stored

Profile, staff, menu, orders, and location records are saved in this browser's `localStorage` for the app's local address (origin), under keys `dineflow-demo-users-v2`, `dineflow-demo-staff-v2`, `dineflow-demo-menu-v1`, `dineflow-demo-orders-v1`, and `dineflow-demo-locations-v1`. The active login email is kept in `sessionStorage` for the current browser tab session. This data is on this device/browser; it is not in the project folder, not uploaded to a server, and not shared across devices. Clearing browser site data removes it. A different local port, such as `5174` instead of `5173`, is a different origin and has separate local storage.

In Edge, you can inspect it with **F12 -> Application -> Local Storage -> the localhost address**.

## Order workflow check

1. Sign in as Admin, Manager, or Receptionist and open **Tables & rooms**. Confirm sample tables and rooms show Available.
2. Open **Orders / KOT**.
3. Search for a dish, choose a category, and switch between available-only and all menu items.
4. Add a dish, increase/decrease its quantity, and check that the rupee total changes.
5. Choose an available table or room and create the order. Confirm the selected location changes to Occupied in Tables & rooms.
6. Confirm the ticket appears in Kitchen order tickets; advance it through Preparing, Ready, and Served.
7. Open **Billing**, verify the same order and total appear, then mark its bill as billed.
8. Refresh the app and confirm the order, KOT status, bill status, and location availability remain saved in this browser.

Run `npm test` to check menu search/filter rules, quantity totals, location reservation, order persistence, KOT status transitions, and billing persistence. Run `npm run build` to verify the production bundle. The browser checklist above remains useful for checking the screens and navigation manually.

## Suggested 14-day team plan

| Days | Work |
| --- | --- |
| 1-2 | Agree requirements, confirm the shared repo and app structure |
| 3-4 | Login, registration, and forgot-password screens |
| 5-6 | Shared routing, sidebar, navbar, and reusable layout |
| 7-8 | Dashboard KPIs and charts using JSON sample data |
| 9-10 | Staff management list and add/edit form |
| 11-12 | Role views and agreed page permissions |
| 13 | Responsive pass across phone, tablet, and desktop |
| 14 | Run the build, manually review routes/forms/roles, fix issues, and submit for review |

This schedule is a suggested split; follow the mentor's dates and team assignments.

## Security limits

- Passwords are not stored as plain text; the demo stores a salted PBKDF2 hash locally. Since the browser and its storage are controlled by the user, this is not real secure authentication.
- Role checks run in frontend code and can be changed or bypassed. A real app must verify identity and permissions on a backend.
- The login and role route guards redirect users who are not allowed to open a page, but the browser address bar itself cannot be locked by a website. A URL is not a security boundary.
- Registration checks the name, email, password length, and permitted demo role before saving.
- Use only made-up demo names, emails, and passwords. Do not reuse personal passwords or enter real staff data.
- In this local demo, the first registered profile is assigned Admin only if an Admin does not already exist, so the demo can be managed. Later signups can create Receptionist or Waiter profiles; only Admin or Manager can assign Admin or Manager roles from Staff management. The last Admin cannot be demoted or deleted. This client-side bootstrap and role checking are for demo use only; a real app must assign and enforce roles on the backend.
- Profiles that the older demo automatically marked as Waiter are moved to Unassigned once, so an Admin or Manager can assign their role intentionally.
- The Vite development and preview servers send a Content Security Policy and common browser security headers. Configure equivalent headers on the actual hosting service before deployment; Vite settings do not automatically configure every production host.
- Before copying code into the shared internship repository, follow your mentor/team's agreed routes, data fields, styling, storage helper, and permission map.
