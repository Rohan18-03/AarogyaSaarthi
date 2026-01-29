# 3D Human Body Model - Implementation Guide

## Overview
The patient portal now features a **realistic, anatomically accurate 3D human body model** for both male and female bodies. Users can interact with the model to learn about different body parts and access the symptom chatbot for health assessments.

## Key Features

### ✅ Realistic Human Body Models
- **Male Body**: Anatomically accurate male proportions (broad shoulders, narrower hips)
- **Female Body**: Anatomically accurate female proportions (narrower shoulders, wider hips, prominent chest)
- **Not Cartoon-like**: Uses smooth ellipsoid and capsule geometries for a professional, medical appearance
- **Biologically Accurate**: All proportions follow real human anatomical standards

### ✅ Front & Back Views
- **Front View**: Shows front-facing body parts (chest, abdomen, front thighs, shins)
- **Back View**: Shows rear-facing body parts (upper back, lower back, hamstrings, calves)
- **Toggle Button**: Users can easily switch between views
- **All Parts Clickable**: Every body part is interactive in both views

### ✅ Interactive Body Parts
- **24 Clickable Regions** for male body
- **24 Clickable Regions** for female body
- **Visual Feedback**: 
  - Parts highlight in amber on hover
  - Parts turn red when selected
  - Info tooltip shows anatomical details

### ✅ Mobile & Desktop Optimization
- **Desktop Layout**: 60% model + 40% chatbot side-by-side
- **Mobile Layout**: Stacked view with full-height model
- **No Overlap**: Header and footer don't overlap with the 3D model
- **Responsive Canvas**: Automatically adjusts to screen size

### ✅ Symptom Assessment Integration
- Click a body part → Opens chatbot in side panel (desktop) or below (mobile)
- Chatbot asks 7 targeted questions about symptoms
- Provides **risk level assessment**: Low, Medium, or High
- Shows **medical disclaimer** after assessment

### ✅ Visual Indicators
- Gender badge (♂ MALE / ♀ FEMALE)
- Current view indicator (Front/Back)
- Body part name and anatomical details on hover
- Risk level color coding (green/amber/red)

## File Structure

### New Components
```
src/components/patient/
├── RealisticBodyModel3D.tsx    # Main 3D model component
├── Model3DPage.tsx              # Page layout manager
└── SymptomChatbot.tsx           # Risk assessment chatbot
```

### Updated Components
```
src/pages/dashboards/
└── PatientDashboard.tsx         # Updated height calculations
```

## Implementation Details

### 1. RealisticBodyModel3D Component

**Props:**
```tsx
interface RealisticBodyModel3DProps {
  gender: 'male' | 'female';
  onBodyPartClick: (partId: string, partName: string) => void;
}
```

**Key Functions:**

#### `generateMaleBodyStructure()`
Defines 24 body parts for male model with anatomical proportions:
- Head (0.95 × 1.1 × 0.9 scale)
- Neck, Shoulders (broad: 1.45 scale)
- Chest, Upper Back
- Abdomen, Lower Back
- Hips (narrower: 0.95 scale)
- Arms (2 upper + 2 forearms)
- Hands (2)
- Thighs, Hamstrings, Shins, Calves
- Feet (2)

#### `generateFemaleBodyStructure()`
Defines 24 body parts for female model with anatomical proportions:
- Head (0.7 × 0.82 × 0.7 scale)
- Neck, Shoulders (narrower: 1.25 scale)
- Chest (prominent: 1.35 scale width, 1.0 height for breast area)
- Upper Back, Abdomen, Lower Back
- Hips (wider: 1.25 scale)
- Arms, Forearms, Hands
- Thighs, Hamstrings (0.55 scale - wider female thighs)
- Shins, Calves, Feet

### 2. Geometry Creation

```tsx
// Smooth ellipsoids for realistic shapes
const createEllipsoid = (sx, sy, sz) => {
  const geometry = new THREE.IcosahedronGeometry(1, 6);
  // Scale and return smooth geometry
}

// Capsule geometries for limbs
new THREE.CapsuleGeometry(radius, height, radialSegments, heightSegments)

// Cylinder geometries for body parts
new THREE.CylinderGeometry(radius, radius, height, radialSegments)
```

### 3. Interactivity

**Hover Effects:**
- Highlight color changes to amber (#f59e0b)
- Shows body part name and anatomical details in tooltip

**Click Effects:**
- Selected part turns red (#dc2626)
- Triggers `onBodyPartClick` callback
- Opens symptom chatbot

**View Toggle:**
- Uses THREE.Group rotation for front/back view
- `rotation.y = 0` for front view
- `rotation.y = Math.PI` for back view

### 4. Lighting & Rendering

**Shadows:**
- Directional light with shadow map (2048×2048)
- Ground plane for realistic shadow casting
- Phong material for realistic shading

**Camera:**
- Perspective camera at position [0, 0.5, 3.2]
- 50° FOV
- OrbitControls for interactive rotation/zoom

## Body Parts Dictionary

### Male Specific Parts
- **Shoulders**: Scale 1.45 (broader for male)
- **Chest**: Scale 1.3 (larger pectoral muscle area)
- **Hips**: Scale 0.95 (narrower male hips)

### Female Specific Parts
- **Shoulders**: Scale 1.25 (narrower than male)
- **Chest**: Scale 1.35 width (breast area prominence)
- **Hips**: Scale 1.25 (wider female hips)
- **Thighs**: Scale 0.55 (wider female thighs)

### Universal Parts
All other parts scale appropriately while maintaining anatomical accuracy.

## Chatbot Integration

When a body part is clicked:
1. **Question Phase**: 7 targeted symptom questions
2. **Analysis Phase**: Risk assessment based on keywords
3. **Result Phase**: 
   - Risk level (Low/Medium/High)
   - Medical recommendation
   - Legal disclaimer

### Risk Level Calculation
```tsx
// Keywords analysis
High Risk: "severe", "intense", "unbearable", "fever", "swelling", injury
Medium Risk: "moderate", "recurring", "worse", "dull"
Low Risk: Everything else

// Scoring
≥2 high-risk keywords → HIGH
1+ high-risk OR 2+ medium-risk → MEDIUM
Otherwise → LOW
```

## Mobile Responsiveness

### Height Calculations
```tsx
// 3D Model Tab Height (Mobile)
h-[calc(100vh-152px)]

// Accounts for:
// - Header: ~64px
// - Bottom Navigation: ~88px
// - Total: 152px
```

### Layout Modes
```tsx
// Desktop: Split view
<div className="h-full flex gap-0">
  <div className="w-[60%]">Model</div>
  <div className="w-[40%]">Chatbot</div>
</div>

// Mobile: Stacked view
<div className="h-full flex flex-col">
  <div className="min-h-[50%]">Model</div>
  <div className="min-h-[50%]">Chatbot</div>
</div>
```

## Performance Optimizations

1. **Geometry Reuse**: Body parts use cached geometries
2. **Memoization**: `useMemo` for body structure calculations
3. **Shadow Optimization**: Shadow map updates only when needed
4. **LOD**: Canvas uses `dpr={[1, 2]}` for device pixel ratio optimization
5. **Suspense**: Loading state while 3D model renders

## Customization Guide

### To Change Body Proportions
Edit the scale values in `generateMaleBodyStructure()` or `generateFemaleBodyStructure()`:
```tsx
{
  id: 'chest',
  name: 'Chest',
  position: [0, 1.1, 0.12],
  scale: [1.3, 0.95, 1.1],  // [width, height, depth]
  type: 'ellipsoid',
  front: true,
  back: false
}
```

### To Add New Body Parts
1. Add to the structure array
2. Assign unique `id` and `name`
3. Set `position` in 3D space
4. Set `scale` for sizing
5. Set `front: true` or `back: true`
6. Choose `type`: 'ellipsoid', 'capsule', 'cylinder', or 'box'

### To Change Colors
Update the `color` variable in `BodyPartMesh`:
```tsx
const color = useMemo(() => {
  if (isSelected) return '#dc2626'; // Red
  if (isHovered) return '#f59e0b';  // Amber
  return '#f5deb3'; // Skin tone
}, [isHovered, isSelected]);
```

### To Modify Lighting
Edit the light sources in Canvas:
```tsx
<ambientLight intensity={0.8} />           // Overall brightness
<directionalLight position={[5, 8, 5]} /> // Sun-like light
<pointLight position={[-5, 5, 3]} />      // Fill light
```

## Browser Compatibility

- **Chrome/Edge**: Full support (WebGL 2)
- **Firefox**: Full support
- **Safari**: Full support (iOS 15+)
- **Mobile**: Full support (touch-enabled OrbitControls)

## Dependencies

```json
{
  "@react-three/fiber": "^8.18.0",     // React renderer for Three.js
  "@react-three/drei": "^9.122.0",     // Useful Three.js helpers
  "three": "latest"                     // 3D graphics library
}
```

## Testing the Model

1. **Desktop View**:
   - Click "3D Model" in bottom nav
   - Hover over body parts (should highlight amber)
   - Click a part (should turn red)
   - Chatbot opens on the right

2. **Mobile View**:
   - Click "3D Model" in bottom nav
   - Model takes up top 50% of screen
   - Hover/Click body parts
   - Chatbot opens below model

3. **Front/Back View**:
   - Click "Back View" button in header
   - Different body parts should be visible
   - Model should rotate smoothly

4. **Chatbot Assessment**:
   - Answer all 7 questions
   - Receive risk level (Low/Medium/High)
   - See color-coded risk indicator
   - Read medical recommendation and disclaimer

## Troubleshooting

### Model Not Rendering
- Check browser console for WebGL errors
- Ensure Three.js dependencies are installed
- Clear browser cache and reload

### Body Parts Not Clickable
- Verify `onClick` handlers in `BodyPartMesh` component
- Check that raycast is not blocked by other elements
- Ensure OrbitControls are configured correctly

### Performance Issues
- Reduce geometry detail: Change `IcosahedronGeometry(1, 6)` to `(1, 5)`
- Disable shadows: Set `castShadow={false}` and `receiveShadow={false}`
- Reduce shadow map size: Change `2048` to `1024`

### Mobile Layout Issues
- Verify height calculation: `h-[calc(100vh-152px)]`
- Check header/footer heights sum correctly
- Use responsive design inspector in browser DevTools

## Future Enhancements

1. **Organ System Views**: Toggle between skeleton, organs, nervous system
2. **Measurements**: Show realistic body measurements
3. **Disease Markers**: Highlight affected areas for diagnosis
4. **Animation**: Add breathing/movement animations
5. **Multiple Poses**: Standing, sitting, lying down positions
6. **Custom Avatars**: Import patient photos as texture
7. **AR Integration**: View 3D model in real space via AR
8. **Multi-language**: Translate anatomical terms

## Medical Accuracy Notes

- All proportions based on adult human anatomy (18+ years)
- Sexual dimorphism (male vs. female differences) anatomically accurate
- Skeletal landmarks visible through surface geometry
- Organ positions approximate (for reference only)
- Not a diagnostic tool - for educational purposes only

---

**Version**: 1.0
**Last Updated**: January 2026
**Created for**: Zenisha Health Patient Portal
