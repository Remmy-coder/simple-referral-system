# Zynta Referral System

A modern, responsive referral system built with Node.js, Express, and vanilla JavaScript. Features a clean teal and white theme with interactive animations and real-time updates.

## Features

### Backend

- **RESTful API** with Express.js
- **In-memory data store** with sample users
- **Input validation** and error handling
- **Unique referral code generation** (6-character alphanumeric)
- **Points system** (10 points awarded to referrer)
- **CORS enabled** for cross-origin requests

### Frontend

- **Responsive design** with mobile-first approach
- **Modern UI/UX** with Zynta branding (teal & white theme)
- **Interactive animations** and hover effects
- **Real-time form validation**
- **Copy-to-clipboard** functionality for referral codes
- **Auto-refresh** user statistics
- **Loading states** and error handling

### API Endpoints

#### GET /api/users

Returns all registered users with their details and points.

#### POST /api/register

Registers a new user with optional referral code.

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "referralCode": "ABC123" // optional
}
```

#### GET /api/users/:referralCode

Returns user details by referral code.

## Installation & Setup

1. **Clone or download** the repository
2. **Install dependencies:**

   ```bash
   bun install
   ```

3. **Start the server:**

   ```bash
   bun start
   ```

4. **Open your browser** to `http://localhost:3000`

## Project Structure

```
referral-system/
├── server.ts              # Express.js backend
├── package.json           # Dependencies and scripts
└── public/                # Frontend files
    ├── index.html         # Main HTML page
    ├── styles.css         # Responsive CSS with animations
    └── script.js          # Interactive JavaScript
```

## Features in Detail

### Design System

- **Color Palette:** Teal primary (#14B8A6) with white and gray accents
- **Typography:** Inter font family for modern readability
- **Animations:** Smooth transitions, hover effects, and loading states
- **Responsive:** Mobile-first design with tablet and desktop breakpoints

### User Experience

- **Instant Feedback:** Real-time validation and success/error messages
- **Loading States:** Visual indicators during API calls
- **Interactive Elements:** Hover effects, ripple animations, and smooth scrolling
- **Copy Functionality:** One-click copying of referral codes
- **Auto-refresh:** Dynamic updates without page reload

### Security & Validation

- **Server-side Validation:** Comprehensive input validation
- **Client-side Validation:** Real-time form validation
- **HTML Escaping:** XSS protection for user content
- **Error Handling:** Graceful error handling with user-friendly messages

## Customization

### Styling

Modify CSS custom properties in `styles.css`:

```css
:root {
    --primary-teal: #14B8A6;
    --primary-teal-light: #5EEAD4;
    --primary-teal-dark: #0F766E;
    /* ... other variables */
}
```

### Referral Code Generation

Modify the `generateReferralCode()` function in `server.js` to change the format:

```javascript
function generateReferralCode() {
    // Current: 6-character alphanumeric
    // Customize length, characters, or pattern here
}
```

### Points System

Adjust the points awarded in the `/api/register` endpoint:

```javascript
referrer.points += 10; // Change this value
```

## Browser Support

- **Modern browsers:** Chrome, Firefox, Safari, Edge
- **Mobile browsers:** iOS Safari, Android Chrome
- **Features:** ES6+, Fetch API, CSS Grid/Flexbox

## Development

### Adding Features

1. **Backend:** Add new routes in `server.js`
2. **Frontend:** Extend the `ReferralSystem` class in `script.js`
3. **Styling:** Add new CSS classes in `styles.css`

### Database Integration

To replace in-memory storage with a database:

1. Install database driver (e.g., `mongodb`, `mysql2`, `pg`)
2. Replace the `users` array with database queries
3. Add connection logic in `server.js`

## Production Deployment

### Environment Variables

```bash
PORT=3000
NODE_ENV=production
```
