import type {
  AssessmentQuestion,
  BadgeMeta,
  BambooSlatSpec,
  LabState,
  MissionMeta,
} from '../types/lab';

export const LAB_IDENTITY = {
  appName: 'ETHNO STEM LAB',
  tagline: 'From Local Wisdom to Future Innovation',
  teacher: 'Yeni Andriyani, S.Pd.',
  school: 'SD Negeri Karanggintung 06',
  subject: 'IPAS Kelas V • Fase C',
  programSummary:
    'Laboratorium maya interaktif untuk mengenal kearifan lokal Calung Banyumasan, membandingkan alat musik Nusantara, menguji bunyi bambu 3D, dan merakit prototipe calung jinjing secara aman.',
  cpUtama:
    'Menemukan keragaman budaya nasional dalam konteks kebhinnekaan berdasarkan pemahaman terhadap nilai-nilai kearifan lokal yang berlaku di wilayah tempat tinggal.',
  tpUtama:
    'Melalui eksplorasi budaya, simulasi laboratorium maya, dan proyek rekayasa sederhana, peserta didik mampu menjelaskan nilai kearifan lokal calung Banyumasan, membandingkannya dengan alat musik tradisional daerah lain dalam konteks kebinekaan, serta menunjukkan upaya pelestarian budaya melalui pembuatan dan pengujian prototipe calung jinjing.',
  cpStemNote:
    'Bunyi dan getaran digunakan sebagai materi pendukung STEM untuk memahami cara kerja alat musik bambu.',
  safetyShort:
    'Alat tajam (gergaji, pisau, bor) selalu ditangani orang dewasa. Siswa fokus mengukur, merakit aman, dan menguji bunyi.',
  prototypeShort:
    'Prototipe 5 bilah merupakan model belajar sederhana untuk siswa SD, bukan klaim laras tradisional Banyumasan yang autentik.',
  safetyNotice:
    'Keselamatan Kerja Proyek Fisik: Pemotongan, pembelahan, pelubangan bambu, dan penggunaan alat tajam (gergaji, pisau raut, bor) wajib ditangani oleh orang dewasa (guru atau orang tua). Siswa fokus pada pengukuran, perakitan aman, dan pengujian bunyi.',
  prototypeDisclaimer:
    'Catatan Adaptasi Edukatif: Prototipe calung jinjing 5 bilah di laboratorium ini adalah adaptasi edukatif sederhana untuk pembelajaran SD, bukan klaim bentuk lengkap ataupun laras tradisional Banyumasan yang autentik.',
} as const;

export const OFFICIAL_ASSETS = {
  // 6 Scenic Backgrounds
  bgPendhapa: '/assets/aistudio/Pendhapa_Jawa_di_Senja_Hari-1_c32ed555.png',
  bgWorkshopTrad: '/assets/aistudio/Bengkel_Calung_Bambu_Tradisional_Jawa-2_8944644e.png',
  bgLabAkustik: '/assets/aistudio/Laboratorium_Akustik_Bambu_Futuristik-3_10052b84.png',
  bgWorkshopTropis: '/assets/aistudio/Bengkel_Bambu_di_Pedesaan_Tropis-4_a8be9f64.png',
  bgGaleriNusantara: '/assets/aistudio/Galeri_Alat_Musik_Tradisional_Indonesia-5_99a9c9a2.png',
  bgPanggungFestival: '/assets/aistudio/Panggung_Festival_Nusantara_Saat_Senja-6_a36d8836.png',

  // 3 Characters & Mascot (Transparent PNG)
  charBanyu: '/assets/aistudio/Anak_Nusantara_Pembawa_Bambu_Tradisional_3fc9c56b.png',
  charLaras: '/assets/aistudio/Gadis_Batik_dengan_Tablet_dan_Bambu_685578c5.png',
  mascotCalung: '/assets/aistudio/Maskot_Calung_Ceria_Bermain_Bedug_4ccf2e4e.png',

  // 2 Standalone Props (Transparent PNG)
  calungJinjingLengkap: '/assets/aistudio/Calung_Jinjing_dengan_Tali_dan_Pemukul_1ec798ac.png',
  rangkaCalungKayu: '/assets/aistudio/Rangka_Calung_Jinjing_Kayu_Tradisional_a32a1643.png',

  // 1 Certificate Template
  certificateTemplate: '/assets/aistudio/Sertifikat_Ethno_STEM_Lab_Nusantara_acaf7a60.png',

  // 5 Infographics
  infoCalung3D: '/assets/aistudio/Infografis_3D_Calung_Jinjing_Banyumasan_6aed6b23.png',
  infoRangkaPemukul: '/assets/aistudio/Infografik_Model_Rangka_dan_Pemukul_Calung_059401db.png',
  infoTaliPengikat: '/assets/aistudio/Panduan_Model_Tali_Pengikat_Calung_a069c4f0.png',
  infoAlatUkurStem: '/assets/aistudio/Infografik_Alat_Ukur_STEM_Indonesia_373f8c92.png',
  infoAlatUkurProyek: '/assets/aistudio/Infografik_Alat_Ukur_Proyek_Calung_a34f5b06.png',

  // 6 Sliced Navigation Icons (from Ikon_Edukasi_Budaya_Nusantara)
  nav: {
    beranda: '/assets/sliced/nav_beranda.png',
    jelajahBudaya: '/assets/sliced/nav_jelajah_budaya.png',
    labBunyi: '/assets/sliced/nav_lab_bunyi.png',
    bengkelCalung: '/assets/sliced/nav_bengkel_calung.png',
    eksplorasiNusantara: '/assets/sliced/nav_eksplorasi_nusantara.png',
    pentasKarya: '/assets/sliced/nav_pentas_karya.png',
  },

  // Sliced Achievement Badges (from Lencana_Pencapaian_Ethno_STEM_Lab)
  bannerPencapaian: '/assets/sliced/banner_lencana_pencapaian.png',
  badges: {
    penjelajahIlmu: '/assets/sliced/badge_penjelajah_ilmu.png',
    pecintaBudaya: '/assets/sliced/badge_pecinta_budaya.png',
    penelitiBunyi: '/assets/sliced/badge_peneliti_bunyi.png',
    perancangCermat: '/assets/sliced/badge_perancang_cermat.png',
    perakitHandal: '/assets/sliced/badge_perakit_handal.png',
    eksperimenDigital: '/assets/sliced/badge_eksperimen_digital.png',
    musisiKreatif: '/assets/sliced/badge_musisi_kreatif.png',
    masterEthnoStem: '/assets/sliced/badge_master_ethno_stem.png',
  },

  // Sliced 7 Prestasi Badges (from Lencana_Prestasi_Ethno_STEM_Lab)
  prestasi: {
    culturalExplorer: '/assets/sliced/prestasi_cultural_explorer.png',
    nusantaraGuardian: '/assets/sliced/prestasi_nusantara_guardian.png',
    soundScientist: '/assets/sliced/prestasi_sound_scientist.png',
    bambooDesigner: '/assets/sliced/prestasi_bamboo_designer.png',
    littleEngineer: '/assets/sliced/prestasi_little_engineer.png',
    acousticMaster: '/assets/sliced/prestasi_acoustic_master.png',
    heritageHero: '/assets/sliced/prestasi_heritage_hero.png',
  },

  // Sliced 8 Medallions (from Kolase_Aset)
  medali: {
    bintang: '/assets/sliced/medali_bintang.png',
    calung: '/assets/sliced/medali_calung.png',
    lab: '/assets/sliced/medali_lab.png',
    piala: '/assets/sliced/medali_piala.png',
    ide: '/assets/sliced/medali_ide.png',
    nusantara: '/assets/sliced/medali_nusantara.png',
    musik: '/assets/sliced/medali_musik.png',
    aman: '/assets/sliced/medali_aman.png',
  },

  // Sliced Individual Lab & Nusantara Props (from Kolase_Aset)
  props: {
    calungDuduk: '/assets/sliced/prop_calung_duduk.png',
    calungGantung: '/assets/sliced/prop_calung_gantung.png',
    kumpulanBambu: '/assets/sliced/prop_kumpulan_bambu.png',
    rangkaBambu: '/assets/sliced/prop_rangka_bambu.png',
    pemukul: '/assets/sliced/prop_pemukul.png',
    mistarKayu: '/assets/sliced/prop_mistar_kayu.png',
    meteranGulung: '/assets/sliced/prop_meteran_gulung.png',
    taliRami: '/assets/sliced/prop_tali_rami.png',
    jangkaSorong: '/assets/sliced/prop_jangka_sorong.png',
    penggarisSegitiga: '/assets/sliced/prop_penggaris_segitiga.png',
    gong: '/assets/sliced/prop_gong.png',
    kendang: '/assets/sliced/prop_kendang.png',
    angklung: '/assets/sliced/prop_angklung.png',
    kolintang: '/assets/sliced/prop_kolintang.png',
    sasando: '/assets/sliced/prop_sasando.png',
    bingkaiKayu: '/assets/sliced/prop_bingkai_kayu.png',
    fotoCalungAsli: '/assets/sliced/prop_foto_calung_asli.png',
  },

  // Permanent Local Audio Assets
  audio: {
    backsound: '/assets/audio/backsound_calung.mp3',
    instruments: {
      calung: '/assets/audio/instruments/calung_bangumasan2.mp3',
      angklung: '/assets/audio/instruments/angklung.mp3',
      kolintang: '/assets/audio/instruments/kolintang.mp3',
      sasando: '/assets/audio/instruments/sasando.mp3',
      gong: '/assets/audio/instruments/gong.mp3',
      kendang: '/assets/audio/instruments/kendang.mp3',
    },
  },
} as const;

export const GENERATED_ASSETS = {
  bgForest: OFFICIAL_ASSETS.bgPendhapa,
  bgWorkshop: OFFICIAL_ASSETS.bgWorkshopTropis,
  bgPavilion: OFFICIAL_ASSETS.bgGaleriNusantara,
  charBanyu: OFFICIAL_ASSETS.charBanyu,
  charLaras: OFFICIAL_ASSETS.charLaras,
  mascotOwl: OFFICIAL_ASSETS.mascotCalung,
} as const;

export const MISSIONS: MissionMeta[] = [
  {
    id: 'discover',
    order: 1,
    title: 'Discover',
    mapTitle: 'Kenali Calung',
    indonesianTitle: 'Mengenal Kearifan Lokal Calung Banyumasan',
    guide: 'banyu',
    backdropTheme: 'forest',
    shortSummary: 'Sejarah, gotong royong, dan filosofi bambu wulung Banyumas.',
    objective: 'Menjelaskan asal-usul dan nilai kearifan lokal Calung Banyumasan.',
    navIconUrl: OFFICIAL_ASSETS.nav.jelajahBudaya,
    prestasiBadgeUrl: OFFICIAL_ASSETS.prestasi.culturalExplorer,
    medallionUrl: OFFICIAL_ASSETS.medali.calung,
  },
  {
    id: 'explore',
    order: 2,
    title: 'Explore',
    mapTitle: 'Jelajah Nusantara',
    indonesianTitle: 'Kebhinnekaan Alat Musik Tradisional Nusantara',
    guide: 'laras',
    backdropTheme: 'pavilion',
    shortSummary:
      'Bandingkan 6 alat musik Nusantara: Calung, Angklung, Kolintang, Sasando, Gong, dan Kendang.',
    objective: 'Membandingkan bahan, cara main, dan nilai budaya 6 alat musik Nusantara.',
    navIconUrl: OFFICIAL_ASSETS.nav.eksplorasiNusantara,
    prestasiBadgeUrl: OFFICIAL_ASSETS.prestasi.nusantaraGuardian,
    medallionUrl: OFFICIAL_ASSETS.medali.nusantara,
  },
  {
    id: 'investigate',
    order: 3,
    title: 'Investigate',
    mapTitle: 'Laboratorium Bunyi',
    indonesianTitle: 'Laboratorium Maya Getaran & Bunyi Bambu 3D',
    guide: 'banyu',
    backdropTheme: 'acoustic',
    shortSummary: 'Uji pukul 5 bilah bambu 3D, ubah ukuran, dan amati frekuensi ilustratif.',
    objective: 'Mengamati pengaruh ukuran bilah bambu terhadap tinggi-rendah bunyi.',
    navIconUrl: OFFICIAL_ASSETS.nav.labBunyi,
    prestasiBadgeUrl: OFFICIAL_ASSETS.prestasi.soundScientist,
    medallionUrl: OFFICIAL_ASSETS.medali.lab,
  },
  {
    id: 'design',
    order: 4,
    title: 'Design',
    mapTitle: 'Rancang Calung',
    indonesianTitle: 'Merancang Prototipe Calung Jinjing Edukatif',
    guide: 'laras',
    backdropTheme: 'blueprint',
    shortSummary: 'Rencanakan ukuran bilah, rangka aman, tali ikat, dan keselamatan kerja.',
    objective: 'Menyusun rancangan prototipe calung jinjing dengan prinsip keselamatan.',
    navIconUrl: OFFICIAL_ASSETS.props.penggarisSegitiga,
    prestasiBadgeUrl: OFFICIAL_ASSETS.prestasi.bambooDesigner,
    medallionUrl: OFFICIAL_ASSETS.medali.ide,
  },
  {
    id: 'create',
    order: 5,
    title: 'Create',
    mapTitle: 'Buat Calung',
    indonesianTitle: 'Bengkel Rakit 3D Calung Jinjing',
    guide: 'banyu',
    backdropTheme: 'workshop',
    shortSummary: 'Rakit 5 bilah bambu ke slot rangka kayu 3D lalu uji pukul pemukul.',
    objective: 'Merakit model prototipe calung jinjing secara urut dan fungsional.',
    navIconUrl: OFFICIAL_ASSETS.nav.bengkelCalung,
    prestasiBadgeUrl: OFFICIAL_ASSETS.prestasi.littleEngineer,
    medallionUrl: OFFICIAL_ASSETS.medali.aman,
  },
  {
    id: 'analyze',
    order: 6,
    title: 'Analyze',
    mapTitle: 'Uji Karya',
    indonesianTitle: 'Analisis Mikrofon Lokal & Catatan Uji Nyata',
    guide: 'laras',
    backdropTheme: 'acoustic',
    shortSummary: 'Ukur bunyi lewat mikrofon lokal atau manual: bedakan Hz puncak, nada dasar, dan dB.',
    objective: 'Membedakan puncak spektrum, nada dasar, serta level dB dalam uji coba berulang.',
    navIconUrl: OFFICIAL_ASSETS.medali.lab,
    prestasiBadgeUrl: OFFICIAL_ASSETS.prestasi.acousticMaster,
    medallionUrl: OFFICIAL_ASSETS.medali.musik,
  },
  {
    id: 'preserve',
    order: 7,
    title: 'Preserve',
    mapTitle: 'Lestarikan Budaya',
    indonesianTitle: 'Aksi Nyata Pelestarian Budaya Daerah',
    guide: 'banyu',
    backdropTheme: 'stage',
    shortSummary: 'Susun rencana kampanye pelestarian Calung Banyumasan di sekolah.',
    objective: 'Menunjukkan sikap dan rencana nyata pelestarian budaya Nusantara.',
    navIconUrl: OFFICIAL_ASSETS.nav.pentasKarya,
    prestasiBadgeUrl: OFFICIAL_ASSETS.prestasi.heritageHero,
    medallionUrl: OFFICIAL_ASSETS.medali.piala,
  },
];

export const DEFAULT_SLATS: BambooSlatSpec[] = [
  {
    id: 'bilah-1',
    label: 'Bilah 1 (Terpanjang)',
    slotIndex: 0,
    lengthCm: 44,
    diameterCm: 5.2,
    wallThicknessMm: 5.5,
    woodTone: '#7a8c45',
    traditionalRoleNote: 'Nada paling rendah dalam simulasi 5 bilah edukatif.',
  },
  {
    id: 'bilah-2',
    label: 'Bilah 2',
    slotIndex: 1,
    lengthCm: 39,
    diameterCm: 4.8,
    wallThicknessMm: 5.2,
    woodTone: '#8b994c',
    traditionalRoleNote: 'Nada rendah-menengah pada susunan prototipe jinjing.',
  },
  {
    id: 'bilah-3',
    label: 'Bilah 3',
    slotIndex: 2,
    lengthCm: 35,
    diameterCm: 4.5,
    wallThicknessMm: 5.0,
    woodTone: '#9fa554',
    traditionalRoleNote: 'Nada tengah sebagai penyeimbang melodi sederhana.',
  },
  {
    id: 'bilah-4',
    label: 'Bilah 4',
    slotIndex: 3,
    lengthCm: 31,
    diameterCm: 4.2,
    wallThicknessMm: 4.8,
    woodTone: '#b2ad58',
    traditionalRoleNote: 'Nada menengah-tinggi untuk pola ritmis ringan.',
  },
  {
    id: 'bilah-5',
    label: 'Bilah 5 (Terpendek)',
    slotIndex: 4,
    lengthCm: 27,
    diameterCm: 3.9,
    wallThicknessMm: 4.5,
    woodTone: '#c3b55f',
    traditionalRoleNote: 'Nada paling tinggi pada simulasi 5 bilah edukatif.',
  },
];

export interface TraditionalInstrumentInfo {
  id: string;
  name: string;
  origin: string;
  material: string;
  playMethod: string;
  culturalValue: string;
  imageUrl: string;
  audioUrl: string;
  audioTitle: string;
}

export const NUSANTARA_INSTRUMENTS: TraditionalInstrumentInfo[] = [
  {
    id: 'calung-banyumasan',
    name: 'Calung Banyumasan',
    origin: 'Banyumas, Jawa Tengah',
    material: 'Bambu wulung / bambu apus berongga',
    playMethod: 'Dipukul dengan pemukul (tabuh)',
    culturalValue:
      'Kesederhanaan, kebersamaan warga desa, keluwesan (cablaka), dan harmoni dengan alam bambu.',
    imageUrl: OFFICIAL_ASSETS.props.calungDuduk,
    audioUrl: OFFICIAL_ASSETS.audio.instruments.calung,
    audioTitle: 'Rekaman Calung Banyumasan',
  },
  {
    id: 'angklung',
    name: 'Angklung',
    origin: 'Jawa Barat',
    material: 'Bambu hitam / bambu ater',
    playMethod: 'Digoyangkan agar tabung bambu saling beradu',
    culturalValue:
      'Gotong royong dan kerja sama tim karena satu lagu dimainkan bersama banyak pemegang nada.',
    imageUrl: OFFICIAL_ASSETS.props.angklung,
    audioUrl: OFFICIAL_ASSETS.audio.instruments.angklung,
    audioTitle: 'Rekaman Angklung',
  },
  {
    id: 'kolintang',
    name: 'Kolintang',
    origin: 'Minahasa, Sulawesi Utara',
    material: 'Kayu ringan beresonansi (telur, bandaran, cempaka)',
    playMethod: 'Dipukul dengan stik pemukul berlapis kain',
    culturalValue:
      'Kebersamaan upacara adat, penghormatan leluhur, dan kreativitas seni masyarakat Minahasa.',
    imageUrl: OFFICIAL_ASSETS.props.kolintang,
    audioUrl: OFFICIAL_ASSETS.audio.instruments.kolintang,
    audioTitle: 'Rekaman Kolintang',
  },
  {
    id: 'sasando',
    name: 'Sasando',
    origin: 'Pulau Rote, Nusa Tenggara Timur',
    material: 'Daun lontar (haik), tabung bambu, dan dawai',
    playMethod: 'Dipetik dengan jari',
    culturalValue:
      'Kearifan memanfaatkan tumbuhan lokal dan ketekunan dalam seni musik tradisi Nusantara.',
    imageUrl: OFFICIAL_ASSETS.props.sasando,
    audioUrl: OFFICIAL_ASSETS.audio.instruments.sasando,
    audioTitle: 'Rekaman Sasando',
  },
  {
    id: 'gong',
    name: 'Gong',
    origin: 'Berbagai tradisi musik Nusantara',
    material: 'Perunggu atau logam tempa tradisional',
    playMethod: 'Dipukul dengan pemukul (tabuh) empuk',
    culturalValue:
      'Menjadi penanda ketenangan, penyeimbang tempo, dan simbol kebersamaan dalam ansambel tradisi.',
    imageUrl: OFFICIAL_ASSETS.props.gong,
    audioUrl: OFFICIAL_ASSETS.audio.instruments.gong,
    audioTitle: 'Rekaman Gong',
  },
  {
    id: 'kendang',
    name: 'Kendang',
    origin: 'Berbagai tradisi musik Nusantara',
    material: 'Kayu berongga dan membran kulit alami',
    playMethod: 'Ditepuk dengan telapak tangan atau pemukul khusus',
    culturalValue:
      'Mengatur irama dan menyatukan kekompakan gerak serta permainan seluruh pemusik dalam kelompok.',
    imageUrl: OFFICIAL_ASSETS.props.kendang,
    audioUrl: OFFICIAL_ASSETS.audio.instruments.kendang,
    audioTitle: 'Rekaman Kendang',
  },
];

export interface AudioAttributionItem {
  id: string;
  title: string;
  moduleUsage: string;
  fileName: string;
  creatorOrSource: string;
  licenseNote: string;
}

export const AUDIO_ATTRIBUTIONS: AudioAttributionItem[] = [
  {
    id: 'backsound-calung',
    title: 'Musik Latar Instrumental Calung Banyumasan',
    moduleUsage: 'Musik latar halaman pembuka, peta misi, dan modul baca',
    fileName: 'backsound_calung.mp3',
    creatorOrSource: 'Belum tercantum (diunggah oleh pengembang media)',
    licenseNote: 'Sumber tautan & lisensi resmi belum disertakan',
  },
  ...NUSANTARA_INSTRUMENTS.map((inst) => ({
    id: `audio-${inst.id}`,
    title: `${inst.audioTitle} (${inst.origin})`,
    moduleUsage:
      inst.id === 'calung-banyumasan'
        ? 'Misi 1 (Kenali Calung) & Misi 2 (Jelajah Nusantara)'
        : 'Misi 2 (Jelajah Nusantara)',
    fileName: inst.audioUrl.split('/').pop() ?? inst.id,
    creatorOrSource: 'Belum tercantum (diunggah oleh pengembang media)',
    licenseNote: 'Sumber tautan & lisensi resmi belum disertakan',
  })),
];

export const PRE_TEST_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'pre-1',
    topic: 'kearifan_lokal',
    question:
      'Calung Banyumasan adalah alat musik tradisional yang berasal dari wilayah Banyumas, Jawa Tengah. Bahan utama pembuatannya adalah...',
    options: [
      'Logam kuningan dan tembaga',
      'Bambu berongga seperti bambu wulung atau apus',
      'Kulit kerbau yang dikeringkan',
      'Pipa plastik dan kawat baja',
    ],
    correctIndex: 1,
    explanation:
      'Calung Banyumasan dibuat dari bilah atau tabung bambu (umumnya bambu wulung atau apus) yang memanfaatkan kearifan sumber daya alam sekitar.',
  },
  {
    id: 'pre-2',
    topic: 'kearifan_lokal',
    question:
      'Nilai kearifan lokal apa yang paling tercermin ketika masyarakat memainkan calung secara berkelompok?',
    options: [
      'Persaingan antar pemain agar paling keras suaranya',
      'Gotong royong, kebersamaan, dan keharmonisan sosial',
      'Menghindari kerja sama dengan warga desa lain',
      'Mengganti seluruh tradisi dengan musik elektronik',
    ],
    correctIndex: 1,
    explanation:
      'Permainan calung menuntut kekompakan irama antar pemain sehingga mencerminkan gotong royong dan kebersamaan warga.',
  },
  {
    id: 'pre-3',
    topic: 'kebhinnekaan',
    question:
      'Manakah pasangan alat musik tradisional dan cara memainkannya yang benar dalam keragaman budaya Nusantara?',
    options: [
      'Calung Banyumasan digoyangkan, Angklung dipetik',
      'Calung Banyumasan dipukul, Angklung digoyangkan, Sasando dipetik',
      'Sasando dipukul, Kolintang ditiup',
      'Kolintang digoyangkan, Calung ditiup',
    ],
    correctIndex: 1,
    explanation:
      'Setiap daerah memiliki teknik unik: Calung & Kolintang dipukul, Angklung digoyangkan, sedangkan Sasando dipetik.',
  },
  {
    id: 'pre-4',
    topic: 'pendukung_stem',
    question:
      'Sebagai materi pendukung STEM: ketika sebuah bilah bambu dipukul dengan pemukul, bunyi muncul karena bilah bambu tersebut...',
    options: [
      'Bergetar dan menggetarkan udara di sekitarnya serta di dalam rongga',
      'Berubah warna menjadi lebih gelap',
      'Memancarkan cahaya panas',
      'Berhenti bergerak seketika sebelum disentuh',
    ],
    correctIndex: 0,
    explanation:
      'Bunyi dihasilkan oleh benda yang bergetar. Rongga bambu ikut memperkuat resonansi bunyi.',
  },
  {
    id: 'pre-5',
    topic: 'pelestarian',
    question:
      'Saat membuat proyek prototipe calung jinjing sederhana di rumah atau sekolah, mengapa alat tajam seperti gergaji dan pisau harus ditangani orang dewasa?',
    options: [
      'Agar proyek selesai tanpa perlu diuji',
      'Untuk menjaga keselamatan siswa dari risiko luka dan kecelakaan kerja',
      'Karena siswa SD tidak boleh mengukur panjang bambu',
      'Agar bambu berubah menjadi logam',
    ],
    correctIndex: 1,
    explanation:
      'Keselamatan kerja adalah prioritas utama: alat tajam selalu ditangani oleh guru atau orang tua.',
  },
];

export const POST_TEST_QUESTIONS: AssessmentQuestion[] = [
  {
    id: 'post-1',
    topic: 'kearifan_lokal',
    question:
      'Mengapa masyarakat Banyumas memanfaatkan bambu sebagai bahan utama calung?',
    options: [
      'Karena bambu hanya tumbuh di daerah kutub',
      'Karena bambu melimpah di alam sekitar, ringan, berongga resonan, dan ramah lingkungan',
      'Karena bambu lebih berat daripada besi cor',
      'Karena bambu tidak bisa bergetar sama sekali',
    ],
    correctIndex: 1,
    explanation:
      'Kearifan lokal Banyumas memadukan ketersediaan alam (bambu wulung/apus) dengan pengetahuan bunyi untuk menciptakan seni rakyat yang akrab.',
  },
  {
    id: 'post-2',
    topic: 'kebhinnekaan',
    question:
      'Persamaan utama antara Calung Banyumasan (Jawa Tengah) dan Kolintang (Minahasa) dalam konteks kebhinnekaan adalah...',
    options: [
      'Keduanya dimainkan dengan cara ditiup',
      'Keduanya alat musik pukul bernada dari bahan alam (bambu/kayu) yang menumbuhkan kebersamaan',
      'Keduanya berasal dari satu kabupaten yang sama',
      'Keduanya menggunakan senar logam',
    ],
    correctIndex: 1,
    explanation:
      'Meski berasal dari budaya berbeda (Jawa Tengah dan Sulawesi Utara), keduanya memanfaatkan kekayaan alam lokal dengan teknik pukul dan semangat kebersamaan.',
  },
  {
    id: 'post-3',
    topic: 'kebhinnekaan',
    question:
      'Bagaimana sikap pelajar Pancasila menghadapi keragaman alat musik tradisional seperti Calung, Angklung, Kolintang, Sasando, Gong, dan Kendang?',
    options: [
      'Menganggap hanya musik daerah sendiri yang bagus',
      'Menghargai keunikan tiap daerah, mempelajarinya, dan bangga terhadap kebhinnekaan Indonesia',
      'Melarang pertunjukan musik daerah lain',
      'Menyembunyikan alat musik tradisional agar tidak dikenal',
    ],
    correctIndex: 1,
    explanation:
      'Kebhinnekaan berarti menghormati keunikan budaya setiap daerah sekaligus merawat jati diri lokal.',
  },
  {
    id: 'post-4',
    topic: 'pendukung_stem',
    question:
      'Dalam simulasi laboratorium maya 3D, jika bilah bambu dibuat lebih pendek (dengan bahan dan ketebalan serupa), bagaimana kecenderungan tinggi-rendah bunyinya?',
    options: [
      'Frekuensi cenderung lebih tinggi (bunyi lebih nyaring/tinggi)',
      'Frekuensi selalu turun menjadi nol',
      'Tidak ada perbedaan sama sekali',
      'Bilah berhenti menghasilkan getaran',
    ],
    correctIndex: 0,
    explanation:
      'Bilah bambu yang lebih pendek umumnya bergetar lebih cepat sehingga menghasilkan frekuensi (Hz) yang lebih tinggi.',
  },
  {
    id: 'post-5',
    topic: 'pendukung_stem',
    question:
      'Pada alat analisis mikrofon, mengapa angka "Puncak Spektrum (Hz)" dan "Nada Dasar (Hz)" bisa berbeda?',
    options: [
      'Karena satuan dB sama dengan satuan Hz',
      'Karena nada alat musik memiliki harmonik/overtone selain nada dasar, dan puncak spektrum bisa jatuh pada harmonik terkuat',
      'Karena mikrofon tidak pernah menangkap getaran',
      'Karena panjang bambu diukur dengan satuan liter',
    ],
    correctIndex: 1,
    explanation:
      'Hz mengukur frekuensi getaran (jumlah getaran per detik), sedangkan dB mengukur tingkat kekerasan/amplitudo sinyal. Overtones/harmonik dapat membuat puncak spektrum berbeda dari nada dasar.',
  },
  {
    id: 'post-6',
    topic: 'pendukung_stem',
    question:
      'Apa perbedaan utama antara satuan dB (desibel) dan Hz (hertz) pada pengamatan bunyi?',
    options: [
      'dB menyatakan warna bambu, Hz menyatakan berat bambu',
      'dB menyatakan tingkat kekuatan/kekerasan sinyal bunyi, sedangkan Hz menyatakan frekuensi getaran per detik',
      'Keduanya digunakan untuk mengukur panjang penggaris',
      'dB dan Hz selalu memiliki arti yang sama persis',
    ],
    correctIndex: 1,
    explanation:
      'Hz (hertz) berkaitan dengan frekuensi/tinggi-rendah nada, sedangkan dB berkaitan dengan intensitas atau keras-lemahnya sinyal suara.',
  },
  {
    id: 'post-7',
    topic: 'pelestarian',
    question:
      'Mengapa prototipe calung jinjing 5 bilah di proyek ini disebut sebagai adaptasi edukatif?',
    options: [
      'Karena ukurannya jauh lebih mahal dari gamelan keraton',
      'Karena disederhanakan agar aman, mudah dirakit, dan dipahami siswa SD, bukan menggantikan bentuk atau laras tradisional autentik',
      'Karena terbuat dari plastik seluruhnya',
      'Karena tidak boleh dimainkan oleh siapa pun',
    ],
    correctIndex: 1,
    explanation:
      'Jujur secara budaya dan ilmiah berarti menyadari bahwa prototipe sekolah adalah adaptasi belajar, sedangkan calung tradisional asli memiliki pakem laras dan bentuk khas seniman Banyumas.',
  },
  {
    id: 'post-8',
    topic: 'pelestarian',
    question:
      'Manakah tindakan nyata yang paling tepat untuk melestarikan Calung Banyumasan bagi siswa kelas V SD?',
    options: [
      'Menyimpan alat musik di gudang terkunci selamanya',
      'Mempelajari cerita budayanya, berlatih bermain bersama teman, dan mendokumentasikan karya di sekolah/keluarga',
      'Menghapus pelajaran seni budaya daerah',
      'Menyebut alat musik daerah kuno dan tidak relevan',
    ],
    correctIndex: 1,
    explanation:
      'Pelestarian budaya hidup melalui pembelajaran aktif, apresiasi karya seniman lokal, dan berbagi kepada generasi sebaya.',
  },
];

export const BADGES: BadgeMeta[] = [
  {
    id: 'badge-pretest',
    title: 'Penjelajah Ilmu',
    description: 'Menyelesaikan Asesmen Awal untuk memetakan pemahaman awal.',
    criteriaLabel: 'Selesaikan Asesmen Awal',
    accentColor: '#60A5FA',
    imageUrl: OFFICIAL_ASSETS.badges.penjelajahIlmu,
  },
  {
    id: 'badge-discover',
    title: 'Pecinta Budaya',
    description: 'Menyelesaikan misi Discover tentang kearifan lokal Calung Banyumasan.',
    criteriaLabel: 'Selesaikan Misi 1: Discover',
    accentColor: '#34D399',
    imageUrl: OFFICIAL_ASSETS.badges.pecintaBudaya,
  },
  {
    id: 'badge-explore',
    title: 'Penjaga Nusantara',
    description: 'Membandingkan alat musik Nusantara dengan penuh rasa hormat.',
    criteriaLabel: 'Selesaikan Misi 2: Explore',
    accentColor: '#FBBF24',
    imageUrl: OFFICIAL_ASSETS.prestasi.nusantaraGuardian,
  },
  {
    id: 'badge-investigate',
    title: 'Peneliti Bunyi',
    description: 'Melakukan eksperimen pukul 3D dan mencatat uji coba virtual.',
    criteriaLabel: 'Selesaikan Misi 3: Investigate',
    accentColor: '#2DD4BF',
    imageUrl: OFFICIAL_ASSETS.badges.penelitiBunyi,
  },
  {
    id: 'badge-design',
    title: 'Perancang Cermat',
    description: 'Menyusun rancangan prototipe dan komitmen keselamatan kerja.',
    criteriaLabel: 'Selesaikan Misi 4: Design',
    accentColor: '#F59E0B',
    imageUrl: OFFICIAL_ASSETS.badges.perancangCermat,
  },
  {
    id: 'badge-create',
    title: 'Perakit Handal',
    description: 'Merakit lengkap 5 bilah bambu berongga pada rangka kayu 3D.',
    criteriaLabel: 'Selesaikan Misi 5: Create',
    accentColor: '#A78BFA',
    imageUrl: OFFICIAL_ASSETS.badges.perakitHandal,
  },
  {
    id: 'badge-analyze',
    title: 'Eksperimen Digital',
    description: 'Mencatat pengulangan pengukuran spektrum/nada dasar/dB secara jujur.',
    criteriaLabel: 'Selesaikan Misi 6: Analyze',
    accentColor: '#F472B6',
    imageUrl: OFFICIAL_ASSETS.badges.eksperimenDigital,
  },
  {
    id: 'badge-preserve',
    title: 'Musisi Kreatif',
    description: 'Menyusun rencana aksi pelestarian Calung Banyumasan.',
    criteriaLabel: 'Selesaikan Misi 7: Preserve',
    accentColor: '#10B981',
    imageUrl: OFFICIAL_ASSETS.badges.musisiKreatif,
  },
  {
    id: 'badge-posttest',
    title: 'Master Ethno-STEM',
    description: 'Menyelesaikan seluruh perjalanan belajar dan Asesmen Akhir.',
    criteriaLabel: 'Selesaikan Asesmen Akhir',
    accentColor: '#F3C45B',
    imageUrl: OFFICIAL_ASSETS.badges.masterEthnoStem,
  },
];

export const INITIAL_LAB_STATE: LabState = {
  profile: {
    name: '',
    groupName: '',
    className: 'V',
    school: 'SD Negeri Karanggintung 06',
    teacher: 'Yeni Andriyani, S.Pd.',
    principal: '',
    avatar: 'banyu',
  },
  completedMissions: [],
  slats: DEFAULT_SLATS,
  workshopSlots: [null, null, null, null, null],
  workshopSafetyChecked: false,
  investigationTrials: [],
  micTrials: [],
  journalEntries: [],
  preTest: null,
  postTest: null,
  designPlan: {
    prototypeName: 'Prototipe Calung Jinjing Edukatif 5 Bilah',
    bambooType: 'Bambu Wulung / Apus Kering (Adaptasi Edukatif)',
    targetLengthsCm: [44, 39, 35, 31, 27],
    frameMaterial: 'Rangka Kayu Ringan & Tali Pengikat Lentur',
    safetyAdultChecked: false,
    educationalDisclaimerChecked: false,
    hypothesis: '',
  },
  preservationPlan: {
    pledgeTitle: '',
    targetAudience: 'Teman Kelas V & Warga Sekolah',
    actionSteps: '',
    culturalMessage: '',
  },
  visitedExploreInstruments: ['calung-banyumasan'],
  discoverReflectionSaved: false,
  musicEnabled: true,
};
