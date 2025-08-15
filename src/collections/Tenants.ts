import { CollectionConfig } from 'payload/types'

export const Tenants: CollectionConfig = {
  slug: 'tenants',
  admin: {
    useAsTitle: 'name',
  },
  access: {
    // Only admins can create/update/delete tenants
    create: ({ req }) => req.user?.role === 'admin',
    read: ({ req }) => {
      // Users can only read their own tenant
      if (req.user?.role === 'admin') {
        return true
      }
      return {
        id: {
          equals: req.user?.tenant?.id || req.user?.tenant,
        },
      }
    },
    update: ({ req }) => req.user?.role === 'admin',
    delete: ({ req }) => req.user?.role === 'admin',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      unique: true,
    },
  ],
  timestamps: true,
}