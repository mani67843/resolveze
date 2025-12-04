import React, { useEffect, useState } from "react"
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native"
import { useSelector, useDispatch } from "react-redux"
import LinearGradient from "react-native-linear-gradient"
import MaterialIcons from "react-native-vector-icons/MaterialIcons"
import Ionicons from "react-native-vector-icons/Ionicons"
import { resetCurrentTicket } from "../store/slices/ticketSlice";
import { clearReportState } from "../store/slices/reportSlice"
import { submitIncident } from "../services/incidentService"
import type { RootState } from "../store/store"
import type { StackNavigationProp } from "@react-navigation/stack"
import type { RootStackParamList } from "../navigation/types"
import type { IncidentSubmission } from "../types/incident"

const { width, height } = Dimensions.get("window")
const isWide = width >= 1024 || (width > height && width >= 900)

type ConfirmationScreenNavigationProp = StackNavigationProp<
  RootStackParamList,
  "Confirmation"
>

type Props = {
  navigation: ConfirmationScreenNavigationProp
}

const ConfirmationScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useDispatch()
  const [countdown, setCountdown] = useState(5)
  const [loading, setLoading] = useState(false)
  const [ticketId, setTicketId] = useState<string | null>(null)

  // ✅ Move these OUTSIDE useEffect
  const currentTicketId = useSelector((state: RootState) => state.report.currentTicketId)
  const assignedStaff = useSelector((state: RootState) => state.report.assignedStaff)
  const slaTimeRemaining = useSelector((state: RootState) => state.report.slaTimeRemaining)
  const totalIssuesRaised = useSelector((state: RootState) => state.report.totalIssuesRaised)
  const selectedIncident = useSelector((state: RootState) => state.report.selectedIncident as { name?: string } | null)
  const selectedSubcategory = useSelector((state: RootState) => state.report.selectedSubcategory as { name?: string } | null)
  const reportDescription = useSelector((state: RootState) => state.report.description || '')
  const reportLocation = useSelector((state: RootState) => state.report.location || '')
useEffect(() => {
  // Submit incident to Firebase
  const submitToFirebase = async () => {
    if (!selectedIncident?.name || !selectedSubcategory?.name) {
      console.warn('Missing incident or subcategory data')
      return
    }

    try {
      setLoading(true)
      const submissionData: IncidentSubmission = {
        category: selectedIncident.name,
        subcategory: selectedSubcategory.name,
        description: reportDescription,
        location: reportLocation,
        reportedBy: assignedStaff || 'Anonymous',
        severity: 'Medium',
        injuryType: selectedSubcategory.name,
        timestamp: new Date().toISOString(),
      }

      const { ticketId: generatedTicketId } = await submitIncident(submissionData)
      setTicketId(generatedTicketId)
      setLoading(false)
    } catch (error) {
      setLoading(false)
      console.error('Error submitting to Firebase:', error)
      Alert.alert('Error', 'Failed to submit incident. Please try again.')
    }
  }

  submitToFirebase()
}, [selectedIncident, selectedSubcategory, reportDescription, reportLocation, assignedStaff])

useEffect(() => {
  if (ticketId) {
    const countdownTimer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          dispatch(resetCurrentTicket())
          dispatch(clearReportState())
          navigation.replace("Home")
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(countdownTimer)
  }
}, [ticketId, dispatch, navigation])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <LinearGradient colors={["#28a745", "#20c997"]} style={styles.container}>
      <StatusBar hidden />
      <ScrollView
        contentContainerStyle={isWide ? styles.scrollContentWide : styles.scrollContent}
        scrollEnabled={!isWide}
      >
        <View style={styles.content}>
          {loading ? (
            <>
              <ActivityIndicator size="large" color="#FFFFFF" />
              <Text style={styles.loadingText}>Submitting your incident...</Text>
            </>
          ) : ticketId ? (
            <>
              <View style={styles.iconContainer}>
                <MaterialIcons name="check-circle" size={120} color="#FFFFFF" />
              </View>

              <Text style={styles.successTitle}>Report Submitted Successfully!</Text>
              <Text style={styles.successSubtitle}>
                Your incident has been logged and assigned to our safety team
              </Text>

              <View style={styles.ticketContainer}>
                {/* Ticket ID - Highlighted */}
                <View style={styles.ticketRowHighlight}>
                  <Text style={styles.ticketLabel}>Ticket ID:</Text>
                  <Text style={styles.ticketValueHighlight}>{ticketId}</Text>
                </View>

                {/* Copy Button */}
                <TouchableOpacity 
                  style={styles.copyButton}
                  onPress={() => {
                    // TODO: Implement copy to clipboard
                    Alert.alert('Copied', `Ticket ID ${ticketId} copied to clipboard`)
                  }}
                >
                  <Ionicons name="copy" size={16} color="#007AFF" />
                  <Text style={styles.copyButtonText}>Copy Ticket ID</Text>
                </TouchableOpacity>

                {/* Incident Details */}
                <View style={styles.divider} />
                
                <View style={styles.ticketRow}>
                  <Text style={styles.ticketLabel}>Incident Type:</Text>
                  <Text style={styles.ticketValue}>
                    {selectedIncident?.name}
                  </Text>
                </View>

                <View style={styles.ticketRow}>
                  <Text style={styles.ticketLabel}>Issue Type:</Text>
                  <Text style={styles.ticketValue}>
                    {selectedSubcategory?.name}
                  </Text>
                </View>

                <View style={styles.ticketRow}>
                  <Text style={styles.ticketLabel}>Assigned to:</Text>
                  <Text style={styles.ticketValue}>{assignedStaff}</Text>
                </View>

                <View style={styles.ticketRow}>
                  <Text style={styles.ticketLabel}>SLA Time Remaining:</Text>
                  <Text style={[styles.ticketValue, styles.slaTime]}>
                    {formatTime(slaTimeRemaining)}
                  </Text>
                </View>

                <View style={styles.ticketRow}>
                  <Text style={styles.ticketLabel}>Total Issues Today:</Text>
                  <Text style={styles.ticketValue}>{totalIssuesRaised}</Text>
                </View>
              </View>

              {/* Action Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity 
                  style={styles.primaryButton}
                  onPress={() => navigation.navigate('IncidentList')}
                >
                  <Ionicons name="list" size={18} color="#FFFFFF" />
                  <Text style={styles.buttonText}>View All Incidents</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.secondaryButton}
                  onPress={() => {
                    dispatch(resetCurrentTicket())
                    dispatch(clearReportState())
                    navigation.replace("Home")
                  }}
                >
                  <Ionicons name="home" size={18} color="#28a745" />
                  <Text style={styles.secondaryButtonText}>Back to Home</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.countdownContainer}>
                <Text style={styles.countdownText}>
                  Returning to home screen in {countdown} seconds...
                </Text>
              </View>
            </>
          ) : (
            <>
              <MaterialIcons name="error-outline" size={80} color="#FFFFFF" />
              <Text style={styles.errorText}>Failed to generate ticket ID</Text>
            </>
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  )
}

export default ConfirmationScreen

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width,
    height,
  },
  scrollContent: {
    flexGrow: 1,
  },
  scrollContentWide: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  iconContainer: {
    marginBottom: 30,
  },
  successTitle: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 15,
  },
  successSubtitle: {
    fontSize: 18,
    color: "#E8F5E8",
    textAlign: "center",
    marginBottom: 40,
    lineHeight: 24,
  },
  loadingText: {
    fontSize: 16,
    color: "#FFFFFF",
    marginTop: 20,
    fontWeight: "500",
  },
  errorText: {
    fontSize: 20,
    color: "#FFFFFF",
    marginTop: 20,
    fontWeight: "bold",
  },
  ticketContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    borderRadius: 20,
    padding: 30,
    width: "100%",
    maxWidth: 600,
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  ticketRowHighlight: {
    backgroundColor: "#F0F8FF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: "#28a745",
  },
  ticketValueHighlight: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#28a745",
    flex: 1,
    textAlign: "right",
    fontFamily: "monospace",
  },
  copyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    marginBottom: 15,
    borderRadius: 8,
    backgroundColor: "#F5F5F5",
  },
  copyButtonText: {
    fontSize: 14,
    color: "#007AFF",
    fontWeight: "600",
    marginLeft: 8,
  },
  divider: {
    height: 1,
    backgroundColor: "#E9ECEF",
    marginVertical: 15,
  },
  ticketRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E9ECEF",
  },
  ticketLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#495057",
    flex: 1,
  },
  ticketValue: {
    fontSize: 16,
    color: "#2C3E50",
    fontWeight: "500",
    flex: 1,
    textAlign: "right",
  },
  slaTime: {
    color: "#DC3545",
    fontWeight: "bold",
  },
  buttonContainer: {
    width: "100%",
    gap: 12,
    marginBottom: 30,
  },
  primaryButton: {
    flexDirection: "row",
    backgroundColor: "#28a745",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  secondaryButton: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#28a745",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FFFFFF",
    marginLeft: 8,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#28a745",
    marginLeft: 8,
  },
  countdownContainer: {
    marginTop: 20,
  },
  countdownText: {
    fontSize: 14,
    color: "#FFFFFF",
    opacity: 0.9,
    textAlign: "center",
  },
})
