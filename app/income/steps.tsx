import { useRouter } from 'expo-router';
import { Fragment, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../../src/components/Button';
import { Slider } from '../../src/components/Slider';
import { minLeadsPerWeek, PlannerInputs } from '../../src/lib/incomePlanner';
import { useApp } from '../../src/state/AppState';
import { colors, fonts, radii, spacing } from '../../src/theme';

interface SliderDef {
  key: 'annualGoal' | 'avgCase' | 'commissionRate';
  min: number;
  max: number;
  step: number;
  unit?: 'money' | 'percent';
  /** stored value × scale = slider value (commission is stored as a 0–1 fraction). */
  scale?: number;
}

interface StepDef {
  title: string;
  subtitle: string;
  sliderHint: string;
  slider: SliderDef;
}

/** Compact money label, e.g. 250000 -> "$250k", 1000000 -> "$1M". */
function shortMoney(v: number): string {
  if (v >= 1_000_000) {
    const m = v / 1_000_000;
    return `$${Number.isInteger(m) ? m : (Math.round(m * 10) / 10).toString()}M`;
  }
  if (v >= 1000) {
    const k = v / 1000;
    return `$${Number.isInteger(k) ? k : (Math.round(k * 10) / 10).toString()}k`;
  }
  return `$${v}`;
}

function label(v: number, max: number, unit: SliderDef['unit'] = 'money'): string {
  const base = unit === 'percent' ? `${v}%` : shortMoney(v);
  return base + (v >= max ? '+' : '');
}

function heroValue(v: number, unit: SliderDef['unit'] = 'money'): string {
  if (unit === 'percent') return `${v}%`;
  return `$${v.toLocaleString('en-US')}`;
}

// Realistic financial-advisor economics: larger cases, single-digit commission.
const STEPS: StepDef[] = [
  {
    title: 'What annual commission do you want to earn?',
    subtitle: 'Your target gross commission for the year — the income you’re working toward.',
    sliderHint: 'Drag to set your goal',
    slider: { key: 'annualGoal', min: 100_000, max: 3_000_000, step: 25_000 },
  },
  {
    title: 'What’s your average case size?',
    subtitle: 'The typical premium, policy, or account value you write.',
    sliderHint: 'Drag to set your average',
    slider: { key: 'avgCase', min: 25_000, max: 2_000_000, step: 25_000 },
  },
  {
    title: 'What commission rate do you earn?',
    subtitle: 'The percentage you personally earn on each case you close.',
    sliderHint: 'Drag to set your rate',
    slider: { key: 'commissionRate', min: 1, max: 15, step: 1, unit: 'percent', scale: 100 },
  },
];

export default function IncomeSteps() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { plannerInputs, setPlannerInputs, setPlanComplete } = useApp();
  const [index, setIndex] = useState(0);

  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;
  const scale = step.slider.scale ?? 1;
  const sliderValue = Math.round((plannerInputs[step.slider.key] as number) * scale);

  const next = () => {
    if (isLast) {
      setPlanComplete(true);
      // Start them on a plan that actually hits the goal they just set.
      const need = minLeadsPerWeek(plannerInputs);
      setPlannerInputs({ leadsPerWeek: Math.max(1, Math.min(50, need)) });
      router.replace('/(tabs)/plan');
    } else {
      setIndex((i) => i + 1);
    }
  };
  const back = () => {
    if (index === 0) router.back();
    else setIndex((i) => i - 1);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + spacing.lg }]}>
      <Text style={styles.stepLabel}>Step {index + 1} of {STEPS.length}</Text>
      <View style={styles.progressRow}>
        {STEPS.map((_, i) => (
          <Fragment key={i}>
            {i > 0 && <View style={[styles.progressLine, i <= index && styles.progressLineOn]} />}
            <View style={[styles.progressDot, i <= index && styles.progressDotOn]} />
          </Fragment>
        ))}
      </View>

      <View style={styles.body}>
        <Text style={styles.title}>{step.title}</Text>
        <Text style={styles.subtitle}>{step.subtitle}</Text>

        <Text style={styles.value}>{heroValue(sliderValue, step.slider.unit)}</Text>
        <Text style={styles.sliderHint}>{step.sliderHint}</Text>

        <View style={styles.sliderWrap}>
          <Slider
            value={sliderValue}
            min={step.slider.min}
            max={step.slider.max}
            step={step.slider.step}
            onChange={(v) =>
              setPlannerInputs({ [step.slider.key]: v / scale } as Partial<PlannerInputs>)
            }
          />
          <View style={styles.rangeRow}>
            <Text style={styles.rangeText}>{label(step.slider.min, step.slider.max, step.slider.unit)}</Text>
            <Text style={styles.rangeText}>{label(step.slider.max, step.slider.max, step.slider.unit)}</Text>
          </View>
        </View>
      </View>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Button label={isLast ? 'Build My Plan' : 'Next'} variant="teal" onPress={next} />
        <Pressable onPress={back} style={styles.prevBtn} hitSlop={8}>
          <Text style={styles.prevText}>Previous</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.lightBg, paddingHorizontal: spacing.xl },
  stepLabel: { fontFamily: fonts.bodySemi, fontSize: 13, color: colors.muted, textAlign: 'center' },
  progressRow: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', width: 200, marginTop: spacing.md },
  progressDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.14)' },
  progressDotOn: { backgroundColor: colors.teal },
  progressLine: { flex: 1, height: 2, backgroundColor: 'rgba(255,255,255,0.12)' },
  progressLineOn: { backgroundColor: colors.teal },
  body: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontFamily: fonts.heading, fontSize: 24, color: colors.text, textAlign: 'center', letterSpacing: -0.4, lineHeight: 31 },
  subtitle: { fontFamily: fonts.body, fontSize: 15, color: colors.muted, textAlign: 'center', marginTop: spacing.md, lineHeight: 21, paddingHorizontal: spacing.sm },
  value: { fontFamily: fonts.heading, fontSize: 46, color: colors.teal, letterSpacing: -1.5, marginTop: spacing.xxl },
  sliderHint: { fontFamily: fonts.body, fontSize: 14, color: colors.muted, marginTop: spacing.md, marginBottom: spacing.xl },
  sliderWrap: { alignSelf: 'stretch' },
  rangeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  rangeText: { fontFamily: fonts.body, fontSize: 12, color: colors.muted },
  footer: { paddingTop: spacing.md },
  prevBtn: { alignSelf: 'center', paddingVertical: spacing.md, marginTop: spacing.xs },
  prevText: { fontFamily: fonts.bodySemi, fontSize: 15, color: colors.tealDeep },
});
