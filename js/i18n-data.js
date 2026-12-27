/* ==========================================================================
   Sarajevo Diplomacy Forum '27 (SDF '27) - Trilingual Diplomatic Copy & Dossiers
   Languages : English (en) | Bosnian / Bosanski (bs) | Turkish / Türkçe (tr)
   Globals   : window.SDF_I18N, window.SDF_DELEGATIONS (classic JS, file:/// safe)
   Mandate   : Official calendar dates only (3–6 May 2027, March/April 2027);
               strictly zero participant counts, seat quotas, or headcounts.
   ========================================================================== */
(function (global) {
  'use strict';

  var SDF_I18N = {
    en: {
      metaTitle: 'Sarajevo Diplomacy Forum ’27 - From Sarajevo to a More Peaceful World',
      nav: {
        indexBtn: 'Menu',
        introBtn: 'Intro',
        applyBtn: 'Apply',
        homeBtn: 'Home',
        closeBtn: 'Close',
        chaptersLabel: 'Pages',
        delegationsLabel: 'Participating Delegations',
        about: 'About',
        program: 'Programme',
        delegations: 'Delegations',
        organizers: 'Organisers',
        partnership: 'Partnership'
      },
      intro: {
        crestLabel: 'Sarajevo Diplomacy Forum ’27',
        dateVenue: '3–6 May 2027 · International University of Sarajevo',
        motto: '“From Sarajevo to a More Peaceful World”',
        subtitle: 'International Humanitarian Diplomacy Forum & Ministerial Council Simulation',
        enterBtn: 'Enter Forum',
        skipBtn: 'Skip Intro'
      },
      hero: {
        dateVenue: '3–6 May 2027 · International University of Sarajevo',
        title: 'Sarajevo Diplomacy Forum\u00A0’27',
        motto: '“From Sarajevo to a More Peaceful World”',
        inspectBtn: 'Dossier',
        summary: 'A four-day humanitarian diplomacy forum and ministerial simulation for students and young professionals.',
        applyBtn: 'Apply to the Forum',
        exploreDelegationsBtn: 'Explore Delegations',
        dragHint: 'Drag · Scroll · Arrow Keys',
        stageBadge: 'Ministerial Summit Stage',
        prevLabel: 'Previous Delegation',
        nextLabel: 'Next Delegation'
      },
      chamber: {
        pullLabel: 'Delegations',
        title: 'Delegation Flag Avenue',
        closeBtn: 'Return to Hall',
        openDossierBtn: 'Open Dossier',
        photoCredit: 'Photo: ZhaoFJx · CC BY-SA 4.0',
        dragHint: 'Drag · Scroll · Arrow Keys'
      },
      /* missionText and visionText: "[draft|agreed]" is swapped on scroll by js/home-motion.js */
      home: {
        topics: [
          ['Srebrenica', 'Gaza', 'The future of war', 'Forgotten crises', 'Peace'],
          ['Diplomacy', 'Press', 'Health', 'Negotiation', 'Law', 'Economy', 'Agreement']
        ],
        whoHeading: 'Who are we?',
        whoText: 'We are the IUS Law Club in Sarajevo and Genç Diplomasi Derneği, a youth diplomacy association in Türkiye. We bring together young people interested in law and diplomacy, and give them a place to speak, negotiate and create together.',
        cardsHeading: 'Countries at the table',
        cardsLead: 'Choose a card to open that country’s file.',
        textHeading: 'Our words, agreed',
        textLead: 'In diplomacy, words that are still disputed stay in square brackets. The brackets go once everyone agrees.',
        article: 'Article',
        agreed: 'Agreed',
        missionHeading: 'Our mission',
        missionText: 'To bring young people from different countries to [separate rooms|the same table] in Sarajevo, so they can [watch|discuss] humanitarian crises and [wait for|write] shared proposals for solving them.',
        visionHeading: 'Our vision',
        visionText: 'A world where young people [only listen|have a say] when peace and human rights are discussed. We want Sarajevo to be a [one-time|lasting] meeting place where that voice is heard.',
        tracksLead: 'Four working rooms and three ministerial committees sit around the same table. Choose a seat to see its topic.',
        tracks: [
          { kind: 'Working room', title: 'Press', desc: 'Reporting on crises, countering false information and accurate news from conflict zones.' },
          { kind: 'Working room', title: 'Health', desc: 'Protecting medical staff in war and getting aid across borders.' },
          { kind: 'Working room', title: 'Law', desc: 'Accountability for war crimes and the international rules that protect civilians.' },
          { kind: 'Working room', title: 'Economy', desc: 'Funding humanitarian aid, rebuilding, and how sanctions affect people.' },
          { kind: 'Ministerial committee', title: 'Foreign Affairs', desc: 'Ceasefires, mediation and safe routes for aid.' },
          { kind: 'Ministerial committee', title: 'Justice and Defence', desc: 'Autonomous weapons and human control under the laws of war.' },
          { kind: 'Ministerial committee', title: 'Humanitarian Aid', desc: 'Access to health care in crises and lasting aid funds.' }
        ],
        dayLink: 'Sessions of the day'
      },
      about: {
        heading: 'What is the forum?',
        lead: 'SDF ’27 brings young lawyers, diplomats and researchers together in Sarajevo to work on today’s humanitarian crises for four days.',
        openTitle: 'Open sessions',
        openDesc: 'Panels on Srebrenica, Gaza and forgotten crises, then working rooms on press, health, law and economy.',
        simTitle: 'Ministerial simulation',
        simDesc: 'Country delegations negotiate in three committees and reach agreement at a closing summit.',
        outcomeTitle: 'The outcome',
        outcomeDesc: 'Both tracks feed one shared text: the Sarajevo Youth Declaration 2027.'
      },
      program: {
        heading: 'Programme',
        lead: 'Four days, from open panels to the adoption of a joint declaration.',
        note: 'Times, rooms and speakers will be added as they are confirmed.',
        homeHeading: 'Four days in Sarajevo',
        homeLink: 'See the full programme'
      },
      organizers: {
        heading: 'Organisers',
        lead: 'The institutions and teams preparing the forum.',
        institutions: 'Institutions',
        teams: 'Teams',
        teamsNote: 'Team members will be announced soon.',
        namePlaceholder: 'Name Surname',
        rolePlaceholder: 'Role',
        homeLink: 'Meet the organisers',
        host: 'Host university'
      },
      partnership: {
        ribbon: ['Embassies', 'Universities', 'Foundations', 'Think tanks', 'Legal institutions', 'Cultural institutions'],
        heading: 'Partnership',
        lead: 'Three ways for institutions to support the forum.'
      },
      closing: {
        heading: 'Applications open in March 2027',
        lead: 'See how you can take part as a delegate or as an observer.',
        cta: 'View application options'
      },
      chronicle: {
        days: [
          {
            id: 'day1',
            dateLabel: '3 May 2027',
            title: 'Global Crises & Humanitarian Diplomacy',
            formatTag: 'Opening Protocol & Panels',
            summary: 'High-level keynote addresses set the moral and legal horizon of the forum, examining historical memory, modern warfare, and under-reported humanitarian emergencies.',
            sessions: [
              {
                tag: 'Opening',
                title: 'Opening Protocol & Keynote Addresses',
                desc: 'Official convocation remarks by the International University of Sarajevo, IUS Law Club, Genç Diplomasi Derneği (GDD), and accredited diplomatic missions.'
              },
              {
                tag: 'Panel I',
                title: 'Srebrenica: Memory, Justice and Humanity',
                desc: 'Transitional justice, international jurisprudence, genocide prevention, and the enduring duty of remembrance in European diplomatic conscience.'
              },
              {
                tag: 'Panel II',
                title: 'The Future of Warfare: Technology, Gaza and Humanity',
                desc: 'Asymmetric urban conflict, automated targeting systems, humanitarian law enforcement, and civilian protection under acute military pressure.'
              },
              {
                tag: 'Panel III',
                title: 'Asia’s Silent Cry: Forgotten Humanitarian Crises',
                desc: 'Protracted displacement, statelessness, and diplomatic neglect across Asia, bringing marginalised emergencies back to the multilateral agenda.'
              },
              {
                tag: 'Evening',
                title: 'Humanitarian Exhibition & Cultural Diplomacy Reception',
                desc: 'Curated documentary photography exhibition paired with a formal cultural diplomacy reception uniting speakers, guests, and delegates.'
              }
            ]
          },
          {
            id: 'day2',
            dateLabel: '4 May 2027',
            title: 'Peaceable Words: Four Worlds, One Dialogue',
            formatTag: 'Specialised Rooms & Briefing',
            summary: 'Practitioners and youth participants convene in thematic dialogue rooms across law, medicine, journalism, and economics before formally launching the Ministerial Council Simulation.',
            sessions: [
              {
                tag: 'Room I',
                title: 'Press & Diplomacy',
                desc: 'Crisis journalism, counter-disinformation ethics, public diplomacy narratives, and safeguarding verified reporting from conflict zones.'
              },
              {
                tag: 'Room II',
                title: 'Medicine, Health & Diplomacy',
                desc: 'Medical neutrality, cross-border emergency health corridors, field trauma relief, and equitable healthcare governance during protracted crises.'
              },
              {
                tag: 'Room III',
                title: 'Law & Diplomacy',
                desc: 'International humanitarian law compliance, universal jurisdiction, war crimes accountability, and treaty-based civilian safeguards.'
              },
              {
                tag: 'Room IV',
                title: 'Economy & Diplomacy',
                desc: 'Sustainable humanitarian financing, reconstruction instruments, sanction impact mitigation, and regional economic resilience.'
              },
              {
                tag: 'Briefing',
                title: 'Ministerial Council Simulation Opening Briefing',
                desc: 'Procedural rules, diplomatic protocol standards, and dossier alignment launching the closed-door national delegation negotiations.'
              }
            ]
          },
          {
            id: 'day3',
            dateLabel: '5 May 2027',
            title: 'Ministerial Council Negotiations',
            formatTag: 'Closed-Door Simulation',
            summary: 'National delegations enter full-day closed committee sessions to debate operative clauses, build diplomatic coalitions, and draft joint ministerial resolutions.',
            sessions: [
              {
                tag: 'Committee I',
                title: 'Foreign Ministers Committee',
                desc: 'Preventive Diplomacy & Humanitarian Corridors - negotiating ceasefire verification, mediation mandates, and protected aid transit.'
              },
              {
                tag: 'Committee II',
                title: 'Justice & Defence Ministers Committee',
                desc: 'Autonomous Warfare Technologies & International Humanitarian Law - establishing human-control thresholds and legal accountability norms.'
              },
              {
                tag: 'Committee III',
                title: 'Humanitarian Aid, Health & Development Ministers Committee',
                desc: 'Healthcare Access & Crisis Financing - designing durable funding compacts and protected medical supply mechanisms.'
              },
              {
                tag: 'Caucus',
                title: 'Diplomatic Lobbying & Resolution Drafting',
                desc: 'Structured bilateral caucuses, amendment synthesis, and rapporteur consolidation of committee draft texts ahead of the summit.'
              }
            ]
          },
          {
            id: 'day4',
            dateLabel: '6 May 2027',
            title: 'Heads of State Summit & Sarajevo Youth Declaration 2027',
            formatTag: 'Summit & Closing',
            summary: 'Delegations unify their ministerial findings in national caucuses before adopting the final declaration at the Heads of State & Government Summit.',
            sessions: [
              {
                tag: 'Morning',
                title: 'National Delegation Sessions',
                desc: 'Ministers of each represented country reconcile committee outcomes into a cohesive national summit communiqué.'
              },
              {
                tag: 'Summit',
                title: 'Heads of State & Government Summit',
                desc: 'Plenary diplomatic assembly deliberating final amendments and delivering sovereign statements of commitment.'
              },
              {
                tag: 'Declaration',
                title: 'Adoption of the Sarajevo Youth Declaration 2027',
                desc: 'Formal promulgation of the joint policy text uniting thematic room insights and ministerial simulation resolutions.'
              },
              {
                tag: 'Closing',
                title: 'Official Press Statement & Closing Ceremony',
                desc: 'Public presentation of summit outcomes to press and partner institutions, followed by formal credential conferral.'
              }
            ]
          }
        ]
      },
      apply: {
        badge: 'Official Accreditation · Opening March 2027',
        heading: 'Diplomatic Credentials & Application Portal',
        lead: 'Prospective delegates and forum observers may register their intent ahead of the March 2027 accreditation cycle. Official country and committee rosters are sealed in April 2027.',
        countdownLabel: 'Countdown to Opening Convocation · 3 May 2027',
        unitDays: 'Days',
        unitHours: 'Hours',
        unitMins: 'Minutes',
        deadlineNote: 'Applications open March 2027 · Delegation rosters sealed April 2027',
        passSim: {
          tier: 'Credential Track I · Closed-Door Negotiation',
          title: 'Ministerial Simulation Delegate',
          subtitle: 'Full diplomatic representation inside the Ministerial Council Simulation and Heads of State Summit.',
          eligibilityLabel: 'Eligibility',
          eligibility: 'University students and young graduates in law, international relations, politics, economics, or public health.',
          scopeLabel: 'Mandate & Access',
          scope: 'Assigned national delegation seat across all four days, committee resolution drafting, National Delegation Session, and voting rights on the Sarajevo Youth Declaration 2027.',
          actionLabel: 'Apply as Delegate'
        },
        passGen: {
          tier: 'Credential Track II · Open Forum',
          title: 'General Forum Observer',
          subtitle: 'Direct participation across open humanitarian panels, specialised dialogue rooms, and plenary sessions.',
          eligibilityLabel: 'Eligibility',
          eligibility: 'Students, researchers, civil society practitioners, and emerging professionals committed to humanitarian diplomacy.',
          scopeLabel: 'Mandate & Access',
          scope: 'Opening protocol, all thematic panels, Peaceable Words Specialised Rooms, humanitarian exhibition, cultural reception, and Closing Summit attendance.',
          actionLabel: 'Apply as Observer'
        },
        formTitle: 'Application Form',
        backToOptions: 'Application options',
        dispatchSubtitle: 'Submit your profile to receive the official March 2027 application dossier and protocol updates from the Secretariat.',
        trackLabel: 'Credential Track',
        nameLabel: 'Full Name',
        emailLabel: 'Institutional or Personal Email',
        institutionLabel: 'University / Organisation',
        motivationLabel: 'Diplomatic Focus & Statement of Interest',
        submitLabel: 'Dispatch Application',
        successTitle: 'Pre-Registration Recorded',
        successBody: 'Your accreditation intent has been logged locally and formatted for the SDF ’27 Secretariat. Official selection notices follow the March 2027 opening and April 2027 roster seal.'
      },
      partners: {
        orgs: [
          { name: 'IUS Law Club', role: 'Co-organiser · Sarajevo', desc: 'The student law society of the International University of Sarajevo. It works on international law, moot courts and public legal debate.' },
          { name: 'Genç Diplomasi Derneği (GDD)', role: 'Co-organiser · Türkiye', desc: 'A youth diplomacy association bringing together young foreign-policy researchers and simulation organisers.' }
        ],
        host: { name: 'International University of Sarajevo (IUS)', role: 'Host university · Ilidža, Sarajevo', desc: 'All panels, working rooms and simulation sessions take place here on 3–6 May 2027.' },
        tiers: [
          { title: 'Strategic Partner', desc: 'Supports the forum as a whole: the main sessions, speakers’ travel and the publication of the declaration.' },
          { title: 'Institutional Partner', desc: 'Contributes to the content of panels, working rooms and briefing papers. For diplomatic missions, think tanks and legal institutions.' },
          { title: 'Academic and Cultural Supporter', desc: 'Supports delegate scholarships, the photo exhibition and the reception. For universities, foundations and cultural institutions.' }
        ],
        dossierCta: 'Request Partnership Dossier',
        dossierSubject: 'SDF ’27 - Institutional Partnership Dossier Inquiry',
        dossierNote: 'All institutional partnerships uphold strict academic independence and editorial neutrality of the Sarajevo Youth Declaration 2027.'
      },
      dossier: {
        drawerLabel: 'Official Delegation Dossier',
        closeLabel: 'Close Dossier',
        minimizeLabel: 'Minimise',
        expandLabel: 'Expand',
        capitalLabel: 'Capital',
        nexusTitle: 'Sarajevo Diplomatic Nexus',
        committeesTitle: 'Ministerial Committee Mandates',
        tabForeign: 'Foreign Affairs',
        tabJustice: 'Justice & Defence',
        tabHumanitarian: 'Humanitarian & Health',
        statusTitle: 'Delegation Roster Status',
        aprilNote: 'Official delegate names and ministerial assignments will be sealed and published in April 2027 following the March 2027 accreditation review.',
        applyTrackCta: 'Go to Applications'
      },
      footer: {
        motto: '“From Sarajevo to a More Peaceful World”',
        venue: 'International University of Sarajevo (IUS) · 3–6 May 2027',
        organisersLine: 'Co-organised by IUS Law Club & Genç Diplomasi Derneği (GDD)',
        rights: '© 2027 Sarajevo Diplomacy Forum. Academic independence and diplomatic protocol preserved.',
        replayIntro: 'Replay Intro'
      }
    },

    bs: {
      metaTitle: 'Sarajevski diplomatski forum ’27 - Od Sarajeva ka mirnijem svijetu',
      nav: {
        indexBtn: 'Meni',
        introBtn: 'Uvod',
        applyBtn: 'Prijava',
        homeBtn: 'Početna',
        closeBtn: 'Zatvori',
        chaptersLabel: 'Stranice',
        delegationsLabel: 'Delegacije učesnice',
        about: 'O forumu',
        program: 'Program',
        delegations: 'Delegacije',
        organizers: 'Organizatori',
        partnership: 'Partnerstvo'
      },
      intro: {
        crestLabel: 'Sarajevski diplomatski forum ’27',
        dateVenue: '3–6. maj 2027. · Međunarodni univerzitet u Sarajevu',
        motto: '„Od Sarajeva ka mirnijem svijetu“',
        subtitle: 'Međunarodni forum humanitarne diplomatije i Simulacija ministarskog vijeća',
        enterBtn: 'Uđi na Forum',
        skipBtn: 'Preskoči'
      },
      hero: {
        dateVenue: '3–6. maj 2027. · Međunarodni univerzitet u Sarajevu',
        title: 'Sarajevski diplomatski forum\u00A0’27',
        motto: '„Od Sarajeva ka mirnijem svijetu“',
        inspectBtn: 'Dosje',
        summary: 'Četverodnevni forum humanitarne diplomatije i ministarska simulacija za studente i mlade profesionalce.',
        applyBtn: 'Prijavi se na forum',
        exploreDelegationsBtn: 'Istraži delegacije',
        dragHint: 'Povuci · Pomjeri · Strelice',
        stageBadge: 'Ministarska samitska dvorana',
        prevLabel: 'Prethodna delegacija',
        nextLabel: 'Sljedeća delegacija'
      },
      chamber: {
        pullLabel: 'Delegacije',
        title: 'Avenija zastava delegacija',
        closeBtn: 'Povratak u dvoranu',
        openDossierBtn: 'Otvori dosje',
        photoCredit: 'Foto: ZhaoFJx · CC BY-SA 4.0',
        dragHint: 'Povuci · Pomjeri · Strelice'
      },
      home: {
        topics: [
          ['Srebrenica', 'Gaza', 'Budućnost rata', 'Zaboravljene krize', 'Mir'],
          ['Diplomatija', 'Mediji', 'Zdravstvo', 'Pregovori', 'Pravo', 'Ekonomija', 'Dogovor']
        ],
        whoHeading: 'Ko smo mi?',
        whoText: 'Mi smo Pravni klub IUS-a iz Sarajeva i Udruženje za mladu diplomatiju (GDD) iz Turske. Okupljamo mlade koje zanimaju pravo i diplomatija i dajemo im prostor da razgovaraju, pregovaraju i zajedno stvaraju.',
        cardsHeading: 'Države za stolom',
        cardsLead: 'Odaberite karticu i otvorite dosje te države.',
        textHeading: 'Naš usaglašeni tekst',
        textLead: 'U diplomatiji riječi oko kojih još nema dogovora stoje u uglastim zagradama. Kada se svi slože, zagrade nestaju.',
        article: 'Član',
        agreed: 'Usaglašeno',
        missionHeading: 'Naša misija',
        missionText: 'Okupiti mlade iz različitih zemalja [u odvojenim salama|za istim stolom] u Sarajevu, kako bi humanitarne krize [gledali izdaleka|zajedno razmatrali] i [čekali|pisali] zajedničke prijedloge rješenja.',
        visionHeading: 'Naša vizija',
        visionText: 'Svijet u kojem mladi [samo slušaju|imaju riječ] kada se govori o miru i ljudskim pravima. Želimo da Sarajevo bude [jednokratno|trajno] mjesto susreta na kojem se ta riječ čuje.',
        tracksLead: 'Za istim stolom su četiri radne sobe i tri ministarska komiteta. Odaberite mjesto da vidite temu.',
        tracks: [
          { kind: 'Radna soba', title: 'Mediji', desc: 'Izvještavanje o krizama, borba protiv dezinformacija i tačne vijesti iz područja sukoba.' },
          { kind: 'Radna soba', title: 'Zdravstvo', desc: 'Zaštita medicinskog osoblja u ratu i dostava pomoći preko granica.' },
          { kind: 'Radna soba', title: 'Pravo', desc: 'Odgovornost za ratne zločine i međunarodna pravila koja štite civile.' },
          { kind: 'Radna soba', title: 'Ekonomija', desc: 'Finansiranje humanitarne pomoći, obnova i uticaj sankcija na ljude.' },
          { kind: 'Ministarski komitet', title: 'Vanjski poslovi', desc: 'Prekidi vatre, posredovanje i sigurni putevi za pomoć.' },
          { kind: 'Ministarski komitet', title: 'Pravda i odbrana', desc: 'Autonomno oružje i ljudska kontrola u ratnom pravu.' },
          { kind: 'Ministarski komitet', title: 'Humanitarna pomoć', desc: 'Pristup zdravstvenoj zaštiti u krizama i trajni fondovi pomoći.' }
        ],
        dayLink: 'Sesije tog dana'
      },
      about: {
        heading: 'Šta je forum?',
        lead: 'SDF ’27 okuplja mlade pravnike, diplomate i istraživače u Sarajevu da četiri dana rade na današnjim humanitarnim krizama.',
        openTitle: 'Otvorene sesije',
        openDesc: 'Paneli o Srebrenici, Gazi i zaboravljenim krizama, a zatim radne sobe o medijima, zdravstvu, pravu i ekonomiji.',
        simTitle: 'Ministarska simulacija',
        simDesc: 'Delegacije država pregovaraju u tri komiteta i postižu dogovor na završnom samitu.',
        outcomeTitle: 'Rezultat',
        outcomeDesc: 'Oba dijela vode ka jednom zajedničkom tekstu: Sarajevskoj omladinskoj deklaraciji 2027.'
      },
      program: {
        heading: 'Program',
        lead: 'Četiri dana, od otvorenih panela do usvajanja zajedničke deklaracije.',
        note: 'Satnica, sale i govornici bit će dodani čim budu potvrđeni.',
        homeHeading: 'Četiri dana u Sarajevu',
        homeLink: 'Pogledaj cijeli program'
      },
      organizers: {
        heading: 'Organizatori',
        lead: 'Institucije i timovi koji pripremaju forum.',
        institutions: 'Institucije',
        teams: 'Timovi',
        teamsNote: 'Članovi timova bit će uskoro objavljeni.',
        namePlaceholder: 'Ime i prezime',
        rolePlaceholder: 'Uloga',
        homeLink: 'Upoznaj organizatore',
        host: 'Univerzitet domaćin'
      },
      partnership: {
        ribbon: ['Ambasade', 'Univerziteti', 'Fondacije', 'Istraživački centri', 'Pravne institucije', 'Kulturne institucije'],
        heading: 'Partnerstvo',
        lead: 'Tri načina na koja institucije mogu podržati forum.'
      },
      closing: {
        heading: 'Prijave se otvaraju u martu 2027.',
        lead: 'Pogledajte kako možete učestvovati kao delegat ili posmatrač.',
        cta: 'Pogledaj opcije prijave'
      },
      chronicle: {
        days: [
          {
            id: 'day1',
            dateLabel: '3. maj 2027.',
            title: 'Globalne krize i humanitarna diplomatija',
            formatTag: 'Protokol otvaranja i paneli',
            summary: 'Uvodna protokolarna obraćanja otvaraju moralni i pravni okvir foruma, propitujući kulturu sjećanja, savremeno ratovanje i zanemarene humanitarne krize.',
            sessions: [
              {
                tag: 'Otvaranje',
                title: 'Svečani protokol otvaranja i uvodna obraćanja',
                desc: 'Zvanična obraćanja predstavnika Međunarodnog univerziteta u Sarajevu, Pravnog kluba IUS-a, Udruženja za mladu diplomatiju (GDD) i diplomatskih misija.'
              },
              {
                tag: 'Panel I',
                title: 'Srebrenica: Pamćenje, pravda i čovječnost',
                desc: 'Tranzicijska pravda, praksa međunarodnih sudova, prevencija genocida i trajna odgovornost pamćenja u evropskoj diplomatskoj savjesti.'
              },
              {
                tag: 'Panel II',
                title: 'Budućnost ratovanja: Tehnologija, Gaza i čovječnost',
                desc: 'Asimetrični urbani sukobi, automatizirani sistemi ciljanja, primjena međunarodnog humanitarnog prava i zaštita civila pod ratnim pritiskom.'
              },
              {
                tag: 'Panel III',
                title: 'Tihi vapaj Azije: Zaboravljene humanitarne krize',
                desc: 'Dugotrajno raseljavanje, apatridija i diplomatski nemar širom Azije, vraćajući potisnute krize u središte multilateralne pažnje.'
              },
              {
                tag: 'Večer',
                title: 'Humanitarna izložba i prijem kulturne diplomatije',
                desc: 'Dokumentarna fotografska izložba i svečani prijem kulturne diplomatije koji povezuje govornike, zvanice i delegate.'
              }
            ]
          },
          {
            id: 'day2',
            dateLabel: '4. maj 2027.',
            title: 'Peaceable Words: Četiri svijeta, jedan dijalog',
            formatTag: 'Specijalizirane sobe i brifing',
            summary: 'Praktičari i mladi učesnici sarađuju u tematskim sobama za medije, zdravstvo, pravo i ekonomiju, nakon čega započinje Simulacija ministarskog vijeća.',
            sessions: [
              {
                tag: 'Soba I',
                title: 'Mediji i diplomatija',
                desc: 'Krizno novinarstvo, borba protiv dezinformacija, javna diplomatija i zaštita provjerenog izvještavanja iz ratnih područja.'
              },
              {
                tag: 'Soba II',
                title: 'Medicina, zdravlje i diplomatija',
                desc: 'Medicinska neutralnost, prekogranični zdravstveni koridori, terenska pomoć i pravično upravljanje zdravstvom u dugotrajnim krizama.'
              },
              {
                tag: 'Soba III',
                title: 'Pravo i diplomatija',
                desc: 'Poštivanje međunarodnog humanitarnog prava, univerzalna jurisdikcija, procesuiranje ratnih zločina i ugovorna zaštita civilnog stanovništva.'
              },
              {
                tag: 'Soba IV',
                title: 'Ekonomija i diplomatija',
                desc: 'Održivo humanitarno finansiranje, instrumenti obnove, ublažavanje posljedica sankcija i regionalna ekonomska otpornost.'
              },
              {
                tag: 'Brifing',
                title: 'Uvodni brifing Simulacije ministarskog vijeća',
                desc: 'Poslovnik o radu, diplomatski protokol i usklađivanje dosjea kojima se otvaraju zatvoreni pregovori nacionalnih delegacija.'
              }
            ]
          },
          {
            id: 'day3',
            dateLabel: '5. maj 2027.',
            title: 'Pregovori Ministarskog vijeća',
            formatTag: 'Zatvorena simulacija',
            summary: 'Nacionalne delegacije ulaze u cjelodnevna zatvorena zasjedanja komiteta radi usaglašavanja operativnih odredbi, gradnje koalicija i izrade rezolucija.',
            sessions: [
              {
                tag: 'Komitet I',
                title: 'Komitet ministara vanjskih poslova',
                desc: 'Preventivna diplomatija i humanitarni koridori - nadzor primirja, medijacijski mandati i zaštićeni prolaz humanitarne pomoći.'
              },
              {
                tag: 'Komitet II',
                title: 'Komitet ministara pravde i odbrane',
                desc: 'Autonomne tehnologije ratovanja i međunarodno humanitarno pravo - standardi ljudskog nadzora i pravne odgovornosti.'
              },
              {
                tag: 'Komitet III',
                title: 'Komitet ministara humanitarne pomoći, zdravlja i razvoja',
                desc: 'Pristup zdravstvenoj zaštiti i krizno finansiranje - održivi finansijski mehanizmi i zaštićeni lanci medicinske opskrbe.'
              },
              {
                tag: 'Kokus',
                title: 'Diplomatsko lobiranje i izrada nacrta rezolucija',
                desc: 'Strukturirani bilateralni sastanci, usaglašavanje amandmana i objedinjavanje izvještaja izvjestilaca pred završni samit.'
              }
            ]
          },
          {
            id: 'day4',
            dateLabel: '6. maj 2027.',
            title: 'Samit šefova država i Sarajevska omladinska deklaracija 2027',
            formatTag: 'Samit i zatvaranje',
            summary: 'Delegacije ujedinjuju zaključke komiteta na nacionalnim zasjedanjima prije formalnog usvajanja deklaracije na Samitu šefova država i vlada.',
            sessions: [
              {
                tag: 'Jutro',
                title: 'Zasjedanja nacionalnih delegacija',
                desc: 'Ministri svake zastupljene zemlje objedinjuju ishode komiteta u jedinstven nacionalni stav i završno saopćenje.'
              },
              {
                tag: 'Samit',
                title: 'Samit šefova država i vlada',
                desc: 'Plenarno diplomatsko zasjedanje posvećeno završnim amandmanima i svečanim izjavama o preuzimanju obaveza.'
              },
              {
                tag: 'Deklaracija',
                title: 'Usvajanje Sarajevske omladinske deklaracije 2027',
                desc: 'Svečano proglašenje zajedničkog političko-pravnog dokumenta koji spaja preporuke tematskih soba i ministarskih komiteta.'
              },
              {
                tag: 'Zatvaranje',
                title: 'Zvanično saopćenje za javnost i ceremonija zatvaranja',
                desc: 'Javno predstavljanje rezultata samita medijima i partnerskim institucijama te uručenje zvaničnih akreditacijskih potvrda.'
              }
            ]
          }
        ]
      },
      apply: {
        badge: 'Zvanična akreditacija · Otvaranje u martu 2027.',
        heading: 'Diplomatske akreditacije i portal za prijave',
        lead: 'Zainteresirani delegati i posmatrači mogu evidentirati svoju prijavu uoči akreditacijskog ciklusa u martu 2027. Zvanična lista delegacija zaključuje se u aprilu 2027.',
        countdownLabel: 'Odbrojavanje do svečanog otvaranja · 3. maj 2027.',
        unitDays: 'Dana',
        unitHours: 'Sati',
        unitMins: 'Minuta',
        deadlineNote: 'Prijave se otvaraju u martu 2027. · Liste se zaključuju u aprilu 2027.',
        passSim: {
          tier: 'Akreditacijska linija I · Zatvoreni pregovori',
          title: 'Delegat ministarske simulacije',
          subtitle: 'Puno diplomatsko predstavljanje unutar Simulacije ministarskog vijeća i Samita šefova država.',
          eligibilityLabel: 'Uslovi učešća',
          eligibility: 'Studenti i mladi diplomanti prava, međunarodnih odnosa, politologije, ekonomije i javnog zdravstva.',
          scopeLabel: 'Mandat i pristup',
          scope: 'Dodijeljeno mjesto u nacionalnoj delegaciji tokom sva četiri dana, pisanje komitetskih rezolucija, nacionalni kokus i pravo glasa o Sarajevskoj omladinskoj deklaraciji 2027.',
          actionLabel: 'Prijava za delegata'
        },
        passGen: {
          tier: 'Akreditacijska linija II · Otvoreni forum',
          title: 'Posmatrač općeg foruma',
          subtitle: 'Neposredno učešće na otvorenim humanitarnim panelima, specijaliziranim sobama i plenarnom zatvaranju.',
          eligibilityLabel: 'Uslovi učešća',
          eligibility: 'Studenti, istraživači, predstavnici civilnog društva i mladi stručnjaci posvećeni humanitarnoj diplomatiji.',
          scopeLabel: 'Mandat i pristup',
          scope: 'Svečano otvaranje, svi tematski paneli, Peaceable Words specijalizirane sobe, humanitarna izložba, kulturni prijem i prisustvo završnom samitu.',
          actionLabel: 'Prijava za posmatrača'
        },
        formTitle: 'Obrazac za prijavu',
        backToOptions: 'Opcije prijave',
        dispatchSubtitle: 'Dostavite osnovne podatke kako biste primili zvanični prijavni dosje u martu 2027. i protokolarne obavijesti Sekretarijata.',
        trackLabel: 'Akreditacijska linija',
        nameLabel: 'Ime i prezime',
        emailLabel: 'Institucionalna ili lična e-pošta',
        institutionLabel: 'Univerzitet / Organizacija',
        motivationLabel: 'Diplomatski fokus i kratka izjava interesa',
        submitLabel: 'Pošalji prijavu',
        successTitle: 'Predregistracija zabilježena',
        successBody: 'Vaš interes za akreditaciju lokalno je evidentiran i pripremljen za Sekretarijat SDF ’27. Zvanična obavještenja slijede nakon otvaranja prijava u martu 2027. i zaključenja lista u aprilu 2027.'
      },
      partners: {
        orgs: [
          { name: 'Pravni klub IUS-a', role: 'Suorganizator · Sarajevo', desc: 'Studentsko pravno udruženje Međunarodnog univerziteta u Sarajevu. Bavi se međunarodnim pravom, simulacijama suđenja i javnim pravnim raspravama.' },
          { name: 'Udruženje za mladu diplomatiju (GDD)', role: 'Suorganizator · Turska', desc: 'Udruženje koje okuplja mlade istraživače vanjske politike i organizatore diplomatskih simulacija.' }
        ],
        host: { name: 'Međunarodni univerzitet u Sarajevu (IUS)', role: 'Univerzitet domaćin · Ilidža, Sarajevo', desc: 'Svi paneli, radne sobe i sesije simulacije održavaju se ovdje od 3. do 6. maja 2027.' },
        tiers: [
          { title: 'Strateški partner', desc: 'Podržava forum u cjelini: glavne sesije, dolazak govornika i objavu deklaracije.' },
          { title: 'Institucionalni partner', desc: 'Doprinosi sadržaju panela, radnih soba i pripremnih materijala. Za diplomatske misije, institute i pravne institucije.' },
          { title: 'Akademski i kulturni podržavalac', desc: 'Podržava stipendije za delegate, izložbu fotografija i prijem. Za univerzitete, fondacije i kulturne ustanove.' }
        ],
        dossierCta: 'Zatraži partnerski dosje',
        dossierSubject: 'SDF ’27 - Upit za institucionalni partnerski dosje',
        dossierNote: 'Sva institucionalna partnerstva strogo poštuju akademsku nezavisnost i uredničku nepristrasnost Sarajevske omladinske deklaracije 2027.'
      },
      dossier: {
        drawerLabel: 'Zvanični dosje delegacije',
        closeLabel: 'Zatvori dosje',
        minimizeLabel: 'Smanji',
        expandLabel: 'Proširi',
        capitalLabel: 'Glavni grad',
        nexusTitle: 'Sarajevska diplomatska poveznica',
        committeesTitle: 'Mandati ministarskih komiteta',
        tabForeign: 'Vanjski poslovi',
        tabJustice: 'Pravda i odbrana',
        tabHumanitarian: 'Humanitarna i zdravlje',
        statusTitle: 'Status liste delegacije',
        aprilNote: 'Zvanična imena delegata i ministarska zaduženja bit će zaključena i objavljena u aprilu 2027. nakon akreditacijske evaluacije u martu 2027.',
        applyTrackCta: 'Idi na prijave'
      },
      footer: {
        motto: '„Od Sarajeva ka mirnijem svijetu“',
        venue: 'Međunarodni univerzitet u Sarajevu (IUS) · 3–6. maj 2027.',
        organisersLine: 'Suorganizatori: Pravni klub IUS-a i Udruženje za mladu diplomatiju (GDD)',
        rights: '© 2027 Sarajevski diplomatski forum. Akademska nezavisnost i diplomatski protokol u potpunosti su zaštićeni.',
        replayIntro: 'Ponovi uvod'
      }
    },

    tr: {
      metaTitle: 'Sarajevo Diplomacy Forum ’27 - Saraybosna’dan Daha Barışçıl Bir Dünyaya',
      nav: {
        indexBtn: 'Menü',
        introBtn: 'Giriş',
        applyBtn: 'Başvuru',
        homeBtn: 'Ana Sayfa',
        closeBtn: 'Kapat',
        chaptersLabel: 'Sayfalar',
        delegationsLabel: 'Katılımcı Delegasyonlar',
        about: 'Hakkında',
        program: 'Program',
        delegations: 'Delegasyonlar',
        organizers: 'Organizatörler',
        partnership: 'Ortaklık'
      },
      intro: {
        crestLabel: 'Sarajevo Diplomacy Forum ’27',
        dateVenue: '3–6 Mayıs 2027 · Uluslararası Saraybosna Üniversitesi',
        motto: '“Saraybosna’dan Daha Barışçıl Bir Dünyaya”',
        subtitle: 'Uluslararası İnsani Diplomasi Forumu ve Bakanlar Konseyi Simülasyonu',
        enterBtn: 'Foruma Gir',
        skipBtn: 'Atla'
      },
      hero: {
        dateVenue: '3–6 Mayıs 2027 · Uluslararası Saraybosna Üniversitesi',
        title: 'Sarajevo Diplomacy Forum\u00A0’27',
        motto: '“Saraybosna’dan Daha Barışçıl Bir Dünyaya”',
        inspectBtn: 'Dosya',
        summary: 'Öğrenciler ve genç profesyoneller için dört günlük insani diplomasi forumu ve bakanlar simülasyonu.',
        applyBtn: 'Foruma Başvur',
        exploreDelegationsBtn: 'Delegasyonları Keşfet',
        dragHint: 'Sürükle · Kaydır · Ok Tuşları',
        stageBadge: 'Bakanlar Zirvesi Sahnesi',
        prevLabel: 'Önceki Delegasyon',
        nextLabel: 'Sonraki Delegasyon'
      },
      chamber: {
        pullLabel: 'Delegasyonlar',
        title: 'Delegasyon Bayraklar Caddesi',
        closeBtn: 'Salona Dön',
        openDossierBtn: 'Dosyayı Aç',
        photoCredit: 'Fotoğraf: ZhaoFJx · CC BY-SA 4.0',
        dragHint: 'Sürükle · Kaydır · Ok Tuşları'
      },
      home: {
        topics: [
          ['Srebrenitsa', 'Gazze', 'Savaşın geleceği', 'Unutulmuş krizler', 'Barış'],
          ['Diplomasi', 'Basın', 'Sağlık', 'Müzakere', 'Hukuk', 'Ekonomi', 'Uzlaşma']
        ],
        whoHeading: 'Biz kimiz?',
        whoText: 'Saraybosna’daki IUS Hukuk Kulübü ile Türkiye’deki Genç Diplomasi Derneği’yiz. Hukuk ve diplomasiyle ilgilenen gençleri bir araya getiriyor, onlara konuşacakları, müzakere edecekleri ve birlikte üretecekleri bir ortam hazırlıyoruz.',
        cardsHeading: 'Masadaki ülkeler',
        cardsLead: 'Bir isimlik seçin, o ülkenin dosyası açılsın.',
        textHeading: 'Üzerinde uzlaştığımız metin',
        textLead: 'Diplomaside henüz anlaşılamayan sözler köşeli parantez içinde durur. Herkes uzlaşınca parantezler kalkar.',
        article: 'Madde',
        agreed: 'Uzlaşıldı',
        missionHeading: 'Misyonumuz',
        missionText: 'Farklı ülkelerden gençleri Saraybosna’da [ayrı salonlarda|aynı masada] buluşturmak, insani krizleri [uzaktan izlemelerini|birlikte konuşmalarını] ve ortak çözüm önerileri [beklemelerini|yazmalarını] sağlamak.',
        visionHeading: 'Vizyonumuz',
        visionText: 'Barış ve insan hakları konuşulurken gençlerin de [dinleyici|söz sahibi] olduğu bir dünya. Saraybosna’nın, bu sözün söylendiği [tek seferlik|kalıcı] bir buluşma noktası olmasını istiyoruz.',
        tracksLead: 'Dört çalışma odası ve üç bakanlar komitesi aynı masanın etrafında. Konusunu görmek için bir koltuk seçin.',
        tracks: [
          { kind: 'Çalışma odası', title: 'Basın', desc: 'Kriz haberciliği, yanlış bilgiyle mücadele ve çatışma bölgelerinde doğru haber.' },
          { kind: 'Çalışma odası', title: 'Sağlık', desc: 'Savaşta sağlık çalışanlarının korunması ve yardımın sınırların ötesine ulaşması.' },
          { kind: 'Çalışma odası', title: 'Hukuk', desc: 'Savaş suçlarında hesap verme ve sivilleri koruyan uluslararası kurallar.' },
          { kind: 'Çalışma odası', title: 'Ekonomi', desc: 'İnsani yardımın finansmanı, yeniden inşa ve yaptırımların insanlara etkisi.' },
          { kind: 'Bakanlar komitesi', title: 'Dışişleri', desc: 'Ateşkesler, arabuluculuk ve yardım için güvenli geçiş yolları.' },
          { kind: 'Bakanlar komitesi', title: 'Adalet ve Savunma', desc: 'Kendi karar veren silahlar ve savaş hukukunda insan denetimi.' },
          { kind: 'Bakanlar komitesi', title: 'İnsani Yardım', desc: 'Krizlerde sağlık hizmetine erişim ve kalıcı yardım fonları.' }
        ],
        dayLink: 'Günün oturumları'
      },
      about: {
        heading: 'Forum nedir?',
        lead: 'SDF ’27, genç hukukçuları, diplomatları ve araştırmacıları dört gün boyunca Saraybosna’da buluşturur ve günümüzün insani krizleri üzerine birlikte çalıştırır.',
        openTitle: 'Açık oturumlar',
        openDesc: 'Srebrenitsa, Gazze ve unutulmuş krizler üzerine paneller; ardından basın, sağlık, hukuk ve ekonomi odaları.',
        simTitle: 'Bakanlar simülasyonu',
        simDesc: 'Ülke delegasyonları üç komitede müzakere eder ve kapanış zirvesinde uzlaşmaya varır.',
        outcomeTitle: 'Ortaya çıkan sonuç',
        outcomeDesc: 'İki bölüm de tek bir ortak metni besler: Saraybosna Gençlik Deklarasyonu 2027.'
      },
      program: {
        heading: 'Program',
        lead: 'Açık panellerden ortak deklarasyonun kabulüne uzanan dört gün.',
        note: 'Saatler, salonlar ve konuşmacılar kesinleştikçe eklenecek.',
        homeHeading: 'Saraybosna’da dört gün',
        homeLink: 'Programın tamamı'
      },
      organizers: {
        heading: 'Organizatörler',
        lead: 'Forumu hazırlayan kurumlar ve ekipler.',
        institutions: 'Kurumlar',
        teams: 'Ekipler',
        teamsNote: 'Ekip üyeleri yakında açıklanacak.',
        namePlaceholder: 'Ad Soyad',
        rolePlaceholder: 'Görev',
        homeLink: 'Organizatörleri tanıyın',
        host: 'Ev sahibi üniversite'
      },
      partnership: {
        ribbon: ['Büyükelçilikler', 'Üniversiteler', 'Vakıflar', 'Düşünce kuruluşları', 'Hukuk kurumları', 'Kültür kurumları'],
        heading: 'Ortaklık',
        lead: 'Kurumlar forumu üç şekilde destekleyebilir.'
      },
      closing: {
        heading: 'Başvurular Mart 2027’de açılıyor',
        lead: 'Temsilci ya da katılımcı olarak nasıl yer alabileceğinizi görün.',
        cta: 'Başvuru seçeneklerini gör'
      },
      chronicle: {
        days: [
          {
            id: 'day1',
            dateLabel: '3 Mayıs 2027',
            title: 'Küresel Krizler ve İnsani Diplomasi',
            formatTag: 'Açılış Protokolü ve Paneller',
            summary: 'Resmî açılış hitapları forumun hukuki ve vicdani ufkunu çizerken; tarihî hafıza, çağdaş savaş hukuku ve ihmal edilen insani krizler masaya yatırılır.',
            sessions: [
              {
                tag: 'Açılış',
                title: 'Açılış Protokolü ve Takdim Hitapları',
                desc: 'Uluslararası Saraybosna Üniversitesi, IUS Hukuk Kulübü, Genç Diplomasi Derneği (GDD) ve diplomatik misyon temsilcilerinin açılış konuşmaları.'
              },
              {
                tag: 'Panel I',
                title: 'Srebrenitsa: Hafıza, Adalet ve İnsanlık',
                desc: 'Geçiş dönemi adaleti, uluslararası ceza yargısı içtihatları, soykırımın önlenmesi ve Avrupa diplomatik vicdanında hafıza sorumluluğu.'
              },
              {
                tag: 'Panel II',
                title: 'Savaşın Geleceği: Teknoloji, Gazze ve İnsanlık',
                desc: 'Asimetrik meskûn mahal çatışmaları, otonom hedefleme sistemleri, uluslararası insancıl hukukun icrası ve sivillerin korunması.'
              },
              {
                tag: 'Panel III',
                title: 'Asya’nın Sessiz Çığlığı: Unutulmuş İnsani Krizler',
                desc: 'Asya genelinde süregelen yerinden edilme, vatansızlık ve diplomatik ihmal; gölgede kalan insani felaketlerin çok taraflı gündeme taşınması.'
              },
              {
                tag: 'Akşam',
                title: 'İnsani Sergi ve Kültürel Diplomasi Resepsiyonu',
                desc: 'Belgesel fotoğraf sergisi eşliğinde konuşmacıları, konukları ve temsilcileri bir araya getiren resmî kültürel diplomasi resepsiyonu.'
              }
            ]
          },
          {
            id: 'day2',
            dateLabel: '4 Mayıs 2027',
            title: 'Peaceable Words: Dört Dünya, Tek Diyalog',
            formatTag: 'İhtisas Odaları ve Brifing',
            summary: 'Saha uzmanları ile genç katılımcılar basın, sağlık, hukuk ve iktisat odalarında somut çözüm önerileri üretir; ardından Bakanlar Konseyi Simülasyonu resmen başlar.',
            sessions: [
              {
                tag: 'Oda I',
                title: 'Basın ve Diplomasi',
                desc: 'Kriz haberciliği, dezenformasyonla mücadele etiği, kamu diplomasisi anlatıları ve çatışma bölgelerinde doğrulanmış bilginin korunması.'
              },
              {
                tag: 'Oda II',
                title: 'Tıp, Sağlık ve Diplomasi',
                desc: 'Tıbbi tarafsızlık, sınır ötesi acil sağlık koridorları, saha travma müdahalesi ve uzun süreli krizlerde adil sağlık yönetişimi.'
              },
              {
                tag: 'Oda III',
                title: 'Hukuk ve Diplomasi',
                desc: 'Uluslararası insancıl hukuka riayet, evrensel yargı yetkisi, savaş suçlarında hesap verebilirlik ve sivilleri gözeten sözleşme güvenceleri.'
              },
              {
                tag: 'Oda IV',
                title: 'İktisat ve Diplomasi',
                desc: 'Sürdürülebilir insani finansman, yeniden inşa araçları, yaptırımların insani etkilerinin hafifletilmesi ve bölgesel iktisadi dayanıklılık.'
              },
              {
                tag: 'Brifing',
                title: 'Bakanlar Konseyi Simülasyonu Açılış Brifingi',
                desc: 'Usul kuralları, diplomatik protokol esasları ve dosyalara ilişkin teknik yönlendirmeyle kapalı oturum müzakerelerinin başlatılması.'
              }
            ]
          },
          {
            id: 'day3',
            dateLabel: '5 Mayıs 2027',
            title: 'Bakanlar Konseyi Müzakereleri',
            formatTag: 'Kapalı Simülasyon',
            summary: 'Ulusal delegasyonlar gün boyu süren kapalı komite oturumlarında hüküm maddelerini müzakere eder, diplomatik koalisyonlar kurar ve ortak karar taslakları yazar.',
            sessions: [
              {
                tag: 'Komite I',
                title: 'Dışişleri Bakanları Komitesi',
                desc: 'Önleyici Diplomasi ve İnsani Koridorlar - ateşkes doğrulama mekanizmaları, arabuluculuk yetkileri ve güvenli yardım geçişleri.'
              },
              {
                tag: 'Komite II',
                title: 'Adalet ve Savunma Bakanları Komitesi',
                desc: 'Otonom Savaş Teknolojileri ve Uluslararası İnsancıl Hukuk - insan denetimi eşikleri ve bağlayıcı hukuki sorumluluk ilkeleri.'
              },
              {
                tag: 'Komite III',
                title: 'İnsani Yardım, Sağlık ve Kalkınma Bakanları Komitesi',
                desc: 'Sağlık Erişimi ve Kriz Finansmanı - kalıcı fonlama mutabakatları ve korumalı tıbbi tedarik hatlarının tesisi.'
              },
              {
                tag: 'Müzakere',
                title: 'Diplomatik Lobi ve Karar Taslağı Yazımı',
                desc: 'İkili istişare oturumları, değişiklik önergelerinin uzlaştırılması ve zirve öncesi raportör metinlerinin bütünleştirilmesi.'
              }
            ]
          },
          {
            id: 'day4',
            dateLabel: '6 Mayıs 2027',
            title: 'Devlet Başkanları Zirvesi ve Saraybosna Gençlik Deklarasyonu 2027',
            formatTag: 'Zirve ve Kapanış',
            summary: 'Delegasyonlar komite kazanımlarını ulusal istişarelerde bütünleştirerek Devlet ve Hükûmet Başkanları Zirvesi’nde nihaî deklarasyonu kabul eder.',
            sessions: [
              {
                tag: 'Sabah',
                title: 'Ulusal Delegasyon Oturumları',
                desc: 'Temsil edilen her ülkenin bakanları, komite çıktılarını bütüncül bir ulusal zirve bildirisinde birleştirir.'
              },
              {
                tag: 'Zirve',
                title: 'Devlet ve Hükûmet Başkanları Zirvesi',
                desc: 'Nihaî değişiklik önergelerinin oylandığı ve ülkelerin resmî taahhüt beyanlarını sunduğu genel diplomatik meclis.'
              },
              {
                tag: 'Deklarasyon',
                title: 'Saraybosna Gençlik Deklarasyonu 2027’nin Kabulü',
                desc: 'İhtisas odalarının politika önerileri ile bakanlar simülasyonu kararlarını birleştiren ortak metnin resmen ilanı.'
              },
              {
                tag: 'Kapanış',
                title: 'Resmî Basın Bildirisi ve Kapanış Merasimi',
                desc: 'Zirve sonuçlarının basına ve ortak kurumlara takdimi ile resmî katılım ve akreditasyon belgelerinin tevdi edilmesi.'
              }
            ]
          }
        ]
      },
      apply: {
        badge: 'Resmî Akreditasyon · Mart 2027’de Açılıyor',
        heading: 'Diplomatik Akreditasyon ve Başvuru Portalı',
        lead: 'Aday temsilciler ve forum katılımcıları, Mart 2027 başvuru dönemi öncesinde ön kayıt bildiriminde bulunabilir. Resmî ülke ve komite listeleri Nisan 2027’de mühürlenir.',
        countdownLabel: 'Açılış Merasimine Kalan Süre · 3 Mayıs 2027',
        unitDays: 'Gün',
        unitHours: 'Saat',
        unitMins: 'Dakika',
        deadlineNote: 'Başvurular Mart 2027’de açılır · Delegasyon listeleri Nisan 2027’de ilan edilir',
        passSim: {
          tier: 'Akreditasyon Hattı I · Kapalı Müzakere',
          title: 'Bakanlar Simülasyonu Temsilcisi',
          subtitle: 'Bakanlar Konseyi Simülasyonu ve Devlet Başkanları Zirvesi bünyesinde tam diplomatik temsil.',
          eligibilityLabel: 'Başvuru Koşulları',
          eligibility: 'Hukuk, uluslararası ilişkiler, siyaset bilimi, iktisat ve sağlık bilimleri alanlarındaki üniversite öğrencileri ile genç mezunlar.',
          scopeLabel: 'Yetki ve Erişim',
          scope: 'Dört gün boyunca atanan ulusal delegasyonda bakanlık temsili, karar taslağı yazımı, Ulusal Delegasyon Oturumu ve Saraybosna Gençlik Deklarasyonu 2027 oylama yetkisi.',
          actionLabel: 'Temsilci Başvurusu'
        },
        passGen: {
          tier: 'Akreditasyon Hattı II · Açık Forum',
          title: 'Genel Forum Katılımcısı',
          subtitle: 'Açık insani diplomasi panelleri, ihtisas odaları ve kapanış zirvesine doğrudan katılım.',
          eligibilityLabel: 'Başvuru Koşulları',
          eligibility: 'İnsani diplomasiye ilgi duyan öğrenciler, araştırmacılar, sivil toplum temsilcileri ve genç profesyoneller.',
          scopeLabel: 'Yetki ve Erişim',
          scope: 'Açılış protokolü, tüm tematik paneller, Peaceable Words İhtisas Odaları, insani sergi, kültürel resepsiyon ve Kapanış Zirvesi’ne katılım.',
          actionLabel: 'Katılımcı Başvurusu'
        },
        formTitle: 'Başvuru Formu',
        backToOptions: 'Başvuru seçenekleri',
        dispatchSubtitle: 'Mart 2027 resmî başvuru dosyasını ve Sekretarya duyurularını almak üzere temel bilgilerinizi iletiniz.',
        trackLabel: 'Akreditasyon Hattı',
        nameLabel: 'Ad Soyad',
        emailLabel: 'Kurumsal veya Kişisel E-posta',
        institutionLabel: 'Üniversite / Kurum',
        motivationLabel: 'Diplomatik İlgi Alanı ve Kısa Niyet Beyanı',
        submitLabel: 'Başvuruyu İlet',
        successTitle: 'Ön Kaydınız Alındı',
        successBody: 'Akreditasyon talebiniz yerel olarak kaydedildi ve SDF ’27 Sekretaryası formatında hazırlandı. Resmî değerlendirme duyuruları Mart 2027 açılışı ve Nisan 2027 liste ilanı takvimince paylaşılacaktır.'
      },
      partners: {
        orgs: [
          { name: 'IUS Hukuk Kulübü', role: 'Eş düzenleyici · Saraybosna', desc: 'Uluslararası Saraybosna Üniversitesi’nin öğrenci hukuk topluluğu. Uluslararası hukuk, kurgusal duruşmalar ve hukuk tartışmaları üzerine çalışır.' },
          { name: 'Genç Diplomasi Derneği (GDD)', role: 'Eş düzenleyici · Türkiye', desc: 'Genç dış politika araştırmacılarını ve simülasyon düzenleyicilerini bir araya getiren dernek.' }
        ],
        host: { name: 'Uluslararası Saraybosna Üniversitesi (IUS)', role: 'Ev sahibi üniversite · Ilidža, Saraybosna', desc: 'Bütün paneller, çalışma odaları ve simülasyon oturumları 3–6 Mayıs 2027’de burada yapılır.' },
        tiers: [
          { title: 'Stratejik Ortak', desc: 'Forumun bütününü destekler: ana oturumlar, konuşmacıların yolculuğu ve deklarasyonun yayımlanması.' },
          { title: 'Kurumsal Ortak', desc: 'Panellerin, çalışma odalarının ve hazırlık dosyalarının içeriğine katkı verir. Diplomatik misyonlar, düşünce kuruluşları ve hukuk kurumları için.' },
          { title: 'Akademik ve Kültürel Destekçi', desc: 'Temsilci burslarını, fotoğraf sergisini ve resepsiyonu destekler. Üniversiteler, vakıflar ve kültür kurumları için.' }
        ],
        dossierCta: 'Ortaklık Dosyası Talep Et',
        dossierSubject: 'SDF ’27 - Kurumsal Ortaklık Dosyası Talebi',
        dossierNote: 'Tüm kurumsal ortaklıklar, Saraybosna Gençlik Deklarasyonu 2027’nin akademik bağımsızlığını ve metin tarafsızlığını mutlak surette gözetir.'
      },
      dossier: {
        drawerLabel: 'Resmî Delegasyon Dosyası',
        closeLabel: 'Dosyayı Kapat',
        minimizeLabel: 'Küçült',
        expandLabel: 'Genişlet',
        capitalLabel: 'Başkent',
        nexusTitle: 'Saraybosna Diplomatik Bağlamı',
        committeesTitle: 'Bakanlık Komitesi Görev Alanları',
        tabForeign: 'Dışişleri',
        tabJustice: 'Adalet ve Savunma',
        tabHumanitarian: 'İnsani Yardım ve Sağlık',
        statusTitle: 'Delegasyon Kadro Durumu',
        aprilNote: 'Resmî temsilci isimleri ve bakanlık görevlendirmeleri, Mart 2027 değerlendirme sürecinin ardından Nisan 2027’de kesinleştirilerek yayımlanacaktır.',
        applyTrackCta: 'Başvuruya Geç'
      },
      footer: {
        motto: '“Saraybosna’dan Daha Barışçıl Bir Dünyaya”',
        venue: 'Uluslararası Saraybosna Üniversitesi (IUS) · 3–6 Mayıs 2027',
        organisersLine: 'IUS Hukuk Kulübü ve Genç Diplomasi Derneği (GDD) eş-düzenleyiciliğinde',
        rights: '© 2027 Sarajevo Diplomacy Forum. Akademik bağımsızlık ve diplomatik protokol esas alınır.',
        replayIntro: 'Girişi Tekrarla'
      }
    }
  };

  var SDF_DELEGATIONS = {
    BIH: {
      en: {
        name: 'Bosnia and Herzegovina',
        officialName: 'Bosnia and Herzegovina',
        roleTag: 'Host Nation · Western Balkans',
        capital: 'Sarajevo',
        nexus: 'As the host state of SDF ’27, Bosnia and Herzegovina anchors the forum’s moral premise: post-conflict institutional reconstruction, memory of Srebrenica, and regional reconciliation across the Western Balkans. Its diplomacy bridges European integration aspirations with lived expertise in humanitarian protection.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Host delegation seats enter selection in March 2027; official ministerial roster will be sealed in April 2027.',
        committees: {
          foreign: 'Champions preventive early-warning diplomacy across post-conflict regions, regional mediation frameworks in Southeast Europe, and legally guaranteed humanitarian corridors.',
          justice: 'Draws upon the landmark jurisprudence of international war-crimes tribunals to demand binding human accountability over autonomous military systems and urban siege weaponry.',
          humanitarian: 'Advocates trauma-informed post-conflict healthcare networks, mine-action and reconstruction financing, and equitable medical resilience across under-funded crises.'
        }
      },
      bs: {
        name: 'Bosna i Hercegovina',
        officialName: 'Bosna i Hercegovina',
        roleTag: 'Zemlja domaćin · Zapadni Balkan',
        capital: 'Sarajevo',
        nexus: 'Kao zemlja domaćin foruma SDF ’27, Bosna i Hercegovina utemeljuje moralno polazište skupa: postkonfliktnu institucionalnu obnovu, kulturu pamćenja Srebrenice i regionalno pomirenje na Zapadnom Balkanu. Njena diplomatija povezuje evropski put sa neposrednim iskustvom humanitarne zaštite.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Mjesta u delegaciji domaćina ulaze u selekciju u martu 2027.; zvanični ministarski sastav zaključuje se u aprilu 2027.',
        committees: {
          foreign: 'Zalaže se za preventivnu diplomatiju ranog upozoravanja u postkonfliktnim regijama, regionalne medijacijske mehanizme u Jugoistočnoj Evropi i pravno zaštićene humanitarne koridore.',
          justice: 'Oslanja se na presude međunarodnih sudova za ratne zločine zahtijevajući obavezujuću ljudsku odgovornost za autonomne borbene sisteme i naoružanje u urbanim opsadama.',
          humanitarian: 'Zagovara zdravstvene mreže usmjerene na sanaciju ratne traume, finansiranje deminiranja i obnove te ravnomjernu medicinsku otpornost u zanemarenim krizama.'
        }
      },
      tr: {
        name: 'Bosna-Hersek',
        officialName: 'Bosna-Hersek',
        roleTag: 'Ev Sahibi Ülke · Batı Balkanlar',
        capital: 'Saraybosna',
        nexus: 'SDF ’27’nin ev sahibi devleti olan Bosna-Hersek, forumun vicdani eksenini temsil eder: çatışma sonrası kurumsal inşa, Srebrenitsa hafızası ve Batı Balkanlar’da bölgesel uzlaşı. Diplomasisi, Avrupa entegrasyonu hedefini sahada sınanmış insani koruma tecrübesiyle birleştirir.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Ev sahibi delegasyon başvuruları Mart 2027’de değerlendirmeye alınır; resmî bakanlar kadrosu Nisan 2027’de ilan edilir.',
        committees: {
          foreign: 'Çatışma sonrası bölgelerde önleyici erken uyarı diplomasisini, Güneydoğu Avrupa arabuluculuk hatlarını ve hukuken güvenceli insani koridorları savunur.',
          justice: 'Uluslararası savaş suçları mahkemelerinin içtihatlarından hareketle otonom silah sistemleri ve meskûn mahal kuşatmalarında bağlayıcı insan sorumluluğu talep eder.',
          humanitarian: 'Çatışma travmasına duyarlı sağlık ağlarını, mayın temizleme ile yeniden inşa finansmanını ve göz ardı edilen krizlerde adil tıbbi erişimi öncelemektedir.'
        }
      }
    },

    TUR: {
      en: {
        name: 'Türkiye',
        officialName: 'Republic of Türkiye',
        roleTag: 'Regional Partner · Eurasia & Balkans',
        capital: 'Ankara',
        nexus: 'Linked to Bosnia and Herzegovina by deep historical, cultural, and multilateral ties, Türkiye brings active mediation diplomacy and extensive humanitarian logistics to Sarajevo. Its diplomatic posture emphasises inclusive crisis facilitation across the Balkans, the Eastern Mediterranean, the Middle East, and Asia.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Advances agile third-party mediation, verifiable maritime and land humanitarian corridors, and reform of multilateral deadlock during acute civilian emergencies.',
          justice: 'Focuses on accountability for disproportionate urban warfare, strict enforcement of the Geneva Conventions, and transparent international norms governing unmanned systems.',
          humanitarian: 'Highlights rapid field hospital deployment, cross-border aid logistics, and durable humanitarian-development financing for displaced populations in the Middle East and Asia.'
        }
      },
      bs: {
        name: 'Turska',
        officialName: 'Republika Turska',
        roleTag: 'Regionalni partner · Evroazija i Balkan',
        capital: 'Ankara',
        nexus: 'Povezana sa Bosnom i Hercegovinom dubokim historijskim, kulturnim i multilateralnim vezama, Turska u Sarajevo donosi aktivnu medijacijsku diplomatiju i snažnu humanitarnu logistiku. Njena vanjska politika naglašava uključivo posredovanje u krizama od Balkana i Istočnog Mediterana do Azije.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Promoviše fleksibilnu medijaciju treće strane, provjerljive kopnene i pomorske humanitarne koridore te prevazilaženje multilateralnih blokada u teškim civilnim krizama.',
          justice: 'Fokusira se na odgovornost za nesrazmjerno urbano ratovanje, dosljednu primjenu Ženevskih konvencija i jasna međunarodna pravila za bespilotne sisteme.',
          humanitarian: 'Ističe brzo uspostavljanje terenskih bolnica, prekograničnu logistiku pomoći i održivo finansiranje podrške raseljenim zajednicama na Bliskom istoku i u Aziji.'
        }
      },
      tr: {
        name: 'Türkiye',
        officialName: 'Türkiye Cumhuriyeti',
        roleTag: 'Bölgesel Ortak · Avrasya ve Balkanlar',
        capital: 'Ankara',
        nexus: 'Bosna-Hersek ile köklü tarihî, kültürel ve çok taraflı bağlara sahip olan Türkiye, Saraybosna zeminine faal arabuluculuk diplomasisi ve geniş saha lojistiği tecrübesi taşır. Diplomatik çizgisi, Balkanlar’dan Doğu Akdeniz’e, Orta Doğu’dan Asya’ya kapsayıcı kriz kolaylaştırıcılığını vurgular.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Etkin üçüncü taraf arabuluculuğunu, doğrulanabilir kara ve deniz insani koridorlarını ve acil sivil krizlerde çok taraflı tıkanıklığın aşılmasını savunur.',
          justice: 'Orantısız şehir savaşlarında hesap verebilirlik, Cenevre Sözleşmeleri’nin tavizsiz uygulanması ve insansız sistemlerde şeffaf uluslararası normlar üzerine odaklanır.',
          humanitarian: 'Hızlı sahra hastanesi kurulumunu, sınır ötesi yardım lojistiğini ve Orta Doğu ile Asya’daki yerinden edilmiş topluluklar için kalıcı kalkınma finansmanını öne çıkarır.'
        }
      }
    },

    DEU: {
      en: {
        name: 'Germany',
        officialName: 'Federal Republic of Germany',
        roleTag: 'European Union · Central Europe',
        capital: 'Berlin',
        nexus: 'As a key driver of the Berlin Process for the Western Balkans and a major contributor to international humanitarian funds, Germany engages Sarajevo through institutional stability, rule-of-law alignment, and structured multilateral financing.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Prioritises rules-based multilateral coordination, OSCE and EU conflict-prevention instruments, and structured diplomatic guarantees for humanitarian staff.',
          justice: 'Promotes universal jurisdiction prosecutions of atrocity crimes, arms-export transparency, and legally codified human oversight in defence automation.',
          humanitarian: 'Champions anticipatory humanitarian financing, resilient public health infrastructure grants, and coordinated donor accountability for protracted crises.'
        }
      },
      bs: {
        name: 'Njemačka',
        officialName: 'Savezna Republika Njemačka',
        roleTag: 'Evropska unija · Srednja Evropa',
        capital: 'Berlin',
        nexus: 'Kao nosilac Berlinskog procesa za Zapadni Balkan i jedan od vodećih donatora međunarodnih humanitarnih fondova, Njemačka pristupa Sarajevu kroz jačanje vladavine prava, institucionalnu stabilnost i predvidivo multilateralno finansiranje.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Daje prednost multilateralnoj koordinaciji zasnovanoj na pravilima, instrumentima prevencije sukoba OSCE-a i EU te sigurnosnim garancijama za humanitarne radnike.',
          justice: 'Podržava primjenu univerzalne jurisdikcije u procesuiranju teških zločina, transparentnost izvoza naoružanja i pravno definiran ljudski nadzor u odbrambenoj automatizaciji.',
          humanitarian: 'Zagovara preventivno humanitarno finansiranje, ulaganja u otpornu zdravstvenu infrastrukturu i koordiniranu odgovornost donatora u dugotrajnim krizama.'
        }
      },
      tr: {
        name: 'Almanya',
        officialName: 'Almanya Federal Cumhuriyeti',
        roleTag: 'Avrupa Birliği · Orta Avrupa',
        capital: 'Berlin',
        nexus: 'Batı Balkanlar’a yönelik Berlin Süreci’nin öncü aktörü ve uluslararası insani fonların başlıca katkı sağlayıcısı olan Almanya, Saraybosna gündemine hukukun üstünlüğü, kurumsal istikrar ve öngörülebilir çok taraflı finansman odağıyla yaklaşır.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Kural temelli çok taraflı eşgüdümü, AGİT ve AB çatışma önleme araçlarını ve insani yardım görevlilerinin diplomatik güvencesini öncelemektedir.',
          justice: 'Ağır suçların kovuşturulmasında evrensel yargı yetkisini, silah ihracatında şeffaflığı ve savunma otomasyonunda hukuki insan denetimini destekler.',
          humanitarian: 'Öngörülü insani finansman modellerini, dayanıklı halk sağlığı altyapı hibelerini ve uzun soluklu krizlerde eşgüdümlü donör sorumluluğunu savunur.'
        }
      }
    },

    FRA: {
      en: {
        name: 'France',
        officialName: 'French Republic',
        roleTag: 'European Union · UN Security Council',
        capital: 'Paris',
        nexus: 'Combining permanent UN Security Council status with European strategic autonomy initiatives, France brings diplomatic drafting craft and international humanitarian conference leadership to Sarajevo’s debates on civilian protection and global governance.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Advocates Security Council restraint in mass-atrocity situations, coordinated ceasefire diplomacy, and international humanitarian conference pledges.',
          justice: 'Emphasises international criminal law institutions, ethical governance of military artificial intelligence, and strict compliance with proportionality principles.',
          humanitarian: 'Supports global health solidarity mechanisms, rapid emergency medical evacuation channels, and protected access for humanitarian agencies.'
        }
      },
      bs: {
        name: 'Francuska',
        officialName: 'Francuska Republika',
        roleTag: 'Evropska unija · Vijeće sigurnosti UN-a',
        capital: 'Pariz',
        nexus: 'Spajajući stalno članstvo u Vijeću sigurnosti UN-a sa inicijativama evropske strateške autonomije, Francuska u sarajevske rasprave unosi vještinu diplomatskog normiranja i iskustvo sazivanja međunarodnih humanitarnih konferencija.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Zagovara suzdržavanje od veta u situacijama masovnih zločina, koordiniranu diplomatiju primirja i obavezujuće zaključke međunarodnih humanitarnih konferencija.',
          justice: 'Naglašava ulogu međunarodnih krivičnih institucija, etičko upravljanje vojnom vještačkom inteligencijom i strogo poštivanje načela srazmjernosti.',
          humanitarian: 'Podržava mehanizme globalne zdravstvene solidarnosti, kanale hitne medicinske evakuacije i zaštićen pristup humanitarnih agencija.'
        }
      },
      tr: {
        name: 'Fransa',
        officialName: 'Fransa Cumhuriyeti',
        roleTag: 'Avrupa Birliği · BM Güvenlik Konseyi',
        capital: 'Paris',
        nexus: 'BM Güvenlik Konseyi daimî üyeliğini Avrupa’nın stratejik özerklik girişimleriyle birleştiren Fransa, Saraybosna müzakerelerine diplomatik metin yazımı birikimi ve uluslararası insani konferans tecrübesiyle katılır.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Kitlesel zulüm hallerinde Güvenlik Konseyi’nde veto kısıtlamasını, eşgüdümlü ateşkes diplomasisini ve bağlayıcı insani konferans taahhütlerini savunur.',
          justice: 'Uluslararası ceza yargısı kurumlarını, askerî yapay zekânın etik yönetişimini ve orantılılık ilkesine tam riayeti vurgular.',
          humanitarian: 'Küresel sağlık dayanışma mekanizmalarını, acil tıbbi tahliye hatlarını ve insani yardım kuruluşlarının güvenli saha erişimini destekler.'
        }
      }
    },

    GBR: {
      en: {
        name: 'United Kingdom',
        officialName: 'United Kingdom of Great Britain and Northern Ireland',
        roleTag: 'Europe · UN Security Council',
        capital: 'London',
        nexus: 'A longtime diplomatic actor in Bosnia and Herzegovina’s peace architecture and a permanent UN Security Council member, the United Kingdom engages SDF ’27 with common-law treaty precision, conflict-prevention programming, and global humanitarian finance.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Pursues diplomatic coalition-building for safe aid corridors, conflict-stabilisation envoys, and transparent accountability in multilateral peace mandates.',
          justice: 'Balances defence innovation with codified international humanitarian law reviews, independent war-crimes documentation, and protection of civilian infrastructure.',
          humanitarian: 'Advances blended crisis-financing instruments, global vaccine and trauma-supply readiness, and targeted support for under-reported crises across Asia.'
        }
      },
      bs: {
        name: 'Ujedinjeno Kraljevstvo',
        officialName: 'Ujedinjeno Kraljevstvo Velike Britanije i Sjeverne Irske',
        roleTag: 'Evropa · Vijeće sigurnosti UN-a',
        capital: 'London',
        nexus: 'Kao dugogodišnji diplomatski akter u mirovnoj arhitekturi Bosne i Hercegovine i stalna članica Vijeća sigurnosti UN-a, Ujedinjeno Kraljevstvo na SDF ’27 donosi preciznost međunarodnog ugovornog prava, programe prevencije sukoba i globalno humanitarno finansiranje.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Gradi diplomatske koalicije za sigurne koridore pomoći, misije stabilizacije sukoba i jasnu odgovornost u multilateralnim mirovnim mandatima.',
          justice: 'Usklađuje odbrambene inovacije sa pravnim revizijama međunarodnog humanitarnog prava, nezavisnim dokumentiranjem ratnih zločina i zaštitom civilne infrastrukture.',
          humanitarian: 'Razvija mješovite instrumente kriznog finansiranja, spremnost globalnih medicinskih zaliha i ciljanu podršku zanemarenim krizama u Aziji.'
        }
      },
      tr: {
        name: 'Birleşik Krallık',
        officialName: 'Büyük Britanya ve Kuzey İrlanda Birleşik Krallığı',
        roleTag: 'Avrupa · BM Güvenlik Konseyi',
        capital: 'Londra',
        nexus: 'Bosna-Hersek’in barış mimarisinde uzun soluklu diplomatik geçmişe sahip olan ve BM Güvenlik Konseyi daimî üyesi konumundaki Birleşik Krallık, SDF ’27 zeminine sözleşme hukuku titizliği, çatışma önleme programları ve küresel insani finansman yaklaşımı getirir.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Güvenli yardım koridorları için diplomatik koalisyonları, çatışma istikrarlaştırma temsilciliklerini ve çok taraflı barış görevlerinde şeffaf hesap verebilirliği gözetir.',
          justice: 'Savunma teknolojilerini uluslararası insancıl hukuk denetimiyle dengeler; bağımsız savaş suçu belgeleme süreçlerini ve sivil altyapının korunmasını savunur.',
          humanitarian: 'Karma kriz finansmanı araçlarını, küresel tıbbi tedarik hazırlığını ve Asya’daki göz ardı edilen krizlere yönelik hedefli destek mekanizmalarını geliştirir.'
        }
      }
    },

    ITA: {
      en: {
        name: 'Italy',
        officialName: 'Italian Republic',
        roleTag: 'European Union · Adriatic & Mediterranean',
        capital: 'Rome',
        nexus: 'Connected across the Adriatic to Bosnia and Herzegovina and positioned at the heart of Mediterranean diplomacy, Italy brings maritime humanitarian experience, cultural heritage protection, and pragmatic bridge-building between Europe and the broader Mediterranean basin.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Fosters Adriatic–Mediterranean diplomatic dialogue, maritime humanitarian corridors, and cooperative regional stabilisation partnerships.',
          justice: 'Champions the protection of cultural heritage in armed conflict, international criminal statute norms, and strict legal limits on indiscriminate urban munitions.',
          humanitarian: 'Advances food-security diplomacy, sea-and-air medical relief pipelines, and cooperative development compacts with frontline host communities.'
        }
      },
      bs: {
        name: 'Italija',
        officialName: 'Italijanska Republika',
        roleTag: 'Evropska unija · Jadran i Mediteran',
        capital: 'Rim',
        nexus: 'Povezana preko Jadrana sa Bosnom i Hercegovinom i smještena u središtu mediteranske diplomatije, Italija donosi iskustvo pomorskog humanitarnog djelovanja, zaštite kulturne baštine i pragmatičnog povezivanja Evrope sa mediteranskim bazenom.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Podstiče jadransko-mediteranski diplomatski dijalog, pomorske humanitarne koridore i partnerske inicijative regionalne stabilizacije.',
          justice: 'Zagovara zaštitu kulturne baštine u oružanim sukobima, standarde međunarodnog krivičnog prava i jasna pravna ograničenja neselektivnog urbanog naoružanja.',
          humanitarian: 'Unapređuje diplomatiju prehrambene sigurnosti, zračno-pomorske medicinske koridore i razvojne sporazume sa zajednicama na prvoj liniji prihvata.'
        }
      },
      tr: {
        name: 'İtalya',
        officialName: 'İtalya Cumhuriyeti',
        roleTag: 'Avrupa Birliği · Adriyatik ve Akdeniz',
        capital: 'Roma',
        nexus: 'Adriyatik üzerinden Bosna-Hersek’le komşu olan ve Akdeniz diplomasisinin merkezinde yer alan İtalya, deniz yoluyla insani müdahale tecrübesini, kültürel mirasın korunmasını ve Avrupa-Akdeniz köprü diplomasisini Saraybosna’ya taşır.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Adriyatik-Akdeniz diplomatik diyaloğunu, denizden insani yardım koridorlarını ve bölgesel istikrar ortaklıklarını destekler.',
          justice: 'Silahlı çatışmalarda kültürel mirasın korunmasını, uluslararası ceza hukuku normlarını ve meskûn mahallerde ayrım gözetmeyen mühimmatın sınırlandırılmasını savunur.',
          humanitarian: 'Gıda güvenliği diplomasisini, deniz ve hava tıbbi yardım hatlarını ve kriz bölgelerine komşu topluluklarla kalkınma mutabakatlarını güçlendirir.'
        }
      }
    },

    HRV: {
      en: {
        name: 'Croatia',
        officialName: 'Republic of Croatia',
        roleTag: 'European Union · Immediate Neighbour',
        capital: 'Zagreb',
        nexus: 'Sharing the longest border with Bosnia and Herzegovina and bringing direct post-war transition and EU accession experience, Croatia contributes practical regional perspectives on cross-border civil protection, infrastructure connectivity, and Southeast European dialogue.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Emphasises good-neighbourly diplomatic channels, EU enlargement as a peace anchor in Southeast Europe, and coordinated regional crisis response.',
          justice: 'Contributes post-conflict legal transition lessons, missing-persons tracing mechanisms, and compliance with European defence-law safeguards.',
          humanitarian: 'Highlights cross-border emergency civil protection, demining expertise, and shared regional medical evacuation readiness.'
        }
      },
      bs: {
        name: 'Hrvatska',
        officialName: 'Republika Hrvatska',
        roleTag: 'Evropska unija · Neposredni susjed',
        capital: 'Zagreb',
        nexus: 'Dijeleći najdužu granicu sa Bosnom i Hercegovinom i noseći neposredno iskustvo poslijeratne tranzicije i članstva u EU, Hrvatska unosi praktične regionalne poglede na prekograničnu civilnu zaštitu, povezanost i dijalog u Jugoistočnoj Evropi.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Naglašava dobrosusjedske diplomatske kanale, proširenje EU kao oslonac stabilnosti u Jugoistočnoj Evropi i usklađen regionalni odgovor na krize.',
          justice: 'Donosi iskustva poslijeratne pravne tranzicije, mehanizme traganja za nestalim osobama i poštivanje evropskih standarda odbrambenog prava.',
          humanitarian: 'Ističe prekograničnu civilnu zaštitu u vanrednim situacijama, ekspertizu u deminiranju i zajedničku regionalnu spremnost za medicinsku evakuaciju.'
        }
      },
      tr: {
        name: 'Hırvatistan',
        officialName: 'Hırvatistan Cumhuriyeti',
        roleTag: 'Avrupa Birliği · Yakın Komşu',
        capital: 'Zagreb',
        nexus: 'Bosna-Hersek ile en uzun sınırı paylaşan ve savaş sonrası dönüşüm ile AB üyeliği tecrübesini bünyesinde barındıran Hırvatistan, sınır ötesi sivil koruma ve Güneydoğu Avrupa diyaloğu bakımından somut bölgesel perspektifler sunar.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'İyi komşuluk diplomatik kanallarını, Güneydoğu Avrupa’da barış çıpası olarak AB genişlemesini ve eşgüdümlü bölgesel kriz yönetimini öne çıkarır.',
          justice: 'Çatışma sonrası hukuki dönüşüm tecrübesini, kayıp şahısların tespiti mekanizmalarını ve Avrupa savunma hukuku güvencelerine uyumu gündeme taşır.',
          humanitarian: 'Sınır ötesi acil sivil korumayı, mayın temizleme uzmanlığını ve ortak bölgesel tıbbi tahliye hazırlığını vurgular.'
        }
      }
    },

    AUT: {
      en: {
        name: 'Austria',
        officialName: 'Republic of Austria',
        roleTag: 'European Union · Central Europe & Neutrality',
        capital: 'Vienna',
        nexus: 'Home to Vienna’s multilateral diplomatic hub and bound by historic Central European ties to Sarajevo, Austria brings constitutional neutrality, disarmament advocacy, and strong Western Balkans diplomatic engagement to SDF ’27.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Leverages impartial mediation traditions and Vienna-based multilateral platforms to sustain dialogue lines and protect neutral humanitarian space.',
          justice: 'Leads international advocacy for legally binding prohibitions and strict human-control treaties on lethal autonomous weapons systems.',
          humanitarian: 'Prioritises predictable crisis-relief reserves, protection of medical facilities in conflict zones, and sustained regional development cooperation.'
        }
      },
      bs: {
        name: 'Austrija',
        officialName: 'Republika Austrija',
        roleTag: 'Evropska unija · Srednja Evropa i neutralnost',
        capital: 'Beč',
        nexus: 'Kao domaćin bečkog multilateralnog diplomatskog središta i zemlja dubokih srednjoevropskih veza sa Sarajevom, Austrija na SDF ’27 donosi ustavnu neutralnost, inicijative za razoružanje i snažan angažman na Zapadnom Balkanu.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Koristi tradiciju nepristrasne medijacije i bečke multilateralne platforme za očuvanje kanala dijaloga i zaštitu neutralnog humanitarnog prostora.',
          justice: 'Predvodi međunarodno zalaganje za pravno obavezujuća ograničenja i ugovore o strogom ljudskom nadzoru nad smrtonosnim autonomnim sistemima.',
          humanitarian: 'Daje prednost predvidivim kriznim rezervama, zaštiti zdravstvenih ustanova u zonama sukoba i dugoročnoj regionalnoj razvojnoj saradnji.'
        }
      },
      tr: {
        name: 'Avusturya',
        officialName: 'Avusturya Cumhuriyeti',
        roleTag: 'Avrupa Birliği · Orta Avrupa ve Tarafsızlık',
        capital: 'Viyana',
        nexus: 'Viyana’daki çok taraflı diplomasi merkezine ev sahipliği yapan ve Saraybosna ile köklü Orta Avrupa bağlarına sahip Avusturya, anayasal tarafsızlık çizgisini, silahsızlanma girişimlerini ve Batı Balkanlar odağını SDF ’27’ye taşır.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Tarafsız arabuluculuk geleneği ile Viyana merkezli çok taraflı platformları kullanarak diyalog kanallarını ve tarafsız insani alanı korumayı hedefler.',
          justice: 'Ölümcül otonom silah sistemlerine karşı hukuken bağlayıcı yasaklamalar ve sıkı insan denetimi sözleşmeleri hususunda öncü bir tutum benimser.',
          humanitarian: 'Öngörülebilir kriz fonlarını, çatışma bölgelerindeki sağlık tesislerinin dokunulmazlığını ve sürekli bölgesel kalkınma iş birliğini öncelemektedir.'
        }
      }
    },

    NLD: {
      en: {
        name: 'Netherlands',
        officialName: 'Kingdom of the Netherlands',
        roleTag: 'European Union · International Justice Hub',
        capital: 'Amsterdam · The Hague',
        nexus: 'As host to The Hague’s international courts and tribunals-including institutions pivotal to Srebrenica’s legal record-the Netherlands enters Sarajevo with deep commitment to international justice, treaty enforcement, and evidence-based humanitarian policy.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Links preventive diplomacy directly to accountability mechanisms, supporting independent fact-finding missions and binding ceasefire monitoring.',
          justice: 'Champions international judicial institutions in The Hague, responsible AI governance in military affairs, and rigorous evidentiary standards for war crimes.',
          humanitarian: 'Focuses on accountable humanitarian financing, water-and-health crisis infrastructure, and legal protection for field medical personnel.'
        }
      },
      bs: {
        name: 'Nizozemska',
        officialName: 'Kraljevina Nizozemska',
        roleTag: 'Evropska unija · Središte međunarodne pravde',
        capital: 'Amsterdam · Hag',
        nexus: 'Kao domaćin haških međunarodnih sudova i tribunala - institucija presudnih za pravni zapis o Srebrenici - Nizozemska dolazi u Sarajevo sa snažnom posvećenošću međunarodnoj pravdi, primjeni ugovora i dokazima utemeljenoj humanitarnoj politici.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Neposredno povezuje preventivnu diplomatiju sa mehanizmima odgovornosti, podržavajući nezavisne misije za utvrđivanje činjenica i nadzor primirja.',
          justice: 'Zastupa autoritet međunarodnih pravosudnih institucija u Hagu, odgovorno upravljanje vojnom vještačkom inteligencijom i visoke dokazne standarde za ratne zločine.',
          humanitarian: 'Usmjerena je na transparentno humanitarno finansiranje, vodnu i zdravstvenu infrastrukturu u krizama te pravnu zaštitu medicinskog osoblja na terenu.'
        }
      },
      tr: {
        name: 'Hollanda',
        officialName: 'Hollanda Krallığı',
        roleTag: 'Avrupa Birliği · Uluslararası Adalet Merkezi',
        capital: 'Amsterdam · Lahey',
        nexus: 'Srebrenitsa’nın hukuki kaydında belirleyici rol üstlenen Lahey uluslararası mahkemelerine ev sahipliği yapan Hollanda, Saraybosna oturumlarına uluslararası yargı otoritesi, sözleşme uyumu ve kanıt temelli insani politika vurgusuyla katılır.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Önleyici diplomasiyi hesap verebilirlik mekanizmalarıyla bütünleştirir; bağımsız hakikat araştırma heyetlerini ve bağlayıcı ateşkes gözetimini destekler.',
          justice: 'Lahey uluslararası yargı kurumlarının yetkisini, askerî alanda sorumlu yapay zekâ yönetişimini ve savaş suçlarında titiz delil standartlarını savunur.',
          humanitarian: 'Hesap verebilir insani finansmana, kriz bölgelerinde su ve sağlık altyapısına ve saha sağlık çalışanlarının hukuki güvencesine odaklanır.'
        }
      }
    },

    ESP: {
      en: {
        name: 'Spain',
        officialName: 'Kingdom of Spain',
        roleTag: 'European Union · Mediterranean & Euro-Atlantic',
        capital: 'Madrid',
        nexus: 'With a strong peacekeeping legacy in Bosnia and Herzegovina and an active Mediterranean foreign policy, Spain brings principled humanitarian advocacy, multilateral solidarity, and bridge-building across Europe, the Mediterranean, and the Global South.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Advocates inclusive peace conferences, sustained diplomatic engagement in the Mediterranean and Middle East, and unobstructed humanitarian access.',
          justice: 'Stresses equal application of international humanitarian law without double standards, civilian protection zones, and international judicial cooperation.',
          humanitarian: 'Supports equitable multilateral aid distribution, primary healthcare access for displaced families, and long-term social resilience financing.'
        }
      },
      bs: {
        name: 'Španija',
        officialName: 'Kraljevina Španija',
        roleTag: 'Evropska unija · Mediteran i evroatlantski prostor',
        capital: 'Madrid',
        nexus: 'Sa snažnim naslijeđem mirovnih misija u Bosni i Hercegovini i aktivnom mediteranskom vanjskom politikom, Španija donosi principijelno humanitarno zagovaranje, multilateralnu solidarnost i dijalog Evrope sa Mediteranom i Globalnim jugom.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Zagovara uključive mirovne konferencije, dosljedan diplomatski angažman na Mediteranu i Bliskom istoku te nesmetan humanitarni pristup.',
          justice: 'Insistira na jednakoj primjeni međunarodnog humanitarnog prava bez dvostrukih standarda, zonama zaštite civila i međunarodnoj pravosudnoj saradnji.',
          humanitarian: 'Podržava pravičnu multilateralnu raspodjelu pomoći, primarnu zdravstvenu zaštitu za raseljene porodice i dugoročno finansiranje društvene otpornosti.'
        }
      },
      tr: {
        name: 'İspanya',
        officialName: 'İspanya Krallığı',
        roleTag: 'Avrupa Birliği · Akdeniz ve Avrupa-Atlantik',
        capital: 'Madrid',
        nexus: 'Bosna-Hersek’teki barışı koruma geçmişi ve faal Akdeniz dış politikasıyla İspanya, Saraybosna zeminine ilkeli insani savunuculuk, çok taraflı dayanışma ve Avrupa ile Akdeniz-Küresel Güney hattında köprü kuran bir diplomasi anlayışı taşır.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Kapsayıcı barış konferanslarını, Akdeniz ve Orta Doğu’da kesintisiz diplomatik angajmanı ve engelsiz insani yardım erişimini savunur.',
          justice: 'Uluslararası insancıl hukukun çifte standart olmaksızın eşit uygulanmasını, sivil koruma bölgelerini ve uluslararası yargı iş birliğini vurgular.',
          humanitarian: 'Adil çok taraflı yardım dağılımını, yerinden edilmiş aileler için temel sağlık erişimini ve uzun vadeli toplumsal dayanıklılık finansmanını destekler.'
        }
      }
    },

    POL: {
      en: {
        name: 'Poland',
        officialName: 'Republic of Poland',
        roleTag: 'European Union · Central & Eastern Europe',
        capital: 'Warsaw',
        nexus: 'Standing at the frontline of European security and large-scale refugee reception, Poland contributes vital Central and Eastern European perspectives on territorial integrity, deterrence, and rapid civil-society humanitarian mobilisation.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Emphasises sovereign territorial integrity, resilient European security guarantees, and coordinated cross-border diplomatic corridors during regional emergencies.',
          justice: 'Focuses on documenting violations of the laws of war, countering hybrid and algorithmic warfare threats, and strengthening collective defence legality.',
          humanitarian: 'Shares large-scale refugee-reception models, municipal healthcare integration during crises, and resilient cross-border humanitarian supply hubs.'
        }
      },
      bs: {
        name: 'Poljska',
        officialName: 'Republika Poljska',
        roleTag: 'Evropska unija · Srednja i Istočna Evropa',
        capital: 'Varšava',
        nexus: 'Na prvoj liniji evropske sigurnosti i masovnog prihvata izbjeglica, Poljska u Sarajevo donosi ključne srednjoevropske i istočnoevropske perspektive o teritorijalnom integritetu, odvraćanju i brzoj humanitarnoj mobilizaciji društva.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Naglašava suvereni teritorijalni integritet, čvrste evropske sigurnosne garancije i koordinirane prekogranične diplomatske koridore u regionalnim krizama.',
          justice: 'Usmjerena je na dokumentiranje kršenja ratnog prava, suzbijanje hibridnih i algoritamskih prijetnji te jačanje zakonitosti kolektivne odbrane.',
          humanitarian: 'Prenosi modele velikog prihvata izbjeglica, uključivanja u lokalne zdravstvene sisteme i otpornih prekograničnih humanitarnih čvorišta.'
        }
      },
      tr: {
        name: 'Polonya',
        officialName: 'Polonya Cumhuriyeti',
        roleTag: 'Avrupa Birliği · Orta ve Doğu Avrupa',
        capital: 'Varşova',
        nexus: 'Avrupa güvenliğinin ve geniş ölçekli sığınmacı kabulünün ön hattında yer alan Polonya, toprak bütünlüğü, caydırıcılık ve hızlı toplumsal insani seferberlik hususunda Orta ve Doğu Avrupa’nın belirleyici tecrübesini foruma taşır.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Egemen toprak bütünlüğünü, dayanıklı Avrupa güvenlik güvencelerini ve bölgesel acil durumlarda eşgüdümlü sınır ötesi diplomatik koridorları vurgular.',
          justice: 'Savaş hukuku ihlallerinin belgelenmesine, hibrit ve algoritmik tehditlerle mücadeleye ve kolektif savunmanın hukuki zeminine odaklanır.',
          humanitarian: 'Geniş ölçekli mülteci kabul modellerini, kriz anlarında yerel sağlık sistemine entegrasyonu ve dayanıklı sınır ötesi yardım merkezlerini paylaşır.'
        }
      }
    },

    BEL: {
      en: {
        name: 'Belgium',
        officialName: 'Kingdom of Belgium',
        roleTag: 'European Union · Brussels Diplomatic Seat',
        capital: 'Brussels',
        nexus: 'Hosting the core institutions of the European Union and Euro-Atlantic diplomacy in Brussels, Belgium anchors SDF ’27’s institutional synthesis-translating national positions into consensus-driven European policy and binding humanitarian standards.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Specialises in consensus-building across diverse delegations, EU humanitarian diplomacy coordination, and multilateral protection of diplomatic dialogue.',
          justice: 'Advances pioneering disarmament norms, international humanitarian law compliance reviews, and accountability frameworks for emerging military technologies.',
          humanitarian: 'Promotes coordinated European civil-protection mechanisms, equitable crisis-financing instruments, and sustained public-health partnerships in neglected regions.'
        }
      },
      bs: {
        name: 'Belgija',
        officialName: 'Kraljevina Belgija',
        roleTag: 'Evropska unija · Briselsko sjedište diplomatije',
        capital: 'Brisel',
        nexus: 'Kao domaćin ključnih institucija Evropske unije i evroatlantske diplomatije u Briselu, Belgija utjelovljuje institucionalnu sintezu foruma SDF ’27 - pretvarajući nacionalne stavove u konsenzusom oblikovane evropske politike i obavezujuće humanitarne standarde.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Specijalizirana je za gradnju konsenzusa među različitim delegacijama, koordinaciju humanitarne diplomatije EU i zaštitu multilateralnog dijaloga.',
          justice: 'Unapređuje pionirske norme razoružanja, nadzor primjene međunarodnog humanitarnog prava i okvire odgovornosti za nove vojne tehnologije.',
          humanitarian: 'Promoviše koordinirane evropske mehanizme civilne zaštite, pravične instrumente kriznog finansiranja i održiva zdravstvena partnerstva u zanemarenim regijama.'
        }
      },
      tr: {
        name: 'Belçika',
        officialName: 'Belçika Krallığı',
        roleTag: 'Avrupa Birliği · Brüksel Diplomasi Merkezi',
        capital: 'Brüksel',
        nexus: 'Avrupa Birliği’nin ve Avrupa-Atlantik diplomasisinin temel kurumlarına Brüksel’de ev sahipliği yapan Belçika, ulusal tutumları uzlaşı temelli Avrupa politikalarına ve bağlayıcı insani standartlara dönüştüren kurumsal sentezi temsil eder.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Farklı delegasyonlar arasında uzlaşı inşasına, AB insani diplomasi eşgüdümüne ve çok taraflı diyalogun kurumsal korunmasına odaklanır.',
          justice: 'Öncü silahsızlanma normlarını, uluslararası insancıl hukuka uyum denetimlerini ve yeni nesil askerî teknolojilerde hesap verebilirlik çerçevelerini geliştirir.',
          humanitarian: 'Eşgüdümlü Avrupa sivil koruma mekanizmalarını, adil kriz finansmanı araçlarını ve ihmal edilen bölgelerde kalıcı sağlık ortaklıklarını teşvik eder.'
        }
      }
    },

    PSE: {
      en: {
        name: 'Palestine',
        officialName: 'State of Palestine',
        roleTag: 'Levant · Humanitarian Law & Multilateral Standing',
        capital: 'Jerusalem',
        nexus: 'Standing at the moral center of contemporary international humanitarian law debates, Palestine brings urgent testimony on civilian protection, medical neutrality, and the binding universality of the Geneva Conventions to the Sarajevo Diplomacy Forum.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Advances multilateral diplomatic recognition, enforceable ceasefire diplomacy, and binding international accountability within the United Nations system.',
          justice: 'Focuses on international court jurisprudence, universal protection of civilian infrastructure, and accountability for violations of the laws of war.',
          humanitarian: 'Prioritises unimpeded humanitarian corridors, emergency field trauma medicine, and long-term civic reconstruction for displaced families.'
        }
      },
      bs: {
        name: 'Palestina',
        officialName: 'Država Palestina',
        roleTag: 'Levant · Međunarodno humanitarno pravo',
        capital: 'Jerusalem',
        nexus: 'U samom središtu savremenih rasprava o međunarodnom humanitarnom pravu, Palestina na Sarajevski diplomatski forum donosi neposredno svjedočanstvo o zaštiti civila, medicinskoj neutralnosti i univerzalnoj snazi Ženevskih konvencija.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Zagovara multilateralno diplomatsko priznanje, provedive mirovne inicijative i dosljednu međunarodnu odgovornost u okviru sistema Ujedinjenih nacija.',
          justice: 'Usmjerena je na praksu međunarodnih sudova, zaštitu civilne infrastrukture i pravnu odgovornost za povrede ratnog i humanitarnog prava.',
          humanitarian: 'Stavlja u prvi plan nesmetane humanitarne koridore, hitnu terensku medicinsku pomoć i dugoročnu obnovu raseljenih zajednica.'
        }
      },
      tr: {
        name: 'Filistin',
        officialName: 'Filistin Devleti',
        roleTag: 'Levant · Uluslararası İnsancıl Hukuk',
        capital: 'Kudüs',
        nexus: 'Çağdaş uluslararası insancıl hukuk tartışmalarının vicdani odağında yer alan Filistin, sivil dokunulmazlığı, tıbbi tarafsızlık ve Cenevre Sözleşmelerinin bağlayıcılığı hususunda Saraybosna zeminine doğrudan hukuki ve insani bir perspektif taşır.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Çok taraflı diplomatik tanınma, kalıcı ateşkes diplomasisi ve Birleşmiş Milletler çerçevesinde bağlayıcı uluslararası sorumluluk ilkelerini savunur.',
          justice: 'Uluslararası mahkeme içtihatlarına, sivil altyapının korunmasına ve savaş hukuku ihlallerinde yargısal hesap verebilirliğe odaklanır.',
          humanitarian: 'Kesintisiz insani yardım koridorlarını, acil saha sağlık müdahalesini ve yerinden edilmiş siviller için kalıcı yeniden imar programlarını öncelemektedir.'
        }
      }
    },

    EGY: {
      en: {
        name: 'Egypt',
        officialName: 'Arab Republic of Egypt',
        roleTag: 'North Africa & Eastern Mediterranean · Regional Mediator',
        capital: 'Cairo',
        nexus: 'Positioned at the strategic hinge of Africa, the Arab world, and the Eastern Mediterranean, Egypt contributes indispensable experience in ceasefire mediation, cross-border humanitarian logistics, and regional diplomatic de-escalation.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Leads regional mediation diplomacy, Arab-European dialogue frameworks, and pragmatic de-escalation channels during protracted Mediterranean crises.',
          justice: 'Emphasises sovereign border legality, regional peace-agreement compliance, and multilateral norms preventing forced civilian displacement.',
          humanitarian: 'Coordinates cross-border relief staging hubs, emergency medical evacuation protocols, and regional food-security resilience.'
        }
      },
      bs: {
        name: 'Egipat',
        officialName: 'Arapska Republika Egipat',
        roleTag: 'Sjeverna Afrika i Istočni Mediteran · Regionalni posrednik',
        capital: 'Kairo',
        nexus: 'Na strateškom spoju Afrike, arapskog svijeta i Istočnog Mediterana, Egipat donosi nezamjenjivo iskustvo u posredovanju za prekid vatre, prekograničnoj humanitarnoj logistici i regionalnoj diplomatskoj deeskalaciji.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Predvodi regionalno diplomatsko posredovanje, arapsko-evropski dijalog i pragmatične kanale smirivanja dugotrajnih mediteranskih kriza.',
          justice: 'Naglašava suverenu zakonitost granica, poštivanje mirovnih sporazuma i međunarodne norme protiv prisilnog raseljavanja civila.',
          humanitarian: 'Koordinira prekogranična logistička čvorišta pomoći, hitne medicinske evakuacije i regionalnu prehrambenu sigurnost.'
        }
      },
      tr: {
        name: 'Mısır',
        officialName: 'Mısır Arap Cumhuriyeti',
        roleTag: 'Kuzey Afrika ve Doğu Akdeniz · Bölgesel Arabulucu',
        capital: 'Kahire',
        nexus: 'Afrika, Arap dünyası ve Doğu Akdeniz’in stratejik kavşağında bulunan Mısır, ateşkes arabuluculuğu, sınır ötesi insani yardım lojistiği ve bölgesel gerilimi düşürme diplomasisi bakımından vazgeçilmez bir tecrübe sunar.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Bölgesel arabuluculuk mekanizmalarını, Arap-Avrupa diyalog hatlarını ve Doğu Akdeniz krizlerinde yapıcı diplomasi kanallarını yürütür.',
          justice: 'Egemen sınır hukukunu, uluslararası barış mutabakatlarına riayeti ve zorunlu yerinden etmeyi önleyen hukuki teminatları vurgular.',
          humanitarian: 'Sınır ötesi yardım sevkiyat merkezlerini, acil tıbbi tahliye protokollerini ve bölgesel gıda güvenliği eşgüdümünü üstlenir.'
        }
      }
    },

    SAU: {
      en: {
        name: 'Saudi Arabia',
        officialName: 'Kingdom of Saudi Arabia',
        roleTag: 'Middle East & G20 · Multilateral Diplomacy & Relief',
        capital: 'Riyadh',
        nexus: 'Bridging G20 economic diplomacy, Islamic multilateral institutions, and global relief financing, Saudi Arabia brings high-level convening weight and structured development-aid diplomacy to SDF ’27 ministerial negotiations.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Advances regional diplomatic normalisation, multilateral peace summits, and cross-regional dialogue between the Gulf, Europe, and the Global South.',
          justice: 'Supports sovereign dispute-settlement mechanisms, international humanitarian law adherence, and institutional frameworks for maritime and regional stability.',
          humanitarian: 'Mobilises structured global relief financing, rapid airbridge humanitarian assistance, and sustainable post-crisis health and education reconstruction.'
        }
      },
      bs: {
        name: 'Saudijska Arabija',
        officialName: 'Kraljevina Saudijska Arabija',
        roleTag: 'Bliski istok i G20 · Multilateralna diplomatija i pomoć',
        capital: 'Rijad',
        nexus: 'Povezujući ekonomsku diplomatiju grupe G20, multilateralne islamske institucije i globalno finansiranje humanitarne pomoći, Saudijska Arabija u ministarske pregovore SDF ’27 unosi snažan diplomatski kapacitet i razvojnu perspektivu.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Unapređuje regionalnu diplomatsku stabilnost, multilateralne mirovne samite i dijalog između Zaljeva, Evrope i Globalnog juga.',
          justice: 'Podržava mirno rješavanje sporova, poštivanje međunarodnog humanitarnog prava i institucionalne okvire regionalne i pomorske sigurnosti.',
          humanitarian: 'Usmerava strukturirano globalno finansiranje pomoći, brze humanitarne vazdušne mostove i održivu postkriznu obnovu zdravstva i obrazovanja.'
        }
      },
      tr: {
        name: 'Suudi Arabistan',
        officialName: 'Suudi Arabistan Krallığı',
        roleTag: 'Orta Doğu ve G20 · Çok Taraflı Diplomasi ve İnsani Yardım',
        capital: 'Riyad',
        nexus: 'G20 ekonomi diplomasisi, çok taraflı İslam kurumları ve küresel insani yardım finansmanı arasında köprü kuran Suudi Arabistan, bakanlık müzakerelerine güçlü bir diplomatik ağırlık ve yapılandırılmış kalkınma perspektifi kazandırır.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Bölgesel diplomatik istikrarı, çok taraflı barış zirvelerini ve Körfez, Avrupa ile Küresel Güney arasında kurumsal diyalogu teşvik eder.',
          justice: 'Uyuşmazlıkların barışçıl çözümünü, uluslararası insancıl hukuka uyumu ve denizcilik ile bölgesel güvenlik mimarisini destekler.',
          humanitarian: 'Küresel insani yardım fonlarını, acil hava köprüsü sevkiyatlarını ve kriz sonrası kalıcı sağlık ile eğitim altyapılarını finanse eder.'
        }
      }
    },

    AZE: {
      en: {
        name: 'Azerbaijan',
        officialName: 'Republic of Azerbaijan',
        roleTag: 'South Caucasus & Caspian · Energy & Connectivity Diplomacy',
        capital: 'Baku',
        nexus: 'Situated along the historic Eurasian corridor linking the Caspian basin to Europe and the Balkans, Azerbaijan contributes decisive perspectives on post-conflict reconstruction, multilateral climate-humanitarian diplomacy, and regional connectivity.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Promotes balanced non-aligned diplomacy, Eurasian-Balkan strategic cooperation, and constructive post-conflict peace-treaty architecture.',
          justice: 'Emphasises sovereign territorial integrity under international law, humanitarian demining obligations, and legal frameworks for safe civilian return.',
          humanitarian: 'Shares operational expertise in large-scale post-conflict urban reconstruction, humanitarian mine action, and climate-resilient energy aid.'
        }
      },
      bs: {
        name: 'Azerbejdžan',
        officialName: 'Republika Azerbejdžan',
        roleTag: 'Južni Kavkaz i Kaspijska regija · Povezivanje i diplomatija',
        capital: 'Baku',
        nexus: 'Smješten na strateškom euroazijskom koridoru koji povezuje Kaspijski bazen sa Evropom i Balkanom, Azerbejdžan na forum donosi iskustva postkonfliktne obnove, klimatsko-humanitarne diplomatije i regionalnog povezivanja.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Promoviše uravnoteženu multilateralnu diplomatiju, stratešku saradnju Evroazije i Balkana te održivu arhitekturu mirovnih sporazuma.',
          justice: 'Ističe suvereni teritorijalni integritet po međunarodnom pravu, obaveze humanitarnog deminiranja i pravne garancije sigurnog povratka civila.',
          humanitarian: 'Prenosi praktična znanja u postkonfliktnoj obnovi naselja, humanitarnom razminiranju i klimatski otpornoj energetskoj podršci.'
        }
      },
      tr: {
        name: 'Azerbaycan',
        officialName: 'Azerbaycan Cumhuriyeti',
        roleTag: 'Güney Kafkasya ve Hazar · Bağlantısallık ve Diplomasi',
        capital: 'Bakü',
        nexus: 'Hazar havzasını Avrupa ve Balkanlar’a bağlayan tarihî Avrasya koridorunun merkezinde yer alan Azerbaycan, çatışma sonrası yeniden imar, iklim-insani diplomasi ve bölgesel bağlantısallık hususunda belirleyici bir tecrübe aktarır.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Dengeli çok taraflı diplomasiyi, Avrasya-Balkanlar stratejik ortaklığını ve çatışma sonrası kalıcı barış antlaşması mimarisini savunur.',
          justice: 'Uluslararası hukukta egemen toprak bütünlüğünü, insani mayın temizliği yükümlülüklerini ve sivillerin güvenli geri dönüş hukukunu vurgular.',
          humanitarian: 'Geniş ölçekli çatışma sonrası şehir imarı, insani mayın temizleme faaliyetleri ve iklim uyumlu enerji dayanışması birikimini paylaşır.'
        }
      }
    },

    HUN: {
      en: {
        name: 'Hungary',
        officialName: 'Hungary',
        roleTag: 'European Union · Central Europe & Western Balkans',
        capital: 'Budapest',
        nexus: 'As an immediate Central European neighbour with deep historical and economic ties to the Western Balkans, Hungary brings pragmatic advocacy for Balkan European integration, regional connectivity, and direct humanitarian assistance.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Champions accelerated European Union enlargement in the Western Balkans, pragmatic neighbourhood diplomacy, and open dialogue channels during crises.',
          justice: 'Focuses on constitutional sovereignty within multilateral treaties, border-security legal cooperation, and minority-rights safeguards.',
          humanitarian: 'Highlights direct community-level relief programmes, educational scholarship diplomacy, and resilient Central European civil-protection coordination.'
        }
      },
      bs: {
        name: 'Mađarska',
        officialName: 'Mađarska',
        roleTag: 'Evropska unija · Srednja Evropa i Zapadni Balkan',
        capital: 'Budimpešta',
        nexus: 'Kao neposredni srednjoevropski susjed sa dubokim historijskim i privrednim vezama sa Zapadnim Balkanom, Mađarska donosi pragmatično zalaganje za evropsku integraciju regiona, saobraćajno povezivanje i direktnu humanitarnu pomoć.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Zagovara ubrzano proširenje Evropske unije na Zapadni Balkan, pragmatičnu dobrosusjedsku diplomatiju i otvorene kanale dijaloga u krizama.',
          justice: 'Fokusira se na ustavni suverenitet unutar multilateralnih ugovora, pravnu saradnju u zaštiti granica i standarde zaštite manjinskih prava.',
          humanitarian: 'Ističe direktne programe pomoći lokalnim zajednicama, obrazovnu stipendiju kao diplomatski instrument i srednjoevropsku civilnu zaštitu.'
        }
      },
      tr: {
        name: 'Macaristan',
        officialName: 'Macaristan',
        roleTag: 'Avrupa Birliği · Orta Avrupa ve Batı Balkanlar',
        capital: 'Budapeşte',
        nexus: 'Batı Balkanlar ile köklü tarihî ve iktisadi bağlara sahip Orta Avrupa komşusu Macaristan, bölgenin Avrupa entegrasyonu, ulaştırma bağlantısallığı ve doğrudan yerel insani yardım hususunda gerçekçi bir diplomasi hattı sunar.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Batı Balkanlar’ın Avrupa Birliği’ne hızlandırılmış katılımını, gerçekçi komşuluk diplomasisini ve krizlerde açık diyalog kanallarını savunur.',
          justice: 'Çok taraflı antlaşmalar içinde anayasal egemenliğe, sınır güvenliğinde hukuki iş birliğine ve azınlık hakları güvencelerine odaklanır.',
          humanitarian: 'Doğrudan yerel topluluklara ulaşan yardım programlarını, eğitim bursu diplomasisini ve Orta Avrupa sivil koruma eşgüdümünü öne çıkarır.'
        }
      }
    },

    GRC: {
      en: {
        name: 'Greece',
        officialName: 'Hellenic Republic',
        roleTag: 'European Union · Balkans & Eastern Mediterranean',
        capital: 'Athens',
        nexus: 'Rooted in both Southeast Europe and the Eastern Mediterranean maritime space, Greece brings vital diplomatic expertise on international law of the sea, Balkan European convergence, and Mediterranean search-and-rescue humanitarian governance.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Promotes Southeast European regional stability, Euro-Mediterranean diplomatic cooperation, and rules-based peaceful dispute resolution.',
          justice: 'Upholds the United Nations Convention on the Law of the Sea, treaty sanctity, and international legal protection of cultural heritage in conflict.',
          humanitarian: 'Addresses Mediterranean maritime rescue coordination, island civil-protection logistics, and European burden-sharing for displaced persons.'
        }
      },
      bs: {
        name: 'Grčka',
        officialName: 'Helenska Republika',
        roleTag: 'Evropska unija · Balkan i Istočni Mediteran',
        capital: 'Atina',
        nexus: 'Ukorijenjena u Jugoistočnoj Evropi i pomorskom prostoru Istočnog Mediterana, Grčka donosi važno diplomatsko iskustvo u međunarodnom pravu mora, evropskom približavanju Balkana i humanitarnom upravljanju mediteranskim krizama.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Promoviše stabilnost Jugoistočne Evrope, evro-mediteransku diplomatsku saradnju i mirno rješavanje sporova zasnovano na pravilima.',
          justice: 'Zastupa Konvenciju UN o pravu mora, poštivanje međunarodnih ugovora i pravnu zaštitu kulturne baštine u oružanim sukobima.',
          humanitarian: 'Bavi se koordinacijom pomorskog spašavanja na Mediteranu, logistikom civilne zaštite i pravičnom evropskom podjelom humanitarnog tereta.'
        }
      },
      tr: {
        name: 'Yunanistan',
        officialName: 'Yunanistan Cumhuriyeti',
        roleTag: 'Avrupa Birliği · Balkanlar ve Doğu Akdeniz',
        capital: 'Atina',
        nexus: 'Hem Güneydoğu Avrupa’ya hem de Doğu Akdeniz deniz havzasına yerleşik Yunanistan, uluslararası deniz hukuku, Balkanlar’ın Avrupa yakınsaması ve Akdeniz insani arama-kurtarma yönetişimi hususunda mühim bir birikim sunar.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Güneydoğu Avrupa’da bölgesel istikrarı, Avrupa-Akdeniz diplomatik iş birliğini ve kurallara dayalı barışçıl çözüm mekanizmalarını savunur.',
          justice: 'Uluslararası deniz hukuku ilkelerini, antlaşmalara bağlılığı ve çatışma bölgelerinde kültürel mirasın hukuki korunmasını vurgular.',
          humanitarian: 'Akdeniz deniz arama-kurtarma eşgüdümüne, sivil koruma lojistiğine ve yerinden edilmiş kişilere yönelik Avrupa dayanışmasına odaklanır.'
        }
      }
    },

    USA: {
      en: {
        name: 'United States',
        officialName: 'United States of America',
        roleTag: 'UN Security Council · Transatlantic & Global Diplomacy',
        capital: 'Washington, D.C.',
        nexus: 'As a permanent member of the UN Security Council and historic guarantor of the Dayton Peace Agreement in Bosnia and Herzegovina, the United States shapes global treaty enforcement, crisis-response logistics, and transatlantic security diplomacy.',
        statusBadge: 'Accreditation Open',
        statusDetail: 'Delegation applications open in March 2027; accredited ministerial assignments will be announced in April 2027.',
        committees: {
          foreign: 'Engages in high-stakes multilateral coalition diplomacy, Euro-Atlantic deterrence, and peace-agreement architecture across Europe and the Middle East.',
          justice: 'Addresses international humanitarian law standards for emerging defense technologies, autonomous systems governance, and war-crimes accountability.',
          humanitarian: 'Contributes global emergency-response capacity, multilateral health-security partnerships, and rapid international disaster-relief logistics.'
        }
      },
      bs: {
        name: 'Sjedinjene Američke Države',
        officialName: 'Sjedinjene Američke Države',
        roleTag: 'Vijeće sigurnosti UN · Transatlantska i globalna diplomatija',
        capital: 'Washington, D.C.',
        nexus: 'Kao stalna članica Vijeća sigurnosti UN i historijski garant Dejtonskog mirovnog sporazuma u Bosni i Hercegovini, Sjedinjene Američke Države oblikuju globalnu provedbu ugovora, kriznu logistiku i transatlantsku sigurnosnu diplomatiju.',
        statusBadge: 'Akreditacije otvorene',
        statusDetail: 'Prijave za delegaciju otvaraju se u martu 2027.; akreditirana ministarska zaduženja objavljuju se u aprilu 2027.',
        committees: {
          foreign: 'Učestvuje u multilateralnoj koalicionoj diplomatiji, evroatlantskoj sigurnosti i mirovnoj arhitekturi u Evropi i na Bliskom istoku.',
          justice: 'Bavi se standardima međunarodnog humanitarnog prava za nove odbrambene tehnologije, nadzorom autonomnih sistema i odgovornošću za ratne zločine.',
          humanitarian: 'Doprinosi globalnim kapacitetima za hitne reakcije, multilateralnim zdravstvenim partnerstvima i brzoj međunarodnoj logistici pomoći.'
        }
      },
      tr: {
        name: 'Amerika Birleşik Devletleri',
        officialName: 'Amerika Birleşik Devletleri',
        roleTag: 'BM Güvenlik Konseyi · Transatlantik ve Küresel Diplomasi',
        capital: 'Vaşington',
        nexus: 'Birleşmiş Milletler Güvenlik Konseyi daimi üyesi ve Bosna-Hersek’te Dayton Barış Antlaşması’nın tarihî garantörü olan ABD, küresel antlaşma mimarisi, kriz lojistiği ve transatlantik güvenlik diplomasisinde belirleyici bir konum taşır.',
        statusBadge: 'Akreditasyon Açık',
        statusDetail: 'Delegasyon başvuruları Mart 2027’de açılır; akredite bakanlık görevlendirmeleri Nisan 2027’de duyurulur.',
        committees: {
          foreign: 'Çok taraflı koalisyon diplomasisini, Avrupa-Atlantik güvenlik dengesini ve Avrupa ile Orta Doğu’daki barış müzakerelerini şekillendirir.',
          justice: 'Yeni nesil savunma teknolojilerinde uluslararası insancıl hukuk standartlarını, otonom sistem denetimini ve savaş suçlarında hesap verebilirliği ele alır.',
          humanitarian: 'Küresel acil müdahale kapasitesi, çok taraflı sağlık güvenliği ortaklıkları ve hızlı uluslararası afet lojistiği sağlar.'
        }
      }
    }
  };

  global.SDF_I18N = SDF_I18N;
  global.SDF_DELEGATIONS = SDF_DELEGATIONS;
})(window);
