import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// `npm run dev` has no server functions, so this answers /api/tutor with the same code as the live site.
// It reads GROQ_API_KEY from .env.local, which Git ignores.
function tutorInDev(env) {
  return {
    name: 'tutor-in-dev',
    configureServer(server) {
      server.middlewares.use('/api/tutor', async (req, res) => {
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        let data = null
        try {
          data = JSON.parse(Buffer.concat(chunks).toString())
        } catch {
          // handleTutor answers "Invalid request"
        }
        const { handleTutor } = await server.ssrLoadModule('/lib/tutor.js')
        const { status, body } = await handleTutor(data, env)
        res.statusCode = status
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(body))
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), tutorInDev(loadEnv(mode, process.cwd(), 'GROQ_'))],
  // Read by src/hooks/useToday.js.
  define: { __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)) },
}))
