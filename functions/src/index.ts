/**
 * Firebase Cloud Functions for Incident Management System
 * 
 * These functions handle:
 * 1. Auto-updating incident statistics
 * 2. Creating audit logs
 * 3. Sending notifications
 * 4. User profile creation on auth signup
 */

import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

// ============================================================================
// AUTO-UPDATE STATISTICS ON INCIDENT CHANGE
// ============================================================================

/**
 * Triggered whenever an incident is created
 * Updates the global statistics document
 */
export const updateStatsOnIncidentCreate = functions.firestore
  .document('incidents/{docId}')
  .onCreate(async (snap, context) => {
    try {
      const incident = snap.data();
      const statsDoc = db.collection('incident-stats').doc('global');
      
      await db.runTransaction(async (transaction) => {
        const statsSnapshot = await transaction.get(statsDoc);
        const stats = statsSnapshot.data() || {};
        
        // Update total counts
        transaction.update(statsDoc, {
          totalIncidents: (stats.totalIncidents || 0) + 1,
          openIncidents: (stats.openIncidents || 0) + 1,
          
          // Update severity counts
          [`${incident.severity.toLowerCase()}SeverityCount`]: 
            ((stats[`${incident.severity.toLowerCase()}SeverityCount`] || 0) + 1),
          
          // Update category breakdown
          [`byCategoryBreakdown.${incident.category}`]: 
            ((stats.byCategoryBreakdown?.[incident.category] || 0) + 1),
          
          // Update time-based counts
          incidentsToday: (stats.incidentsToday || 0) + 1,
          incidentsThisWeek: (stats.incidentsThisWeek || 0) + 1,
          incidentsThisMonth: (stats.incidentsThisMonth || 0) + 1,
          
          lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
        });
        
        // Create audit log
        const auditLog = {
          action: 'CREATE',
          entityType: 'incident',
          entityId: snap.id,
          ticketId: incident.ticketId,
          userId: incident.reportedBy,
          userEmail: incident.reporterEmail,
          description: `New incident created: ${incident.ticketId} - ${incident.category}`,
          timestamp: admin.firestore.FieldValue.serverTimestamp(),
          changes: {
            field: 'status',
            oldValue: null,
            newValue: 'Open',
          }
        };
        
        await db.collection('audit-logs').add(auditLog);
      });
      
      console.log('✅ Statistics and audit log updated for incident creation');
    } catch (error) {
      console.error('❌ Error updating statistics on incident create:', error);
      throw error;
    }
  });

/**
 * Triggered whenever an incident is updated
 * Updates statistics based on status/severity changes
 */
export const updateStatsOnIncidentUpdate = functions.firestore
  .document('incidents/{docId}')
  .onUpdate(async (change, context) => {
    try {
      const before = change.before.data();
      const after = change.after.data();
      const statsDoc = db.collection('incident-stats').doc('global');
      
      // Detect status change
      const statusChanged = before.status !== after.status;
      const severityChanged = before.severity !== after.severity;
      
      await db.runTransaction(async (transaction) => {
        const statsSnapshot = await transaction.get(statsDoc);
        const stats = statsSnapshot.data() || {};
        
        const updates: any = {
          lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
        };
        
        // Handle status changes
        if (statusChanged) {
          const oldStatus = before.status;
          const newStatus = after.status;
          const statusMap: Record<string, string> = {
            'Open': 'openIncidents',
            'In Progress': 'inProgressIncidents',
            'Resolved': 'resolvedIncidents',
            'Closed': 'closedIncidents',
          };
          
          // Decrement old status count
          if (statusMap[oldStatus]) {
            updates[statusMap[oldStatus]] = Math.max(0, (stats[statusMap[oldStatus]] || 1) - 1);
          }
          
          // Increment new status count
          if (statusMap[newStatus]) {
            updates[statusMap[newStatus]] = (stats[statusMap[newStatus]] || 0) + 1;
          }
        }
        
        // Handle severity changes
        if (severityChanged) {
          const oldSeverity = before.severity;
          const newSeverity = after.severity;
          
          updates[`${oldSeverity.toLowerCase()}SeverityCount`] = 
            Math.max(0, (stats[`${oldSeverity.toLowerCase()}SeverityCount`] || 1) - 1);
          updates[`${newSeverity.toLowerCase()}SeverityCount`] = 
            (stats[`${newSeverity.toLowerCase()}SeverityCount`] || 0) + 1;
        }
        
        transaction.update(statsDoc, updates);
        
        // Create audit log
        const changes: Record<string, any> = {};
        if (statusChanged) {
          changes.status = { oldValue: before.status, newValue: after.status };
        }
        if (severityChanged) {
          changes.severity = { oldValue: before.severity, newValue: after.severity };
        }
        
        const auditLog = {
          action: 'UPDATE',
          entityType: 'incident',
          entityId: change.after.id,
          ticketId: after.ticketId,
          userId: after.assignedTo || after.reportedBy,
          userEmail: after.assignedToEmail || after.reporterEmail,
          description: `Incident updated: ${after.ticketId}`,
          changes: changes,
          timestamp: admin.firestore.FieldValue.serverTimestamp(),
        };
        
        await db.collection('audit-logs').add(auditLog);
      });
      
      console.log('✅ Statistics updated for incident update');
    } catch (error) {
      console.error('❌ Error updating statistics on incident update:', error);
      throw error;
    }
  });

/**
 * Triggered whenever an incident is deleted
 * Updates statistics and creates audit log
 */
export const updateStatsOnIncidentDelete = functions.firestore
  .document('incidents/{docId}')
  .onDelete(async (snap, context) => {
    try {
      const incident = snap.data();
      const statsDoc = db.collection('incident-stats').doc('global');
      
      await db.runTransaction(async (transaction) => {
        const statsSnapshot = await transaction.get(statsDoc);
        const stats = statsSnapshot.data() || {};
        
        const updates: any = {
          totalIncidents: Math.max(0, (stats.totalIncidents || 1) - 1),
          [`${incident.severity.toLowerCase()}SeverityCount`]: 
            Math.max(0, (stats[`${incident.severity.toLowerCase()}SeverityCount`] || 1) - 1),
          lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
        };
        
        // Update status counts
        const statusMap: Record<string, string> = {
          'Open': 'openIncidents',
          'In Progress': 'inProgressIncidents',
          'Resolved': 'resolvedIncidents',
          'Closed': 'closedIncidents',
        };
        
        if (statusMap[incident.status]) {
          updates[statusMap[incident.status]] = 
            Math.max(0, (stats[statusMap[incident.status]] || 1) - 1);
        }
        
        transaction.update(statsDoc, updates);
        
        // Create audit log
        const auditLog = {
          action: 'DELETE',
          entityType: 'incident',
          entityId: snap.id,
          ticketId: incident.ticketId,
          userId: incident.reportedBy,
          userEmail: incident.reporterEmail,
          description: `Incident deleted: ${incident.ticketId}`,
          timestamp: admin.firestore.FieldValue.serverTimestamp(),
        };
        
        await db.collection('audit-logs').add(auditLog);
      });
      
      console.log('✅ Statistics updated for incident deletion');
    } catch (error) {
      console.error('❌ Error updating statistics on incident delete:', error);
      throw error;
    }
  });

// ============================================================================
// AUTO-CREATE USER PROFILE ON AUTH SIGNUP
// ============================================================================

/**
 * Triggered when a new user is created in Firebase Auth
 * Creates corresponding user profile in Firestore
 */
export const createUserProfile = functions.auth.user().onCreate(async (user) => {
  try {
    const userProfile = {
      uid: user.uid,
      email: user.email || '',
      displayName: user.displayName || 'New User',
      phone: '',
      department: '',
      role: 'reporter', // Default role
      jobTitle: '',
      permissions: {
        canCreateIncidents: true,
        canViewAllIncidents: false,
        canAssignIncidents: false,
        canUpdateStatus: false,
        canDeleteIncidents: false,
      },
      reportsCount: 0,
      lastActiveAt: admin.firestore.FieldValue.serverTimestamp(),
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      isActive: true,
    };
    
    await db.collection('users').doc(user.uid).set(userProfile);
    console.log(`✅ User profile created for ${user.uid}`);
  } catch (error) {
    console.error('❌ Error creating user profile:', error);
    throw error;
  }
});

/**
 * Triggered when a user is deleted from Firebase Auth
 * Deletes corresponding user profile and their incidents from Firestore
 */
export const deleteUserProfile = functions.auth.user().onDelete(async (user) => {
  try {
    // Delete user document
    await db.collection('users').doc(user.uid).delete();
    
    // Note: We don't delete incidents, just mark them as archived
    // to maintain audit trail
    const incidentsQuery = await db
      .collection('incidents')
      .where('reportedBy', '==', user.uid)
      .get();
    
    const batch = db.batch();
    incidentsQuery.docs.forEach((doc) => {
      batch.update(doc.ref, {
        status: 'Archived',
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });
    
    await batch.commit();
    console.log(`✅ User profile and incidents archived for ${user.uid}`);
  } catch (error) {
    console.error('❌ Error deleting user profile:', error);
    throw error;
  }
});

// ============================================================================
// SEND NOTIFICATIONS ON INCIDENT ASSIGNMENT
// ============================================================================

/**
 * Triggered when an incident is assigned to a user
 * Creates a notification document
 */
export const notifyOnAssignment = functions.firestore
  .document('incidents/{docId}')
  .onUpdate(async (change) => {
    try {
      const before = change.before.data();
      const after = change.after.data();
      
      // Only trigger if assignedTo changed
      if (before.assignedTo === after.assignedTo) {
        return;
      }
      
      if (!after.assignedTo) {
        return; // Unassigned
      }
      
      const notification = {
        title: 'New Incident Assigned',
        message: `Incident ${after.ticketId} (${after.category}) has been assigned to you`,
        type: 'ASSIGNED',
        incidentId: change.after.id,
        readAt: null,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        actionUrl: `/incidents/${after.ticketId}`,
      };
      
      await db
        .collection('notifications')
        .doc(after.assignedTo)
        .collection('notifications')
        .add(notification);
      
      console.log(`✅ Notification sent to ${after.assignedTo}`);
    } catch (error) {
      console.error('❌ Error sending notification:', error);
      throw error;
    }
  });

// ============================================================================
// CALCULATE AVERAGE RESOLUTION TIME
// ============================================================================

/**
 * Scheduled function that runs daily
 * Calculates average resolution time for resolved incidents
 */
export const calculateResolutionMetrics = functions.pubsub
  .schedule('every day 00:00')
  .timeZone('UTC')
  .onRun(async () => {
    try {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      const resolvedIncidents = await db
        .collection('incidents')
        .where('status', '==', 'Resolved')
        .where('updatedAt', '>=', thirtyDaysAgo)
        .get();
      
      let totalResolutionTime = 0;
      const resolutionTimes: number[] = [];
      
      resolvedIncidents.docs.forEach((doc) => {
        const data = doc.data();
        const createdAt = data.createdAt?.toDate() || new Date();
        const updatedAt = data.updatedAt?.toDate() || new Date();
        const resolutionTime = updatedAt.getTime() - createdAt.getTime();
        
        totalResolutionTime += resolutionTime;
        resolutionTimes.push(resolutionTime);
      });
      
      const avgResolutionTime = resolvedIncidents.size > 0 
        ? totalResolutionTime / resolvedIncidents.size 
        : 0;
      
      // Calculate median
      resolutionTimes.sort((a, b) => a - b);
      const median = resolutionTimes.length > 0
        ? resolutionTimes[Math.floor(resolutionTimes.length / 2)]
        : 0;
      
      await db.collection('incident-stats').doc('global').update({
        averageResolutionTime: Math.round(avgResolutionTime / (1000 * 60 * 60)), // Convert to hours
        medianResolutionTime: Math.round(median / (1000 * 60 * 60)), // Convert to hours
        lastUpdated: admin.firestore.FieldValue.serverTimestamp(),
      });
      
      console.log('✅ Resolution metrics calculated');
    } catch (error) {
      console.error('❌ Error calculating metrics:', error);
      throw error;
    }
  });

// ============================================================================
// CLEANUP SCHEDULED TASKS (Optional)
// ============================================================================

/**
 * Scheduled function that runs weekly
 * Cleans up old audit logs (older than 90 days)
 */
export const cleanupOldAuditLogs = functions.pubsub
  .schedule('every sunday 02:00')
  .timeZone('UTC')
  .onRun(async () => {
    try {
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      
      const oldLogs = await db
        .collection('audit-logs')
        .where('timestamp', '<', ninetyDaysAgo)
        .get();
      
      const batch = db.batch();
      oldLogs.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });
      
      await batch.commit();
      console.log(`✅ Deleted ${oldLogs.size} old audit logs`);
    } catch (error) {
      console.error('❌ Error cleaning up audit logs:', error);
      throw error;
    }
  });

// ============================================================================
// INCIDENT REPORTS (HTTP TRIGGERED FUNCTION)
// ============================================================================

/**
 * HTTP endpoint to generate incident report
 * GET /generateReport?incidentId=<docId>
 */
export const generateIncidentReport = functions.https.onRequest(
  async (request, response) => {
    try {
      const { incidentId } = request.query;
      
      if (!incidentId) {
        response.status(400).json({ error: 'incidentId parameter required' });
        return;
      }
      
      const incident = await db.collection('incidents').doc(incidentId as string).get();
      
      if (!incident.exists) {
        response.status(404).json({ error: 'Incident not found' });
        return;
      }
      
      const data = incident.data();
      
      // Generate PDF report (requires pdf library)
      const report = {
        ticketId: data?.ticketId,
        category: data?.category,
        subcategory: data?.subcategory,
        severity: data?.severity,
        status: data?.status,
        description: data?.description,
        location: data?.location,
        reportedBy: data?.reportedBy,
        reportedAt: data?.timestamp?.toDate(),
        generatedAt: new Date(),
      };
      
      response.status(200).json(report);
    } catch (error) {
      console.error('❌ Error generating report:', error);
      response.status(500).json({ error: 'Failed to generate report' });
    }
  }
);

export default {
  updateStatsOnIncidentCreate,
  updateStatsOnIncidentUpdate,
  updateStatsOnIncidentDelete,
  createUserProfile,
  deleteUserProfile,
  notifyOnAssignment,
  calculateResolutionMetrics,
  cleanupOldAuditLogs,
  generateIncidentReport,
};
