import { Tabs } from 'expo-router'
import { Camera, FileText, MessageSquare, Phone, Home } from 'lucide-react-native'
import { Colors } from '@/constants/theme'

export default function MainLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: Colors.card,
          borderTopColor: Colors.border,
          borderTopWidth: 1,
          height: 72,
          paddingBottom: 12,
          paddingTop: 8,
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.mutedForeground,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500', marginTop: 2 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} strokeWidth={1.75} />,
        }}
      />
      <Tabs.Screen
        name="detection"
        options={{
          title: 'Detect',
          tabBarIcon: ({ color, size }) => <Camera size={size} color={color} strokeWidth={1.75} />,
        }}
      />
      <Tabs.Screen
        name="ocr"
        options={{
          title: 'Read Text',
          tabBarIcon: ({ color, size }) => <FileText size={size} color={color} strokeWidth={1.75} />,
        }}
      />
      <Tabs.Screen
        name="assistant"
        options={{
          title: 'Ask AI',
          tabBarIcon: ({ color, size }) => <MessageSquare size={size} color={color} strokeWidth={1.75} />,
        }}
      />
      <Tabs.Screen
        name="emergency"
        options={{
          title: 'Emergency',
          tabBarIcon: ({ color, size }) => <Phone size={size} color={color} strokeWidth={1.75} />,
          tabBarActiveTintColor: Colors.destructive,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          href: null,
        }}
      />
    </Tabs>
  )
}
