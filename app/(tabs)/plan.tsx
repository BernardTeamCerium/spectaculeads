import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WeeklyCheckIn } from '../../src/components/WeeklyCheckIn';
import { computeIncomePlan } from '../../src/lib/incomePlanner';
import { useApp } from '../../src/state/AppState';
import { colors, fonts, radii, spacing } from '../../src/theme';
import { compactMoney, money } from '../../src/utils/format';

export default function Goals() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { plannerInputs: I } = useApp();
  const r = computeIncomePlan(I);
  const pctFill = Math.max(2, Math.min(100, r.pctOfGoal));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => I.annualGoal * f);

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + spacing.lg,
          paddingBottom: spacing.xxl,
          paddingHorizontal: spacing.lg,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.head}>
          <View style={styles.logo}>
            <Ionicons name="trending-up" size={20} color={colors.teal} />
          </View>
          <View>
            <Text style={styles.title}>Income planner</Text>
            <Text style={styles.sub}>Your weekly goal accountability</Text>
          </View>
          <Pressable style={styles.edit} onPress={() => router.push('/scenario')}>
            <Ionicons name="create-outline" size={14} color={colors.teal} />
            <Text style={styles.editText}>Edit plan</Text>
          </Pressable>
        </View>

        {/* Weekly accountability check-in */}
        <WeeklyCheckIn result={r} goal={I.annualGoal} />

        {/* Hero: projected vs goal */}
        <View style={styles.hero}>
          <Text style={styles.heroLabel}>Projected annual commission</Text>
          <Text style={styles.heroValue}>{money(r.projectedAnnual)}</Text>
          <View style={[styles.chip, r.onTarget ? styles.chipOn : styles.chipOff]}>
            <Ionicons
              name={r.onTarget ? 'checkmark-circle' : 'alert-circle'}
              size={14}
              color={r.onTarget ? colors.success : colors.warning}
            />
            <Text style={[styles.chipText, { color: r.onTarget ? colors.success : colors.warning }]}>
              {money(Math.abs(r.delta))} {r.onTarget ? 'above goal' : 'below goal'}
            </Text>
          </View>
          <View style={styles.goalRow}>
            <Text style={styles.goalRowL}>
              Annual goal <Text style={styles.goalRowB}>{money(I.annualGoal)}</Text>
            </Text>
            <Text style={styles.goalRowR}>{r.pctOfGoal.toFixed(1)}% of goal</Text>
          </View>
          <View style={styles.track}>
            <View
              style={[styles.fill, { width: `${pctFill}%`, backgroundColor: r.onTarget ? colors.teal : colors.warning }]}
            />
          </View>
          <View style={styles.ticks}>
            {ticks.map((t, i) => (
              <Text key={i} style={styles.tick}>{compactMoney(t)}</Text>
            ))}
          </View>
        </View>

        {/* Weekly activity */}
        <View style={styles.st}>
          <Text style={styles.stH}>Weekly activity</Text>
          <Text style={styles.stS}>{I.workingWeeks} working weeks</Text>
        </View>
        <View style={styles.cards3}>
          <Mini value={`${I.leadsPerWeek}`} k="Leads" d="purchased" />
          <Mini value={`${r.apptsPerWeek}`} k="Appointments" d={`${Math.round(I.showRate * 100)}% show rate`} />
          <Mini value={`${r.salesPerWeek}`} k="Sales" d={`${Math.round(I.closeRate * 100)}% close rate`} />
        </View>

        <View style={styles.flow}>
          <Text style={styles.flowL}>{money(r.soldPerWeek)} sold / week</Text>
          <Ionicons name="arrow-forward" size={16} color={colors.teal} />
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.flowV}>{money(r.commissionPerWeek)}</Text>
            <Text style={styles.flowK}>commission / week</Text>
          </View>
        </View>

        {/* Plan inputs */}
        <View style={styles.st}>
          <Text style={styles.stH}>Plan inputs</Text>
          <Text style={styles.stS}>Industry baseline</Text>
        </View>
        <View style={styles.inputs}>
          <IRow k="Leads / week" v={`${I.leadsPerWeek}`} />
          <IRow k="Appointment show rate" v={`${Math.round(I.showRate * 100)}%`} />
          <IRow k="Closing ratio" v={`${Math.round(I.closeRate * 100)}%`} />
          <IRow k="Average case size" v={money(I.avgCase)} />
          <IRow k="Commission rate" v={`${Math.round(I.commissionRate * 100)}%`} />
          <IRow k="Working weeks" v={`${I.workingWeeks}`} last />
        </View>

        <Pressable style={styles.scenarioBtn} onPress={() => router.push('/scenario')}>
          <Ionicons name="options-outline" size={18} color={colors.teal} />
          <Text style={styles.scenarioText}>Open scenario planner</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.teal} />
        </Pressable>

        <Text style={styles.note}>
          Accountability check-in is sent automatically every Monday at 9:00 AM. Gross commission
          before expenses and taxes.
        </Text>
      </ScrollView>
    </View>
  );
}

function Mini({ value, k, d }: { value: string; k: string; d: string }) {
  return (
    <View style={styles.mini}>
      <Text style={styles.miniV}>{value}</Text>
      <Text style={styles.miniK}>{k}</Text>
      <Text style={styles.miniD}>{d}</Text>
    </View>
  );
}

function IRow({ k, v, last }: { k: string; v: string; last?: boolean }) {
  return (
    <View style={[styles.irow, last && { borderBottomWidth: 0 }]}>
      <Text style={styles.irowK}>{k}</Text>
      <Text style={styles.irowV}>{v}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.lightBg },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  logo: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(39,183,206,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: fonts.heading, fontSize: 22, color: colors.text, letterSpacing: -0.4 },
  sub: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginTop: 1 },
  edit: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(39,183,206,0.12)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.pill,
  },
  editText: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.teal },
  scenarioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: 'rgba(39,183,206,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(39,183,206,0.25)',
    borderRadius: radii.lg,
    paddingVertical: spacing.lg,
    marginTop: spacing.lg,
  },
  scenarioText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.teal },

  hero: {
    backgroundColor: colors.indigo,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  heroLabel: { fontFamily: fonts.bodyMedium, fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  heroValue: { fontFamily: fonts.heading, fontSize: 40, color: colors.white, letterSpacing: -1.5, marginTop: 4 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    marginTop: 10,
  },
  chipOn: { backgroundColor: 'rgba(52,199,123,0.16)' },
  chipOff: { backgroundColor: 'rgba(242,181,68,0.18)' },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 13 },
  goalRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg, marginBottom: 8 },
  goalRowL: { fontFamily: fonts.body, fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  goalRowB: { fontFamily: fonts.bodyBold, color: colors.white },
  goalRowR: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.tealLight },
  track: { height: 12, borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.14)', overflow: 'hidden' },
  fill: { height: 12, borderRadius: radii.pill },
  ticks: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 7 },
  tick: { fontFamily: fonts.body, fontSize: 10.5, color: 'rgba(255,255,255,0.5)' },

  st: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: spacing.xl, marginBottom: spacing.md },
  stH: { fontFamily: fonts.heading, fontSize: 18, color: colors.text, letterSpacing: -0.3 },
  stS: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },

  cards3: { flexDirection: 'row', gap: spacing.sm },
  mini: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  miniV: { fontFamily: fonts.heading, fontSize: 26, color: colors.teal, letterSpacing: -1 },
  miniK: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.text, marginTop: 3 },
  miniD: { fontFamily: fonts.body, fontSize: 11, color: colors.muted, marginTop: 2 },

  flow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    backgroundColor: 'rgba(39,183,206,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(39,183,206,0.22)',
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  flowL: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.text, flex: 1 },
  flowV: { fontFamily: fonts.heading, fontSize: 22, color: colors.teal, letterSpacing: -0.5 },
  flowK: { fontFamily: fonts.body, fontSize: 11, color: colors.muted },

  inputs: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.lg,
  },
  irow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  irowK: { fontFamily: fonts.body, fontSize: 14, color: colors.muted },
  irowV: { fontFamily: fonts.bodySemi, fontSize: 15, color: colors.text },

  note: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.lg, lineHeight: 18 },
});
