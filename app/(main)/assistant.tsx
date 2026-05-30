import React, { useState, useRef, useEffect } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Send, Mic, Sparkles } from 'lucide-react-native'
import { GlassCard } from '@/components/ui/GlassCard'
import { useAppStore } from '@/stores'
import { aiApi } from '@/services/api.service'
import * as Speech from 'expo-speech'
import { Colors, FontSize, FontWeight, Spacing, Radius } from '@/constants/theme'
import type { ChatMessage } from '@drishti/types'

const SUGGESTIONS = [
  'What is around me?',
  'Read nearby text',
  'Guide me safely',
  'Describe this scene',
]

export default function AIAssistantScreen() {
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: "Hello! I'm Drishti AI. I can describe your surroundings, read text, and answer questions to help you navigate safely. How can I help you?",
      timestamp: Date.now(),
    },
  ])
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<ScrollView>(null)
  const { sessionId } = useAppStore()

  const scrollToBottom = () => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100)
  }

  useEffect(() => { scrollToBottom() }, [messages])

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return
    const userMsg: ChatMessage = { role: 'user', text: text.trim(), timestamp: Date.now() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const response = await aiApi.chat(sessionId ?? 'guest', text.trim())
      const aiMsg: ChatMessage = {
        role: 'assistant',
        text: response.reply,
        timestamp: Date.now(),
      }
      setMessages((prev) => [...prev, aiMsg])

      // Read response aloud
      if (response.voiceText) {
        Speech.speak(response.voiceText, { rate: 0.9, language: 'en-US' })
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'I apologize, I could not connect to the AI service. Please check your connection.',
          timestamp: Date.now(),
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.aiAvatar}>
          <Sparkles size={24} color={Colors.primary} />
        </View>
        <View>
          <Text style={styles.headerTitle}>AI Assistant</Text>
          <View style={styles.onlineRow}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>Online</Text>
          </View>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={90}
      >
        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          style={styles.messages}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.messagesContent}
        >
          {messages.map((msg, i) => (
            <View
              key={i}
              style={[styles.bubble, msg.role === 'user' ? styles.userBubble : styles.aiBubble]}
            >
              <Text style={[styles.bubbleText, msg.role === 'user' && styles.userBubbleText]}>
                {msg.text}
              </Text>
            </View>
          ))}

          {loading && (
            <View style={[styles.bubble, styles.aiBubble]}>
              <Text style={styles.bubbleText}>Thinking…</Text>
            </View>
          )}

          {/* Suggestions */}
          {messages.length <= 1 && (
            <View style={styles.suggestions}>
              {SUGGESTIONS.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => sendMessage(s)}
                  style={styles.suggestionBtn}
                >
                  <Text style={styles.suggestionText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <GlassCard style={styles.inputCard}>
          <View style={styles.inputRow}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Ask me anything..."
              placeholderTextColor={Colors.mutedForeground}
              style={styles.input}
              multiline
              maxLength={500}
              returnKeyType="send"
              onSubmitEditing={() => sendMessage(input)}
            />
            <TouchableOpacity
              onPress={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
            >
              <Send size={20} color={input.trim() ? '#fff' : Colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        </GlassCard>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  aiAvatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: `${Colors.primary}20`,
    borderWidth: 1, borderColor: `${Colors.primary}30`,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, color: Colors.foreground },
  onlineRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  onlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.success },
  onlineText: { fontSize: FontSize.sm, color: Colors.success },
  messages: { flex: 1 },
  messagesContent: { padding: Spacing.lg, gap: Spacing.md },
  bubble: {
    maxWidth: '80%',
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
    borderRadius: Radius['3xl'],
  },
  aiBubble: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    alignSelf: 'flex-start',
    borderBottomLeftRadius: Radius.md,
  },
  userBubble: {
    backgroundColor: Colors.primary,
    alignSelf: 'flex-end',
    borderBottomRightRadius: Radius.md,
  },
  bubbleText: { fontSize: FontSize.base, color: Colors.foreground, lineHeight: 24 },
  userBubbleText: { color: Colors.primaryForeground },
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginTop: Spacing.md },
  suggestionBtn: {
    backgroundColor: `${Colors.card}80`,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius['2xl'],
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  suggestionText: { fontSize: FontSize.sm, color: Colors.foreground },
  inputCard: { margin: Spacing.md, padding: Spacing.sm },
  inputRow: { flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm },
  input: {
    flex: 1,
    fontSize: FontSize.base,
    color: Colors.foreground,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    maxHeight: 120,
  },
  sendBtn: {
    width: 48, height: 48, borderRadius: Radius.xl,
    backgroundColor: Colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnDisabled: { backgroundColor: `${Colors.primary}30` },
})
