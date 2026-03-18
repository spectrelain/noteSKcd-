# Port Configuration

## Default Ports

- **Backend Server**: Port **5000** (configurable in `server/.env`)
- **Frontend React App**: Port **3000** (React default, configurable)

## Current Configuration

### Backend (server/.env)
```
PORT=5000
```

### Frontend
- Default: `http://localhost:3000`
- API URL: `http://localhost:5000/api` (set in `client/src/App.tsx`)

## Changing Ports

### Change Backend Port
Edit `server/.env`:
```env
PORT=5001  # or any free port
```

### Change Frontend Port
React uses port 3000 by default. To change it:

1. Set environment variable:
```bash
PORT=3001 npm start
```

2. Or create `.env` in `client/`:
```env
PORT=3001
```

3. Update API URL in `client/src/App.tsx` if backend port changes:
```typescript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';
```

## Check Port Status

```bash
# Check if ports are in use
lsof -i :3000
lsof -i :5000

# Or
netstat -tulpn | grep -E ':(3000|5000)'
```

## Free Ports

To free ports if they're in use:
```bash
# Kill process on port 3000
lsof -ti :3000 | xargs kill -9

# Kill process on port 5000
lsof -ti :5000 | xargs kill -9
```

