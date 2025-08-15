import { CollectionConfig } from 'payload/types'

export const Notifications: CollectionConfig = {
  slug: 'notifications',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'user', 'type', 'read', 'createdAt'],
  },
  access: {
    create: ({ req }) => {
      // Only system or organizers/admins can create notifications
      return req.user?.role === 'organizer' || req.user?.role === 'admin'
    },
    read: ({ req }) => {
      if (!req.user?.tenant) return false
      
      // Users can only read their own notifications
      if (req.user.role === 'attendee') {
        return {
          user: { equals: req.user.id },
          tenant: { equals: req.user.tenant.id || req.user.tenant },
        }
      }
      
      // Organizers and admins can see all notifications in their tenant
      return {
        tenant: { equals: req.user.tenant.id || req.user.tenant },
      }
    },
    update: ({ req }) => {
      if (!req.user?.tenant) return false
      
      // Users can only update their own notifications (to mark as read)
      if (req.user.role === 'attendee') {
        return {
          user: { equals: req.user.id },
          tenant: { equals: req.user.tenant.id || req.user.tenant },
        }
      }
      
      // Organizers and admins can update all notifications in their tenant
      return {
        tenant: { equals: req.user.tenant.id || req.user.tenant },
      }
    },
    delete: ({ req }) => {
      // Only admins can delete notifications
      return req.user?.role === 'admin'
    },
  },
  fields: [
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'booking',
      type: 'relationship',
      relationTo: 'bookings',
      required: true,
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      options: [
        { label: 'Booking Confirmed', value: 'booking_confirmed' },
        { label: 'Waitlisted', value: 'waitlisted' },
        { label: 'Promoted from Waitlist', value: 'waitlist_promoted' },
        { label: 'Booking Canceled', value: 'booking_canceled' },
      ],
    },
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'message',
      type: 'textarea',
      required: true,
    },
    {
      name: 'read',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'tenant',
      type: 'relationship',
      relationTo: 'tenants',
      required: true,
    },
  ],
  hooks: {
    beforeChange: [
      ({ req, data }) => {
        // Auto-assign tenant for new notifications
        if (req.user?.tenant && !data.tenant) {
          data.tenant = req.user.tenant.id || req.user.tenant
        }
        return data
      },
    ],
  },
  timestamps: true,
}