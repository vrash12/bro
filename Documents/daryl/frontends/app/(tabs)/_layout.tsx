// app/(tabs)/_layout.tsx
import React from "react";
import { Tabs } from "expo-router";
import { Platform } from "react-native";
import { Animated, View } from "react-native";

import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/Colors";
import { IconSymbol } from "@/components/ui/IconSymbol";

// Enhanced animated tab icon component
const AnimatedTabIcon = ({ 
  onIcon, 
  offIcon, 
  color, 
  focused 
}: { 
  onIcon: string; 
  offIcon: string; 
  color: string; 
  focused: boolean; 
}) => {
  const scaleValue = React.useRef(new Animated.Value(focused ? 1.1 : 1)).current;
  const opacityValue = React.useRef(new Animated.Value(focused ? 1 : 0.7)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleValue, {
        toValue: focused ? 1.1 : 1,
        useNativeDriver: true,
        tension: 150,
        friction: 8,
      }),
      Animated.timing(opacityValue, {
        toValue: focused ? 1 : 0.7,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [focused]);

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleValue }],
        opacity: opacityValue,
      }}
    >
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: focused ? `${color}15` : 'transparent',
        }}
      >
        <IconSymbol 
          name={focused ? onIcon : offIcon} 
          size={focused ? 28 : 24} 
          color={color}
          style={{
            shadowColor: focused ? color : 'transparent',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
          }}
        />
      </View>
    </Animated.View>
  );
};

// Helper to build enhanced icons
const tabIcon = (onIcon: string, offIcon: string) => 
  ({ color, focused }: { color: string; focused: boolean }) => (
    <AnimatedTabIcon 
      onIcon={onIcon} 
      offIcon={offIcon} 
      color={color} 
      focused={focused} 
    />
  );

export default function TabLayout() {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const tint = Colors[scheme ?? "light"].tint;

  // Enhanced color palette
  const colors = {
    active: tint,
    inactive: isDark ? "#8E8E93" : "#6D6D70",
    background: isDark ? "#1C1C1E" : "#FFFFFF",
    border: isDark ? "#38383A" : "#E5E5E7",
    shadow: isDark ? "#000000" : "#000000",
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarActiveTintColor: colors.active,
        tabBarInactiveTintColor: colors.inactive,
        tabBarStyle: Platform.select({
          ios: {
            height: 88,
            paddingBottom: 24,
            paddingTop: 12,
            paddingHorizontal: 8,
            backgroundColor: colors.background,
            borderTopWidth: 0.5,
            borderTopColor: colors.border,
            shadowColor: colors.shadow,
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: isDark ? 0.3 : 0.1,
            shadowRadius: 12,
          },
          android: {
            height: 72,
            paddingBottom: 12,
            paddingTop: 12,
            paddingHorizontal: 8,
            backgroundColor: colors.background,
            elevation: 12,
            borderTopWidth: 0.5,
            borderTopColor: colors.border,
          },
          default: {
            height: 72,
            paddingBottom: 12,
            paddingTop: 12,
            paddingHorizontal: 8,
            backgroundColor: colors.background,
            borderTopWidth: 0.5,
            borderTopColor: colors.border,
            shadowColor: colors.shadow,
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
          },
        }),
      }}
    >
      <Tabs.Screen 
        name="home" 
        options={{ 
          tabBarIcon: tabIcon("house.fill", "house"),
          tabBarAccessibilityLabel: "Home"
        }} 
      />
      <Tabs.Screen 
        name="explore" 
        options={{ 
          tabBarIcon: tabIcon("safari.fill", "safari"),
          tabBarAccessibilityLabel: "Explore"
        }} 
      />
      <Tabs.Screen 
        name="leaderboard" 
        options={{ 
          tabBarIcon: tabIcon("trophy.fill", "trophy"),
          tabBarAccessibilityLabel: "Leaderboard"
        }} 
      />
      <Tabs.Screen 
        name="jogging" 
        options={{ 
          tabBarIcon: tabIcon("plus.circle.fill", "plus.circle"),
          tabBarAccessibilityLabel: "Start Activity"
        }} 
      />
      <Tabs.Screen 
        name="profile" 
        options={{ 
          tabBarIcon: tabIcon("person.crop.circle.fill", "person.crop.circle"),
          tabBarAccessibilityLabel: "Profile"
        }} 
      />
      <Tabs.Screen 
        name="workout" 
        options={{ 
          tabBarIcon: tabIcon("figure.strengthtraining.traditional", "figure.walk"),
          tabBarAccessibilityLabel: "Workout"
        }} 
      />
      {/* Hide the default index route under (tabs) */}
      <Tabs.Screen name="index" options={{ href: null }} />
    </Tabs>
  );
}