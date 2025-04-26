# **App Name**: QuantStrategies Hub

## Core Features:

- Strategy Showcase: Display a landing page with a market snapshot and a list of trading strategies.
- Strategy Details: Implement dedicated pages for each trading strategy, such as Dogs of Dow, FAANG Momentum, etc.
- User Authentication: Implement Firebase Authentication (email/Google) to allow users to create accounts and manage their watchlist.

## Style Guidelines:

- Primary color: Dark gray (#333) for a professional, modern look.
- Secondary color: Light gray (#f0f0f0) for backgrounds and subtle contrasts.
- Accent: Teal (#008080) for interactive elements and highlights.
- Use a clean and responsive layout that adapts to different screen sizes.
- Use modern and consistent icons from libraries like Material Design Icons.

## Original User Request:
Below is a **copy-paste-ready “scaffolding prompt”** that you can drop directly into **Cursor** or **Windsurf** (or any GPT-powered code-gen IDE).  
It tells the model to generate an **entire, runnable React 18 + Vite + Firebase project**, complete with routing, pages for each trading algorithm, a Support page, and a Post-Ideas community page.

---

## 🚀 *Prompt: Generate Full React 18 + Firebase App for “QuantStrategies Hub”*

> **You are** a senior full-stack engineer tasked with scaffolding a production-ready React 18 + TypeScript application called **“QuantStrategies Hub.”**  
> The stack is **Vite + React 18 + TanStack Router (or React Router 6.22)** on the front-end and **Firebase** (Auth, Firestore, Cloud Functions, Hosting) on the back-end.

> ### **Functional Scope**
> 1. **Home (/)** – landing page with market snapshot & list of strategies.  
> 2. **Strategy Pages** (lazy-loaded under `/strategies/*`)  
>    * Dogs of Dow – `/strategies/dogs-of-dow`  
>    * FAANG Momentum – `/strategies/faang`  
>    * Min-Variance – `/strategies/min-variance`  
>    * Trend-Following – `/strategies/trend`  
>    * Seasonal Rotation – `/strategies/seasonal`  
>    * Kelly Optimal – `/strategies/kelly`  
> 3. **Support (/support)** – FAQs, contact form (writes to Firestore).  
> 4. **Post Ideas (/ideas)** – list + up-vote; new idea dialog (Firestore).  
> 5. **Auth** – Firebase Auth (email/Google); gated “My Watchlist” in header.  
> 6. **Real-Time Quotes** – mock via WebSocket helper; placeholder hooks ready for Polygon/IEX → Cloud Function → Firestore stream.  
> 7. **Responsive, dark-mode-ready UI** – Tailwind CSS v3.  
> 8. **Testing** – Jest + React Testing Library samples; Cypress E2E stub.  
> 9. **CI/CD** – GitHub Actions workflow to build & deploy to Firebase Hosting (preview + prod).

> ### **Output / File-Generation Rules**
> * **Emit a complete file tree**.  
> * For each file, start with <code>\`\`\`filepath</code> (e.g. <code>\`\`\`src/pages/Home.tsx</code>).  
> * After the path line, put the full file contents; close with <code>\`\`\`</code>.  
> * Include all essential files:  
>    * `package.json`, `vite.config.ts`, `tsconfig.json`, `.firebaserc`, `firebase.json`, `.github/workflows/deploy.yml`, `README.md`.  
>    * Source: `src/main.tsx`, `src/App.tsx`, `src/routes.tsx` (or TanStack equivalent), `src/components/*`, `src/pages/*`, hooks, context, Firebase config.  
> * Keep **only one file per fenced block**; do **not** nest multiple files in the same block.  
> * Provide minimal but functional strategy page implementations: fetch mock data from `/data/{strategy}.json` (include these JSON fixtures).  
> * Use [@mui/icons-material] or lucide-react for icons (MIT-licensed).  
> * Ensure the project **compiles & runs** with `npm i && npm run dev` and deploys with `npm run deploy` (Firebase CLI).  
> * After the code, append **Setup & Run Instructions** in markdown.

> ### **Non-Functional**
> * TypeScript everywhere, strict mode on.  
> * Lint/format: ESLint (+ eslint-plugin-react-hooks) & Prettier configs.  
> * Use environment variables via `import.meta.env` for API keys.  
> * Include a `.env.example`.  
> * Explain where to plug real market-data & Cloud Functions (TODO comments).  

> **Begin generating files now.** No placeholders like “TODO: fill in”; provide working stubs where full impls are lengthy. Finish with the markdown instructions section.
  