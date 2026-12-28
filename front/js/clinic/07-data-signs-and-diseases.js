  /* =====================================================================
   CASE REPORT: farm visit, signs, post-mortem, lesion scores, diagnosis
   ===================================================================== */
  const META = {
    'sign-resp': [
      'Gasping',
      'Snicking',
      'Rales',
      'Coughing',
      'Nasal discharge',
      'Swollen sinus',
      'Conjunctivitis',
      'Head shaking',
      'Open-mouth breathing',
      'Cyanosis of comb',
    ],
    'sign-ent': [
      'Watery droppings',
      'Blood in droppings',
      'Mucoid droppings',
      'Undigested feed in droppings',
      'Orange mucus casts',
      'Whitish pasty vent',
      'Greenish droppings',
      'Wet litter',
      'Vent pasting',
    ],
    'sign-nerv': [
      'Torticollis',
      'Opisthotonus',
      'Paralysis of leg',
      'Paralysis of wing',
      'Tremors',
      'Ataxia',
      'Circling',
      'Star-gazing',
    ],
    'sign-loco': [
      'Lameness',
      'Reluctance to move',
      'Hock swelling',
      'Footpad lesion',
      'Splayed leg',
      'Bowed legs',
      'Sitting on hocks',
    ],
    'sign-skin': [
      'Pale comb',
      'Cyanotic comb',
      'Facial oedema',
      'Skin lesions or scabs',
      'Poor feathering',
      'Feather pecking',
      'Vent pecking',
      'Ectoparasites',
    ],
    'sign-gen': [
      'Huddling',
      'Ruffled feathers',
      'Depression',
      'Drop in feed intake',
      'Drop in water intake',
      'Increased water intake',
      'Sudden death in good condition',
      'Stunting',
      'Poor uniformity',
      'Chills',
      'Heat stress',
      'Pecking',
    ],
    'sign-repro': [
      'Drop in production',
      'Soft-shelled eggs',
      'Misshapen eggs',
      'Depigmented shell',
      'Watery albumen',
      'Blood-stained eggs',
      'Prolapse',
      'Reduced fertility',
      'Reduced hatchability',
    ],
    'pm-carc': [
      'Good body condition',
      'Emaciation',
      'Dehydration',
      'Breast blister',
      'Cellulitis',
      'Subcutaneous haemorrhage',
      'Pectoral muscle haemorrhage',
    ],
    'pm-resp': [
      'Tracheal haemorrhage',
      'Tracheal mucus or exudate',
      'Caseous tracheal plug',
      'Air sacculitis',
      'Pneumonia',
      'Congested lungs',
      'Fungal nodules in lung',
      'Sinusitis',
    ],
    'pm-dig': [
      'Crop impaction',
      'Sour crop',
      'Proventricular haemorrhage',
      'Proventriculitis',
      'Gizzard erosion',
      'Duodenal petechiae',
      'Jejunal ballooning',
      'Intestinal thickening',
      'Mucoid enteritis',
      'Caecal cores',
      'Caecal blood',
      'Necrotic enteritis lesions',
      'Undigested feed',
      'Cloacal haemorrhage',
    ],
    'pm-imm': [
      'Bursal atrophy',
      'Bursal oedema or haemorrhage',
      'Thymic atrophy',
      'Splenomegaly',
      'Splenic mottling',
      'Caecal tonsil haemorrhage',
    ],
    'pm-lkh': [
      'Hepatomegaly',
      'Liver necrotic foci',
      'Perihepatitis',
      'Fatty liver',
      'Bile stasis',
      'Swollen pale kidneys',
      'Urate deposits',
      'Visceral gout',
      'Pericarditis',
      'Hydropericardium',
      'Right ventricular dilatation',
      'Ascites',
    ],
    'pm-msk': [
      'Sciatic nerve enlargement',
      'Brachial plexus enlargement',
      'Tibial dyschondroplasia',
      'Femoral head necrosis',
      'Arthritis or synovitis',
      'Rickets',
      'Cerebral malacia',
    ],
    'pm-repro': [
      'Regressed ovary',
      'Ovarian follicle haemorrhage',
      'Egg peritonitis',
      'Salpingitis',
      'Cystic oviduct',
      'Immature oviduct for age',
    ],
    'pm-tum': ['Visceral lymphoid tumours', 'Nodular skin tumours'],
  };
  const SPR = [
    'cocci:cae-0',
    'cocci:cae-1',
    'cocci:cae-2',
    'cocci:cae-3',
    'cocci:cae-4',
    'cocci:duo-0',
    'cocci:duo-1',
    'cocci:duo-2',
    'cocci:duo-3',
    'cocci:duo-4',
    'cocci:jej-0',
    'cocci:jej-1',
    'cocci:jej-2',
    'cocci:jej-3',
    'cocci:jej-4',
    'ne:ne-0',
    'ne:ne-1',
    'ne:ne-2',
    'ne:ne-3',
    'ne:ne-4',
    'pm-carc:breast-blister',
    'pm-carc:cellulitis',
    'pm-carc:dehydration',
    'pm-carc:emaciation',
    'pm-carc:good-body-condition',
    'pm-carc:pectoral-muscle-haemorrhage',
    'pm-carc:subcutaneous-haemorrhage',
    'pm-dig:caecal-blood',
    'pm-dig:caecal-cores',
    'pm-dig:cloacal-haemorrhage',
    'pm-dig:crop-impaction',
    'pm-dig:duodenal-petechiae',
    'pm-dig:gizzard-erosion',
    'pm-dig:intestinal-thickening',
    'pm-dig:jejunal-ballooning',
    'pm-dig:mucoid-enteritis',
    'pm-dig:necrotic-enteritis-lesions',
    'pm-dig:proventricular-haemorrhage',
    'pm-dig:proventriculitis',
    'pm-dig:sour-crop',
    'pm-dig:undigested-feed',
    'pm-imm:bursal-atrophy',
    'pm-imm:bursal-oedema-or-haemorrhage',
    'pm-imm:caecal-tonsil-haemorrhage',
    'pm-imm:splenic-mottling',
    'pm-imm:splenomegaly',
    'pm-imm:thymic-atrophy',
    'pm-lkh:ascites',
    'pm-lkh:bile-stasis',
    'pm-lkh:fatty-liver',
    'pm-lkh:hepatomegaly',
    'pm-lkh:hydropericardium',
    'pm-lkh:liver-necrotic-foci',
    'pm-lkh:pericarditis',
    'pm-lkh:perihepatitis',
    'pm-lkh:right-ventricular-dilatation',
    'pm-lkh:swollen-pale-kidneys',
    'pm-lkh:urate-deposits',
    'pm-lkh:visceral-gout',
    'pm-msk:arthritis-or-synovitis',
    'pm-msk:brachial-plexus-enlargement',
    'pm-msk:cerebral-malacia',
    'pm-msk:femoral-head-necrosis',
    'pm-msk:rickets',
    'pm-msk:sciatic-nerve-enlargement',
    'pm-msk:tibial-dyschondroplasia',
    'pm-repro:cystic-oviduct',
    'pm-repro:egg-peritonitis',
    'pm-repro:immature-oviduct-for-age',
    'pm-repro:ovarian-follicle-haemorrhage',
    'pm-repro:regressed-ovary',
    'pm-repro:salpingitis',
    'pm-resp:air-sacculitis',
    'pm-resp:caseous-tracheal-plug',
    'pm-resp:congested-lungs',
    'pm-resp:fungal-nodules-in-lung',
    'pm-resp:pneumonia',
    'pm-resp:sinusitis',
    'pm-resp:tracheal-haemorrhage',
    'pm-resp:tracheal-mucus-or-exudate',
    'pm-tum:nodular-skin-tumours',
    'pm-tum:visceral-lymphoid-tumours',
    'sign-ent:blood-in-droppings',
    'sign-ent:greenish-droppings',
    'sign-ent:mucoid-droppings',
    'sign-ent:orange-mucus-casts',
    'sign-ent:undigested-feed-in-droppings',
    'sign-ent:vent-pasting',
    'sign-ent:watery-droppings',
    'sign-ent:wet-litter',
    'sign-ent:whitish-pasty-vent',
    'sign-gen:chills',
    'sign-gen:depression',
    'sign-gen:drop-in-feed-intake',
    'sign-gen:drop-in-water-intake',
    'sign-gen:heat-stress',
    'sign-gen:huddling',
    'sign-gen:increased-water-intake',
    'sign-gen:pecking',
    'sign-gen:poor-uniformity',
    'sign-gen:ruffled-feathers',
    'sign-gen:stunting',
    'sign-gen:sudden-death-in-good-condition',
    'sign-loco:bowed-legs',
    'sign-loco:footpad-lesion',
    'sign-loco:hock-swelling',
    'sign-loco:lameness',
    'sign-loco:reluctance-to-move',
    'sign-loco:sitting-on-hocks',
    'sign-loco:splayed-leg',
    'sign-nerv:ataxia',
    'sign-nerv:circling',
    'sign-nerv:opisthotonus',
    'sign-nerv:paralysis-of-leg',
    'sign-nerv:paralysis-of-wing',
    'sign-nerv:star-gazing',
    'sign-nerv:torticollis',
    'sign-nerv:tremors',
    'sign-repro:blood-stained-eggs',
    'sign-repro:depigmented-shell',
    'sign-repro:drop-in-production',
    'sign-repro:misshapen-eggs',
    'sign-repro:prolapse',
    'sign-repro:reduced-fertility',
    'sign-repro:reduced-hatchability',
    'sign-repro:soft-shelled-eggs',
    'sign-repro:watery-albumen',
    'sign-resp:conjunctivitis',
    'sign-resp:coughing',
    'sign-resp:cyanosis-of-comb',
    'sign-resp:gasping',
    'sign-resp:head-shaking',
    'sign-resp:nasal-discharge',
    'sign-resp:open-mouth-breathing',
    'sign-resp:rales',
    'sign-resp:snicking',
    'sign-resp:swollen-sinus',
    'sign-skin:cyanotic-comb',
    'sign-skin:ectoparasites',
    'sign-skin:facial-oedema',
    'sign-skin:feather-pecking',
    'sign-skin:pale-comb',
    'sign-skin:poor-feathering',
    'sign-skin:skin-lesions-or-scabs',
    'sign-skin:vent-pecking',
    'svc:after-sales',
    'svc:antibiotics',
    'svc:audit',
    'svc:biosecurity',
    'svc:broiler-health',
    'svc:customer-support',
    'svc:disease-diagnostics',
    'svc:disease-prevention',
    'svc:disinfectants',
    'svc:emergency-support',
    'svc:farm-visit',
    'svc:feed-supplements',
    'svc:flock-health-management',
    'svc:health-monitoring',
    'svc:laboratory-testing',
    'svc:layer-health',
    'svc:nutrition-advisory',
    'svc:post-mortem',
    'svc:quarantine',
    'svc:reproductive-health',
    'svc:therapeutics',
    'svc:training',
    'svc:vaccination',
    'svc:veterinary-consultation',
  ];
  const STD = {
    broiler: {
      bw: [
        [0, 42],
        [7, 185],
        [14, 470],
        [21, 910],
        [28, 1480],
        [35, 2100],
        [42, 2700],
        [49, 3250],
      ],
      feed: [
        [0, 12],
        [7, 35],
        [14, 75],
        [21, 115],
        [28, 155],
        [35, 190],
        [42, 215],
        [49, 230],
      ],
      wf: [1.6, 2.2],
    },
    layer: {
      bw: [
        [0, 38],
        [42, 450],
        [84, 950],
        [126, 1350],
        [140, 1450],
        [210, 1550],
        [420, 1600],
      ],
      feed: [
        [0, 10],
        [56, 50],
        [126, 85],
        [150, 105],
        [420, 108],
      ],
      hd: [
        [126, 5],
        [140, 40],
        [154, 80],
        [168, 92],
        [196, 95],
        [280, 93],
        [350, 90],
        [420, 86],
        [490, 81],
      ],
      egg: [
        [150, 48],
        [196, 57],
        [280, 60],
        [350, 62],
        [490, 63],
      ],
      wf: [1.8, 2.3],
    },
    breeder: {
      bw: [
        [0, 40],
        [42, 600],
        [140, 2400],
        [175, 3000],
        [245, 3600],
        [420, 3900],
      ],
      feed: [
        [0, 20],
        [42, 50],
        [140, 120],
        [175, 160],
        [420, 165],
      ],
      hd: [
        [168, 5],
        [182, 50],
        [196, 80],
        [217, 85],
        [280, 80],
        [350, 72],
        [420, 62],
      ],
      egg: [
        [182, 52],
        [245, 62],
        [350, 67],
        [420, 69],
      ],
      wf: [1.8, 2.3],
    },
  };
  const BEHAV = [
    'Active and evenly spread',
    'Huddled under brooders',
    'Crowded at walls or inlets',
    'Panting, wings held out',
    'Lethargic, reluctant to rise',
    'Restless or noisy',
    'Avoiding drinker lines',
  ];
  const SOUND = [
    'Normal',
    'Rales audible',
    'Snicking audible',
    'Coughing audible',
    'Distress calls',
    'Unusually quiet',
  ];
  const EVENTS = [
    'Heat wave',
    'Cold spell',
    'Heavy rain',
    'Power interruption',
    'Transport',
    'Thinning',
    'Beak trimming',
    'Transfer',
    'New stock introduced',
    'Vaccination',
    'Feed change',
    'Water outage',
  ];
  const RECS = {
    Management: [
      'Remove dead birds twice daily',
      'Cull sick and weak birds',
      'Reduce stocking density',
      'Correct brooding temperature',
      'Increase feeder and drinker space',
    ],
    Biosecurity: [
      'Restrict visitors and vehicles',
      'Footbaths at every shed entry',
      'Dispose of mortality by burial or incineration',
      'Separate staff for sick sheds',
      'All-in, all-out at end of flock',
    ],
    Environment: [
      'Increase minimum ventilation',
      'Reduce ammonia below 20 ppm',
      'Replace wet litter around drinkers',
      'Run foggers or pads in afternoon heat',
      'Check curtain management',
    ],
    'Feed and water': [
      'Change the suspect feed batch',
      'Test feed for mycotoxins',
      'Add toxin binder to feed',
      'Flush and sanitise water lines',
      'Check water pH and hardness',
      'Test water for bacterial load',
    ],
  };
  const STYPES = ['Tissue', 'Swab', 'Serum', 'Whole birds', 'Feed', 'Water', 'Litter'];
  const LABS = ['Interferon Labs', 'State disease diagnostic lab', 'ICAR-NIHSAD Bhopal', 'Other'];
  const TESTS = [
    'Bacterial culture and sensitivity',
    'PCR panel (ND, AI, IB, IBD, MG)',
    'ELISA serology',
    'HI titre (ND / AI)',
    'Histopathology',
    'Mycotoxin panel',
    'Water microbiology',
    'Feed proximate analysis',
    'Coccidial oocyst count (OPG)',
  ];
  const slug = (s) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  const RK = (g, ...n) => n.map((x) => g + ':' + slug(x));
  const RULES = [
    {
      dx: 'Newcastle disease',
      notif: true,
      k: [
        ...RK('sign-resp', 'Gasping', 'Rales'),
        ...RK('sign-nerv', 'Torticollis', 'Tremors', 'Paralysis of wing', 'Paralysis of leg'),
        ...RK('sign-ent', 'Greenish droppings'),
        ...RK('sign-gen', 'Sudden death in good condition', 'Depression'),
        ...RK('sign-repro', 'Drop in production', 'Soft-shelled eggs'),
        ...RK('pm-dig', 'Proventricular haemorrhage', 'Duodenal petechiae'),
        ...RK('pm-imm', 'Caecal tonsil haemorrhage'),
        ...RK('pm-resp', 'Tracheal haemorrhage'),
      ],
    },
    {
      dx: 'Highly pathogenic avian influenza',
      notif: true,
      k: [
        ...RK('sign-skin', 'Cyanotic comb', 'Facial oedema'),
        ...RK('sign-resp', 'Cyanosis of comb', 'Swollen sinus'),
        ...RK('sign-gen', 'Sudden death in good condition', 'Depression', 'Drop in feed intake'),
        ...RK('sign-repro', 'Drop in production'),
        ...RK('pm-carc', 'Subcutaneous haemorrhage'),
        ...RK('pm-dig', 'Proventricular haemorrhage'),
        ...RK('pm-resp', 'Tracheal haemorrhage'),
      ],
    },
    {
      dx: 'Infectious bronchitis',
      k: [
        ...RK('sign-resp', 'Rales', 'Snicking', 'Coughing', 'Nasal discharge'),
        ...RK(
          'sign-repro',
          'Drop in production',
          'Watery albumen',
          'Misshapen eggs',
          'Soft-shelled eggs',
          'Depigmented shell',
        ),
        ...RK('pm-resp', 'Tracheal mucus or exudate', 'Caseous tracheal plug'),
        ...RK('pm-lkh', 'Swollen pale kidneys', 'Urate deposits'),
        ...RK('pm-repro', 'Cystic oviduct', 'Immature oviduct for age'),
      ],
    },
    {
      dx: 'Infectious bursal disease (Gumboro)',
      k: [
        ...RK('sign-gen', 'Depression', 'Ruffled feathers', 'Huddling'),
        ...RK('sign-ent', 'Watery droppings', 'Whitish pasty vent', 'Vent pasting'),
        ...RK('sign-skin', 'Vent pecking'),
        ...RK('pm-imm', 'Bursal oedema or haemorrhage', 'Bursal atrophy'),
        ...RK('pm-carc', 'Pectoral muscle haemorrhage', 'Dehydration'),
        ...RK('pm-lkh', 'Swollen pale kidneys'),
      ],
    },
    {
      dx: 'Mycoplasmosis (CRD / complicated CRD)',
      k: [
        ...RK('sign-resp', 'Rales', 'Snicking', 'Coughing', 'Nasal discharge', 'Swollen sinus', 'Conjunctivitis'),
        ...RK('pm-resp', 'Air sacculitis', 'Tracheal mucus or exudate', 'Sinusitis'),
        ...RK('pm-lkh', 'Perihepatitis', 'Pericarditis'),
      ],
    },
    {
      dx: 'Colibacillosis',
      k: [
        ...RK('sign-gen', 'Depression', 'Ruffled feathers', 'Poor uniformity'),
        ...RK('pm-lkh', 'Perihepatitis', 'Pericarditis', 'Hepatomegaly'),
        ...RK('pm-resp', 'Air sacculitis'),
        ...RK('pm-carc', 'Cellulitis'),
        ...RK('pm-repro', 'Salpingitis', 'Egg peritonitis'),
        ...RK('pm-imm', 'Splenomegaly'),
      ],
    },
    {
      dx: 'Coccidiosis',
      k: [
        ...RK(
          'sign-ent',
          'Blood in droppings',
          'Orange mucus casts',
          'Watery droppings',
          'Wet litter',
          'Mucoid droppings',
        ),
        ...RK('sign-gen', 'Ruffled feathers', 'Huddling', 'Poor uniformity', 'Depression'),
        ...RK(
          'pm-dig',
          'Caecal blood',
          'Caecal cores',
          'Intestinal thickening',
          'Duodenal petechiae',
          'Jejunal ballooning',
          'Mucoid enteritis',
        ),
      ],
      score: 'cocci',
    },
    {
      dx: 'Necrotic enteritis',
      k: [
        ...RK('sign-gen', 'Depression', 'Sudden death in good condition'),
        ...RK('sign-ent', 'Watery droppings', 'Wet litter', 'Undigested feed in droppings'),
        ...RK('pm-dig', 'Necrotic enteritis lesions', 'Intestinal thickening', 'Jejunal ballooning', 'Undigested feed'),
        ...RK('pm-lkh', 'Hepatomegaly'),
      ],
      score: 'ne',
    },
    {
      dx: 'Marek’s disease',
      k: [
        ...RK('sign-nerv', 'Paralysis of leg', 'Paralysis of wing'),
        ...RK('sign-loco', 'Splayed leg'),
        ...RK('pm-carc', 'Emaciation'),
        ...RK('pm-msk', 'Sciatic nerve enlargement', 'Brachial plexus enlargement'),
        ...RK('pm-tum', 'Visceral lymphoid tumours', 'Nodular skin tumours'),
        ...RK('pm-imm', 'Splenomegaly'),
      ],
    },
    {
      dx: 'Ascites syndrome',
      k: [
        ...RK('sign-resp', 'Cyanosis of comb', 'Gasping'),
        ...RK('sign-loco', 'Reluctance to move'),
        ...RK('sign-gen', 'Stunting'),
        ...RK('pm-lkh', 'Ascites', 'Right ventricular dilatation', 'Hydropericardium', 'Hepatomegaly'),
        ...RK('pm-resp', 'Congested lungs'),
      ],
    },
    {
      dx: 'Hydropericardium–hepatitis syndrome (FAdV)',
      k: [
        ...RK('sign-gen', 'Sudden death in good condition', 'Depression', 'Huddling'),
        ...RK('pm-lkh', 'Hydropericardium', 'Hepatomegaly', 'Liver necrotic foci', 'Swollen pale kidneys'),
      ],
    },
    {
      dx: 'Visceral gout / nephropathy',
      k: [
        ...RK('sign-gen', 'Depression', 'Drop in feed intake'),
        ...RK('sign-ent', 'Watery droppings'),
        ...RK('pm-lkh', 'Visceral gout', 'Urate deposits', 'Swollen pale kidneys'),
        ...RK('pm-carc', 'Dehydration'),
      ],
    },
    {
      dx: 'Aspergillosis',
      k: [
        ...RK('sign-resp', 'Gasping', 'Open-mouth breathing'),
        ...RK('sign-nerv', 'Torticollis'),
        ...RK('pm-resp', 'Fungal nodules in lung', 'Air sacculitis', 'Pneumonia'),
      ],
    },
    {
      dx: 'Infectious coryza',
      k: [
        ...RK('sign-resp', 'Swollen sinus', 'Nasal discharge', 'Conjunctivitis'),
        ...RK('sign-skin', 'Facial oedema'),
        ...RK('sign-repro', 'Drop in production'),
        ...RK('pm-resp', 'Sinusitis'),
      ],
    },
    {
      dx: 'Fowl cholera',
      k: [
        ...RK('sign-skin', 'Cyanotic comb', 'Facial oedema'),
        ...RK('sign-gen', 'Sudden death in good condition'),
        ...RK('sign-ent', 'Greenish droppings'),
        ...RK('pm-lkh', 'Liver necrotic foci', 'Pericarditis'),
        ...RK('pm-carc', 'Subcutaneous haemorrhage'),
      ],
    },
    {
      dx: 'Salmonellosis (pullorum / fowl typhoid)',
      k: [
        ...RK('sign-ent', 'Whitish pasty vent', 'Vent pasting'),
        ...RK('sign-gen', 'Huddling', 'Chills', 'Depression'),
        ...RK('pm-lkh', 'Liver necrotic foci', 'Hepatomegaly', 'Pericarditis'),
        ...RK('pm-imm', 'Splenomegaly'),
      ],
    },
    {
      dx: 'Fatty liver haemorrhagic syndrome',
      lay: true,
      k: [
        ...RK('sign-gen', 'Sudden death in good condition'),
        ...RK('sign-skin', 'Pale comb'),
        ...RK('sign-repro', 'Drop in production'),
        ...RK('pm-lkh', 'Fatty liver', 'Hepatomegaly'),
      ],
    },
    {
      dx: 'Mycotoxicosis',
      k: [
        ...RK('sign-gen', 'Poor uniformity', 'Stunting', 'Drop in feed intake'),
        ...RK('sign-skin', 'Pale comb', 'Poor feathering'),
        ...RK('pm-dig', 'Gizzard erosion'),
        ...RK('pm-lkh', 'Fatty liver', 'Hepatomegaly', 'Swollen pale kidneys'),
        ...RK('pm-imm', 'Bursal atrophy', 'Thymic atrophy'),
      ],
    },
    {
      dx: 'Skeletal disorders (TD, FHN, rickets)',
      k: [
        ...RK('sign-loco', 'Lameness', 'Reluctance to move', 'Sitting on hocks', 'Bowed legs'),
        ...RK('pm-msk', 'Tibial dyschondroplasia', 'Femoral head necrosis', 'Rickets', 'Arthritis or synovitis'),
      ],
    },
    {
      dx: 'Heat stress',
      k: [
        ...RK('sign-resp', 'Gasping', 'Open-mouth breathing'),
        ...RK('sign-gen', 'Heat stress', 'Sudden death in good condition', 'Increased water intake'),
        ...RK('pm-resp', 'Congested lungs'),
        ...RK('pm-carc', 'Dehydration'),
      ],
      env: 'heat',
    },
    {
      dx: 'Ectoparasite infestation',
      k: [
        ...RK('sign-skin', 'Ectoparasites', 'Pale comb', 'Feather pecking', 'Poor feathering', 'Skin lesions or scabs'),
      ],
    },
  ];
  const LBL = {};
  for (const g in META) for (const n of META[g]) LBL[g + ':' + slug(n)] = n;
  const SPX = Object.fromEntries(SPR.map((k, i) => [k, i]));
  const ci = (k) =>
    SPX[k] === undefined
      ? `<span class="ci none" aria-hidden="true">${I(G.case)}</span>`
      : `<span class="ci" aria-hidden="true" style="background-position:${((SPX[k] % 13) / 12) * 100}% ${(Math.floor(SPX[k] / 13) / 12) * 100}%"></span>`;
  const SG = [
    ['sign-resp', 'Breathing'],
    ['sign-ent', 'Droppings'],
    ['sign-nerv', 'Nerves'],
    ['sign-loco', 'Legs'],
    ['sign-skin', 'Skin and head'],
    ['sign-gen', 'General'],
    ['sign-repro', 'Eggs', 1],
  ];
  const PG = [
    ['pm-carc', 'Carcass'],
    ['pm-resp', 'Airways'],
    ['pm-dig', 'Gut'],
    ['pm-imm', 'Immune organs'],
    ['pm-lkh', 'Liver, kidney, heart'],
    ['pm-msk', 'Bones and nerves'],
    ['pm-repro', 'Reproductive', 1],
    ['pm-tum', 'Tumours'],
  ];
  const CT = [
    ['onfarm', 'Farm visit', 'svc:farm-visit'],
    ['remote', 'Remote consult', 'svc:customer-support'],
    ['audit', 'Health audit', 'svc:audit'],
    ['pm', 'Post-mortem only', 'svc:post-mortem'],
    ['followup', 'Follow-up', 'svc:veterinary-consultation'],
  ];
  const SEV = ['', 'Mild', 'Moderate', 'Severe'];
  const COC = ['Normal', 'Mild', 'Moderate', 'Severe', 'Very severe'],
    NEL = [
      'No lesions',
      'Thin or friable wall',
      '1 to 5 focal lesions',
      '6 to 15 focal lesions',
      '16 or more, or extensive necrosis',
    ];
  const GUTS = [
    ['thick', 'Wall', ['Normal', 'Thin or thick', 'Very abnormal']],
    ['tone', 'Tone', ['Good', 'Reduced', 'Flaccid']],
    ['contents', 'Contents', ['Normal', 'Watery or gassy', 'Bloody or abnormal']],
    ['mucus', 'Mucus', ['Normal', 'Excess', 'Abundant or orange']],
    ['undig', 'Undigested feed', ['None', 'Some', 'Abundant']],
  ];
  const NSC = [
    ['fpd', 'Footpad', ['No lesion', 'Mild', 'Severe']],
    ['hock', 'Hock burn', ['No lesion', 'Mild', 'Severe']],
    ['airsac', 'Air sacs', ['Clear', 'Slightly cloudy', 'Thick, with exudate', 'Heavy caseous exudate']],
    ['lit', 'Litter', [null, 'Dry and friable', 'Slightly damp', 'Damp, clumping', 'Wet patches', 'Wet and caked']],
  ];
  /* products a doctor often looks at for each disease: shown as choices, never added by themselves */
  const OFTEN = {
    Coccidiosis: ['tolt', 'ampr', 'bcom'],
    'Necrotic enteritis': ['amox', 'prob', 'bcom'],
    'Mycoplasmosis (CRD / complicated CRD)': ['tylo', 'doxy', 'resp'],
    Colibacillosis: ['enro', 'doxy', 'bcom'],
    'Infectious bronchitis': ['kidn', 'resp', 'elec'],
    'Infectious bursal disease (Gumboro)': ['kidn', 'elec', 'immu'],
    'Newcastle disease': ['elec', 'ad3e', 'immu'],
    'Infectious coryza': ['doxy', 'resp'],
    'Fowl cholera': ['doxy', 'enro'],
    'Salmonellosis (pullorum / fowl typhoid)': ['enro', 'prob'],
    'Visceral gout / nephropathy': ['kidn', 'elec'],
    'Fatty liver haemorrhagic syndrome': ['live', 'esel'],
    Mycotoxicosis: ['bind', 'live', 'bcom'],
    'Skeletal disorders (TD, FHN, rickets)': ['capd', 'ad3e'],
    'Heat stress': ['elec', 'beta'],
    'Ascites syndrome': ['elec', 'kidn'],
    'Hydropericardium–hepatitis syndrome (FAdV)': ['live', 'kidn'],
  };
  const often = (dx) => {
    const l = (dx || '').toLowerCase();
    if (!l) return [];
    const k = Object.keys(OFTEN).find((k) => {
      const a = k.toLowerCase().split(' (')[0].split(' / ')[0];
      return (
        l.includes(a) ||
        (a.includes('coccid') && l.includes('coccid')) ||
        (a.includes('mycotox') && l.includes('mycotox'))
      );
    });
    return k ? OFTEN[k] : [];
  };
  const STEPS = ['Farm', 'Flock', 'Signs', 'Post-mortem', 'Scores', 'Diagnosis'];
  const mkc = (o) => ({
    ...mk({}),
    k: 'cr',
    type: 'onfarm',
    step: 0,
    cp: '',
    on: '',
    b: { mort: ['', '', '', '', '', '', ''], bw: '', feed: '', water: '', hd: '', unif: '', temp: '', rh: '', nh3: '' },
    sg: {},
    ls: {},
    pn: 5,
    sc: { gut: {} },
    beh: [],
    snd: '',
    ev: [],
    sm: [],
    ph: [],
    rec: [],
    rt: '',
    fu: '',
    f0: null,
    ...o,
  });
  const n0 = (v) => {
    const x = parseFloat(v);
    return isFinite(x) ? x : 0;
  };
  const interp = (t, x) => {
    if (x <= t[0][0]) return t[0][1];
    for (let i = 1; i < t.length; i++)
      if (x <= t[i][0]) {
        const a = t[i - 1],
          b = t[i];
        return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
      }
    return t.at(-1)[1];
  };
  const stdK = (t) => (t === 'broiler' ? 'broiler' : t === 'layer' ? 'layer' : 'breeder');
  /* the flock as it was on the day of the visit */
  const cf = (c) => {
    if (c.f0) return c.f0;
    const f = farm(c.farm);
    return f
      ? {
          br: f.br,
          type: f.type,
          birds: f.birds,
          placed: f.placed,
          docAge: f.docAge || 1,
          age: Math.max(0, ageN(f) - Math.max(0, dayN(iso(new Date())) - dayN(iso(new Date(c.at))))),
        }
      : null;
  };
  const lay = (c) => cf(c) && cf(c).type !== 'broiler';
  function sugg(c) {
    const sel = new Set([...Object.keys(c.sg), ...Object.keys(c.ls)]);
    if (!sel.size) return [];
    const L = lay(c);
    return RULES.filter((r) => !r.lay || L)
      .map((r) => {
        const m = r.k.filter((k) => sel.has(k)),
          x = [];
        if (r.score === 'cocci') {
          const s = Math.max(c.sc.duo ?? 0, c.sc.jej ?? 0, c.sc.cae ?? 0);
          if (s >= 2) x.push('coccidiosis score ' + s);
        }
        if (r.score === 'ne' && c.sc.ne >= 2) x.push('necrotic enteritis score ' + c.sc.ne);
        if (r.env === 'heat' && n0(c.b.temp) > 32) x.push('shed at ' + c.b.temp + ' °C');
        return {
          dx: r.dx,
          notif: r.notif,
          s: m.length + x.length * 1.5,
          why: [...m.map((k) => LBL[k].toLowerCase()), ...x],
          cov: m.length / r.k.length,
        };
      })
      .filter((x) => x.s >= 2)
      .sort((a, b) => b.s - a.s || b.cov - a.cov)
      .slice(0, 5);
  }
  const notif = (c) => sugg(c).some((s) => s.notif) || /newcastle|ranikhet|avian influenza|bird flu/i.test(c.dx);
  function cchecks(c) {
    const o = [],
      ns = Object.keys(c.sg).length,
      nl = Object.keys(c.ls).length,
      ms = c.b.mort.filter((x) => x !== '').length;
    o.push(farm(c.farm) ? ['y', 'Farm chosen'] : ['n', 'Choose the farm']);
    o.push(c.cp.trim() ? ['y', 'Main complaint written'] : ['n', 'Write the main complaint']);
    o.push(
      ns || nl
        ? ['y', `${ns} sign${ns === 1 ? '' : 's'} and ${nl} post-mortem finding${nl === 1 ? '' : 's'}`]
        : c.type === 'audit'
          ? ['w', 'No signs or lesions recorded']
          : ['n', 'Record at least one sign or lesion'],
    );
    if (c.mdl) o.push(['w', 'Model report with example figures, not a real visit']);
    if (ms < 7) o.push(['w', ms ? 'Deaths are not filled in for all 7 days' : 'Deaths in the last 7 days are empty']);
    o.push(c.dx.trim() ? ['y', 'Diagnosis written'] : ['n', 'Write your diagnosis']);
    if (!c.rec.length && !c.rt.trim()) o.push(['w', 'No advice for the farmer yet']);
    if (notif(c)) o.push(['w', 'Possible notifiable disease. Tell the Animal Husbandry Department']);
    if (!S.vet.reg.trim()) o.push(['w', 'Your council registration number is missing. Add it in My details']);
    return o;
  }
  /* what the other two tools already know about this flock */
  const vaccOf = (c) => {
    const f = cf(c),
      d = S.vx
        .filter((x) => x.farm === c.farm && x.flock && (!f || x.flock.placed === f.placed))
        .sort((a, b) => b.at - a.at)
        .find((x) => x.items.some((i) => i.done));
    return d ? d.items.filter((i) => i.done) : [];
  };
  const medsOf = (c) =>
    S.rx.filter((r) => r.farm === c.farm && r.sign && c.at - r.at < 30 * 864e5 && r.at <= (c.sign?.at || Date.now()));
  const mortN = (c) => {
    const v = c.b.mort.map(n0),
      t = v.reduce((a, b) => a + b, 0),
      b = cf(c)?.birds || 0;
    return {
      t,
      p: b ? (t / b) * 100 : 0,
      up: v.slice(4).reduce((a, x) => a + x, 0) / 3 > 1.5 * ((v[0] + v[1] + v[2] + v[3]) / 4 || 0.5) && t > 3,
    };
  };

