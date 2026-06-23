# Quick PostgreSQL Integration Guide

Follow these 5 steps to connect your backend to PostgreSQL.

## Step 1: Install PostgreSQL

### Windows - Using Installer
1. Download: https://www.postgresql.org/download/windows/
2. Run installer
3. Set password for `postgres` user (remember this!)
4. Keep default port: `5432`
5. Finish installation

### Windows - Using Chocolatey
```powershell
choco install postgresql
```

### macOS - Using Homebrew
```bash
brew install postgresql
brew services start postgresql
```

### Docker (Any OS)
```bash
docker run --name postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=callohm_db -p 5432:5432 -d postgres
```

## Step 2: Verify PostgreSQL is Running

```bash
psql -U postgres -c "SELECT version();"
```

You should see PostgreSQL version info.

## Step 3: Install Node Dependencies

```bash
cd backend
npm install
```

This installs the `pg` package needed for database connection.

## Step 4: Configure Environment Variables

**Option A: Using existing .env**
Edit `backend/.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=callohm_db
DB_USER=postgres
DB_PASSWORD=postgres
PORT=5000
NODE_ENV=development
```

**Option B: Create from example**
```bash
cd backend
copy .env.example .env
# Then edit .env with your actual values
```

## Step 5: Initialize Database

```bash
cd backend
npm run init:db
```

You should see:
```
✓ Database schema created successfully
✓ Tables created:
  - agent_metrics
  - agents
  - calls
  - lead_property_interactions
  - leads
  - properties
```

## Step 6: Start the Backend

```bash
npm run dev
```

Server starts on `http://localhost:5000`

## Step 7: Test Connection

```bash
curl http://localhost:5000/health
```

Expected response:
```json
{
  "status": "ok",
  "database": "connected"
}
```

## Verify Database

Open a new terminal:
```bash
psql -U postgres -d callohm_db

# Inside psql:
\dt              # List all tables
SELECT * FROM leads;  # View leads table
\q              # Exit
```

## ✅ All Set!

Your backend is now connected to PostgreSQL. You can:
- Create leads: `POST /api/leads`
- Get leads: `GET /api/leads`
- Update leads: `PATCH /api/leads/:leadId`
- Calculate scores: `POST /api/leads/:leadId/score`
- Get analytics: `GET /api/analytics/dashboard`

## Database Commands Cheat Sheet

```bash
# Connect to database
psql -U postgres -d callohm_db

# Inside psql:
\dt                    # List tables
\d leads               # Describe leads table
SELECT * FROM leads;   # View all leads
SELECT COUNT(*) FROM leads;  # Count leads
DROP TABLE leads;      # Delete table
\q                     # Exit
```

## Troubleshooting

### "Connection refused"
- Check PostgreSQL is running: `psql -U postgres -c "SELECT 1"`
- On Windows: Start "PostgreSQL 15 (or your version)" from Services
- On Mac: `brew services start postgresql`

### "FATAL: password authentication failed"
- Check DB_PASSWORD in .env matches your PostgreSQL password
- Reset password:
  ```bash
  psql -U postgres
  ALTER USER postgres PASSWORD 'new_password';
  ```

### "database "callohm_db" does not exist"
- Run init-db.js again: `npm run init:db`
- Or manually create: `createdb -U postgres callohm_db`

### Port 5432 already in use
- Change port in .env: `DB_PORT=5433`
- Or kill existing process:
  ```bash
  lsof -i :5432
  kill -9 <PID>
  ```

### Nodemon not restarting on changes
- Kill process: `Ctrl+C`
- Restart: `npm run dev`
- Check for errors: Look at console output

## Next Steps

1. ✅ **Database Connected** - You're here!
2. **Test Endpoints** - Use curl or Postman to create/read data
3. **Frontend Integration** - Connect React to backend APIs
4. **Deploy** - Push to production (Heroku, AWS, DigitalOcean)
5. **Monitor** - Add logging and error tracking

For full documentation, see [DATABASE_SETUP.md](DATABASE_SETUP.md) and [IMPLEMENTATION.md](IMPLEMENTATION.md).
