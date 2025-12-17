# Multishots 🎨

> **One concept. Three AI perspectives. Three unique images.**

Multishots is a high-performance web application that visualizes how different AI models interpret the same creative concept. Enter a simple idea, and watch as three distinct LLMs expand it into detailed prompts, then see those interpretations brought to life through different image generation models.

## ✨ Features

- **Multi-Model Pipeline**: Simultaneous processing across Claude 3 Haiku, Llama 3, and Gemini Flash
- **Real-Time Updates**: Server-Sent Events (SSE) streaming for live generation progress
- **Beautiful UI**: Premium search-style interface with responsive masonry gallery
- **Interactive Cards**: Hover to reveal prompts, model info, and copy functionality
- **Docker Ready**: Fully containerized for easy deployment and self-hosting
- **Zero Configuration**: Simple environment variable setup

## 🚀 Quick Start

### Prerequisites

- Node.js 20+ or Docker
- [OpenRouter API Key](https://openrouter.ai/keys)

### Self-Hosting with Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/multishots.git
   cd multishots
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

   Edit `.env.local` and add your OpenRouter API key:
   ```env
   OPENROUTER_API_KEY=sk-or-v1-...
   ```

3. **Run with Docker Compose**
   ```bash
   docker-compose up
   ```

4. **Open your browser**
   ```
   http://localhost:3000
   ```

That's it! 🎉

### Local Development

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your OpenRouter API key
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   npm start
   ```

## 🐳 Docker Deployment

### Build Docker Image

```bash
docker build -t multishots .
```

### Run Container

```bash
docker run -p 3000:3000 \
  -e OPENROUTER_API_KEY=your_key_here \
  multishots
```

### Deploy to Google Cloud Run

1. **Build and tag for Google Container Registry**
   ```bash
   docker build -t gcr.io/YOUR_PROJECT_ID/multishots .
   docker push gcr.io/YOUR_PROJECT_ID/multishots
   ```

2. **Deploy to Cloud Run**
   ```bash
   gcloud run deploy multishots \
     --image gcr.io/YOUR_PROJECT_ID/multishots \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --set-env-vars OPENROUTER_API_KEY=your_key_here
   ```

## 🎯 How It Works

### The Generation Pipeline

1. **User Input**: Enter a creative concept (e.g., "A cyberpunk detective")

2. **Prompt Expansion** (Parallel):
   - Claude 3 Haiku enhances the prompt
   - Llama 3 creates its interpretation
   - Gemini Flash generates its version

3. **Image Generation**:
   - Prompt 1 → Flux Schnell
   - Prompt 2 → Stable Diffusion XL
   - Prompt 3 → Flux Pro

4. **Results**: Three unique images, each showing a different AI perspective

### Technology Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **API**: OpenRouter (unified LLM & image API)
- **Streaming**: Server-Sent Events (SSE)
- **Deployment**: Docker + Google Cloud Run

## ⚙️ Configuration

### Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `OPENROUTER_API_KEY` | Yes | - | Your OpenRouter API key |
| `OPENROUTER_BASE_URL` | No | `https://openrouter.ai/api/v1` | OpenRouter API base URL |

### Model Configuration

Image models can be configured in `lib/constants.ts`:

```typescript
// Currently using FREE tier Gemini 2.5 Flash Image for all generations
export const IMAGE_MODELS: Record<number, { id: string; type: ImageModel }> = {
  0: { id: 'google/gemini-2.5-flash-image-preview:free', type: 'flux-schnell' },
  1: { id: 'google/gemini-2.5-flash-image-preview:free', type: 'sdxl' },
  2: { id: 'google/gemini-2.5-flash-image-preview:free', type: 'flux-pro' },
};
```

## 💰 Cost Estimates

**Current configuration uses 100% FREE models:**

- **Text Generation (3 LLMs)**: FREE (with rate limits)
  - Claude 3.5 Haiku
  - Llama 3.1 8B Instruct
  - Gemini 2.0 Flash Exp
- **Image Generation (3 images)**: FREE (with rate limits)
  - Gemini 2.5 Flash Image Preview (Free tier)

**Total cost per generation**: $0.00 ✨

**Rate Limits**:
- Free tier: 50 requests/day total
- With $10+ credit purchase: 1000 requests/day

**Note**: You can upgrade to paid models in `lib/constants.ts` for higher quality and no rate limits.

## 🛠️ Development

### Project Structure

```
multishots/
├── app/
│   ├── api/
│   │   ├── generate/route.ts    # Main SSE streaming endpoint
│   │   └── health/route.ts      # Health check
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Main page
│   └── globals.css              # Global styles
├── components/
│   ├── HeroInput.tsx            # Search-style input
│   ├── ImageCard.tsx            # Result card with hover
│   ├── MasonryGallery.tsx       # Responsive grid
│   └── PipelineStatus.tsx       # Real-time loading states
├── hooks/
│   └── useGeneratePipeline.ts   # Client-side state & SSE
├── lib/
│   ├── openrouter.ts            # OpenRouter API client
│   ├── types.ts                 # TypeScript definitions
│   └── constants.ts             # Configuration
└── Dockerfile                   # Production container
```

### Key Files

- **`app/api/generate/route.ts`**: Core pipeline orchestration with SSE streaming
- **`lib/openrouter.ts`**: OpenRouter API integration with retry logic
- **`hooks/useGeneratePipeline.ts`**: Client-side state management and EventSource handling

## 🧪 Testing

```bash
# Run linter
npm run lint

# Type checking
npm run build

# Manual testing
npm run dev
```

## 📝 License

MIT License - see [LICENSE](LICENSE) file for details

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🙏 Acknowledgments

- Powered by [OpenRouter](https://openrouter.ai)
- Built with [Next.js](https://nextjs.org)
- Styled with [Tailwind CSS](https://tailwindcss.com)

## 📧 Support

For issues and questions, please [open an issue](https://github.com/yourusername/multishots/issues) on GitHub.

---

**Made with ❤️ for the AI community**
