#!/bin/bash

# Create MongoDB data directory if it doesn't exist
DATA_DIR="$HOME/mongodb-data"
if [ ! -d "$DATA_DIR" ]; then
    echo "Creating MongoDB data directory at $DATA_DIR..."
    mkdir -p "$DATA_DIR"
fi

# Start MongoDB with custom data directory
echo "Starting MongoDB on port 27017..."
echo "Data directory: $DATA_DIR"
echo ""
echo "To stop MongoDB, press Ctrl+C"
echo ""

mongod --dbpath "$DATA_DIR" --port 27017

