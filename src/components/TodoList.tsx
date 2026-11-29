/**
 * To-do list — one-off tasks next to your habits ("buy notebook", "email prof").
 * Each finished to-do gives 2 oranges (up to 5 a day). Finished ones can be cleared.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

import { feedback } from '@/lib/feedback';
import { playSound } from '@/lib/sound';
import { mochiReact } from '@/store/mochiBus';
import { useGameStore } from '@/store/useGameStore';
import { colors, fonts, radius, space } from '@/theme';
import { AppText } from './AppText';
import { flyOranges } from './fx/rewardFx';

export function TodoList() {
  const todos = useGameStore((s) => s.todos);
  const [text, setText] = useState('');
  const { addTodo, toggleTodo, deleteTodo, clearDoneTodos } = useGameStore.getState();
  const open = todos.filter((t) => !t.done);
  const done = todos.filter((t) => t.done);

  const add = () => {
    if (!text.trim()) return;
    addTodo(text);
    setText('');
    feedback.tap();
  };

  return (
    <View style={{ marginTop: space.md }}>
      <View style={styles.inputRow}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Add a to-do (buy notebook, call bank…)"
          placeholderTextColor={colors.textSoft}
          style={styles.input}
          onSubmitEditing={add}
          returnKeyType="done"
          maxLength={80}
        />
        <Pressable accessibilityRole="button" accessibilityLabel="Add to-do" onPress={add} style={styles.addBtn}>
          <MaterialCommunityIcons name="plus" size={22} color={colors.onOrange} />
        </Pressable>
      </View>

      {todos.length === 0 ? (
        <AppText variant="bodySm" color={colors.textMuted} center style={{ marginTop: space.xl }}>
          Nothing on the list. Mochi approves of empty lists.
        </AppText>
      ) : (
        <View style={styles.group}>
          {[...open, ...done].map((t) => (
            <Animated.View key={t.id} entering={FadeInDown.duration(250)} exiting={FadeOut.duration(200)} layout={LinearTransition.duration(220)} style={styles.row}>
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: t.done }}
                style={styles.rowMain}
                onPress={(e) => {
                  const res = toggleTodo(t.id);
                  if (!t.done) {
                    feedback.success();
                    playSound('plok');
                    if (res && res.oranges > 0) {
                      flyOranges({ x: e.nativeEvent.pageX, y: e.nativeEvent.pageY }, res.oranges);
                      mochiReact('happy');
                    }
                  } else feedback.soft();
                }}
              >
                <View style={[styles.check, t.done && styles.checkOn]}>{t.done && <MaterialCommunityIcons name="check-bold" size={16} color={colors.white} />}</View>
                <AppText style={[{ flex: 1 }, t.done && { textDecorationLine: 'line-through', color: colors.textSoft }]}>{t.text}</AppText>
              </Pressable>
              <Pressable accessibilityLabel="Delete to-do" hitSlop={8} onPress={() => deleteTodo(t.id)}>
                <MaterialCommunityIcons name="close" size={18} color={colors.textSoft} />
              </Pressable>
            </Animated.View>
          ))}
        </View>
      )}

      {done.length > 0 && (
        <Pressable onPress={clearDoneTodos} style={styles.clear} accessibilityRole="button">
          <AppText variant="label" color={colors.textMuted}>
            Clear {done.length} finished
          </AppText>
        </Pressable>
      )}
      <AppText variant="caption" color={colors.textSoft} center style={{ marginTop: space.sm }}>
        Each finished to-do = 2 oranges (up to 5 a day)
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  inputRow: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, height: 48, borderRadius: radius.md, backgroundColor: colors.cream, paddingHorizontal: 14, fontFamily: fonts.semibold, fontSize: 15, color: colors.text, borderWidth: 1, borderColor: colors.border },
  addBtn: { width: 48, height: 48, borderRadius: radius.md, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
  group: { marginTop: space.md, backgroundColor: colors.cream, borderRadius: radius.lg, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.border },
  row: { flexDirection: 'row', alignItems: 'center', minHeight: 56, borderBottomWidth: 1, borderBottomColor: colors.border, gap: 8 },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  check: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: colors.sandDeep, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  checkOn: { backgroundColor: colors.green, borderColor: colors.green },
  clear: { alignSelf: 'center', marginTop: space.md, padding: 8 },
});
