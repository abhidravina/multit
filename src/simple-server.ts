import express from 'express'
import payload from 'payload'
import { config } from 'dotenv'

config()

const app = express()

// Redirect root to Admin panel
app.get('/', (_, res) => {
  res.redirect('/admin')
})

const start = async () => {
  try {
    console.log('🚀 Starting Payload...')
    
    // Initialize Payload with simple configuration
    await payload.init({
      secret: process.env.PAYLOAD_SECRET!,
      mongoURL: process.env.MONGODB_URI!,
      express: app,
      onInit: async () => {
        payload.logger.info(`✅ Payload Admin URL: http://localhost:${process.env.PORT || 3000}/admin`)
      },
    } as any)

    const port = process.env.PORT || 3000
    app.listen(port, () => {
      console.log(`🎉 Server running on port ${port}`)
    })
  } catch (error) {
    console.error('❌ Error starting server:', error)
    process.exit(1)
  }
}

start()