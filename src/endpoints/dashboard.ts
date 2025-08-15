import { Endpoint } from 'payload/config'
import payload from 'payload'

export const dashboard: Endpoint = {
  path: '/dashboard',
  method: 'get',
  handler: async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' })
      }

      // Only organizers and admins can access dashboard
      if (req.user.role !== 'organizer' && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Access denied. Organizer role required.' })
      }

      const tenantId = req.user.tenant.id || req.user.tenant

      // Get all events for this tenant
      const allEvents = await payload.find({
        collection: 'events',
        where: {
          tenant: { equals: tenantId },
          ...(req.user.role === 'organizer' ? { organizer: { equals: req.user.id } } : {}),
        },
        user: req.user,
        limit: 1000, // Get all events
        depth: 1,
      })

      // Get upcoming events (future dates)
      const now = new Date()
      const upcomingEvents = allEvents.docs.filter(event => new Date(event.date as string) > now)

      // Get booking counts for each upcoming event
      const eventsWithBookingCounts = await Promise.all(
        upcomingEvents.map(async (event) => {
          const [confirmedBookings, waitlistedBookings, canceledBookings] = await Promise.all([
            payload.find({
              collection: 'bookings',
              where: {
                event: { equals: event.id },
                status: { equals: 'confirmed' },
              },
              user: req.user,
              limit: 0, // Just get count
            }),
            payload.find({
              collection: 'bookings',
              where: {
                event: { equals: event.id },
                status: { equals: 'waitlisted' },
              },
              user: req.user,
              limit: 0,
            }),
            payload.find({
              collection: 'bookings',
              where: {
                event: { equals: event.id },
                status: { equals: 'canceled' },
              },
              user: req.user,
              limit: 0,
            }),
          ])

          const confirmedCount = confirmedBookings.totalDocs
          const waitlistedCount = waitlistedBookings.totalDocs
          const canceledCount = canceledBookings.totalDocs
          const percentageFilled = Math.round((confirmedCount / (event.capacity as number)) * 100)

          return {
            ...event,
            confirmedCount,
            waitlistedCount,
            canceledCount,
            percentageFilled,
          }
        })
      )

      // Calculate summary analytics for all events in tenant
      const [
        totalConfirmedBookings,
        totalWaitlistedBookings,
        totalCanceledBookings
      ] = await Promise.all([
        payload.find({
          collection: 'bookings',
          where: {
            tenant: { equals: tenantId },
            status: { equals: 'confirmed' },
          },
          user: req.user,
          limit: 0,
        }),
        payload.find({
          collection: 'bookings',
          where: {
            tenant: { equals: tenantId },
            status: { equals: 'waitlisted' },
          },
          user: req.user,
          limit: 0,
        }),
        payload.find({
          collection: 'bookings',
          where: {
            tenant: { equals: tenantId },
            status: { equals: 'canceled' },
          },
          user: req.user,
          limit: 0,
        }),
      ])

      // Get recent activity (last 5 booking logs)
      const recentActivity = await payload.find({
        collection: 'booking-logs',
        where: {
          tenant: { equals: tenantId },
        },
        user: req.user,
        sort: '-createdAt',
        limit: 5,
        depth: 2, // Populate relations
      })

      const summaryAnalytics = {
        totalEvents: allEvents.totalDocs,
        totalConfirmedBookings: totalConfirmedBookings.totalDocs,
        totalWaitlistedBookings: totalWaitlistedBookings.totalDocs,
        totalCanceledBookings: totalCanceledBookings.totalDocs,
        upcomingEventsCount: upcomingEvents.length,
      }

      res.status(200).json({
        success: true,
        upcomingEvents: eventsWithBookingCounts,
        summaryAnalytics,
        recentActivity: recentActivity.docs,
      })
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      res.status(500).json({ error: 'Internal server error' })
    }
  },
}