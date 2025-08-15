import { Endpoint } from 'payload/config'
import payload from 'payload'

export const markNotificationRead: Endpoint = {
  path: '/notifications/:id/read',
  method: 'post',
  handler: async (req, res) => {
    try {
      const { id } = req.params

      if (!req.user) {
        return res.status(401).json({ error: 'Authentication required' })
      }

      if (!id) {
        return res.status(400).json({ error: 'Notification ID is required' })
      }

      // Find the notification
      const notification = await payload.findByID({
        collection: 'notifications',
        id,
        user: req.user,
      })

      if (!notification) {
        return res.status(404).json({ error: 'Notification not found' })
      }

      // Check if user owns this notification
      if (notification.user !== req.user.id) {
        return res.status(403).json({ error: 'Not authorized to mark this notification as read' })
      }

      // Mark notification as read
      const updatedNotification = await payload.update({
        collection: 'notifications',
        id,
        data: {
          read: true,
        },
        user: req.user,
      })

      res.status(200).json({
        success: true,
        notification: updatedNotification,
        message: 'Notification marked as read'
      })
    } catch (error) {
      console.error('Error marking notification as read:', error)
      res.status(500).json({ error: 'Internal server error' })
    }
  },
}