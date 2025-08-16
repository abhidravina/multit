import { CollectionConfig } from 'payload/types'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: true,
  admin: {
    useAsTitle: 'email',
  },
  access: {
    create: () => true, // Allow user registration
    read: ({ req }) => {
      // Users can only read users from their own tenant
      if (!req.user?.tenant) return false
      
      return {
        tenant: {
          equals: req.user.tenant.id || req.user.tenant,
        },
      }
    },
    update: ({ req, id }) => {
      // Users can only update themselves, organizers can update attendees in their tenant
      if (req.user?.role === 'admin') return true
      if (req.user?.id === id) return true
      if (req.user?.role === 'organizer') {
        return {
          tenant: {
            equals: req.user.tenant.id || req.user.tenant,
          },
          role: {
            equals: 'attendee',
          },
        }
      }
      return false
    },
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'attendee',
      options: [
        { label: 'Attendee', value: 'attendee' },
        { label: 'Organizer', value: 'organizer' },
        { label: 'Admin', value: 'admin' },
      ],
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
        // Auto-assign tenant to new users based on the creating user's tenant
        if (req.user?.tenant && !data.tenant) {
          data.tenant = req.user.tenant.id || req.user.tenant
        }
        return data
      },
    ],
  },
  timestamps: true,
}