import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  Dimensions,
  Modal,
  TextInput,
  ActivityIndicator,
  ScrollView,
  StatusBar
} from 'react-native';

const { width } = Dimensions.get('window');

const COLORS = {
  white: '#FFFFFF',
  black: '#111111',
  yellow: '#FFC72C',
  grayLight: '#F5F5F5',
  grayMedium: '#E0E0E0',
  grayDark: '#666666',
  green: '#10B981', // NADRA Trust Green
  greenLight: '#D1FAE5',
  jazzCashMaroon: '#800020' // Official JazzCash Crimson
};

export default function ResultScreen({ jobDetails, onNavigate }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [paymentModalVisible, setPaymentModalVisible] = useState(false);
  const [jazzMobileNumber, setJazzMobileNumber] = useState('03001234567');
  const [jazzPIN, setJazzPIN] = useState('');
  const [paymentStep, setPaymentStep] = useState('input'); // input, processing, success, dispatched
  const [activeDispatchTimer, setActiveDispatchTimer] = useState(480); // 8 minutes in seconds
  
  const progressAnim = useRef(new Animated.Value(0)).current;
  const dispatchTimerRef = useRef(null);

  // Fallback default details in case ingestion was mocked quickly
  const job = jobDetails || {
    id: 'job_default',
    category: 'fauri',
    faultTitle: 'PVC Pipe Joint Burst',
    maxBudget: 1500,
    laborCost: 900,
    partsCost: 600,
    worker: {
      name: 'Muhammad Asif Ustad',
      trade: 'Senior Plumber & Electrician',
      rating: '4.9',
      completedJobs: 143,
      distance: '1.2 km',
      eta: '8 mins',
      cnic: '35201-8374921-7',
      voiceNoteDuration: '0:14'
    }
  };

  // Soundwave visualizer simulator for audio note playback
  useEffect(() => {
    let interval = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setAudioProgress((prev) => {
          if (prev >= 1) {
            setIsPlaying(false);
            clearInterval(interval);
            return 0;
          }
          return prev + 0.05;
        });
      }, 700);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Handle active countdown timer when dispatcher is active
  useEffect(() => {
    if (paymentStep === 'dispatched') {
      dispatchTimerRef.current = setInterval(() => {
        setActiveDispatchTimer((prev) => {
          if (prev <= 0) {
            clearInterval(dispatchTimerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(dispatchTimerRef.current);
  }, [paymentStep]);

  const handlePlayVoiceQuote = () => {
    setIsPlaying(!isPlaying);
  };

  const handleJazzCashPay = () => {
    setPaymentModalVisible(true);
    setPaymentStep('input');
  };

  const submitPayment = () => {
    setPaymentStep('processing');
    setTimeout(() => {
      setPaymentStep('success');
      setTimeout(() => {
        setPaymentStep('dispatched');
      }, 2000);
    }, 2500); // Simulate authentic 3DS banking delay
  };

  const formatTimer = (secs) => {
    const mins = Math.floor(secs / 60);
    const s = secs % 60;
    return `${mins}m ${s < 10 ? '0' : ''}${s}s`;
  };

  // Custom UI components to draw icons safely without packages
  const VerifyCheckmark = () => (
    <View style={styles.checkmarkBadge}>
      <Text style={styles.checkmarkIcon}>✓</Text>
    </View>
  );

  const ShieldIcon = () => (
    <View style={styles.shieldWrapper}>
      <Text style={styles.shieldText}>🛡️</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => onNavigate('INPUT')}>
          <Text style={styles.backButtonText}>← تبدیل (Change)</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>ملازمت میچ (Job Match)</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {paymentStep === 'dispatched' ? (
          /* ACTIVE DISPATCH STATE BOARD */
          <View style={styles.dispatchBoard}>
            <View style={styles.pulseDotWrapper}>
              <View style={styles.pulseRingMain} />
              <View style={styles.pulseDotCore} />
            </View>
            <Text style={styles.dispatchUrdu}>استاد روانہ ہو چکے ہیں!</Text>
            <Text style={styles.dispatchEnglish}>Muhammad Asif Ustad is on his way</Text>
            
            <View style={styles.timerCard}>
              <Text style={styles.etaTitle}>پہنچنے کا وقت (ETA Countdown)</Text>
              <Text style={styles.dispatchCountdown}>{formatTimer(activeDispatchTimer)}</Text>
              <Text style={styles.liveTrackingText}>Geospatial dispatch locked within 3km</Text>
            </View>

            {/* Direct Contact Button */}
            <TouchableOpacity 
              style={styles.callButton}
              activeOpacity={0.8}
              onPress={() => alert('Dialing Muhammad Asif: 0300-8765432')}
            >
              <Text style={styles.callButtonText}>📞 استاد کو کال کریں (Call Ustad)</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.cancelButton}
              onPress={() => {
                setPaymentStep('input');
                setPaymentModalVisible(false);
                onNavigate('INPUT');
              }}
            >
              <Text style={styles.cancelText}>بند کریں (Cancel & Return Home)</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* MATCH DETAILS / PAYMENT SCREEN */
          <>
            {/* 1. Worker Profile Verification Card */}
            <View style={styles.workerCard}>
              <View style={styles.workerHeader}>
                <View style={styles.avatarContainer}>
                  <View style={styles.mockAvatar}>
                    <Text style={styles.avatarInitial}>MA</Text>
                  </View>
                  <VerifyCheckmark />
                </View>
                <View style={styles.workerMeta}>
                  <View style={styles.nadraRow}>
                    <Text style={styles.nadraText}>🛡️ NADRA VERIFIED</Text>
                  </View>
                  <Text style={styles.workerName}>{job.worker.name}</Text>
                  <Text style={styles.workerTitle}>{job.worker.trade}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* CNIC and Verified Data Grid */}
              <View style={styles.statsGrid}>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>شناختی کارڈ نمبر (CNIC)</Text>
                  <Text style={styles.statValue}>{job.worker.cnic}</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>درجہ بندی (Rating)</Text>
                  <Text style={styles.statValue}>⭐ {job.worker.rating} / 5</Text>
                </View>
              </View>

              <View style={styles.statsGrid}>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>مکمل شدہ کام (Jobs)</Text>
                  <Text style={styles.statValue}>{job.worker.completedJobs} finished</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>فاصلہ (Distance)</Text>
                  <Text style={styles.statValue}>{job.worker.distance} ({job.worker.eta} ETA)</Text>
                </View>
              </View>
            </View>

            {/* 2. Worker VUI Voice Quote Card */}
            <View style={styles.voiceNoteCard}>
              <Text style={styles.cardHeaderUrdu}>استاد کا پیغام سنیں (Listen to Voice Quote)</Text>
              <View style={styles.playerControls}>
                <TouchableOpacity 
                  style={styles.playButton} 
                  onPress={handlePlayVoiceQuote}
                  activeOpacity={0.8}
                >
                  <Text style={styles.playIcon}>{isPlaying ? '⏸' : '▶'}</Text>
                </TouchableOpacity>
                <View style={styles.audioTimelineWrapper}>
                  <View style={styles.timelineBackground}>
                    <Animated.View 
                      style={[
                        styles.timelineProgress, 
                        { width: `${audioProgress * 100}%` }
                      ]} 
                    />
                  </View>
                  <View style={styles.timeLabelsRow}>
                    <Text style={styles.timeLabel}>0:00</Text>
                    <Text style={styles.timeLabel}>{job.worker.voiceNoteDuration}</Text>
                  </View>
                </View>
              </View>
              <Text style={styles.voiceTranscriptUrdu}>
                "جی باجی، میں پائپ اور اوزار لے کر نکل رہا ہوں، فکر نہ کریں۔"
              </Text>
              <Text style={styles.voiceTranscriptEnglish}>
                "Yes sister, I am coming with full plumbing tools immediately."
              </Text>
            </View>

            {/* 3. Agent B pricing control (Fair Anti-Gouging Budget Card) */}
            <View style={styles.pricingCard}>
              <View style={styles.priceHeader}>
                <Text style={styles.pricingTitleUrdu}>کل رقم کا تجزیہ (Maximum Budget Analysis)</Text>
                <View style={styles.antiGougeLabel}>
                  <Text style={styles.antiGougeText}>ANTI-GOUGE CAP</Text>
                </View>
              </View>

              <View style={styles.priceRow}>
                <Text style={styles.priceItemLabel}>سامان کی قیمت (Estimated Parts Cost)</Text>
                <Text style={styles.priceItemValue}>PKR {job.partsCost}</Text>
              </View>
              <View style={styles.priceRow}>
                <Text style={styles.priceItemLabel}>مزدوری کی اجرت (Ustad Labor Fee)</Text>
                <Text style={styles.priceItemValue}>PKR {job.laborCost}</Text>
              </View>

              <View style={styles.priceDivider} />

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>مقرر بجٹ (Maximum Bill Cap)</Text>
                <Text style={styles.totalValue}>PKR {job.maxBudget}</Text>
              </View>
              <Text style={styles.priceDisclaimer}>
                کمیشن صفر ہے۔ کوئی خفیہ چارجز نہیں ہیں۔ زیادہ سے زیادہ رقم فکس کی گئی ہے تاکہ دھوکہ دہی نہ ہو۔
              </Text>
            </View>

            {/* 4. Connection Flat Fee & Primary JazzCash CTA */}
            <View style={styles.paymentCard}>
              <View style={styles.feeBanner}>
                <Text style={styles.feeBannerTextUrdu}>رابطہ فیس: صرف 30 روپے</Text>
                <Text style={styles.feeBannerTextEnglish}>Flat connection micro-fee PKR 30 applies</Text>
              </View>
              
              <TouchableOpacity 
                style={styles.payButton}
                onPress={handleJazzCashPay}
                activeOpacity={0.85}
              >
                <Text style={styles.payButtonText}>
                  JazzCash سے 30 روپے ادا کریں
                </Text>
                <Text style={styles.payButtonTextSub}>
                  Pay PKR 30 & Connect with Ustad
                </Text>
              </TouchableOpacity>

              <Text style={styles.commissionShieldText}>
                🛡️ 0% Commission matching | Connection fee goes to platform running costs
              </Text>
            </View>
          </>
        )}
      </ScrollView>

      {/* JAZZCASH MODAL SHEET */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={paymentModalVisible}
        onRequestClose={() => setPaymentModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            
            {/* Header branding of JazzCash */}
            <View style={styles.jazzHeader}>
              <View style={styles.jcLogoWrapper}>
                <Text style={styles.jcLogoText}>jc</Text>
              </View>
              <Text style={styles.jazzTitle}>JazzCash Checkout</Text>
              {paymentStep !== 'processing' && (
                <TouchableOpacity 
                  style={styles.closeModalBtn} 
                  onPress={() => setPaymentModalVisible(false)}
                >
                  <Text style={styles.closeModalText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* STEP 1: Inputs */}
            {paymentStep === 'input' && (
              <View style={styles.stepContainer}>
                <Text style={styles.modalInfoUrdu}>جائز کیش نمبر اور پن درج کریں</Text>
                <Text style={styles.modalInfoEnglish}>Enter JazzCash Mobile Wallet details</Text>
                
                <View style={styles.inputWrapper}>
                  <Text style={styles.inputLabel}>موبائل نمبر (Mobile Number)</Text>
                  <TextInput
                    style={styles.textInput}
                    keyboardType="numeric"
                    placeholder="03xxxxxxxxx"
                    placeholderTextColor={COLORS.grayDark}
                    value={jazzMobileNumber}
                    onChangeText={setJazzMobileNumber}
                  />
                </View>

                <View style={styles.inputWrapper}>
                  <Text style={styles.inputLabel}>جائز کیش ایم-پن (4-Digit MPIN)</Text>
                  <TextInput
                    style={styles.textInput}
                    keyboardType="numeric"
                    secureTextEntry={true}
                    maxLength={4}
                    placeholder="••••"
                    placeholderTextColor={COLORS.grayDark}
                    value={jazzPIN}
                    onChangeText={setJazzPIN}
                  />
                </View>

                <View style={styles.modalBillRow}>
                  <Text style={styles.billLabel}>فلیٹ کنکشن فیس (Flat Connection Fee)</Text>
                  <Text style={styles.billValue}>PKR 30.00</Text>
                </View>

                <TouchableOpacity 
                  style={styles.confirmPaymentBtn}
                  onPress={submitPayment}
                  activeOpacity={0.8}
                >
                  <Text style={styles.confirmPaymentText}>ادائیگی کی تصدیق کریں (Confirm Payment)</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* STEP 2: Processing */}
            {paymentStep === 'processing' && (
              <View style={styles.stepContainerCentered}>
                <ActivityIndicator size="large" color={COLORS.yellow} />
                <Text style={styles.processingUrdu}>رقم منتقل ہو رہی ہے...</Text>
                <Text style={styles.processingEnglish}>Secure authorization with State Bank of Pakistan...</Text>
              </View>
            )}

            {/* STEP 3: Success checkmark animation */}
            {paymentStep === 'success' && (
              <View style={styles.stepContainerCentered}>
                <View style={styles.successCheckCircle}>
                  <Text style={styles.successCheckIcon}>✓</Text>
                </View>
                <Text style={styles.successUrdu}>ادائیگی کامیاب ہو گئی!</Text>
                <Text style={styles.successEnglish}>Payment verified. Connecting with Ustad...</Text>
                <Text style={styles.flatDeductionText}>PKR 30 flat wallet deduction logged.</Text>
              </View>
            )}

          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: COLORS.grayMedium,
  },
  backButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: COLORS.grayLight,
    borderRadius: 12,
  },
  backButtonText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.black,
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.black,
    textAlign: 'right',
    marginRight: 10,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  workerCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: COLORS.black,
    padding: 20,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 20,
  },
  workerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  mockAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    color: COLORS.yellow,
    fontSize: 22,
    fontWeight: '900',
  },
  checkmarkBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.green,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkIcon: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '900',
  },
  workerMeta: {
    flex: 1,
  },
  nadraRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  nadraText: {
    color: COLORS.green,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  workerName: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.black,
  },
  workerTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.grayDark,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.grayMedium,
    marginVertical: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statBox: {
    flex: 1,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.grayDark,
    marginBottom: 2,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.black,
  },
  voiceNoteCard: {
    backgroundColor: COLORS.black,
    borderRadius: 24,
    padding: 20,
    marginBottom: 20,
  },
  cardHeaderUrdu: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.yellow,
    marginBottom: 12,
  },
  playerControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.yellow,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  playIcon: {
    color: COLORS.black,
    fontSize: 18,
    fontWeight: '900',
  },
  audioTimelineWrapper: {
    flex: 1,
  },
  timelineBackground: {
    height: 6,
    backgroundColor: COLORS.grayDark,
    borderRadius: 3,
    position: 'relative',
    overflow: 'hidden',
  },
  timelineProgress: {
    height: 6,
    backgroundColor: COLORS.yellow,
  },
  timeLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  timeLabel: {
    fontSize: 10,
    color: COLORS.white,
    fontWeight: '700',
  },
  voiceTranscriptUrdu: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.white,
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 26,
  },
  voiceTranscriptEnglish: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.grayMedium,
    textAlign: 'center',
    marginTop: 6,
    fontStyle: 'italic',
  },
  pricingCard: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: COLORS.black,
    padding: 20,
    marginBottom: 20,
  },
  priceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  pricingTitleUrdu: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.black,
  },
  antiGougeLabel: {
    backgroundColor: COLORS.black,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  antiGougeText: {
    color: COLORS.yellow,
    fontSize: 8,
    fontWeight: '900',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  priceItemLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.grayDark,
  },
  priceItemValue: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.black,
  },
  priceDivider: {
    height: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: COLORS.grayMedium,
    marginVertical: 12,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 15,
    fontWeight: '900',
    color: COLORS.black,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '950',
    color: COLORS.black,
  },
  priceDisclaimer: {
    fontSize: 9,
    fontWeight: '600',
    color: COLORS.grayDark,
    marginTop: 10,
    lineHeight: 13,
  },
  paymentCard: {
    alignItems: 'center',
    marginBottom: 30,
  },
  feeBanner: {
    backgroundColor: COLORS.grayLight,
    borderWidth: 1,
    borderColor: COLORS.grayMedium,
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 14,
  },
  feeBannerTextUrdu: {
    fontSize: 13,
    fontWeight: '900',
    color: COLORS.black,
  },
  feeBannerTextEnglish: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.grayDark,
    marginTop: 2,
  },
  payButton: {
    width: '100%',
    backgroundColor: COLORS.yellow,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.black,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  payButtonText: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.black,
  },
  payButtonTextSub: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.black,
    marginTop: 2,
    opacity: 0.8,
  },
  commissionShieldText: {
    fontSize: 9,
    fontWeight: '700',
    color: COLORS.grayDark,
    textAlign: 'center',
    marginTop: 10,
    paddingHorizontal: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
    minHeight: 450,
  },
  jazzHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 2,
    borderColor: COLORS.grayMedium,
    paddingBottom: 16,
  },
  jcLogoWrapper: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.jazzCashMaroon,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  jcLogoText: {
    color: COLORS.yellow,
    fontSize: 16,
    fontWeight: '900',
  },
  jazzTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.black,
    flex: 1,
  },
  closeModalBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.grayLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeModalText: {
    fontSize: 14,
    color: COLORS.black,
    fontWeight: '700',
  },
  stepContainer: {
    paddingTop: 20,
  },
  stepContainerCentered: {
    paddingTop: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalInfoUrdu: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.black,
    textAlign: 'center',
  },
  modalInfoEnglish: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.grayDark,
    textAlign: 'center',
    marginTop: 4,
  },
  inputWrapper: {
    marginTop: 20,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.black,
    marginBottom: 8,
  },
  textInput: {
    height: 52,
    borderWidth: 2,
    borderColor: COLORS.black,
    borderRadius: 16,
    paddingHorizontal: 16,
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.black,
  },
  modalBillRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.grayLight,
    padding: 16,
    borderRadius: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: COLORS.grayMedium,
  },
  billLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.grayDark,
  },
  billValue: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.jazzCashMaroon,
  },
  confirmPaymentBtn: {
    backgroundColor: COLORS.jazzCashMaroon,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
  confirmPaymentText: {
    color: COLORS.yellow,
    fontSize: 15,
    fontWeight: '900',
  },
  processingUrdu: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.black,
    marginTop: 20,
  },
  processingEnglish: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.grayDark,
    marginTop: 4,
    textAlign: 'center',
  },
  successCheckCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.green,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  successCheckIcon: {
    color: COLORS.white,
    fontSize: 40,
    fontWeight: '900',
  },
  successUrdu: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.black,
  },
  successEnglish: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.grayDark,
    marginTop: 4,
    textAlign: 'center',
  },
  flatDeductionText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.jazzCashMaroon,
    marginTop: 12,
  },
  dispatchBoard: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  pulseDotWrapper: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    marginBottom: 20,
  },
  pulseRingMain: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.yellow,
    opacity: 0.3,
  },
  pulseDotCore: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.black,
    borderWidth: 4,
    borderColor: COLORS.yellow,
  },
  dispatchUrdu: {
    fontSize: 26,
    fontWeight: '950',
    color: COLORS.black,
    textAlign: 'center',
  },
  dispatchEnglish: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.grayDark,
    marginTop: 4,
    textAlign: 'center',
  },
  timerCard: {
    width: '100%',
    backgroundColor: COLORS.black,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginVertical: 30,
  },
  etaTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.yellow,
    marginBottom: 8,
  },
  dispatchCountdown: {
    fontSize: 42,
    fontWeight: '950',
    color: COLORS.white,
    letterSpacing: 2,
  },
  liveTrackingText: {
    fontSize: 10,
    color: COLORS.grayMedium,
    marginTop: 8,
    fontWeight: '700',
  },
  callButton: {
    width: '100%',
    backgroundColor: COLORS.yellow,
    borderWidth: 2,
    borderColor: COLORS.black,
    borderRadius: 20,
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  callButtonText: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.black,
  },
  cancelButton: {
    marginTop: 20,
    padding: 10,
  },
  cancelText: {
    color: COLORS.grayDark,
    fontSize: 12,
    fontWeight: '800',
  }
});
