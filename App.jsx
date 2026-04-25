// App.jsx — Entry point with React Navigation Bottom Tabs
import React from 'react';
import { Text, Platform, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';

// Screens
import { HomeScreen, StatsScreen, SettingsScreen } from './src/screens';

// Global state provider — MUST wrap NavigationContainer so all screens
// that call useHabitsContext() are always inside the provider tree.
import { HabitsProvider } from './src/context/HabitsContext';

// Design tokens
import { COLORS } from './src/constants/colors';
import { SPACING } from './src/constants/spacing';
import { FONT_SIZES } from './src/constants/typography';

// ─────────────────────────────────────────────────────────────────────
const Tab = createBottomTabNavigator();

// Emoji tab icon — no native icon library needed
const TabIcon = ({ label, focused }) => {
  const ICONS = {
    Home:     { on: '🏠', off: '🏡' },
    Stats:    { on: '📊', off: '📉' },
    Settings: { on: '⚙️', off: '🔧' },
  };
  const icon = ICONS[label];
  return (
    <Text style={[styles.tabIcon, focused && styles.tabIconFocused]}>
      {focused ? icon.on : icon.off}
    </Text>
  );
};

// ─────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    /**
     * Provider order (outermost → innermost):
     *  1. SafeAreaProvider  – supplies device insets to every SafeAreaView
     *  2. HabitsProvider    – single useHabits() instance shared across all screens
     *  3. NavigationContainer – navigation state
     */
    <SafeAreaProvider>
      <HabitsProvider>
        <NavigationContainer>
          <StatusBar style="light" backgroundColor={COLORS.background} />
          <Tab.Navigator
            screenOptions={({ route }) => ({
              headerShown: false,
              tabBarStyle: styles.tabBar,
              tabBarActiveTintColor: COLORS.tabActive,
              tabBarInactiveTintColor: COLORS.tabInactive,
              tabBarLabelStyle: styles.tabLabel,
              tabBarItemStyle: styles.tabItem,
              tabBarIcon: ({ focused }) => (
                <TabIcon label={route.name} focused={focused} />
              ),
            })}
          >
            <Tab.Screen
              name="Home"
              component={HomeScreen}
              options={{ tabBarLabel: 'Home' }}
            />
            <Tab.Screen
              name="Stats"
              component={StatsScreen}
              options={{ tabBarLabel: 'Statistik' }}
            />
            <Tab.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ tabBarLabel: 'Pengaturan' }}
            />
          </Tab.Navigator>
        </NavigationContainer>
      </HabitsProvider>
    </SafeAreaProvider>
  );
}

// ─────────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: COLORS.tabBackground,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    height: Platform.OS === 'ios' ? 88 : 68,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    paddingTop: SPACING.sm,
    elevation: 20,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  tabItem: {
    gap: 2,
  },
  tabLabel: {
    fontSize: FONT_SIZES.xs,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  tabIcon: {
    fontSize: 22,
    opacity: 0.55,
  },
  tabIconFocused: {
    opacity: 1,
  },
});
