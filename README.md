# Tutor Application Dashboard

Admin dashboard for the Fondation LMS platform, built with React + Vite.

## Tech Stack

- **React 19** — UI framework
- **Vite 7** — Build tool
- **Ant Design 5** — Component library
- **Tailwind CSS 4** — Utility-first styling
- **Redux Toolkit + RTK Query** — State management & API calls
- **Firebase** — Push notifications
- **Socket.IO** — Real-time messaging
- **Recharts** — Data visualisation

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the example env file and fill in your values:
   ```bash
   cp .env.example .env.development
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |

## Environment Variables

See `.env.example` for the full list of required variables.

> **Never commit `.env` files.** They are excluded by `.gitignore`.
