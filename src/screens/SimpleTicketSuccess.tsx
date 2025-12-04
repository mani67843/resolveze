import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet,  SafeAreaView, TouchableOpacity, Animated, Easing } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import Ionicons from 'react-native-vector-icons/Ionicons';

type SimpleTicketSuccessProps = NativeStackScreenProps<RootStackParamList, 'SimpleTicketSuccess'>;

const SimpleTicketSuccess: React.FC<SimpleTicketSuccessProps> = ({ route, navigation }) => {
  const { incidentName, subcategory, ticketId } = route.params;

  const rotation = useRef(new Animated.Value(0)).current;
  const [timeRemaining, setTimeRemaining] = useState(5);

  const createdAt = new Date();
  const day = createdAt.getDate().toString().padStart(2, '0');
  const month = (createdAt.getMonth() + 1).toString().padStart(2, '0');
  const year = createdAt.getFullYear();
  const hours = createdAt.getHours().toString().padStart(2, '0');
  const minutes = createdAt.getMinutes().toString().padStart(2, '0');
  const formattedDateTime = `${day}/${month}/${year} ${hours}:${minutes}`;

  useEffect(() => {
    const timeout = setTimeout(() => {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    }, 5000);

    return () => clearTimeout(timeout);
  }, [navigation]);

  useEffect(() => {
    rotation.setValue(0);
    Animated.timing(rotation, {
      toValue: 1,
      duration: 5000,
      easing: Easing.linear,
      useNativeDriver: true,
    }).start();
  }, [rotation]);

  useEffect(() => {
    let current = 5;
    setTimeRemaining(current);

    const intervalId = setInterval(() => {
      current -= 1;
      if (current <= 0) {
        current = 0;
        clearInterval(intervalId);
      }
      setTimeRemaining(current);
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <SafeAreaView style={styles.safe}>
      {/* <View style={styles.appBar}>
        <TouchableOpacity style={styles.appBarBack} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={22} color="#1f2937" />
          <Text style={styles.appBarTitle}>Ticket screen</Text>
        </TouchableOpacity>
      </View> */}

      <View style={styles.screenBackground}>
        <View style={styles.appBar}>
          <TouchableOpacity style={styles.appBarBack} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={22} color="#1f2937" />
            <Text style={styles.appBarTitle}>Ticket screen</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.container}>
          <View style={styles.card}>
            <View style={styles.checkCircle}>
              <Animated.View
                style={[
                  styles.checkSpinner,
                  { transform: [{ rotate: rotateInterpolate }] },
                ]}
              />
              <View style={styles.checkInner}>
                <Ionicons name="checkmark" size={32} color="#FFFFFF" />
                <Text style={styles.checkCountdown}>{timeRemaining}</Text>
              </View>
            </View>

            <View style={styles.successPill}>
              <Text style={styles.successTitle}>Ticket Successfully Created</Text>
              <Text style={styles.successSubtitle}>
                Your safety concern has been logged and assigned to our team.
              </Text>
            </View>

            <View style={styles.ticketCard}>
              <View style={styles.ticketRow}>
                <Ionicons name="ticket-outline" size={18} color="#1c5b85ff" />
                <Text style={styles.ticketIdText}>{ticketId}</Text>
              </View>
              <Text style={styles.incidentTitle}>{incidentName}</Text>
              <Text style={styles.subtle}>{subcategory}</Text>
              <Text style={styles.summary}>{`${incidentName}  -  ${subcategory}`}</Text>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Location:</Text>
                <Text style={styles.metaValue}>************</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Date & Time:</Text>
                <Text style={styles.metaValue}>{formattedDateTime}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#4b4b54' },
  screenBackground: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  appBar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  appBarBack: { flexDirection: 'row', alignItems: 'center' },
  appBarTitle: { marginLeft: 8, fontSize: 16, color: '#111827', fontWeight: '600' },

  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#ffffff' },
  card: {
    width: '60%',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    paddingVertical: 30,
    paddingHorizontal: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.06)',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },

  checkCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkSpinner: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 6,
    borderColor: '#10B981',
    borderLeftColor: 'transparent',
    borderBottomColor: 'transparent',
  },

  checkInner: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#10B981',
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkCountdown: {
    marginTop: 6,
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },

  successPill: {
    marginTop: 16,
    backgroundColor: '#d1fae5',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    width: '90%',
  },
  successTitle: { fontSize: 18, fontWeight: '700', color: '#059669', textAlign: 'center' },
  successSubtitle: { marginTop: 4, fontSize: 12, color: '#047857', textAlign: 'center' },

  ticketCard: {
    marginTop: 18,
    backgroundColor: '#eef6ff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#cfe0ff',
    width: '90%',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  ticketRow: { flexDirection: 'row', alignItems: 'center' },
  ticketIdText: { marginLeft: 8, fontSize: 14, fontWeight: '700', color: '#1f2937' },
  incidentTitle: { marginTop: 10, fontSize: 18, fontWeight: '700', color: '#111827' },
  subtle: { marginTop: 4, fontSize: 12, color: '#6b7280' },
  summary: { marginTop: 10, fontSize: 13, color: '#111827', fontWeight: '500' },
  metaRow: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  metaLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  metaValue: {
    fontSize: 12,
    color: '#111827',
    fontWeight: '600',
  },
});

export default SimpleTicketSuccess;