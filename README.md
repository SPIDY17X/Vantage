
# Vantage - Intelligent Career Growth

Vantage is an AI-powered career development platform that helps users master their professional narrative through resume analysis and bespoke interview simulations.

## Features

- **Resume Analysis**: Intelligent audit of technical and soft skills.
- **Tailored Interviews**: Bespoke questions generated based on your experience and desired proficiency level.
- **AI Evaluation**: Data-driven feedback on technical accuracy, clarity, and problem-solving.
- **Actionable Growth**: Strategic suggestions for skill improvement.

## Tech Stack

- **Framework**: [Next.js 15 (App Router)](https://nextjs.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [ShadCN UI](https://ui.shadcn.com/)
- **Database & Auth**: [Firebase](https://firebase.google.com/)
- **AI Framework**: [Genkit](https://github.com/firebase/genkit)
- **LLM**: Gemini 2.5 Flash

## Getting Started

### Prerequisites

- Node.js 18+
- A Firebase Project

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd vantage
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   Create a `.env.local` file in the root directory and add your Firebase and Genkit credentials (see `.env.example` for reference).

4. Run the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.

## License

MIT
