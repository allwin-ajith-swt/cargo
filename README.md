# Velaan Cargo Driver App — Clickable Local Prototype

A local, runnable, `localStorage`-persisted demo of the **Velaan Cargo Driver / Fleet-Owner App**.

## Run Locally

```bash
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

To test on a phone over the same Wi-Fi:

```bash
npm run dev:lan
```

## Demo Controls

- Click the floating **Demo** button (bottom-right) to jump to any Home, Vehicle, or Maintenance state, switch **English / தமிழ்**, or **Reset demo data**.
- Append `?present=1` to the URL to hide the Demo button during presentations.
- All data is persisted in `localStorage` under `velaan-driver-demo-v1`.

## Folder Structure

- `src/store/` — Zustand store with `localStorage` persistence & seed data
- `src/i18n/` — English & Tamil translations
- `src/components/` — `PhoneShell`, `BottomSheet`, `Toggle`, `Pill`
- `src/screens/home/` — `HomeDashboard`, `RequestDetail`
- `src/screens/vehicle/` — `MyVehicleScreen`, `MaintenanceLogScreen`, `MaintenanceFormScreen`, `EditVehicleScreen`
- `src/screens/trips/` — `MyTripsScreen`, `CreateTripScreen`
- `src/screens/loyalty/` — `LoyaltyScreen`
- `src/screens/profile/` — `ProfileScreen`
