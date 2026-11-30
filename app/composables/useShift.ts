export interface ShiftConfig {
  id: string;
  label: string;
  labelKh: string;
  icon: string;
  color: string;
  bgActive: string;
  bgBanner: string;
  accent: string;
  time: string;
}

export const SHIFTS: ShiftConfig[] = [
  {
    id: 'morning',
    label: 'Morning Shift',
    labelKh: 'វេនពេលព្រឹក',
    icon: 'i-heroicons-sun',
    color: 'text-amber-500',
    bgActive: 'bg-amber-50 dark:bg-amber-950/40 border-amber-400',
    bgBanner: 'from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/20',
    accent: '#f59e0b',
    time: '5:00 AM – 5:00 PM',
  },
  {
    id: 'moon',
    label: 'Moon Shift',
    labelKh: 'វេនពេលយប់',
    icon: 'i-heroicons-moon',
    color: 'text-indigo-400',
    bgActive: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-400',
    bgBanner: 'from-indigo-50 to-violet-50 dark:from-indigo-950/30 dark:to-violet-950/20',
    accent: '#6366f1',
    time: '5:00 PM – 11:00 PM',
  },
];

/**
 * Shared shift state between layout header and pages.
 * Auto-selects shift based on time of day (5AM–5PM = morning).
 */
export function useShift() {
  const activeShift = useState<string>('active-shift', () => {
    const h = new Date().getHours();
    return h >= 5 && h < 17 ? 'morning' : 'moon';
  });

  const activeShift$ = computed(() => SHIFTS.find((s) => s.id === activeShift.value)!);

  function setShift(id: string) {
    activeShift.value = id;
  }

  return { activeShift, activeShift$, setShift, shifts: SHIFTS };
}
