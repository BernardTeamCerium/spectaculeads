import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Slider } from '../src/components/Slider';
import { computeIncomePlan, minLeadsPerWeek } from '../src/lib/incomePlanner';
import { useApp } from '../src/state/AppState';
import { colors, fonts, radii, spacing } from '../src/theme';
import { compactMoney, money } from '../src/utils/format';

type Mode = 'income' | 'leads';

export default function ScenarioPlanner() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { plannerInputs: p, setPlannerInputs } = useApp();
  const [mode, setMode] = useState<Mode>('income');

  const r = computeIncomePlan(p);
  const minLeads = minLeadsPerWeek(p);
  const atMin = computeIncomePlan({ ...p, leadsPerWeek: minLeads });
  const leadsDelta = p.leadsPerWeek - minLeads; // +ve = fewer needed
  const pctFill = Math.max(2, Math.min(100, r.pctOfGoal));

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + spacing.md, paddingBottom: spacing.xxl, paddingHorizontal: spacing.lg }}
        showsVerticalScrollIndicator={false}
      >
        <Pressable style={styles.back} onPress={() => router.back()} hitSlop={8}>
          <Ionicons name="chevron-back" size={18} color={colors.teal} />
          <Text style={styles.backText}>Dashboard</Text>
        </Pressable>
        <Text style={styles.title}>Scenario planner</Text>
        <Text style={styles.sub}>Adjust inputs to see the projection change.</Text>

        {/* Mode toggle */}
        <View style={styles.seg}>
          <Pressable style={[styles.segBtn, mode === 'income' && styles.segOn]} onPress={() => setMode('income')}>
            <Text style={[styles.segText, mode === 'income' && styles.segTextOn]}>Project income</Text>
          </Pressable>
          <Pressable style={[styles.segBtn, mode === 'leads' && styles.segOn]} onPress={() => setMode('leads')}>
            <Text style={[styles.segText, mode === 'leads' && styles.segTextOn]}>Find leads needed</Text>
          </Pressable>
        </View>

        {/* Hero */}
        {mode === 'income' ? (
          <View style={styles.hero}>
            <Text style={styles.heroLabel}>Projected annual commission</Text>
            <View style={styles.heroTop}>
              <Text style={styles.heroValue}>{money(r.projectedAnnual)}</Text>
              <View style={[styles.chip, r.onTarget ? styles.chipOn : styles.chipOff]}>
                <Text style={[styles.chipText, { color: r.onTarget ? colors.success : colors.warning }]}>
                  {money(Math.abs(r.delta))} {r.onTarget ? 'above goal' : 'below goal'}
                </Text>
              </View>
            </View>
            <View style={styles.track}><View style={[styles.fill, { width: `${pctFill}%`, backgroundColor: r.onTarget ? colors.teal : colors.warning }]} /></View>
            <View style={styles.heroFoot}>
              <Text style={styles.heroFootT}>$0</Text>
              <Text style={styles.heroFootT}>{compactMoney(p.annualGoal)} goal</Text>
            </View>
          </View>
        ) : (
          <View style={styles.hero}>
            <Text style={styles.heroLabel}>Minimum leads / week</Text>
            <View style={styles.heroTop}>
              <Text style={styles.heroValue}>{minLeads} leads</Text>
              {leadsDelta !== 0 && (
                <View style={[styles.chip, leadsDelta > 0 ? styles.chipOn : styles.chipOff]}>
                  <Text style={[styles.chipText, { color: leadsDelta > 0 ? colors.success : colors.warning }]}>
                    {Math.abs(leadsDelta)} {leadsDelta > 0 ? 'fewer' : 'more'} / week
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.heroRow}>
              <Text style={styles.heroRowK}>Projected annual commission</Text>
              <Text style={styles.heroRowV}>{money(atMin.projectedAnnual)}</Text>
            </View>
            <View style={[styles.heroRow, { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: spacing.md }]}>
              <Text style={styles.heroRowK}>Annual commission goal</Text>
              <Text style={styles.heroRowV}>{money(p.annualGoal)}</Text>
            </View>
          </View>
        )}

        {/* Inputs */}
        <Text style={styles.inputsHead}>Plan inputs</Text>
        <View style={styles.inputsCard}>
          {mode === 'leads' ? (
            <View style={styles.autoRow}>
              <View>
                <Text style={styles.rowLabel}>Leads per week</Text>
                <Text style={styles.autoHint}>Calculated from your {compactMoney(p.annualGoal)} goal</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.autoV}>{minLeads} leads</Text>
                <Text style={styles.autoTag}>Auto</Text>
              </View>
            </View>
          ) : (
            <SliderRow
              label="Leads per week"
              valueText={`${p.leadsPerWeek}`}
              value={p.leadsPerWeek}
              min={0}
              max={50}
              step={1}
              left="0"
              right="50"
              onChange={(v) => setPlannerInputs({ leadsPerWeek: v })}
            />
          )}
          <SliderRow
            label="Appointment show rate"
            valueText={`${Math.round(p.showRate * 100)}%`}
            value={Math.round(p.showRate * 100)}
            min={0}
            max={100}
            step={1}
            left="0%"
            right="100%"
            onChange={(v) => setPlannerInputs({ showRate: v / 100 })}
          />
          <SliderRow
            label="Closing ratio"
            valueText={`${Math.round(p.closeRate * 100)}%`}
            value={Math.round(p.closeRate * 100)}
            min={0}
            max={100}
            step={1}
            left="0%"
            right="100%"
            highlight
            onChange={(v) => setPlannerInputs({ closeRate: v / 100 })}
          />
          <SliderRow
            label="Average case size"
            valueText={money(p.avgCase)}
            value={p.avgCase}
            min={0}
            max={1_000_000}
            step={10_000}
            left="$0"
            right="$1M"
            onChange={(v) => setPlannerInputs({ avgCase: v })}
          />
          <SliderRow
            label="Commission rate"
            valueText={`${Math.round(p.commissionRate * 100)}%`}
            value={Math.round(p.commissionRate * 100)}
            min={0}
            max={25}
            step={1}
            left="0%"
            right="25%"
            onChange={(v) => setPlannerInputs({ commissionRate: v / 100 })}
          />
          <SliderRow
            label="Working weeks"
            valueText={`${p.workingWeeks}`}
            value={p.workingWeeks}
            min={1}
            max={52}
            step={1}
            left="1"
            right="52"
            last
            onChange={(v) => setPlannerInputs({ workingWeeks: v })}
          />
        </View>

        <Pressable style={styles.compare} onPress={() => router.push('/compare')}>
          <Text style={styles.compareText}>Compare scenarios</Text>
          <Ionicons name="chevron-forward" size={18} color={colors.teal} />
        </Pressable>
        <Text style={styles.note}>Gross commission before expenses and taxes.</Text>
      </ScrollView>
    </View>
  );
}

function SliderRow({
  label,
  valueText,
  value,
  min,
  max,
  step,
  left,
  right,
  highlight,
  last,
  onChange,
}: {
  label: string;
  valueText: string;
  value: number;
  min: number;
  max: number;
  step: number;
  left: string;
  right: string;
  highlight?: boolean;
  last?: boolean;
  onChange: (v: number) => void;
}) {
  return (
    <View style={[styles.sr, highlight && styles.srHi, !last && styles.srBorder]}>
      <View style={styles.srTop}>
        <Text style={styles.rowLabel}>{label}</Text>
        <View style={styles.valueBox}>
          <Text style={styles.valueText}>{valueText}</Text>
        </View>
      </View>
      <Slider value={value} min={min} max={max} step={step} onChange={onChange} />
      <View style={styles.srRange}>
        <Text style={styles.srRangeT}>{left}</Text>
        <Text style={styles.srRangeT}>{right}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.lightBg },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 4 },
  backText: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.teal },
  title: { fontFamily: fonts.heading, fontSize: 26, color: colors.text, letterSpacing: -0.5 },
  sub: { fontFamily: fonts.body, fontSize: 14, color: colors.muted, marginTop: 2 },

  seg: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: radii.pill, padding: 4, marginTop: spacing.lg, borderWidth: 1, borderColor: colors.border },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: radii.pill, alignItems: 'center' },
  segOn: { backgroundColor: colors.teal },
  segText: { fontFamily: fonts.bodySemi, fontSize: 13.5, color: colors.muted },
  segTextOn: { color: colors.navy },

  hero: { backgroundColor: colors.indigo, borderRadius: radii.xl, padding: spacing.xl, marginTop: spacing.lg, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)' },
  heroLabel: { fontFamily: fonts.bodyMedium, fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  heroTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, marginTop: 4 },
  heroValue: { fontFamily: fonts.heading, fontSize: 34, color: colors.white, letterSpacing: -1.2, flexShrink: 1 },
  chip: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: radii.pill },
  chipOn: { backgroundColor: 'rgba(52,199,123,0.18)' },
  chipOff: { backgroundColor: 'rgba(242,181,68,0.18)' },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 12 },
  track: { height: 10, borderRadius: radii.pill, backgroundColor: 'rgba(255,255,255,0.14)', overflow: 'hidden', marginTop: spacing.lg },
  fill: { height: 10, borderRadius: radii.pill },
  heroFoot: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  heroFootT: { fontFamily: fonts.body, fontSize: 11, color: 'rgba(255,255,255,0.55)' },
  heroRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.md },
  heroRowK: { fontFamily: fonts.body, fontSize: 13, color: 'rgba(255,255,255,0.7)' },
  heroRowV: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.white },

  inputsHead: { fontFamily: fonts.heading, fontSize: 18, color: colors.text, marginTop: spacing.xl, marginBottom: spacing.md },
  inputsCard: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radii.lg, paddingHorizontal: spacing.lg },

  sr: { paddingVertical: spacing.md },
  srBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  srHi: { backgroundColor: 'rgba(39,183,206,0.07)', marginHorizontal: -spacing.lg, paddingHorizontal: spacing.lg, borderRadius: radii.sm },
  srTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.sm },
  rowLabel: { fontFamily: fonts.bodySemi, fontSize: 14, color: colors.text },
  valueBox: { borderWidth: 1, borderColor: colors.border, borderRadius: radii.sm, paddingHorizontal: 12, paddingVertical: 5, minWidth: 64, alignItems: 'center' },
  valueText: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.teal },
  srRange: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  srRangeT: { fontFamily: fonts.body, fontSize: 11, color: colors.muted },

  autoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  autoHint: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, marginTop: 2 },
  autoV: { fontFamily: fonts.bodyBold, fontSize: 16, color: colors.teal },
  autoTag: { fontFamily: fonts.bodySemi, fontSize: 11, color: colors.success, marginTop: 1 },

  compare: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: 'rgba(39,183,206,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(39,183,206,0.25)',
    borderRadius: radii.lg,
    paddingVertical: spacing.lg,
    marginTop: spacing.lg,
  },
  compareText: { fontFamily: fonts.bodyBold, fontSize: 15, color: colors.teal },
  note: { fontFamily: fonts.body, fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: spacing.md },
});
