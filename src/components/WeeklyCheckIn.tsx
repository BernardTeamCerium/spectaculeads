import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { PlannerResult } from '../lib/incomePlanner';
import { colors, fonts, radii, spacing } from '../theme';
import { money } from '../utils/format';

/**
 * Weekly accountability check-in — the once-a-week on-target / off-target nudge.
 * Rendered as an in-app banner; the copy is driven by the live projection so it
 * always reflects whether the advisor is on pace for their goal.
 */
export function WeeklyCheckIn({ result, goal }: { result: PlannerResult; goal: number }) {
  const on = result.onTarget;
  const amount = money(Math.abs(result.delta));
  return (
    <View style={[styles.wrap, on ? styles.wrapOn : styles.wrapOff]}>
      <View style={[styles.icon, on ? styles.iconOn : styles.iconOff]}>
        <Ionicons name={on ? 'trending-up' : 'alert'} size={20} color={colors.navy} />
      </View>
      <View style={{ flex: 1 }}>
        <View style={styles.topRow}>
          <Text style={styles.eyebrow}>Weekly check-in</Text>
          <Text style={styles.when}>Mondays 9:00 AM</Text>
        </View>
        <Text style={styles.title}>{on ? "You're on pace 🎯" : "You're behind pace"}</Text>
        <Text style={styles.msg}>
          Projected <Text style={styles.strong}>{money(result.projectedAnnual)}</Text> vs your{' '}
          {money(goal)} goal —{' '}
          <Text style={[styles.strong, { color: on ? colors.success : colors.warning }]}>
            {amount} {on ? 'above' : 'behind'}
          </Text>
          .
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.lg,
  },
  wrapOn: { borderColor: 'rgba(52,199,123,0.35)' },
  wrapOff: { borderColor: 'rgba(242,181,68,0.40)' },
  icon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  iconOn: { backgroundColor: colors.success },
  iconOff: { backgroundColor: colors.warning },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.teal,
  },
  when: { fontFamily: fonts.bodyMedium, fontSize: 11, color: colors.muted },
  title: { fontFamily: fonts.headingSemi, fontSize: 16, color: colors.text, marginTop: 3 },
  msg: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginTop: 3, lineHeight: 19 },
  strong: { fontFamily: fonts.bodySemi, color: colors.text },
});
