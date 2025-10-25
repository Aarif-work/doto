# Todo App

A modern, responsive todo list application with Google OAuth authentication and local storage.

## Features

- **Google OAuth Integration** - Secure sign-in with Google accounts
- **Local Storage** - All data persists locally in browser storage
- **Material Design UI** - Beautiful gradient design matching Flutter Material Design
- **Responsive Layout** - Works on desktop and mobile devices
- **Real-time Updates** - Instant UI updates for all operations

## File Structure

```
dotoapp/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # All styling and Material Design components
├── js/
│   ├── auth.js         # Google OAuth authentication service
│   ├── storage.js      # Local storage management
│   └── app.js          # Main application logic and UI management
├── assets/             # Static assets (images, icons, etc.)
├── .gitignore          # Git ignore rules
└── README.md           # This file
```

## Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd dotoapp
   ```

2. **Serve the application**
   
   Using Python:
   ```bash
   python -m http.server 3000
   ```
   
   Using Node.js:
   ```bash
   npx serve .
   ```
   
   Using any other static file server of your choice.

3. **Open in browser**
   Navigate to `http://localhost:3000`

## Usage

1. **Welcome Screen** - Click "Get Started" to begin
2. **Authentication** - Sign in with your Google account
3. **Create Lists** - Add new todo lists using the input at the bottom
4. **Add Tasks** - Add tasks to any list using the task input field
5. **Manage Tasks** - Check off completed tasks or delete them
6. **Delete Lists** - Remove entire lists with the delete button

## Technical Details

- **No Backend Required** - Fully client-side application
- **Local Storage** - Data persists between browser sessions
- **Google Identity Services** - Modern OAuth 2.0 implementation
- **Vanilla JavaScript** - No frameworks or dependencies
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

- **AuthService** - Handles Google OAuth flow
- **LocalStorageService** - Manages data persistence
- **TodoApp** - Main application controller
- **Material Design CSS** - Faithful recreation of Flutter Material Design

## License

MIT License - feel free to use this project for personal or commercial purposes.