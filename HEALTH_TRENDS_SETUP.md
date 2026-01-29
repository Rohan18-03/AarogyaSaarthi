# Medical Health Trends - Installation & Setup Guide

## Installation Steps

### Step 1: Dependencies Installation (Optional but Recommended)

For full PDF export functionality, install the required packages:

```bash
npm install html2canvas jspdf
```

**Note**: If you skip this, the feature will still work, but PDF export will show a warning in the browser console and won't generate files.

### Step 2: Verify Files Are Present

Check that these files exist:

```
✓ src/components/patient/HealthTrendsModal.tsx
✓ src/pages/dashboards/PatientDashboard.tsx (modified)
```

### Step 3: Restart Development Server

If the server is running, restart it:

```bash
# Stop current server (Ctrl+C)
# Then restart:
npm run dev
```

### Step 4: Test the Feature

1. Open http://localhost:8080 in your browser
2. Log in as a patient
3. Go to Records tab
4. Click "View Trends" button
5. Verify charts appear and modal opens/closes properly

## Installation Verification Checklist

- [ ] `npm install` completes successfully
- [ ] Development server starts without errors
- [ ] No TypeScript compilation errors
- [ ] No console errors in browser DevTools
- [ ] "View Trends" button appears in Records section
- [ ] Button click opens modal with charts
- [ ] Charts render correctly with data
- [ ] Modal closes when clicking X or Close button
- [ ] PDF export button is visible (optional: test if html2canvas installed)

## Troubleshooting Installation

### Problem: TypeScript Errors

**Error**: "Cannot find module 'HealthTrendsModal'"

**Solution**: 
```bash
# Make sure file exists at correct path
# Check: src/components/patient/HealthTrendsModal.tsx
# Restart TypeScript server in VS Code (Cmd/Ctrl+Shift+P > Restart TS)
```

### Problem: Charts Not Rendering

**Error**: "Recharts error" or blank charts

**Solution**:
```bash
# Verify recharts is installed
npm ls recharts

# Should show: recharts@2.15.4 or higher
# If not:
npm install recharts@2.15.4
```

### Problem: PDF Export Not Working

**Error**: "Cannot read property 'default' of undefined"

**Solution**:
```bash
# Install optional dependencies
npm install html2canvas jspdf

# Or just test without it - warning logs to console only
```

### Problem: Module Not Found

**Error**: "Module not found" or import errors

**Solution**:
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
npm run dev
```

## Environment Variables

No additional environment variables needed. The feature uses existing Supabase configuration.

## Configuration Options

### Optional: Customize Colors

Edit `src/components/patient/HealthTrendsModal.tsx`:

```typescript
// Line ~15
const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
// Add or modify colors as needed
```

### Optional: Adjust Chart Heights

Edit chart ResponsiveContainer heights:

```typescript
<ResponsiveContainer width="100%" height={300}>
// Change 300 to desired height in pixels
```

### Optional: Modify Time Window

For records over time chart, adjust month limit:

```typescript
// Line in trends calculation
.slice(-12)  // Change 12 to show more/fewer months
```

## Production Deployment

### Build

```bash
npm run build
```

### Verify Build Includes Feature

After building, check that:

```bash
# In dist/assets folder
# Should contain JavaScript chunks with chart code
```

### Deploy

Follow your normal deployment process:

```bash
npm run build
# Then deploy dist/ folder to your hosting
```

## Performance Checklist

- [ ] Charts load in < 1 second with typical data
- [ ] Modal opens/closes smoothly
- [ ] No janky animations or stuttering
- [ ] PDF generation takes < 3 seconds
- [ ] Mobile performance is acceptable
- [ ] Memory usage doesn't spike unnecessarily

## Testing in Different Environments

### Local Development
```bash
npm run dev
# Test at http://localhost:8080
```

### Local Build Preview
```bash
npm run build
npm run preview
# Test at URL shown in terminal
```

### Production Simulation
```bash
npm run build:dev
# Integration Tests
```

## Quick Start Command

Copy and paste this command to set up everything at once:

```bash
# Install dependencies (including optional PDF libs)
npm install html2canvas jspdf

# Restart dev server
npm run dev

# In browser, navigate to:
# http://localhost:8080 -> Login -> Records -> View Trends
```

## Docker/Container Deployment (if applicable)

If using Docker, ensure Dockerfile includes:

```dockerfile
# In your Dockerfile
RUN npm install
# (Already includes html2canvas and jspdf if in package.json)
```

## CI/CD Integration

### GitHub Actions Example

```yaml
- name: Install dependencies
  run: npm install

- name: Build
  run: npm run build

- name: Test TypeScript
  run: npx tsc --noEmit
```

## Rollback Instructions

If issues occur after deployment:

```bash
# Remove the feature by deleting these files:
rm src/components/patient/HealthTrendsModal.tsx

# Revert PatientDashboard changes:
git checkout src/pages/dashboards/PatientDashboard.tsx

# Reinstall and rebuild:
npm install
npm run build
```

## Support Resources

- **Feature Documentation**: See `HEALTH_TRENDS_FEATURE.md`
- **User Guide**: See `HEALTH_TRENDS_USER_GUIDE.md`
- **Integration Details**: See `HEALTH_TRENDS_INTEGRATION.md`
- **Component Code**: See `src/components/patient/HealthTrendsModal.tsx`

## Version Information

- **Feature Version**: 1.0.0
- **Date Added**: January 27, 2026
- **Status**: Production Ready ✅
- **Dependencies**: Recharts 2.15.4+

## Next Steps After Installation

1. ✅ Install and verify feature works
2. ✅ Test with actual patient data
3. ✅ Gather user feedback
4. ✅ Consider additional enhancements
5. ✅ Document any customizations

## Getting Help

If you encounter issues:

1. Check the Troubleshooting section above
2. Review browser console for errors (F12 -> Console)
3. Check `HEALTH_TRENDS_FEATURE.md` for detailed docs
4. Verify all files are in correct locations
5. Ensure all dependencies are installed

---

**Installation Status**: Ready for Setup ✅
