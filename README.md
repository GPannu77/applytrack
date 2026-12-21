# ApplyTrack

ApplyTrack is a local job application tracker with a React interface and a Flask API backed by MySQL. It keeps application details, statuses, and follow-up dates together.

## Screenshots

![Desktop dashboard](docs/screenshots/dashboard.png.png)

Desktop dashboard and application list.

![Add application form](docs/screenshots/add-application.png.png)

The form for adding an application.

![Search and filter controls](docs/screenshots/search-filter.png.png)

Search and status filters for the application list.

![Mobile application view](docs/screenshots/mobile.png.png)

The responsive card view on a phone.

## Features

- Add, edit, and delete applications.
- Change Applied, Interview, Offer, or Rejected directly from the table.
- View dashboard totals and a status breakdown bar.
- Search by company or job title, filter by status, and sort by application date.
- See Overdue and Due soon badges for Applied and Interview follow-ups.
- Use a card view on phones, with validation and loading, empty, and error states.

## Tech stack

| Layer | Technology | Version or range |
| --- | --- | --- |
| Frontend | React, React DOM, plain CSS | ^19.3.1 |
| Frontend tooling | Vite, React plugin, Oxlint | ^8.4.3, ^6.3.1, ^1.97.0 |
| Backend | Python, Flask | Python 3.10+, Flask 3.1.3 |
| Database connection | mysql-connector-python, python-dotenv | 26.10.0, 1.2.4 |
| Database | MySQL | 8.0 or newer, developed on 8.0.x |

Vite requires Node.js 20.19+ on the 20.x line or 22.12+ on newer supported lines.

## How it works

React requests application data from the Flask JSON API. Flask reads and writes records in MySQL.

```text
React -> Vite dev proxy (/api) -> Flask -> MySQL
```

The development proxy lets the browser use the same origin for pages and API requests, so a separate CORS setup is unnecessary.

```text
applytrack/
  README.md
  .gitignore
  backend/
    .env.example
    app.py
    config.py
    db.py
    requirements.txt
    validators.py
    routes/
      __init__.py
      applications.py
      dashboard.py
  database/
    schema.sql
    seed.sql
  docs/
    screenshots/
      add-application.png.png
      dashboard.png.png
      mobile.png.png
      search-filter.png.png
  frontend/
    package.json
    package-lock.json
    vite.config.js
    index.html
    public/
      favicon.svg
    src/
      App.jsx
      api.js
      constants.js
      main.jsx
      components/
      styles/
        main.css
      utils/
        dates.js
```

## Getting started

Prerequisites are Git, Python 3.10+, Node.js as described above, and MySQL Server 8.0 or newer.

### 1. Clone the repository

Replace the repository URL with the URL of your checkout.

```powershell
git clone <repository-url> applytrack
cd applytrack
```

### 2. Set up the database

From the project root, open the MySQL command line.

```powershell
mysql -u root -p
```

At the MySQL prompt, run the schema. The optional seed inserts sample records and should be run once on an empty table.

```sql
source database/schema.sql;
source database/seed.sql;
```

Exit MySQL when finished. Use an existing MySQL account with access to the ApplyTrack database for the backend settings below.

### 3. Start the backend

From the project root, create and activate the virtual environment, then install the requirements.

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `.env` and fill in `DB_USER` and `DB_PASSWORD` for your MySQL account. Adjust the host, port, or database name if your local setup differs.

```powershell
python app.py
```

Check `http://127.0.0.1:5000/api/health` for the database connection status.

### 4. Start the frontend

In a second terminal, from the project root, run the following commands.

```powershell
cd frontend
npm install
npm run dev
```

Open the address printed by Vite, usually `http://localhost:5173`.

On macOS or Linux, activate the environment with `source venv/bin/activate`, use `cp .env.example .env`, and use `python3` if needed.

### Common problems

- If MySQL cannot find a source file, open its command line from the project root.
- If Python reports `No module named mysql`, activate the backend virtual environment and install the requirements there.
- If the database password in `.env` is incorrect, correct it and restart Flask.
- The interface needs both the Vite and Flask development servers running.

## API reference

| Method | Path | Purpose | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | Check database connection | 200 | 503 |
| GET | `/api/dashboard` | Get totals by status | 200 | 500 |
| GET | `/api/applications` | List applications | 200 | 400, 500 |
| GET | `/api/applications/<id>` | Get one application | 200 | 404, 500 |
| POST | `/api/applications` | Create an application | 201 | 400, 413, 500 |
| PUT | `/api/applications/<id>` | Replace editable fields | 200 | 400, 404, 413, 500 |
| PATCH | `/api/applications/<id>/status` | Change status | 200 | 400, 404, 413, 500 |
| DELETE | `/api/applications/<id>` | Delete an application | 204 | 404, 500 |

The list endpoint accepts `search` for company or job title, `status` for one of the four statuses, and `sort` for `newest` or `oldest` by application date. Search is limited to 100 characters.

- Request bodies and responses use JSON, except the empty 204 response.
- Calendar dates use `YYYY-MM-DD`.
- Validation failures return 400 with field messages when applicable.
- The backend passes SQL values as parameters.

## Design decisions

- Plain SQL keeps the database operations visible without an ORM.
- A single table holds the application records.
- Search, filtering, and sorting run in SQL.
- The dashboard endpoint counts all records independently of list filters.
- Follow-up badges use the browser's local calendar date.
- Server validation is authoritative. The form checks required fields before submitting.

## Security notes and limitations

The project has no authentication and is intended for local use. Flask debug mode is enabled for local development. The example environment file is tracked, and `.env` is ignored by Git.

### Possible next steps

Authentication, pagination, automated tests, and deployment remain outside the current MVP.

## Project status

MVP complete.
