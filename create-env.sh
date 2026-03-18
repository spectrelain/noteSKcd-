#!/bin/bash

# Create .env file for server
if [ ! -f server/.env ]; then
    echo "Creating server/.env file..."
    cat > server/.env << EOF
PORT=5000
MONGODB_URI=mongodb://localhost:27017/notesk
NODE_ENV=development
EOF
    echo "✓ Created server/.env"
else
    echo "server/.env already exists"
fi

