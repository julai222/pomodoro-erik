import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';

import { Audio } from 'expo-av';
import * as Notifications from 'expo-notifications';

import Svg, { Circle } from 'react-native-svg';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const MODES = {
  pomodoro: {
    time: 25 * 60,
    label: 'Pomodoro',
    color: '#6DA9FF',
  },
  short: {
    time: 5 * 60,
    label: 'Descanso Corto',
    color: '#A7C7E7',
  },
  long: {
    time: 10 * 60,
    label: 'Descanso Largo',
    color: '#C7B8A3',
  },
};

export default function App() {
  const [mode, setMode] = useState('pomodoro');
  const [seconds, setSeconds] = useState(MODES.pomodoro.time);
  const [isRunning, setIsRunning] = useState(false);

  const interval = useRef(null);

  const radius = 110;
  const strokeWidth = 12;
  const circumference = 2 * Math.PI * radius;

  const progress =
    seconds / MODES[mode].time;

  const strokeDashoffset =
    circumference - circumference * progress;

  useEffect(() => {
    requestPermissions();
  }, []);

  useEffect(() => {
    if (isRunning) {
      interval.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(interval.current);
            setIsRunning(false);
            finishTimer();
            return 0;
          }

          return prev - 1;
        });
      }, 1000);
    }

    return () => clearInterval(interval.current);
  }, [isRunning]);

  const requestPermissions = async () => {
    await Notifications.requestPermissionsAsync();
  };

  const finishTimer = async () => {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Pomodoro terminado ⏰',
        body: `${MODES[mode].label} finalizó`,
        sound: true,
      },
      trigger: null,
    });

    const { sound } = await Audio.Sound.createAsync(
      require('./assets/iphone_alarm.mp3'),
      {
        shouldPlay: true,
        volume: 1.0,
      }
    );

    await sound.playAsync();

  } catch (error) {
    console.log(error);
  }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>
        Pomodoro
      </Text>

      <View style={styles.timerContainer}>
        <Svg width={260} height={260}>
          <Circle
            stroke="#1E1E1E"
            fill="none"
            cx="130"
            cy="130"
            r={radius}
            strokeWidth={strokeWidth}
          />

          <Circle
            stroke={MODES[mode].color}
            fill="none"
            cx="130"
            cy="130"
            r={radius}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            rotation="-90"
            origin="130,130"
          />
        </Svg>

        <View style={styles.timeWrapper}>
          <Text style={styles.time}>
            {formatTime()}
          </Text>

          <Text style={styles.modeText}>
            {MODES[mode].label}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.startButton}
        onPress={toggleTimer}
      >
        <Text style={styles.startText}>
          {isRunning ? 'PAUSAR' : 'INICIAR'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.resetButton}
        onPress={resetTimer}
      >
        <Text style={styles.resetText}>
          REINICIAR
        </Text>
      </TouchableOpacity>

      <View style={styles.buttons}>
        <TouchableOpacity
          style={styles.modeButton}
          onPress={() =>
            changeMode('pomodoro')
          }
        >
          <Text style={styles.buttonText}>
            Pomodoro
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.modeButton}
          onPress={() =>
            changeMode('short')
          }
        >
          <Text style={styles.buttonText}>
            Corto
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.modeButton}
          onPress={() =>
            changeMode('long')
          }
        >
          <Text style={styles.buttonText}>
            Largo
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D0D0D',
    alignItems: 'center',
    justifyContent: 'center',
  },

  title: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '700',
    marginBottom: 40,
  },

  timerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  timeWrapper: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },

  time: {
    color: '#FFFFFF',
    fontSize: 52,
    fontWeight: '700',
  },

  modeText: {
    color: '#B0B0B0',
    marginTop: 8,
    fontSize: 18,
  },

  startButton: {
    marginTop: 40,
    backgroundColor: '#6DA9FF',
    paddingHorizontal: 50,
    paddingVertical: 15,
    borderRadius: 30,
  },

  startText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 16,
  },

  resetButton: {
    marginTop: 15,
    marginBottom: 35,
  },

  resetText: {
    color: '#888',
    fontSize: 16,
  },

  buttons: {
    flexDirection: 'row',
    gap: 12,
  },

  modeButton: {
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 20,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});