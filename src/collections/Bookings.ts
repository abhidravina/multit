import { CollectionConfig } from 'payload/types'
import payload from 'payload'

export const Bookings: CollectionConfig = {
  slug: 'bookings',
  admin: {
    useAsTitle: 'id',
    defaultColumns: ['event', 'user', 'status', 'createdAt'],
  },
  access: {
    create: ({ req }) => {
      // Only authenticated users can create bookings
      return !!req.user
    },
    read: ({ req }) => {
      if (!req.user?.tenant) return false
      
      // Attendees can only see their own bookings
      if (req.user.role === 'attendee') {
        return {
          user: { equals: req.user.id },
          tenant: { equals: req.user.tenant.id || req.user.tenant },
        }
      }
      
      // Organizers and admins can see all bookings in their tenant
      return {
        tenant: { equals: req.user.tenant.id || req.user.tenant },
      }
    },
    update: ({ req }) => {
      // Only admins and organizers can update bookings
      if (req.user?.role === 'admin' || req.user?.role === 'organizer') {
        return {
          tenant: { equals: req.user.tenant.id || req.user.tenant },
        }
      }
      return false
    },
    delete: ({ req }) => {
      // Only admins can delete bookings
      return req.user?.role === 'admin'
    },
  },
  fields: [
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
      name: 'status',
      type: 'select',
      required: true,
      options: [
        { label: 'Confirmed', value: 'confirmed' },
        { label: 'Waitlisted', value: 'waitlisted' },
        { label: 'Canceled', value: 'canceled' },
      ],
      defaultValue: 'confirmed',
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
      async ({ req, data, operation }) => {
        // Auto-assign tenant for new bookings
        if (req.user?.tenant && !data.tenant) {
          data.tenant = req.user.tenant.id || req.user.tenant
        }
        
        // Auto-assign user for new bookings
        if (req.user?.id && !data.user) {
          data.user = req.user.id
        }

        return data
      },
    ],
    afterChange: [
      async ({ req, doc, operation, previousDoc }) => {
        try {
          if (operation === 'create') {
            // Check event capacity and set appropriate status
            const event = await payload.findByID({
              collection: 'events',
              id: doc.event,
            })

            // Count confirmed bookings for this event
            const confirmedBookings = await payload.find({
              collection: 'bookings',
              where: {
                event: { equals: doc.event },
                status: { equals: 'confirmed' },
              },
            })

            let finalStatus = 'confirmed'
            let notificationType = 'booking_confirmed'
            let logAction = 'auto_confirm'

            // If event is at capacity, set to waitlisted
            if (confirmedBookings.totalDocs >= (event.capacity as number)) {
              finalStatus = 'waitlisted'
              notificationType = 'waitlisted'
              logAction = 'auto_waitlist'

              // Update the booking status
              await payload.update({
                collection: 'bookings',
                id: doc.id,
                data: { status: finalStatus },
              })
            }

            // Create notification
            await payload.create({
              collection: 'notifications',
              data: {
                user: doc.user,
                booking: doc.id,
                type: notificationType,
                title: finalStatus === 'confirmed' ? 'Booking Confirmed' : 'Added to Waitlist',
                message: finalStatus === 'confirmed' 
                  ? `Your booking for "${event.title}" has been confirmed.`
                  : `You have been added to the waitlist for "${event.title}".`,
                read: false,
                tenant: doc.tenant,
              },
            })

            // Create booking log
            await payload.create({
              collection: 'booking-logs',
              data: {
                booking: doc.id,
                event: doc.event,
                user: doc.user,
                action: logAction,
                note: finalStatus === 'confirmed' 
                  ? 'Booking automatically confirmed'
                  : 'Event at capacity, added to waitlist',
                tenant: doc.tenant,
              },
            })
          }

          // Handle status changes for existing bookings
          if (operation === 'update' && previousDoc?.status !== doc.status) {
            const event = await payload.findByID({
              collection: 'events',
              id: doc.event,
            })

            let notificationType = ''
            let logAction = ''
            let notificationTitle = ''
            let notificationMessage = ''

            switch (doc.status) {
              case 'confirmed':
                notificationType = 'booking_confirmed'
                logAction = 'auto_confirm'
                notificationTitle = 'Booking Confirmed'
                notificationMessage = `Your booking for "${event.title}" has been confirmed.`
                break
              case 'waitlisted':
                notificationType = 'waitlisted'
                logAction = 'auto_waitlist'
                notificationTitle = 'Added to Waitlist'
                notificationMessage = `You have been added to the waitlist for "${event.title}".`
                break
              case 'canceled':
                notificationType = 'booking_canceled'
                logAction = 'cancel_confirmed'
                notificationTitle = 'Booking Canceled'
                notificationMessage = `Your booking for "${event.title}" has been canceled.`
                break
            }

            // Create notification for status change
            if (notificationType) {
              await payload.create({
                collection: 'notifications',
                data: {
                  user: doc.user,
                  booking: doc.id,
                  type: notificationType,
                  title: notificationTitle,
                  message: notificationMessage,
                  read: false,
                  tenant: doc.tenant,
                },
              })
            }

            // Create booking log for status change
            if (logAction) {
              await payload.create({
                collection: 'booking-logs',
                data: {
                  booking: doc.id,
                  event: doc.event,
                  user: doc.user,
                  action: logAction,
                  note: `Status changed to ${doc.status}`,
                  tenant: doc.tenant,
                },
              })
            }

            // If a confirmed booking was canceled, promote the oldest waitlisted booking
            if (previousDoc?.status === 'confirmed' && doc.status === 'canceled') {
              const oldestWaitlisted = await payload.find({
                collection: 'bookings',
                where: {
                  event: { equals: doc.event },
                  status: { equals: 'waitlisted' },
                },
                sort: 'createdAt',
                limit: 1,
              })

              if (oldestWaitlisted.docs.length > 0) {
                const waitlistedBooking = oldestWaitlisted.docs[0]
                
                // Promote the waitlisted booking
                await payload.update({
                  collection: 'bookings',
                  id: waitlistedBooking.id,
                  data: { status: 'confirmed' },
                })

                // Create promotion notification
                await payload.create({
                  collection: 'notifications',
                  data: {
                    user: waitlistedBooking.user,
                    booking: waitlistedBooking.id,
                    type: 'waitlist_promoted',
                    title: 'Promoted from Waitlist',
                    message: `Great news! Your booking for "${event.title}" has been confirmed. A spot became available.`,
                    read: false,
                    tenant: waitlistedBooking.tenant,
                  },
                })

                // Create promotion log
                await payload.create({
                  collection: 'booking-logs',
                  data: {
                    booking: waitlistedBooking.id,
                    event: doc.event,
                    user: waitlistedBooking.user,
                    action: 'promote_from_waitlist',
                    note: 'Promoted from waitlist due to cancellation',
                    tenant: waitlistedBooking.tenant,
                  },
                })
              }
            }
          }
        } catch (error) {
          console.error('Error in booking afterChange hook:', error)
        }
      },
    ],
  },
  timestamps: true,
}