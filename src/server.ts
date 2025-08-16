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
  // Initialize Payload
  await payload.init({
    secret: process.env.PAYLOAD_SECRET!,
    mongoURL: process.env.MONGODB_URI!,
    express: app,
    onInit: async () => {
      payload.logger.info(`Payload Admin URL: http://localhost:${process.env.PORT || 3000}/admin`)
    },
  } as any)

  // Add your own express routes here

  app.listen(process.env.PORT || 3000)
}

start()