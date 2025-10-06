# Deployment Guide

## Prerequisites

- Node.js 18+ installed
- Supabase account (free tier available)
- Vercel account (optional, for deployment)
- Git installed

## Local Development Setup

### 1. Clone Repository

\`\`\`bash
git clone <repository-url>
cd financial-forecast-frontend
\`\`\`

### 2. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 3. Set Up Supabase

1. Create a new Supabase project at https://supabase.com
2. Copy your project URL and anon key
3. Create `.env.local` file:

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_BASE_URL=http://localhost:3000
\`\`\`

### 4. Run Database Migrations

Execute SQL scripts in order:

\`\`\`bash
# In Supabase SQL Editor or using psql
psql -h your-db-host -U postgres -d postgres -f scripts/001_create_instruments_table.sql
psql -h your-db-host -U postgres -d postgres -f scripts/002_create_historical_prices_table.sql
psql -h your-db-host -U postgres -d postgres -f scripts/003_create_forecasts_table.sql
psql -h your-db-host -U postgres -d postgres -f scripts/004_create_model_performance_table.sql
\`\`\`

Or run directly in v0 using the script execution feature.

### 5. Train ML Models (Optional)

\`\`\`bash
# Install Python dependencies
pip install -r requirements.txt

# Train traditional models
python scripts/train_traditional_models.py

# Train neural models
python scripts/train_neural_models.py

# Create ensemble
python scripts/ensemble_forecast.py
\`\`\`

### 6. Start Development Server

\`\`\`bash
npm run dev
\`\`\`

Visit http://localhost:3000

## Production Deployment (Vercel)

### 1. Push to GitHub

\`\`\`bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-github-repo>
git push -u origin main
\`\`\`

### 2. Deploy to Vercel

1. Go to https://vercel.com
2. Click "New Project"
3. Import your GitHub repository
4. Add environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_BASE_URL` (your Vercel URL)
5. Click "Deploy"

### 3. Configure Custom Domain (Optional)

1. In Vercel project settings, go to "Domains"
2. Add your custom domain
3. Update DNS records as instructed

## Environment Variables

### Required Variables

\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_BASE_URL=https://your-app.vercel.app
\`\`\`

### Optional Variables

\`\`\`env
# For development redirect URLs
NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL=http://localhost:3000

# Database connection (auto-provided by Supabase)
POSTGRES_URL=postgresql://...
POSTGRES_PRISMA_URL=postgresql://...
\`\`\`

## Testing

### Run Unit Tests

\`\`\`bash
npm test
\`\`\`

### Run Tests with Coverage

\`\`\`bash
npm run test:coverage
\`\`\`

### Run Tests in Watch Mode

\`\`\`bash
npm run test:watch
\`\`\`

## Monitoring and Maintenance

### Database Maintenance

1. **Backup Strategy**: Supabase provides automatic daily backups
2. **Index Maintenance**: Monitor query performance in Supabase dashboard
3. **Data Cleanup**: Implement cron job to archive old forecasts

### Performance Monitoring

1. **Vercel Analytics**: Enable in project settings
2. **Error Tracking**: Consider integrating Sentry
3. **API Monitoring**: Track response times and error rates

### Updating Models

1. Retrain models with new data periodically
2. Update model weights in `data/` directory
3. Deploy updated weights to production

## Troubleshooting

### Issue: Database Connection Fails

**Solution**: Check environment variables are set correctly

\`\`\`bash
echo $NEXT_PUBLIC_SUPABASE_URL
echo $NEXT_PUBLIC_SUPABASE_ANON_KEY
\`\`\`

### Issue: Yahoo Finance API Rate Limit

**Solution**: Enable database caching

\`\`\`typescript
// In API call
const response = await fetch('/api/get_data?symbol=AAPL&cache=true')
\`\`\`

### Issue: Slow Forecast Generation

**Solution**: Use faster models for real-time predictions

\`\`\`typescript
// Use Moving Average instead of LSTM
const response = await fetch('/api/predict', {
  method: 'POST',
  body: JSON.stringify({ modelType: 'moving_average' })
})
\`\`\`

### Issue: Build Fails on Vercel

**Solution**: Check Node.js version compatibility

\`\`\`json
// package.json
{
  "engines": {
    "node": ">=18.0.0"
  }
}
\`\`\`

## Security Checklist

- [ ] Environment variables not committed to Git
- [ ] Row Level Security (RLS) enabled on all tables
- [ ] API rate limiting implemented (production)
- [ ] HTTPS enabled (automatic on Vercel)
- [ ] Database credentials rotated regularly
- [ ] Error messages don't expose sensitive information

## Scaling Considerations

### Horizontal Scaling
- Vercel automatically scales serverless functions
- Supabase connection pooling handles concurrent requests

### Database Optimization
- Add indexes for frequently queried columns
- Implement data archiving for old records
- Consider read replicas for high traffic

### Caching Strategy
- Enable database caching for historical data
- Consider Redis for high-performance caching
- Implement CDN caching for static assets

## Support

For issues or questions:
- Check documentation in `/docs` folder
- Review GitHub issues
- Contact: [your-email@example.com]
