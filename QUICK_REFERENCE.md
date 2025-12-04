# 🚀 QUICK START REFERENCE CARD

## 📱 Incident Types Available (9 Categories)

```
1. Machinery Accidents       [MA]  - 16 subcategories
2. Chemical Accidents        [CA]  - 15 subcategories  
3. Fire & Explosion          [FE]  - 17 subcategories
4. Material Handling         [MH]  - 16 subcategories
5. Waste Management          [WM]  - 17 subcategories
6. Aircraft Ground Handling  [AG]  - 14 subcategories
7. Assembly Line             [AL]  - 10 subcategories
8. Electrical                [EL]  - 7 subcategories
9. Environmental Hazard      [EH]  - 5 subcategories
```

---

## 🔑 Key API Functions

### Submit Incident
```typescript
import { submitIncident } from './src/services/incidentService';

const result = await submitIncident({
  category: '1',                    // Machinery Accidents
  subcategory: 'Entanglement',
  description: 'Worker caught in machine',
  location: 'Factory Floor A',
  reportedBy: 'user123',
  reporterEmail: 'worker@company.com',
  severity: 'High',                 // Low|Medium|High|Critical
  injuryType: 'Laceration',
  images: ['gs://bucket/img.jpg']
});

// Returns: { ticketId: 'MA-IN-2025-00001', docId: 'abc123' }
```

### Get Incident Details
```typescript
import { getIncidentByTicketId } from './src/services/incidentService';

const incident = await getIncidentByTicketId('MA-IN-2025-00001');
// Returns full incident object with all fields
```

### Get User's Incidents
```typescript
import { getUserIncidents } from './src/services/incidentService';

const incidents = await getUserIncidents('user123');
// Returns array ordered by timestamp (newest first)
```

### Update Status
```typescript
import { updateIncidentStatus } from './src/services/incidentService';

await updateIncidentStatus('docId', 'In Progress');
// Status options: Open | In Progress | Resolved | Closed
```

### Add Note/Comment
```typescript
import { addIncidentNote } from './src/services/incidentService';

await addIncidentNote('docId', 'Investigation complete', 'manager@company.com');
```

### Get Statistics
```typescript
import { getIncidentStatistics } from './src/services/incidentService';

const stats = await getIncidentStatistics();
// Returns: totalIncidents, byCategory, bySeverity, byStatus, etc.
```

---

## 📊 Ticket ID Format

```
Format: XX-IN-YYYY-NNNNN

XX    = Category code (MA, CA, FE, MH, WM, AG, AL, EL, EH)
IN    = Fixed: "IN" for Incident
YYYY  = Current year (2025)
NNNNN = Sequential number (00001, 00002, etc.)

Examples:
MA-IN-2025-00001   (Machinery incident #1)
CA-IN-2025-00042   (Chemical incident #42)
FE-IN-2025-00100   (Fire/Explosion incident #100)
```

---

## 🎨 Severity Colors

```typescript
Low      → #FFC107 (Amber)
Medium   → #FF9800 (Orange)
High     → #F44336 (Red)
Critical → #8B0000 (Dark Red)
```

---

## 📋 Status Colors

```typescript
Open        → #FFC107 (Yellow)
In Progress → #2196F3 (Blue)
Resolved    → #4CAF50 (Green)
Closed      → #9E9E9E (Gray)
```

---

## 🔒 User Roles & Permissions

```typescript
ADMIN (Full Access)
├── canCreateIncidents: true
├── canViewAllIncidents: true
├── canAssignIncidents: true
├── canUpdateStatus: true
└── canDeleteIncidents: true

MANAGER (Team Lead)
├── canCreateIncidents: true
├── canViewAllIncidents: true
├── canAssignIncidents: true
├── canUpdateStatus: true
└── canDeleteIncidents: false

REPORTER (Worker)
├── canCreateIncidents: true
├── canViewAllIncidents: false (only own)
├── canAssignIncidents: false
├── canUpdateStatus: false
└── canDeleteIncidents: false

VIEWER (Observer)
├── canCreateIncidents: false
├── canViewAllIncidents: true (read-only)
├── canAssignIncidents: false
├── canUpdateStatus: false
└── canDeleteIncidents: false
```

---

## 🗂️ Firestore Collections

| Collection | Purpose | Documents |
|-----------|---------|-----------|
| `incidents` | Main incident reports | Auto-generated |
| `incident-categories` | Master list of types | 9 root docs |
| `users` | User profiles & roles | Auto-created on signup |
| `incident-stats` | Real-time analytics | 1 doc: `global` |
| `audit-logs` | Compliance tracking | Auto-generated |
| `notifications` | User alerts | Auto-generated |

---

## 🚀 Common Workflows

### Workflow 1: Submit & Confirm Incident
```
1. User fills IncidentSubmissionScreen
2. Click Submit → calls submitIncident()
3. Firebase generates ticketId
4. Redirect to ConfirmationScreen
5. Display ticketId to user
6. User can copy ID or view all incidents
```

### Workflow 2: View Own Incidents
```
1. User opens IncidentListScreenNew
2. Calls getUserIncidents(userId)
3. Shows list of all own incidents
4. User taps incident → IncidentDetailScreen
5. Shows full details, notes, status
```

### Workflow 3: Assign & Track (Manager Only)
```
1. Manager views incident detail
2. Clicks Assign button
3. Selects team member
4. System updates assignedTo field
5. Assignee gets notification
6. Manager can update status
```

### Workflow 4: Add Investigation Notes
```
1. Manager opens incident detail
2. Clicks "Add Note"
3. Types investigation findings
4. Submits → addIncidentNote()
5. Note appears in timeline
6. Included in reports
```

---

## ⚡ Performance Tips

### Query Optimization
```typescript
// ❌ SLOW: No index
const incidents = await db.collection('incidents')
  .where('severity', '==', 'High')
  .where('status', '==', 'Open')
  .get();

// ✅ FAST: Composite index exists
const incidents = await db.collection('incidents')
  .where('severity', '==', 'High')
  .orderBy('timestamp', 'desc')
  .limit(10)
  .get();
```

### Batch Operations
```typescript
// ✅ GOOD: Update multiple docs efficiently
const batch = db.batch();
incidentIds.forEach(id => {
  batch.update(db.collection('incidents').doc(id), {
    status: 'Resolved'
  });
});
await batch.commit();
```

---

## 🐛 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Incident not saving | Check user has `canCreateIncidents` permission |
| Cannot view others' incidents | Only admin/manager can, reporters see only own |
| Ticket ID not showing | Verify `submitIncident()` returned ticketId |
| Statistics not updating | Cloud Functions may be deploying, check logs |
| Slow query times | Missing composite index, check Firestore console |
| Permission denied error | Check security rules deployed, user authenticated |

---

## 📞 Support Resources

- **Schema Details**: `FIREBASE_STRUCTURE.ts`
- **Setup Steps**: `FIREBASE_CONSOLE_SETUP_GUIDE.md`
- **Technical Docs**: `INCIDENT_SYSTEM_DOCUMENTATION.md`
- **Full Summary**: `IMPLEMENTATION_SUMMARY.md`
- **Complete Guide**: `FIREBASE_COMPLETE_SETUP.md`

---

## ✅ Pre-Launch Checklist

- [ ] Firestore collections created (8 total)
- [ ] Security rules deployed
- [ ] Composite indexes created (6 total)
- [ ] Cloud Functions deployed (9 functions)
- [ ] Test incident submitted successfully
- [ ] Ticket ID generated in correct format
- [ ] Statistics updated correctly
- [ ] Audit log created
- [ ] User can view own incidents
- [ ] Manager can view all incidents
- [ ] Status updates work
- [ ] Notes/comments work
- [ ] App builds without errors
- [ ] No TypeScript compilation errors

---

## 🎯 Next Steps

1. **Follow FIREBASE_COMPLETE_SETUP.md** for step-by-step deployment
2. **Test incident submission** from mobile app
3. **Verify Firestore data** in Firebase Console
4. **Monitor Cloud Functions logs** for any errors
5. **Collect real incidents** and monitor system performance

---

## 📊 System Stats

```
Total Incident Categories:     9
Total Subcategories:          ~117
Total Code Files:             20+
Total Collections:            8
Total Cloud Functions:        9
Lines of Code:                5,000+
TypeScript Type Definitions:   50+
Documentation Pages:          8+
Estimated Setup Time:         90 minutes
Estimated Monthly Cost:       $0.50-1.50
```

---

**Last Updated:** 2025  
**Version:** 1.0  
**Status:** Production Ready (after Firebase setup)

