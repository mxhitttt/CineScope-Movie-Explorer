# CineScope — Movie Discovery Platform

Discover movies. Explore stories. Find your next favourite.

CineScope is a modern, responsive movie discovery platform built with React and TypeScript. It allows users to explore trending movies, discover titles across different genres, search for movies, watch trailers, explore cast details, and manage their personal watchlists.

Designed with a sleek dark interface and a cinematic visual experience, CineScope brings movie discovery into one place.

---

## Features

### Movie Discovery
- Explore trending, popular, top-rated, upcoming, and now-playing movies.
- Discover movies across multiple genres.
- Search for movies with an intuitive search experience.
- Browse movie collections with dynamic content.
- Featured movie hero section with automatic carousel transitions.

### Movie Details
- View detailed movie information.
- Explore movie ratings, descriptions, and release dates.
- Watch movie trailers through YouTube integration.
- Discover cast members.
- Explore recommended movies.

### Authentication & User Accounts
- User registration and login.
- Supabase-powered authentication.
- User profile and account management.
- Protected routes for authenticated users.
- Secure session handling.

### Personal Watchlist
- Add movies to your personal watchlist.
- Remove movies from your watchlist.
- Access your saved movies.
- User-specific watchlist data.
- Supabase Row Level Security (RLS) for data protection.

### Dashboard
- Dedicated user dashboard.
- Protected dashboard access.
- Personalized movie-related content.

### User Experience
- Responsive design for desktop, tablet, and mobile.
- Modern dark-themed cinematic interface.
- Smooth navigation with React Router.
- Loading states and skeleton UI.
- Optimized image loading.
- Clean and reusable component architecture.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend UI development |
| TypeScript | Type safety |
| Vite | Development and build tooling |
| Tailwind CSS | Styling and responsive layouts |
| React Router | Client-side navigation |
| Lucide React | Icon library |
| TMDB API | Movie data and metadata |
| Supabase | Authentication and database |
| YouTube | Movie trailer integration |

---

## Screenshots

Add your actual project screenshots here.

```text
public/
└── screenshots/
    ├── home.png
    ├── explore.png
    ├── movie-details.png
    ├── login.png
    └── dashboard.png
```

Once screenshots are added, use:

```md
![CineScope Home](public/screenshots/home.png)
![Explore Movies](public/screenshots/explore.png)
![Movie Details](public/screenshots/movie-details.png)
```

---

## Getting Started

Follow these steps to run CineScope locally.

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project

```bash
cd "CineScope Movie Explorer"
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the root directory.

```env
VITE_TMDB_TOKEN=your_tmdb_access_token

VITE_SUPABASE_URL=your_supabase_project_url

VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Replace the placeholder values with your own API credentials.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

---

## API & Services

### The Movie Database (TMDB)

CineScope uses the TMDB API to retrieve movie information, including:

- Movie posters and backdrops.
- Trending and popular movies.
- Movie ratings and release dates.
- Genres and categories.
- Cast and recommendations.
- Movie details and trailers metadata.

Get your API credentials:

https://www.themoviedb.org/settings/api

### Supabase

Supabase powers the authentication and database functionality.

It is used for:

- User authentication.
- User-specific watchlist storage.
- Secure database access.
- Row Level Security policies.

Website: https://supabase.com/

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint checks |

---

## Project Structure

```text
CineScope Movie Explorer/
│
├── public/
│   ├── cinescope-logo.webp
│   └── assets/
│
├── src/
│   ├── components/
│   │   ├── layout/
│   │   └── movie/
│   │
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Explore.tsx
│   │   ├── MovieDetails.tsx
│   │   ├── Auth.tsx
│   │   ├── Dashboard.tsx
│   │   └── Watchlist.tsx
│   │
│   ├── services/
│   │   ├── tmdb.ts
│   │   └── movieDetails.ts
│   │
│   ├── lib/
│   │   └── supabase.ts
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── .env
├── .gitignore
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

*Note: The structure above represents the main application areas; adjust filenames and folders if your final repository differs.*

---

## Performance & Optimization

CineScope is developed with performance and usability in mind.

Optimization considerations include:

- Lazy loading for non-critical images.
- Responsive image sizing.
- Optimized image formats such as WebP.
- CSS code splitting and minification.
- Production builds with Vite.
- Reusable React components.
- Reduced unnecessary rendering.
- Lightweight and responsive UI.

---

## Security

- API credentials are managed through environment variables.
- Supabase Row Level Security protects user-specific records.
- Protected routes restrict access to authenticated areas.
- Never commit `.env` files or private credentials to GitHub.

---

## Future Improvements

- Advanced movie recommendation system.
- Enhanced personalized dashboard.
- Continue Watching functionality.
- More detailed user preferences.
- Additional movie discovery filters.
- Further performance improvements.

---

## Disclaimer

CineScope is a personal development project created for educational and portfolio purposes.

Movie information, images, and related metadata are provided by The Movie Database (TMDB).

This product uses the TMDB API but is not endorsed or certified by TMDB.

---

## Author

**Mohit**

Frontend Developer

- GitHub: https://github.com/mxhitttt
- Portfolio: https://mohitttt.site.je
- LinkedIn: https://www.linkedin.com/in/mohit-sharma/

---

**Built with React, TypeScript, and a passion for great user experiences.**