# Quick MongoDB Atlas Setup (5 minutes)

## 1. Create Account
- Go to https://cloud.mongodb.com/
- Click "Try Free"
- Sign up with email

## 2. Create Cluster
- Choose "M0 Sandbox" (FREE)
- Select any cloud provider
- Click "Create Cluster"

## 3. Create Database User
- Go to "Database Access" tab
- Click "Add New Database User"
- Username: `eventuser`
- Password: `eventpass123` (or your choice)
- Privileges: "Read and write to any database"

## 4. Configure Network Access
- Go to "Network Access" tab
- Click "Add IP Address"
- Click "Allow Access from Anywhere" (0.0.0.0/0)

## 5. Get Connection String
- Go to "Clusters" tab
- Click "Connect"
- Choose "Connect your application"
- Copy connection string
- Replace `<password>` with your password

## 6. Update .env
```env
MONGODB_URI=mongodb+srv://eventuser:eventpass123@cluster0.abc123.mongodb.net/event-booking-system?retryWrites=true&w=majority
PAYLOAD_SECRET=your-secret-key-here
PORT=3000
NODE_ENV=development
```

## 7. Test Connection
```bash
node -e "console.log('MongoDB URI:', process.env.MONGODB_URI ? 'Set' : 'Not set')"
```

That's it! Your database is ready. 🎉