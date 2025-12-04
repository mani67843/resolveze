import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { getUserIncidents } from '../services/incidentService';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { IncidentData } from '../types/incident';

type IncidentListScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'IncidentList'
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

const IncidentListScreenNew: React.FC<IncidentListScreenProps> = ({ navigation }) => {
  const [incidents, setIncidents] = useState<IncidentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      // For now, use a default user ID. In production, this would come from auth
      const data = await getUserIncidents('Mobile User');
      setIncidents(data as IncidentData[]);
    } catch (error) {
      console.error('Error fetching incidents:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchIncidents();
    setRefreshing(false);
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  const renderIncidentCard = ({ item }: { item: IncidentData }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('IncidentDetail', { ticketId: item.ticketId })}
    >
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.ticketId}>{item.ticketId}</Text>
          <Text style={styles.category}>{item.category}</Text>
        </View>
        <View style={[
          styles.statusBadge,
          { backgroundColor: statusColors[item.status] }
        ]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <Text style={styles.subcategory}>{item.subcategory}</Text>

      <View style={styles.cardFooter}>
        <View style={[
          styles.severityBadge,
          { backgroundColor: item.severity ? severityColors[item.severity] : '#999' }
        ]}>
          <Text style={styles.severityText}>{item.severity}</Text>
        </View>
        <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="document-text-outline" size={48} color="#ccc" />
      <Text style={styles.emptyTitle}>No Incidents Yet</Text>
      <Text style={styles.emptyText}>
        Start by reporting a new incident to track and manage it.
      </Text>
      <TouchableOpacity
        style={styles.newIncidentButton}
        onPress={() => navigation.navigate('IncidentCategory')}
      >
        <Ionicons name="add-circle" size={20} color="#fff" />
        <Text style={styles.newIncidentButtonText}>Report New Incident</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#28a745" />
          <Text style={styles.loadingText}>Loading incidents...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Incidents</Text>
          <Text style={styles.headerSubtitle}>
            {incidents.length} total
          </Text>
        </View>
        <TouchableOpacity
          style={styles.reportButton}
          onPress={() => navigation.navigate('IncidentCategory')}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Incidents List */}
      <FlatList
        data={incidents}
        renderItem={renderIncidentCard}
        keyExtractor={(item) => item.ticketId}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default IncidentListScreenNew;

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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#222',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  reportButton: {
    backgroundColor: '#28a745',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 16,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  ticketId: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#28a745',
    fontFamily: 'monospace',
  },
  category: {
    fontSize: 14,
    fontWeight: '600',
    color: '#222',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 11,
  },
  subcategory: {
    fontSize: 13,
    color: '#666',
    marginBottom: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  severityText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 10,
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
    marginTop: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  newIncidentButton: {
    flexDirection: 'row',
    backgroundColor: '#28a745',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    gap: 8,
  },
  newIncidentButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
