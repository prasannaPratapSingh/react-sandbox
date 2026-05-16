


echo "$USER_CODE" | base64 -d > /app/App.jsx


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


cat > /app/vite.config.js << 'EOF'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})
EOF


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


mkdir -p /app/src
cat > /app/src/main.jsx << 'EOF'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '../App.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(<App />)
EOF


npm install


npm run build


npm run preview