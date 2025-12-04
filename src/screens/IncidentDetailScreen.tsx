import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  StatusBar,
  FlatList,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { getIncidentByTicketId } from '../services/incidentService';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IncidentData } from '../types/incident';

type IncidentDetailScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'IncidentDetail'
>;

const statusColors: { [key: string]: string } = {
  'Open': '#FFC107',
  'In Progress': '#0066CC',
  'Resolved': '#28a745',
  'Closed': '#666',
};

const severityColors: { [key: string]: string } = {
  'Low': '#28a745',
  'Medium': '#FFC107',
  'High': '#FF6B6B',
  'Critical': '#DC3545',
};

const IncidentDetailScreen: React.FC<IncidentDetailScreenProps> = ({ navigation, route }) => {
  const { ticketId } = route.params;
  const [incident, setIncident] = useState<IncidentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchIncident();
  }, [ticketId]);

  const fetchIncident = async () => {
    try {
      setLoading(true);
      const data = await getIncidentByTicketId(ticketId);
      if (data) {
        setIncident(data as IncidentData);
        setError(null);
      } else {
        setError('Incident not found');
      }
    } catch (err) {
      console.error('Error fetching incident:', err);
      setError('Failed to load incident details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#28a745" />
          <Text style={styles.loadingText}>Loading incident details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !incident) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#222" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Incident Details</Text>
          <View style={styles.placeholder} />
        </View>
        <View style={styles.errorContainer}>
          <MaterialIcons name="error-outline" size={48} color="#DC3545" />
          <Text style={styles.errorText}>{error || 'Incident not found'}</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchIncident}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    } catch {
      return dateString;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#222" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Incident Details</Text>
        <TouchableOpacity style={styles.shareButton}>
          <Ionicons name="share-social" size={20} color="#28a745" />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Ticket ID Banner */}
        <View style={styles.ticketBanner}>
          <View>
            <Text style={styles.ticketLabel}>Ticket ID</Text>
            <Text style={styles.ticketValue}>{incident.ticketId}</Text>
          </View>
          <View style={[
            styles.statusBadge,
            { backgroundColor: statusColors[incident.status] }
          ]}>
            <Text style={styles.statusText}>{incident.status}</Text>
          </View>
        </View>

        {/* Category & Severity */}
        <View style={styles.infoGrid}>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Incident Category</Text>
            <Text style={styles.infoValue}>{incident.category}</Text>
          </View>
          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Severity</Text>
            <View style={[
              styles.severityBadge,
              { backgroundColor: incident.severity ? severityColors[incident.severity] : '#999' }
            ]}>
              <Text style={styles.severityBadgeText}>{incident.severity}</Text>
            </View>
          </View>
        </View>

        {/* Details */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Issue Type</Text>
            <Text style={styles.detailValue}>{incident.subcategory}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Location</Text>
            <Text style={styles.detailValue}>{incident.location || 'Not specified'}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Reported By</Text>
            <Text style={styles.detailValue}>{incident.reportedBy}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Report Date</Text>
            <Text style={styles.detailValue}>{formatDate(incident.createdAt)}</Text>
          </View>
        </View>

        {/* Description */}
        {incident.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <View style={styles.descriptionBox}>
              <Text style={styles.descriptionText}>{incident.description}</Text>
            </View>
          </View>
        )}

        {/* Tags */}
        {incident.tags && incident.tags.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Tags</Text>
            <View style={styles.tagsContainer}>
              {incident.tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Notes */}
        {incident.notes && incident.notes.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes & Updates</Text>
            <FlatList
              data={incident.notes}
              renderItem={({ item, index }) => (
                <View key={index} style={styles.noteItem}>
                  <View style={styles.noteHeader}>
                    <Text style={styles.noteAuthor}>{item.author}</Text>
                    <Text style={styles.noteTime}>
                      {formatDate(item.timestamp)}
                    </Text>
                  </View>
                  <Text style={styles.noteText}>{item.text}</Text>
                </View>
              )}
              scrollEnabled={false}
              keyExtractor={(_, index) => index.toString()}
            />
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.primaryAction}>
            <Ionicons name="pencil" size={18} color="#fff" />
            <Text style={styles.primaryActionText}>Add Note</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryAction}>
            <Ionicons name="download" size={18} color="#28a745" />
            <Text style={styles.secondaryActionText}>Download Report</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default IncidentDetailScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
  },
  shareButton: {
    padding: 8,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 30,
  },
  ticketBanner: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  ticketLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  ticketValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
    marginTop: 4,
    fontFamily: 'monospace',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  infoBox: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 14,
    color: '#222',
    fontWeight: '600',
    marginTop: 4,
  },
  severityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  severityBadgeText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: '#222',
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  descriptionBox: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#28a745',
  },
  descriptionText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    backgroundColor: '#E8F5E9',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tagText: {
    fontSize: 12,
    color: '#28a745',
    fontWeight: '500',
  },
  noteItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#0066CC',
  },
  noteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  noteAuthor: {
    fontSize: 12,
    fontWeight: '600',
    color: '#222',
  },
  noteTime: {
    fontSize: 12,
    color: '#999',
  },
  noteText: {
    fontSize: 13,
    color: '#333',
    lineHeight: 18,
  },
  actions: {
    gap: 12,
  },
  primaryAction: {
    flexDirection: 'row',
    backgroundColor: '#28a745',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryActionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  secondaryAction: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#28a745',
  },
  secondaryActionText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#28a745',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#DC3545',
    marginTop: 12,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: '#28a745',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
