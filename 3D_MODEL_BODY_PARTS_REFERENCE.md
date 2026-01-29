# 3D Body Model - Clickable Body Parts Reference

## 🔍 Complete Body Parts List

### Head & Face Region

| Part ID | Part Name | Location | Front | Back | Anatomical Details |
|---------|-----------|----------|-------|------|-------------------|
| `head` | Head | Top of body | ✅ | ✅ | Brain, skull, scalp |
| `face` | Face | Front of head | ✅ | ❌ | Eyes, nose, mouth, cheeks |

### Neck & Shoulders

| Part ID | Part Name | Location | Front | Back | Anatomical Details |
|---------|-----------|----------|-------|------|-------------------|
| `neck` | Neck | Between head & shoulders | ✅ | ✅ | Thyroid, larynx, muscles |
| `shoulders` | Shoulders | Upper body width | ✅ | ✅ | Deltoid muscles, shoulder joint |

### Trunk (Torso)

| Part ID | Part Name | Location | Front | Back | Anatomical Details |
|---------|-----------|----------|-------|------|-------------------|
| `chest` | Chest | Upper front torso | ✅ | ❌ | Pectoral muscles, ribs, lungs |
| `upper_back` | Upper Back | Upper back torso | ❌ | ✅ | Trapezius, rhomboid, lats |
| `abdomen` | Abdomen | Lower front torso | ✅ | ❌ | Abs, stomach, intestines |
| `lower_back` | Lower Back | Lower back torso | ❌ | ✅ | Lumbar spine, erector spinae |
| `hips` | Hips | Pelvis area | ✅ | ✅ | Pelvis, hip joints, glutes |

### Left Upper Limb (Arm)

| Part ID | Part Name | Location | Front | Back | Anatomical Details |
|---------|-----------|----------|-------|------|-------------------|
| `left_arm` | Left Upper Arm | Upper left arm | ✅ | ✅ | Biceps, triceps, humerus |
| `left_forearm` | Left Forearm | Forearm | ✅ | ✅ | Radius, ulna, flexors |
| `left_hand` | Left Hand | Hand & fingers | ✅ | ✅ | Palm, fingers, metacarpals |

### Right Upper Limb (Arm)

| Part ID | Part Name | Location | Front | Back | Anatomical Details |
|---------|-----------|----------|-------|------|-------------------|
| `right_arm` | Right Upper Arm | Upper right arm | ✅ | ✅ | Biceps, triceps, humerus |
| `right_forearm` | Right Forearm | Forearm | ✅ | ✅ | Radius, ulna, flexors |
| `right_hand` | Right Hand | Hand & fingers | ✅ | ✅ | Palm, fingers, metacarpals |

### Left Lower Limb (Leg) - Front

| Part ID | Part Name | Location | Front | Back | Anatomical Details |
|---------|-----------|----------|-------|------|-------------------|
| `left_thigh` | Left Thigh | Front of left leg | ✅ | ❌ | Quadriceps, femur, vastus |
| `left_shin` | Left Shin | Lower front leg | ✅ | ❌ | Tibia, shin, tibialis |
| `left_foot` | Left Foot | Foot | ✅ | ✅ | Tarsals, metatarsals, toes |

### Left Lower Limb (Leg) - Back

| Part ID | Part Name | Location | Front | Back | Anatomical Details |
|---------|-----------|----------|-------|------|-------------------|
| `left_hamstring` | Left Hamstring | Back of left leg | ❌ | ✅ | Hamstring, biceps femoris |
| `left_calf` | Left Calf | Back lower leg | ❌ | ✅ | Gastrocnemius, soleus |

### Right Lower Limb (Leg) - Front

| Part ID | Part Name | Location | Front | Back | Anatomical Details |
|---------|-----------|----------|-------|------|-------------------|
| `right_thigh` | Right Thigh | Front of right leg | ✅ | ❌ | Quadriceps, femur, vastus |
| `right_shin` | Right Shin | Lower front leg | ✅ | ❌ | Tibia, shin, tibialis |
| `right_foot` | Right Foot | Foot | ✅ | ✅ | Tarsals, metatarsals, toes |

### Right Lower Limb (Leg) - Back

| Part ID | Part Name | Location | Front | Back | Anatomical Details |
|---------|-----------|----------|-------|------|-------------------|
| `right_hamstring` | Right Hamstring | Back of right leg | ❌ | ✅ | Hamstring, biceps femoris |
| `right_calf` | Right Calf | Back lower leg | ❌ | ✅ | Gastrocnemius, soleus |

---

## 📊 Summary by View

### Front View (16 Parts Visible)
```
        HEAD & FACE
         ↓
        NECK
         ↓
    SHOULDERS
         ↓
      CHEST
         ↓
    ABDOMEN
         ↓
      HIPS
       / \
      /   \
    L ARM  R ARM
    L LEG  R LEG
    L FOOT R FOOT
```

**Front View Parts:**
- head, face
- neck, shoulders
- chest, abdomen, hips
- left_arm, left_forearm, left_hand
- right_arm, right_forearm, right_hand
- left_thigh, left_shin, left_foot
- right_thigh, right_shin, right_foot

### Back View (16 Parts Visible)
```
        HEAD
         ↓
        NECK
         ↓
    SHOULDERS
         ↓
   UPPER BACK
         ↓
   LOWER BACK
         ↓
      HIPS
       / \
      /   \
    L ARM  R ARM
    L LEG  R LEG
    L FOOT R FOOT
```

**Back View Parts:**
- head
- neck, shoulders
- upper_back, lower_back, hips
- left_arm, left_forearm, left_hand
- right_arm, right_forearm, right_hand
- left_hamstring, left_calf, left_foot
- right_hamstring, right_calf, right_foot

---

## 🎯 Clickable Areas by Region

### Head Region (2 Parts)
```
┌─────────────────────┐
│   HEAD (clickable)  │
├──────────┬──────────┤
│        FACE         │
│      (clickable)    │
└─────────────────────┘
```

### Torso Region (6 Parts)

**Front:**
```
┌──────────────────────┐
│ SHOULDERS (clickable)│
├──────┬───────────────┤
│      │               │
│ CHEST│              │
│ (click)    HIPS     │
│      │   (click)    │
│ABDOMEN              │
│(click)              │
└──────────────────────┘
```

**Back:**
```
┌──────────────────────┐
│ SHOULDERS (clickable)│
├──────────────────────┤
│ UPPER BACK (click)   │
├──────────────────────┤
│ LOWER BACK (click)   │
├──────────────────────┤
│  HIPS (clickable)    │
└──────────────────────┘
```

### Arm Regions (3 Parts Each - 6 Total)

**Left Arm:**
```
  LEFT ARM (clickable)
        ↓
  LEFT FOREARM
     (clickable)
        ↓
  LEFT HAND
   (clickable)
```

**Right Arm:** Same as left

### Leg Regions (3 Parts Each - 6 Total)

**Left Leg Front:**
```
  LEFT THIGH
   (clickable)
        ↓
  LEFT SHIN
   (clickable)
        ↓
  LEFT FOOT
  (clickable)
```

**Left Leg Back:**
```
  LEFT HAMSTRING
    (clickable)
        ↓
  LEFT CALF
   (clickable)
        ↓
  LEFT FOOT
  (clickable)
```

**Right Leg:** Same as left (both front and back)

---

## 🖱️ Interaction Map

### When You Hover Over a Part
- Part highlights in **amber** (#f59e0b)
- Tooltip appears showing:
  - **Part Name** (bold, large)
  - **Anatomical Details** (small text, gray)
- All other parts remain normal color

### When You Click a Part
- Part turns **red** (#dc2626)
- Callback triggered: `onBodyPartClick(partId, partName)`
- Chatbot opens with selected part name

### Visual States

```
Normal State:
  Color: #f5deb3 (skin tone)
  Emissive: #000000 (no glow)

Hover State:
  Color: #f59e0b (amber)
  Emissive: #fbbf24 (golden glow)

Selected State:
  Color: #dc2626 (red)
  Emissive: #fbbf24 (golden glow)
```

---

## 📍 Body Part Coordinates

### Male Body Center Points

| Part | X | Y | Z |
|------|---|---|---|
| head | 0 | 2.05 | 0 |
| face | 0 | 2.05 | 0.35 |
| neck | 0 | 1.68 | 0 |
| shoulders | 0 | 1.35 | 0 |
| chest | 0 | 1.1 | 0.12 |
| upper_back | 0 | 1.1 | -0.12 |
| abdomen | 0 | 0.7 | 0.08 |
| lower_back | 0 | 0.7 | -0.08 |
| hips | 0 | 0.28 | 0 |
| left_arm | -0.8 | 0.95 | 0 |
| right_arm | 0.8 | 0.95 | 0 |
| ... | ... | ... | ... |

*(Y increases upward, X increases rightward, Z increases forward)*

---

## 🔄 Front to Back Mapping

When rotating from front to back view:

```
Front View Parts           → Back View Parts
─────────────────────────────────────────
head                       → head
face                       → (hidden)
neck                       → neck
shoulders                  → shoulders
chest                      → (hidden)
upper_back                 ← (shown)
abdomen                    → (hidden)
lower_back                 ← (shown)
hips                       → hips
left_arm/forearm/hand      → left_arm/forearm/hand
right_arm/forearm/hand     → right_arm/forearm/hand
left_thigh                 → (hidden)
left_hamstring             ← (shown)
left_shin                  → (hidden)
left_calf                  ← (shown)
left_foot                  → left_foot
(same for right side)
```

---

## 💡 Common Click Scenarios

### "I have chest pain"
→ Click on **chest** part
→ Answer questions about chest discomfort
→ Get risk assessment for chest symptoms

### "My arm hurts"
→ Click on **left_arm** or **right_arm** (or forearm/hand)
→ Answer questions about arm pain
→ Get risk assessment for arm symptoms

### "Back pain"
→ Click on **upper_back** or **lower_back**
→ Answer questions about back pain
→ Get risk assessment for back symptoms

### "Leg problem"
→ Click on **left_thigh**, **left_shin**, etc.
→ Answer questions about leg issue
→ Get risk assessment for leg symptoms

---

## 📱 Touch Interaction on Mobile

### Single Finger Tap
- Tap on body part → Part highlights + chatbot opens

### Two Finger Pinch
- Pinch in → Zoom closer
- Pinch out → Zoom farther

### Two Finger Drag
- Drag up/down → Rotate body up/down
- Drag left/right → Rotate body left/right

### Long Press
- Long press on part → Shows detailed tooltip
- Hold shows part details longer

---

## 🎨 Color Coding Guide

### Status Colors
| State | Color | Hex | Meaning |
|-------|-------|-----|---------|
| Normal | Beige/Tan | #f5deb3 | Default, not interacting |
| Hover | Amber | #f59e0b | Mouse over or close to part |
| Selected | Red | #dc2626 | Currently selected |
| Active | Golden | #fbbf24 | Emissive glow when selected |

### Risk Level Colors (Chatbot)
| Level | Color | Hex | Icon |
|-------|-------|-----|------|
| Low | Green | #22c55e | ✓ Check |
| Medium | Amber | #f59e0b | ⚠ Alert |
| High | Red | #dc2626 | ⛔ Stop |

---

## 🔍 Search by Symptom

**Chest pain?** → Click: chest  
**Arm pain?** → Click: left_arm / right_arm / left_forearm / right_forearm  
**Back pain?** → Click: upper_back / lower_back  
**Leg pain?** → Click: left_thigh / right_thigh / left_shin / right_shin  
**Neck pain?** → Click: neck  
**Shoulder pain?** → Click: shoulders  
**Hand/finger pain?** → Click: left_hand / right_hand  
**Foot pain?** → Click: left_foot / right_foot  
**Hip pain?** → Click: hips  
**Abdomen pain?** → Click: abdomen  
**Head pain?** → Click: head / face  

---

## ✨ Pro Tips

1. **Hover first** to see exact part name before clicking
2. **Use Back View** if body part is on the back side
3. **Rotate model** to see parts from different angles
4. **Zoom in** for better precision on small parts
5. **Mobile:** Use two fingers to rotate instead of trying one-finger drag

---

## 🔗 Related Documentation

- **User Guide**: [3D_MODEL_USER_GUIDE.md](./3D_MODEL_USER_GUIDE.md)
- **Implementation**: [3D_MODEL_IMPLEMENTATION.md](./3D_MODEL_IMPLEMENTATION.md)
- **Technical Info**: [3D_MODEL_TECHNICAL_SUMMARY.md](./3D_MODEL_TECHNICAL_SUMMARY.md)

---

**Created**: January 2026  
**Version**: 1.0  
**For**: Zenisha Health Patient Portal
