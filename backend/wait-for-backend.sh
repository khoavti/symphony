#!/bin/bash
# Wait for backend to be healthy

echo "Waiting for backend to be ready..."
max_attempts=30
attempt=0

while [ $attempt -lt $max_attempts ]; do
  attempt=$((attempt + 1))
  echo "[$attempt/$max_attempts] Checking backend health..."
  
  if curl -f http://backend:3000/health > /dev/null 2>&1; then
    echo "✅ Backend is ready!"
    exit 0
  fi
  
  echo "⏳ Backend not ready yet, waiting 2s..."
  sleep 2
done

echo "❌ Backend did not become ready in time"
exit 1
