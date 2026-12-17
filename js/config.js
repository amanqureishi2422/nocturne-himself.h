/**
 * NOCTURNE — Central Configuration
 * 
 * Project Name: NOCTURNE (Eternity)
 * Theme: Midnight Romance
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NocturneConfig = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  return {
    // =========================================================================
    // 1. PROJECT METADATA
    // =========================================================================
    project: {
      name: "NOCTURNE",
      tagline: "A Little Place of Peace",
      theme: "Midnight Romance",
      deviceStorageKey: "nocturne_device_id"
    },

    // =========================================================================
    // 2B. PWA SEPARATE-ORIGIN CONFIGURATION (OPTIONAL)
    // To isolate Chrome and installed PWA sessions completely, deploy a second
    // Vercel domain/subdomain (e.g. "https://nocturne-pwa.vercel.app") from the
    // same repo and paste its origin below. Leave "" for single-origin mode.
    // =========================================================================
    pwa: {
      dedicatedOrigin: "https://nocturne-himself-h-pn9u.vercel.app"
    },

    // =========================================================================
    // 3. MOOD SELECTION & FUTURE VIDEO CONFIGURATION
    // When video files and exact Surah/Ayat references are provided in the future,
    // they will be mapped here.
    // =========================================================================
    moods: {
      Anxious: {
        id: "Anxious",
        label: "Anxious",
        icon: "≈",
        feeling: "When everything feels a little too much.",
        hasVideo: false
      },
      Sad: {
        id: "Sad",
        label: "Feeling sad",
        icon: "☾",
        feeling: "For the moments that feel heavy.",
        hasVideo: false
      },
      Overthinking: {
        id: "Overthinking",
        label: "Overthinking",
        icon: "✳",
        feeling: "When your thoughts won't slow down.",
        hasVideo: false
      },
      Peace: {
        id: "Peace",
        label: "Need peace",
        icon: "☼",
        feeling: "When you just need a quiet moment.",
        hasVideo: false
      },
      Grateful: {
        id: "Grateful",
        label: "Feeling grateful",
        icon: "✧",
        feeling: "For a moment of thankfulness.",
        hasVideo: false
      },
      Confused: {
        id: "Confused",
        label: "Confused",
        icon: "?",
        feeling: "When nothing quite makes sense right now.",
        hasVideo: false
      },
      Frustrated: {
        id: "Frustrated",
        label: "Frustrated",
        icon: "↯",
        feeling: "When everything keeps getting on your nerves.",
        hasVideo: false
      },
      Loved: {
        id: "Loved",
        label: "Loved",
        icon: "♡",
        feeling: "For when you feel held and cared for.",
        hasVideo: false
      },
      Anger: {
        id: "Anger",
        label: "Anger",
        icon: "△",
        feeling: "When the fire inside needs to settle.",
        hasVideo: false
      },
      Patience: {
        id: "Patience",
        label: "Need patience",
        icon: "◎",
        feeling: "When waiting feels heavier than usual.",
        hasVideo: true,
        videoPath: "Quran videos/Patience.mp4",
        aspectRatio: "9/16",
        surah: "Surah Al-Baqarah",
        ayat: "Ayat 152 to 154"
      },
      Hopeless: {
        id: "Hopeless",
        label: "Feeling Hopeless",
        icon: "☁",
        feeling: "When it's hard to see the light ahead.",
        hasVideo: false
      },
      Helpless: {
        id: "Helpless",
        label: "Helpless",
        icon: "◇",
        feeling: "When things feel beyond your control.",
        hasVideo: false
      }
    },

    // =========================================================================
    // 4. FUTURE AUDIO COLLECTIONS (SONGS, VOICE NOTES, SLEEP)
    // Place future local audio files in: assets/audio/<fileName>
    // =========================================================================
    collections: {
      songs: {
        folder: "Songs/",
        items: [
          {
            id: "song-1",
            title: "Pal Pal Dil Ke Paas",
            artist: "My Songs · Collection 01",
            file: "Pal Pal Dil Ke Paas.mp3"
          },
          {
            id: "song-2",
            title: "Kinna Chir",
            artist: "My Songs · Collection 01",
            file: "Kinna Chir.mp3"
          },
          {
            id: "song-3",
            title: "Perfect",
            artist: "My Songs · Collection 01",
            file: "Perfect.mp3"
          }
        ]
      },
      voiceNotes: {
        folder: "assets/audio/",
        items: []
      },
      sleepNotes: {
        folder: "No Sleep/",
        items: [
          {
            id: "sleep-1",
            title: "By The Shore, Tonight",
            subtitle: "Late Night · Sleep Voice Note",
            file: "By The Shore, Tonight.mp3"
          }
        ]
      }
    },

    // =========================================================================
    // 5. INTIMATE URDU SHAYARI (SINGLE ENTRY)
    // Replace `text` with your chosen Urdu Shayari when ready.
    // =========================================================================
    shayari: {
      text: "",
      attribution: ""
    },

    // =========================================================================
    // 6. SUPPLICATIONS (DUAS)
    // Add new supplications here; list & detail view scale automatically.
    // =========================================================================
    supplications: {
      folder: "Supplications/",
      items: [
        {
          id: "dua-world-hereafter",
          title: "For Good in This World & the Hereafter",
          reference: "Surah Al-Baqarah, 2:201",
          file: "World & Hereafter.png",
          translation: "Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire."
        },
        {
          id: "dua-distress-hardship",
          title: "In Distress & Hardship — Dua of Prophet Yunus",
          reference: "Surah Al-Anbiya, 21:87",
          file: "Distress and Hardship.png",
          translation: "There is no deity except You; exalted are You. Indeed, I have been of the wrongdoers."
        },
        {
          id: "dua-distressed",
          title: "When You Feel Distressed",
          subtitle: "Ya Hayyu Ya Qayyum, bi rahmatika astaghith.",
          reference: "Sunan Abi Dawud 5090",
          category: "relief",
          compactArtwork: true,
          file: "Ya Hayyu.png",
          translation: "O Ever-Living, O Sustainer, by Your mercy I seek help.",
          note: "When you feel distressed — a supplication taught by the Prophet ﷺ.",
          source: "Sunan Abi Dawud 5090."
        },
        {
          id: "dua-ease-task",
          title: "When You Need Ease in a Difficult Task",
          subtitle: "Dua of Musa (AS) — Quran 20:25–28",
          reference: "Surah Taha, 20:25–28",
          category: "relief",
          compactArtwork: true,
          file: "Rabbi.png",
          translation: "My Lord, expand my chest, ease my task, untie the knot from my tongue, so that they may understand my speech.",
          note: "When you need ease in a difficult task (Dua of Musa (AS) — Quran 20:25–28).",
          source: "Quran, Surah Taha 20:25–28."
        },
        {
          id: "dua-baqarah-286",
          title: "For Forgiveness, Mercy, Ease & Protection",
          reference: "Surah Al-Baqarah, 2:286",
          category: "forgiveness",
          file: "Seeks Allah's forgiveness, mercy, ease in difficulties and protection.png",
          translation: "Our Lord, do not impose blame upon us if we have forgotten or erred. Our Lord, and lay not upon us a burden like that which You laid upon those before us. Our Lord, and burden us not with that which we have no ability to bear. And pardon us; and forgive us; and have mercy upon us. You are our protector, so give us victory over the disbelieving people."
        },
        {
          id: "dua-baqarah-285-286",
          title: "Protection and Blessing",
          reference: "Surah Al-Baqarah, 2:285–286",
          category: "protection",
          showBismillah: true,
          pages: [
            {
              label: "Ayah 285",
              verseNumber: "285",
              file: "Surah Baqarah 285.png",
              mobileFile: "Surah Baqarah 285-mobile.png",
              translation: "The Messenger \u02F9firmly\u02FA believes in what has been revealed to him from his Lord, and so do the believers. They \u02F9all\u02FA believe in Allah, His angels, His Books, and His messengers. \u02F9They proclaim,\u02FA \u201CWe make no distinction between any of His messengers.\u201D And they say, \u201CWe hear and obey. \u02F9We seek\u02FA Your forgiveness, our Lord! And to You \u02F9alone\u02FA is the final return.\u201D"
            },
            {
              label: "Ayah 286",
              verseNumber: "286",
              file: "Surah Baqarah 286.png",
              mobileFile: "Surah Baqarah 286-mobile.png",
              translation: "Allah does not require of any soul more than what it can afford. All good will be for its own benefit, and all evil will be to its own loss. \u02F9The believers pray,\u02FA \u201COur Lord! Do not punish us if we forget or make a mistake. Our Lord! Do not place a burden on us like the one you placed on those before us. Our Lord! Do not burden us with what we cannot bear. Pardon us, forgive us, and have mercy on us. You are our \u02F9only\u02FA Guardian. So grant us victory over the disbelieving people.\u201D"
            }
          ],
          source: "Quran, Surah Al-Baqarah 2:285–286."
        },
        {
          id: "dua-surah-nas",
          title: "Surah An-Naas",
          reference: "Surah An-Naas, 114:1–6",
          category: "protection",
          showBismillah: true,
          file: "Surah Nas.png",
          translations: [
            {
              label: "1",
              text: "Say, \u02F9O Prophet,\u02FA \u201CI seek refuge in the Lord of humankind,"
            },
            {
              label: "2",
              text: "the Master of humankind,"
            },
            {
              label: "3",
              text: "the God of humankind,"
            },
            {
              label: "4",
              text: "from the evil of the lurking whisperer\u2014"
            },
            {
              label: "5",
              text: "who whispers into the hearts of humankind\u2014"
            },
            {
              label: "6",
              text: "from among jinn and humankind.\u201D"
            }
          ],
          source: "Quran, Surah An-Naas 114:1–6."
        },
        {
          id: "dua-surah-ikhlas",
          title: "Surah Al-Ikhlas",
          reference: "Surah Al-Ikhlas, 112:1–4",
          category: "protection",
          showBismillah: true,
          file: "Surah Ikhlas.png",
          translations: [
            {
              label: "1",
              text: "Say, \u02F9O Prophet,\u02FA \u201CHe is Allah\u2014One \u02F9and Indivisible\u02FA;"
            },
            {
              label: "2",
              text: "Allah\u2014the Sustainer \u02F9needed by all\u02FA."
            },
            {
              label: "3",
              text: "He has never had offspring, nor was He born."
            },
            {
              label: "4",
              text: "And there is none comparable to Him.\u201D"
            }
          ],
          source: "Quran, Surah Al-Ikhlas 112:1–4."
        },
        {
          id: "dua-surah-kafirun",
          title: "Surah Al-Kafirun",
          reference: "Surah Al-Kafirun, 109:1–6",
          category: "protection",
          showBismillah: true,
          file: "Surah Kafirun.png",
          translations: [
            {
              label: "1",
              text: "Say, \u02F9O Prophet,\u02FA \u201CO you disbelievers!"
            },
            {
              label: "2",
              text: "I do not worship what you worship,"
            },
            {
              label: "3",
              text: "nor do you worship what I worship."
            },
            {
              label: "4",
              text: "I will never worship what you worship,"
            },
            {
              label: "5",
              text: "nor will you ever worship what I worship."
            },
            {
              label: "6",
              text: "You have your way, and I have my Way.\u201D"
            }
          ],
          source: "Quran, Surah Al-Kafirun 109:1–6."
        },
        {
          id: "dua-surah-falaq",
          title: "Surah Al-Falaq",
          reference: "Surah Al-Falaq, 113:1–5",
          category: "protection",
          showBismillah: true,
          file: "Surah Falaq.png",
          translations: [
            {
              label: "1",
              text: "Say, \u02F9O Prophet,\u02FA \u201CI seek refuge in the Lord of the daybreak"
            },
            {
              label: "2",
              text: "from the evil of whatever He has created,"
            },
            {
              label: "3",
              text: "and from the evil of the night when it grows dark,"
            },
            {
              label: "4",
              text: "and from the evil of those \u02F9witches casting spells by\u02FA blowing onto knots,"
            },
            {
              label: "5",
              text: "and from the evil of an envier when they envy.\u201D"
            }
          ],
          source: "Quran, Surah Al-Falaq 113:1–5."
        },
        {
          id: "dua-ayat-al-kursi",
          title: "Ayat Al Kursi",
          reference: "Surah Al-Baqarah, 2:255",
          category: "protection",
          portraitArtwork: true,
          file: "ayat kursi.png",
          translation: "Allah! There is no god \u02F9worthy of worship\u02FA except Him, the Ever-Living, All-Sustaining. Neither drowsiness nor sleep overtakes Him. To Him belongs whatever is in the heavens and whatever is on the earth. Who could possibly intercede with Him without His permission? He \u02F9fully\u02FA knows what is ahead of them and what is behind them, but no one can grasp any of His knowledge\u2014except what He wills \u02F9to reveal\u02FA. His Seat encompasses the heavens and the earth, and the preservation of both does not tire Him. For He is the Most High, the Greatest.",
          source: "Quran, Surah Al-Baqarah 2:255."
        },
        {
          id: "dua-rabbana-taqabbal",
          title: "When You Want Allah to Accept Your Deeds",
          reference: "Surah Al-Baqarah, 2:127",
          category: "daily",
          compactArtwork: true,
          file: "rabbana-taqabbal.png",
          translation: "Our Lord, accept from us. Indeed, You are the All-Hearing, All-Knowing.",
          note: "When you want Allah to accept your deeds.",
          source: "Quran, Surah Al-Baqarah 2:127."
        },
        {
          id: "dua-firm-guidance",
          title: "To Remain Firm in Guidance",
          reference: "Surah Ali 'Imran, 3:8",
          category: "daily",
          compactArtwork: true,
          file: "Surah-Imran.png",
          translation: "Our Lord, do not let our hearts deviate after You have guided us, and grant us mercy from Yourself. Indeed, You are the Bestower.",
          note: "A prayer to remain firm in guidance.",
          source: "Quran, Surah Ali 'Imran 3:8."
        },
        {
          id: "dua-araf-126",
          title: "For Patience & Steadfastness in Faith",
          subtitle: "Rabbanaa afrigh 'alaynaa sabran wa tawaffanaa muslimeen.",
          reference: "Surah Al-A\u2018raf, 7:126",
          category: "patience",
          compactArtwork: true,
          file: "Surah-Ar.png",
          translation: "Our Lord, pour patience upon us, and let us die as Muslims.",
          source: "Quran, Surah Al-A\u2018raf 7:126."
        },
        {
          id: "dua-baqarah-250",
          title: "For Patience & Firm Footing",
          subtitle: "Rabbanaa afrigh 'alaynaa sabran wa thabbit aqdaamanaa.",
          reference: "Surah Al-Baqarah, 2:250",
          category: "patience",
          compactArtwork: true,
          file: "Surah-250.png",
          translation: "Our Lord, pour patience upon us and make our feet firm.",
          source: "Quran, Surah Al-Baqarah 2:250."
        },
        {
          id: "dua-ibrahim-12",
          title: "For Trust in Allah Through Harm",
          subtitle: "Wa maa lanaa allaa natawakkala 'alallaahi wa qad hadaanaa subulanaa, wa lanasbiranna 'alaa maa aadhaytumoona, wa 'alallaahi falyatawakkalil-mutawakkiloon.",
          reference: "Surah Ibrahim, 14:12",
          category: "patience",
          compactArtwork: true,
          file: "14-12.png",
          translation: "Why should we not put our trust in Allah when He has guided us to our ways? We will surely be patient with the harm you cause us. Let those who trust put their trust in Allah.",
          source: "Quran, Surah Ibrahim 14:12."
        },
        {
          id: "dua-kahf-10",
          title: "For Mercy & Right Guidance",
          subtitle: "Rabbanaa aatinaa min ladunka rahmatan wa hayyi\u2019 lanaa min amrinaa rashadaa.",
          reference: "Surah Al-Kahf, 18:10",
          category: "patience",
          compactArtwork: true,
          file: "18-10.png",
          translation: "Our Lord, grant us mercy from Yourself and guide us rightly through our situation.",
          source: "Quran, Surah Al-Kahf 18:10."
        }
        /*
        // Placeholder template for future supplications (see dua.txt for removed entries):
        ,{
          id: "dua-placeholder",
          title: "Title / When to read",
          subtitle: "Optional subtitle or reference",
          category: "relief", // relief | protection | forgiveness | faith | character | daily
          transliteration: "Transliterated dua text...",
          meaning: "English meaning...",
          source: "Quran / Hadith source...",
          note: "Optional reflection note..."
        }
        */
      ]
    },

    // =========================================================================
    // 7. BONUS DHIKR (DIGITAL TASBEEH)
    // Add new dhikr entries here; list & independent counters scale automatically.
    // =========================================================================
    bonusDhikr: [
      {
        id: "astagh",
        phrase: "Astaghfirullah",
        meaning: '"I seek forgiveness from Allah." A sincere acknowledgement of our shortcomings and a return to His mercy. The Prophet (peace be upon him) said: "By Allah, I seek forgiveness and repent to Him more than seventy times a day." — Bukhari 6307. Saying it with presence is what counts.'
      },
      {
        id: "subhan",
        phrase: "SubhanAllah",
        meaning: '"Glory be to Allah." An expression of wonder — acknowledging that Allah is free from all imperfection. Allah says: "Exalt the name of your Lord, the Most High." (Qur\'an 87:1). The Prophet (peace be upon him) said two phrases are beloved to Allah and light on the tongue: SubhanAllahi wa bihamdihi, SubhanAllahil-\'Azeem. — Bukhari 6682.'
      },
      {
        id: "dhikr-tahlil",
        phrase: "La ilaha illAllahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa ala kulli shay'in Qadir",
        meaning: "There is no deity worthy of worship except Allah alone, without partner. To Him belongs the dominion and all praise, and He is over all things capable.",
        virtue: "Virtue: Reciting it 100 times in a day brings the reward of freeing 10 slaves, 100 good deeds are recorded, 100 sins are erased, and protection from Shaytan until evening.",
        source: "Source: Sahih al-Bukhari 3293, Sahih Muslim 2691"
      },
      {
        id: "dhikr-subhan-bihamdihi",
        phrase: "SubhanAllahi wa bihamdihi",
        meaning: "Glory be to Allah and praise be to Him.",
        virtue: "Virtue: Reciting this 100 times in a day is associated with forgiveness of sins, even if they are as abundant as the foam of the sea.",
        source: "Source: Sahih al-Bukhari 6405, Sahih Muslim 2691"
      },
      {
        id: "dhikr-two-phrases",
        phrase: "SubhanAllahi wa bihamdihi, SubhanAllahil-Azim",
        meaning: "Glory be to Allah and praise be to Him; Glory be to Allah, the Magnificent.",
        virtue: "Virtue: Two words that are light on the tongue, heavy on the scale and beloved to the Most Merciful.",
        source: "Source: Sahih al-Bukhari 6406, Sahih Muslim 2694"
      },
      {
        id: "dhikr-hawqalah",
        phrase: "La hawla wa la quwwata illa billah",
        meaning: "There is no power and no strength except through Allah.",
        virtue: "Virtue: Described by the Prophet ﷺ as a treasure from the treasures of Paradise.",
        source: "Source: Sahih al-Bukhari 6384, Sahih Muslim 2704"
      },
      {
        id: "dhikr-alhamdulillah",
        phrase: "Alhamdulillah",
        meaning: "All praise belongs to Allah.",
        virtue: "Virtue: Praise of Allah fills the scale.",
        source: "Source: Sahih Muslim 223"
      },
      {
        id: "dhikr-astaghfirullah-short",
        phrase: "Astaghfirullah",
        meaning: "My Lord, forgive me.",
        virtue: "Basis: A Quranic supplication in meaning; a very short invocation of forgiveness."
      },
      {
        id: "dhikr-hasbunallah",
        phrase: "Hasbunallahu wa ni'mal wakeel",
        meaning: "Allah is sufficient for us, and He is the best disposer of affairs.",
        source: "Source: Quran 3:173"
      },
      {
        id: "dhikr-rabbana-hamd",
        phrase: "Rabbana lakal-hamd",
        meaning: "Our Lord, to You belongs all praise.",
        source: "Source: Sahih al-Bukhari 796, Sahih Muslim 411 (in the prayer)."
      }
    ],

    // =========================================================================
    // 8. HARF-E-DIL (حرفِ دل) — URDU POETRY & SHAYARI
    // Add poetry entries here: { id, title, poet (optional), lines }
    // =========================================================================
    harfEDil: {
      items: [
        {
          id: "qarar-e-dil",
          title: "Qarar e dil",
          lines: [
            "Meri har dua ka roshan armaan hai aap,",
            "Meri beqarar rooh ka itminaan hai aap.",
            "Mere lafzon ko milti hai adab ki zubaan,",
            "Mere ishq ki sabse haseen pehchaan hai aap.",
            "Na chaand ki khwahish hai, na falak ki justuju,",
            "Mere chhote se jahaan ka aasman hai aap.",
            "Mai ishq ko sirf paana hi mohabbat nhi samajhta,",
            "Meri nazron me uska sabse haseen maqam hai aap.",
            "Meri khamoshiyo ko bhi samajh lene ka hunar,",
            "Mere be-lafz ehsaason ka tarjuman hai aap.",
            "Aapki izzat meri chahat se kabhi kam na hogi,",
            "Mere har khwaab ki pehli shart aur imaan hai aap."
          ].join("\n")
        },
        {
          id: "husn-e-bayaan",
          title: "Husn-e-Bayaan",
          lines: [
            "Aapko dekh ke chehre pe nikhaar aata hai,",
            "Jaise veeraan gulistaan me bahaar aata hai.",
            "Aapki saadgi ka kuch aisa asar hai,",
            "Husn ko bhi aap par aitbaar aata hai.",
            "Aap haste hai toh dil ko sukoon milta hai,",
            "Jaise bechain samandar ko qaraar aata hai.",
            "Aapki guftagu mein ajab si mithaas hai,",
            "Har lafz dil mein banke khumaar aata hai.",
            "Aapka zikr bhi aaye toh karam lagta hai,",
            "Jaise labon pe koi zikr-e-dua baar-baar aati hai.",
            "Aapko chaahna bas chaahna nhi janaab,",
            "Yeh woh jazba hai jismein adab beshumaar aata hai."
          ].join("\n")
        },
        {
          id: "shokhi-e-ada",
          title: "Shokhi-e-Ada",
          lines: [
            "Aapki shararat me ek dilkashi si rehti hai, Sanjeeda si mehfil bhi hasi se bhari rehti hai.",
            "Aap baat baat par yun muskura diya na kare,",
            "Fir der tak fiza me wahi roshni rehti hai.",
            "Aapke nakhre bhi kya khoob ghazab dhaate hai, Har ek ada me ek nayi dilkashi rehti hai.",
            "Aapki shararat mein bhi ek saleeqa sa hai, Jaise har ada ko Khuda ne sanwaara hua hai.",
            "Na takalluf ki zaroorat, na alfaaz ka hunar, Aap saamne hon toh har baat haseen rehti hai.",
            "Aapko dekh kar ek raaz samajh aata hai, Khushi sirf ek ehsaas nhi, ek shakhs bhi hoti hai"
          ].join("\n")
        },
        {
          id: "sab-kuch-unka",
          title: "Sab Kuch Unka",
          lines: [
            "Meri taqdeer ke har panne pe naam unka ,",
            "Mere har khwaab ki manzil, har mukaam unka,",
            "Mai joh likhta hu, usme bhi paighaam unka ,",
            "Meri ghazlon ke har ek sher me inaam unka.",
            "Zamaane bhar ki nazar me mera joh bhi anjaam ho,",
            "Mere hisse ka har ek khoobsurat anjaam unka.",
            "Joh kuch mera h sabh kuchhhh,unkaaaaaaa.",
            "Unse zyada kasam se humko koi khaas hi nhi h,khyaal h badaa unkaaaaaaaa.",
            "Na daulat ka nasha hai, na shohrat ka khumaar hai,",
            "Mujhe toh bas unke hone ka aitbaar hai.",
            "Hazaaron chehre milenge is duniya ke bazaar me,",
            "Magar ek hi naam basa hai mere dil-o-qaraar me.",
            "Koi poochhe mujhse ke itni khaas kyu haiwoh,",
            "Mai kahu, sawaal hi galat hai — meri har baat hai woh."
          ].join("\n")
        },
        {
          id: "la-jawaab",
          title: "La-Jawaab",
          lines: [
            "Aapki apni ek pehchaan hai, koi aam pehchaan nhi,",
            "Aapka apna raasta hai, koi aam raasta nhi.",
            "Aap baat karti hai toh lehja badal jaata hai,",
            "Sakht se sakht mauzu bhi aasaan nazar aata hai.",
            "Aapki soch me ek khoobsurat si gehraai hai,",
            "Aapki baato me aksar ek nayi samajh aayi hai.",
            "Main apni pasand ke paimaane banata raha,",
            "Aapko dekha toh har paimaana badalta raha.",
            "Aapki saadgi me bhi ek alag hi baat hai,",
            "Na koi banaawat, na dikhawa — bas apna andaaz hai.",
            "Kuch log apni pehchaan ke liye naam dhoondte hai,",
            "Aapka zikr ho toh naam ki zaroorat hi nhi.",
            "Koi poochhe ki aap me aakhir khaas kya hai,",
            "Mai kahu,aapko samajhna aasaan hota,toh aap la-jawaab kyun hote?"
          ].join("\n")
        }
      ]
    }
  };
});
