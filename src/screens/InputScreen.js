import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  Animated,
  Easing,
  Dimensions,
  StatusBar
} from 'react-native';

const { width } = Dimensions.get('window');

// Official Rasayi Brand Colors
const COLORS = {
  white: '#FFFFFF',
  black: '#111111',
  yellow: '#FFC72C',
  grayLight: '#F5F5F5',
  grayMedium: '#E0E0E0',
  grayDark: '#666666',
  red: '#E63946',
  green: '#2A9D8F'
};

export default function InputScreen({ onNavigate, onSetJobDetails }) {
  const [jobCategory, setJobCategory] = useState('fauri'); // fauri, tasalli, dihari
  const [mediaMode, setMediaMode] = useState('audio'); // audio, video
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  // Pulse & Soundwave Animations
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const waveAnims = useRef([...Array(10)].map(() => new Animated.Value(15))).current;
  const timerRef = useRef(null);

  // Pulse Animation Loop when recording
  useEffect(() => {
    let pulse = null;
    if (isRecording) {
      pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.25,
            duration: 900,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1.0,
            duration: 900,
            easing: Easing.in(Easing.ease),
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
    } else {
      pulseAnim.setValue(1);
    }
    return () => {
      if (pulse) pulse.stop();
    };
  }, [isRecording]);

  // Soundwave bouncing animation when recording
  useEffect(() => {
    let anims = [];
    if (isRecording) {
      waveAnims.forEach((anim) => {
        const bounce = () => {
          const toVal = Math.random() * 45 + 10;
          const duration = Math.random() * 200 + 150;
          Animated.timing(anim, {
            toValue: toVal,
            duration: duration,
            easing: Easing.linear,
            useNativeDriver: false,
          }).start(() => {
            if (isRecording) bounce();
          });
        };
        bounce();
      });
    } else {
      waveAnims.forEach((anim) => {
        Animated.timing(anim, {
          toValue: 15,
          duration: 300,
          useNativeDriver: false,
        }).start();
      });
    }
  }, [isRecording]);

  // Recording Timer
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
      setRecordingSeconds(0);
    }
    return () => clearInterval(timerRef.current);
  }, [isRecording]);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handlePressRecord = () => {
    if (isRecording) {
      // Finished Recording - simulate backend ingestion
      setIsRecording(false);
      onNavigate('PROCESSING');
      
      // Simulate loading/diagnosing from FastAPI backend
      setTimeout(() => {
        const mockJob = {
          id: 'job_' + Math.floor(Math.random() * 100000),
          category: jobCategory,
          mediaMode: mediaMode,
          faultTitle: jobCategory === 'fauri' ? 'PVC Pipe Joint Burst' : 'Room Wall Repainting',
          maxBudget: jobCategory === 'fauri' ? 1500 : 8500,
          laborCost: jobCategory === 'fauri' ? 900 : 5000,
          partsCost: jobCategory === 'fauri' ? 600 : 3500,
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
        onSetJobDetails(mockJob);
        onNavigate('RESULT');
      }, 3500); // 3.5 seconds backend AI analysis simulator
    } else {
      setIsRecording(true);
    }
  };

  // Custom SVG Paths as React Native UI Components to avoid dependency failures
  const MicIcon = () => (
    <View style={styles.iconContainer}>
      <View style={[styles.micStem, { backgroundColor: COLORS.white }]} />
      <View style={[styles.micBody, { borderColor: COLORS.white, borderBottomWidth: 3, borderLeftWidth: 3, borderRightWidth: 3 }]} />
      <View style={[styles.micBase, { backgroundColor: COLORS.white }]} />
    </View>
  );

  const VideoIcon = () => (
    <View style={styles.iconContainer}>
      <View style={[styles.videoBox, { backgroundColor: COLORS.white }]} />
      <View style={[styles.videoLens, { borderLeftColor: COLORS.white }]} />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      
      {/* Brand Header */}
      <View style={styles.header}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>R</Text>
        </View>
        <Text style={styles.brandTitle}>RASAYI</Text>
        <View style={styles.onboardingBadge}>
          <Text style={styles.onboardingText}>Ustad Matcher</Text>
        </View>
      </View>

      {/* Main Mode Selector */}
      <View style={styles.modeContainer}>
        <Text style={styles.sectionTitle}>کام کی قسم منتخب کریں (Select Job Type)</Text>
        <View style={styles.tabsWrapper}>
          <TouchableOpacity 
            style={[styles.tabButton, jobCategory === 'fauri' && styles.tabButtonActive]}
            onPress={() => setJobCategory('fauri')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, jobCategory === 'fauri' && styles.tabTextActive]}>فوری کام</Text>
            <Text style={[styles.tabSubtext, jobCategory === 'fauri' && styles.tabSubtextActive]}>Emergency (15m)</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.tabButton, jobCategory === 'tasalli' && styles.tabButtonActive]}
            onPress={() => setJobCategory('tasalli')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, jobCategory === 'tasalli' && styles.tabTextActive]}>تسلی کا کام</Text>
            <Text style={[styles.tabSubtext, jobCategory === 'tasalli' && styles.tabSubtextActive]}>Planned Bidding</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.tabButton, jobCategory === 'dihari' && styles.tabButtonActive]}
            onPress={() => setJobCategory('dihari')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabText, jobCategory === 'dihari' && styles.tabTextActive]}>دیہاڑی مزدوری</Text>
            <Text style={[styles.tabSubtext, jobCategory === 'dihari' && styles.tabSubtextActive]}>Daily Wage Blast</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Media Type Toggle: Voice vs Video */}
      <View style={styles.mediaToggleContainer}>
        <TouchableOpacity 
          style={[styles.mediaToggleBtn, mediaMode === 'audio' && styles.mediaToggleBtnActive]}
          onPress={() => { if(!isRecording) setMediaMode('audio'); }}
        >
          <Text style={[styles.mediaToggleText, mediaMode === 'audio' && styles.mediaToggleTextActive]}>آواز (Audio Record)</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.mediaToggleBtn, mediaMode === 'video' && styles.mediaToggleBtnActive]}
          onPress={() => { if(!isRecording) setMediaMode('video'); }}
        >
          <Text style={[styles.mediaToggleText, mediaMode === 'video' && styles.mediaToggleTextActive]}>ویڈیو (Video Record)</Text>
        </TouchableOpacity>
      </View>

      {/* Interactive Core Input Area */}
      <View style={styles.recordSection}>
        {/* Animated breathing pulse ring around the button */}
        <View style={styles.buttonOuterWrapper}>
          {isRecording && (
            <Animated.View 
              style={[
                styles.pulseRing, 
                { 
                  transform: [{ scale: pulseAnim }],
                  backgroundColor: mediaMode === 'audio' ? COLORS.yellow : COLORS.red + '33'
                }
              ]} 
            />
          )}

          {/* Simulated Shaker Cam View for Video Recording State */}
          {isRecording && mediaMode === 'video' && (
            <View style={styles.videoSimulatorFrame}>
              <View style={styles.redDotBlinker} />
              <Text style={styles.videoTimer}>{formatTimer(recordingSeconds)}</Text>
              <Text style={styles.videoStatusText}>REC • SHAKY CAM ACTIVE</Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.massiveButton,
              isRecording 
                ? (mediaMode === 'audio' ? styles.massiveButtonRecording : styles.massiveButtonVideoRec) 
                : styles.massiveButtonIdle
            ]}
            onPress={handlePressRecord}
            activeOpacity={0.9}
          >
            {mediaMode === 'audio' ? <MicIcon /> : <VideoIcon />}
          </TouchableOpacity>
        </View>

        {/* Dynamic Instructional Urging (Zero-Typing Philosophy) */}
        <View style={styles.instructionsWrapper}>
          {isRecording ? (
            <>
              <Text style={styles.statusUrdu}>کام کی تفصیل بتائیں...</Text>
              <Text style={styles.statusEnglish}>Speaking now... Tap again to send instantly</Text>
              <Text style={styles.timerText}>{formatTimer(recordingSeconds)}</Text>
            </>
          ) : (
            <>
              <Text style={styles.instructionUrdu}>
                {mediaMode === 'audio' 
                  ? 'بٹن دبا کر اپنا کام بولیں' 
                  : 'بٹن دبائیں اور خراب چیز کی ویڈیو بنائیں'}
              </Text>
              <Text style={styles.instructionEnglish}>
                {mediaMode === 'audio' 
                  ? 'Tap button and describe your job by voice' 
                  : 'Tap button and record a video of the problem'}
              </Text>
            </>
          )}
        </View>

        {/* Real-time soundwave graph feedback */}
        <View style={styles.waveformContainer}>
          {waveAnims.map((anim, index) => (
            <Animated.View 
              key={index} 
              style={[
                styles.waveBar, 
                { 
                  height: anim, 
                  backgroundColor: isRecording 
                    ? (mediaMode === 'audio' ? COLORS.yellow : COLORS.red)
                    : COLORS.grayMedium
                }
              ]} 
            />
          ))}
        </View>
      </View>

      {/* Trust Badges - Low Literacy Optimized */}
      <View style={styles.footerContainer}>
        <View style={styles.footerRow}>
          <View style={styles.badgeItem}>
            <View style={[styles.badgeDot, { backgroundColor: COLORS.yellow }]} />
            <Text style={styles.badgeLabel}>PKR 30 Connection Fee</Text>
          </View>
          <View style={styles.badgeItem}>
            <View style={[styles.badgeDot, { backgroundColor: COLORS.black }]} />
            <Text style={styles.badgeLabel}>0% Commission Model</Text>
          </View>
        </View>
        <Text style={styles.legalDisclaimer}>NADRA Nishan Pakistan Verified Matches Only</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  logoBadge: {
    width: 38,
    height: 38,
    backgroundColor: COLORS.black,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  logoText: {
    color: COLORS.yellow,
    fontSize: 22,
    fontWeight: '900',
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.black,
    letterSpacing: 2,
    flex: 1,
  },
  onboardingBadge: {
    backgroundColor: COLORS.yellow,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  onboardingText: {
    color: COLORS.black,
    fontSize: 12,
    fontWeight: '800',
  },
  modeContainer: {
    paddingHorizontal: 24,
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: 12,
    textAlign: 'center',
    opacity: 0.85,
  },
  tabsWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.grayLight,
    padding: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.grayMedium,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 16,
  },
  tabButtonActive: {
    backgroundColor: COLORS.black,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.black,
  },
  tabTextActive: {
    color: COLORS.yellow,
  },
  tabSubtext: {
    fontSize: 9,
    fontWeight: '600',
    color: COLORS.grayDark,
    marginTop: 2,
  },
  tabSubtextActive: {
    color: COLORS.white,
    opacity: 0.9,
  },
  mediaToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignSelf: 'center',
    backgroundColor: COLORS.grayLight,
    padding: 4,
    borderRadius: 30,
    marginTop: 12,
    borderWidth: 1,
    borderColor: COLORS.grayMedium,
  },
  mediaToggleBtn: {
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 20,
  },
  mediaToggleBtnActive: {
    backgroundColor: COLORS.yellow,
  },
  mediaToggleText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.black,
  },
  mediaToggleTextActive: {
    fontWeight: '800',
  },
  recordSection: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 10,
  },
  buttonOuterWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: 220,
    height: 220,
  },
  pulseRing: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    opacity: 0.45,
  },
  massiveButton: {
    width: 170,
    height: 170,
    borderRadius: 85,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 15,
    elevation: 8,
  },
  massiveButtonIdle: {
    backgroundColor: COLORS.black,
    borderWidth: 5,
    borderColor: COLORS.yellow,
  },
  massiveButtonRecording: {
    backgroundColor: COLORS.yellow,
    borderWidth: 5,
    borderColor: COLORS.black,
  },
  massiveButtonVideoRec: {
    backgroundColor: COLORS.red,
    borderWidth: 5,
    borderColor: COLORS.white,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 60,
    height: 60,
  },
  micStem: {
    width: 12,
    height: 24,
    borderRadius: 6,
    position: 'absolute',
    top: 10,
  },
  micBody: {
    width: 22,
    height: 22,
    borderRadius: 11,
    position: 'absolute',
    top: 16,
  },
  micBase: {
    width: 16,
    height: 3,
    position: 'absolute',
    bottom: 12,
  },
  videoBox: {
    width: 28,
    height: 18,
    borderRadius: 3,
    position: 'absolute',
    left: 10,
  },
  videoLens: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderLeftWidth: 12,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
    position: 'absolute',
    right: 12,
  },
  videoSimulatorFrame: {
    position: 'absolute',
    top: -45,
    backgroundColor: COLORS.black,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  redDotBlinker: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.red,
    marginRight: 6,
  },
  videoTimer: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '800',
    marginRight: 6,
  },
  videoStatusText: {
    color: COLORS.yellow,
    fontSize: 9,
    fontWeight: '800',
  },
  instructionsWrapper: {
    alignItems: 'center',
    marginVertical: 20,
    paddingHorizontal: 30,
  },
  instructionUrdu: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.black,
    textAlign: 'center',
    lineHeight: 32,
  },
  instructionEnglish: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.grayDark,
    textAlign: 'center',
    marginTop: 6,
  },
  statusUrdu: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.black,
    textAlign: 'center',
  },
  statusEnglish: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.grayDark,
    textAlign: 'center',
    marginTop: 4,
  },
  timerText: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.red,
    marginTop: 8,
    letterSpacing: 1,
  },
  waveformContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 60,
    width: width - 80,
  },
  waveBar: {
    width: 4,
    marginHorizontal: 3,
    borderRadius: 2,
  },
  footerContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
    alignItems: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  badgeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  badgeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  badgeLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.black,
  },
  legalDisclaimer: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.grayDark,
    letterSpacing: 0.5,
  }
});
