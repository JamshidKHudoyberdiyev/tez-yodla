/**
 * Phrasal verbs (fe'l + kichik so'z): eng ko'p ishlatiladigan 54 tasi, mavzu bo'yicha guruhlangan —
 * bitta guruhda kichik so'zlar aralash (turn on / turn off / turn up), mashqda javob oldindan bilinmaydi.
 * [hozir, o'tgan, III shakl, tarjima, so'zma-so'z ma'nosi, guruh]
 * Ikki variantli shakl «/» bilan: birinchisi asosiy (got up/gotten up).
 */
export type PvGroupId = 'pv-day' | 'pv-home' | 'pv-trip' | 'pv-work' | 'pv-people';

export const PHRASAL: [string, string, string, string, string, PvGroupId][] = [
  // Kun tartibi
  ['get up', 'got up', 'got up/gotten up', "o'rnidan turmoq", 'olmoq + yuqoriga', 'pv-day'],
  ['wake up', 'woke up', 'woken up', "uyg'onmoq", "uyg'onmoq + yuqoriga", 'pv-day'],
  ['put on', 'put on', 'put on', 'kiymoq, taqmoq', "qo'ymoq + ustiga", 'pv-day'],
  ['take off', 'took off', 'taken off', "yechmoq; havoga ko'tarilmoq", 'olmoq + ajratib', 'pv-day'],
  ['try on', 'tried on', 'tried on', "kiyib ko'rmoq", "sinab ko'rmoq + ustiga", 'pv-day'],
  ['go out', 'went out', 'gone out', "ko'chaga chiqmoq", 'bormoq + tashqariga', 'pv-day'],
  ['come in', 'came in', 'come in', 'ichkariga kirmoq', 'kelmoq + ichkariga', 'pv-day'],
  ['sit down', 'sat down', 'sat down', "o'tirmoq", "o'tirmoq + pastga", 'pv-day'],
  ['eat out', 'ate out', 'eaten out', 'tashqarida ovqatlanmoq', 'yemoq + tashqarida', 'pv-day'],
  ['hang out', 'hung out', 'hung out', "(do'stlar bilan) vaqt o'tkazmoq", 'osmoq + tashqarida', 'pv-day'],
  ['work out', 'worked out', 'worked out', "sport bilan shug'ullanmoq", 'ishlamoq + tashqariga', 'pv-day'],
  ['take up', 'took up', 'taken up', '(yangi mashg\'ulotni) boshlamoq', 'olmoq + yuqoriga', 'pv-day'],
  // Uy va texnika
  ['turn on', 'turned on', 'turned on', 'yoqmoq', 'burmoq + ustiga', 'pv-home'],
  ['turn off', 'turned off', 'turned off', "o'chirmoq", 'burmoq + ajratib', 'pv-home'],
  ['switch on', 'switched on', 'switched on', 'yoqmoq (tugma bilan)', "o'tkazmoq (tugmani) + ustiga", 'pv-home'],
  ['switch off', 'switched off', 'switched off', "o'chirmoq (tugma bilan)", "o'tkazmoq (tugmani) + ajratib", 'pv-home'],
  ['turn up', 'turned up', 'turned up', '(ovozni) balandlatmoq', 'burmoq + yuqoriga', 'pv-home'],
  ['turn down', 'turned down', 'turned down', 'rad etmoq; (ovozni) pasaytirmoq', 'burmoq + pastga', 'pv-home'],
  ['clean up', 'cleaned up', 'cleaned up', "yig'ishtirmoq", 'tozalamoq + yuqoriga', 'pv-home'],
  ['pick up', 'picked up', 'picked up', "ko'tarmoq, olib kelmoq", 'termoq + yuqoriga', 'pv-home'],
  ['throw away', 'threw away', 'thrown away', 'tashlab yubormoq', 'otmoq + uzoqqa', 'pv-home'],
  ['look for', 'looked for', 'looked for', 'qidirmoq', 'qaramoq + uchun', 'pv-home'],
  ['run out of', 'ran out of', 'run out of', 'tugab qolmoq', 'yugurmoq + tashqariga + -dan', 'pv-home'],
  ['set up', 'set up', 'set up', "o'rnatmoq, sozlamoq, tashkil qilmoq", "qo'ymoq + yuqoriga", 'pv-home'],
  ['break down', 'broke down', 'broken down', 'buzilib qolmoq', 'sindirmoq + pastga', 'pv-home'],
  // Yo'l va safar
  ['get on', 'got on', 'got on/gotten on', '(transportga) chiqmoq', 'olmoq + ustiga', 'pv-trip'],
  ['get off', 'got off', 'got off/gotten off', '(transportdan) tushmoq', 'olmoq + ajratib', 'pv-trip'],
  ['set off', 'set off', 'set off', "yo'lga chiqmoq", "qo'ymoq + ajratib", 'pv-trip'],
  ['slow down', 'slowed down', 'slowed down', 'sekinlashmoq', 'sekin + pastga', 'pv-trip'],
  ['come back', 'came back', 'come back', 'qaytib kelmoq', 'kelmoq + orqaga', 'pv-trip'],
  ['hold on', 'held on', 'held on', 'kutib turmoq; mahkam ushlamoq', 'ushlamoq + ustida', 'pv-trip'],
  ['check out', 'checked out', 'checked out', "ko'rib chiqmoq; (mehmonxonadan) chiqmoq", 'tekshirmoq + tashqariga', 'pv-trip'],
  // Reja va ish
  ['put off', 'put off', 'put off', 'keyinga qoldirmoq', "qo'ymoq + ajratib", 'pv-work'],
  ['call off', 'called off', 'called off', 'bekor qilmoq', 'chaqirmoq + ajratib', 'pv-work'],
  ['find out', 'found out', 'found out', 'bilib olmoq', 'topmoq + tashqariga', 'pv-work'],
  ['figure out', 'figured out', 'figured out', 'tushunib yetmoq, yechimini topmoq', 'hisoblamoq + tashqariga', 'pv-work'],
  ['go on', 'went on', 'gone on', 'davom etmoq', 'bormoq + ustida', 'pv-work'],
  ['carry on', 'carried on', 'carried on', 'davom ettirmoq', "ko'tarmoq + ustida", 'pv-work'],
  ['sort out', 'sorted out', 'sorted out', 'hal qilmoq, tartibga solmoq', 'saralamoq + tashqariga', 'pv-work'],
  ['write down', 'wrote down', 'written down', 'yozib olmoq', 'yozmoq + pastga', 'pv-work'],
  ['look up', 'looked up', 'looked up', "(lug'atdan) qidirib topmoq", 'qaramoq + yuqoriga', 'pv-work'],
  ['make up', 'made up', 'made up', "o'ylab topmoq, to'qimoq", 'qilmoq + yuqoriga', 'pv-work'],
  ['point out', 'pointed out', 'pointed out', "ko'rsatib o'tmoq", "ko'rsatmoq + tashqariga", 'pv-work'],
  ['call back', 'called back', 'called back', "qayta qo'ng'iroq qilmoq", 'chaqirmoq + orqaga', 'pv-work'],
  // Odamlar va his-tuyg'ular
  ['give up', 'gave up', 'given up', "voz kechmoq, tashlamoq; taslim bo'lmoq", 'bermoq + yuqoriga', 'pv-people'],
  ['grow up', 'grew up', 'grown up', "katta bo'lmoq, voyaga yetmoq", "o'smoq + yuqoriga", 'pv-people'],
  ['calm down', 'calmed down', 'calmed down', 'tinchlanmoq', 'tinch + pastga', 'pv-people'],
  ['look after', 'looked after', 'looked after', "qaramoq, g'amxo'rlik qilmoq", 'qaramoq + ortidan', 'pv-people'],
  ['show up', 'showed up', 'shown up/showed up', 'kelmoq, paydo bo\'lmoq', "ko'rsatmoq + yuqoriga", 'pv-people'],
  ['show off', 'showed off', 'shown off/showed off', "maqtanmoq, ko'z-ko'z qilmoq", "ko'rsatmoq + ajratib", 'pv-people'],
  ['run away', 'ran away', 'run away', 'qochib ketmoq', 'yugurmoq + uzoqqa', 'pv-people'],
  ['give back', 'gave back', 'given back', 'qaytarib bermoq', 'bermoq + orqaga', 'pv-people'],
  ['get over', 'got over', 'got over/gotten over', "tuzalmoq, o'ziga kelmoq", 'olmoq + ustidan', 'pv-people'],
  ['look forward to', 'looked forward to', 'looked forward to', 'intiqlik bilan kutmoq', 'qaramoq + oldinga + -ga', 'pv-people'],
];

/**
 * Har iboraga 3 ta gap: hozir (asos shakl) / o'tgan / III shakl (have/has bilan).
 * Ibora *yulduzcha* bilan belgilangan va gapda yaxlit turadi (mashqda kichik so'z bo'sh qoldiriladi).
 */
export const PV_EXAMPLES: Record<string, [string, string][]> = {
  'get up': [
    ['I *get up* at seven every day.', 'Men har kuni soat yettida turaman.'],
    ['She *got up* late this morning.', 'U bugun ertalab kech turdi.'],
    ['The children have just *got up*.', 'Bolalar hozirgina turishdi.'],
  ],
  'wake up': [
    ['I usually *wake up* before my alarm.', "Men odatda budilnik jiringlamasdan oldin uyg'onaman."],
    ['He *woke up* in the middle of the night.', "U yarim tunda uyg'onib ketdi."],
    ['The baby has just *woken up*.', "Chaqaloq hozirgina uyg'ondi."],
  ],
  'give up': [
    ["Don't *give up*!", "Taslim bo'lmang!"],
    ['He *gave up* smoking last year.', "U o'tgan yili chekishni tashladi."],
    ['She has never *given up* on her dream.', 'U hech qachon orzusidan voz kechmagan.'],
  ],
  'grow up': [
    ['Children *grow up* so fast.', "Bolalar juda tez katta bo'lishadi."],
    ['I *grew up* in Samarkand.', "Men Samarqandda katta bo'lganman."],
    ['Your son has *grown up* a lot!', "O'g'lingiz ancha katta bo'lib qolibdi!"],
  ],
  'pick up': [
    ['Can you *pick up* the kids from school?', 'Bolalarni maktabdan olib kela olasizmi?'],
    ['She *picked up* the phone.', "U telefonni ko'tardi."],
    ['Dad has already *picked up* the tickets.', 'Dadam chiptalarni allaqachon olib keldi.'],
  ],
  'look up': [
    ['*Look up* new words in a dictionary.', "Yangi so'zlarni lug'atdan qidiring."],
    ['I *looked up* his number online.', 'Men uning raqamini internetdan qidirib topdim.'],
    ['Have you *looked up* the train times?', "Poyezd jadvalini qidirib ko'rdingizmi?"],
  ],
  'turn up': [
    ['Please *turn up* the music.', 'Iltimos, musiqani balandroq qiling.'],
    ['He *turned up* the volume.', 'U ovozni balandlatdi.'],
    ['Who has *turned up* the heating?', 'Isitkichni kim kuchaytirdi?'],
  ],
  'set up': [
    ['We want to *set up* a small business.', 'Biz kichik biznes ochmoqchimiz.'],
    ['They *set up* the tent near the river.', "Ular chodirni daryo yonida o'rnatishdi."],
    ['I have *set up* my new phone.', 'Men yangi telefonimni sozlab oldim.'],
  ],
  'make up': [
    ['Kids often *make up* stories.', "Bolalar ko'pincha hikoya to'qishadi."],
    ['He *made up* an excuse.', "U bahona to'qib chiqardi."],
    ['I think she has *made up* the whole story.', "Menimcha, u butun voqeani o'ylab topgan."],
  ],
  'take up': [
    ['I want to *take up* swimming.', "Men suzish bilan shug'ullanishni boshlamoqchiman."],
    ['She *took up* the guitar at twelve.', "U o'n ikki yoshida gitara chalishni boshladi."],
    ['My father has *taken up* running.', "Dadam yugurish bilan shug'ullana boshladi."],
  ],
  'clean up': [
    ['Please *clean up* your room.', "Iltimos, xonangizni yig'ishtiring."],
    ['We *cleaned up* after the party.', "Ziyofatdan keyin hammayoqni yig'ishtirdik."],
    ['Have you *cleaned up* the kitchen?', "Oshxonani yig'ishtirdingizmi?"],
  ],
  'show up': [
    ["Don't *show up* late tomorrow.", 'Ertaga kechikib kelmang.'],
    ['Only five people *showed up*.', 'Faqat besh kishi keldi.'],
    ['Has the teacher *shown up* yet?', "O'qituvchi keldimi?"],
  ],
  'turn off': [
    ['Please *turn off* the lights.', "Iltimos, chiroqlarni o'chiring."],
    ['I *turned off* my phone.', "Men telefonimni o'chirdim."],
    ['Have you *turned off* the oven?', "Pechni o'chirdingizmi?"],
  ],
  'take off': [
    ['*Take off* your shoes, please.', 'Iltimos, poyabzalingizni yeching.'],
    ['The plane *took off* on time.', "Samolyot o'z vaqtida havoga ko'tarildi."],
    ['He has *taken off* his jacket.', 'U kurtkasini yechdi.'],
  ],
  'get off': [
    ['We *get off* at the next stop.', 'Biz keyingi bekatda tushamiz.'],
    ['She *got off* the bus.', 'U avtobusdan tushdi.'],
    ['Have they *got off* the train?', 'Ular poyezddan tushishdimi?'],
  ],
  'put off': [
    ["Don't *put off* your homework.", 'Uy vazifangizni keyinga qoldirmang.'],
    ['They *put off* the meeting until Friday.', "Ular yig'ilishni jumagacha qoldirishdi."],
    ['They have *put off* the trip until next month.', 'Ular safarni kelasi oygacha qoldirishdi.'],
  ],
  'call off': [
    ['We may *call off* the trip.', 'Biz sayohatni bekor qilishimiz mumkin.'],
    ['They *called off* the match because of the rain.', "Yomg'ir sabab o'yinni bekor qilishdi."],
    ['The school has *called off* classes today.', 'Maktab bugungi darslarni bekor qildi.'],
  ],
  'set off': [
    ["Let's *set off* early tomorrow.", "Ertaga erta yo'lga chiqaylik."],
    ['They *set off* at dawn.', "Ular tong otganda yo'lga chiqishdi."],
    ['Have they *set off* yet?', "Ular yo'lga chiqishdimi?"],
  ],
  'switch off': [
    ['*Switch off* the TV before bed.', "Uxlashdan oldin televizorni o'chiring."],
    ['He *switched off* the engine.', "U dvigatelni o'chirdi."],
    ['I have *switched off* the lamp.', "Men chiroqni o'chirib qo'ydim."],
  ],
  'show off': [
    ["Don't *show off*!", 'Maqtanmang!'],
    ['He *showed off* his new car.', "U yangi mashinasini ko'z-ko'z qildi."],
    ['She has *shown off* her ring to everyone.', "U uzugini hammaga ko'z-ko'z qilib chiqdi."],
  ],
  'turn on': [
    ['*Turn on* the light, please.', 'Iltimos, chiroqni yoqing.'],
    ['She *turned on* the radio.', 'U radioni yoqdi.'],
    ['Who has *turned on* the TV?', 'Televizorni kim yoqdi?'],
  ],
  'put on': [
    ["*Put on* your coat — it's cold.", 'Paltongizni kiying — sovuq.'],
    ['He *put on* his glasses.', "U ko'zoynagini taqdi."],
    ['I have *put on* a warm sweater.', 'Men issiq sviter kiydim.'],
  ],
  'go on': [
    ['Please *go on*.', 'Iltimos, davom eting.'],
    ['The party *went on* until midnight.', 'Ziyofat yarim tungacha davom etdi.'],
    ['This noise has *gone on* for hours.', 'Bu shovqin soatlab davom etyapti.'],
  ],
  'get on': [
    ['We *get on* the bus here.', 'Biz avtobusga shu yerda chiqamiz.'],
    ['She *got on* the train in Tashkent.', 'U poyezdga Toshkentda chiqdi.'],
    ['Have all the passengers *got on*?', 'Hamma yo\'lovchilar chiqdimi?'],
  ],
  'carry on': [
    ['*Carry on* reading, please.', "Iltimos, o'qishda davom eting."],
    ['They *carried on* working until midnight.', 'Ular yarim tungacha ishlashda davom etishdi.'],
    ['We have *carried on* the family tradition.', "Biz oilaviy an'anani davom ettirdik."],
  ],
  'try on': [
    ['Can I *try on* these jeans?', "Bu jinsi shimni kiyib ko'rsam bo'ladimi?"],
    ['She *tried on* five dresses.', "U beshta ko'ylakni kiyib ko'rdi."],
    ['Have you *tried on* the shoes?', "Poyabzalni kiyib ko'rdingizmi?"],
  ],
  'hold on': [
    ["*Hold on*, I'll be right back.", 'Kutib turing, hozir qaytaman.'],
    ['She *held on* to the rope.', 'U arqonni mahkam ushlab turdi.'],
    ['I have *held on* to the rope the whole time.', 'Men butun vaqt arqonni mahkam ushlab turdim.'],
  ],
  'switch on': [
    ['*Switch on* the computer.', 'Kompyuterni yoqing.'],
    ['He *switched on* the kettle.', 'U choynakni yoqdi.'],
    ['Have you *switched on* the heating?', 'Isitkichni yoqdingizmi?'],
  ],
  'find out': [
    ['I want to *find out* the truth.', 'Men haqiqatni bilib olmoqchiman.'],
    ['She *found out* about the party.', 'U ziyofat haqida bilib qoldi.'],
    ['Have you *found out* his name?', 'Uning ismini bilib oldingizmi?'],
  ],
  'go out': [
    ["Let's *go out* tonight.", "Bugun kechqurun ko'chaga chiqaylik."],
    ['We *went out* for dinner.', 'Biz kechki ovqatga chiqdik.'],
    ['She has *gone out* with friends.', "U do'stlari bilan ko'chaga chiqib ketgan."],
  ],
  'run out of': [
    ['We often *run out of* milk.', 'Bizda tez-tez sut tugab qoladi.'],
    ['The car *ran out of* petrol.', 'Mashinaning benzini tugab qoldi.'],
    ['I have *run out of* money.', 'Pulim tugab qoldi.'],
  ],
  'work out': [
    ['I *work out* at the gym.', "Men sport zalida shug'ullanaman."],
    ['He *worked out* every morning.', "U har kuni ertalab shug'ullanardi."],
    ['I have *worked out* three times this week.', "Bu hafta uch marta shug'ullandim."],
  ],
  'figure out': [
    ["I can't *figure out* this problem.", 'Men bu masalani yecha olmayapman.'],
    ['She finally *figured out* the answer.', 'U nihoyat javobni topdi.'],
    ['Have you *figured out* how it works?', 'Qanday ishlashini tushundingizmi?'],
  ],
  'eat out': [
    ['We *eat out* on Fridays.', 'Biz juma kunlari tashqarida ovqatlanamiz.'],
    ['They *ate out* last night.', 'Ular kecha kechqurun restoranda ovqatlanishdi.'],
    ["We haven't *eaten out* for months.", 'Bir necha oydan beri tashqarida ovqatlanmadik.'],
  ],
  'check out': [
    ['*Check out* this video!', "Bu videoni ko'ring!"],
    ['We *checked out* of the hotel at noon.', 'Biz mehmonxonadan tushda chiqdik.'],
    ['Have you *checked out* the new café?', "Yangi kafeni ko'rdingizmi?"],
  ],
  'sort out': [
    ["Let's *sort out* this problem.", 'Keling, bu muammoni hal qilaylik.'],
    ['He *sorted out* his papers.', "U qog'ozlarini tartibga soldi."],
    ['Have you *sorted out* your visa?', 'Vizangiz masalasini hal qildingizmi?'],
  ],
  'hang out': [
    ['I like to *hang out* with my friends.', "Do'stlarim bilan vaqt o'tkazishni yaxshi ko'raman."],
    ['We *hung out* at the park.', "Biz bog'da vaqt o'tkazdik."],
    ['They have *hung out* together all summer.', "Ular yoz bo'yi birga vaqt o'tkazib kelishmoqda."],
  ],
  'point out': [
    ['Can you *point out* my mistakes?', "Xatolarimni ko'rsatib bera olasizmi?"],
    ['The teacher *pointed out* a problem.', "O'qituvchi bir muammoga e'tibor qaratdi."],
    ['She has *pointed out* the main idea.', "U asosiy fikrni ko'rsatib o'tdi."],
  ],
  'sit down': [
    ['Please *sit down*.', "Iltimos, o'tiring."],
    ['She *sat down* next to me.', "U yonimga o'tirdi."],
    ['Everyone has *sat down*.', "Hamma o'tirdi."],
  ],
  'slow down': [
    ["*Slow down*, you're driving too fast!", 'Sekinroq, juda tez haydayapsiz!'],
    ['The car *slowed down* at the corner.', 'Mashina burilishda sekinlashdi.'],
    ['Traffic has *slowed down*.', "Yo'lda harakat sekinlashdi."],
  ],
  'turn down': [
    ['Please *turn down* the TV.', 'Iltimos, televizor ovozini pasaytiring.'],
    ['She *turned down* the job offer.', 'U ish taklifini rad etdi.'],
    ['They have *turned down* our idea.', "Ular g'oyamizni rad etishdi."],
  ],
  'calm down': [
    ['*Calm down*, everything is fine.', 'Tinchlaning, hammasi joyida.'],
    ['The baby finally *calmed down*.', 'Chaqaloq nihoyat tinchlandi.'],
    ['Has he *calmed down* now?', 'U endi tinchlandimi?'],
  ],
  'write down': [
    ['*Write down* this number.', 'Bu raqamni yozib oling.'],
    ['I *wrote down* her address.', 'Men uning manzilini yozib oldim.'],
    ["Have you *written down* the new words?", "Yangi so'zlarni yozib oldingizmi?"],
  ],
  'break down': [
    ['Old cars often *break down*.', 'Eski mashinalar tez-tez buzilib qoladi.'],
    ['Our car *broke down* on the way.', "Mashinamiz yo'lda buzilib qoldi."],
    ['The lift has *broken down* again.', 'Lift yana buzilib qoldi.'],
  ],
  'look for': [
    ['Can you help me *look for* my keys?', 'Kalitlarimni qidirishga yordam berasizmi?'],
    ['She *looked for* her phone everywhere.', 'U telefonini hamma joydan qidirdi.'],
    ['I have *looked for* my keys everywhere.', 'Kalitlarimni hamma joydan qidirdim.'],
  ],
  'look after': [
    ['Who will *look after* the children?', 'Bolalarga kim qaraydi?'],
    ['My grandma *looked after* me when I was small.', 'Kichikligimda buvim menga qarardi.'],
    ['She has *looked after* her mother for years.', 'U yillardan beri onasiga qarab kelmoqda.'],
  ],
  'run away': [
    ["Don't *run away*!", 'Qochib ketmang!'],
    ['The dog *ran away* from home.', 'It uydan qochib ketdi.'],
    ['Our cat has *run away* again.', 'Mushugimiz yana qochib ketdi.'],
  ],
  'come back': [
    ['*Come back* soon!', 'Tezroq qaytib keling!'],
    ['He *came back* from London yesterday.', 'U kecha Londondan qaytib keldi.'],
    ['Has she *come back* yet?', 'U qaytib keldimi?'],
  ],
  'call back': [
    ['I will *call back* later.', "Keyinroq qayta qo'ng'iroq qilaman."],
    ['She *called back* in the evening.', "U kechqurun qayta qo'ng'iroq qildi."],
    ['Has the doctor *called back*?', "Shifokor qayta qo'ng'iroq qildimi?"],
  ],
  'give back': [
    ['Please *give back* my pen.', 'Iltimos, qalamimni qaytarib bering.'],
    ['He *gave back* the money.', 'U pulni qaytarib berdi.'],
    ['Have you *given back* the book?', 'Kitobni qaytarib berdingizmi?'],
  ],
  'come in': [
    ['*Come in* and sit down.', "Kiring, o'tiring."],
    ['She *came in* without knocking.', 'U eshikni taqillatmasdan kirdi.'],
    ['The guests have *come in*.', 'Mehmonlar kirib kelishdi.'],
  ],
  'get over': [
    ['It takes time to *get over* a cold.', 'Shamollashdan tuzalish uchun vaqt kerak.'],
    ['She quickly *got over* the flu.', 'U grippdan tez tuzaldi.'],
    ["He hasn't *got over* the news yet.", "U bu xabardan hali o'ziga kelmadi."],
  ],
  'throw away': [
    ["Don't *throw away* old books.", 'Eski kitoblarni tashlab yubormang.'],
    ['I *threw away* my old shoes.', 'Men eski poyabzalimni tashlab yubordim.'],
    ['Have you *thrown away* the box?', 'Qutini tashlab yubordingizmi?'],
  ],
  'look forward to': [
    ['I *look forward to* your answer.', 'Javobingizni intiqlik bilan kutaman.'],
    ['We *looked forward to* the holidays.', "Biz ta'tilni intiqlik bilan kutdik."],
    ['I have *looked forward to* this day all year.', 'Men bu kunni butun yil intiqlik bilan kutdim.'],
  ],
};

/**
 * «Adashtirmang»: teskarisi (opp), o'xshashi (sim) va ma'nosi boshqa, lekin chalkashtiriladigani (diff).
 * Faqat ro'yxatdagi iboralar (54 tasidan).
 */
/** Mashqda chalg'ituvchi bo'lmasligi kerak bo'lgan kichik so'zlar (shu gapga ham to'g'ri kelib qoladi): throw out = throw away */
export const PV_NOT: Record<string, string[]> = {
  'throw away': ['out'],
  'come in': ['over'],
  'put on': ['down'],
  'give back': ['out', 'up'],
  'get up': ['in'],
  'go on': ['out'],
};

export const PV_REL: Record<string, ['opp' | 'sim' | 'diff', string][]> = {
  'get up': [['diff', 'wake up']],
  'wake up': [['diff', 'get up']],
  'put on': [['opp', 'take off'], ['diff', 'try on'], ['diff', 'put off']],
  'take off': [['opp', 'put on'], ['diff', 'take up']],
  'try on': [['diff', 'put on']],
  'go out': [['opp', 'come in'], ['diff', 'eat out'], ['diff', 'go on']],
  'come back': [['diff', 'give back'], ['diff', 'call back']],
  'come in': [['opp', 'go out']],
  'eat out': [['diff', 'go out']],
  'hang out': [['diff', 'go out']],
  'work out': [['diff', 'figure out']],
  'turn on': [['opp', 'turn off'], ['sim', 'switch on'], ['diff', 'turn up']],
  'turn off': [['opp', 'turn on'], ['sim', 'switch off'], ['diff', 'turn down']],
  'switch on': [['opp', 'switch off'], ['sim', 'turn on']],
  'switch off': [['opp', 'switch on'], ['sim', 'turn off']],
  'turn up': [['opp', 'turn down'], ['diff', 'turn on']],
  'turn down': [['opp', 'turn up'], ['diff', 'turn off']],
  'pick up': [['diff', 'throw away']],
  'throw away': [['diff', 'pick up']],
  'set up': [['diff', 'set off']],
  'get on': [['opp', 'get off']],
  'get off': [['opp', 'get on']],
  'set off': [['diff', 'set up']],
  'slow down': [['diff', 'calm down']],
  'go on': [['sim', 'carry on'], ['diff', 'go out']],
  'carry on': [['sim', 'go on']],
  'look for': [['diff', 'look after'], ['diff', 'look up']],
  'run away': [['diff', 'run out of']],
  'put off': [['diff', 'call off'], ['diff', 'put on']],
  'call off': [['diff', 'put off'], ['diff', 'call back']],
  'find out': [['sim', 'figure out']],
  'figure out': [['sim', 'find out'], ['diff', 'work out']],
  'sort out': [['sim', 'figure out']],
  'look up': [['diff', 'look for'], ['diff', 'look after']],
  'take up': [['opp', 'give up'], ['diff', 'take off']],
  'run out of': [['diff', 'run away']],
  'call back': [['diff', 'come back'], ['diff', 'call off']],
  'give up': [['opp', 'take up'], ['diff', 'give back']],
  'calm down': [['diff', 'slow down']],
  'look after': [['diff', 'look for'], ['diff', 'look up']],
  'show up': [['diff', 'show off']],
  'show off': [['diff', 'show up']],
  'give back': [['diff', 'give up']],
  'get over': [['diff', 'get on']],
};

/** Kichik so'zning umumiy ma'nosi (xato bo'lganda ko'rsatiladi) */
export const PARTICLE_RULE: Record<string, string> = {
  up: "up ko'pincha «yuqoriga» yoki «oxirigacha, butunlay» ma'nosini beradi.",
  off: "off ko'pincha «o'chirish», «ajralish» yoki «ketish» ma'nosini beradi.",
  on: "on ko'pincha «yoqish», «kiyish» yoki «davom etish» ma'nosini beradi.",
  out: "out ko'pincha «tashqariga», «topib olish» yoki «tugash» ma'nosini beradi.",
  'out of': "out of — «ichidan tashqariga» yoki «tugab qolish».",
  down: "down ko'pincha «pastga» yoki «kamaytirish, to'xtatish» ma'nosini beradi.",
  back: "back — «orqaga, qaytarib».",
  away: "away — «uzoqqa, nari».",
  in: "in — «ichkariga».",
  over: "over — «ustidan oshib, tugatib».",
  for: "Kichik so'z ma'noni butunlay o'zgartiradi: look for — qidirmoq, look after — qaramoq.",
  after: "Kichik so'z ma'noni butunlay o'zgartiradi: look after — qaramoq, look for — qidirmoq.",
  'forward to': "look forward to dan keyin ot yoki -ing shakli keladi: I look forward to the holidays / to seeing you.",
};
