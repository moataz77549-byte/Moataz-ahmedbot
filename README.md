# Moataz AI Platform

**Moataz AI Platform** is an advanced, cloud-based AI solutions hub designed for high-performance chat, comprehensive document analysis, and professional AI-driven workflows. Engineered by Moataz Al-Alqami, this platform prioritizes a modern user experience, multi-provider AI integration, and robust privacy.

## Features

*   **Modern SaaS UI:** A clean, professional interface with a premium light theme, intuitive navigation, and a responsive design optimized for various devices.
*   **Advanced Chat Experience:** A ChatGPT-like interactive chat interface featuring real-time streaming responses, message history, and the ability to select different AI models. Includes typing indicators, message timestamps, and controls for copying, regenerating, editing, and pinning messages.
*   **Multi-Provider AI Integration:** Seamless integration with leading AI providers such as OpenModel and OpenAI, allowing users to leverage diverse model capabilities through a unified interface.
*   **Comprehensive File Management & Analysis:** Supports uploading and analyzing various document types including PDF, DOCX, TXT, CSV, XLSX, PPTX, and images. Features drag-and-drop functionality, upload progress indicators, and a dedicated sidebar for managing attached files.
*   **Arabic-First Design:** Optimized for right-to-left (RTL) languages, featuring premium Arabic typography with Google Fonts (IBM Plex Sans Arabic, Cairo) for enhanced readability.
*   **Privacy-Centric Security:** All API keys are securely stored locally within the user's browser using AES-256 encryption, ensuring that sensitive credentials are never transmitted to external servers directly from the client.
*   **AI-Assisted PPTX Generation:** A dedicated module for generating professional PowerPoint presentations from AI-generated slide outlines, utilizing client-side PPTX creation capabilities.
*   **Literature Review Workspace:** A specialized tool for comparing studies and generating structured Arabic markdown comparison matrices.
*   **Image Analysis (Vision):** Includes capabilities for image description, Optical Character Recognition (OCR), and generating UI-to-HTML code from image inputs.
*   **Code Assistance:** Offers presets for code performance optimization, security review, code translation, and refactoring.

## Architecture

The Moataz AI Platform follows a modern frontend-centric architecture:

*   **Frontend:** Built with React 19, Vite, and Tailwind CSS 4, providing a fast, responsive, and component-based user interface.
*   **API Gateway Proxy:** All AI API calls from the frontend are routed through a proxy mechanism. During development, Vite's `server.proxy` redirects `/api` requests. In production, Vercel's rewrite rules handle the redirection of `/api/:path*` to an external AI router (e.g., `https://router.bynara.id/:path*`). This architecture ensures that the frontend remains static while securely interacting with various AI backend services.
*   **Client-Side Processing:** Utilizes client-side libraries for heavy lifting tasks such as PDF document parsing (PDF.js), PowerPoint generation (PptxGenJS), Markdown rendering (Marked.js), and syntax highlighting (PrismJS).
*   **Local Storage for API Keys:** API keys are managed and stored client-side in `localStorage`, encrypted to enhance user privacy and security.

## Technologies

*   **Frontend Framework:** React 19
*   **Build Tool:** Vite 6.x
*   **Styling:** Tailwind CSS 4, Autoprefixer
*   **Language:** TypeScript 5.x
*   **Icons:** Lucide React
*   **Typography:** Google Fonts (IBM Plex Sans Arabic, Cairo, Inter, JetBrains Mono)
*   **AI Integration:** OpenModel API, OpenAI SDK (via proxy)
*   **Client-Side Libraries:**
    *   `marked.js`: For Markdown rendering.
    *   `pdf.js`: For client-side PDF document parsing and text extraction.
    *   `pptxgenjs`: For client-side PowerPoint presentation generation.
    *   `prism.js`: For syntax highlighting in code blocks.
*   **Development Dependencies:** `express`, `dotenv` (though not actively used in the current frontend logic for env vars, present in `package.json`), `motion` (present in `package.json` but not explicitly used in `App.tsx` or main components).

## Installation

To set up the Moataz AI Platform locally, follow these steps:

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/moataz77549-byte/moataz-ai-dashboard.git
    cd moataz-ai-dashboard
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or yarn install
    # or pnpm install
    ```

3.  **Configure API Keys:**
    The platform requires API keys for AI providers. These keys are stored locally in your browser's `localStorage`. You will need to enter your API key(s) in the **Settings** tab of the application once it's running.

    *Note: While a `.env.example` file might be present in the repository, the current frontend implementation manages API keys directly within the browser's local storage for enhanced privacy and client-side control. The `vite.config.ts` is configured to proxy `/api` requests to an external router, so direct environment variables for API keys are not consumed by the frontend at runtime.* 

## Running Locally

To run the development server:

```bash
npm run dev
# or yarn dev
# or pnpm dev
```

This will start the application on `http://localhost:3000` (or another available port). The Vite development server is configured to proxy `/api` requests to `https://router.bynara.id`.

## Deployment

The Moataz AI Platform is designed for deployment as a static site with an API gateway. It is directly compatible with platforms like Vercel.

**Vercel Deployment:**

The `vercel.json` file configures Vercel to serve the static frontend and redirect API requests:

```json
{
  "rewrites": [
    { "source": "/api/(.*)", "destination": "https://router.bynara.id/$1" }
  ]
}
```

This setup allows for a performant static frontend while securely routing AI API calls to an external service.

## AI Providers

The platform supports integration with multiple AI providers, with model routing handled by an external API gateway.

**Currently supported providers and models:**

*   **OpenModel:**
    *   `mistral-large-latest`: Advanced European model for complex text processing (128K tokens).
*   **OpenAI:**
    *   `gpt-4o`: OpenAI's latest multimodal model, combining speed with superior intelligence (128K tokens).
*   **Anthropic (Claude):**
    *   `claude-3-5-sonnet`: Known for exceptional writing capabilities and deep contextual understanding (200K tokens).

Users can select their preferred model within the application's chat interface and configure API keys in the settings.

## Screenshots

*(Screenshots will be added here to visually represent the platform's features and UI.)*

## Project Structure

```
moataz-ai-dashboard/
├── public/                     # Static assets (e.g., images, favicon)
├── src/                        # Source code
│   ├── App.tsx                 # Main application component and routing
│   ├── index.css               # Global styles and Tailwind CSS directives
│   ├── main.tsx                # Entry point for React application
│   ├── types.ts                # TypeScript type definitions
│   ├── components/             # Reusable UI components and feature tabs
│   │   ├── ChatTab.tsx         # Smart Chat interface
│   │   ├── PdfTab.tsx          # Document management and analysis
│   │   ├── LiteratureTab.tsx   # Literature review workspace
│   │   ├── PptxTab.tsx         # PowerPoint generation module
│   │   ├── VisionTab.tsx       # Image analysis and UI-to-HTML generation
│   │   ├── CodeTab.tsx         # Code assistance and refactoring
│   │   └── SettingsTab.tsx     # Application settings and API key management
│   └── lib/                    # Utility functions and API integrations
│       └── api.ts              # API client for AI provider interaction
├── index.html                  # Main HTML file, includes CDN scripts for external libraries
├── package.json                # Project dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite build configuration, including API proxy setup
└── vercel.json                 # Vercel deployment configuration
```

## Roadmap

*   **Enhanced Multi-Provider Support:** Expand direct integration with more AI providers (e.g., Google Gemini, Cohere) with dedicated configuration options.
*   **Advanced Document Interaction:** Implement deeper interactive capabilities for PDF and other document types, including annotation and direct editing within the platform.
*   **User Authentication & Profiles:** Introduce user authentication, personalized settings, and chat history synchronization across devices.
*   **Customizable Workflows:** Allow users to create and save custom AI workflows and prompts for specific tasks.
*   **Mobile Application:** Develop native mobile applications for iOS and Android.

## License

This project is licensed under the Apache-2.0 License. See the `LICENSE` file for details.

---

**Developed and Engineered by Moataz Al-Alqami**
© 2026 Moataz AI Platform. All rights reserved.
