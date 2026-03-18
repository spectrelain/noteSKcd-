#!/bin/bash

echo "Setting up noteSK..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Check if MongoDB is running (optional check)
if ! command -v mongod &> /dev/null; then
    echo "Warning: MongoDB command not found. Make sure MongoDB is installed and running."
fi

# Install root dependencies
echo "Installing root dependencies..."
npm install

# Install server dependencies
echo "Installing server dependencies..."
cd server
npm install
cd ..

# Install client dependencies
echo "Installing client dependencies..."
cd client
npm install --legacy-peer-deps
cd ..

# Create .env file if it doesn't exist
if [ ! -f server/.env ]; then
    echo "Creating server/.env file..."
    cat > server/.env << EOF
PORT=5000
MONGODB_URI=mongodb://localhost:27017/notesk
NODE_ENV=development
EOF
    echo "✓ Created server/.env file"
else
    echo "✓ server/.env already exists"
fi

echo ""
echo "Setup complete!"
echo ""
echo "To start the application:"
echo "  npm run dev"
echo ""
echo "Or start server and client separately:"
echo "  npm run server  (in one terminal)"
echo "  npm run client  (in another terminal)"
echo ""

