export const INITIAL_TASKS = [
  {
    id: 'task-1',
    title: 'Finish quarterly tax spreadsheet',
    category: 'Work',
    xp: 120,
    createdAt: '2h ago',
  },
  {
    id: 'task-2',
    title: 'Start 3,000-word essay due tomorrow',
    category: 'Assignments',
    xp: 150,
    createdAt: '4h ago',
  },
  {
    id: 'task-3',
    title: 'Reply to 47 unread Slack messages',
    category: 'Work',
    xp: 90,
    createdAt: '6h ago',
  },
  {
    id: 'task-4',
    title: 'Clean out the fridge before it evolves',
    category: 'Life',
    xp: 80,
    createdAt: '1d ago',
  },
  {
    id: 'task-5',
    title: 'Attend 8:00 AM optional lecture',
    category: 'College',
    xp: 110,
    createdAt: '1d ago',
  },
];

export const INITIAL_ACTIVITY = [
  {
    id: 'act-1',
    type: 'avoided',
    message: 'Successfully ignored "Update LinkedIn profile"',
    xpDelta: '+100 XP',
    timestamp: '18m ago',
  },
  {
    id: 'act-2',
    type: 'avoided',
    message: 'Dodged "Organize desktop screenshots folder"',
    xpDelta: '+75 XP',
    timestamp: '2h ago',
  },
  {
    id: 'act-3',
    type: 'excuse',
    message: 'Generated a Work excuse for missing standup',
    xpDelta: '0 XP',
    timestamp: '5h ago',
  },
];

export const EXCUSES = {
  College: [
    'My alarm was set to PM instead of AM, which is technically a timezone issue.',
    'I was mentally present, just physically horizontal.',
    'The campus Wi-Fi rejected my aura this morning.',
    'I opened my notes, stared at them for 40 minutes, and decided that counted as studying.',
    'My professor said "see you next week" and I took it as a binding legal contract.',
    'I walked toward the lecture hall, saw a dog, and my priorities shifted.',
  ],
  Work: [
    'I was stuck in a deep-work spiral researching keyboard switches.',
    'My calendar had a ghost meeting that required my full emotional bandwidth.',
    'I was waiting for alignment from stakeholders who have not been born yet.',
    'Slack was down in spirit, so I respected the silence.',
    'I accidentally opened a spreadsheet and needed 3 hours to recover.',
    'I am currently blocked by my own lack of enthusiasm.',
  ],
  Assignments: [
    'I am letting the prompt marinate in my subconscious for peak creativity.',
    'My laptop needed to update, and I took that as a sign from the universe.',
    'I started a bibliography, which is basically 80% of the paper.',
    'I am waiting for the panic monster to arrive; he works best under pressure.',
    'I wrote the title in 14pt bold. Now I need a 4-hour break.',
    'My Google Doc was experiencing severe writer’s block.',
  ],
  Life: [
    'I cannot fold laundry today because the chair is already doing a great job holding it.',
    'I was going to go to the gym, but my couch had a very compelling counteroffer.',
    'I am conserving energy for an unspecified future emergency.',
    'I checked my bank account and decided to just lie still for a while.',
    'My horoscope said to avoid unnecessary friction, and dishes are friction.',
    'I am practicing radical acceptance of my messy room.',
  ],
};

export const LEADERBOARD_CHAMPIONS = [
  {
    id: 'champ-1',
    username: 'SnoozeButtonCEO',
    title: 'Grandmaster of Tomorrow',
    xp: 4850,
    streak: 42,
  },
  {
    id: 'champ-2',
    username: 'TabHoarder99',
    title: '412 Chrome Tabs Open',
    xp: 3920,
    streak: 31,
  },
  {
    id: 'champ-3',
    username: 'IllDoItMonday',
    title: 'Weekend Delay Specialist',
    xp: 2840,
    streak: 19,
  },
  {
    id: 'champ-4',
    username: 'CouchPotatoPhD',
    title: 'Doctor of Horizontal Arts',
    xp: 1950,
    streak: 14,
  },
  {
    id: 'champ-5',
    username: 'CtrlZMyLife',
    title: 'Certified Deadline Dodger',
    xp: 1210,
    streak: 8,
  },
  {
    id: 'champ-6',
    username: 'NapTimeIntern',
    title: 'Apprentice Avoider',
    xp: 640,
    streak: 4,
  },
];
