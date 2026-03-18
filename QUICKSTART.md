# Quick Start Guide

## Prerequisites

1. **Node.js** (v14 or higher) - Check with: `node --version`
2. **MongoDB** - Either:
   - Local MongoDB running on `mongodb://localhost:27017`
   - Or MongoDB Atlas (cloud) - update connection string in `.env`

## Installation & Setup

### Option 1: Using the setup script
```bash
./setup.sh
```

### Option 2: Manual installation
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server && npm install && cd ..

# Install client dependencies
cd client && npm install && cd ..
```

### Configure MongoDB

1. Create `.env` file in `server/` directory:
```bash
cd server
cp .env.example .env
```

2. Edit `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/notesk
NODE_ENV=development
```

For MongoDB Atlas, use:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/notesk
```

## Running the Application

### Start MongoDB (if running locally)
```bash
# On Linux/Mac
mongod

# Or if installed via Homebrew on Mac
brew services start mongodb-community

# On Windows, start MongoDB service
```

### Start the Application

**Option 1: Run both server and client together**
```bash
npm run dev
```

**Option 2: Run separately (in two terminals)**

Terminal 1 (Backend):
```bash
npm run server
# or
cd server && npm run dev
```

Terminal 2 (Frontend):
```bash
npm run client
# or
cd client && npm start
```

### Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000

## Markdown Parsing Patterns

The parser recognizes the following patterns:

### 1. Numbered Quotes (Primary Pattern)
```
(1) First node with content here
(2) Second node with more content
(10) Nodes can have any number
```

**Pattern**: `^\((\d+)\)` - Lines starting with `(number)`

### 2. Images
```
(1) Node with image ![alt text](https://example.com/image.jpg)
(2) ![image](url) Image can be on its own line too
```

**Pattern**: `!\[([^\]]*)\]\(([^)]+)\)` - Standard Markdown image syntax

### 3. Headers (Creates nodes without numbers)
```
# Header Node
This content belongs to the header node

## Another Header
More content here
```

**Pattern**: `^#{1,6}\s+(.+)` - Markdown headers (# through ######)

### Example Markdown File

See `example.md` for a complete example, or use this:

```markdown
# My Knowledge Graph

(1) First concept: This is the initial idea that starts our knowledge graph.

(2) Second concept ![example](https://via.placeholder.com/300x200) This node includes an image.

(3) Third concept builds upon the first two concepts. It connects ideas together.

# Header Node Without Number

This is a node created from a header. It doesn't have a number prefix.

(4) Fourth concept explores deeper connections and backlinks.

(5) Final concept wraps up the example.
```

## Testing with a Markdown File

1. **Start the application** (see above)

2. **Open browser** to http://localhost:3000

3. **Create a project** (or use the default one)

4. **Upload your Markdown**:
   - Click "Upload Markdown" button → Select your `.md` file
   - OR click "Paste Markdown" → Paste content → Click "Parse & Create Nodes"

5. **View the canvas** - Nodes will appear automatically!

6. **Link nodes**:
   - Press `/` key or click "Link Nodes"
   - Search for source node → Press Enter
   - Search for target node → Press Enter
   - Connection created!

7. **Edit nodes**:
   - Click any node on canvas
   - Edit content in the editor
   - Save with Ctrl+S or click Save

## Troubleshooting

### MongoDB Connection Error
- Make sure MongoDB is running: `mongod` or check service status
- Verify connection string in `server/.env`
- Check MongoDB logs for errors

### Port Already in Use
- Change `PORT` in `server/.env` if 5000 is taken
- React dev server uses 3000 by default

### Dependencies Issues
- Delete `node_modules` folders and reinstall:
  ```bash
  rm -rf node_modules server/node_modules client/node_modules
  npm run install-all
  ```

### CORS Errors
- Make sure backend is running on port 5000
- Check `REACT_APP_API_URL` in client (defaults to `http://localhost:5000/api`)

## Keyboard Shortcuts

- `/` - Open macro command to link nodes (on canvas)
- `Esc` - Close dialogs or go back
- `Ctrl+S` / `Cmd+S` - Save node in editor
- `Arrow Up/Down` - Navigate search results in macro command
- `Enter` - Select node in macro command

