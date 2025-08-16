import { Endpoint } from 'payload/config'
import payload from 'payload'

export const myBookings: Endpoint = {
  path: '/my-bookings',
  method: 'get',
  handler: async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' })
      }

      // Get all bookings for the current user
      const bookings = await payload.find({
        collection: 'bookings',
        where: {
          user: { equals: req.user.id },
          tenant: { equals: req.user.tenant.id || req.user.tenant },
        },
        user: req.user,
        sort: '-createdAt',
        depth: 2, // Populate related fields
      })

      res.status(200).json({
        success: true,
        bookings: bookings.docs,
        totalDocs: bookings.totalDocs,
        totalPages: bookings.totalPages,
        page: bookings.page,
        hasPrevPage: bookings.hasPrevPage,
        hasNextPage: bookings.hasNextPage,
      })
    } catch (error) {
      console.error('Error fetching user bookings:', error)
      res.status(500).json({ error: 'Internal server error' })
    }
  },
}