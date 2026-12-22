import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { type ReactNode, useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ring } from '@/components/Art';
import { Mascot } from '@/components/Mascot';
import { StreakCard } from '@/components/Streak';
import { Avatar } from '@/components/Avatar';
import { Button, IconTile, T, type IconName } from '@/components/ui';
import { capReviews, EVENING_FROM_HOUR, EXTRA_NEW, learnedOn, todayPlan } from '@/lib/plan';
import { useStore } from '@/lib/store';
import { balance, rewardToday } from '@/lib/coins';
import { Coin } from '@/components/Coin';
import { DailyReward } from '@/components/DailyReward';
import { ReminderOffCard } from '@/components/ReminderOffCard';
import { WidgetPromo } from '@/components/WidgetPromo';
import { notificationsSupported } from '@/lib/notify';
import { activeDraft, draftMinutes, type SessionDraft } from '@/lib/draft';
import { isDue } from '@/lib/srs';
import { useAppUpdate } from '@/lib/appUpdate';
import { UpdateBar } from '@/components/UpdateBar';
import { ADJS, PRS, PVS, VERBS, verbByBase } from '@/lib/verbs';
import { colors } from '@/lib/theme';

const HERO_BG = require('../../../assets/home/hero-bg.webp');
const FLAME = require('../../../assets/home/flame.webp');
const hidden = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const };

function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 5 || h >= 22) return 'Xayrli tun,';
  if (h < 11) return 'Xayrli tong,';
  if (h < 17) return 'Xayrli kun,';
  return 'Xayrli kech,';
}

export default function Home() {
  const { state, words, today, streak, repairStreak, dismissBreak, wordById, setDraft, claimReward, ready } = useStore();
  // Eski foydalanuvchi: eslatma yoqilmagan va hech so'ralmagan bo'lsa — «Har kuni eslatib turaymi?» bir marta
  const p = state.prefs;
  const askReminder = notificationsSupported && state.onboarded && !p.reminder.enabled && !p.reminderAsked && !p.reminderPrompted;
  useEffect(() => {
    if (!askReminder) return;
    const t = setTimeout(() => router.push('/onboarding/reminder?from=home'), 900);
    return () => clearTimeout(t);
  }, [askReminder]);
  // Kunlik sovg'a: kuniga bir marta, ilova ochilganda (eslatma so'rovi chiqadigan bo'lsa — keyingi ochilishda)
  const reward = rewardToday(state.coins, today);
  const coins = balance(state.coins);
  const [showReward, setShowReward] = useState(false);
  const wantReward = ready && state.onboarded && !reward.claimed && !askReminder;
  useEffect(() => {
    if (!wantReward) return;
    const t = setTimeout(() => setShowReward(true), 700);
    return () => clearTimeout(t);
  }, [wantReward]);
  // Mashg'ulot o'rtada qolgan bo'lsa — asosiy karta o'rnida «Davom ettirish»
  const draft = activeDraft(state.draft, today, state.cards, (id) => !!wordById(id));
  const mistakeCount = Object.keys(state.mistakes).filter((id) => !!wordById(id)).length;
  const plan = todayPlan({ words, cards: state.cards, activeDecks: state.activeDecks, knownLemmas: new Set(state.knownLemmas), dailyNew: state.dailyNew, log: state.log, today });
  // Halqa faqat bugungi YANGI so'zlarni sanaydi; takrorlash alohida kartada.
  const newToday = state.log[today]?.newLearned ?? 0;
  const newLeft = plan.newWords.length;
  const newTotal = newToday + newLeft;
  const newDone = newLeft === 0;
  // Reja bajarilgach — yana nechta yangi so'z bor (to'plamlar tugagan bo'lsa tugma chiqmaydi)
  const more = newDone ? todayPlan({ words, cards: state.cards, activeDecks: state.activeDecks, knownLemmas: new Set(state.knownLemmas), dailyNew: state.dailyNew, extraNew: EXTRA_NEW, log: state.log, today }).newWords.length : 0;
  /** Rejadagi to'plamlarda yangi so'z qolmagan — bugungi maqsadga yetilmagan bo'lsa ham */
  const outOfWords = newDone && !more && newToday < state.dailyNew;
  const newMinutes = Math.max(1, Math.round(newLeft * 0.8));
  // Kunlik takrorlash chegarasi: bugun ko'pi bilan `cap` ta, qolgani navbatda
  const cap = state.prefs.reviewCap;
  const reviewedToday = state.log[today]?.reviewed ?? 0;
  const capped = capReviews(plan.reviews, cap, reviewedToday);
  const reviewsLeft = capped.today.length;
  // Kechki mustahkamlash: bugun o'rganilgan so'zlar kechqurun bir ko'rib chiqiladi
  const eveningCount = learnedOn(state.cards, today).length;
  const eveningOn = eveningCount > 0 && state.evening?.day !== today && new Date().getHours() >= EVENING_FROM_HOUR;
  // Fe'llar va sifatlar: vaqti kelganlari umumiy takrorlashga qo'shiladi
  const itemsDue = Object.values(state.verbs).filter((c) => isDue(c, today) && verbByBase(c.wordId)).length;
  const reviewTotal = reviewsLeft + itemsDue;
  const verbsStarted = VERBS.filter((v) => state.verbs[v.key]).length;
  const adjStarted = ADJS.filter((v) => state.verbs[v.key]).length;
  const pvStarted = PVS.filter((v) => state.verbs[v.key]).length;
  const update = useAppUpdate();
  const prStarted = PRS.filter((v) => state.verbs[v.key]).length;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: update.ready ? 116 : 28 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 2 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Profil" onPress={() => router.push('/settings/profile')}>
            <Avatar name={state.name} color={state.prefs.avatarColor} art={state.prefs.avatarArt} photo={state.prefs.avatarPhoto} size={44} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <T size={14} color={colors.inkSoft} style={{ lineHeight: 18 }}>{greeting()}</T>
            <T w="extrabold" size={21} numberOfLines={1} style={{ lineHeight: 27 }}>{state.name || "Do'stim"}</T>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Streak: ${streak.current} kun`} onPress={() => router.push('/streak')}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 5, height: 44, paddingLeft: 10, paddingRight: 12, borderRadius: 22, backgroundColor: colors.surface, opacity: pressed ? 0.85 : 1 })}>
            <Image source={FLAME} {...hidden} style={{ width: 22, height: 26, opacity: streak.todayDone ? 1 : 0.45 }} />
            <T w="extrabold" size={18}>{streak.current}</T>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={`Tangalar: ${coins}`} onPress={() => router.push('/coins')}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 5, height: 44, paddingLeft: 9, paddingRight: 12, borderRadius: 22, backgroundColor: colors.surface, opacity: pressed ? 0.85 : 1 })}>
            <Coin size={21} />
            <T w="extrabold" size={16}>{coins}</T>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Sozlamalar" onPress={() => router.push('/settings')} hitSlop={4}
            style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 })}>
            <Feather name="settings" size={21} color={colors.ink} />
          </Pressable>
        </View>

        {draft ? (
          <ResumeCard draft={draft}
            onResume={() => router.push({ pathname: '/session', params: { resume: '1', ...(draft.deck ? { deck: draft.deck } : {}), ...(draft.extra ? { extra: '1' } : {}) } })}
            onRestart={() => { setDraft(null); router.push({ pathname: '/session', params: draft.deck ? { deck: draft.deck } : draft.extra ? { extra: '1' } : { only: 'new' } }); }} />
        ) : (
        /* Bugungi yangi so'zlar (halqa faqat yangi so'zlarni sanaydi) */
        <Hero mascot={newDone ? 100 : 118}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View accessible accessibilityLabel={`Bugun ${newToday} ta yangi so'z o'rganildi, reja ${newTotal}`} style={{ width: 84, height: 84 }}>
              <Ring size={84} stroke={8} track="rgba(255,255,255,0.22)" value={newDone ? 1 : newToday / Math.max(1, newTotal)} />
              <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
                {newDone ? <Feather name={outOfWords && !newToday ? 'layers' : 'check'} size={34} color={colors.lime} /> : (
                  <>
                    <T w="extrabold" size={26} color="#FFFFFF" style={{ lineHeight: 28 }}>{newToday}</T>
                    <T size={12} color="#D4E8D6" style={{ lineHeight: 15 }}>/ {Math.max(newTotal, newToday)}</T>
                  </>
                )}
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <T w="extrabold" size={12} color="#D7F76A" style={{ letterSpacing: 1, textTransform: 'uppercase' }}>
                {outOfWords ? "So'zlar tugadi" : newDone ? 'Reja bajarildi' : "Yangi so'zlar"}
              </T>
              <T w="extrabold" size={19} color="#FFFFFF" style={{ lineHeight: 24, marginTop: 2 }} accessibilityRole="header">
                {outOfWords ? (newToday ? 'Barakalla!' : "Yangi so'z qolmadi") : newDone ? 'Barakalla!' : newToday > 0 ? `Yana ${newLeft} ta so'z` : `${newLeft} ta yangi so'z`}
              </T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                {!newDone ? <Feather name="clock" size={14} color="#E3F0E4" /> : null}
                <T size={13} color="#E3F0E4" style={{ flexShrink: 1 }}>
                  {outOfWords
                    ? "Rejadagi to'plamlarda yangi so'z qolmadi — yangi mavzu qo'shing"
                    : newDone
                      ? (newToday > state.dailyNew ? `Bugun ${newToday} ta yangi so'z — zo'r!` : `${newToday} ta yangi so'z o'rganildi`)
                      : `~${newMinutes} daqiqa`}
                </T>
              </View>
            </View>
          </View>
          {outOfWords ? (
            <Button title="Mavzu tanlash" icon="layers" style={{ alignSelf: 'flex-start', minWidth: 190 }} onPress={() => router.push('/decks')} />
          ) : newDone ? (
            <View style={{ gap: 10, alignSelf: 'flex-start', minWidth: 206 }}>
              {more ? <Button title={`Yana ${more} ta so'z`} icon="plus" onPress={() => router.push({ pathname: '/session', params: { extra: '1' } })} /> : null}
              <HeroGhost icon="align-left" title="Matndan so'z qo'shish" onPress={() => router.push({ pathname: '/add', params: { tab: 'text' } })} />
            </View>
          ) : (
            <Button title={newToday > 0 ? 'Davom etish' : 'Boshlash'} icon={newToday > 0 ? undefined : 'play'} iconRight={newToday > 0 ? 'arrow-right' : undefined}
              style={{ alignSelf: 'flex-start', minWidth: 172 }} onPress={() => router.push({ pathname: '/session', params: { only: 'new' } })} />
          )}
        </Hero>
        )}

        {eveningOn ? (
          <Row icon="moon"
            tint={colors.nightSoft} accent={colors.night} title="Mustahkamlash"
            sub={`Kechki · bugungi ${eveningCount} ta so'z · ~${Math.max(1, Math.round(eveningCount * 0.15))} daq`}
            label={`Kechki mustahkamlash: bugungi ${eveningCount} ta so'z. Boshlash`} onPress={() => router.push('/evening')} />
        ) : null}

        {streak.offer ? <StreakCard info={streak} today={today} onRepair={repairStreak} onRestart={dismissBreak} /> : null}

        <ReminderOffCard />
        <WidgetPromo />

        {/* Bo'limlar: so'zlar, fe'llar, sifatlar va boshqalar — 2 ustunli kartochkalar */}
        <T w="bold" size={12} color={colors.muted} style={{ letterSpacing: 1, marginLeft: 4, marginTop: 4 }}>BO'LIMLAR</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
          {/* Takrorlash va Xatolarim — faqat ishi bor bo'lsa ko'rinadi */}
          {reviewTotal ? (
            <Tile icon="rotate-ccw" tone="blue" title="Takrorlash" badge={String(reviewTotal)} badgeColor={colors.blue}
              sub={[reviewsLeft ? `${reviewsLeft} so'z` : '', itemsDue ? `${itemsDue} ta grammatika` : ''].filter(Boolean).join(' · ')}
              onPress={() => router.push({ pathname: '/session', params: { only: 'review' } })} />
          ) : null}
          <Tile icon="book-open" title="Noto'g'ri fe'llar" sub={verbsStarted ? `${verbsStarted} / ${VERBS.length}` : `${VERBS.length} ta fe'l`} onPress={() => router.push('/verbs')} />
          <Tile icon="bar-chart-2" title="Sifat darajalari" sub={adjStarted ? `${adjStarted} / ${ADJS.length}` : 'good · better · best'} badge={adjStarted ? undefined : 'Yangi'}
            onPress={() => router.push({ pathname: '/verbs', params: { t: 'adj' } })} />
          <Tile icon="layers" title="Phrasal verbs" sub={pvStarted ? `${pvStarted} / ${PVS.length}` : 'get up · give up'} badge={pvStarted ? undefined : 'Yangi'}
            onPress={() => router.push({ pathname: '/verbs', params: { t: 'pv' } })} />
          <Tile icon="map-pin" title="Predloglar" sub={prStarted ? `${prStarted} / ${PRS.length}` : 'in · on · at'} badge={prStarted ? undefined : 'Yangi'}
            onPress={() => router.push({ pathname: '/verbs', params: { t: 'pr' } })} />
          {mistakeCount ? <Tile icon="alert-circle" tone="peach" title="Xatolarim" sub={`${mistakeCount} ta so'z`} onPress={() => router.push('/mistakes')} /> : null}
          <Tile mdi="gamepad-variant-outline" title="O'yinlar" sub="So'zlar bilan o'ynang" onPress={() => router.push('/games')} />
          <Tile icon="plus" title="So'z qo'shish" sub="matn yoki rasmdan" onPress={() => router.push('/add')} />
        </View>
      </ScrollView>
      {update.ready ? <UpdateBar busy={update.busy} onPress={update.apply} /> : null}
      <DailyReward visible={showReward} reward={reward} onClaim={claimReward} onClose={() => setShowReward(false)} />
    </SafeAreaView>
  );
}

/** Yashil karta: ChatGPT chizgan fon (tepalik, butalar) va qo'l silkitayotgan Irbis. */
function Hero({ children, mascot = 142 }: { children: ReactNode; mascot?: number }) {
  return (
    <View style={{ backgroundColor: colors.forest, borderRadius: 30, overflow: 'hidden', paddingHorizontal: 18, paddingTop: 22, paddingBottom: 20, gap: 16 }}>
      <Image source={HERO_BG} resizeMode="cover" {...hidden} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} />
      <Mascot pose="wave" height={mascot * 1.12} style={{ position: 'absolute', right: 2, bottom: 4 }} />
      {children}
    </View>
  );
}

/** Yashil karta ichidagi ikkinchi darajali tugma: shaffof, oq chegarali */
function HeroGhost({ icon, title, onPress }: { icon: IconName; title: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title} onPress={onPress} hitSlop={4}
      style={({ pressed }) => ({ height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.6)', backgroundColor: 'rgba(14,52,24,0.45)',
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16, opacity: pressed ? 0.85 : 1 })}>
      <Feather name={icon} size={17} color="#FFFFFF" />
      <T w="extrabold" size={15} color="#FFFFFF" numberOfLines={1}>{title}</T>
    </Pressable>
  );
}

/** To'xtatilgan mashg'ulot: qaysi guruh va bosqichda qolgani, «Davom ettirish». */
function ResumeCard({ draft, onResume, onRestart }: { draft: SessionDraft; onResume: () => void; onRestart: () => void }) {
  const at = draft.steps.indexOf(draft.step);
  return (
    <Hero mascot={96}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.lime }} />
        <T w="extrabold" size={12} color="#D7F76A" style={{ letterSpacing: 1, textTransform: 'uppercase' }}>To'xtatilgan mashg'ulot</T>
      </View>
      <View style={{ gap: 4, marginTop: -6 }}>
        <T w="extrabold" size={20} color="#FFFFFF" style={{ lineHeight: 26 }} accessibilityRole="header">{draft.groupIndex + 1}-guruh · {draft.step}</T>
        <T size={13} color="#E3F0E4">{draft.wordIds.length} ta yangi so'z · ~{draftMinutes(draft)} daqiqa qoldi</T>
      </View>
      <View accessible accessibilityLabel={`${draft.steps.length} bosqichdan ${at + 1}-bosqich: ${draft.step}`} style={{ gap: 6, maxWidth: 230 }}>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {draft.steps.map((s, i) => <View key={s} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < at ? colors.lime : i === at ? 'rgba(198,245,66,0.5)' : 'rgba(255,255,255,0.22)' }} />)}
        </View>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {draft.steps.map((s, i) => <T key={s} w={i === at ? 'extrabold' : 'medium'} size={10} numberOfLines={1} color={i === at ? colors.lime : '#D4E8D6'} style={{ flex: 1, textAlign: 'center' }}>{s}</T>)}
        </View>
      </View>
      <View style={{ gap: 10, alignSelf: 'flex-start', minWidth: 210 }}>
        <Button title="Davom ettirish" iconRight="arrow-right" onPress={onResume} />
        <HeroGhost icon="rotate-ccw" title="Boshidan boshlash" onPress={onRestart} />
      </View>
    </Hero>
  );
}

/** Bosh sahifadagi qator (Takrorlash, Xatolarim, Mustahkamlash): oq hoshiya ichida rangli fon, chiziqli ikonka va o'ngda strelka yoki kichik tugma. */
function Row({ icon, tint, accent, title, sub, action, label, onPress }: {
  icon: IconName; tint: string; accent: string; title: string; sub: string; action?: string; label: string; onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={({ pressed }) => ({ backgroundColor: colors.surface, borderRadius: 22, padding: 4, opacity: pressed ? 0.9 : 1 })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, backgroundColor: tint, paddingVertical: 8, paddingLeft: 12, paddingRight: 10 }}>
        <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
          <Feather name={icon} size={20} color={accent} />
        </View>
        <View style={{ flex: 1 }}>
          <T w="extrabold" size={16} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>{title}</T>
          <T size={13} color={colors.inkSoft} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>{sub}</T>
        </View>
        {action ? (
          <View style={{ height: 32, paddingHorizontal: 12, borderRadius: 16, backgroundColor: colors.surface, justifyContent: 'center' }}>
            <T w="extrabold" size={13} color={accent}>{action}</T>
          </View>
        ) : (
          <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Feather name="chevron-right" size={18} color={accent} />
          </View>
        )}
      </View>
    </Pressable>
  );
}

/** Bo'lim kartochkasi (2 ustun): belgi, nom, holat; burchakda son yoki «Yangi» */
function Tile({ icon, mdi, tone = 'green', title, sub, badge, badgeColor, onPress }: {
  icon?: IconName; mdi?: string; tone?: 'green' | 'blue' | 'peach'; title: string; sub: string; badge?: string; badgeColor?: string; onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${title}: ${sub}${badge ? `, ${badge}` : ''}`} onPress={onPress}
      style={({ pressed }) => ({ width: '48%', minHeight: 124, borderRadius: 24, backgroundColor: colors.surface, padding: 14, justifyContent: 'space-between', opacity: pressed ? 0.88 : 1 })}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <IconTile icon={icon} mdi={mdi} tone={tone} size={44} />
        {badge ? (
          <View style={{ minWidth: 26, height: 24, paddingHorizontal: 8, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: badgeColor ?? colors.lime }}>
            <T w="extrabold" size={badgeColor ? 13 : 11.5} color={badgeColor ? '#FFFFFF' : colors.limeInk}>{badge}</T>
          </View>
        ) : null}
      </View>
      <View style={{ marginTop: 14 }}>
        <T w="extrabold" size={16} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>{title}</T>
        <T size={12.5} color={colors.muted} numberOfLines={1}>{sub}</T>
      </View>
    </Pressable>
  );
}
