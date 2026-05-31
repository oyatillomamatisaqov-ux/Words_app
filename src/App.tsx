import { useState, useEffect, useCallback } from 'react';
import { 
  auth, db 
} from './firebase';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User
} from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  addDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  limit, 
  serverTimestamp
} from 'firebase/firestore';
import { 
  BookOpen, 
  TestTube, 
  List, 
  Settings, 
  LogOut, 
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Shuffle,
  CheckCircle,
  XCircle,
  Headphones,
} from 'lucide-react';
import { LesenList, LesenDetail } from './components/Lesen';
import { HörenList, HörenDetail } from './components/Hören';
import type { Lesson, AudioTrack } from './types';

const TELEGRAM_BOT_TOKEN = "8839178681:AAH4Onz40E5TSOJ9y2GR88xxvVfEk_k3TWQ";
const googleProvider = new GoogleAuthProvider();

interface VocabItem {
  de: string;
  uz: string;
  l: number;
  custom?: boolean;
  id?: string;
}

interface Session {
  id: string;
  userName: string;
  userEmail: string;
  type: string;
  lektion: string;
  correct: number;
  total: number;
  percent: number;
  timestamp: any;
}

const baseVocab: VocabItem[] = [
  {de:"erkennen",uz:"tanimoq",l:1},{de:"lächeln",uz:"tabassum qilmoq",l:1},
  {de:"winken",uz:"qo'l silkitmoq",l:1},{de:"bekannt",uz:"taniqli, mashhur",l:1},
  {de:"unbekannt",uz:"noma'lum",l:1},{de:"grüßen",uz:"salomlashmoq",l:1},
  {de:"als ob",uz:"go'yo, xuddi",l:1},{de:"wie wenn",uz:"go'yo",l:1},
  {de:"begrüßen",uz:"kutib olmoq",l:1},{de:"vorstellen",uz:"tasavvur qilmoq",l:1},
  {de:"die Vergangenheit",uz:"o'tmish",l:1},{de:"die Gegenwart",uz:"hozirgi zamon",l:1},
  {de:"die Zukunft",uz:"kelajak",l:1},{de:"die Geburt",uz:"tug'ilish",l:1},
  {de:"die Kindheit",uz:"bolalik",l:1},{de:"die Schulzeit",uz:"maktab vaqti",l:1},
  {de:"die Jugend",uz:"yoshlik",l:1},{de:"die Erwachsene",uz:"katta yoshli ayol",l:1},
  {de:"der Erwachsene",uz:"katta yoshli erkak",l:1},{de:"das Alter",uz:"yosh, qarilik",l:1},
  {de:"die Erinnerung",uz:"xotira",l:1},{de:"das Gefühl",uz:"his tuyg'u",l:1},
  {de:"der Geruch",uz:"hid",l:1},{de:"wecken",uz:"uyg'otmoq",l:1},
  {de:"die Realität",uz:"haqiqat, reallik",l:1},{de:"verbinden",uz:"bog'lamoq",l:1},
  {de:"bestätigen",uz:"tasdiqlamoq",l:1},{de:"die Fantasie",uz:"fantaziya",l:1},
  {de:"täglich",uz:"har kuni",l:1},{de:"der Direktor",uz:"direktor erkak",l:1},
  {de:"ernst nehmen",uz:"jiddiy qabul qilmoq",l:2},{de:"der Zweifel",uz:"shubha",l:2},
  {de:"bewundern",uz:"hayratlanmoq",l:2},{de:"das Geheimnis",uz:"sir",l:2},
  {de:"der Freund",uz:"do'st",l:2},{de:"die Freundschaft",uz:"do'stlik",l:2},
  {de:"die Beziehung",uz:"munosabat",l:2},{de:"das Vertrauen",uz:"ishonch",l:2},
  {de:"die Liebe",uz:"sevgi",l:2},{de:"die Entscheidung",uz:"qaror",l:2},
  {de:"darum",uz:"shu sababli",l:2},{de:"daher",uz:"shuning uchun",l:2},
  {de:"deswegen",uz:"shu tufayli",l:2},{de:"die Wahrheit",uz:"haqiqat",l:2},
  {de:"spüren",uz:"his qilmoq",l:2},{de:"intensiv",uz:"kuchli",l:2},
  {de:"virtuell",uz:"virtual",l:2},{de:"dauernd",uz:"doimiy",l:2},
  {de:"umgehen",uz:"muomala qilmoq",l:3},{de:"teamfähig",uz:"jamoada ishlay oladigan",l:3},
  {de:"pünktlich",uz:"o'z vaqtida",l:3},{de:"zuverlässig",uz:"ishonchli",l:3},
  {de:"fleißig",uz:"tirishqoq, mehnatkash",l:3},{de:"aufmerksam",uz:"e'tiborli",l:3},
  {de:"geduldig",uz:"sabrli",l:3},{de:"kreativ",uz:"ijodkor",l:3},
  {de:"die Stärke",uz:"kuch, qudrat",l:3},{de:"das Selbstvertrauen",uz:"o'ziga ishonch",l:3},
  {de:"vereinbaren",uz:"kelishmoq",l:3},{de:"die Fähigkeit",uz:"qobiliyat",l:3},
  {de:"die Neuigkeit",uz:"yangilik",l:3},{de:"die Eigenschaft",uz:"xususiyat",l:3},
  {de:"die Perspektive",uz:"nuqtai nazar",l:3},{de:"gründlich",uz:"puxta",l:3},
  {de:"offen",uz:"ochiq, samimiy",l:3},{de:"hilfsbereit",uz:"yordamga tayyor",l:3},
  {de:"zu Hause",uz:"uyda",l:4},{de:"das Geschäft",uz:"do'kon (biznes)",l:4},
  {de:"die Möbel",uz:"mebel",l:4},{de:"schön",uz:"chiroyli",l:4},
  {de:"teuer",uz:"qimmat",l:4},{de:"günstig",uz:"arzon",l:4},
  {de:"das Bett",uz:"krovat",l:4},{de:"die Lampe",uz:"chiroq",l:4},
  {de:"der Sessel",uz:"kreslo",l:4},{de:"das Sofa",uz:"divan",l:4},
  {de:"der Tisch",uz:"stol",l:4},{de:"der Schrank",uz:"shkaf",l:4},
  {de:"der Teppich",uz:"gilam",l:4},{de:"das Regal",uz:"javon",l:4},
  {de:"der Spiegel",uz:"oyna",l:4},{de:"modern",uz:"zamonaviy",l:4},
  {de:"das Hotel",uz:"mehmonxona",l:4},{de:"das Zimmer",uz:"xona",l:4},
  {de:"die Einrichtung",uz:"jihozlash",l:5},{de:"die Gemeinschaft",uz:"jamoa",l:5},
  {de:"die Bibliothek",uz:"kutubxona",l:5},{de:"die Landwirtschaft",uz:"qishloq xo'jaligi",l:5},
  {de:"die Werkstatt",uz:"ustaxona",l:5},{de:"aufwachsen",uz:"o'smoq",l:5},
  {de:"die Diskussion",uz:"muhokama",l:5},{de:"das Missverständnis",uz:"tushunmovchilik",l:5},
  {de:"die Unterkunft",uz:"turar joy",l:5},{de:"alternativ",uz:"alternativ",l:5},
  {de:"biologisch",uz:"biologik",l:5},{de:"der Fahrplan",uz:"yo'l jadvali",l:5},
  {de:"die Vorstellung",uz:"tasavvur",l:5},{de:"der Besuch",uz:"tashrif",l:5},
  {de:"live",uz:"jonli",l:6},{de:"aufgeregt",uz:"hayajonlangan",l:6},
  {de:"der Mut",uz:"jasorat",l:6},{de:"freiberuflich arbeiten",uz:"erkin kasbda ishlamoq",l:6},
  {de:"ein Risiko eingehen",uz:"xavfga qo'l urmoq",l:6},
  {de:"Erfahrungen sammeln",uz:"tajriba to'plamoq",l:6},
  {de:"eine Idee umsetzen",uz:"g'oyani amalga oshirmoq",l:6},
  {de:"einen Traum verwirklichen",uz:"orzuni amalga oshirmoq",l:6},
  {de:"die Wissenschaft",uz:"ilm-fan",l:6},{de:"obwohl",uz:"garchi",l:6},
  {de:"unabhängig",uz:"mustaqil",l:6},{de:"die Sicherheit",uz:"xavfsizlik",l:6},
  {de:"das Gefängnis",uz:"qamoqxona",l:6},{de:"bewerten",uz:"baholamoq",l:6},
  {de:"die Tätigkeit",uz:"faoliyat",l:6},{de:"aufgeben",uz:"taslim bo'lmoq",l:6},
  {de:"begegnen",uz:"duch kelmoq",l:6},{de:"die Hauptstadt",uz:"poytaxt",l:6},
  {de:"beunruhigt sein",uz:"bezovta bo'lmoq",l:7},{de:"die Erholung",uz:"dam olish",l:7},
  {de:"verreisen",uz:"sayohatga chiqmoq",l:7},{de:"die Sehenswürdigkeit",uz:"diqqatga sazovor joy",l:7},
  {de:"die Übernachtung",uz:"tunab qolish",l:7},{de:"der Reiseführer",uz:"yo'l ko'rsatuvchi",l:7},
  {de:"das Souvenir",uz:"esdalik sovg'a",l:7},{de:"die Touristin",uz:"ayol sayyoh",l:7},
  {de:"der Tourist",uz:"erkak sayyoh",l:7},{de:"das Abenteuer",uz:"sarguzasht",l:7},
  {de:"wahnsinnig",uz:"aqldan ozgancha",l:7},{de:"enttäuschend",uz:"umidsizlikka olib keluvchi",l:7},
  {de:"zentral",uz:"markaziy",l:7},{de:"die Lage",uz:"joylashuv",l:7},{de:"und zwar",uz:"ya'ni",l:7},
  {de:"erwachsen",uz:"voyaga yetmoq",l:7},{de:"wohlfühlen",uz:"o'zini yaxshi his qilmoq",l:7},
  {de:"entfernt",uz:"uzoq, olis",l:7},
  {de:"handeln",uz:"harakat qilmoq",l:8},{de:"die Ansicht",uz:"qarash, fikr",l:8},
  {de:"das Jahrzehnt",uz:"o'n yillik",l:8},{de:"das System",uz:"tizim",l:8},
  {de:"der Bürger",uz:"erkak fuqarosi",l:8},{de:"das Gesetz",uz:"qonun",l:8},
  {de:"die Politik",uz:"siyosat",l:8},{de:"der Staat",uz:"davlat",l:8},
  {de:"die Gesellschaft",uz:"jamiyat",l:8},{de:"die Pflicht",uz:"majburiyat",l:8},
  {de:"freiwillig",uz:"ixtiyoriy",l:8},{de:"sozial",uz:"ijtimoiy",l:8},
  {de:"auffordern",uz:"taklif qilmoq",l:8},{de:"die Rede",uz:"nutq",l:8},
  {de:"unterbrechen",uz:"to'xtatmoq",l:8},{de:"das Abitur",uz:"o'rta maktab imtihoni",l:8},
  {de:"der Bürgermeister",uz:"erkak hokim",l:8},
  {de:"die Form",uz:"shakl",l:9},{de:"der Fortschritt",uz:"taraqqiyot",l:9},
  {de:"der Dialekt",uz:"lahja",l:9},{de:"die Schwierigkeit",uz:"qiyinchilik",l:9},
  {de:"mündlich",uz:"og'zaki",l:9},{de:"schriftlich",uz:"yozma",l:9},
  {de:"das Verständnis",uz:"tushuncha",l:9},{de:"die Prüfung",uz:"imtihon",l:9},
  {de:"das Semester",uz:"semestr",l:9},{de:"die Studiengebühr",uz:"o'quv haqi",l:9},
  {de:"die Vorlesung",uz:"ma'ruza",l:9},{de:"das Zertifikat",uz:"sertifikat",l:9},
  {de:"die Weiterbildung",uz:"malaka oshirish",l:9},{de:"die Grundlage",uz:"asos",l:9},
  {de:"die Fachhochschule",uz:"kasb-hunar oliy maktabi",l:9},
  {de:"der Abschluss",uz:"tamomlash",l:9},{de:"das Fach",uz:"fan",l:9},
  {de:"interkulturell",uz:"madaniyatlararo",l:9},
  {de:"abonnieren",uz:"obuna bo'lmoq",l:11},{de:"speichern",uz:"saqlamoq",l:11},
  {de:"herstellen",uz:"ishlab chiqarmoq",l:11},{de:"der Rabatt",uz:"chegirma",l:11},
  {de:"flach",uz:"tekis",l:11},{de:"dünn",uz:"yupqa",l:11},{de:"dick",uz:"qalin",l:11},
  {de:"leicht",uz:"yengil",l:11},{de:"schwer",uz:"og'ir",l:11},{de:"glatt",uz:"silliq",l:11},
  {de:"rau",uz:"qo'pol, dag'al",l:11},{de:"rund",uz:"dumaloq",l:11},
  {de:"eckig",uz:"burchakli",l:11},{de:"spitz",uz:"o'tkir",l:11},
  {de:"trocken",uz:"quruq",l:11},{de:"feucht",uz:"nam",l:11},
  {de:"weich",uz:"yumshoq",l:11},{de:"hart",uz:"qattiq",l:11},
  {de:"giftig",uz:"zaharli",l:11},{de:"recyceln",uz:"qayta ishlamoq",l:11},
  {de:"der Strom",uz:"elektr toki",l:11},{de:"der Vergleich",uz:"solishtirish",l:11},
  {de:"verschmutzen",uz:"ifloslantirmoq",l:11},
  {de:"künstlich",uz:"sun'iy",l:12},{de:"das Gericht",uz:"taom; sud",l:12},
  {de:"die Zutat",uz:"tarkibiy qism",l:12},{de:"das Mehl",uz:"un",l:12},
  {de:"die Karotte",uz:"sabzi",l:12},{de:"das Hühnchen",uz:"tovuq go'shti",l:12},
  {de:"die Zwiebel",uz:"piyoz",l:12},{de:"backen",uz:"pishirmoq",l:12},
  {de:"braten",uz:"qovurmoq",l:12},{de:"grillen",uz:"panjara ustida qovurmoq",l:12},
  {de:"kochen",uz:"pishirmoq",l:12},{de:"schneiden",uz:"kesmoq",l:12},
  {de:"schälen",uz:"po'stini archmoq",l:12},{de:"reiben",uz:"qirg'ichdan chiqarmoq",l:12},
  {de:"mixen",uz:"aralashtirmoq",l:12},{de:"übersetzen",uz:"tarjima qilmoq",l:12},
  {de:"die Kreativität",uz:"ijodkorlik",l:12},{de:"ausgeben",uz:"sarflamoq",l:12},
  {de:"die Bohne",uz:"loviya",l:12},{de:"enttäuscht",uz:"hafsalasi pir",l:12},
  {de:"streng",uz:"qattiq",l:12},
  {de:"das Vorurteil",uz:"xurofot",l:13},{de:"der Dreck",uz:"axloqsizlik, kir",l:13},
  {de:"angeblich",uz:"go'yo",l:13},{de:"der Feind",uz:"dushman",l:13},
  {de:"füttern",uz:"ozuqalantirmoq",l:13},{de:"jahrelang",uz:"yillar davomida",l:13},
  {de:"nähern sich",uz:"yaqinlashmoq",l:13},{de:"übertragen",uz:"o'tqazmoq",l:13},
  {de:"der Meister",uz:"usta erkak",l:13},{de:"die Meisterin",uz:"usta ayol",l:13},
  {de:"weder … noch",uz:"na … na",l:13},{de:"die Geschwindigkeit",uz:"tezlik",l:13},
  {de:"das Nest",uz:"uya",l:13},{de:"selbstverständlich",uz:"tabiiy",l:13},
  {de:"der Zweck",uz:"maqsad",l:13},{de:"der Versuch",uz:"urinish",l:13},
  {de:"das Muster",uz:"misol",l:13},{de:"das Wunder",uz:"mo'jiza",l:13},
  {de:"lebenslang",uz:"doimiy",l:13},{de:"das Verhältnis",uz:"munosabat",l:13},
  {de:"der Nachwuchs",uz:"kelajak avlod",l:13},
  {de:"sowohl … als auch",uz:"nafaqat … balki",l:13},
  {de:"die Entfernung",uz:"masofa",l:13},{de:"merken sich",uz:"eslab qolmoq",l:13},
  {de:"unterscheiden",uz:"farqlamoq",l:13},{de:"nützlich",uz:"foydali",l:13},
  {de:"dumm",uz:"ahmoq",l:13},{de:"faul",uz:"dangasa",l:13},
  {de:"frech",uz:"odobsiz",l:13},{de:"wild",uz:"yovvoyi",l:13},
  {de:"das Tier",uz:"hayvon",l:13},{de:"die Taube",uz:"kaptar",l:13},
  {de:"die Ratte",uz:"kalamush",l:13},{de:"die Spinne",uz:"o'rgimchak",l:13},
  {de:"die Eule",uz:"boyqush",l:13},{de:"der Tiger",uz:"yo'lbars",l:13},
  {de:"der Delfin",uz:"delfin",l:13},{de:"die Ziege",uz:"echki",l:13},
  {de:"der Hirsch",uz:"kiyik",l:13},{de:"der Fuchs",uz:"tulki",l:13},
  {de:"das Geschlecht",uz:"jins",l:14},{de:"divers",uz:"turli-tuman",l:14},
  {de:"akzeptieren",uz:"qabul qilmoq",l:14},
  {de:"bewerben sich",uz:"ariza bermoq",l:14},{de:"unheimlich",uz:"qo'rqinchli",l:14},
  {de:"die Bewerbung",uz:"ariza",l:14},{de:"das Anschreiben",uz:"yozma ariza",l:14},
  {de:"die Probezeit",uz:"sinov vaqti",l:14},{de:"die Stellenanzeige",uz:"ish e'loni",l:14},
  {de:"das Vorstellungsgespräch",uz:"suhbat",l:14},
  {de:"die Recherche",uz:"izlanish",l:14},{de:"die Unterlage",uz:"hujjatlar",l:14},
  {de:"der tabellarische Lebenslauf",uz:"rezyume",l:14},{de:"die Zusage",uz:"tasdiq",l:14},
  {de:"die Absage",uz:"rad qilish",l:14},{de:"das Verfahren",uz:"jarayon",l:14},
  {de:"allgemein",uz:"umumiy",l:14},{de:"abhängen von",uz:"bog'liq bo'lmoq",l:14},
  {de:"die Funktion",uz:"funksiya",l:14},{de:"geeignet",uz:"mos",l:14},
  {de:"hinweisen auf",uz:"ko'rsatmoq",l:14},{de:"die Nachfrage",uz:"talab",l:14},
  {de:"die Qualifikation",uz:"malaka",l:14},{de:"menschlich",uz:"insoniy",l:14},
  {de:"kämpfen",uz:"kurashmoq",l:14},
  {de:"merkwürdig",uz:"g'alati",l:15},{de:"der Titel",uz:"sarlavha",l:15},
  {de:"körperlich",uz:"jismoniy",l:15},{de:"humorvoll",uz:"hazil-mutoyibali",l:15},
  {de:"duschen sich",uz:"dush qabul qilmoq",l:15},{de:"die Darstellung",uz:"tasvir",l:15},
  {de:"der Darsteller",uz:"aktyor",l:15},{de:"die Darstellerin",uz:"aktrisa",l:15},
  {de:"der Gedanke",uz:"fikr",l:15},{de:"die Begründung",uz:"asos",l:15},
  {de:"die Entwicklung",uz:"rivojlanish",l:15},{de:"die Intelligenz",uz:"aql-zakovat",l:15},
  {de:"die Krise",uz:"inqiroz",l:15},{de:"der Streit",uz:"janjal",l:15},
  {de:"weinen",uz:"yig'lamoq",l:15},{de:"der Krieg",uz:"urush",l:15},
  {de:"jedoch",uz:"biroq",l:15},{de:"das Herzklopfen",uz:"yurak urishi",l:15},
  {de:"klopfen",uz:"taqillatmoq",l:15},{de:"der Zorn",uz:"g'azab",l:15},
  {de:"weise",uz:"dono",l:15},{de:"bemühen",uz:"harakat qilmoq",l:15},
  {de:"beeindrucken",uz:"ta'sir ko'rsatmoq",l:15},{de:"flirten",uz:"noz qilmoq",l:15},
  {de:"verlieben sich",uz:"sevib qolmoq",l:15},{de:"umarmen",uz:"quchoqlashmoq",l:15},
  {de:"küssen",uz:"o'pishmoq",l:15},{de:"lieb haben",uz:"yaxshi ko'rmoq",l:15},
  {de:"der Lebenspartner",uz:"hayot yo'ldoshi (erkak)",l:15},
  {de:"die Lebenspartnerin",uz:"hayot yo'ldoshi (ayol)",l:15},
  {de:"die Liebesbeziehung",uz:"sevgi munosabati",l:15},
  {de:"die Liebesgeschichte",uz:"sevgi hikoyasi",l:15},
  {de:"wahrnehmen",uz:"sezmoq",l:15},{de:"passen",uz:"mos kelmoq",l:15},
  {de:"die Vorwahl",uz:"telefon kod raqami",l:16},
  {de:"sperren",uz:"to'smoq",l:16},{de:"die Beratung",uz:"maslahat",l:16},
  {de:"abheben",uz:"telefonni ko'tarmoq",l:16},{de:"die Bank",uz:"bank",l:16},
  {de:"das Bargeld",uz:"naqd pul",l:16},{de:"der Geldautomat",uz:"bankomat",l:16},
  {de:"das Konto",uz:"hisob raqami",l:16},{de:"die Banküberweisung",uz:"bank o'tkazmasi",l:16},
  {de:"die Zinsen",uz:"foizlar",l:16},{de:"der Kredit",uz:"kredit",l:16},
  {de:"die Schulden",uz:"qarzlar",l:16},{de:"je … umso",uz:"qancha … shuncha",l:16},
  {de:"das Gebiet",uz:"hudud",l:16},{de:"grundsätzlich",uz:"asosan",l:16},
  {de:"entweder … oder",uz:"yo … yo",l:16},{de:"nachfragen",uz:"surishtirmoq",l:16},
  {de:"der Hinweis",uz:"ko'rsatma",l:16},{de:"melden sich",uz:"habar bermoq",l:16},
  {de:"der Schaden",uz:"zarar",l:16},{de:"verursachen",uz:"sabab bo'lmoq",l:16},
  {de:"finanzieren",uz:"moliyalashtirmoq",l:16},{de:"der Vermieter",uz:"uy egasi",l:16},
  {de:"die Absicht",uz:"niyat",l:16},{de:"beschädigen",uz:"shikast yetkazmoq",l:16},
  {de:"wertvoll",uz:"qimmatli",l:16},{de:"der Lärm",uz:"shovqin",l:16},
  {de:"dankbar",uz:"minnatdor",l:16},{de:"erkundigen sich",uz:"so'rab bilmoq",l:16},
  {de:"das Werk",uz:"ish",l:17},{de:"erstellen",uz:"yaratmoq",l:17},
  {de:"politisch",uz:"siyosiy",l:17},{de:"die Katastrophe",uz:"halokat",l:17},
  {de:"farbig",uz:"rang-barang",l:17},{de:"fantasievoll",uz:"fantaziyaga boy",l:17},
  {de:"gelungen",uz:"muvaffaqiyatli",l:17},{de:"ausgezeichnet",uz:"a'lo darajada",l:17},
  {de:"der Bereich",uz:"soha",l:17},{de:"demokratisch",uz:"demokratik",l:17},
  {de:"die Galerie",uz:"galereya",l:17},{de:"die Öffentlichkeit",uz:"jamoatchilik",l:17},
  {de:"indem",uz:"orqali",l:17},{de:"die Verwaltung",uz:"boshqaruv",l:17},
  {de:"legal",uz:"qonuniy",l:17},{de:"vegetarisch",uz:"vegetarian",l:17},
  {de:"das Benzin",uz:"benzin",l:17},{de:"der Anwalt",uz:"advokat",l:17},
  {de:"die Flöte",uz:"fleyta",l:17},{de:"der Misserfolg",uz:"muvaffaqiyatsizlik",l:17},
  {de:"das Misstrauen",uz:"ishonchsizlik",l:17},{de:"überprüfen",uz:"tekshirmoq",l:17},
  {de:"das Publikum",uz:"tomoshabinlar",l:17},{de:"der Maler",uz:"rassom",l:17},
  {de:"die Malerin",uz:"rassom (ayol)",l:17},{de:"die Fotografie",uz:"fotografiya",l:17},
  {de:"die Zeichnung",uz:"chizma",l:17},{de:"die Grafik",uz:"grafik",l:17},
  {de:"befinden sich",uz:"joylashgan bo'lmoq",l:17},
  {de:"medizinisch",uz:"tibbiy",l:18},{de:"das Krankenhaus",uz:"kasalxona",l:18},
  {de:"die Station",uz:"bo'lim",l:18},{de:"der Notarzt",uz:"tez yordam shifokori",l:18},
  {de:"die Notärztin",uz:"tez yordam shifokori (ayol)",l:18},
  {de:"die Notaufnahme",uz:"tez yordam bo'limi",l:18},
  {de:"der Krankenwagen",uz:"tez yordam mashinasi",l:18},
  {de:"der Angehörige",uz:"qarindosh",l:18},{de:"die Therapie",uz:"terapiya",l:18},
  {de:"die Behandlung",uz:"davolash",l:18},{de:"die Verletzung",uz:"jarohat",l:18},
  {de:"das Schmerzmittel",uz:"og'riq qoldiruvchi dori",l:18},
  {de:"die Sprechstunde",uz:"qabul vaqti",l:18},{de:"der OP-Saal",uz:"operatsiya xonasi",l:18},
  {de:"behandeln",uz:"davolamoq",l:18},{de:"der Respekt",uz:"hurmat",l:18},
  {de:"leiden an",uz:"azob chekmoq",l:18},{de:"zusammenfassen",uz:"xulosa qilmoq",l:18},
  {de:"verschreiben",uz:"dori yozib bermoq",l:18},{de:"die Wunde",uz:"yara",l:18},
  {de:"versorgen",uz:"parvarish qilmoq",l:18},{de:"der Verband",uz:"bog'lam",l:18},
  {de:"begleiten",uz:"kuzatib bormoq",l:18},
  {de:"der Metzger",uz:"qassob",l:19},{de:"die Metzgerei",uz:"go'sht do'koni",l:19},
  {de:"die Lehre",uz:"ta'lim",l:19},{de:"die Behörde",uz:"ma'muriyat",l:19},
  {de:"der Antrag",uz:"ariza",l:19},{de:"genehmigen",uz:"ruxsat bermoq",l:19},
  {de:"die Frist",uz:"muddat",l:19},{de:"versäumen",uz:"o'tkazib yubormoq",l:19},
  {de:"verlängern",uz:"uzaytirmoq",l:19},{de:"der Bescheid",uz:"qaror",l:19},
  {de:"erhalten",uz:"olmoq",l:19},{de:"fliehen",uz:"qochmoq",l:19},
  {de:"das Asyl",uz:"boshpana",l:19},{de:"die Arbeitserlaubnis",uz:"ish ruxsati",l:19},
  {de:"offiziell",uz:"rasmiy",l:19},{de:"notwendig",uz:"zarur",l:19},
  {de:"das Dokument",uz:"hujjat",l:19},{de:"beweisen",uz:"isbotlamoq",l:19},
  {de:"zusätzlich",uz:"qo'shimcha",l:19},{de:"das Stipendium",uz:"stipendiya",l:19},
  {de:"ausländisch",uz:"xorijiy",l:19},{de:"entschließen",uz:"qaror qilmoq",l:19},
  {de:"die Berufsschule",uz:"kasb-hunar maktabi",l:19},{de:"unterrichten",uz:"dars bermoq",l:19},
  {de:"die Kopie",uz:"nusxa",l:19},{de:"je nach",uz:"qarab",l:19},
  {de:"wöchentlich",uz:"haftalik",l:19},{de:"jährlich",uz:"yillik",l:19},
  {de:"monatlich",uz:"oylik",l:19},{de:"gratis",uz:"bepul",l:19},
  {de:"durchschnittlich",uz:"o'rtacha",l:19},{de:"vergleichen mit",uz:"solishtirmoq",l:19},
  {de:"der Gegensatz",uz:"qarama-qarshilik",l:19},{de:"staatlich",uz:"davlatga oid",l:19},
  {de:"die Temperatur",uz:"harorat",l:20},{de:"zunehmen",uz:"ortmoq",l:20},
  {de:"verschlechtern sich",uz:"yomonlashmoq",l:20},{de:"der Ausdruck",uz:"ifoda",l:20},
  {de:"analysieren",uz:"tahlil qilmoq",l:20},{de:"annehmen",uz:"qabul qilmoq",l:20},
  {de:"behaupten",uz:"da'vo qilmoq",l:20},{de:"diskutieren",uz:"muhokama qilmoq",l:20},
  {de:"korrigieren",uz:"tuzatmoq",l:20},{de:"warnen von",uz:"ogohlantirmoq",l:20},
  {de:"wiederholen",uz:"takrorlamoq",l:20},{de:"zweifeln",uz:"shubha qilmoq",l:20},
  {de:"der Wissenschaftler",uz:"olim (erkak)",l:20},
  {de:"die Wissenschaftlerin",uz:"olim (ayol)",l:20},
  {de:"beeinflussen",uz:"ta'sir qilmoq",l:20},{de:"die Überzeugung",uz:"ishonch",l:20},
  {de:"die Meldung",uz:"xabar",l:20},{de:"verwechseln",uz:"adashtirmoq",l:20},
  {de:"der Kampf",uz:"kurash",l:20},{de:"fördern",uz:"qo'llab-quvvatlamoq",l:20},
  {de:"die Presse",uz:"matbuot",l:20},{de:"die Lüge",uz:"yolg'on",l:20},
  {de:"aufwachen",uz:"uyg'onmoq",l:20},{de:"der Terminkalender",uz:"kun tartibi",l:20},
  {de:"schminken sich",uz:"bo'yanmoq",l:20},{de:"rasieren sich",uz:"soqol olmoq",l:20},
  {de:"verschwenden",uz:"isrof qilmoq",l:20},{de:"löschen",uz:"o'chirmoq",l:20},
  {de:"das Gebäude",uz:"bino",l:20},{de:"erscheinen",uz:"paydo bo'lmoq",l:20},
  {de:"die Tatsache",uz:"haqiqat",l:20},
  {de:"der Stundenplan",uz:"dars jadvali",l:21},{de:"eindeutig",uz:"aniq",l:21},
  {de:"die Schulfächer",uz:"maktab fanlari",l:21},{de:"die Geografie",uz:"geografiya",l:21},
  {de:"die Geschichte",uz:"tarix",l:21},{de:"die Sozialkunde",uz:"ijtimoiy fanlar",l:21},
  {de:"das Latein",uz:"lotin tili",l:21},{de:"die Physik",uz:"fizika",l:21},
  {de:"die Chemie",uz:"kimyo",l:21},{de:"die Philosophie",uz:"falsafa",l:21},
  {de:"die Handarbeit",uz:"qo'l mehnati",l:21},{de:"das Werken",uz:"texnologiya",l:21},
  {de:"fordern",uz:"talab qilmoq",l:21},{de:"mittlerweile",uz:"orada",l:21},
  {de:"die Erziehung",uz:"tarbiya",l:21},{de:"dekorieren",uz:"bezatmoq",l:21},
  {de:"der Aufsatz",uz:"insho",l:21},{de:"das Diktat",uz:"diktant",l:21},
  {de:"die Ausstattung",uz:"jihozlar",l:21},{de:"die Klassenfahrt",uz:"sinf sayohati",l:21},
  {de:"die Schulreise",uz:"maktab sayohati",l:21},
  {de:"der Jugendliche",uz:"o'smir (erkak)",l:21},{de:"die Jugendliche",uz:"o'smir (ayol)",l:21},
  {de:"gering",uz:"kam",l:21},{de:"vermutlich",uz:"taxminan",l:21},
  {de:"der Verlierer",uz:"mag'lub",l:21},
  {de:"einerseits … andererseits",uz:"bir tomondan … boshqa tomondan",l:21},
  {de:"die Konkurrenz",uz:"raqobat",l:21},{de:"die Zerstörung",uz:"vayronagarchilik",l:21},
  {de:"traditionell",uz:"an'anaviy",l:21},{de:"die Kontrolle",uz:"nazorat",l:21},
  {de:"konservativ",uz:"konservativ",l:21},
  {de:"der Aktivist",uz:"faol (erkak)",l:22},{de:"die Aktivistin",uz:"faol (ayol)",l:22},
  {de:"passiv",uz:"passiv",l:22},{de:"die Aufforderung",uz:"talab",l:22},
  {de:"der Bundeskanzler",uz:"federal kansler",l:22},
  {de:"die Bundeskanzlerin",uz:"federal kansler (ayol)",l:22},
  {de:"das Bundesland",uz:"federal yer",l:22},{de:"der Bundestag",uz:"Bundestag",l:22},
  {de:"das Parlament",uz:"parlament",l:22},{de:"der Nationalrat",uz:"milliy kengash",l:22},
  {de:"der Parlamentarier",uz:"parlament a'zosi",l:22},{de:"die Wahl",uz:"saylov",l:22},
  {de:"die Regierung",uz:"hukumat",l:22},{de:"die Partei",uz:"partiya",l:22},
  {de:"chronologisch",uz:"xronologik",l:22},{de:"der Tod",uz:"o'lim",l:22},
  {de:"der Wahlkampf",uz:"saylov kampaniyasi",l:22},{de:"vertreten",uz:"vakil bo'lmoq",l:22},
  {de:"global",uz:"global",l:22},{de:"der Kompromiss",uz:"kelishuv",l:22},
  {de:"erschießen",uz:"otib o'ldirmoq",l:22},{de:"bekannt geben",uz:"e'lon qilmoq",l:22},
  {de:"einsetzen sich für",uz:"kurashmoq",l:22},{de:"breit",uz:"keng",l:22},
  {de:"die Wirkung",uz:"ta'sir",l:22},{de:"auswählen",uz:"tanlamoq",l:22},
  {de:"arm",uz:"kambag'al",l:22},{de:"die Hoffnung",uz:"umid",l:22},
  {de:"der Einfluss",uz:"ta'sir",l:22},{de:"die Art",uz:"tur",l:23},
  {de:"der Turm",uz:"minora",l:23},{de:"die BRD",uz:"Germaniya Federativ Respublikasi",l:23},
  {de:"die DDR",uz:"Germaniya Demokratik Respublikasi",l:23},
  {de:"der Ausblick",uz:"ko'rinish",l:23},{de:"die Aussicht",uz:"panorama",l:23},
  {de:"die Anlage",uz:"inshoot",l:23},{de:"gesamt",uz:"umumiy",l:23},
  {de:"dienen als",uz:"xizmat qilmoq",l:23},{de:"das Denkmal",uz:"yodgorlik",l:23},
  {de:"die Bevölkerung",uz:"aholi",l:23},{de:"der Protest",uz:"norozilik",l:23},
  {de:"die Verfassung",uz:"konstitutsiya",l:23},{de:"die Revolution",uz:"inqilob",l:23},
  {de:"der Naturschutz",uz:"tabiatni himoya qilish",l:23},{de:"die Breite",uz:"kenglik",l:23},
  {de:"die Länge",uz:"uzunlik",l:23},{de:"quer",uz:"ko'ndalang",l:23},
  {de:"betreten",uz:"kirib bormoq",l:23},{de:"ehemalig",uz:"sobiq",l:23},
  {de:"blühen",uz:"gullamoq",l:23},{de:"abnehmen",uz:"ozmoq",l:23},
  {de:"zerstören",uz:"vayron qilmoq",l:23},{de:"national",uz:"milliy",l:23},
  {de:"das Monument",uz:"yodgorlik",l:23},{de:"die Industrie",uz:"sanoat",l:23},
  {de:"erholen sich",uz:"dam olmoq",l:23},{de:"schützen",uz:"himoya qilmoq",l:23},
  {de:"die Bedingung",uz:"shart",l:23},{de:"die Konsequenz",uz:"oqibat",l:23},
  {de:"der Zufall",uz:"tasodif",l:23},{de:"das Jahrhundert",uz:"asr",l:23},
  {de:"rechtzeitig",uz:"o'z vaqtida",l:23},
  {de:"der Einbrecher",uz:"o'g'ri",l:24},{de:"verhaften",uz:"hibsga olmoq",l:24},
  {de:"streiken",uz:"ish tashlamoq",l:24},{de:"tanken",uz:"yoqilg'i quyish",l:24},
  {de:"der Strafzettel",uz:"jarima qog'ozi",l:24},{de:"losfahren",uz:"yo'lga chiqmoq",l:24},
  {de:"der Wetterbericht",uz:"ob-havo ma'lumoti",l:24},{de:"der Sturm",uz:"bo'ron",l:24},
  {de:"abgemacht",uz:"kelishilgan",l:24},{de:"die Verbindung",uz:"aloqa",l:24},
  {de:"einpacken",uz:"o'ramoq",l:24},{de:"die Verpflegung",uz:"ta'minot",l:24},
  {de:"der Campingplatz",uz:"lager joyi",l:24},{de:"preiswert",uz:"arzon",l:24},
  {de:"die Pension",uz:"pensiya",l:24},{de:"die Küste",uz:"sohil",l:24},
  {de:"tief",uz:"chuqur",l:24},{de:"dicht",uz:"zich",l:24},
  {de:"abwechslungsreich",uz:"rang-barang",l:24},{de:"die Gegend",uz:"hudud",l:24},
  {de:"traumhaft",uz:"tushga o'xshash",l:24},{de:"das Paradies",uz:"jannat",l:24},
  {de:"zahlreich",uz:"ko'p sonli",l:24},{de:"campen",uz:"lagerda qolmoq",l:24},
  {de:"die Fähre",uz:"parom",l:24},
];

const baseExamples: Record<string, string> = {
  "erkennen": "Ich erkenne meinen alten Freund sofort. — Eski do'stimni darhol tanidim.",
  "lächeln": "Sie lächelt immer freundlich. — U har doim xushchaqchaq tabassum qiladi.",
  "kochen": "Ich koche heute Abend Suppe. — Bugun kechqurun sho'rva pishiraman.",
  "die Hoffnung": "Die Hoffnung stirbt zuletzt. — Umid oxirgi o'ladi.",
  "das Paradies": "Das ist ein Paradies auf Erden! — Bu yerda jannat!",
};

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentPage, setCurrentPage] = useState<'flashcards' | 'test' | 'wordlist' | 'admin' | 'lesen' | 'hoer'>('flashcards');
  const [vocab, setVocab] = useState<VocabItem[]>(baseVocab);
  const [customVocab, setCustomVocab] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error'} | null>(null);

  // Lesen & Hören state
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<AudioTrack | null>(null);

  // Flashcard state
  const [currentLektion, setCurrentLektion] = useState<string>('all');
  const [fcCards, setFcCards] = useState<VocabItem[]>([]);
  const [fcIndex, setFcIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Test state
  const [currentTestLektion] = useState<string>('all');
  const [testType, setTestType] = useState<'mc' | 'type' | 'reverse'>('mc');
  const [testQueue, setTestQueue] = useState<VocabItem[]>([]);
  const [testIndex, setTestIndex] = useState(0);
  const [testCorrect, setTestCorrect] = useState(0);
  const [testWrong, setTestWrong] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{correct: boolean, message: string} | null>(null);
  const TOTAL_QUESTIONS = 12;

  // Wordlist state
  const [searchTerm, setSearchTerm] = useState('');
  const [wlLektion, setWlLektion] = useState('all');

  // Admin state
  const [sessions, setSessions] = useState<Session[]>([]);
  const [tgChatId, setTgChatId] = useState('');
  const [newWord, setNewWord] = useState({ de: '', uz: '', lektion: 1, example: '' });
  const [adminCode, setAdminCode] = useState('DEUTSCH2025');
  const [adminCodeInput, setAdminCodeInput] = useState('');
  const [showAdminModal, setShowAdminModal] = useState(false);

  // Claim admin by entering admin code
  const claimAdmin = async () => {
    if (!adminCodeInput.trim()) {
      showToast("Admin kodni kiriting!", 'error');
      return;
    }
    try {
      const d = await getDoc(doc(db, 'settings', 'adminCode'));
      const valid = d.exists() ? d.data().code : 'DEUTSCH2025';
      if (adminCodeInput === valid) {
        await setDoc(doc(db, 'users', user!.uid), { role: 'admin' }, { merge: true });
        setIsAdmin(true);
        setShowAdminModal(false);
        setAdminCodeInput('');
        showToast("✅ Admin huquqlari berildi! Admin panel hozir ko'rinadi.", 'success');
        loadSessions();
        // Load admin config
        const tgDoc = await getDoc(doc(db, 'settings', 'telegram'));
        if (tgDoc.exists()) setTgChatId(tgDoc.data().chatId || '');
      } else {
        showToast("❌ Admin kodi noto'g'ri!", 'error');
      }
    } catch (e) {
      showToast("Xatolik: " + (e as Error).message, 'error');
    }
  };

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Load custom vocab and merge
  const loadCustomVocab = async () => {
    try {
      const q = query(collection(db, 'vocab'), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const customList: any[] = [];
      snapshot.forEach((docSnap) => {
        customList.push({ id: docSnap.id, ...docSnap.data() });
      });
      setCustomVocab(customList);

      const mergedVocab = [...baseVocab];
      customList.forEach((w: any) => {
        mergedVocab.push({
          de: w.de,
          uz: w.uz,
          l: w.lektion || 99,
          custom: true,
          id: w.id
        });
      });
      setVocab(mergedVocab);
    } catch (err) {
      console.error("Failed to load custom vocab", err);
    }
  };

  // Auth observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          let role = 'student';
          if (userDoc.exists()) {
            role = userDoc.data().role || 'student';
          } else {
            await setDoc(userDocRef, {
              name: currentUser.displayName || currentUser.email?.split('@')[0],
              email: currentUser.email,
              role: 'student',
              createdAt: serverTimestamp(),
              lastActive: serverTimestamp()
            });
          }
          
          setIsAdmin(role === 'admin');
          
          await loadCustomVocab();
          
          // Load telegram config if admin
          if (role === 'admin') {
            const tgDoc = await getDoc(doc(db, 'settings', 'telegram'));
            if (tgDoc.exists()) {
              setTgChatId(tgDoc.data().chatId || '');
            }
            
            const codeDoc = await getDoc(doc(db, 'settings', 'adminCode'));
            if (codeDoc.exists()) setAdminCode(codeDoc.data().code);
          }
        } catch (e) {
          console.error(e);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Initialize flashcards when lektion changes
  useEffect(() => {
    if (vocab.length > 0) {
      const filtered = currentLektion === 'all' 
        ? [...vocab] 
        : vocab.filter(v => v.l.toString() === currentLektion.toString());
      
      setFcCards(filtered);
      setFcIndex(0);
      setIsFlipped(false);
    }
  }, [vocab, currentLektion]);

  // Start test
  const startTest = useCallback(() => {
    let pool = currentTestLektion === 'all' 
      ? [...vocab] 
      : vocab.filter(v => v.l.toString() === currentTestLektion.toString());
    
    pool = pool.sort(() => Math.random() - 0.5).slice(0, TOTAL_QUESTIONS);
    
    setTestQueue(pool);
    setTestIndex(0);
    setTestCorrect(0);
    setTestWrong(0);
    setShowResults(false);
    setFeedback(null);
    setSelectedAnswer(null);
  }, [vocab, currentTestLektion]);

  useEffect(() => {
    if (currentPage === 'test' && vocab.length > 0 && testQueue.length === 0) {
      startTest();
    }
  }, [currentPage, vocab, startTest, testQueue.length]);

  const getLektions = () => {
    const leks = new Set(vocab.map(v => v.l));
    return Array.from(leks).sort((a, b) => a - b);
  };

  const sendTelegramNotification = async (text: string) => {
    try {
      const settingsDoc = await getDoc(doc(db, 'settings', 'telegram'));
      if (!settingsDoc.exists()) return;
      
      const chatId = settingsDoc.data().chatId;
      if (!chatId) return;

      await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: text,
          parse_mode: 'HTML'
        })
      });
    } catch (e) {
      console.error("Telegram notification failed", e);
    }
  };

  const saveSession = async (type: string, lektion: string, correct: number, total: number) => {
    if (!user) return;
    
    try {
      const name = user.displayName || user.email?.split('@')[0] || 'Foydalanuvchi';
      const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
      
      const sessionData = {
        userId: user.uid,
        userName: name,
        userEmail: user.email,
        type,
        lektion: lektion === 'all' ? 'Barcha leksiyalar' : `Leksiya ${lektion}`,
        correct,
        total,
        percent,
        timestamp: serverTimestamp(),
      };
      
      await addDoc(collection(db, 'sessions'), sessionData);
      
      await sendTelegramNotification(
        `📘 <b>Yangi mashq bajarildi!</b>\n\n` +
        `👤 <b>${name}</b>\n` +
        `📚 <b>Tur:</b> ${type === 'test' ? 'Test' : 'Flashcards'}\n` +
        `📖 <b>Leksiya:</b> ${sessionData.lektion}\n` +
        (type === 'test' ? `🏆 <b>Natija:</b> ${correct}/${total} (${percent}%)\n` : '') +
        `🕒 <b>${new Date().toLocaleTimeString('uz-UZ')}</b>`
      );
    } catch (e) {
      console.error(e);
    }
  };

  // Flashcard controls
  const nextFlashcard = () => {
    if (fcIndex < fcCards.length - 1) {
      setFcIndex(fcIndex + 1);
      setIsFlipped(false);
    }
  };

  const prevFlashcard = () => {
    if (fcIndex > 0) {
      setFcIndex(fcIndex - 1);
      setIsFlipped(false);
    }
  };

  const flipCard = () => setIsFlipped(!isFlipped);

  const shuffleFlashcards = () => {
    const filtered = currentLektion === 'all' 
      ? [...vocab] 
      : vocab.filter(v => v.l.toString() === currentLektion.toString());
    
    const shuffled = filtered.sort(() => Math.random() - 0.5);
    setFcCards(shuffled);
    setFcIndex(0);
    setIsFlipped(false);
    
    saveSession('flashcard', currentLektion, fcCards.length, fcCards.length);
    showToast("Karta to'plami aralashtirildi!", "success");
  };

  const currentFlashcard = fcCards[fcIndex];

  // Test controls
  const checkMCAnswer = (selected: VocabItem) => {
    const currentWord = testQueue[testIndex];
    const isCorrect = selected.de === currentWord.de;
    
    setSelectedAnswer(selected.uz);
    
    if (isCorrect) {
      setTestCorrect(testCorrect + 1);
      setFeedback({ correct: true, message: "Ajoyib! To'g'ri javob!" });
    } else {
      setTestWrong(testWrong + 1);
      setFeedback({ 
        correct: false, 
        message: `Noto'g'ri. To'g'ri javob: ${testType === 'reverse' ? currentWord.de : currentWord.uz}` 
      });
    }
    
    setTimeout(() => {
      if (testIndex < testQueue.length - 1) {
        setTestIndex(testIndex + 1);
        setFeedback(null);
        setSelectedAnswer(null);
      } else {
        setShowResults(true);
        saveSession('test', currentTestLektion, testCorrect + (isCorrect ? 1 : 0), testQueue.length);
      }
    }, 1600);
  };

  const checkTypeAnswer = (inputValue: string) => {
    if (!inputValue.trim()) return;
    
    const currentWord = testQueue[testIndex];
    let correctAnswer = '';
    
    if (testType === 'reverse') {
      correctAnswer = currentWord.de.toLowerCase();
    } else {
      correctAnswer = currentWord.uz.toLowerCase();
    }
    
    const userAnswer = inputValue.toLowerCase().trim();
    const isCorrect = userAnswer === correctAnswer || correctAnswer.includes(userAnswer);
    
    if (isCorrect) {
      setTestCorrect(testCorrect + 1);
      setFeedback({ correct: true, message: `✅ To'g'ri! "${correctAnswer}"` });
    } else {
      setTestWrong(testWrong + 1);
      setFeedback({ correct: false, message: `❌ Noto'g'ri. To'g'ri javob: ${correctAnswer}` });
    }
    
    setTimeout(() => {
      if (testIndex < testQueue.length - 1) {
        setTestIndex(testIndex + 1);
        setFeedback(null);
      } else {
        setShowResults(true);
        saveSession('test', currentTestLektion, testCorrect + (isCorrect ? 1 : 0), testQueue.length);
      }
    }, 1700);
  };

  const resetTest = () => {
    startTest();
  };

  // Add new word
  const addNewWord = async () => {
    if (!newWord.de || !newWord.uz) {
      showToast("Nemis va o'zbekcha so'zlarni to'ldiring", "error");
      return;
    }

    try {
      await addDoc(collection(db, 'vocab'), {
        de: newWord.de.trim(),
        uz: newWord.uz.trim(),
        lektion: parseInt(newWord.lektion.toString()),
        example: newWord.example.trim() || null,
        addedBy: user?.uid,
        addedByName: user?.displayName || user?.email,
        createdAt: serverTimestamp()
      });
      
      setNewWord({ de: '', uz: '', lektion: 1, example: '' });
      await loadCustomVocab();
      
      showToast("Yangi so'z muvaffaqiyatli qo'shildi!", "success");
      
      await sendTelegramNotification(
        `🆕 <b>Yangi so'z qo'shildi!</b>\n\n` +
        `🇩🇪 ${newWord.de} — 🇺🇿 ${newWord.uz}\n` +
        `📘 Leksiya: ${newWord.lektion}\n` +
        `👨‍🏫 ${user?.displayName || 'Admin'}`
      );
    } catch (err) {
      showToast("Xatolik yuz berdi. Qayta urinib ko'ring.", "error");
    }
  };

  const deleteWord = async (id: string, de: string) => {
    if (!confirm(`"${de}" so'zini rostdan ham o'chirmoqchimisiz?`)) return;
    
    try {
      await deleteDoc(doc(db, 'vocab', id));
      await loadCustomVocab();
      showToast("So'z o'chirildi", "success");
    } catch (e) {
      showToast("O'chirishda xatolik", "error");
    }
  };

  const loadSessions = async () => {
    try {
      const q = query(
        collection(db, 'sessions'), 
        orderBy('timestamp', 'desc'), 
        limit(40)
      );
      const snapshot = await getDocs(q);
      const loadedSessions: Session[] = [];
      
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        loadedSessions.push({
          id: docSnap.id,
          ...data
        } as Session);
      });
      
      setSessions(loadedSessions);
    } catch (e) {
      console.error(e);
    }
  };

  const saveTelegramConfig = async () => {
    if (!tgChatId) {
      showToast("Chat ID ni kiriting", "error");
      return;
    }
    
    try {
      await setDoc(doc(db, 'settings', 'telegram'), { chatId: tgChatId });
      showToast("Telegram sozlamalari saqlandi ✓", "success");
    } catch (e) {
      showToast("Saqlashda xatolik", "error");
    }
  };

  const testTelegram = async () => {
    if (!tgChatId) {
      showToast("Avval Chat ID saqlang", "error");
      return;
    }
    
    try {
      const response = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: tgChatId,
          text: `✅ <b>DeutschLernen</b> tizimi sinovdan o'tkazilmoqda.\n\nBot muvaffaqiyatli ishlamoqda! 🇩🇪`,
          parse_mode: 'HTML'
        })
      });
      
      const data = await response.json();
      if (data.ok) {
        showToast("Test xabari yuborildi!", "success");
      } else {
        showToast("Xatolik: " + data.description, "error");
      }
    } catch (e) {
      showToast("Xatolik yuz berdi", "error");
    }
  };

  const regenerateAdminCode = async () => {
    const newCode = `DL${Math.floor(100000 + Math.random() * 900000)}`;
    setAdminCode(newCode);
    
    try {
      await setDoc(doc(db, 'settings', 'adminCode'), { code: newCode });
      showToast("Yangi admin kodi yaratildi!", "success");
    } catch (_) {}
  };

  const AdminClaimModal = () => !showAdminModal ? null : (
    <div className="fixed inset-0 bg-black/50 z-[999] flex items-center justify-center p-6" onClick={() => setShowAdminModal(false)}>
      <div className="bg-white rounded-3xl shadow-2xl p-10 max-w-md w-full" onClick={e => e.stopPropagation()}>
        <div className="text-4xl mb-4">🔐</div>
        <div className="playfair text-2xl font-bold mb-2">Admin bo'lish</div>
        <p className="text-sm text-gray-500 mb-6">Admin kodingizni kiriting. Agar bilmasangiz, ma'muriyatga murojaat qiling.</p>
        <input 
          value={adminCodeInput}
          onChange={e => setAdminCodeInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && claimAdmin()}
          placeholder="Admin kodi..."
          className="w-full px-5 py-4 border border-gray-200 rounded-2xl focus:outline-none focus:border-[#3d6fe8] text-lg mb-6"
          autoFocus
        />
        <div className="flex gap-3">
          <button onClick={() => { setShowAdminModal(false); setAdminCodeInput(''); }} className="flex-1 py-4 border border-gray-200 rounded-2xl text-sm font-medium">Bekor qilish</button>
          <button onClick={claimAdmin} className="flex-1 py-4 bg-[#1a2f6e] text-white rounded-2xl text-sm font-semibold">Kirish</button>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="loading-screen flex items-center justify-center">
        <div className="text-center">
          <div className="playfair text-6xl font-black text-white tracking-tighter mb-6">Deutsch<span className="text-[#6b99f5]">Lernen</span></div>
          <div className="w-14 h-14 border-4 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
          <p className="text-white/70 mt-8 text-sm tracking-widest">YUKLANMOQDA • NEMIS TILI O'RGANISH</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0d1a3a] via-[#1a2f6e] to-[#2448b0] flex items-center justify-center p-6 relative overflow-hidden">
        {/* Background stars */}
        <div className="absolute inset-0 opacity-30">
          {Array.from({ length: 45 }).map((_, i) => (
            <div 
              key={i}
              className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animationDelay: `-${Math.random() * 4}s`
              }}
            />
          ))}
        </div>

        <div className="w-full max-w-md relative z-10">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-3 mb-6">
              <div className="text-6xl">🇩🇪</div>
              <div>
                <div className="playfair text-5xl font-black text-white tracking-[-2px]">DeutschLernen</div>
                <div className="text-[#6b99f5] text-sm font-medium tracking-[3px] mt-1">NEMIS • O'ZBEK</div>
              </div>
            </div>
            <p className="text-blue-200 text-lg">Zamonaviy usulda nemis tilini o'rganing</p>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl p-10">
            <div className="flex border-b border-gray-100 mb-8">
              <button 
                onClick={() => {}} 
                className="flex-1 py-4 text-sm font-semibold border-b-2 border-[#1a2f6e] text-[#1a2f6e]"
              >
                KIRISH
              </button>
              <button 
                onClick={() => showToast("Ro'yxatdan o'tish Firebase orqali amalga oshiriladi", "success")} 
                className="flex-1 py-4 text-sm font-semibold text-gray-400"
              >
                RO'YXATDAN O'TISH
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">EMAIL</label>
                <input 
                  id="login-email"
                  type="email" 
                  placeholder="name@example.com" 
                  className="w-full px-5 py-4 border border-gray-200 rounded-2xl focus:outline-none focus:border-[#3d6fe8] text-base placeholder:text-gray-400"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">PAROL</label>
                <input 
                  id="login-password"
                  type="password" 
                  placeholder="••••••••" 
                  className="w-full px-5 py-4 border border-gray-200 rounded-2xl focus:outline-none focus:border-[#3d6fe8] text-base placeholder:text-gray-400"
                />
              </div>

              <button 
                onClick={async () => {
                  const email = (document.getElementById('login-email') as HTMLInputElement).value;
                  const password = (document.getElementById('login-password') as HTMLInputElement).value;
                  
                  if (!email || !password) {
                    showToast("Iltimos email va parolni kiriting", "error");
                    return;
                  }
                  
                  try {
                    await signInWithEmailAndPassword(auth, email, password);
                  } catch (err: any) {
                    showToast(err.message.includes('wrong-password') ? "Noto'g'ri parol" : "Kirishda xatolik", "error");
                  }
                }}
                className="w-full bg-[#1a2f6e] hover:bg-[#13244a] transition-all py-4 text-white font-semibold rounded-2xl text-base shadow-lg shadow-blue-900/40 active:scale-[0.985]"
              >
                KIRISH →
              </button>

              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative text-center">
                  <span className="bg-white px-6 text-xs text-gray-400">YOKI</span>
                </div>
              </div>

              <button 
                onClick={async () => {
                  try {
                    await signInWithPopup(auth, googleProvider);
                  } catch (err) {
                    showToast("Google bilan kirishda muammo", "error");
                  }
                }}
                className="w-full border border-gray-300 hover:border-gray-400 transition-colors py-4 rounded-2xl flex items-center justify-center gap-3 text-sm font-medium"
              >
                <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
                GOOGLE BILAN KIRISH
              </button>
            </div>

            <div className="text-center text-[10px] text-gray-400 mt-8">
              DeutschLernen — 2025 • Barcha huquqlar himoyalangan
            </div>
          </div>
        </div>
      </div>
    );
  }

  const filteredWordsForList = vocab
    .filter(w => {
      const matchesSearch = !searchTerm || 
        w.de.toLowerCase().includes(searchTerm.toLowerCase()) || 
        w.uz.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesLek = wlLektion === 'all' || w.l.toString() === wlLektion.toString();
      return matchesSearch && matchesLek;
    });

  const currentTestWord = testQueue[testIndex];

  return (
    <div className="min-h-screen bg-[#eef3ff] text-[#0d1a3a]">
      {/* HEADER */}
      <header className="bg-gradient-to-r from-[#1a2f6e] to-[#2448b0] text-white sticky top-0 z-50 shadow-xl">
        <div className="max-w-7xl mx-auto px-8 py-5 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="text-4xl">🇩🇪</div>
              <div>
                <div className="playfair text-3xl font-black tracking-[-1px]">DeutschLernen</div>
                <div className="text-[#8bb1ff] text-xs -mt-1 font-medium">NEMIS TILINI O'RGANING</div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="bg-white/10 text-xs px-5 py-1.5 rounded-3xl flex items-center gap-2 border border-white/20">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
              <span>Jami so'zlar: <span className="font-mono font-semibold">{vocab.length}</span></span>
            </div>

            <div 
              onClick={() => setCurrentPage('admin')}
              className="flex items-center gap-3 bg-white/10 hover:bg-white/20 transition-colors px-5 py-2 rounded-3xl cursor-pointer border border-white/30"
            >
              <div className="w-8 h-8 rounded-2xl bg-white/90 text-[#1a2f6e] flex items-center justify-center text-sm font-bold">
                {user.displayName ? user.displayName[0].toUpperCase() : 'U'}
              </div>
              <div>
                <div className="text-sm font-medium leading-none">{user.displayName || user.email}</div>
                {isAdmin && <div className="text-[10px] text-amber-300 font-bold tracking-widest">ADMIN</div>}
              </div>
            </div>
            
            {!isAdmin && (
              <button 
                onClick={() => setShowAdminModal(true)}
                className="flex items-center gap-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 px-5 py-2 rounded-3xl text-sm font-medium transition-all"
              >
                🔑 Admin
              </button>
            )}

            <button 
              onClick={async () => {
                await signOut(auth);
                setCurrentPage('flashcards');
              }}
              className="flex items-center gap-2 bg-red-500/20 hover:bg-red-500/30 text-white px-6 py-2 rounded-2xl text-sm font-medium transition-all active:scale-95"
            >
              <LogOut size={17} /> Chiqish
            </button>
          </div>
        </div>

        {/* NAV */}
        <div className="max-w-7xl mx-auto px-8 border-t border-white/10 bg-black/10">
          <div className="flex text-sm">
            {[
              { id: 'flashcards', label: ' Flashcards', icon: BookOpen },
              { id: 'test', label: '✍️ Test', icon: TestTube },
              { id: 'wordlist', label: '📖 So\'zlar', icon: List },
              { id: 'lesen', label: '📚 Lesen', icon: BookOpen },
              { id: 'hoer', label: '🎧 Hören', icon: Headphones },
              ...(isAdmin ? [{ id: 'admin', label: '⚙️ Admin', icon: Settings }] : [])
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setCurrentPage(tab.id as any);
                    if (tab.id === 'admin') loadSessions();
                  }}
                  className={`flex items-center gap-2 px-8 py-5 border-b-4 transition-all font-medium ${currentPage === tab.id 
                    ? 'border-[#6b99f5] text-white' 
                    : 'border-transparent text-white/70 hover:text-white'}`}
                >
                  <Icon size={19} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-8 py-10">
        {/* FLASHCARDS */}
        {currentPage === 'flashcards' && (
          <div>
            <div className="flex justify-between items-end mb-8">
              <div>
                <div className="text-4xl font-semibold playfair tracking-tight">Flashcards</div>
                <div className="text-[#2d4080]">Nemischa so'zlarni yod oling</div>
              </div>
              
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => {
                    const leks = getLektions();
                    const currentIdx = leks.indexOf(parseInt(currentLektion));
                    const next = currentIdx < leks.length - 1 ? leks[currentIdx + 1] : 'all';
                    setCurrentLektion(next.toString());
                  }}
                  className="px-6 py-2 bg-white rounded-2xl shadow-sm text-sm flex items-center gap-2 hover:shadow"
                >
                  Leksiya: <span className="font-semibold">{currentLektion === 'all' ? 'BARCHASI' : currentLektion}</span>
                </button>
                
                <button onClick={shuffleFlashcards} className="flex items-center gap-2 bg-[#1a2f6e] text-white px-6 py-3 rounded-2xl text-sm font-medium hover:bg-[#13244a]">
                  <Shuffle size={18} /> Aralashtirish
                </button>
              </div>
            </div>

            {fcCards.length > 0 && currentFlashcard && (
              <div className="flex flex-col items-center">
                <div 
                  className={`flashcard ${isFlipped ? 'flipped' : ''}`}
                  onClick={flipCard}
                >
                  <div className="flashcard-inner">
                    {/* FRONT */}
                    <div className="flashcard-face flashcard-front">
                      <div className="uppercase text-blue-300 text-xs tracking-[3px] font-medium mb-3">NEMISCHA • DEUTSCH</div>
                      <div className="text-6xl font-bold playfair text-white tracking-tight mb-8">{currentFlashcard.de}</div>
                      <div className="text-blue-200 text-sm opacity-75">Bosing — tarjimasini ko'ring</div>
                    </div>
                    
                    {/* BACK */}
                    <div className="flashcard-face flashcard-back">
                      <div className="uppercase text-[#1a2f6e] text-xs tracking-[3px] font-semibold mb-2">O'ZBEKCHA TARJIMA</div>
                      <div className="text-5xl playfair font-bold text-[#1a2f6e] mb-8 leading-none">{currentFlashcard.uz}</div>
                      
                      {baseExamples[currentFlashcard.de] && (
                        <div className="max-w-xs text-sm leading-relaxed bg-white/70 p-5 rounded-2xl border border-blue-100 text-[#2448b0]">
                          {baseExamples[currentFlashcard.de]}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-8 mt-12 w-full max-w-md">
                  <button 
                    onClick={prevFlashcard}
                    disabled={fcIndex === 0}
                    className="w-14 h-14 flex items-center justify-center bg-white rounded-2xl shadow disabled:opacity-40 transition-all active:scale-95"
                  >
                    <ArrowLeft />
                  </button>
                  
                  <div className="flex-1 text-center">
                    <div className="text-xs font-mono text-[#2d4080] mb-1">KARTA</div>
                    <div className="text-4xl font-semibold tabular-nums">{fcIndex + 1} <span className="text-base text-[#6b7fc4]">/ {fcCards.length}</span></div>
                  </div>
                  
                  <button 
                    onClick={nextFlashcard}
                    disabled={fcIndex === fcCards.length - 1}
                    className="w-14 h-14 flex items-center justify-center bg-white rounded-2xl shadow disabled:opacity-40 transition-all active:scale-95"
                  >
                    <ArrowRight />
                  </button>
                </div>
                
                <div className="text-xs text-center text-[#6b7fc4] mt-8 max-w-xs">
                  Kartani bosib tarjimasini ko'ring. Har bir leksiyada turli mavzular mavjud
                </div>
              </div>
            )}
          </div>
        )}

        {/* TEST PAGE */}
        {currentPage === 'test' && (
          <div>
            <div className="text-center mb-10">
              <div className="playfair text-5xl font-bold mb-2">Bilimingizni sinab ko'ring</div>
              <p className="text-[#2d4080] max-w-md mx-auto">Har bir test 12 ta savoldan iborat. Har kuni mashq qiling!</p>
            </div>

            <div className="flex justify-center gap-3 mb-8">
              {(['mc', 'type', 'reverse'] as const).map(t => (
                <button 
                  key={t}
                  onClick={() => {
                    setTestType(t);
                    resetTest();
                  }}
                  className={`px-8 py-3 rounded-3xl text-sm font-medium transition-all ${testType === t 
                    ? 'bg-[#1a2f6e] text-white shadow-xl shadow-blue-800/30' 
                    : 'bg-white border border-[#dce8ff] hover:border-[#6b99f5]'}`}
                >
                  {t === 'mc' && '4 ta variant'}
                  {t === 'type' && 'Yozish'}
                  {t === 'reverse' && 'O‘zbekchadan'}
                </button>
              ))}
            </div>

            {!showResults ? (
              <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-3xl p-10 shadow">
                  <div className="flex justify-between text-xs uppercase tracking-widest mb-6 text-[#6b7fc4]">
                    <div>SAVOL <span className="font-mono text-xl text-[#1a2f6e]">{testIndex + 1}</span> / {testQueue.length}</div>
                    <div className="flex gap-6">
                      <div className="flex items-center gap-1 text-emerald-600">
                        <CheckCircle size={15} /> {testCorrect}
                      </div>
                      <div className="flex items-center gap-1 text-red-500">
                        <XCircle size={15} /> {testWrong}
                      </div>
                    </div>
                  </div>

                  {currentTestWord && (
                    <>
                      <div className="playfair text-center text-4xl font-semibold mb-8 text-[#1a2f6e]">
                        {testType === 'reverse' ? currentTestWord.uz : currentTestWord.de}
                      </div>
                      
                      {testType === 'mc' && (
                        <div className="grid grid-cols-2 gap-4">
                          {(() => {
                            const optionsPool = vocab.filter(v => v.de !== currentTestWord.de);
                            const shuffledOptions = [...optionsPool].sort(() => Math.random() - 0.5).slice(0, 3);
                            const allOptions = [...shuffledOptions, currentTestWord].sort(() => Math.random() - 0.5);
                            
                            return allOptions.map((option, idx) => (
                              <button 
                                key={idx}
                                onClick={() => checkMCAnswer(option)}
                                className={`p-6 border-2 rounded-2xl text-left transition-all hover:-translate-y-0.5 text-base font-medium ${selectedAnswer ? 'cursor-default' : 'hover:border-[#3d6fe8]'}`}
                                disabled={!!selectedAnswer}
                              >
                                {option.uz}
                              </button>
                            ));
                          })()}
                        </div>
                      )}

                      {testType === 'type' && (
                        <div className="mt-4">
                          <input 
                            type="text" 
                            id="type-input"
                            placeholder="Tarjimani yozing..."
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                checkTypeAnswer((e.target as HTMLInputElement).value);
                                (e.target as HTMLInputElement).value = '';
                              }
                            }}
                            className="w-full px-8 py-6 text-xl border-2 border-[#dce8ff] focus:border-[#3d6fe8] rounded-3xl outline-none placeholder:text-[#9ab0e0]"
                          />
                          <button 
                            onClick={() => {
                              const input = document.getElementById('type-input') as HTMLInputElement;
                              if (input) {
                                checkTypeAnswer(input.value);
                                input.value = '';
                              }
                            }}
                            className="mt-4 w-full bg-[#1a2f6e] text-white py-4 rounded-2xl text-sm font-semibold tracking-wider"
                          >
                            TEKSHIRISH
                          </button>
                        </div>
                      )}

                      {feedback && (
                        <div className={`mt-8 p-6 rounded-2xl text-center font-medium text-lg ${feedback.correct ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                          {feedback.message}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="max-w-md mx-auto bg-white rounded-3xl p-12 text-center shadow-xl">
                <div className="text-7xl mb-6">
                  {Math.round(((testCorrect) / testQueue.length) * 100) > 75 ? "🏆" : "📖"}
                </div>
                
                <div className="playfair text-7xl font-black text-[#1a2f6e] mb-2 tracking-tighter">
                  {testCorrect}/{testQueue.length}
                </div>
                <div className="uppercase text-xs tracking-[2px] text-emerald-600 font-semibold mb-8">NATIJANGIZ</div>
                
                <button 
                  onClick={resetTest}
                  className="bg-[#1a2f6e] text-white px-14 py-4 rounded-2xl text-lg font-semibold inline-flex items-center gap-3 hover:bg-black active:scale-95 transition-all"
                >
                  <RotateCw size={22} /> Yana sinab ko'rish
                </button>
                
                <div className="text-xs text-gray-400 mt-10">Har kuni mashq qilsangiz natijangiz yaxshilanadi</div>
              </div>
            )}
          </div>
        )}

        {/* WORD LIST */}
        {currentPage === 'wordlist' && (
          <div>
            <div className="mb-8">
              <div className="playfair text-5xl font-bold tracking-tight mb-2">Barcha so'zlar</div>
              <p className="text-[#2d4080]">Jami {vocab.length} ta so'z • {getLektions().length} ta leksiya</p>
            </div>

            <div className="flex gap-4 mb-8">
              <input 
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="So'z qidirish... (masalan: erkennen)"
                className="flex-1 px-6 py-4 bg-white border border-[#dce8ff] rounded-3xl focus:outline-none focus:border-[#3d6fe8]"
              />
              
              <select 
                value={wlLektion} 
                onChange={(e) => setWlLektion(e.target.value)}
                className="px-7 py-4 bg-white border border-[#dce8ff] rounded-3xl focus:outline-none text-sm font-medium"
              >
                <option value="all">Barcha leksiyalar</option>
                {getLektions().map(l => (
                  <option key={l} value={l}>Leksiya {l}</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredWordsForList.map((word, index) => (
                <div key={index} className="bg-white border border-[#dce8ff] hover:border-[#6b99f5] transition-all rounded-3xl p-7 group">
                  <div className="flex justify-between">
                    <div>
                      <div className="font-mono text-xs text-[#6b7fc4] mb-1">LEKSIYA {word.l}</div>
                      <div className="text-2xl font-semibold playfair text-[#1a2f6e]">{word.de}</div>
                    </div>
                    {word.custom && <div className="text-amber-400 text-xl">★</div>}
                  </div>
                  
                  <div className="text-xl mt-6 text-[#2448b0] font-medium">{word.uz}</div>
                  
                  {baseExamples[word.de] && (
                    <div className="mt-6 pt-6 border-t text-xs text-[#2d4080] italic">
                      {baseExamples[word.de]}
                    </div>
                  )}
                </div>
              ))}
            </div>
            
            {filteredWordsForList.length === 0 && (
              <div className="text-center py-20 text-gray-400">Hech qanday so'z topilmadi</div>
            )}
          </div>
        )}

        {/* LESEN */}
        {currentPage === 'lesen' && !selectedLesson && (
          <LesenList onSelect={(lesson) => setSelectedLesson(lesson)} />
        )}
        {currentPage === 'lesen' && selectedLesson && (
          <LesenDetail
            lesson={selectedLesson}
            onBack={() => setSelectedLesson(null)}
          />
        )}

        {/* HÖREN */}
        {currentPage === 'hoer' && !selectedTrack && (
          <HörenList onSelect={(track) => setSelectedTrack(track)} />
        )}
        {currentPage === 'hoer' && selectedTrack && (
          <HörenDetail
            track={selectedTrack}
            onBack={() => setSelectedTrack(null)}
          />
        )}

        {/* ADMIN PANEL */}
        {currentPage === 'admin' && isAdmin && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-4xl font-semibold playfair">Admin Panel</div>
                <div className="text-[#2d4080]">Foydalanuvchilar faoliyati va kontentni boshqaring</div>
              </div>
              <button onClick={loadSessions} className="text-xs px-5 py-3 border border-[#6b99f5] rounded-2xl text-[#1a2f6e] flex items-center gap-2 hover:bg-white">
                <RotateCw size={15} /> Yangilash
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Add Word */}
              <div className="lg:col-span-5 bg-white rounded-3xl p-8 shadow-sm">
                <div className="uppercase text-xs font-semibold tracking-widest text-[#3d6fe8] mb-6">YANGI SO'Z QO'SHISH</div>
                
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-gray-500 mb-2">NEMISCHA</div>
                      <input 
                        value={newWord.de} 
                        onChange={(e) => setNewWord({...newWord, de: e.target.value})}
                        className="w-full border border-gray-200 focus:border-[#3d6fe8] rounded-2xl px-5 py-4 text-lg"
                        placeholder="erkennen"
                      />
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-2">O'ZBEKCHA</div>
                      <input 
                        value={newWord.uz} 
                        onChange={(e) => setNewWord({...newWord, uz: e.target.value})}
                        className="w-full border border-gray-200 focus:border-[#3d6fe8] rounded-2xl px-5 py-4 text-lg"
                        placeholder="tanimoq"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-gray-500 mb-2">LEKSIYA RAQAMI</div>
                      <input 
                        type="number" 
                        value={newWord.lektion} 
                        onChange={(e) => setNewWord({...newWord, lektion: parseInt(e.target.value) || 1})}
                        className="w-full border border-gray-200 focus:border-[#3d6fe8] rounded-2xl px-5 py-4 text-lg"
                      />
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-2">MISOL (IHTIYORIY)</div>
                      <input 
                        value={newWord.example} 
                        onChange={(e) => setNewWord({...newWord, example: e.target.value})}
                        className="w-full border border-gray-200 focus:border-[#3d6fe8] rounded-2xl px-5 py-4 text-base"
                        placeholder="Ich erkenne ihn sofort..."
                      />
                    </div>
                  </div>
                  
                  <button 
                    onClick={addNewWord}
                    className="w-full bg-gradient-to-r from-[#7c3aed] to-[#3d6fe8] text-white py-4 rounded-2xl font-semibold text-base active:scale-[0.985] transition-transform"
                  >
                    + SO'ZNI QO'SHISH
                  </button>
                </div>
              </div>

              {/* Telegram */}
              <div className="lg:col-span-7 bg-white rounded-3xl p-8 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div className="uppercase text-xs font-semibold tracking-widest text-[#3d6fe8]">TELEGRAM BOT ULASH</div>
                  <div className="text-xs px-4 py-1 bg-emerald-100 text-emerald-700 rounded-3xl">Bot: @DeutschLernen_bot</div>
                </div>
                
                <div className="bg-[#f0f4ff] rounded-2xl p-6 mb-8 text-sm">
                  Bot orqali o'quvchilarning har bir faoliyati haqida xabar oling. 
                  Chat ID ni olish uchun botga /start yozing.
                </div>
                
                <div className="flex gap-4">
                  <input 
                    value={tgChatId} 
                    onChange={(e) => setTgChatId(e.target.value)}
                    placeholder="Chat ID (masalan: -4123987123)"
                    className="flex-1 px-6 py-4 border border-gray-200 rounded-2xl focus:outline-none focus:border-[#3d6fe8]"
                  />
                  <button onClick={saveTelegramConfig} className="bg-[#1a2f6e] text-white px-9 rounded-2xl text-sm font-semibold">SAQLASH</button>
                </div>
                
                <div className="flex gap-3 mt-4">
                  <button onClick={testTelegram} className="flex-1 py-3 border border-[#3d6fe8] text-[#1a2f6e] rounded-2xl text-sm font-medium">TEST XABAR YUBORISH</button>
                  <button onClick={regenerateAdminCode} className="flex-1 py-3 border border-amber-400 text-amber-700 rounded-2xl text-sm font-medium">YANGI ADMIN KODI</button>
                </div>
                
                <div className="mt-6 bg-amber-50 border border-amber-200 rounded-2xl p-5 text-xs">
                  <div className="font-semibold mb-2 text-amber-800">HOZIRGI ADMIN KODI:</div>
                  <div className="font-mono text-lg tracking-[4px] text-amber-900 bg-white px-5 py-3 inline-block rounded-xl border border-amber-300">{adminCode}</div>
                  <div className="text-amber-600 mt-4 text-[10px]">Boshqa foydalanuvchilarga adminlik berish uchun ushbu kodni ulashing.</div>
                </div>
              </div>

              {/* Sessions Table */}
              <div className="lg:col-span-12 bg-white rounded-3xl overflow-hidden shadow-sm">
                <div className="px-8 py-6 border-b flex items-center justify-between bg-[#f8f9ff]">
                  <div className="font-semibold flex items-center gap-3">
                    📊 O'QUVCHILAR FAOLIYATI 
                    <span className="text-xs font-normal text-gray-400">So'nggi 40 ta sessiya</span>
                  </div>
                  <div className="text-xs px-4 py-1 bg-white border rounded-3xl text-[#1a2f6e]">FIRESTORE DAN YUKLANDI</div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b text-xs text-left text-gray-500">
                        <th className="pl-8 py-5 font-normal">O'QUVCHI</th>
                        <th className="font-normal">SANA</th>
                        <th className="font-normal">TUR</th>
                        <th className="font-normal">LEKSIYA</th>
                        <th className="font-normal pr-8 text-right">NATIIJA</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm divide-y">
                      {sessions.length > 0 ? sessions.map((session, index) => (
                        <tr key={index} className="hover:bg-[#f8fbff]">
                          <td className="pl-8 py-5">
                            <div className="font-medium">{session.userName}</div>
                            <div className="text-xs text-gray-400">{session.userEmail}</div>
                          </td>
                          <td className="text-xs text-gray-500">
                            {session.timestamp?.toDate ? session.timestamp.toDate().toLocaleDateString('uz-UZ') : '—'}
                          </td>
                          <td>
                            <span className={`inline-block px-4 py-1 text-xs rounded-3xl ${session.type === 'test' ? 'bg-violet-100 text-violet-700' : 'bg-sky-100 text-sky-700'}`}>
                              {session.type === 'test' ? 'TEST' : 'FLASHCARD'}
                            </span>
                          </td>
                          <td className="font-medium text-[#1a2f6e]">{session.lektion}</td>
                          <td className="pr-8 text-right font-mono text-xs">
                            {session.type === 'test' ? (
                              <span className="text-emerald-600 font-semibold">{session.percent}%</span>
                            ) : (
                              <span className="opacity-60">Bajarildi</span>
                            )}
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={5} className="text-center py-16 text-gray-400">Hozircha hech qanday faoliyat yo'q. O'quvchilar mashq qilishni boshlashlari kerak.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Custom words list */}
            {customVocab.length > 0 && (
              <div className="bg-white rounded-3xl p-8">
                <div className="font-semibold mb-6 flex items-center gap-2">Qo'shimcha so'zlar ({customVocab.length})</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {customVocab.map((w, i) => (
                    <div key={i} className="flex justify-between items-center border border-gray-100 rounded-2xl px-6 py-5 hover:bg-[#f8f9ff]">
                      <div>
                        <div className="font-semibold">{w.de}</div>
                        <div className="text-sm text-gray-500">{w.uz}</div>
                      </div>
                      <button 
                        onClick={() => deleteWord(w.id, w.de)}
                        className="text-red-400 hover:text-red-600 text-xl leading-none"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* TOAST */}
      {toast && (
        <div className={`fixed bottom-6 right-6 px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 text-sm z-[999] ${toast.type === 'success' ? 'bg-emerald-700 text-white' : 'bg-red-600 text-white'}`}>
          {toast.type === 'success' ? '✓' : '⚠'} {toast.message}
        </div>
      )}

      {/* ADMIN CLAIM MODAL */}
      <AdminClaimModal />

      <div className="text-center text-[#6b7fc4] text-xs py-8 border-t mt-12">
        DeutschLernen — Firebase + Telegram bilan to'liq integratsiyalashgan o'quv platformasi • 2025
      </div>
    </div>
  );
}

export default App;


