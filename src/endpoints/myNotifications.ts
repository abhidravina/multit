import { Endpoint } from 'payload/config'
import payload from 'payload'

export const myNotifications: Endpoint = {
  path: '/my-notifications',
  method: 'get',
  handler: async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' })
      }

      const { unreadOnly } = req.query

      const whereClause: any = {
        user: { equals: req.user.id },
        tenant: { equals: req.user.tenant.id || req.user.tenant },
      }

      // Filter for unread notifications if requested
      if (unreadOnly === 'true') {
        whereClause.read = { equals: false }
      }

      // Get all notifications for the current user
      const notifications = await payload.find({
        collection: 'notifications',
        where: whereClause,
        user: req.user,
        sort: '-createdAt',
        depth: 2, // Populate related fields
      })

      // Count unread notifications
      const unreadCount = await payload.find({
        collection: 'notifications',
        where: {
          user: { equals: req.user.id },
          tenant: { equals: req.user.tenant.id || req.user.tenant },
          read: { equals: false },
        },
        user: req.user,
        limit: 0, // Just get count
      })

      res.status(200).json({
        success: true,
        notifications: notifications.docs,
        totalDocs: notifications.totalDocs,
        unreadCount: unreadCount.totalDocs,
        totalPages: notifications.totalPages,
        page: notifications.page,
        hasPrevPage: notifications.hasPrevPage,
        hasNextPage: notifications.hasNextPage,
      })
    } catch (error) {
      console.error('Error fetching user notifications:', error)
      res.status(500).json({ error: 'Internal server error' })
    }
  },
}