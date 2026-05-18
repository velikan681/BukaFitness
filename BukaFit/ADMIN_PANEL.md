# BukaFit Admin Panel

The admin panel is a static demo CRM for site requests.

## How to open

Run the project through a local server:

```powershell
cd "d:\project\фитнес\BukaFit"
python -m http.server 8000
```

Open:

```text
http://localhost:8000/admin.html
```

Demo PIN:

```text
2026
```

## How requests are stored

Requests are saved in browser `localStorage` under:

```text
bukafit_requests
```

This means:

- Requests are visible in the same browser and same local site address.
- This is suitable for a diploma/demo project.
- For real business use, replace `localStorage` with backend, Supabase, Firebase, or another database.

## Admin features

- View all requests
- Search by name, phone, email, goal, message
- Filter by form type
- Filter by status
- Change request status
- Open client details
- Call or email client
- Export CSV
- Add demo request
- Clear all requests
