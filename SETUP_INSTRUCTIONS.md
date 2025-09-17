# Buldhana Grievance System - Setup Instructions

## Prerequisites

### 1. Install Node.js and npm
1. Go to [https://nodejs.org/](https://nodejs.org/)
2. Download the **LTS version** (recommended)
3. Run the installer and follow the installation wizard
4. Restart your PowerShell/Command Prompt after installation

### 2. Install MongoDB (Optional - for full backend functionality)
1. Go to [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
2. Download MongoDB Community Server
3. Install with default settings
4. MongoDB will run as a Windows service automatically

## Quick Start (Frontend Only)

If you want to test the frontend without the backend:

1. Open `index.html` directly in your browser, or
2. Use VS Code Live Server extension:
   - Install "Live Server" extension in VS Code
   - Right-click on `index.html` and select "Open with Live Server"
   - It will open at `http://127.0.0.1:5500`

Note: Without the backend, the statistics will show placeholder data and complaint submission won't persist.

## Full Setup (Frontend + Backend)

### Step 1: Install Dependencies
```powershell
# Navigate to backend directory
cd "C:\Users\Vansh Jaiswal\OneDrive\Desktop\SIH Final\backend"

# Install dependencies
npm install
```

### Step 2: Configure Environment
Edit the `.env` file in the backend directory if needed:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/buldhana_grievance
JWT_SECRET=your_super_secret_jwt_key_change_in_production_2024
```

### Step 3: Start the Backend Server
```powershell
# In the backend directory
npm run dev
```

The backend will start at `http://localhost:5000`

### Step 4: Start the Frontend
Option A - Direct file access:
- Open `index.html` in your browser

Option B - Using a local server (recommended):
- Use VS Code Live Server extension
- Or use Python: `python -m http.server 3000`
- Or use Node.js: `npx http-server -p 3000`

## Testing the Application

### 1. Test Frontend Only
- Open `http://localhost:3000` (or direct file)
- Navigate through the pages
- Try submitting a complaint (will show error without backend)

### 2. Test Full Application
With both backend and frontend running:
- Statistics on homepage should load from API
- Complaint submission should work
- Files can be uploaded
- Location capture works

## API Endpoints

The backend provides these main endpoints:

- **Authentication**: `/api/auth/*`
- **Complaints**: `/api/complaints/*`
- **File Uploads**: `/api/uploads/*`
- **Admin**: `/api/admin/*`
- **Users**: `/api/users/*`

## Troubleshooting

### Node.js Issues
- Make sure Node.js is properly installed: `node --version`
- Make sure npm is working: `npm --version`
- Restart your terminal after installing Node.js

### MongoDB Issues
- Check if MongoDB service is running in Windows Services
- Default connection: `mongodb://localhost:27017`
- Use MongoDB Compass to view data

### CORS Issues
- Make sure frontend is served from allowed origins
- Check CORS settings in `backend/server.js`

### File Upload Issues
- Check `backend/uploads/complaints` directory exists
- Verify file permissions
- Check file size limits (10MB max)

## File Structure

```
SIH Final/
├── backend/                 # Express.js backend
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API routes
│   ├── middleware/         # Auth & validation
│   ├── uploads/            # File uploads
│   ├── package.json
│   ├── server.js
│   └── .env
├── js/                     # Frontend JavaScript
│   └── api.js              # API client & helpers
├── index.html              # Main page
├── misbah.html            # Complaint registration
├── login.html             # Login page
├── signup.html            # Signup page
└── [other HTML files]
```

## Next Steps

1. Install Node.js and MongoDB
2. Follow the setup instructions above
3. Test the application
4. Customize as needed

For additional features like admin dashboard, let me know and I can add them!
