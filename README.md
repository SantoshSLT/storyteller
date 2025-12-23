# Story Teller 📚✨

A magical, kid-first storytelling platform for children ages 2.5-10. Listen to narrated stories with an accessible voice player, play educational games, create beautiful drawings, and more!

![Story Teller Banner](docs/banner.png)

## Features

### 📖 Story Player
- Web Speech API for instant text-to-speech playback
- 20+ voice options across 14 languages
- Adjustable rate, pitch, and volume
- Word/sentence highlighting as stories play
- Server-side TTS fallback for premium users

### 🎮 Educational Games
- **Sudoku**: Kid-friendly puzzles with multiple difficulty levels
- **Quizzes**: Knowledge, trivia, personality, and diagnostic quizzes
- Progress tracking per child profile

### 🎨 Drawing & Coloring
- In-browser drawing canvas with responsive design
- Coloring templates with multiple categories
- **Save to Gallery**: Save drawings to your personal collection
- Download drawings as PNG files
- Share via WhatsApp
- Brush, fill, eraser, undo/redo tools
- Flood fill algorithm optimized for coloring book templates

### 👨‍👩‍👧‍👦 Family Features
- Parent accounts with multiple child profiles
- Age-appropriate content filtering
- Usage tracking and limits for free tier
- Safe sharing with parental control

### 💳 Subscription
- Free tier: 20 uses/week per module
- Premium tier: Unlimited access + offline audio downloads
- Stripe integration for payments

### 📁 Collections (Save to Gallery)
- **Save Drawings**: Save your artwork to a personal gallery
- **Automatic Storage**:
  - Logged-in users: Drawings saved to user profile
  - Non-logged-in users: Drawings saved to session storage
- **Expiration Management**:
  - Free users: Drawings saved for **15 days**
  - Premium users: Drawings saved for **365 days**
  - Non-logged-in users: Drawings saved for **15 days**
- **Collections Page**: View all saved drawings at `/profile/collections`
- **Features**:
  - View thumbnails of all saved drawings
  - Download drawings anytime
  - Delete drawings from collection
  - See expiration countdown for each drawing
  - Automatic cleanup of expired drawings

## Tech Stack

- **Frontend**: React 18, Inertia.js, Tailwind CSS
- **Backend**: Laravel 12, Sanctum, MySQL
- **TTS**: Web Speech API + Google TTS API
- **Payments**: Stripe
- **Deployment**: GitHub Actions

## Quick Start

### Prerequisites
- PHP 8.2+
- Node.js 20+
- MySQL 8.0+
- Composer

### Local Development

1. **Clone the repository**
```bash
git clone https://github.com/your-repo/story-teller.git
cd StoryTeller
```

2. **Backend Setup**
```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

3. **Configure Database**
Edit `.env` with your MySQL credentials:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=story_teller
DB_USERNAME=root
DB_PASSWORD=your_password
```

4. **Run Migrations & Seeders**
```bash
php artisan migrate
php artisan db:seed
```

5. **Create Storage Link**
```bash
php artisan storage:link
```

6. **Start Backend Server**
```bash
php artisan serve
```

7. **Frontend Setup** (new terminal)
```bash
cd backend
npm install
npm run dev
```

8. **Access the App**
- Application: http://localhost:8000
- Backend API: http://localhost:8000/api

## Test Accounts

After running seeders:
- **Admin**: admin@storyteller.com / password123
- **Parent**: parent@example.com / password123

## Configuration

### Stripe Setup
1. Create a Stripe account
2. Get your API keys from the Stripe dashboard
3. Create a subscription product/price
4. Add to `.env`:
```env
STRIPE_KEY=pk_test_xxx
STRIPE_SECRET=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
STRIPE_PREMIUM_PRICE_ID=price_xxx
```

### Google TTS Setup (Optional)
1. Enable Text-to-Speech API in Google Cloud Console
2. Create an API key
3. Add to `.env`:
```env
GOOGLE_TTS_API_KEY=your_api_key
```

## Project Structure

```
StoryTeller/
├── backend/                 # Laravel application
│   ├── app/
│   │   ├── Http/Controllers/
│   │   │   ├── DrawingController.php    # Drawing & Collections management
│   │   │   └── ...
│   │   ├── Models/
│   │   │   ├── Drawing.php              # Drawing model with expiration
│   │   │   └── ...
│   │   └── Services/TTS/
│   ├── database/migrations/
│   │   └── ..._add_expires_at_to_drawings_table.php
│   ├── routes/
│   └── config/
├── frontend/                # React + Inertia.js
│   ├── src/
│   │   ├── Components/
│   │   │   └── DrawingCanvas/          # Drawing canvas component
│   │   ├── Layouts/
│   │   ├── Pages/
│   │   │   ├── Drawing/                # Drawing page
│   │   │   └── Profile/
│   │   │       └── Collections.jsx     # Collections page
│   │   └── styles/
│   └── public/
├── .github/workflows/
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/login` - Login
- `POST /api/register` - Register
- `POST /api/logout` - Logout
- `GET /api/user` - Get current user

### Stories
- `GET /api/stories` - List stories
- `GET /api/stories/{slug}` - Get story
- `POST /api/stories/{id}/rate` - Rate story

### TTS
- `GET /api/tts/voices` - Get available voices
- `POST /api/tts/stories/{id}/generate` - Generate audio (premium)

### Drawings
- `GET /drawing` - Display drawing page with templates
- `GET /profile/collections` - View user's saved drawings (Collections page)
- `POST /drawings` - Save drawing to gallery
  - **Request Body**:
    ```json
    {
      "image": "data:image/png;base64,...",  // Base64 encoded image
      "template_id": 1,                      // Optional: Template ID
      "title": "My Drawing"                  // Optional: Drawing title
    }
    ```
  - **Response**:
    ```json
    {
      "drawing": {
        "id": 1,
        "url": "http://.../storage/drawings/...",
        "title": "My Drawing",
        "expires_at": "2024-12-20T00:00:00Z"
      },
      "message": "Drawing saved successfully!"
    }
    ```
  - **Behavior**:
    - If user is logged in: Saves to user profile
    - If user is not logged in: Saves to session storage
    - Automatically sets expiration date based on subscription status
- `DELETE /drawings/{id}` - Delete a drawing from collection
- `GET /api/drawings` - Get user's drawings (API endpoint)
- `POST /api/drawings/{id}/share` - Share drawing

### Subscription
- `GET /api/subscription/status` - Get subscription status
- `POST /api/subscription/checkout` - Create checkout session
- `POST /api/subscription/cancel` - Cancel subscription

## Collections Feature Details

### How It Works

1. **Creating a Drawing**:
   - Navigate to `/drawing`
   - Select a coloring template or start freehand drawing
   - Use the drawing tools to create your artwork
   - Click "Save to Gallery" button

2. **Saving Process**:
   - Drawing is converted to PNG format
   - Saved to storage: `storage/app/public/drawings/{user_id}/` or `storage/app/public/drawings/session/{session_id}/`
   - Database record created with expiration date
   - User redirected to Collections page

3. **Viewing Collections**:
   - Access via Profile menu → Collections
   - Or navigate directly to `/profile/collections`
   - View all non-expired drawings in a grid layout
   - See expiration countdown for each drawing

4. **Expiration Logic**:
   - Drawings automatically filtered by expiration date
   - Expired drawings are not shown in collections
   - Expiration dates:
     - **Free users**: 15 days from creation
     - **Premium users**: 365 days from creation
     - **Non-logged-in users**: 15 days from creation

5. **Storage Structure**:
   ```
   storage/app/public/drawings/
   ├── {user_id}/           # Logged-in users
   │   └── {uuid}.png
   └── session/             # Non-logged-in users
       └── {session_id}/
           └── {uuid}.png
   ```

### Database Schema

The `drawings` table includes:
- `user_id`: Foreign key to users (nullable for session-based)
- `session_id`: Session identifier for non-logged-in users
- `drawing_path`: Path to the saved PNG file
- `thumbnail_path`: Path to thumbnail (optional)
- `template_id`: Reference to coloring template used
- `title`: User-provided or auto-generated title
- `expires_at`: Automatic expiration timestamp
- `created_at`, `updated_at`: Timestamps

### User Experience

- **Logged-in Users**:
  - Drawings saved permanently to their account
  - Accessible from any device when logged in
  - Premium users get extended 365-day storage

- **Non-logged-in Users**:
  - Drawings saved to browser session
  - Accessible only from the same browser/device
  - Encouraged to create account for permanent storage
  - Tip shown on Collections page to create account

## Testing

### Backend Tests
```bash
cd backend
php artisan test
```

### Frontend Build
```bash
cd backend
npm run build
```

### Testing Collections Feature
1. Create a drawing without logging in
2. Save to gallery
3. Verify it appears in Collections
4. Create an account and log in
5. Create another drawing
6. Verify both drawings appear (if session persists)
7. Check expiration dates are set correctly

## Deployment

### Production Checklist
- [ ] Set `APP_ENV=production`
- [ ] Set `APP_DEBUG=false`
- [ ] Configure production database
- [ ] Set up Stripe webhooks
- [ ] Configure file storage (S3)
- [ ] Set up SSL certificate
- [ ] Configure CDN for static assets
- [ ] Set up monitoring/logging

## Languages Supported

- English (en)
- Tamil (ta)
- Hindi (hi)
- Marathi (mr)
- Kannada (kn)
- Malayalam (ml)
- German (de)
- French (fr)
- Polish (pl)
- Malay (ms)
- Chinese (zh)
- Korean (ko)
- Russian (ru)
- Filipino/Tagalog (fil)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Support

For support, please contact support@storyteller.com or open an issue on GitHub.

---

Made with 💜 for curious young minds

