export interface PestInfo {
  pestName: string;
  scientificName: string;
  crop: string;
  description: string;
  lifeCycleStages: {
    stage: string;
    description: string;
    riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
    daysFromEgg: string;
  }[];
  currentStage: string;
  hoursToActBefore: number; // hours before significant crop damage
  damageDescription: string;
  treatment: string;
  preventionTip: string;
  emoji: string;
}

// Pest library keyed by crop
export const pestLibrary: Record<string, PestInfo> = {
  Coffee: {
    pestName: 'Coffee Berry Borer',
    scientificName: 'Hypothenemus hampei',
    crop: 'Coffee',
    emoji: '🐛',
    description: 'A tiny beetle that bores into coffee berries and lays eggs inside, destroying the bean from within.',
    currentStage: 'Egg-Larva Transition',
    hoursToActBefore: 48,
    lifeCycleStages: [
      { stage: 'Egg',              description: 'Female lays 30–50 eggs inside the coffee berry.',       riskLevel: 'Low',      daysFromEgg: 'Day 0–3' },
      { stage: 'Egg-Larva Transition', description: 'Eggs hatching, first larvae emerging.',             riskLevel: 'Medium',   daysFromEgg: 'Day 3–5' },
      { stage: 'Larva (1st Instar)', description: 'Young larvae feeding on the endosperm.',             riskLevel: 'High',     daysFromEgg: 'Day 5–10' },
      { stage: 'Larva (2nd Instar)', description: 'Larvae tunneling deeper, destroying the bean.',      riskLevel: 'Critical', daysFromEgg: 'Day 10–20' },
      { stage: 'Pupa',             description: 'Pupation inside berry. Damage is complete at this stage.', riskLevel: 'Critical', daysFromEgg: 'Day 20–30' },
      { stage: 'Adult',            description: 'Adult emerges and spreads to new berries.',             riskLevel: 'Critical', daysFromEgg: 'Day 30+' },
    ],
    damageDescription: 'Borer destroys the coffee bean from inside. Up to 80% yield loss if untreated.',
    treatment: 'Apply Beauveria bassiana bio-pesticide or Endosulfan spray. Remove and destroy infested berries immediately.',
    preventionTip: 'Maintain proper shade, remove overripe berries, and use borer traps regularly.',
  },
  Sugarcane: {
    pestName: 'Sugarcane Top Borer',
    scientificName: 'Scirpophaga excerptalis',
    crop: 'Sugarcane',
    emoji: '🦗',
    description: 'A moth whose larvae bore into the top shoot of sugarcane, causing "dead heart" in young plants.',
    currentStage: 'Larva (2nd Instar)',
    hoursToActBefore: 36,
    lifeCycleStages: [
      { stage: 'Egg',              description: 'Egg mass laid on leaf surface. 150–200 eggs per mass.',  riskLevel: 'Low',      daysFromEgg: 'Day 0–7' },
      { stage: 'Larva (1st Instar)', description: 'Newly hatched larvae scraping leaf surface.',           riskLevel: 'Low',      daysFromEgg: 'Day 7–10' },
      { stage: 'Larva (2nd Instar)', description: 'Larvae entering the shoot, causing early dead heart.', riskLevel: 'High',     daysFromEgg: 'Day 10–20' },
      { stage: 'Larva (3rd Instar)', description: 'Deep boring into stalk, causing severe damage.',       riskLevel: 'Critical', daysFromEgg: 'Day 20–30' },
      { stage: 'Pupa',             description: 'Pupation inside stalk. Exit hole visible.',              riskLevel: 'Critical', daysFromEgg: 'Day 30–40' },
      { stage: 'Adult Moth',       description: 'Adult emerges, starts new egg-laying cycle.',            riskLevel: 'Medium',   daysFromEgg: 'Day 40+' },
    ],
    damageDescription: 'Dead hearts in young plants; bored internodes in older plants causing "rotten stalk". 30–60% yield loss.',
    treatment: 'Release Trichogramma chilonis egg parasitoid. Apply Chlorpyrifos or Carbofuran granules in the whorl.',
    preventionTip: 'Remove and destroy egg masses. Avoid delayed harvest. Maintain field hygiene.',
  },
  Pepper: {
    pestName: 'Pepper Weevil',
    scientificName: 'Anthonomus eugenii',
    crop: 'Pepper',
    emoji: '🐞',
    description: 'A small weevil that attacks pepper berries, causing premature drop and yield loss.',
    currentStage: 'Egg',
    hoursToActBefore: 72,
    lifeCycleStages: [
      { stage: 'Egg',              description: 'Single egg laid inside developing pepper berry.',        riskLevel: 'Low',      daysFromEgg: 'Day 0–5' },
      { stage: 'Larva',            description: 'Larva feeding inside berry, causing it to drop early.', riskLevel: 'High',     daysFromEgg: 'Day 5–15' },
      { stage: 'Pupa',             description: 'Pupation inside dropped berry on soil.',                riskLevel: 'Medium',   daysFromEgg: 'Day 15–22' },
      { stage: 'Adult',            description: 'Adult weevil feeding on buds and young spikes.',        riskLevel: 'High',     daysFromEgg: 'Day 22+' },
    ],
    damageDescription: 'Infested berries drop prematurely. Up to 50% yield loss in severe infestations.',
    treatment: 'Spray Malathion or Carbaryl. Collect and destroy fallen berries. Use sticky traps for adults.',
    preventionTip: 'Regular field monitoring during berry development. Remove weeds that harbor adult weevils.',
  },
  Cardamom: {
    pestName: 'Cardamom Thrips',
    scientificName: 'Sciothrips cardamomi',
    crop: 'Cardamom',
    emoji: '🦟',
    description: 'Tiny insects that feed on developing cardamom capsules, causing distortion and scarring.',
    currentStage: 'Nymph (2nd Stage)',
    hoursToActBefore: 60,
    lifeCycleStages: [
      { stage: 'Egg',              description: 'Eggs inserted into tender capsule tissue.',              riskLevel: 'Low',      daysFromEgg: 'Day 0–6' },
      { stage: 'Nymph (1st Stage)', description: 'First instar nymphs feeding on young capsules.',       riskLevel: 'Medium',   daysFromEgg: 'Day 6–10' },
      { stage: 'Nymph (2nd Stage)', description: 'Active feeding, causing scarring and distortion.',     riskLevel: 'High',     daysFromEgg: 'Day 10–15' },
      { stage: 'Pre-Pupa/Pupa',    description: 'Resting stage in soil near plant base.',                riskLevel: 'Low',      daysFromEgg: 'Day 15–20' },
      { stage: 'Adult',            description: 'Adults spread to new capsules and flowers.',             riskLevel: 'High',     daysFromEgg: 'Day 20+' },
    ],
    damageDescription: 'Scarred, malformed capsules with reduced essential oil content. 30–40% quality and yield loss.',
    treatment: 'Spray Dimethoate or Spinosad. Ensure good canopy management for spray penetration.',
    preventionTip: 'Maintain humidity control. Use blue sticky traps. Monitor during flowering stage.',
  },
  Rice: {
    pestName: 'Brown Planthopper',
    scientificName: 'Nilaparvata lugens',
    crop: 'Rice',
    emoji: '🦗',
    description: 'A sap-sucking insect that causes "hopperburn" — circular patches of dead plants in the field.',
    currentStage: 'Nymph (3rd Instar)',
    hoursToActBefore: 24,
    lifeCycleStages: [
      { stage: 'Egg',              description: 'Eggs inserted into leaf sheaths near base of plant.',   riskLevel: 'Low',      daysFromEgg: 'Day 0–7' },
      { stage: 'Nymph (1st Instar)', description: 'Tiny nymphs feeding at base of tillers.',             riskLevel: 'Low',      daysFromEgg: 'Day 7–10' },
      { stage: 'Nymph (2nd Instar)', description: 'Increased sap sucking, early yellowing visible.',     riskLevel: 'Medium',   daysFromEgg: 'Day 10–13' },
      { stage: 'Nymph (3rd Instar)', description: 'Heavy feeding, hopperburn beginning.',                riskLevel: 'Critical', daysFromEgg: 'Day 13–17' },
      { stage: 'Adult',            description: 'Winged adults spreading rapidly across the field.',     riskLevel: 'Critical', daysFromEgg: 'Day 17+' },
    ],
    damageDescription: 'Hopperburn causes complete death of rice plants in circular patches. Can destroy entire fields within days.',
    treatment: 'Drain field water. Spray Buprofezin or Imidacloprid. Avoid excessive nitrogen fertilizer.',
    preventionTip: 'Use resistant varieties. Maintain proper plant spacing. Avoid over-use of nitrogen.',
  },
};

export const getPestForCrop = (crop: string): PestInfo => {
  return pestLibrary[crop] ?? pestLibrary['Coffee'];
};
