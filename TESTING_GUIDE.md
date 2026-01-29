# Patient Session System - Testing Guide

## How to Test the New Features

### 1. Navigate to Doctor Dashboard
- Start the app and log in as a doctor
- Click on the "Patients" tab in the bottom navigation

### 2. Test Patient List View
- You should see a clean list of today's patients
- Each patient shows:
  - Avatar with first letter
  - Patient name
  - Health ID (in teal color)
  - Current condition
- **Test**: Search for a patient by name or Health ID
- All matching patients should filter in real-time

### 3. Test Patient Details View
- **Click on any patient card**
- Patient details view loads showing:
  - Patient avatar and basic info
  - Single blue "Request Access to Records" button
  - Info box explaining the access request

### 4. Test Auto-Approval Workflow
- **Click "Request Access to Records" button**
- You'll see:
  - Button changes to loading state with spinning animation
  - Toast notification appears: "Requesting patient records..."
  - **After exactly 2 seconds**:
    - Button state returns to normal
    - Success toast appears: "Request approved! Session starting..."
    - New session view loads automatically

### 5. Test Session Timer
- Once session loads, at the top you'll see:
  - Green banner with "Active Session"
  - **Timer counting down from 30:00**
  - Format: MM:SS (minutes:seconds)
- **Verify**: Timer decrements every second
- **When timer < 5 minutes**: Timer text changes to red (destructive color)
- **When timer reaches 0:00**: 
  - Session ends automatically
  - Toast shows: "Session Expired"
  - Returns to patient list

### 6. Test Clinical Insights Tab
- **Default tab** when session loads
- Shows:

  **Patient Demographics Card**:
  - Patient name and Health ID
  - Age: 52 years
  - Blood Group: O+
  - Gender: Male
  - Allergies: Sulfa drugs (in red)

  **Ongoing Medications Card**:
  - Metformin 500mg BD
  - Atorvastatin 10mg HS

  **AI Attention Flags Section**:
  - 3 attention flags with icons
  - "Blood Sugar Trend" (⚠️) - High severity - Red background
  - "Medication Compliance" (📋) - Medium severity - Orange background
  - "Preventive Care" (🔍) - Medium severity - Orange background
  - Each flag shows description

  **Medical Trends Card**:
  - Shows last 3 months data
  - Each row displays:
    - Month name
    - Blood Sugar (BS) in mg/dL
    - Blood Pressure (BP)
  - Trend analysis text below

### 7. Test AI Summarizer Tab
- **Click "AI Summarizer" button**
- Displays:

  **Patient Overview Section** (blue background):
  - Comprehensive medical history summary
  - Includes: Age, conditions, medications, recent lab values, compliance status, BP control

  **Key Points Section** (green background):
  - Bullet points with important findings:
    - Medication adherence status
    - Blood sugar trends
    - Imaging findings
    - Preventive care recommendations
  
  **Generate Full AI Report Button**:
  - Visible at bottom
  - Can be clicked (currently shows demo message)

### 8. Test Full Records Tab
- **Click "Full Records" button**
- Shows:

  **Record Type Filters**:
  - "All" button (selected by default)
  - Individual type buttons: Lab Report, Prescription, Imaging, Consultation
  - **Test**: Click different filter buttons
    - Records should filter immediately
    - Only matching type records show

  **Records List**:
  - Each record displays:
    - Record type (smaller gray text)
    - Title (bold, main content)
    - Date and doctor name (small text)
    - Trend badge (top right):
      - ↑ Up (red background)
      - ↓ Down (green background)
      - → Stable (gray background)
  
  **Expandable Records**:
  - **Click any record card** to expand
  - Expanded view shows:
    - "Details:" label
    - Full summary text
    - Two buttons:
      - "View Full" (soft blue)
      - "Download" (outline)
  - **Click again** to collapse

### 9. Test End Session Button
- **Scroll to bottom** and click "End Session" button
- Shows:
  - Red/destructive styled button with logout icon
  - **After clicking**:
    - Toast: "Session ended - Returning to patient list"
    - Returns to patient list view
    - Can request another patient session

### 10. Test Mobile Responsiveness
- **Test on different screen sizes**:
  - Mobile: 375px
  - Tablet: 768px  
  - Desktop: 1024px+
- **Verify**:
  - All text remains readable
  - Buttons are touch-friendly
  - Grids adjust properly
  - No horizontal scrolling
  - Timers and icons display correctly

### 11. Test Notifications
- Every action should trigger a toast:
  - Patient selection: No toast
  - Request access clicked: "Requesting patient records..."
  - After 2 seconds: "Request approved! Patient has approved..."
  - Session expires: "Session Expired" (destructive)
  - End session: "Session ended..."

### 12. Test Data Persistence Within Session
- **Note**: All data resets when session ends
- No real backend persistence yet (demo mode)
- Each new session shows fresh data

## Test Scenarios

### Scenario 1: Quick Session
1. Select patient → Request → Wait 2 sec → View insights → End

### Scenario 2: Full Record Review
1. Start session → Go to Full Records tab → Filter by Lab Report → Expand records → View details

### Scenario 3: AI Summary Review
1. Start session → Go to AI Summarizer → Read key points → Generate report

### Scenario 4: Time Pressure
1. Start session → Note 30:00 timer
2. When timer reaches 25:00, end session early
3. Try different timing to see red timer

### Scenario 5: Multiple Patients
1. Request access from Patient A
2. End session
3. Request access from Patient B
4. Verify Patient B's data shows (not Patient A's)

## Expected Behavior Checklist

✅ Patient list loads with 8 demo patients
✅ Search filters patients in real-time
✅ Click patient shows details view
✅ Click request shows 2-second loading
✅ Session starts after 2 seconds
✅ 30-minute timer counts down every second
✅ Timer is green for normal time
✅ Timer is red when < 5 minutes
✅ Three tabs switch correctly
✅ Clinical Insights shows all patient info
✅ AI Summarizer shows overview
✅ Full Records shows all 6 demo records
✅ Record filters work correctly
✅ Records expand on click
✅ Trend badges show correct colors
✅ End Session button works
✅ Returns to patient list after session
✅ All toast notifications appear
✅ Mobile layout is responsive
✅ Icons display correctly

## Common Issues & Solutions

**Issue**: Timer not counting down
- **Solution**: Check browser console for errors, refresh page

**Issue**: Notification not showing
- **Solution**: Check if toast component is properly mounted, verify useToast hook

**Issue**: Records not filtering
- **Solution**: Ensure record type names match exactly, check filter logic

**Issue**: Session doesn't end after 30 minutes
- **Solution**: Check interval cleanup, verify setInterval runs

**Issue**: Layout broken on mobile
- **Solution**: Check responsive classes are applied, verify Tailwind config

## Demo Data Reference

**Patients**: 8 total with varying conditions
- Names, Health IDs, conditions, last visit dates

**Records**: 6 sample records
- Mix of Lab Reports, Prescriptions, Imaging, Consultations
- Real medical values and professional summaries

**Trends**: 5 months of medical data
- Blood sugar, blood pressure, weight

**Attention Flags**: 3 AI-identified items
- Mix of high and medium severity
- Actionable recommendations

---

**Ready to test!** The system is fully functional and ready for user testing.
