/* School Hero demo content. First-aid wording is taken from the
   "School Hero" ILAP pitch deck (slides 3, 4, 5, 8). Demo data only. */
window.SH_DATA = {
  school: { name: 'City School', block: 'Block B', room: 'Room 204' },
  teacher: { name: 'Ms. Ayesha', klass: 'Grade 7-B', age: 12 },

  guides: {
    tooth: {
      title: 'Knocked-out tooth', short: 'Tooth', listName: 'Knocked-out tooth', icon: 'tooth', color: 'purple', group: 'everyday',
      steps: ['Hold by the white crown. Never the root.', 'Dirty? Rinse in milk for a few seconds.', 'Put it back in, or keep it in milk.', 'Go to a dentist. Parent auto-notified.'],
      never: 'scrub it or re-insert a baby tooth', callIf: 'if a jaw or head injury too',
      timer: { kind: 'down', secs: 1800, label: 'left to reach a dentist', done: 'Dentist window has passed', doneTone: 'bad' },
      what: 'Knocked-out front tooth', how: 'Minor bleed',
      video: { id: 'QzaWoES7gKs', by: 'Australian Dental Assoc.' }
    },
    burn: {
      title: 'Burns', short: 'Burns', listName: 'Burn', icon: 'fire', color: 'orange', group: 'everyday',
      steps: ['Cool under running water for 20 min.', 'Remove rings or tight items nearby.', 'Cover loosely with cling film.'],
      never: 'use ice, butter or toothpaste', callIf: 'if large, on the face, or deep',
      timer: { kind: 'down', secs: 1200, label: 'of cool running water left', done: 'Cooling done. Cover loosely.', doneTone: 'good' },
      what: 'Burn injury, being cooled with water', how: 'Burn',
      video: { id: 'EaJmzB8YgS0', by: 'St John Ambulance' }, myth: true
    },
    bleeding: {
      title: 'Cuts & bleeding', short: 'Bleeding', listName: 'Bleeding', icon: 'drop', color: 'red', group: 'everyday',
      steps: ['Gloves on. Press hard with a clean cloth.', "Soaked? Add more on top. Don't peel off.", 'Keep pressing for 10 minutes.'],
      never: 'remove a soaked dressing', callIf: "if spurting or won't stop",
      timer: { kind: 'down', secs: 600, label: 'of firm pressure left', done: 'Check: has the bleeding stopped?', doneTone: 'good' },
      what: 'Cut that is bleeding heavily', how: 'Heavy bleeding',
      video: { id: 'NxO5LvgqZe0', by: 'St John Ambulance' }
    },
    choking: {
      title: 'Choking', short: 'Choking', listName: 'Choking', icon: 'choke', color: 'red', group: 'critical',
      steps: ['Coughing? Let them cough.', "Can't cough or breathe: 5 back blows.", 'Then 5 abdominal thrusts. Repeat.'],
      never: 'give back blows while they can cough', callIf: "if it doesn't clear fast",
      timer: { kind: 'up', label: 'since it started', warnAt: 60, warn: "Not clearing? Call 1122 now" },
      what: "Choking, can't breathe", how: 'Airway blocked',
      video: { id: 'WmGRp84tPM8', by: 'Canadian Red Cross' }
    },
    asthma: {
      title: 'Asthma attack', short: 'Asthma', listName: 'Asthma', icon: 'lungs', color: 'blue', group: 'critical',
      steps: ['Sit them upright, leaning forward.', 'Their blue inhaler: 1 puff every 30–60 sec.', 'Up to 10 puffs. Stay calm with them.'],
      never: "share someone else's inhaler", callIf: 'if no better after 10 puffs',
      timer: { kind: 'puffs', max: 10, gap: 30 },
      what: 'Asthma attack, inhaler not helping', how: 'Struggling to breathe',
      video: { id: 'hdVKpUR513M', by: 'St John Ambulance' }
    },
    nosebleed: {
      title: 'Nosebleed', short: 'Nosebleed', listName: 'Nosebleed', icon: 'nosebleed', color: 'blue', group: 'everyday',
      steps: ['Sit them up, leaning FORWARD.', 'Pinch the soft part of the nose.', 'Hold for 10 minutes, breathe by mouth.'],
      never: 'tilt the head back', callIf: 'if 20+ min or after a head blow',
      timer: { kind: 'down', secs: 600, label: 'of pinching left', done: 'Release gently. Still bleeding? Pinch 10 more min.', doneTone: 'good' },
      what: "Nosebleed that won't stop", how: 'Nosebleed',
      video: { id: 'PmmhxW0vVXA', by: 'St John Ambulance' }
    },
    allergy: {
      title: 'Severe allergy', short: 'Allergy', listName: 'Severe allergy', icon: 'allergy', color: 'yellow', group: 'critical',
      steps: ['Swollen lips, face or wheeze? Act now.', 'Use their EpiPen in the outer thigh.', 'Lay them down, legs up if no breathing trouble.'],
      never: 'wait to see if it gets better', callIf: 'every time an EpiPen is used',
      timer: { kind: 'up', label: 'since it started', warnAt: 1, warn: 'EpiPen used? Call 1122 every time' },
      what: 'Severe allergic reaction, EpiPen given', how: 'Swelling and wheeze',
      video: { id: 'zRSxAL-twdc', by: 'British Red Cross' }
    },
    seizure: {
      title: 'Seizure', short: 'Seizure', listName: 'Seizure', icon: 'brain', color: 'teal', group: 'critical',
      steps: ['Time it. Move hard objects away.', "Cushion the head. Don't hold them down.", 'After: roll onto their side.'],
      never: 'put anything in their mouth', callIf: 'if 5+ min or a first seizure',
      timer: { kind: 'up', label: 'seizure time', warnAt: 300, warn: '5+ minutes: call 1122 now' },
      what: 'Seizure, first or longer than 5 minutes', how: 'Seizing',
      video: { id: 'yQgih6KAwLU', by: 'St John Ambulance' }
    }
  },
  /* order of the "What happened?" list (slide 8 shows the first five) */
  alertOrder: ['tooth', 'burn', 'bleeding', 'choking', 'asthma', 'nosebleed', 'allergy', 'seizure'],
  homeTiles: ['bleeding', 'burn', 'choking', 'tooth'],
  guideOrder: { critical: ['choking', 'allergy', 'asthma', 'seizure'], everyday: ['bleeding', 'nosebleed', 'burn', 'tooth'] },

  students: [
    { id: 'ar', name: 'Ali R.', full: 'Ali Raza', cond: 'Asthma', tone: 'blue', med: 'Inhaler: school bag', plan: 'Blue inhaler, 1 puff every 30–60 sec, up to 10.' },
    { id: 'sk', name: 'Sara K.', full: 'Sara Khan', cond: 'Nut allergy', tone: 'red', med: 'EpiPen: nurse office', plan: 'EpiPen in outer thigh. Call 1122 every time.' },
    { id: 'hs', name: 'Hamid S.', full: 'Hamid Shah', cond: 'Seizures', tone: 'purple', med: 'Care plan on file', plan: 'Time it. Call 1122 if 5+ min.' },
    { id: 'zt', name: 'Zara T.', full: 'Zara Tariq' }, { id: 'of', name: 'Omar F.', full: 'Omar Farooq' },
    { id: 'hn', name: 'Hira N.', full: 'Hira Naveed' }, { id: 'ba', name: 'Bilal A.', full: 'Bilal Ahmed' },
    { id: 'ms', name: 'Mahnoor S.', full: 'Mahnoor Saeed' }, { id: 'uk', name: 'Usman K.', full: 'Usman Kamal' },
    { id: 'am', name: 'Ayaan M.', full: 'Ayaan Malik' }, { id: 'fa', name: 'Fatima A.', full: 'Fatima Asif' },
    { id: 'ih', name: 'Ibrahim H.', full: 'Ibrahim Hassan' }, { id: 'ml', name: 'Maryam L.', full: 'Maryam Latif' }
  ],

  /* 7 incidents this term (slide 9) — days ago */
  seedIncidents: [
    { type: 'nosebleed', student: 'hn', daysAgo: 2, hour: 11, min: 5, called: false, mins: 12 },
    { type: 'bleeding', student: 'of', daysAgo: 5, hour: 9, min: 40, called: false, mins: 10, note: 'Cut finger in art class.' },
    { type: 'asthma', student: 'ar', daysAgo: 9, hour: 13, min: 20, called: false, mins: 8, note: 'Better after 4 puffs.' },
    { type: 'burn', student: 'zt', daysAgo: 15, hour: 10, min: 15, called: false, mins: 22, note: 'Science lab, small burn on hand.' },
    { type: 'bleeding', student: 'ba', daysAgo: 22, hour: 12, min: 50, called: false, mins: 10, note: 'Grazed knee at break.' },
    { type: 'nosebleed', student: 'uk', daysAgo: 30, hour: 8, min: 55, called: false, mins: 11 },
    { type: 'choking', student: 'ms', daysAgo: 41, hour: 12, min: 35, called: false, mins: 3, note: 'Cleared after coughing.' }
  ],

  kit: [
    { id: 'cold', name: 'Cold packs', low: true }, { id: 'gloves', name: 'Gloves', low: true },
    { id: 'gauze', name: 'Gauze pads', low: false }, { id: 'bandage', name: 'Bandages', low: false },
    { id: 'cling', name: 'Cling film (burns)', low: false }, { id: 'plasters', name: 'Plasters', low: false },
    { id: 'wipes', name: 'Antiseptic wipes', low: false }, { id: 'blanket', name: 'Foil blanket', low: false }
  ],

  contacts: [
    { name: 'Rescue 1122', sub: 'Emergency', icon: 'ambulance', tone: 'red', num: '1122' },
    { name: 'School nurse', sub: 'Nurse office, Block A', icon: 'nurse', tone: 'teal', num: 'Ext. 110' },
    { name: 'Dentist', sub: 'Smile Dental Clinic', icon: 'tooth', tone: 'purple', num: 'Saved in school records' }
  ],

  myths: {
    lead: 'A burn keeps cooking the skin after the heat is gone. The job is to pull that heat out.',
    do: { title: 'Cool running water', icon: 'water', points: ['Pulls heat out fast and evenly', 'Stays cool, unlike a bowl that warms up', '20 min reaches deeper layers, eases pain'] },
    dont: [
      { title: 'Butter', icon: 'butter', points: ['Fat seals the heat in like a blanket', 'Not clean: risk of infection', 'Doctor must scrub it off later'] },
      { title: 'Toothpaste', icon: 'toothpaste', points: ['Mint only FEELS cool', 'Covers the burn and traps heat', 'Can irritate damaged skin'] },
      { title: 'Ice', icon: 'ice', points: ['Too cold: can cause frostbite damage', 'Shrinks blood vessels', 'Slows down healing'] }
    ],
    remember: 'A burn is a pot still cooking. Water takes it off the heat. Butter and toothpaste put a lid on it. Ice throws it in the freezer.',
    video: 'GxPNT--Hq8U'
  }
};
