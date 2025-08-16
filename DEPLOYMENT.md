# Deployment Guide

## Prerequisites for Deployment

1. **MongoDB Atlas Account** (Free tier available)
2. **Vercel Account** (Free tier available)
3. **GitHub Repository** (for automatic deployments)

## Step 1: Set up MongoDB Atlas

1. **Create Account**: Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

2. **Create Cluster**:
   - Choose "Free Shared" tier
   - Select your preferred region
   - Click "Create Cluster"

3. **Create Database User**:
   - Go to "Database Access"
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Create username/password
   - Grant "Read and write to any database" role

4. **Configure Network Access**:
   - Go to "Network Access"
   - Click "Add IP Address"
   - Choose "Allow Access from Anywhere" (0.0.0.0/0) for development
   - For production, whitelist specific IPs

5. **Get Connection String**:
   - Go to "Clusters" and click "Connect"
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password

## Step 2: Deploy to Vercel

### Option A: Automatic Deployment (Recommended)

1. **Push to GitHub**:
   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Connect to Vercel**:
   - Go to [Vercel Dashboard](https://vercel.com/dashboard)
   - Click "New Project"
   - Import your GitHub repository
   - Configure build settings (they should auto-detect)

3. **Set Environment Variables**:
   In Vercel dashboard → Project Settings → Environment Variables:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/event-booking-system?retryWrites=true&w=majority
   PAYLOAD_SECRET=your-super-secret-key-change-this
   NODE_ENV=production
   ```

### Option B: Manual Deployment

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy**:
   ```bash
   vercel --prod
   ```

4. **Set Environment Variables**:
   ```bash
   vercel env add MONGODB_URI
   vercel env add PAYLOAD_SECRET
   vercel env add NODE_ENV production
   ```

## Step 3: Post-Deployment Setup

1. **Seed Database**:
   After deployment, you may need to seed the database manually via the admin panel or by running the seed script locally with production MongoDB URI.

2. **Test Deployment**:
   - Visit your Vercel deployment URL
   - Go to `/admin` to access the admin panel
   - Try logging in with seed data credentials

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `MONGODB_URI` | MongoDB connection string | `mongodb+srv://user:pass@cluster.mongodb.net/dbname` |
| `PAYLOAD_SECRET` | Secret key for Payload CMS | `your-super-secret-key` |
| `NODE_ENV` | Environment mode | `production` |

## Build Scripts

The project includes these npm scripts for deployment:

```json
{
  "build": "tsc",
  "start": "cross-env NODE_ENV=production node dist/server.js",
  "dev": "cross-env NODE_OPTIONS=\"--loader=ts-node/esm --no-warnings\" nodemon",
  "seed": "cross-env NODE_OPTIONS=\"--loader=ts-node/esm --no-warnings\" ts-node src/seed.ts"
}
```

## Troubleshooting

### Common Issues

1. **Build Failures**:
   - Ensure all dependencies are in `package.json`
   - Check TypeScript compilation errors
   - Verify environment variables are set

2. **Database Connection Issues**:
   - Verify MongoDB URI format
   - Check network access settings in MongoDB Atlas
   - Ensure database user has correct permissions

3. **Runtime Errors**:
   - Check Vercel function logs
   - Verify all environment variables are set
   - Ensure `PAYLOAD_SECRET` is set and consistent

### Performance Considerations

- **Cold Starts**: Vercel functions may have cold start delays
- **MongoDB Atlas**: Free tier has connection limits
- **File Uploads**: Configure external storage for production

## Security Notes

1. **Environment Variables**: Never commit `.env` files to Git
2. **Database Access**: Restrict MongoDB network access in production
3. **Payload Secret**: Use a strong, unique secret for production
4. **HTTPS**: Vercel provides HTTPS by default

## Monitoring

- **Vercel Analytics**: Available in Vercel dashboard
- **MongoDB Monitoring**: Available in Atlas dashboard
- **Error Logging**: Check Vercel function logs for errors

---

This deployment guide ensures your multi-tenant event booking system is properly deployed and secured for production use.