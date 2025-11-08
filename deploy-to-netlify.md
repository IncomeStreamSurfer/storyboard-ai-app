# Deploy Storyboard AI to Netlify

Your GitHub repository is ready at: **https://github.com/IncomeStreamSurfer/storyboard-ai-app**

## Option 1: Deploy via Netlify Dashboard (Recommended)

1. **Go to Netlify Dashboard:**
   - Visit: https://app.netlify.com/
   - Login with your account (hello@kraftagency.ie)

2. **Import from GitHub:**
   - Click "Add new site" → "Import an existing project"
   - Choose "GitHub"
   - Select repository: `IncomeStreamSurfer/storyboard-ai-app`

3. **Configure Build Settings:**
   - Netlify will auto-detect from `netlify.toml`:
     - Build command: `npm run build`
     - Publish directory: `dist`
   - Click "Deploy site"

4. **Add Environment Variable:**
   - Go to: Site settings → Environment variables → Add a variable
   - Key: `VITE_GEMINI_API_KEY`
   - Value: `AIzaSyBevKIwTshGxQMQkbzSi-yDEmThzUlUKd8`
   - Click "Save"

5. **Trigger Redeploy:**
   - Go to: Deploys → Trigger deploy → Deploy site

## Option 2: Deploy via CLI

Run these commands in your terminal:

```bash
# Create and link new site (will prompt for team selection)
netlify init

# When prompted:
# - Select: "Create & configure a new site"
# - Team: "bilbo shaggins"
# - Site name: "storyboard-ai-app" (or leave blank for random)
# - Build command: npm run build
# - Publish directory: dist

# Set environment variable
netlify env:set VITE_GEMINI_API_KEY AIzaSyBevKIwTshGxQMQkbzSi-yDEmThzUlUKd8

# Deploy
netlify deploy --prod
```

## Your Environment Variable

**Key:** `VITE_GEMINI_API_KEY`
**Value:** `AIzaSyBevKIwTshGxQMQkbzSi-yDEmThzUlUKd8`

## Important Notes

- The database uses **IndexedDB** (client-side storage), so no backend database is needed
- Each user's storyboards are stored in their browser
- The Gemini API key is used at build time and in the browser for API calls
