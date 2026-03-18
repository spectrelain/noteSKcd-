# Troubleshooting Guide

## SSL Error: "SSL_ERROR_RX_RECORD_TOO_LONG"

**Problem**: You're trying to access `https://localhost:5000` but the server runs on HTTP.

**Solution**: 
- ✅ Use **http://localhost:3000** for the frontend (React app)
- ✅ The backend API runs on **http://localhost:5000** (not https://)
- ❌ Don't manually type `https://localhost:5000` in your browser

**Correct URLs:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## MongoDB Connection Error

**Problem**: `MongooseServerSelectionError: connect ECONNREFUSED`

**Solutions:**

### Option 1: Start MongoDB Locally
```bash
# Check if MongoDB is installed
which mongod

# Start MongoDB
mongod

# Or if installed via package manager:
sudo systemctl start mongod  # Linux
brew services start mongodb-community  # Mac
```

### Option 2: Use MongoDB Atlas (Cloud - Free)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account and cluster
3. Get connection string
4. Update `server/.env`:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/notesk
```

### Option 3: Use Docker
```bash
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

## Port Already in Use

**Problem**: Port 3000 or 5000 is already in use

**Solution**:
```bash
# Find and kill process on port 3000
lsof -ti :3000 | xargs kill -9

# Find and kill process on port 5000
lsof -ti :5000 | xargs kill -9
```

## Frontend Can't Connect to Backend

**Problem**: API calls failing, CORS errors

**Check:**
1. Backend is running: `curl http://localhost:5000/api/projects`
2. Frontend API URL is correct: Check `client/src/App.tsx` (should be `http://localhost:5000/api`)
3. No firewall blocking ports

## React App Not Starting

**Problem**: `react-scripts: not found`

**Solution**:
```bash
cd client
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

## Quick Health Check

```bash
# 1. Check if ports are free
lsof -i :3000 -i :5000

# 2. Test backend API
curl http://localhost:5000/api/projects

# 3. Check MongoDB
mongosh --eval "db.version()" 2>/dev/null || echo "MongoDB not running"

# 4. Check if processes are running
ps aux | grep -E '(node|mongod)' | grep -v grep
```

