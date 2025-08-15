import payload from 'payload'
import { config } from 'dotenv'

config()

const seed = async () => {
  try {
    console.log('🌱 Starting database seeding...')

    // Initialize Payload
    await payload.init({
      secret: process.env.PAYLOAD_SECRET!,
      mongoURL: process.env.MONGODB_URI!,
      local: true,
    } as any)

    console.log('✅ Payload initialized')

    // Clear existing data (optional - uncomment if you want to reset)
    // console.log('🧹 Clearing existing data...')
    // await payload.delete({ collection: 'booking-logs', where: {} })
    // await payload.delete({ collection: 'notifications', where: {} })
    // await payload.delete({ collection: 'bookings', where: {} })
    // await payload.delete({ collection: 'events', where: {} })
    // await payload.delete({ collection: 'users', where: {} })
    // await payload.delete({ collection: 'tenants', where: {} })

    // Create Tenants
    console.log('🏢 Creating tenants...')
    const tenant1 = await payload.create({
      collection: 'tenants',
      data: {
        name: 'Tech Conference Company',
      },
    })

    const tenant2 = await payload.create({
      collection: 'tenants',
      data: {
        name: 'Music Events Ltd',
      },
    })

    console.log(`✅ Created tenants: ${tenant1.name}, ${tenant2.name}`)

    // Create Users for Tenant 1
    console.log('👥 Creating users for Tech Conference Company...')
    
    // Organizer for Tenant 1
    const organizer1 = await payload.create({
      collection: 'users',
      data: {
        name: 'John Smith',
        email: 'organizer1@techconf.com',
        password: 'password123',
        role: 'organizer',
        tenant: tenant1.id,
      },
    })

    // Attendees for Tenant 1
    const attendee1_1 = await payload.create({
      collection: 'users',
      data: {
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant1.id,
      },
    })

    const attendee1_2 = await payload.create({
      collection: 'users',
      data: {
        name: 'Bob Wilson',
        email: 'bob@example.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant1.id,
      },
    })

    const attendee1_3 = await payload.create({
      collection: 'users',
      data: {
        name: 'Charlie Brown',
        email: 'charlie@example.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant1.id,
      },
    })

    // Create Users for Tenant 2
    console.log('👥 Creating users for Music Events Ltd...')
    
    // Organizer for Tenant 2
    const organizer2 = await payload.create({
      collection: 'users',
      data: {
        name: 'Sarah Davis',
        email: 'organizer2@musicevents.com',
        password: 'password123',
        role: 'organizer',
        tenant: tenant2.id,
      },
    })

    // Attendees for Tenant 2
    const attendee2_1 = await payload.create({
      collection: 'users',
      data: {
        name: 'David Miller',
        email: 'david@example.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant2.id,
      },
    })

    const attendee2_2 = await payload.create({
      collection: 'users',
      data: {
        name: 'Emma Taylor',
        email: 'emma@example.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant2.id,
      },
    })

    const attendee2_3 = await payload.create({
      collection: 'users',
      data: {
        name: 'Frank Anderson',
        email: 'frank@example.com',
        password: 'password123',
        role: 'attendee',
        tenant: tenant2.id,
      },
    })

    console.log('✅ Created users for both tenants')

    // Create Events for Tenant 1
    console.log('📅 Creating events for Tech Conference Company...')
    
    const event1_1 = await payload.create({
      collection: 'events',
      data: {
        title: 'React Summit 2024',
        description: {
          root: {
            children: [
              {
                children: [
                  { text: 'Join us for the biggest React conference of the year! Learn about the latest React features, best practices, and network with fellow developers.' }
                ]
              }
            ]
          }
        },
        date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
        capacity: 2, // Small capacity for testing waitlist
        organizer: organizer1.id,
        tenant: tenant1.id,
      },
    })

    const event1_2 = await payload.create({
      collection: 'events',
      data: {
        title: 'JavaScript Workshop',
        description: {
          root: {
            children: [
              {
                children: [
                  { text: 'An intensive hands-on workshop covering modern JavaScript ES6+ features, async programming, and best practices.' }
                ]
              }
            ]
          }
        },
        date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days from now
        capacity: 5,
        organizer: organizer1.id,
        tenant: tenant1.id,
      },
    })

    // Create Events for Tenant 2
    console.log('📅 Creating events for Music Events Ltd...')
    
    const event2_1 = await payload.create({
      collection: 'events',
      data: {
        title: 'Jazz Night Live',
        description: {
          root: {
            children: [
              {
                children: [
                  { text: 'An intimate evening of live jazz music featuring local artists. Enjoy great music in a cozy atmosphere.' }
                ]
              }
            ]
          }
        },
        date: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days from now
        capacity: 3, // Small capacity for testing
        organizer: organizer2.id,
        tenant: tenant2.id,
      },
    })

    const event2_2 = await payload.create({
      collection: 'events',
      data: {
        title: 'Rock Concert Extravaganza',
        description: {
          root: {
            children: [
              {
                children: [
                  { text: 'Get ready to rock! A high-energy concert featuring multiple rock bands. Loud music, great energy!' }
                ]
              }
            ]
          }
        },
        date: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000).toISOString(), // 21 days from now
        capacity: 8,
        organizer: organizer2.id,
        tenant: tenant2.id,
      },
    })

    console.log('✅ Created events for both tenants')

    // Create some sample bookings to demonstrate the system
    console.log('🎫 Creating sample bookings...')

    // Book React Summit (will fill capacity and create waitlist)
    const booking1 = await payload.create({
      collection: 'bookings',
      data: {
        event: event1_1.id,
        user: attendee1_1.id,
        tenant: tenant1.id,
      },
    })

    const booking2 = await payload.create({
      collection: 'bookings',
      data: {
        event: event1_1.id,
        user: attendee1_2.id,
        tenant: tenant1.id,
      },
    })

    // This should go to waitlist since capacity is 2
    const booking3 = await payload.create({
      collection: 'bookings',
      data: {
        event: event1_1.id,
        user: attendee1_3.id,
        tenant: tenant1.id,
      },
    })

    // Book Jazz Night
    await payload.create({
      collection: 'bookings',
      data: {
        event: event2_1.id,
        user: attendee2_1.id,
        tenant: tenant2.id,
      },
    })

    await payload.create({
      collection: 'bookings',
      data: {
        event: event2_1.id,
        user: attendee2_2.id,
        tenant: tenant2.id,
      },
    })

    console.log('✅ Created sample bookings')

    console.log('🎉 Database seeding completed successfully!')
    console.log('\n📋 Demo Credentials:')
    console.log('\n🏢 Tenant 1 - Tech Conference Company:')
    console.log('  Organizer: organizer1@techconf.com / password123')
    console.log('  Attendees: alice@example.com, bob@example.com, charlie@example.com / password123')
    console.log('\n🏢 Tenant 2 - Music Events Ltd:')
    console.log('  Organizer: organizer2@musicevents.com / password123')
    console.log('  Attendees: david@example.com, emma@example.com, frank@example.com / password123')
    console.log('\n🔗 Access the admin panel at: http://localhost:3000/admin')

  } catch (error) {
    console.error('❌ Error seeding database:', error)
    process.exit(1)
  }

  process.exit(0)
}

seed()