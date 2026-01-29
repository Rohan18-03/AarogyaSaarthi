# Quick Start Guide - Patient Session System

## 🚀 Launch the App

```bash
cd zenisha-health-main
npm run dev
```

**The app will open at**: http://localhost:8082

---

## 🏥 Navigate to Doctor Dashboard

1. Log in with doctor credentials (if required)
2. Tap/Click the **Patients** tab in bottom navigation
3. You'll see today's patient list

---

## 👥 Patient List View (Step 1)

**What you see**:
- List of patients with avatars (colored circles with initials)
- Patient name in bold
- Health ID (teal text)
- Current condition

**What you can do**:
- 🔍 Search by name or Health ID in the search box
- 👆 Click any patient card to proceed

---

## 📋 Patient Details View (Step 2)

**What you see**:
- Patient avatar (large)
- Patient name and Health ID
- Condition summary
- Blue "Request Access to Records" button

**What you can do**:
- 👈 Click **← Back** to return to list
- 👆 Click **Request Access** button to start approval process

---

## ⏳ Approval Process (2 Seconds)

**When you click Request**:
1. Button shows spinning indicator: ⟳
2. Toast appears: "Requesting patient records..."
3. **Wait 2 seconds** ⏱️
4. Toast updates: "Request approved! Session starting..."
5. New session view automatically loads

---

## ✨ Active Session View (Step 3)

### What You See When Session Starts

#### Top: Session Header
```
┌─────────────────────────────────────┐
│ Active Session                 30:00│
│ Doctor-Patient consultation   timer │
└─────────────────────────────────────┘
```
- **Green timer** when you have time
- **Red timer** when less than 5 minutes left

#### Patient Information Section
- Name, Health ID
- Age (52), Blood Group (O+)
- Gender, Allergies

#### Ongoing Medications
- Current medications displayed
- Dosage information

#### Three Tabs to Switch Between:
1. **Clinical Insights** (default)
2. **AI Summarizer**
3. **Full Records**

---

## 🔍 Tab 1: Clinical Insights (Default)

### AI Attention Flags
```
⚠️ Blood Sugar Trend (RED box)
   High priority alert
   Consider medication adjustment

📋 Medication Compliance (ORANGE box)
   Good adherence noted

🔍 Preventive Care (ORANGE box)
   Schedule health screening
```

### Medical Trends
Shows last 3 months:
| Month | BS (mg/dL) | BP |
|-------|-----------|-----|
| Dec | 140 | 135/85 |
| Nov | 142 | 138/88 |
| Oct | 148 | 140/90 |

Plus trend analysis text

---

## 🤖 Tab 2: AI Summarizer

### Three Sections:

1. **Patient Overview** (Blue background)
   - Medical history summary
   - Current conditions & medications
   - Recent test results
   - Compliance status

2. **Key Points** (Green background)
   - Bullet list of important items
   - Recent improvements
   - Areas needing attention
   - Recommendations

3. **Generate Full AI Report** Button
   - For extended analysis

---

## 📑 Tab 3: Full Records

### Filter by Type
```
[All] [Lab Report] [Prescription] [Imaging] [Consultation]
```
- Click any button to filter
- Shows matching records only

### Records List
Each record shows:
- Record type (small gray)
- Title (bold)
- Date & Doctor name
- **Trend Badge** on the right:
  - ↑ Up (red) = worse
  - ↓ Down (green) = improved
  - → Stable (gray) = unchanged

### Click to Expand
- Click any record to see details
- **Details** shows full summary text
- Two buttons appear:
  - **View Full** (blue button)
  - **Download** (outline button)
- Click again to collapse

---

## 🛑 End Session

**When ready to finish**:
1. Scroll to bottom
2. Click red **End Session** button
3. Toast: "Session ended - Returning to patient list"
4. Back to patient list
5. Can request another session or search for different patient

---

## ⏰ What Happens After 30 Minutes

- Timer reaches **00:00**
- Toast: "Session Expired - Your 30-minute session has ended"
- Automatically closes session
- Returns to patient list
- Must request access again for same patient

---

## 🎯 Key Features At A Glance

| Feature | How to Use |
|---------|-----------|
| **Search** | Type in search box, see instant results |
| **Patient Details** | Click patient card |
| **Request Access** | Click blue button, wait 2 sec |
| **Switch Tabs** | Click Clinical Insights / AI Summarizer / Full Records |
| **Filter Records** | Click type buttons above records |
| **View Record Details** | Click record card |
| **End Session** | Click red button at bottom |
| **Timer** | Watch at top of session, green then red |
| **Allergies** | Shown in patient info, highlighted in red |

---

## 💡 Pro Tips

1. **Quick Lookup**: Use search if you have patient's name or Health ID
2. **Medical Overview**: Go to AI Summarizer to get quick patient summary
3. **Trend Analysis**: Check Clinical Insights for attention flags
4. **Deep Dive**: Use Full Records tab with filters for detailed review
5. **Time Management**: Watch timer - remember you have 30 minutes
6. **Information Accuracy**: All data shown is from patient's latest records

---

## 🚨 Troubleshooting

| Issue | Solution |
|-------|----------|
| Can't find patient | Use search feature, check spelling |
| Request didn't work | Wait 2 seconds, try again |
| Session didn't load | Refresh browser, restart |
| Timer not counting | Session might have ended, restart |
| Records not showing | Change filter, check Full Records tab |
| Can't expand record | Click on record card (not button) |

---

## 📱 Mobile vs Desktop

### Mobile (375px+)
- All features work the same
- Avatar size: Small
- Text: Slightly smaller but readable
- Buttons: Full width, easy to tap

### Desktop (1024px+)
- Wider cards
- Avatar size: Medium
- Text: Full size
- Better spacing

---

## 🎨 Color Guide

```
🟢 Green: Good trends, success, positive indicators
🔴 Red: High severity, critical alerts, destructive actions
🟠 Orange: Medium priority, warnings
🔵 Blue: Primary actions, active states
⚪ Gray: Secondary info, inactive states
```

---

## 📊 What Data You're Seeing

### Patients
- Real list structure (but demo names)
- 8 total patients shown
- Realistic health conditions

### Records
- 6 sample patient records
- Mix of types (Lab, Prescription, Imaging, Consultation)
- Real medical values
- Professional summaries

### Trends
- 5 months of data
- Realistic BP readings (130-145 / 80-95)
- Blood sugar values (140-155 mg/dL)
- Weight tracking (78-82 kg)

### AI Flags
- 3 priority flags
- Mix of high/medium severity
- Actionable recommendations

---

## ✅ Session Checklist

Before ending session, consider:
- [ ] Reviewed patient's current condition
- [ ] Checked medical trends
- [ ] Read AI summary
- [ ] Reviewed relevant records
- [ ] Filtered records as needed
- [ ] Noted any attention flags
- [ ] Planned follow-up if needed

---

## 🎓 Learning Path

1. **First Time**: Just browse patient list and view one patient
2. **Second Time**: Request access and explore Clinical Insights
3. **Third Time**: Switch to AI Summarizer and Full Records
4. **Fourth Time**: Try filtering records by type
5. **Mastery**: Efficiently navigate all sections within 30 min session

---

## 🔗 Quick Links

- **App URL**: http://localhost:8082
- **Documentation**: See IMPLEMENTATION_SUMMARY.md
- **Testing Guide**: See TESTING_GUIDE.md
- **Technical Details**: See CODE_ARCHITECTURE.md

---

## 🆘 Need Help?

1. Read TESTING_GUIDE.md for detailed walkthroughs
2. Check IMPLEMENTATION_SUMMARY.md for feature details
3. Refer to CODE_ARCHITECTURE.md for technical info
4. Check terminal for any error messages

---

**Ready to use!** 🚀

The Patient Session System is fully functional and ready for testing. Enjoy exploring the new healthcare workflow!
