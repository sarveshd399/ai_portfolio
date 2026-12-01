# AI Portfolio

1. `npx create-next-app@latest ai-portfolio --ts --app --no-tailwind --src-dir=false --import-alias "@/*"`
2. Copy these files over the generated ones (app/, components/, lib/, data/, .env.example).
3. `npm i openai react-markdown`
4. Get a free key at console.groq.com, then `cp .env.example .env.local` and paste it.
5. Put your resume at `public/resume.pdf`.
6. Fill every [TODO] in `data/profile.md`.
7. `npm run dev`, then deploy to Vercel (add GROQ_API_KEY in project settings).
