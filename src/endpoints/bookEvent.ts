import { Endpoint } from 'payload/config'
import payload from 'payload'

export const bookEvent: Endpoint = {
  path: '/book-event',
  method: 'post',
  handler: async (req, res) => {
    try {
      const { eventId } = req.body

      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' })
      }

      if (!eventId) {
        return res.status(400).json({ error: 'Event ID is required' })
      }

      // Check if event exists and user has access
      const event = await payload.findByID({
        collection: 'events',
        id: eventId,
        user: req.user,
      })

      if (!event) {
        return res.status(404).json({ error: 'Event not found' })
      }

      // Check if user already has a booking for this event
      const existingBooking = await payload.find({
        collection: 'bookings',
        where: {
          event: { equals: eventId },
          user: { equals: req.user.id },
          status: { not_equals: 'canceled' },
        },
        user: req.user,
      })

      if (existingBooking.totalDocs > 0) {
        return res.status(400).json({ error: 'You already have a booking for this event' })
      }

      // Create the booking (the hooks will handle capacity checking and status setting)
      const booking = await payload.create({
        collection: 'bookings',
        data: {
          event: eventId,
          user: req.user.id,
          tenant: req.user.tenant.id || req.user.tenant,
        },
        user: req.user,
      })

      // Fetch the updated booking with populated relations
      const populatedBooking = await payload.findByID({
        collection: 'bookings',
        id: booking.id,
        user: req.user,
      })

      res.status(201).json({
        success: true,
        booking: populatedBooking,
        message: populatedBooking.status === 'confirmed' 
          ? 'Booking confirmed successfully' 
          : 'Added to waitlist - event is currently full'
      })
    } catch (error) {
      console.error('Error booking event:', error)
      res.status(500).json({ error: 'Internal server error' })
    }
  },
}