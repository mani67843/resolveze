# 🚀 Quick Start Guide - Incident Reporting System

## Overview
Complete incident reporting system with automatic ticket ID generation and Firebase integration.

---

## 📋 What's Included

### ✅ Complete Incident Flow
```
Report Incident → Select Category → Select Issue Type → Fill Form → 
Auto-Generate Ticket ID → Confirmation → View All Incidents → Track Status
```

### ✅ 10+ Incident Categories
- Machinery Accidents
- Chemical Accidents
- Fire & Explosion
- Material Handling
- Waste Management
- Aircraft Ground Handling
- Assembly Line Incidents
- Electrical Incidents
- Environmental Hazards
- + More...

### ✅ Full Incident Lifecycle
1. **Report** - Create new incident with details
2. **Track** - Monitor status and updates
3. **Update** - Add notes and change status
4. **Archive** - Close resolved incidents

---

## 🔧 Key Components

| File | Purpose |
|------|---------|
| `src/services/incidentService.ts` | Firebase operations & ticket ID generation |
| `src/types/incident.ts` | TypeScript type definitions |
| `src/screens/IncidentSubmissionScreen.tsx` | Incident form screen |
| `src/screens/ConfirmationScreen.tsx` | Ticket confirmation with ID |
| `src/screens/IncidentDetailScreen.tsx` | Incident details & tracking |
| `src/screens/IncidentListScreenNew.tsx` | List all incidents |

---

## 🎯 Ticket ID Format

```
MA-IN-2025-45678

MA     = Machinery Accidents (category code)
IN     = Industry (environment)
2025   = Year
45678  = Random 5-digit number
```

### Category Codes
- **MA** - Machinery Accidents
- **CA** - Chemical Accidents
- **FE** - Fire & Explosion
- **MH** - Material Handling
- **WM** - Waste Management
- **AG** - Aircraft Ground Handling
- **AL** - Assembly Line
- **EL** - Electrical Incidents
- **EH** - Environmental Hazard

---

## 📊 Incident Statuses

| Status | Color | Meaning |
|--------|-------|---------|
| Open | 🟡 Yellow | Newly reported |
| In Progress | 🔵 Blue | Being investigated |
| Resolved | 🟢 Green | Investigation complete |
| Closed | ⚫ Gray | Officially closed |

---

## 🎨 Severity Levels

| Severity | Color | Description |
|----------|-------|-------------|
| Low | 🟢 Green | Minor incident |
| Medium | 🟡 Yellow | Standard incident |
| High | 🔴 Light Red | Serious incident |
| Critical | 🔴 Red | Life-threatening |

---

## 📱 Usage Flow

### 1. Report New Incident
```
HomeScreen → IncidentCategoryScreen
→ Select "Machinery Accidents"
→ SubcategoryScreen
→ Select "Entanglement"
→ IncidentSubmissionScreen
→ Fill details:
   - Description (min 10 chars)
   - Location
   - Severity level
→ Submit
```

### 2. View Confirmation
```
ConfirmationScreen displays:
- ✅ Success message
- 🎫 Unique Ticket ID (e.g., MA-IN-2025-45678)
- 📋 Incident summary
- 🔄 Auto-redirect in 5 seconds
```

### 3. Track Incident
```
IncidentListScreen
→ Tap incident card
→ IncidentDetailScreen shows:
   - Full incident details
   - Status & severity
   - Notes timeline
   - Add note button
```

---

## 🔐 Firebase Setup

### 1. Firestore Collection
Collection name: `incidents`

### 2. Document Structure
```json
{
  "ticketId": "MA-IN-2025-45678",
  "category": "Machinery Accidents",
  "subcategory": "Entanglement",
  "description": "...",
  "location": "...",
  "reportedBy": "...",
  "severity": "High",
  "status": "Open",
  "timestamp": "{serverTimestamp}",
  "createdAt": "2025-01-13T10:30:00Z",
  "tags": ["Machinery Accidents", "Entanglement"]
}
```

### 3. Firestore Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /incidents/{document=**} {
      allow create: if request.auth != null;
      allow read: if request.auth != null;
      allow update: if request.auth != null;
      allow delete: if request.auth.uid == resource.data.reportedBy;
    }
  }
}
```

---

## 🛠️ Installation

### 1. Install Dependencies
```bash
npm install react-native-vector-icons
npm install react-native-firebase
npm install @react-native-firebase/firestore
npm install @react-native-firebase/storage
```

### 2. Setup Firebase
- Add `google-services.json` for Android
- Add `GoogleService-Info.plist` for iOS

### 3. Run App
```bash
npx react-native run-android
npx react-native run-ios
```

---

## 💡 Example: Submit Incident Programmatically

```typescript
import { submitIncident } from './src/services/incidentService';

const handleSubmit = async () => {
  try {
    const { ticketId, docId } = await submitIncident({
      category: 'Machinery Accidents',
      subcategory: 'Entanglement',
      description: 'Worker caught in rotating machinery at 10:30 AM',
      location: 'Factory Floor A - Station 3',
      reportedBy: 'John Doe',
      severity: 'High',
      injuryType: 'Entanglement',
    });
    
    console.log('Incident submitted!');
    console.log('Ticket ID:', ticketId);  // MA-IN-2025-45678
    console.log('Document ID:', docId);   // Firestore doc ID
    
  } catch (error) {
    console.error('Error submitting:', error);
  }
};
```

---

## 📚 API Reference

### submitIncident()
Submits incident and generates ticket ID
```typescript
submitIncident(submission: IncidentSubmission): Promise<{ ticketId: string; docId: string }>
```

### getIncidentByTicketId()
Retrieves incident by ticket ID
```typescript
getIncidentByTicketId(ticketId: string): Promise<IncidentData | null>
```

### getUserIncidents()
Gets all incidents for user
```typescript
getUserIncidents(userId: string): Promise<IncidentData[]>
```

### updateIncidentStatus()
Updates incident status
```typescript
updateIncidentStatus(docId: string, status: 'Open' | 'In Progress' | 'Resolved' | 'Closed'): Promise<void>
```

### addIncidentNote()
Adds note to incident
```typescript
addIncidentNote(docId: string, note: string, author: string): Promise<void>
```

---

## 🎓 Form Validation Rules

- **Description:** Required, minimum 10 characters
- **Category:** Required
- **Subcategory:** Required
- **Severity:** Required (select one)
- **Location:** Optional
- **Reported By:** Auto-filled from auth

---

## 🔍 Testing Checklist

- [ ] Create incident with all required fields
- [ ] Verify ticket ID generated correctly
- [ ] Confirm incident saved to Firestore
- [ ] Test incident retrieval by ticket ID
- [ ] Test user incident list display
- [ ] Test incident detail view
- [ ] Test status update
- [ ] Test add note functionality
- [ ] Test form validation (empty fields)
- [ ] Test min character validation (< 10 chars)

---

## 🚨 Common Issues

### Issue: Module not found error
**Solution:** Run `npm install` to ensure all dependencies are installed

### Issue: Firebase submission fails
**Solution:** Check Firestore rules and ensure database is enabled

### Issue: Ticket ID not generating
**Solution:** Verify category is properly selected in Redux store

### Issue: Incidents not showing in list
**Solution:** Confirm `reportedBy` field matches current user ID

---

## 📞 Support

For issues or questions:
1. Check `INCIDENT_SYSTEM_DOCUMENTATION.md`
2. Review `IMPLEMENTATION_SUMMARY.md`
3. Check Firebase console for errors
4. Verify Firestore rules and permissions

---

## 🎉 Next Steps

1. ✅ Review implementation summary
2. ✅ Set up Firebase Firestore
3. ✅ Install dependencies
4. ✅ Run app and test flow
5. ✅ Verify ticket ID generation
6. ✅ Test incident tracking
7. ✅ Deploy to production

---

**Ready to go!** 🚀

The incident reporting system is fully implemented and ready for testing and production deployment.

**Version:** 1.0.0  
**Last Updated:** November 13, 2025
