# Todo App

A modern, responsive todo list application with Google OAuth authentication and Turso database backend.

## Features

- **Google OAuth Integration** - Secure sign-in with Google accounts
- **Turso Database** - Cloud SQLite database for data persistence
- **Serverless Backend** - Node.js API endpoints deployed on Vercel
- **Material Design UI** - Beautiful gradient design matching Flutter Material Design
- **Responsive Layout** - Works on desktop and mobile devices
- **Real-time Updates** - Instant UI updates for all operations

## File Structure

```
dotoapp/
├── index.html          # Main HTML file
├── api/                # Serverless functions for Vercel
│   ├── db.js           # Database connection and schema
│   ├── auth.js         # User authentication endpoint
│   ├── lists.js        # Todo lists CRUD operations
│   └── todos.js        # Individual todos CRUD operations
├── css/
│   └── styles.css      # All styling and Material Design components
├── js/
│   ├── auth.js         # Google OAuth authentication service
│   ├── storage.js      # Local storage management (legacy)
│   ├── api.js          # API service for backend communication
│   └── app.js          # Main application logic and UI management
├── assets/             # Static assets (images, icons, etc.)
├── vercel.json         # Vercel deployment configuration
├── package.json        # Node.js dependencies and scripts
├── .env.example        # Environment variables template
├── .gitignore          # Git ignore rules
└── README.md           # This file
```

## Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd dotoapp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env.local`
   - Add your Turso database credentials:
     ```
     TURSO_URL=your_turso_database_url
     TURSO_TOKEN=your_turso_auth_token
     ```

4. **Run locally**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   Navigate to `http://localhost:3000`

## Deployment

1. **Deploy to Vercel**
   ```bash
   vercel --prod
   ```

2. **Set environment variables in Vercel**
   - Go to your Vercel dashboard
   - Add `TURSO_URL` and `TURSO_TOKEN` in the Environment Variables section

## Usage

1. **Welcome Screen** - Click "Get Started" to begin
2. **Authentication** - Sign in with your Google account
3. **Create Lists** - Add new todo lists using the input at the bottom
4. **Add Tasks** - Add tasks to any list using the task input field
5. **Manage Tasks** - Check off completed tasks or delete them
6. **Delete Lists** - Remove entire lists with the delete button

## Technical Details

- **Serverless Backend** - Node.js API endpoints on Vercel
- **Turso Database** - Cloud SQLite database for data persistence
- **Google Identity Services** - Modern OAuth 2.0 implementation
- **Vanilla JavaScript** - No frontend frameworks or dependencies
- **CSS Grid & Flexbox** - Modern responsive layout
- **Material Design** - Google's design system implementation

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Development

The application is built with vanilla HTML, CSS, and JavaScript for maximum compatibility and performance. No build process or dependencies required.

### Key Components

**Frontend:**
- **AuthService** - Handles Google OAuth flow
- **ApiService** - Manages backend API communication
- **TodoApp** - Main application controller
- **Material Design CSS** - Faithful recreation of Flutter Material Design

**Backend:**
- **Database Schema** - Users, lists, and todos tables in Turso
- **Auth API** - User authentication and registration
- **Lists API** - CRUD operations for todo lists
- **Todos API** - CRUD operations for individual tasks

## License

MIT License - feel free to use this project for personal or commercial purposes.