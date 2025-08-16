import { CollectionConfig } from 'payload/types'

export const BookingLogs: CollectionConfig = {
  slug: 'booking-logs',
  admin: {
    useAsTitle: 'action',
    defaultColumns: ['action', 'booking', 'user', 'event', 'createdAt'],
  },
  access: {
    create: ({ req }) => {
      // Only system or organizers/admins can create logs
      return req.user?.role === 'organizer' || req.user?.role === 'admin'
    },
    read: ({ req }) => {
      if (!req.user?.tenant) return false
      
      // Attendees cannot read logs
      if (req.user.role === 'attendee') {
        return false
      }
      
      // Organizers and admins can see all logs in their tenant
      return {
        tenant: { equals: req.user.tenant.id || req.user.tenant },
      }
    },
    update: ({ req }) => {
      // Only admins can update logs
      return req.user?.role === 'admin'
    },
    delete: ({ req }) => {
      // Only admins can delete logs
      return req.user?.role === 'admin'
    },
  },
  fields: [
    {
      name: 'booking',
      type: 'relationship',
      relationTo: 'bookings',
      required: true,
    },
    {
      name: 'event',
      type: 'relationship',
      relationTo: 'events',
      required: true,
    },
    {
      name: 'user',
      type: 'relationship',
      relationTo: 'users',
      required: true,
    },
    {
      name: 'action',
      type: 'select',
      required: true,
      options: [
        { label: 'Create Request', value: 'create_request' },
        { label: 'Auto Waitlist', value: 'auto_waitlist' },
        { label: 'Auto Confirm', value: 'auto_confirm' },
        { label: 'Promote from Waitlist', value: 'promote_from_waitlist' },
        { label: 'Cancel Confirmed', value: 'cancel_confirmed' },
      ],
    },
    {
      name: 'note',
      type: 'text',
      required: true,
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
        // Auto-assign tenant for new logs
        if (req.user?.tenant && !data.tenant) {
          data.tenant = req.user.tenant.id || req.user.tenant
        }
        return data
      },
    ],
  },
  timestamps: true,
}