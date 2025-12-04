import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  StatusBar,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { submitIncident } from '../services/incidentService';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { IncidentSubmission } from '../types/incident';

type IncidentSubmissionScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'IncidentSubmission'
>;

const IncidentSubmissionScreen: React.FC<IncidentSubmissionScreenProps> = ({ navigation, route }) => {
  const dispatch = useAppDispatch();
  const { categoryId } = route.params || {};

  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [severity, setSeverity] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [loading, setLoading] = useState(false);

  const selectedCategory = useAppSelector(state => state.incident.selectedCategory);
  const selectedSubcategory = useAppSelector(state => state.incident.selectedSubcategory);

  const handleSubmit = async () => {
    if (!selectedCategory || !selectedSubcategory) {
      Alert.alert('Error', 'Please select both category and subcategory');
      return;
    }

    if (description.trim().length < 10) {
      Alert.alert('Error', 'Please provide at least 10 characters in description');
      return;
    }

    try {
      setLoading(true);

      const submissionData: IncidentSubmission = {
        category: selectedCategory.title,
        subcategory: selectedSubcategory,
        description: description.trim(),
        location: location.trim(),
        reportedBy: 'Mobile User',
        severity,
        injuryType: selectedSubcategory,
        timestamp: new Date().toISOString(),
      };

      const { ticketId } = await submitIncident(submissionData);

      setLoading(false);
      Alert.alert('Success', `Incident submitted with Ticket ID: ${ticketId}`, [
        {
          text: 'View Details',
          onPress: () => navigation.navigate('IncidentDetail', { ticketId }),
        },
        {
          text: 'Back to Home',
          onPress: () => navigation.navigate('Home'),
        },
      ]);
    } catch (error) {
      setLoading(false);
      console.error('Submission error:', error);
      Alert.alert('Error', 'Failed to submit incident. Please try again.');
    }
  };

  const severityColors: { [key: string]: string } = {
    'Low': '#28a745',
    'Medium': '#FFC107',
    'High': '#FF6B6B',
    'Critical': '#DC3545',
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
        <Text style={styles.headerTitle}>Report Incident Details</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView 
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Category & Subcategory Display */}
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialIcons name="category" size={20} color="#28a745" />
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>Incident Category</Text>
              <Text style={styles.infoValue}>{selectedCategory?.title || 'Not selected'}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <MaterialIcons name="list" size={20} color="#28a745" />
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>Issue Type</Text>
              <Text style={styles.infoValue}>{selectedSubcategory || 'Not selected'}</Text>
            </View>
          </View>
        </View>

        {/* Description */}
        <View style={styles.formSection}>
          <Text style={styles.label}>
            Description <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={styles.textArea}
            placeholder="Describe the incident in detail (minimum 10 characters)"
            placeholderTextColor="#999"
            multiline
            numberOfLines={5}
            value={description}
            onChangeText={setDescription}
            editable={!loading}
          />
          <Text style={styles.charCount}>{description.length} characters</Text>
        </View>

        {/* Location */}
        <View style={styles.formSection}>
          <Text style={styles.label}>Location (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="Where did this incident occur?"
            placeholderTextColor="#999"
            value={location}
            onChangeText={setLocation}
            editable={!loading}
          />
        </View>

        {/* Severity */}
        <View style={styles.formSection}>
          <Text style={styles.label}>Severity Level</Text>
          <View style={styles.severityButtons}>
            {['Low', 'Medium', 'High', 'Critical'].map((level) => (
              <TouchableOpacity
                key={level}
                style={[
                  styles.severityButton,
                  severity === level && {
                    backgroundColor: severityColors[level],
                    borderColor: severityColors[level],
                  },
                ]}
                onPress={() => setSeverity(level as any)}
                disabled={loading}
              >
                <Text
                  style={[
                    styles.severityButtonText,
                    severity === level && styles.severityButtonTextActive,
                  ]}
                >
                  {level}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={20} color="#fff" />
              <Text style={styles.submitButtonText}>Submit Incident</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Info Message */}
        <View style={styles.infoMessage}>
          <Ionicons name="information-circle" size={16} color="#0066CC" />
          <Text style={styles.infoMessageText}>
            A unique ticket ID will be generated upon submission. You can track your incident status using this ID.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default IncidentSubmissionScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  infoText: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#222',
    fontWeight: '600',
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 12,
  },
  formSection: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#222',
    marginBottom: 8,
  },
  required: {
    color: '#DC3545',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#222',
  },
  textArea: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#222',
    textAlignVertical: 'top',
  },
  charCount: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    textAlign: 'right',
  },
  severityButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  severityButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  severityButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  severityButtonTextActive: {
    color: '#fff',
  },
  submitButton: {
    flexDirection: 'row',
    backgroundColor: '#28a745',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  infoMessage: {
    flexDirection: 'row',
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
    padding: 12,
    gap: 8,
  },
  infoMessageText: {
    flex: 1,
    fontSize: 12,
    color: '#0066CC',
    lineHeight: 18,
  },
});
