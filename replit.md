# Unified Steganography Platform (StegaAI)

## Overview
A comprehensive steganography platform that integrates Image, Text (Zero-Width & LLM-Based), and Video steganography modules with a unified UI design. Built with React frontend and Flask backend, featuring user authentication via Replit Auth and Gemini AI integration.

## Project Structure
```
├── backend/
│   ├── app.py              # Flask app configuration with SQLAlchemy
│   ├── main.py             # Application entry point (port 8000)
│   ├── models.py           # Database models (User, OAuth)
│   ├── replit_auth.py      # Replit Auth OpenID Connect integration
│   ├── routes.py           # API endpoints for all steganography methods
│   ├── .env                # Local development environment variables
│   └── utils/
│       ├── stegastamp.py   # Image LSB steganography
│       ├── coverless.py    # Coverless image synthesis
│       ├── text_stego.py   # Text steganography (AES-GCM + zero-width)
│       ├── text_stego_llm.py # LLM-based text steganography with Gemini
│       └── video_stego.py  # Video steganography (VSTM metadata)
├── frontend/
│   ├── src/
│   │   ├── components/     # Navbar, Footer
│   │   ├── pages/          # All page components (Landing, Home, Module pages)
│   │   ├── utils/          # API client (axios)
│   │   └── App.jsx         # Main application with routing
│   ├── vite.config.js      # Vite configuration with Tailwind v4
│   └── package.json
└── replit.md
```

## Features
1. **Image Steganography**
   - StegaStamp: LSB encoding in cover images
   - Coverless: AI-generated pattern images for coverless steganography

2. **Text Steganography**
   - **Zero-Width Method**: AES-GCM encryption with zero-width character encoding
   - **LLM Method (NEW)**: Gemini AI generates natural-sounding cover text with encrypted payload (4-byte embedding)

3. **Video Steganography (VSTM)**
   - Metadata embedding in video containers
   - Perfect fidelity preservation (no pixel modification)
   - Optional XOR encryption for added security

## Technical Stack
- Frontend: React + Vite + Tailwind CSS v4
- Backend: Flask + SQLAlchemy + PostgreSQL
- Authentication: Replit Auth (OpenID Connect)
- AI/LLM: Google Gemini 2.5 Flash API

## Running the Application
- Frontend runs on port 5000 (proxies API requests to backend)
- Backend runs on port 8000
- Both workflows configured in Replit

## API Endpoints
- `GET /api/health` - Health check
- `GET /api/user` - Get current user
- `POST /api/encrypt/stegastamp` - Image LSB encryption
- `POST /api/decrypt/stegastamp` - Image LSB decryption
- `POST /api/encrypt/coverless` - Coverless encryption
- `POST /api/decrypt/coverless` - Coverless decryption
- `POST /api/encrypt/text` - Text encryption (Zero-Width)
- `POST /api/decrypt/text` - Text decryption (Zero-Width)
- `POST /api/encrypt/text-llm` - Text encryption (LLM-based)
- `POST /api/decrypt/text-llm` - Text decryption (LLM-based)
- `POST /api/encrypt/video` - Video metadata embedding
- `POST /api/decrypt/video` - Video metadata extraction

## User Preferences
- Dark mode support with toggle
- Mobile-responsive design
- Unified UI across all steganography modules
- Method selection for text steganography (Zero-Width vs LLM)
- Category selection for LLM-generated cover text (Travel, Educational, Moral, Historical)

## Recent Changes
- November 28, 2025: Integrated Gemini AI for LLM-based text steganography
- Added dual method support in text encryption/decryption pages
- Implemented AES-GCM encrypted payload with 4-byte embedding
- Updated frontend UI for method and category selection
- Added `text_stego_llm.py` module with Gemini integration
- Created backend routes for LLM encryption/decryption
- Updated API client with LLM functions

## Environment Setup
- `.env` file required with: `DATABASE_URL`, `SESSION_SECRET`, `REPL_ID`, `GEMINI_API_KEY`
- Local development uses SQLite for database
- Production uses PostgreSQL via DATABASE_URL

## Installation Notes
- Requires `python-dotenv` package for environment variable loading
- Backend loads `.env` before Flask app initialization
- Gemini blueprint integrated for secure API key management
