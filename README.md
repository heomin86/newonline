# Lecture Platform 🎓

A comprehensive online lecture platform built with Next.js and Supabase, featuring user authentication, lecture management, and enrollment system.

## Features ✨

- **Authentication System**: Secure login/signup with email/password and OAuth (Google, GitHub)
- **Role-Based Access**: Support for students, instructors, and administrators
- **Lecture Management**: Create, edit, and manage lectures with rich content
- **Enrollment System**: Students can enroll in lectures and track progress
- **Search & Filtering**: Advanced search and filter capabilities for lectures
- **Responsive Design**: Mobile-first design with modern UI components
- **Real-time Updates**: Live updates using Supabase subscriptions

## Tech Stack 🛠️

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **React Hook Form** - Form management with validation
- **Zod** - Schema validation
- **Lucide React** - Modern icon library

### Backend & Database
- **Supabase** - Backend-as-a-Service platform
- **PostgreSQL** - Relational database
- **Row Level Security (RLS)** - Database-level security
- **Real-time subscriptions** - Live data updates

### Authentication
- **Supabase Auth** - Authentication service
- **OAuth Providers** - Google, GitHub integration
- **JWT Tokens** - Secure session management

## Getting Started 🚀

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- Supabase account
- Git

### 1. Clone the Repository

```bash
git clone <repository-url>
cd lecture-platform
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Environment Configuration

Copy the environment example file:

```bash
cp .env.example .env.local
```

Update `.env.local` with your Supabase configuration:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Next.js Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_nextauth_secret

# Optional: For production
# NEXT_PUBLIC_SITE_URL=https://your-domain.com
```

### 4. Set Up Supabase

1. Create a new Supabase project
2. Run the database migration:

```sql
-- Copy and execute the contents of supabase/migrations/20240101000001_initial_schema.sql
-- in your Supabase SQL editor
```

3. Configure Authentication Providers (optional):
   - Go to Authentication > Providers in Supabase Dashboard
   - Enable Google and/or GitHub OAuth
   - Add your OAuth app credentials

### 5. Run the Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure 📁

```
lecture-platform/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   ├── lectures/          # Lecture pages
│   │   ├── globals.css        # Global styles
│   │   └── layout.tsx         # Root layout
│   ├── components/            # React components
│   │   ├── auth/              # Authentication components
│   │   ├── lectures/          # Lecture components
│   │   └── ui/                # Reusable UI components
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utility libraries
│   │   └── supabase/          # Supabase clients
│   └── types/                 # TypeScript type definitions
├── supabase/                  # Supabase configuration
│   └── migrations/            # Database migrations
├── public/                    # Static assets
└── config files              # Next.js, Tailwind, etc.
```

## Database Schema 🗄️

### Core Tables

- **profiles** - User profiles extending Supabase auth
- **lectures** - Lecture information and content
- **enrollments** - Student enrollments in lectures
- **lecture_materials** - Additional lecture resources
- **lecture_sessions** - Live session information
- **session_attendees** - Session attendance tracking

### Key Features

- Row Level Security (RLS) policies for data protection
- Automatic profile creation on user signup
- Comprehensive indexing for performance
- Real-time subscriptions support

## API Routes 🔌

### Authentication

- `POST /api/auth/callback` - OAuth callback handler

### Lectures

- `GET /api/lectures` - List lectures with filtering
- `POST /api/lectures` - Create new lecture (instructors only)
- `GET /api/lectures/[id]` - Get lecture details
- `PUT /api/lectures/[id]` - Update lecture (instructors only)
- `DELETE /api/lectures/[id]` - Delete lecture (instructors only)

### Enrollments

- `GET /api/enrollments` - List user enrollments
- `POST /api/enrollments` - Enroll in lecture
- `GET /api/enrollments/[id]` - Get enrollment details
- `PUT /api/enrollments/[id]` - Update enrollment progress
- `DELETE /api/enrollments/[id]` - Unenroll from lecture

## Available Scripts 📜

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript type checking
```

## Environment Variables 🔐

### Required

- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key (server-side only)

### Optional

- `NEXTAUTH_URL` - Base URL for NextAuth (for OAuth)
- `NEXTAUTH_SECRET` - Secret for NextAuth session encryption
- `NEXT_PUBLIC_SITE_URL` - Public site URL for production

## Deployment 🚀

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Other Platforms

The application can be deployed to any platform that supports Next.js:

- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify
- Self-hosted with Docker

### Pre-deployment Checklist

- [ ] Database migrations applied
- [ ] Environment variables configured
- [ ] OAuth providers configured (if using)
- [ ] Domain added to Supabase allowed origins
- [ ] Build and type-check passing

## Contributing 🤝

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Security 🔒

### Best Practices Implemented

- Row Level Security (RLS) policies
- Server-side authentication validation
- Input validation with Zod schemas
- XSS protection with proper escaping
- CSRF protection via SameSite cookies
- Secure HTTP headers via Next.js

### Reporting Security Issues

Please report security vulnerabilities privately to [security@example.com](mailto:security@example.com).

## License 📄

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support 💬

- Create an issue for bug reports or feature requests
- Check existing issues before creating new ones
- Provide detailed information for faster resolution

## Roadmap 🗺️

- [ ] Mobile app (React Native)
- [ ] Advanced analytics dashboard
- [ ] Video streaming integration
- [ ] Assignment and quiz system
- [ ] Certificate generation
- [ ] Multi-language support
- [ ] Dark mode theme

---

Built with ❤️ using Next.js and Supabase# newonline
# newonline
