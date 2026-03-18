# noteSK - Dynamic Knowledge Canvas Prototype

A web-based dynamic knowledge canvas where users can upload Markdown notes, automatically generate visual nodes, and create connections between them using keyboard macros.

## Features

- **Markdown Parsing**: Automatically extracts nodes from Markdown content (numbered quotes like `(1)`, `(2)`, images, text blocks)
- **Visual Canvas**: Interactive canvas using Konva.js to display nodes with titles and images
- **Keyboard Macros**: Create connections between nodes using search-based commands (press `/` or click "Link Nodes")
- **Node Editor**: Click any node to edit its Markdown content
- **Global Backlinks**: Backlinks are shared across all canvases within a project
- **Dynamic Renumbering**: Change node numbers and the canvas updates automatically
- **Retro Theme**: Simple, retro-styled UI

## Tech Stack

- **Frontend**: React + TypeScript + Konva.js + react-markdown
- **Backend**: Node.js + Express
- **Database**: MongoDB

## Setup

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (running locally or connection string)

### Installation

1. Install root dependencies:
```bash
npm install
```

2. Install all dependencies (root, server, client):
```bash
npm run install-all
```

3. Set up environment variables:
```bash
cd server
cp .env.example .env
# Edit .env with your MongoDB connection string
```

4. Start MongoDB (if running locally):
```bash
mongod
```

### Running the Application

Start both server and client in development mode:
```bash
npm run dev
```

Or run them separately:
```bash
# Terminal 1 - Backend
npm run server

# Terminal 2 - Frontend
npm run client
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Usage

1. **Create a Project**: Start by creating a new project
2. **Upload Markdown**: Use "Upload Markdown" or "Paste Markdown" to add content
3. **View Canvas**: Nodes are automatically generated and displayed on the canvas
4. **Link Nodes**: Press `/` or click "Link Nodes" to create connections between nodes
5. **Edit Nodes**: Click any node to open the editor and modify its content
6. **Renumber Nodes**: In the editor, change the number in the "Renumber" field to update node numbers

## Keyboard Shortcuts

- `/` - Open macro command to link nodes (on canvas view)
- `Esc` - Close dialogs or go back
- `Ctrl+S` / `Cmd+S` - Save node in editor
- `Arrow Up/Down` - Navigate search results in macro command
- `Enter` - Select node in macro command

## Markdown Format

The parser recognizes:
- Numbered quotes: `(1) First node content`
- Images: `![alt text](image-url)`
- Headers: `# Header text`
- Regular text blocks

Example:
```markdown
(1) First node with some content here
(2) Second node ![image](https://example.com/image.jpg)
# Header Node
This is a header node without a number
```

## API Endpoints

- `GET /api/projects` - List all projects
- `POST /api/projects` - Create a project
- `GET /api/canvases/project/:projectId` - Get canvases for a project
- `POST /api/canvases` - Create a canvas
- `GET /api/nodes/canvas/:canvasId` - Get nodes for a canvas
- `POST /api/nodes/bulk` - Bulk create nodes from parsed Markdown
- `GET /api/backlinks/project/:projectId` - Get all backlinks for a project
- `POST /api/backlinks` - Create a backlink

## Development

The project structure:
```
notesk/
├── server/          # Express backend
│   ├── models/      # MongoDB models
│   ├── routes/      # API routes
│   └── utils/       # Utilities (Markdown parser)
├── client/          # React frontend
│   └── src/
│       ├── components/  # React components
│       └── api/         # API client
└── package.json
```

## License

MIT

