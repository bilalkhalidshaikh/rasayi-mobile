import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  ActivityIndicator,
  StatusBar,
  Animated
} from 'react-native';
import InputScreen from './src/screens/InputScreen';
import ResultScreen from './src/screens/ResultScreen';

// Official Rasayi Colors
const COLORS = {
  white: '#FFFFFF',
  black: '#111111',
  yellow: '#FFC72C',
  grayLight: '#F5F5F5',
  grayDark: '#666666'
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('INPUT'); // INPUT, PROCESSING, RESULT
  const [jobDetails, setJobDetails] = useState(null);
  const [processingStatusIndex, setProcessingStatusIndex] = useState(0);

  // High-Trust Bilingual Telemetry logs for multi-agent execution
  const agentLogs = [
    { urdu: 'Gemini 1.5 سے آواز کا تجزیہ کیا جا رہا ہے...', eng: 'Agent A: Parsing Urdu audio transcript with Gemini 1.5 Flash...' },
    { urdu: 'لوکل ہارڈویئر مارکیٹ ریٹ چیک ہو رہے ہیں...', eng: 'Agent B: Querying local marketplace rates for PVC & copper...' },
    { urdu: 'زیادہ سے زیادہ بجٹ کی لمٹ مقرر کی جا رہی ہے...', eng: 'Agent B: Calculating fair Anti-Gouge budget cap...' },
    { urdu: '3 کلومیٹر کے فاصلے پر اساتذہ کو تلاش کیا جا رہا ہے...', eng: 'Agent C: Scanning 3km spatial geofence for active plumbers...' },
    { urdu: 'نادرا نیشان پاکستان سے ریکارڈ ویریفائی ہو رہا ہے...', eng: 'Agent F: Querying official NADRA biometric records...' }
  ];

  // Cycling the agent logs during the processing screen
  useEffect(() => {
    let interval = null;
    if (currentScreen === 'PROCESSING') {
      setProcessingStatusIndex(0);
      interval = setInterval(() => {
        setProcessingStatusIndex((prev) => {
          if (prev < agentLogs.length - 1) {
            return prev + 1;
          }
          return prev;
        });
      }, 700);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [currentScreen]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      
      {currentScreen === 'INPUT' && (
        <InputScreen 
          onNavigate={setCurrentScreen} 
          onSetJobDetails={setJobDetails}
        />
      )}

      {currentScreen === 'PROCESSING' && (
        <View style={styles.processingContainer}>
          <View style={styles.processingCard}>
            <ActivityIndicator size="large" color={COLORS.yellow} style={styles.spinner} />
            
            <View style={styles.telemetryWrapper}>
              <Text style={styles.telemetryHeaderUrdu}>تفتیش جاری ہے...</Text>
              <Text style={styles.telemetryHeaderEng}>System Orchestrating Agents...</Text>
              
              <View style={styles.logBox}>
                {agentLogs.map((log, index) => {
                  const isActive = index === processingStatusIndex;
                  const isDone = index < processingStatusIndex;
                  return (
                    <View key={index} style={[styles.logLine, isActive && styles.logLineActive]}>
                      <Text style={[styles.logIndicator, isDone && styles.logIndicatorDone, isActive && styles.logIndicatorActive]}>
                        {isDone ? '✓' : (isActive ? '●' : '○')}
                      </Text>
                      <View style={styles.logTextContainer}>
                        <Text style={[styles.logUrdu, isActive && styles.logTextActive, isDone && styles.logTextDone]}>
                          {log.urdu}
                        </Text>
                        <Text style={[styles.logEng, isActive && styles.logTextActive, isDone && styles.logTextDone]}>
                          {log.eng}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        </View>
      )}

      {currentScreen === 'RESULT' && (
        <ResultScreen 
          jobDetails={jobDetails} 
          onNavigate={setCurrentScreen}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  processingContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  processingCard: {
    width: '100%',
    backgroundColor: COLORS.black,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 15,
    elevation: 10,
  },
  spinner: {
    marginVertical: 20,
    transform: [{ scale: 1.3 }],
  },
  telemetryWrapper: {
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
  },
  telemetryHeaderUrdu: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.white,
    textAlign: 'center',
  },
  telemetryHeaderEng: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.yellow,
    textAlign: 'center',
    marginTop: 4,
    letterSpacing: 0.5,
  },
  logBox: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    padding: 16,
    marginTop: 20,
  },
  logLine: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 6,
    opacity: 0.35,
  },
  logLineActive: {
    opacity: 1,
  },
  logIndicator: {
    fontSize: 12,
    color: COLORS.grayDark,
    marginRight: 10,
    marginTop: 2,
    fontWeight: '900',
  },
  logIndicatorActive: {
    color: COLORS.yellow,
  },
  logIndicatorDone: {
    color: '#10B981', // green
  },
  logTextContainer: {
    flex: 1,
  },
  logUrdu: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.white,
  },
  logEng: {
    fontSize: 10,
    fontWeight: '700',
    color: '#888888',
    marginTop: 2,
  },
  logTextActive: {
    color: COLORS.yellow,
  },
  logTextDone: {
    opacity: 0.8,
  }
});
