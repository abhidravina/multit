import { CollectionConfig } from 'payload/types'

export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    useAsTitle: 'title',
  },
  access: {
    create: ({ req }) => {
      // Only organizers and admins can create events
      return req.user?.role === 'organizer' || req.user?.role === 'admin'
    },
    read: ({ req }) => {
      // Users can only read events from their own tenant
      if (!req.user?.tenant) return false
      
      return {
        tenant: {
          equals: req.user.tenant.id || req.user.tenant,
        },
      }
    },
    update: ({ req }) => {
      // Only the organizer who created the event or admins can update
      if (req.user?.role === 'admin') return true
      if (req.user?.role === 'organizer') {
        return {
          tenant: {
            equals: req.user.tenant.id || req.user.tenant,
          },
          organizer: {
            equals: req.user.id,
          },
        }
      }
      return false
    },
    delete: ({ req }) => {
      // Only the organizer who created the event or admins can delete
      if (req.user?.role === 'admin') return true
      if (req.user?.role === 'organizer') {
        return {
          tenant: {
            equals: req.user.tenant.id || req.user.tenant,
          },
          organizer: {
            equals: req.user.id,
          },
        }
      }
      return false
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'description',
      type: 'richText',
      required: true,
    },
    {
      name: 'date',
      type: 'date',
      required: true,
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
      },
    },
    {
      name: 'capacity',
      type: 'number',
      required: true,
      min: 1,
      admin: {
        description: 'Maximum number of attendees for this event',
      },
    },
    {
      name: 'organizer',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      filterOptions: {
        role: { equals: 'organizer' },
      },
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
        // Auto-assign tenant and organizer for new events
        if (req.user?.tenant && !data.tenant) {
          data.tenant = req.user.tenant.id || req.user.tenant
        }
        if (req.user?.role === 'organizer' && !data.organizer) {
          data.organizer = req.user.id
        }
        return data
      },
    ],
  },
  timestamps: true,
}