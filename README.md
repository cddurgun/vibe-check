# 🎨 Vibe Check

> Turn your vibe into reality - Hum a melody, snap a photo, or speak a feeling—AI instantly generates a complete branded product experience that matches your exact vibe.

## 🚀 Live Development Server

The app is currently running at: **http://localhost:3001**

---

## ✨ Features

### 🎯 Core Functionality (COMPLETED)

#### **1. Multi-Modal Input System**
- ✅ **Photo Upload** - Drag & drop images with instant preview
- ✅ **Audio Recording** - Record 3-30 seconds of humming/singing with waveform visualization
- ✅ **Voice/Text Input** - Web Speech API integration + manual text input
- ✅ **Drawing Canvas** - Sketch your vibe with customizable brush

#### **2. AI-Powered Vibe Generation**
- ✅ **Emotional DNA Analyzer** - Extracts mood, colors, tempo, energy, era, keywords
- ✅ **Brand Identity Generator** - AI-generated logos, color palettes, typography
- ✅ **Marketing Copy Generator** - Brand names, taglines, descriptions, social media
- ✅ **Product Mockup Generator** - T-shirts, mugs, posters, candles
- ✅ **Website Theme Generator** - Complete HTML landing pages

#### **3. Authentication & User Management (COMPLETED)**
- ✅ **NextAuth.js v5** - Email/password + Google OAuth
- ✅ **User Registration** - Sign up with email or Google
- ✅ **Secure Login** - bcrypt password hashing
- ✅ **Session Management** - JWT-based sessions

#### **4. Database Integration (COMPLETED)**
- ✅ **Prisma ORM** - Type-safe database queries
- ✅ **PostgreSQL Schema** - Users, Projects, Generations, Orders
- ✅ **Save Vibes API** - Store generated vibes to database
- ✅ **Fetch User Vibes** - Retrieve all user's creations
- ✅ **User Library Page** - Dashboard to view, manage, and delete saved vibes
- ✅ **Protected Routes** - Authentication required for library access

#### **5. Voice Refinement System (COMPLETED)**
- ✅ **Conversational Editing** - "Make it darker", "Add gold accents", etc.
- ✅ **Voice & Text Input** - Web Speech API + manual input
- ✅ **Smart Regeneration** - Full or partial updates based on changes
- ✅ **Change Tracking** - See what was modified
- ✅ **Real-time Updates** - Instant vibe refinement

#### **6. EdgeTTS Speech-to-Speech (COMPLETED)**
- ✅ **Natural Voice Synthesis** - Microsoft Edge's TTS with AvaNeural voice
- ✅ **Auto-Narration** - Speaks brand name, tagline, and description
- ✅ **Multiple Voices** - 6 professional voices (Ava, Andrew, Emma, Brian, Aria, Guy)
- ✅ **Audio Controls** - Play/pause with visual feedback
- ✅ **Free Service** - No API costs, runs via Python script

#### **7. Stripe E-Commerce Integration (COMPLETED)**
- ✅ **Product Checkout** - Purchase t-shirts, mugs, posters, candles
- ✅ **Bundle Deals** - Save 30% with complete vibe bundle
- ✅ **Secure Payments** - Stripe Checkout integration
- ✅ **Order Management** - Track orders in database
- ✅ **Webhook Handling** - Automated order processing
- ✅ **Success Flow** - Beautiful confirmation page with auto-redirect

---

## 🛠️ Tech Stack

```
Frontend:
- Next.js 15.5.6 (App Router)
- React 19
- TypeScript
- Tailwind CSS
- Framer Motion (animations)

Backend:
- Next.js API Routes
- NextAuth.js v5 (authentication)
- Prisma ORM
- PostgreSQL (Neon)

AI/ML:
- OpenAI GPT-5-mini (text generation)
- OpenAI GPT-Image-1-Mini (image generation)
- GPT-4o-mini-transcribe (audio transcription)
- EdgeTTS (text-to-speech synthesis)

Additional:
- React Dropzone (file uploads)
- Web Audio API (recording)
- Web Speech API (voice input)
- bcryptjs (password hashing)
- Python 3 + edge-tts (speech synthesis)
- Stripe (payment processing)
```

---

## 📦 Installation

```bash
# Install Node.js dependencies
npm install

# Set up Python virtual environment for EdgeTTS
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install edge-tts

# Set up environment variables
cp .env.example .env
# Edit .env with your credentials

# Run Prisma migrations (when database is ready)
npx prisma generate
npx prisma db push

# Start development server
npm run dev
```

---

## 🔑 Environment Variables

```env
# OpenAI
OPENAI_API_KEY=your_openai_api_key

# Database
DATABASE_URL=your_postgresql_connection_string

# NextAuth
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Stripe (for e-commerce)
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret
```

---

## 🎨 Project Structure

```
vibe-check/
├── src/
│   ├── app/
│   │   ├── (pages)
│   │   │   ├── page.tsx              # Landing page
│   │   │   ├── create/page.tsx       # Creation interface
│   │   │   ├── results/page.tsx      # Results display
│   │   │   ├── signin/page.tsx       # Sign in
│   │   │   ├── signup/page.tsx       # Sign up
│   │   │   └── library/page.tsx      # User library ✅
│   │   ├── api/
│   │   │   ├── analyze/route.ts      # Input analysis
│   │   │   ├── generate/route.ts     # Vibe generation
│   │   │   ├── vibes/route.ts        # Save/fetch vibes
│   │   │   └── auth/
│   │   │       ├── [...nextauth]/    # NextAuth handler
│   │   │       └── signup/route.ts   # User registration
│   │   └── globals.css
│   ├── components/
│   │   ├── inputs/
│   │   │   ├── PhotoUpload.tsx
│   │   │   ├── AudioRecorder.tsx
│   │   │   ├── VoiceInput.tsx
│   │   │   └── DrawingCanvas.tsx
│   │   └── SessionProvider.tsx
│   └── lib/
│       ├── openai.ts                 # OpenAI integration
│       ├── emotional-dna.ts          # Vibe analyzer
│       ├── generators.ts             # Brand generators
│       ├── auth.ts                   # Auth config
│       └── prisma.ts                 # Database client
├── prisma/
│   └── schema.prisma                 # Database schema
└── Configuration files
```

---

## 💰 AI Cost Optimization

Using the most cost-effective OpenAI models:

| Operation | Model | Cost |
|-----------|-------|------|
| Text Generation | GPT-5-mini | $0.25/1M input, $2/1M output |
| Image Generation | GPT-Image-1-Mini | $0.011/image (medium quality) |
| Audio Transcription | GPT-4o-mini-transcribe | $0.003/minute |

**Estimated cost per complete vibe generation: ~$0.06**

---

## 📋 API Endpoints

### Public Routes
- `GET /` - Landing page
- `POST /api/auth/signup` - User registration
- `POST /api/auth/[...nextauth]` - NextAuth handlers

### Protected Routes (require authentication)
- `POST /api/analyze` - Analyze input and extract Emotional DNA
- `POST /api/generate` - Generate complete vibe package
- `POST /api/refine` - Refine existing vibe with natural language instructions
- `POST /api/tts` - Generate speech from text using EdgeTTS
- `GET /api/tts` - Get available voice options
- `POST /api/checkout` - Create Stripe checkout session for product purchase
- `GET /api/vibes` - Fetch user's saved vibes
- `POST /api/vibes` - Save a vibe to database
- `DELETE /api/vibes?id=xxx` - Delete a vibe

### Webhook Routes
- `POST /api/webhooks/stripe` - Handle Stripe payment events

---

## 🎯 How It Works

1. **Choose Input Method** - Select from photo, audio, voice, or drawing
2. **Capture Your Vibe** - Upload, record, speak, or draw your inspiration
3. **AI Analysis** - Emotional DNA extracted (colors, mood, tempo, energy, era)
4. **Generation** - Complete brand package created:
   - Logo design
   - Color palette
   - Typography recommendations
   - Marketing copy
   - Product mockups (4 types)
   - Website theme
5. **Results** - View your generated vibe with beautiful tabbed interface
6. **Save to Account** - Click "Save Vibe" to store to your library (requires sign-in)
7. **Manage Library** - View, browse, and delete saved vibes from your personal dashboard

---

## 🚧 TODO / Future Enhancements

### High Priority
- [x] User library/dashboard page - **COMPLETED**
- [x] Save vibes to database - **COMPLETED**
- [ ] Voice refinement system ("make it darker")
- [ ] Database setup guide for Neon PostgreSQL

### Medium Priority
- [ ] Stripe integration for e-commerce
- [ ] Print-on-demand fulfillment (Printful/Printify API)
- [ ] Reverse vibe check (product → melody)
- [ ] EdgeTTS speech-to-speech responses

### Low Priority
- [ ] Community vibe sharing
- [ ] Email confirmations (Resend)
- [ ] Analytics dashboard
- [ ] Mobile app (React Native)

---

## 🐛 Known Limitations

1. **Audio Analysis** - Currently uses placeholder logic; production would need actual audio processing
2. **No Rate Limiting** - Should add rate limits to prevent API abuse
3. **Session Storage** - Results temporarily stored in sessionStorage
4. **Google OAuth** - Requires client ID/secret configuration
5. **Database** - Requires Prisma migrations to be run

---

## 🔒 Security Features

- ✅ Password hashing with bcrypt (12 rounds)
- ✅ JWT-based session tokens
- ✅ Protected API routes with NextAuth
- ✅ SQL injection protection (Prisma)
- ✅ Environment variable security
- ⚠️ TODO: Rate limiting
- ⚠️ TODO: CSRF protection

---

## 📄 License

This project was created as a demonstration of AI-powered creative tools.

---

## 🙏 Credits

- **AI Models**: OpenAI (GPT-5, GPT-Image-1)
- **Framework**: Next.js by Vercel
- **UI**: Tailwind CSS, Framer Motion
- **Auth**: NextAuth.js
- **Database**: Prisma + PostgreSQL

---

## 📞 Support

For issues or questions about the OpenAI API, pricing, or models:
- OpenAI API Docs: https://platform.openai.com/docs
- Pricing: https://platform.openai.com/docs/pricing

For Next.js or development questions:
- Next.js Docs: https://nextjs.org/docs
- Prisma Docs: https://www.prisma.io/docs

---

**Built with ❤️ using Claude Code**
