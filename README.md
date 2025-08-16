# Multi-Tenant Event Booking System with Payload CMS

A sophisticated multi-tenant event booking backend built with Payload CMS, featuring automatic waitlist management, real-time notifications, and comprehensive organizer dashboards.

## 🎯 Project Overview

This system enables multiple organizations (tenants) to manage their own events, users, and bookings with complete data isolation. Key features include:

- **Multi-tenancy**: Complete data isolation between different organizations
- **Smart Booking Flow**: Automatic capacity checking and waitlist management
- **Real-time Notifications**: In-app notifications for all booking status changes
- **Waitlist Promotion**: Automatic promotion of oldest waitlisted bookings when spots become available
- **Organizer Dashboard**: Rich analytics with progress indicators and activity feeds
- **Comprehensive API**: RESTful endpoints for all booking operations
- **Audit Trail**: Complete booking logs for tracking all actions

## 🏗️ Architecture

### Collections

1. **Tenants** - Organizations using the system
2. **Users** - System users with role-based access (admin, organizer, attendee)
3. **Events** - Events created by organizers with capacity limits
4. **Bookings** - User event registrations with status tracking
5. **Notifications** - In-app notifications for users
6. **BookingLogs** - Audit trail for all booking actions

### Multi-Tenancy Implementation

- Every record is linked to a tenant
- Access control enforced at the collection level
- Users can only access data from their own tenant
- Complete data isolation between organizations

### Booking Flow Logic

1. **Event Creation**: Organizers create events with specific capacity
2. **Booking Request**: Users request to book events
3. **Capacity Check**: System automatically checks available spots
4. **Status Assignment**: 
   - If spots available → Status: `confirmed`
   - If event full → Status: `waitlisted`
5. **Notification Creation**: Automatic notification generation
6. **Audit Logging**: All actions logged for tracking

### Waitlist Management

- **FIFO System**: First-in-first-out waitlist management
- **Automatic Promotion**: When confirmed booking is canceled, oldest waitlisted booking is automatically promoted
- **Notification Chain**: All status changes trigger appropriate notifications

## 🛠️ Tech Stack

- **Backend**: Payload CMS (Node.js/Express)
- **Database**: MongoDB (with Payload's built-in ODM)
- **TypeScript**: Full type safety
- **Rich Text**: Slate.js editor
- **Authentication**: Payload's built-in auth system

## ⚡ Quick Start

### Prerequisites

- Node.js 16+ 
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd event-booking-system
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your MongoDB connection:
   ```env
   MONGODB_URI=mongodb://localhost:27017/event-booking-system
   # Or for MongoDB Atlas:
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/event-booking-system
   
   PAYLOAD_SECRET=your-secret-key-here
   PORT=3000
   NODE_ENV=development
   ```

3. **Build and Start**
   ```bash
   npm run build
   npm run dev
   ```

4. **Seed Database**
   ```bash
   npm run seed
   ```

## 🎮 Demo Credentials

### Tenant 1 - Tech Conference Company
- **Organizer**: `organizer1@techconf.com` / `password123`
- **Attendees**: 
  - `alice@example.com` / `password123`
  - `bob@example.com` / `password123`
  - `charlie@example.com` / `password123`

### Tenant 2 - Music Events Ltd
- **Organizer**: `organizer2@musicevents.com` / `password123`
- **Attendees**:
  - `david@example.com` / `password123`
  - `emma@example.com` / `password123`
  - `frank@example.com` / `password123`

## 📚 API Endpoints

### Authentication
All endpoints require authentication via Payload's built-in session management.

### Booking Operations
- `POST /api/book-event` - Create a new booking
- `POST /api/cancel-booking` - Cancel an existing booking
- `GET /api/my-bookings` - Get current user's bookings

### Notifications
- `GET /api/my-notifications` - Get user's notifications
- `POST /api/notifications/:id/read` - Mark notification as read

### Dashboard (Organizers only)
- `GET /api/dashboard` - Get organizer dashboard data

### Example API Calls

#### Book an Event
```bash
curl -X POST http://localhost:3000/api/book-event \
  -H "Content-Type: application/json" \
  -d '{"eventId": "EVENT_ID_HERE"}' \
  --cookie "payload-token=YOUR_SESSION_TOKEN"
```

#### Get Dashboard Data
```bash
curl -X GET http://localhost:3000/api/dashboard \
  --cookie "payload-token=YOUR_SESSION_TOKEN"
```

## 🎨 Features in Detail

### Multi-Tenant Access Control

```typescript
// Example access control in collections
access: {
  read: ({ req }) => {
    if (!req.user?.tenant) return false
    
    return {
      tenant: {
        equals: req.user.tenant.id || req.user.tenant,
      },
    }
  },
}
```

### Automatic Booking Flow

The system automatically:
1. Checks event capacity when booking is created
2. Assigns appropriate status (confirmed/waitlisted)
3. Creates notifications for status changes
4. Logs all actions for audit trail
5. Promotes waitlisted users when spots become available

### Organizer Dashboard Features

- **Event Overview**: List of upcoming events with booking counts
- **Progress Indicators**: Visual capacity utilization
- **Analytics Summary**: Total bookings, waitlist, cancellations
- **Activity Feed**: Recent booking actions and status changes

### Notification System

Automatic notifications for:
- ✅ **booking_confirmed**: Booking successfully confirmed
- ⏳ **waitlisted**: Added to event waitlist
- 🎉 **waitlist_promoted**: Promoted from waitlist to confirmed
- ❌ **booking_canceled**: Booking was canceled

## 🔒 Security & Access Control

### Role-Based Permissions

- **Admin**: Full access to their tenant's data
- **Organizer**: Can manage events and view bookings for their tenant
- **Attendee**: Can only book events and view their own bookings/notifications

### Data Isolation

- Cross-tenant access is completely forbidden
- All database queries are automatically scoped to user's tenant
- Admin panel respects tenant boundaries

## 🗄️ Database Schema

### Key Relationships

```
Tenants (1) ←→ (Many) Users
Tenants (1) ←→ (Many) Events  
Events (1) ←→ (Many) Bookings
Users (1) ←→ (Many) Bookings
Bookings (1) ←→ (Many) Notifications
Bookings (1) ←→ (Many) BookingLogs
```

### Sample Data Structure

The seed script creates:
- 2 Tenants with distinct organizations
- 1 Organizer per tenant
- 3 Attendees per tenant  
- 2 Events per tenant with different capacities
- Sample bookings demonstrating waitlist functionality

## 🚀 Deployment

### Vercel Deployment

1. **Prepare for Deployment**
   ```bash
   npm run build
   ```

2. **Environment Variables**
   Set in Vercel dashboard:
   - `MONGODB_URI`
   - `PAYLOAD_SECRET`
   - `NODE_ENV=production`

3. **Deploy**
   ```bash
   vercel --prod
   ```

### MongoDB Atlas Setup

1. Create a MongoDB Atlas cluster
2. Create a database user
3. Whitelist your IP or use 0.0.0.0/0 for development
4. Get connection string and update `MONGODB_URI`

## 🧪 Testing the System

### Demonstration Flow

1. **Login as Organizer**: Access admin panel and create events
2. **Login as Attendee**: Book events until capacity is reached
3. **Observe Waitlist**: Additional bookings go to waitlist
4. **Cancel Booking**: See automatic waitlist promotion
5. **Check Notifications**: Verify all status change notifications
6. **Dashboard View**: See analytics and activity feed

### Key Test Scenarios

1. **Capacity Management**: Book more users than event capacity
2. **Waitlist Promotion**: Cancel confirmed booking, verify promotion
3. **Multi-tenancy**: Verify users can't see other tenant's data
4. **Notifications**: Check all booking status change notifications
5. **Dashboard Analytics**: Verify correct counts and percentages

## 📋 Project Structure

```
src/
├── collections/          # Payload collections
│   ├── Tenants.ts       # Tenant management
│   ├── Users.ts         # User authentication & roles
│   ├── Events.ts        # Event management
│   ├── Bookings.ts      # Booking logic & hooks
│   ├── Notifications.ts # Notification system
│   └── BookingLogs.ts   # Audit logging
├── endpoints/           # Custom API endpoints
│   ├── bookEvent.ts     # Book event endpoint
│   ├── cancelBooking.ts # Cancel booking endpoint
│   ├── myBookings.ts    # User bookings endpoint
│   ├── myNotifications.ts # User notifications endpoint
│   ├── markNotificationRead.ts # Mark notification read
│   └── dashboard.ts     # Organizer dashboard endpoint
├── payload.config.ts    # Payload CMS configuration
├── server.ts           # Express server setup
└── seed.ts             # Database seeding script
```

## 🎯 Evaluation Criteria Coverage

- ✅ **Multi-tenancy enforcement (20%)**: Complete data isolation with access control
- ✅ **Booking + waitlist logic (20%)**: Automatic capacity checking and FIFO promotion
- ✅ **Status-change notifications (20%)**: Comprehensive notification system
- ✅ **Organizer dashboard API (20%)**: Rich analytics and activity feed
- ✅ **Access control (10%)**: Role-based permissions and tenant isolation
- ✅ **Code clarity & README (10%)**: Well-documented, TypeScript codebase

## 🤝 Contributing

This project demonstrates advanced Payload CMS patterns including:
- Multi-tenant architecture
- Complex business logic in hooks
- Custom API endpoints
- Real-time notification systems
- Comprehensive access control

## 📞 Support

For questions about the implementation or deployment, please refer to the video demonstration included with this submission.

---

**Note**: This is a recruitment task demonstration. The system is designed to showcase backend development skills, multi-tenancy patterns, and complex business logic implementation using Payload CMS.