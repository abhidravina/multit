import { Endpoint } from 'payload/config'
import payload from 'payload'

export const cancelBooking: Endpoint = {
  path: '/cancel-booking',
  method: 'post',
  handler: async (req, res) => {
    try {
      const { bookingId } = req.body

      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' })
      }

      if (!bookingId) {
        return res.status(400).json({ error: 'Booking ID is required' })
      }

      // Find the booking
      const booking = await payload.findByID({
        collection: 'bookings',
        id: bookingId,
        user: req.user,
      })

      if (!booking) {
        return res.status(404).json({ error: 'Booking not found' })
      }

      // Check if user owns this booking or has permission
      if (booking.user !== req.user.id && req.user.role !== 'organizer' && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Not authorized to cancel this booking' })
      }

      // Check if booking is already canceled
      if (booking.status === 'canceled') {
        return res.status(400).json({ error: 'Booking is already canceled' })
      }

      // Update booking status to canceled (hooks will handle waitlist promotion)
      const updatedBooking = await payload.update({
        collection: 'bookings',
        id: bookingId,
        data: {
          status: 'canceled',
        },
        user: req.user,
      })

      res.status(200).json({
        success: true,
        booking: updatedBooking,
        message: 'Booking canceled successfully'
      })
    } catch (error) {
      console.error('Error canceling booking:', error)
      res.status(500).json({ error: 'Internal server error' })
    }
  },
}