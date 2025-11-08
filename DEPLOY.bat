@echo off
echo ========================================
echo STORYBOARD AI - NETLIFY DEPLOYMENT
echo ========================================
echo.
echo Step 1: Initialize Netlify site
echo.
echo When prompted:
echo   1. Select: "Create & configure a new project"
echo   2. Team: "bilbo shaggins"
echo   3. Site name: "storyboard-ai-app" (or press Enter)
echo   4. Build command: npm run build
echo   5. Publish directory: dist
echo.
pause
call netlify init

echo.
echo Step 2: Set environment variable
echo.
call netlify env:set VITE_GEMINI_API_KEY AIzaSyBevKIwTshGxQMQkbzSi-yDEmThzUlUKd8

echo.
echo Step 3: Deploy to production
echo.
call netlify deploy --prod

echo.
echo ========================================
echo DEPLOYMENT COMPLETE!
echo ========================================
echo.
echo Your site should now be live!
echo Run 'netlify open' to view your site in the browser.
echo.
pause
