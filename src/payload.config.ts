import { buildConfig } from 'payload/config'
import { slateEditor } from '@payloadcms/richtext-slate'
import { webpackBundler } from '@payloadcms/bundler-webpack'
import path from 'path'

// Collections
import { Tenants } from './collections/Tenants'
import { Users } from './collections/Users'
import { Events } from './collections/Events'
import { Bookings } from './collections/Bookings'
import { Notifications } from './collections/Notifications'
import { BookingLogs } from './collections/BookingLogs'

// Endpoints
import { bookEvent } from './endpoints/bookEvent'
import { cancelBooking } from './endpoints/cancelBooking'
import { myBookings } from './endpoints/myBookings'
import { myNotifications } from './endpoints/myNotifications'
import { markNotificationRead } from './endpoints/markNotificationRead'
import { dashboard } from './endpoints/dashboard'

export default buildConfig({
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL,
  admin: {
    user: Users.slug,
    bundler: webpackBundler(),
  },
  db: () => null, // MongoDB will be configured via mongoURL in init
  collections: [
    Tenants,
    Users,
    Events,
    Bookings,
    Notifications,
    BookingLogs,
  ],
  endpoints: [
    bookEvent,
    cancelBooking,
    myBookings,
    myNotifications,
    markNotificationRead,
    dashboard,
  ],
  editor: slateEditor({}),

  typescript: {
    outputFile: path.resolve(__dirname, '../payload-types.ts'),
  },
})