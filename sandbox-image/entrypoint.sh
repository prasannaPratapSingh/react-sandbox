#!/bin/sh

# Step 1 — decode the user code from base64 env variable
echo "$USER_CODE" | base64 -d > /app/App.jsx

# Step 2 — create a minimal package.json
cat > /app/package.json << 'EOF'
{
  "name": "sandbox",
  "version": "1.0.0",
  "scripts": {
    "build": "vite build",
    "preview": "vite preview --port 3001 --host"
  },
  "dependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  },
  "devDependencies": {
    "vite": "^5.0.0",
    "@vitejs/plugin-react": "^4.0.0"
  }
}
EOF

# Step 3 — create minimal vite config
cat > /app/vite.config.js << 'EOF'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
EOF

# Step 4 — create index.html entry point
cat > /app/index.html << 'EOF'
<!DOCTYPE html>
<html>
  <head><meta charset="UTF-8" /></head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
EOF

# Step 5 — create main.jsx to mount the user's component
mkdir -p /app/src
cat > /app/src/main.jsx << 'EOF'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '../App.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(<App />)
EOF

# Step 6 — install dependencies
npm install

# Step 7 — build
npm run build

# Step 8 — serve the preview on port 3001
npm run preview