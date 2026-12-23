import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { computeIncomePlan, minLeadsPerWeek } from '../src/lib/incomePlanner';
import { useApp } from '../src/state/AppState';
import { colors, fonts, radii, spacing } from '../src/theme';
import { compactMoney, money } from '../src/utils/format';

export default function CompareScenarios() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { plannerInputs: p } = useApp();

  const baseClose = p.closeRate;
  const upClose = Math.min(1, baseClose + 0.2);
  const basePct = Math.round(baseClose * 100);
  const upPct = Math.round(upClose * 100);

  const incomeBase = computeIncomePlan({ ...p, closeRate: baseClose }).projectedAnnual;
  const incomeUp = computeIncomePlan({ ...p, closeRate: upClose }).projectedAnnual;
  const incomeDelta = incomeUp - incomeBase;
  const incomeScale = Math.max(incomeUp, p.annualGoal) * 1.05;

  const leadsBase = minLeadsPerWeek({ ...p, closeRate: baseClose });
  const leadsUp = minLeadsPerWeek({ ...p, closeRate: upClose });
  const leadsDelta = leadsBase - leadsUp;
  const leadsScale = Math.max(leadsBase, leadsUp, 1) * 1.25;
  const projAtUp = computeIncomePlan({ ...p, leadsPerWeek: leadsUp, closeRate: upClose }).projectedAnnual;

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + spacing.md, paddingBottom: spacing.xxl, paddingHorizontal: spacing.lg }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.back} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={16} color={colors.teal} /> Scenario planner
        </Text>
        <Text style={styles.title}>Compare scenarios</Text>
        <Text style={styles.sub}>Closing ratio increases from {basePct}% to {upPct}%.</Text>

        {/* Keep the same leads/week */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Keep {p.leadsPerWeek} leads per week</Text>
          <Text style={styles.cardSub}>Projected annual commission</Text>
          <Bar label={`${basePct}% close rate`} value={money(incomeBase)} pct={(incomeBase / incomeScale) * 100} dim />
          <Bar label={`${upPct}% close rate`} value={money(incomeUp)} pct={(incomeUp / incomeScale) * 100} />
          <View style={styles.scaleRow}>
            <Text style={styles.scaleT}>$0</Text>
            <Text style={styles.scaleT}>{compactMoney(p.annualGoal)} goal</Text>
            <Text style={styles.scaleT}>{compactMoney(incomeScale)}</Text>
          </View>
          <View style={styles.result}>
            <Text style={styles.resultText}>
              +{money(incomeDelta)} projected per year
            </Text>
          </View>
        </View>

        {/* Keep the goal */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Keep the {compactMoney(p.annualGoal)} goal</Text>
          <Text style={styles.cardSub}>Minimum weekly leads rounded up</Text>
          <Bar label={`${basePct}% close rate`} value={`${leadsBase} leads`} pct={(leadsBase / leadsScale) * 100} dim />
          <Bar label={`${upPct}% close rate`} value={`${leadsUp} leads`} pct={(leadsUp / leadsScale) * 100} />
          <View style={styles.scaleRow}>
            <Text style={styles.scaleT}>0</Text>
            <Text style={styles.scaleT}>{Math.round(leadsScale)} leads</Text>
          </View>
          <View style={styles.result}>
            <Text style={styles.resultText}>
              {leadsDelta > 0 ? `${leadsDelta} fewer leads to buy each week` : 'Same weekly leads'}
            </Text>
          </View>
        </View>

        <Text style={styles.foot}>
          At {leadsUp} leads, the plan projects {money(projAtUp)}. Assumes {Math.round(p.showRate * 100)}% show
          rate, {money(p.avgCase)} average case, {Math.round(p.commissionRate * 100)}% commission and{' '}
          {p.workingWeeks} working weeks.
        </Text>
      </ScrollView>
    </View>
  );
}

function Bar({ label, value, pct, dim }: { label: string; value: string; pct: number; dim?: boolean }) {
  const w = Math.max(2, Math.min(100, pct));
  return (
    <View style={styles.barWrap}>
      <View style={styles.barHead}>
        <Text style={styles.barLabel}>{label}</Text>
        <Text style={styles.barValue}>{value}</Text>
      </View>
      <View style={styles.barTrack}>
        <View style={[styles.barFill, { width: `${w}%`, backgroundColor: dim ? 'rgba(39,183,206,0.45)' : colors.teal }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.lightBg },
  back: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.teal, marginBottom: 6 },
  title: { fontFamily: fonts.heading, fontSize: 26, color: colors.text, letterSpacing: -0.5 },
  sub: { fontFamily: fonts.body, fontSize: 14, color: colors.muted, marginTop: 2, marginBottom: spacing.lg },

  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg, marginBottom: spacing.lg },
  cardTitle: { fontFamily: fonts.headingSemi, fontSize: 17, color: colors.text },
  cardSub: { fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginTop: 2, marginBottom: spacing.md },

  barWrap: { marginTop: spacing.md },
  barHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  barLabel: { fontFamily: fonts.bodyMedium, fontSize: 13, color: colors.muted },
  barValue: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.text },
  barTrack: { height: 10, borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.08)', overflow: 'hidden' },
  barFill: { height: 10, borderRadius: radii.pill },
  scaleRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  scaleT: { fontFamily: fonts.body, fontSize: 10.5, color: colors.muted },
  result: { backgroundColor: 'rgba(52,199,123,0.12)', borderRadius: radii.md, paddingVertical: spacing.md, alignItems: 'center', marginTop: spacing.md },
  resultText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.success },

  foot: { fontFamily: fonts.body, fontSize: 12.5, color: colors.muted, lineHeight: 19, marginTop: spacing.sm },
});
