/**
 * The 319 actions most used by bg3.wiki's creatures, most used first: 85 % of
 * the actions listed on their pages. Their texts are the original english ones,
 * the french ones are in the "dndActions" dictionary, keyed by their wiki page
 * (see getWikiText). An attack deals its "weapon" damage: the weapon is the
 * character's. Generated once from the wiki's "actions" table, see the
 * bg3-wiki README.
 */
import { CombatAction } from "@/app/_lib/types/combat-action.type";
import { DamageTypeEnum } from "@/app/_lib/enums/damage-type.enum";

export const BG3_ACTIONS: readonly CombatAction[] = [
  {
    name: "Main Hand Attack",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    range: "melee",
    description: "Make a melee attack with your equipped weapon.",
    iconUrl:
      "https://bg3.wiki/w/images/d/d9/Main_Hand_Attack_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Main_Hand_Attack",
  },
  {
    name: "Ranged Attack",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    range: "ranged",
    description: "Make a ranged attack with your equipped weapon.",
    iconUrl: "https://bg3.wiki/w/images/c/c5/Ranged_Attack_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Ranged_Attack",
  },
  {
    name: "Throw",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    range: "ranged",
    duration: "1",
    conditions: ["Prone (condition)"],
    description: "Throw a character or item from the world or your inventory.",
    iconUrl: "https://bg3.wiki/w/images/5/55/Throw_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Throw",
  },
  {
    name: "Misty Step",
    type: "spell",
    costs: ["bonus", "2"],
    spellLevel: 2,
    range: "18",
    description:
      "Surrounded by silver mist, you teleport to an unoccupied space you can see.",
    iconUrl: "https://bg3.wiki/w/images/3/36/Misty_Step_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Misty_Step",
  },
  {
    name: "Ensnaring Strike (Ranged)",
    type: "spell",
    costs: ["action"],
    spellLevel: 1,
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "1d6",
        type: DamageTypeEnum.PIERCING,
        info: "Per turn",
      },
    ],
    save: "STR",
    isConcentration: true,
    range: "ranged",
    duration: "10",
    conditions: ["Ensnared (Ensnaring Strike) (condition)"],
    higherLevels:
      "Ensnared (Ensnaring Strike) condition deals an extra 1d6 Piercing damage per level.",
    description:
      "Your attack summons thorny vines that possibly Ensnare your target.",
    iconUrl:
      "https://bg3.wiki/w/images/c/c3/Ensnaring_Strike_Ranged_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Ensnaring_Strike_(Ranged)",
  },
  {
    name: "Fly",
    type: "action",
    costs: ["movement:half"],
    range: "18",
    description: "Fly to a target position",
    iconUrl: "https://bg3.wiki/w/images/f/f8/Fly_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Fly_(class_action)",
  },
  {
    name: "Throw Stone",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d4+Strengthmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    range: "9",
    description: "Throws a sharp stone at a foe.",
    iconUrl: "https://bg3.wiki/w/images/1/1c/Generic_Damage_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Throw_Stone",
  },
  {
    name: "Sacred Flame",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    damages: [
      {
        dice: "D8Cantrip",
        type: DamageTypeEnum.RADIANT,
      },
    ],
    save: "DEX",
    range: "18",
    description: "Engulf a target in a flame-like radiance.",
    iconUrl: "https://bg3.wiki/w/images/9/9c/Sacred_Flame_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Sacred_Flame",
  },
  {
    name: "Sweeping Attack",
    type: "weapon action",
    costs: ["action", "supdie"],
    damages: [
      {
        dice: "superioritydie",
      },
    ],
    area: "cone",
    areaMeters: 2,
    description:
      "Swing your weapon in a rapid, sweeping arc to attack multiple enemies at once. Roll your superiority die for damage.",
    iconUrl: "https://bg3.wiki/w/images/f/f7/Sweeping_Attack_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Sweeping_Attack",
  },
  {
    name: "Fire Bolt",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    damages: [
      {
        dice: "1d10",
        type: DamageTypeEnum.FIRE,
      },
    ],
    range: "18",
    description: "Hurl a mote of fire.",
    iconUrl: "https://bg3.wiki/w/images/5/53/Fire_Bolt_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Fire_Bolt",
  },
  {
    name: "Ray of Frost",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    damages: [
      {
        dice: "1d8",
        type: DamageTypeEnum.COLD,
      },
    ],
    range: "18",
    duration: "1",
    conditions: ["Ray of Frost (condition)"],
    description: "Reduces the target's Movement Speed by 3 m (10 ft).",
    iconUrl: "https://bg3.wiki/w/images/f/fa/Ray_of_Frost_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Ray_of_Frost",
  },
  {
    name: "Trip Attack (Melee)",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "superioritydie",
      },
    ],
    save: "STR",
    range: "weapon",
    duration: "1",
    conditions: ["Prone (condition)"],
    description: "A powerful attack that possibly knocks the target Prone.",
    iconUrl:
      "https://bg3.wiki/w/images/d/dc/Trip_Attack_Melee_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Trip_Attack_(Melee)",
  },
  {
    name: "Nimble Escape",
    type: "action",
    costs: ["bonus"],
    duration: "1",
    conditions: ["Disengage (condition)"],
    description: "Retreat safely: moving won't provoke Opportunity Attacks.",
    iconUrl: "https://bg3.wiki/w/images/4/4d/Disengage_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Nimble_Escape",
  },
  {
    name: "Cure Wounds",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "1d8+spellmod",
        type: DamageTypeEnum.HEALING,
      },
    ],
    range: "melee",
    higherLevels:
      "Heals an additional 1d8 Healing for each spell slot level above 1st.",
    description: "Heal a creature you can touch.",
    iconUrl: "https://bg3.wiki/w/images/8/85/Cure_Wounds_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Cure_Wounds",
  },
  {
    name: "Disarming Attack (Melee)",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "superioritydie",
      },
    ],
    save: "STR",
    range: "weapon",
    conditions: ["Weapon Dropped! (condition)"],
    description:
      "Focus your attack on your foe's hands and possibly force them to drop the weapons they are holding.",
    iconUrl:
      "https://bg3.wiki/w/images/1/10/Disarming_Attack_Melee_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Disarming_Attack_(Melee)",
  },
  {
    name: "Ice Knife",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "1d10",
        type: DamageTypeEnum.PIERCING,
      },
      {
        dice: "2d6",
        type: DamageTypeEnum.COLD,
      },
    ],
    save: "DEX",
    range: "18",
    area: "radius",
    areaMeters: 2,
    duration: "2",
    higherLevels:
      "Casting this spell at a higher level deals an extra 1d6 Cold damage for each Spell Slot Level above 1st.",
    description:
      "Throw a shard of ice that deals 1d10 Piercing damage. It explodes and deals 2d6 Cold damage to anyone nearby. It leaves an Ice surface. On miss, the shard of ice still explodes.",
    iconUrl: "https://bg3.wiki/w/images/c/c0/Ice_Knife_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Ice_Knife",
  },
  {
    name: "Menacing Attack (Melee)",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "superioritydie",
      },
    ],
    save: "WIS",
    range: "weapon",
    duration: "2",
    conditions: ["Frightened (condition)"],
    description:
      "Possibly Frighten your target. They'll have Disadvantage on Ability Checks and Attack Rolls and be unable to move.",
    iconUrl:
      "https://bg3.wiki/w/images/c/c1/Menacing_Attack_Melee_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Menacing_Attack_(Melee)",
  },
  {
    name: "Thunderwave",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "2d8",
        type: DamageTypeEnum.THUNDER,
        info: "Constitution Saving Throw to halve",
      },
    ],
    save: "CON",
    range: "melee",
    area: "cube",
    areaMeters: 5,
    push: "8",
    higherLevels:
      "Casting this spell at a higher level deals an extra 1d8 Thunder damage for each spell slot level above 1st.",
    description:
      "Release a wave of thunderous force that pushes away all creatures and objects in an area, while also dealing Thunder damage.",
    iconUrl: "https://bg3.wiki/w/images/2/2b/Thunderwave_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Thunderwave",
  },
  {
    name: "Lay on Hands: Greater Healing",
    type: "action",
    costs: ["action", "layonh:2"],
    damages: [
      {
        dice: "4×(Paladinlevel)",
        type: DamageTypeEnum.HEALING,
      },
    ],
    range: "melee",
    description: "Imbue your hands with divine power to heal an ally.",
    iconUrl:
      "https://bg3.wiki/w/images/b/bf/Lay_on_Hands_Greater_Healing_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Lay_on_Hands:_Greater_Healing",
  },
  {
    name: "Blight",
    type: "spell",
    costs: ["action", "4"],
    spellLevel: 4,
    damages: [
      {
        dice: "8d8",
        type: DamageTypeEnum.NECROTIC,
        info: "64 Necrotic against plants",
      },
    ],
    save: "CON",
    range: "9",
    higherLevels:
      "Casting this spell at a higher level deals an extra 1d8 Necrotic damage for each spell slot level above 4th.",
    description:
      "Deals 8d8 Necrotic damage to a target. Plants take maximum damage from this spell, and have Disadvantage on the Saving Throw against it.",
    iconUrl: "https://bg3.wiki/w/images/d/dc/Blight_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Blight",
  },
  {
    name: "Claws",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d4+finessemod",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    range: "melee",
    description: "Lash out with deadly claws.",
    iconUrl:
      "https://bg3.wiki/w/images/4/40/Generic_Physical_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Claws_(action)",
  },
  {
    name: "Volley",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    range: "weapon",
    area: "radius",
    areaMeters: 3,
    description:
      "Fire a cascade of magical broadheads and bodkin arrows upon nearby foes.",
    iconUrl: "https://bg3.wiki/w/images/1/11/Volley_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Volley",
  },
  {
    name: "Bone Chill",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    damages: [
      {
        dice: "1d8",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    range: "18",
    duration: "1",
    conditions: ["Bone Chilled (condition)"],
    description:
      "Prevent the target from healing until your next turn. The target cannot help Downed characters. An undead target receives Disadvantage on Attack Rolls.",
    iconUrl: "https://bg3.wiki/w/images/5/5a/Bone_Chill_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bone_Chill",
  },
  {
    name: "Acid Splash",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    damages: [
      {
        dice: "1d6",
        type: DamageTypeEnum.ACID,
        info: "Dexterity Saving Throw to negate",
      },
    ],
    save: "DEX",
    range: "18",
    area: "Radius",
    areaMeters: 2,
    description: "Throw a bubble of acid that damages each creature it hits.",
    iconUrl: "https://bg3.wiki/w/images/7/7c/Acid_Splash_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Acid_Splash",
  },
  {
    name: "Reckless Attack",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    range: "weapon",
    duration: "1",
    conditions: ["Reckless Attack (condition)"],
    description:
      "Until your next turn, you have Advantage on Attack Rolls, but enemies also have advantage on attack rolls against you.",
    iconUrl: "https://bg3.wiki/w/images/a/ad/Reckless_Attack_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Reckless_Attack",
  },
  {
    name: "Sneak Attack (Melee)",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "1d6",
      },
    ],
    recharge: "Per turn",
    range: "weapon",
    description:
      "Deal an extra 1d6 damage to a foe you have Advantage against.",
    iconUrl:
      "https://bg3.wiki/w/images/e/e2/Sneak_Attack_Melee_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Sneak_Attack_(Melee)",
  },
  {
    name: "Second Wind",
    type: "action",
    costs: ["bonus"],
    damages: [
      {
        dice: "1d10+Fighterlevel",
        type: DamageTypeEnum.HEALING,
      },
    ],
    recharge: "Short Rest",
    range: "self",
    description:
      "Draw on your stamina to protect yourself. You regain 1d10 + Fighter Level Hit Points.",
    iconUrl: "https://bg3.wiki/w/images/e/e0/Second_Wind_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Second_Wind",
  },
  {
    name: "Multiattack",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d6+Dexteritymod",
        type: DamageTypeEnum.BLUDGEONING,
      },
      {
        dice: "2d6+Dexteritymod",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    recharge: "Per turn",
    range: "melee",
    description:
      "Descend on an Ambushed creature to eviscerate it with your doppleganger claws.",
    iconUrl:
      "https://bg3.wiki/w/images/a/a0/Multiattack_Earth_Elemental_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Multiattack_(Doppelganger)",
  },
  {
    name: "Shocking Grasp",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    damages: [
      {
        dice: "1d8",
        type: DamageTypeEnum.LIGHTNING,
      },
    ],
    range: "melee",
    duration: "1",
    conditions: ["Shocking Grasp (condition)"],
    description:
      "The target cannot use Reactions. This spell has Advantage on creatures with metal Armour.",
    iconUrl: "https://bg3.wiki/w/images/7/79/Shocking_Grasp_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Shocking_Grasp",
  },
  {
    name: "Counterspell",
    type: "spell",
    costs: ["reaction", "3"],
    spellLevel: 3,
    higherLevels:
      "Counterspell can be upcast to counter spells of higher levels without requiring a check.",
    description: "Try to stop a spell being cast.",
    iconUrl: "https://bg3.wiki/w/images/3/35/Counterspell_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Counterspell",
  },
  {
    name: "Unarmed Strike",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "1+STRmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    range: "melee",
    description: "Hit a target with your bare fists.",
    iconUrl: "https://bg3.wiki/w/images/8/8d/Unarmed_Strike_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Unarmed_Strike",
  },
  {
    name: "Melf's Acid Arrow",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    damages: [
      {
        dice: "4d4",
        type: DamageTypeEnum.ACID,
      },
      {
        dice: "2d4",
        type: DamageTypeEnum.ACID,
        info: "Delayed",
      },
    ],
    range: "ranged",
    duration: "1",
    conditions: ["Melf's Acid Arrow (condition)"],
    higherLevels:
      "Casting this spell at a higher level deals an extra 2d4 Acid damage (1d4 Acid on impact and at the end of target's turn) for each spell slot level above 2nd.",
    description:
      "Shoot a green arrow that bursts in a spray of acid. Deals 4d4 Acid damage immediately and 2d4 Acid damage at the end of the target's next turn. If the spell misses, the target still takes half the initial damage, but no damage at the end of its next turn.",
    iconUrl:
      "https://bg3.wiki/w/images/6/64/Melf%27s_Acid_Arrow_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Melf's_Acid_Arrow",
  },
  {
    name: "Divine Smite",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "2d8",
        type: DamageTypeEnum.RADIANT,
      },
      {
        dice: "1d8",
        type: DamageTypeEnum.RADIANT,
        info: "If the target is undead or a fiend",
      },
    ],
    range: "weapon",
    description:
      "Your weapon deals an additional 2d8 Radiant damage, increased by 1d8 Radiant damage when attacking Fiends or Undead.",
    iconUrl: "https://bg3.wiki/w/images/1/17/Divine_Smite_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Divine_Smite",
  },
  {
    name: "Ray of Sickness",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "2d8",
        type: DamageTypeEnum.POISON,
      },
    ],
    save: "CON",
    range: "ranged",
    duration: "2",
    conditions: ["Poisoned (condition)"],
    higherLevels:
      "Casting this spell at a higher level deals an extra 1d8 Poison damage for each spell slot level above 1st.",
    description: "Possibly Poisons the target.",
    iconUrl: "https://bg3.wiki/w/images/e/ec/Ray_of_Sickness_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Ray_of_Sickness",
  },
  {
    name: "Slow",
    type: "spell",
    costs: ["action", "3"],
    spellLevel: 3,
    save: "WIS",
    isConcentration: true,
    range: "ranged",
    duration: "10",
    conditions: ["Slowed (condition)"],
    description:
      "Alter time around up to 6 enemies to Slow them. They won't get far, they can't do much, and they're easier to hit.",
    iconUrl: "https://bg3.wiki/w/images/a/af/Slow_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Slow",
  },
  {
    name: "Guiding Bolt",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "4d6",
        type: DamageTypeEnum.RADIANT,
      },
    ],
    range: "18",
    duration: "2",
    conditions: ["Guiding Bolt (condition)"],
    higherLevels: "Deals an additional 1d6 Radiant damage per level.",
    description: "The next attack roll against this target has Advantage.",
    iconUrl: "https://bg3.wiki/w/images/8/82/Guiding_Bolt_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Guiding_Bolt",
  },
  {
    name: "Morphic Ambush",
    type: "action",
    costs: ["bonus"],
    recharge: "Per battle",
    range: "self",
    area: "radius",
    areaMeters: 4,
    duration: "2",
    conditions: ["Ambushed (condition)"],
    description:
      "Undergo a shocking transformation to startle your foes. Successfully Ambushed entities are more susceptible to your attacks.",
    iconUrl:
      "https://bg3.wiki/w/images/7/74/Disguise_Self_Masc_Human_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Morphic_Ambush",
  },
  {
    name: "Dash",
    type: "action",
    costs: ["action"],
    range: "self",
    duration: "1",
    conditions: ["Dash (condition)"],
    description: "Cover more distance this turn: double your Movement Speed.",
    iconUrl: "https://bg3.wiki/w/images/0/03/Dash_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Dash",
  },
  {
    name: "Hold Person",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    save: "WIS",
    isConcentration: true,
    range: "ranged",
    duration: "10",
    conditions: ["Hold Person (condition)"],
    higherLevels:
      "Affects an additional target for each spell slot level above 2nd.",
    description:
      "Hold a humanoid enemy still. They can't move, act, or react. Attacks from within 3 m (10 ft) are always Critical Hits. At the end of each turn, the affected creature can make a Wisdom Saving Throw to end this condition.",
    iconUrl: "https://bg3.wiki/w/images/7/7e/Hold_Person_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Hold_Person",
  },
  {
    name: "Thunderous Smite",
    type: "spell",
    costs: ["action"],
    spellLevel: 1,
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "2d6",
        type: DamageTypeEnum.THUNDER,
      },
    ],
    save: "STR",
    range: "weapon",
    duration: "1",
    conditions: ["Prone (condition)"],
    description:
      "Your melee weapon rings with thunder as you strike, pushing your target 3 m (10 ft) away and possibly knocking them Prone.",
    iconUrl:
      "https://bg3.wiki/w/images/4/4b/Thunderous_Smite_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Thunderous_Smite",
  },
  {
    name: "Inflict Wounds",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "3d10",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    range: "melee",
    higherLevels: "Deals an additional 1d10 Necrotic damage per level.",
    description: "Putrefy a creature with Necrotic energy filling your hands.",
    iconUrl: "https://bg3.wiki/w/images/f/f4/Inflict_Wounds_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Inflict_Wounds",
  },
  {
    name: "Blindness",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    save: "CON",
    range: "ranged",
    duration: "10",
    conditions: ["Blindness (condition)"],
    higherLevels:
      "Affects an additional target for each spell slot level above 2nd.",
    description:
      "Blind a creature. Attack Rolls against it have Advantage and the foe attacks with Disadvantage.",
    iconUrl: "https://bg3.wiki/w/images/1/13/Blindness_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Blindness",
  },
  {
    name: "Rally",
    type: "action",
    costs: ["bonus", "supdie"],
    damages: [
      {
        dice: "8Temporary",
        type: DamageTypeEnum.HEALING,
      },
    ],
    range: "ranged",
    duration: "5",
    conditions: ["Rallied (condition)"],
    description:
      "Expend a superiority die to bolster the resolve of a friendly creature. It gains an additional 8 temporary hit points.",
    iconUrl: "https://bg3.wiki/w/images/a/ab/Rally_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Rally",
  },
  {
    name: "Trip Attack (Ranged)",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "superioritydie",
      },
    ],
    save: "STR",
    range: "weapon",
    duration: "long rest",
    conditions: ["Prone (condition)"],
    description: "A powerful shot that possibly knocks the target Prone.",
    iconUrl:
      "https://bg3.wiki/w/images/c/ce/Trip_Attack_Ranged_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Trip_Attack_(Ranged)",
  },
  {
    name: "Shroud Self",
    type: "action",
    costs: ["bonus"],
    range: "self",
    duration: "2",
    conditions: ["Invisible (condition)"],
    description: "Wrap yourself in shadows to become Invisible",
    iconUrl:
      "https://bg3.wiki/w/images/4/4c/One_with_Shadows_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Shroud_Self",
  },
  {
    name: "Sneak Attack (Ranged)",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "1d6",
      },
    ],
    recharge: "Per turn",
    range: "weapon",
    description:
      "Deal an extra 1d6 damage to a foe you have Advantage against.",
    iconUrl:
      "https://bg3.wiki/w/images/4/45/Sneak_Attack_Ranged_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Sneak_Attack_(Ranged)",
  },
  {
    name: "Burning Hands",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "3d6",
        type: DamageTypeEnum.FIRE,
      },
    ],
    save: "DEX",
    range: "Self",
    area: "Cone",
    areaMeters: 5,
    higherLevels: "Deals an additional 1d6 Fire per level.",
    description: "Each flammable target is hit with 3d6 Fire damage.",
    iconUrl: "https://bg3.wiki/w/images/3/37/Burning_Hands_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Burning_Hands",
  },
  {
    name: "Worg Companion",
    type: "action",
    costs: ["action"],
    recharge: "Per Combat",
    range: "18",
    duration: "until long rest",
    description:
      "Gain a beast companion that accompanies you on your adventures and fights alongside you.",
    iconUrl:
      "https://bg3.wiki/w/images/4/46/Summon_Companion_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Worg_Companion",
  },
  {
    name: "Slam",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d8+Strengthmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    range: "melee",
    description: "Hit a target with your bare fists.",
    iconUrl: "https://bg3.wiki/w/images/8/8d/Unarmed_Strike_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Slam_(Doppelganger)",
  },
  {
    name: "Cunning Action: Dash",
    type: "action",
    costs: ["bonus"],
    range: "self",
    duration: "1",
    conditions: ["Dash (condition)"],
    description: "Cover more distance this turn: double your movement speed.",
    iconUrl:
      "https://bg3.wiki/w/images/b/b8/Dash_bonus_action_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Cunning_Action:_Dash",
  },
  {
    name: "Command: Grovel",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    save: "WIS",
    range: "ranged",
    duration: "1",
    conditions: ["Command: Grovel (condition)"],
    higherLevels:
      "Affects an additional target for each spell slot level above 1st.",
    description:
      "Command a creature to fall Prone immediately and do nothing else.",
    iconUrl: "https://bg3.wiki/w/images/0/09/Command_Grovel_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Command:_Grovel",
  },
  {
    name: "Branding Smite",
    type: "spell",
    costs: ["action"],
    spellLevel: 2,
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "2d6",
        type: DamageTypeEnum.RADIANT,
      },
    ],
    isConcentration: true,
    range: "weapon",
    duration: "10",
    conditions: ["Branding Smite (condition)"],
    higherLevels: "Deals an additional 1d6 Radiant damage per level.",
    description:
      "Your weapon gleams with astral radiance as you strike and possibly mark your targets with light, preventing it from turning Invisible.",
    iconUrl:
      "https://bg3.wiki/w/images/8/80/Branding_Smite_Melee_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Branding_Smite",
  },
  {
    name: "Lay on Hands: Lesser Healing",
    type: "action",
    costs: ["action", "layonh"],
    damages: [
      {
        dice: "2×(Paladinlevel)",
        type: DamageTypeEnum.HEALING,
      },
    ],
    range: "melee",
    description: "Imbue your hands with divine power to heal an ally.",
    iconUrl:
      "https://bg3.wiki/w/images/6/6a/Lay_on_Hands_Lesser_Healing_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Lay_on_Hands:_Lesser_Healing",
  },
  {
    name: "Abjure Enemy",
    type: "action",
    costs: ["action", "chaoat"],
    save: "WIS",
    range: "18",
    duration: "3",
    conditions: [
      "Abjure Enemy: Frightened (condition)",
      "Abjure Enemy: Slow (condition)",
    ],
    description:
      "Frighten an enemy. They have Disadvantage on ability checks and Attack Rolls, and they cannot move.",
    iconUrl: "https://bg3.wiki/w/images/6/6d/Abjure_Enemy_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Abjure_Enemy",
  },
  {
    name: "Githyanki Psionics: Jump",
    type: "spell",
    costs: ["action"],
    spellLevel: 1,
    recharge: "Long Rest",
    range: "melee",
    duration: "10",
    conditions: ["Jump (condition)"],
    description: "Triple a creature's Jumping distance.",
    iconUrl: "https://bg3.wiki/w/images/d/d2/Enhance_Leap_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Githyanki_Psionics:_Jump",
  },
  {
    name: "Hunter's Mark",
    type: "spell",
    costs: ["bonus", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "1d6",
        info: "Per weapon attack",
      },
    ],
    isConcentration: true,
    range: "ranged",
    duration: "until long rest",
    conditions: [
      "Hunter's Mark Quarry (condition)",
      "Hunt Completed (condition)",
    ],
    description:
      "Mark a creature as your quarry to deal an additional 1d6 Weapon damage whenever you hit it with a weapon attack.",
    iconUrl: "https://bg3.wiki/w/images/1/1b/Hunter%27s_Mark_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Hunter's_Mark",
  },
  {
    name: "Aid",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    range: "self",
    area: "radius",
    areaMeters: 9,
    duration: "until long rest",
    conditions: ["Aid (condition)"],
    higherLevels:
      "Casting this spell at a higher level increases the target's maximum health by an additional 5 Healing for each spell slot level above 2nd.",
    description:
      "Bolster your allies with toughness and resolve to heal and increase their Hit Points maximum.",
    iconUrl: "https://bg3.wiki/w/images/a/a1/Aid_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Aid",
  },
  {
    name: "Shield",
    type: "spell",
    costs: ["reaction", "1"],
    spellLevel: 1,
    range: "self",
    duration: "1",
    conditions: ["Shield (condition)"],
    description:
      "When you are about to be hit by an enemy, use your Reaction to increase your Armour Class by 5. You also take no damage from Magic Missile. These effects last until the start of your next turn.",
    iconUrl: "https://bg3.wiki/w/images/5/5e/Shield_spell_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Shield_(spell)",
  },
  {
    name: "Shadow Step",
    type: "action",
    costs: ["bonus"],
    range: "ranged",
    duration: "1",
    conditions: ["Shadow Step (condition)"],
    description:
      "Teleport from shadow to shadow. Afterwards, you have Advantage on your next melee Attack Roll.",
    iconUrl: "https://bg3.wiki/w/images/e/e2/Shadow_Step_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Shadow_Step",
  },
  {
    name: "Voice of Command",
    type: "action",
    costs: ["bonus"],
    isConcentration: true,
    range: "9",
    duration: "1",
    conditions: ["Bane's Command (condition)"],
    description:
      "Command an ally in the Dark Lord's name, letting them channel Bane's Wrath.",
    iconUrl: "https://bg3.wiki/w/images/1/19/Generic_Utility_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Voice_of_Command",
  },
  {
    name: "Action Surge",
    type: "action",
    costs: [],
    recharge: "Short Rest",
    range: "self",
    duration: "1",
    conditions: ["Action Surge (condition)"],
    description: "Immediately gain an extra Action to use this turn.",
    iconUrl: "https://bg3.wiki/w/images/e/e0/Action_Surge_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Action_Surge",
  },
  {
    name: "Aura of Terror",
    type: "action",
    costs: ["action"],
    recharge: "Per Battle",
    range: "self",
    area: "radius",
    areaMeters: 3,
    duration: "permanent",
    conditions: ["Aura of Terror (Aura) (condition)"],
    description:
      "Give enemies disadvantage on Attacks and saving throws while in your oppressive presence.",
    iconUrl: "https://bg3.wiki/w/images/4/4c/Generic_Control_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Aura_of_Terror",
  },
  {
    name: "Bless",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    isConcentration: true,
    range: "9",
    duration: "10",
    conditions: ["Bless (condition)"],
    higherLevels:
      "Affects an additional target for each spell slot level above 1st.",
    description:
      "Bless up to 3 creatures. They gain a +1d4 bonus to Attack Rolls and Saving Throws.",
    iconUrl: "https://bg3.wiki/w/images/e/e5/Bless_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bless",
  },
  {
    name: "Poison Spray",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    damages: [
      {
        dice: "1d12",
        type: DamageTypeEnum.POISON,
      },
    ],
    save: "CON",
    range: "3",
    description:
      "Project a puff of noxious gas, dealing 1d12 Poison to a target.",
    iconUrl: "https://bg3.wiki/w/images/5/53/Poison_Spray_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Poison_Spray",
  },
  {
    name: "Magic Missile",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "1d4+1",
        type: DamageTypeEnum.FORCE,
      },
      {
        dice: "1d4+1",
        type: DamageTypeEnum.FORCE,
      },
      {
        dice: "1d4+1",
        type: DamageTypeEnum.FORCE,
      },
    ],
    range: "18",
    higherLevels:
      "Creates one additional dart per level also dealing 1d4 + 1 Force.",
    description:
      "Shoot 3 magical darts, each dealing 1d4 + 1 Force damage. They always hit their target.",
    iconUrl: "https://bg3.wiki/w/images/c/c4/Magic_Missile_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Magic_Missile",
  },
  {
    name: "Astral Step",
    type: "action",
    costs: ["bonus"],
    range: "18",
    description:
      "Surrounded by silver mist, you teleport to an unoccupied space you can see.",
    iconUrl: "https://bg3.wiki/w/images/3/36/Misty_Step_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Astral_Step",
  },
  {
    name: "Eldritch Blast",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    damages: [
      {
        dice: "1d10",
        type: DamageTypeEnum.FORCE,
      },
    ],
    range: "ranged",
    push: "4.5",
    description:
      "Conjure a beam of crackling energy. Deals 1d10 Force damage to a target.",
    iconUrl: "https://bg3.wiki/w/images/3/3b/Eldritch_Blast_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Eldritch_Blast",
  },
  {
    name: "Spirit Guardians: Necrotic",
    type: "spell",
    costs: ["action", "3"],
    spellLevel: 3,
    damages: [
      {
        dice: "3d8",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    save: "WIS",
    isConcentration: true,
    range: "self",
    area: "radius",
    areaMeters: 3,
    duration: "10",
    conditions: ["Spirit Guardians Aura (condition)"],
    higherLevels:
      "When the spell is cast using a 4th Level spell slot or higher, damage increases by 1d8 Necrotic damage for each spell slot level above 3rd.",
    description: "Call forth spirits to protect the area around you.",
    iconUrl:
      "https://bg3.wiki/w/images/b/b4/Spirit_Guardians_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Spirit_Guardians_(Necrotic)",
  },
  {
    name: "Arachnid Jump",
    type: "action",
    costs: ["bonus"],
    recharge: "Per turn",
    range: "18",
    description:
      "Jump up, down, and across. Your Strength affects how far you can jump.",
    iconUrl: "https://bg3.wiki/w/images/6/60/Jump_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Arachnid_Jump",
  },
  {
    name: "Dominate Person",
    type: "spell",
    costs: ["action", "5"],
    spellLevel: 5,
    save: "WIS",
    isConcentration: true,
    range: "18",
    duration: "10",
    conditions: ["Dominated (condition)"],
    description: "Dominate a nearby humanoid. Allies are unaffected.",
    iconUrl: "https://bg3.wiki/w/images/6/6c/Dominate_Person_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Dominate_Person",
  },
  {
    name: "Mass Cure Wounds",
    type: "spell",
    costs: ["action", "5"],
    spellLevel: 5,
    damages: [
      {
        dice: "3d8+Spellcastingmod",
        type: DamageTypeEnum.HEALING,
      },
    ],
    range: "ranged",
    higherLevels:
      "Casting this spell at a higher level heals an extra 1d8 Healing for each spell slot level above 5th.",
    description:
      "Unleash a soothing hum of energy that heals you and nearby allies.",
    iconUrl:
      "https://bg3.wiki/w/images/4/4a/Mass_Cure_Wounds_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Mass_Cure_Wounds",
  },
  {
    name: "Calm Emotions",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    isConcentration: true,
    range: "ranged",
    area: "radius",
    areaMeters: 6,
    duration: "10",
    conditions: ["Calmed (condition)"],
    description: "Humanoids can't be Charmed, Frightened, or become enraged.",
    iconUrl: "https://bg3.wiki/w/images/c/cc/Calm_Emotions_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Calm_Emotions",
  },
  {
    name: "Forever Indebted",
    type: "action",
    costs: [],
    damages: [
      {
        dice: "6d8",
        type: DamageTypeEnum.FIRE,
      },
    ],
    save: "DEX",
    range: "3",
    area: "radius",
    areaMeters: 4,
    description:
      "On dying, explode and reincarnate as another fiendish creature - the debt must be paid, even in death.",
    iconUrl: "https://bg3.wiki/w/images/2/29/Fireball_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Forever_Indebted",
  },
  {
    name: "Bite",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d6+finessemod",
        type: DamageTypeEnum.PIERCING,
      },
      {
        dice: "2d6",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    range: "melee",
    duration: "4",
    conditions: ["Blood-Sapped (condition)"],
    description:
      "Sink your fangs into a target and Sap its blood. Subsequent attacks that sap blood will further reduce the target's maximum hit points.",
    iconUrl: "https://bg3.wiki/w/images/7/71/Bite_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bite_(Vampire_Spawn)",
  },
  {
    name: "Multiattack",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d4+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
      {
        dice: "2d4+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    recharge: "Per turn",
    range: "melee",
    description:
      "Aim multiple attacks at a target. Each attack deals 2d4 Slashing damage.",
    iconUrl:
      "https://bg3.wiki/w/images/a/a0/Multiattack_Earth_Elemental_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Multiattack_(Vampire_Spawn)",
  },
  {
    name: "Unarmed Strike",
    type: "action",
    costs: ["bonus"],
    damages: [
      {
        dice: "1d4+Finesse",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    range: "melee",
    description: "Swiftly strike an enemy as a bonus action.",
    iconUrl:
      "https://bg3.wiki/w/images/c/c7/Unarmed_Strike_Monk_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Unarmed_Strike_(Monk)",
  },
  {
    name: "Sleep",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    range: "ranged",
    duration: "2",
    conditions: ["Sleeping (condition)"],
    higherLevels:
      "Affect creatures with more hit points at higher levels. The total hit points of creatures this spell can affect is increased by 8 hit points per level.",
    description:
      "Put creatures into a magical slumber. Select targets up to a combined 24 Hit Points.",
    iconUrl: "https://bg3.wiki/w/images/9/9b/Sleep_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Sleep",
  },
  {
    name: "Fireball",
    type: "spell",
    costs: ["action", "3"],
    spellLevel: 3,
    damages: [
      {
        dice: "8d6",
        type: DamageTypeEnum.FIRE,
      },
    ],
    save: "DEX",
    range: "18",
    area: "radius",
    areaMeters: 4,
    higherLevels:
      "When the spell is cast using a 4th level slot or higher, damage increases by 1d6 Fire for each spell slot level above 3rd.",
    description:
      "Shoot a bright flame from your fingers that explodes upon contact, torching everything in the vicinity for 8d6 Fire damage.",
    iconUrl: "https://bg3.wiki/w/images/2/29/Fireball_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Fireball",
  },
  {
    name: "Phantasmal Killer",
    type: "spell",
    costs: ["action", "4"],
    spellLevel: 4,
    damages: [
      {
        dice: "4d10",
        type: DamageTypeEnum.PSYCHIC,
        info: "Per turn",
      },
    ],
    save: "WIS",
    isConcentration: true,
    range: "ranged",
    duration: "10",
    conditions: ["Phantasmal Killer (condition)"],
    higherLevels:
      "When this spell is cast at 5th level or higher, it deals an additional 1d10 Psychic damage per level per turn.",
    description:
      "Haunt a creature with illusions of its greatest fears. It takes 4d10 Psychic damage per turn, cannot move, has Disadvantage on Ability Checks and Attack Rolls.",
    iconUrl:
      "https://bg3.wiki/w/images/6/6b/Phantasmal_Killer_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Phantasmal_Killer",
  },
  {
    name: "Blinding Smite",
    type: "spell",
    costs: ["action"],
    spellLevel: 3,
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "3d8",
        type: DamageTypeEnum.RADIANT,
      },
    ],
    save: "CON",
    range: "weapon",
    duration: "10",
    conditions: ["Blinded (Blinding Smite) (condition)"],
    description: "Evoke a heavenly flare and possibly Blind your target",
    iconUrl: "https://bg3.wiki/w/images/6/67/Blinding_Smite_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Blinding_Smite",
  },
  {
    name: "Crusader's Mantle",
    type: "spell",
    costs: ["action", "3"],
    spellLevel: 3,
    damages: [
      {
        dice: "1d4",
        type: DamageTypeEnum.RADIANT,
        info: "Per weapon attack",
      },
    ],
    isConcentration: true,
    range: "self",
    area: "radius",
    areaMeters: 9,
    duration: "10",
    conditions: ["Crusader's Mantle Aura (condition)"],
    description:
      "Radiate a holy power that emboldens you and nearby allies. Their weapon attacks deal an additional 1d4 Radiant damage.",
    iconUrl:
      "https://bg3.wiki/w/images/5/5a/Crusader%27s_Mantle_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Crusader's_Mantle",
  },
  {
    name: "Grease",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    save: "DEX",
    range: "18",
    duration: "10",
    description:
      "Cover the ground in flammable grease. It becomes Difficult Terrain and creatures within can fall Prone.",
    iconUrl: "https://bg3.wiki/w/images/1/1b/Grease_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Grease",
  },
  {
    name: "Silence",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    isConcentration: true,
    range: "18",
    duration: "100",
    description:
      "Create a sound-proof sphere. All within are Silenced and Immune to Thunder damage.",
    iconUrl: "https://bg3.wiki/w/images/0/07/Silence_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Silence",
  },
  {
    name: "Bardic Inspiration",
    type: "action",
    costs: ["bonus", "bardin"],
    range: "18",
    duration: "until long rest",
    conditions: ["Bardic Inspiration (condition)"],
    description:
      "Inspire an ally to go beyond their capabilities with your performance. They can add a +1d6 bonus to their next Attack Roll, Ability Check, or Saving Throw.",
    iconUrl:
      "https://bg3.wiki/w/images/3/3d/Bardic_Inspiration_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bardic_Inspiration_(class_action)",
  },
  {
    name: "Concussive Smash",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    save: "CON",
    recharge: "Short Rest",
    range: "weapon",
    duration: "2",
    conditions: ["Dazed (condition)"],
    description:
      "Hit an enemy with all your might to deal damage and possibly Daze them.",
    iconUrl:
      "https://bg3.wiki/w/images/c/ce/Concussive_Smash_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Concussive_Smash",
  },
  {
    name: "Invisibility",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    isConcentration: true,
    recharge: "Per battle",
    range: "self",
    duration: "until long rest",
    conditions: ["Invisible (condition)"],
    description: "Become Invisible.",
    iconUrl:
      "https://bg3.wiki/w/images/2/2d/Invisibility_spell_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Invisibility_(duergar)",
  },
  {
    name: "Darkness",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    isConcentration: true,
    range: "ranged",
    duration: "10",
    description:
      "Create a cloud of magical darkness that Heavily Obscures and inflicts Blind to creatures within. Creatures cannot make ranged attacks into or out of it.",
    iconUrl: "https://bg3.wiki/w/images/1/1d/Darkness_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Darkness",
  },
  {
    name: "Stunning Gaze",
    type: "action",
    costs: ["bonus"],
    save: "WIS",
    isConcentration: true,
    recharge: "Per turn",
    range: "18",
    duration: "1",
    conditions: ["Stunned (condition)"],
    description:
      "Targets one creature it can see within 18 m (60 ft). The target must succeed a Wisdom Saving Throw or be Stunned until the end of its next turn. Tactician difficulty: This action does not require concentration.",
    iconUrl: "https://bg3.wiki/w/images/4/4c/Generic_Control_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Stunning_Gaze",
  },
  {
    name: "Step of the Wind: Dash",
    type: "action",
    costs: ["bonus", "ki"],
    range: "self",
    duration: "1",
    conditions: ["Dash (condition)", "Step of the Wind (condition)"],
    description:
      "Double your movement speed. Jump no longer requires a Bonus Action.",
    iconUrl:
      "https://bg3.wiki/w/images/d/d7/Step_of_the_Wind_Dash_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Step_of_the_Wind:_Dash",
  },
  {
    name: "Off-Hand Attack (Melee)",
    type: "weapon action",
    costs: ["bonus"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    range: "melee",
    description: "Make a melee attack with your off-hand weapon.",
    iconUrl:
      "https://bg3.wiki/w/images/4/4b/Off-Hand_Attack_Melee_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Off-Hand_Attack_(Melee)",
  },
  {
    name: "Mind Screech",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "4d6",
        type: DamageTypeEnum.PSYCHIC,
      },
    ],
    save: "WIS",
    recharge: "Per turn",
    area: "cone",
    areaMeters: 5,
    duration: "2",
    push: "3",
    conditions: ["Confused (condition)"],
    description: "Wrench at a foe's soul and inflict Confusion.",
    iconUrl: "https://bg3.wiki/w/images/4/4c/Generic_Control_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Mind_Screech",
  },
  {
    name: "Obliging Assistant",
    type: "spell",
    costs: ["action"],
    spellLevel: 4,
    damages: [
      {
        dice: "3d6+Spellcastingmodifier",
        type: DamageTypeEnum.HEALING,
      },
    ],
    recharge: "Per turn",
    range: "melee",
    description: "Heal The Surgeon.",
    iconUrl: "https://bg3.wiki/w/images/8/85/Cure_Wounds_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Obliging_Assistant",
  },
  {
    name: "Bite",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d4+Dexteritymod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    range: "melee",
    description: "Bite a target.",
    iconUrl: "https://bg3.wiki/w/images/9/9d/Bite_Wolf_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bite_(Wolf)",
  },
  {
    name: "Conjure Elemental: Water Elemental",
    type: "spell",
    costs: ["action", "5"],
    spellLevel: 5,
    range: "ranged",
    duration: "until long rest",
    description:
      "The water elemental can use Winter's Breath, Slam, and can mete out cold punishment upon foes with its fists.",
    iconUrl:
      "https://bg3.wiki/w/images/d/dc/Conjure_Elemental_Water_Elemental_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Conjure_Elemental:_Water_Elemental",
  },
  {
    name: "Healing Word",
    type: "spell",
    costs: ["bonus", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "1d4+Spellcastingmod",
        type: DamageTypeEnum.HEALING,
      },
    ],
    range: "18",
    higherLevels:
      "Heals an additional 1d4 Healing for each spell slot level above 1st.",
    description: "Heal a creature you can see.",
    iconUrl: "https://bg3.wiki/w/images/1/15/Healing_Word_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Healing_Word",
  },
  {
    name: "See Invisibility",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    save: "DEX",
    range: "self",
    area: "radius",
    areaMeters: 9,
    duration: "until long rest",
    conditions: ["See Invisibility (condition)", "Revealed (condition)"],
    description:
      "Become able to see Invisible creatures, and possibly reveal them to others.",
    iconUrl:
      "https://bg3.wiki/w/images/7/7e/See_Invisibility_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/See_Invisibility",
  },
  {
    name: "Command: Flee",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    save: "WIS",
    range: "ranged",
    duration: "1",
    conditions: ["Command: Flee (condition)"],
    higherLevels:
      "Affects an additional target for each spell slot level above 1st.",
    description:
      "Command a creature to flee from you on its turn and do nothing else.",
    iconUrl: "https://bg3.wiki/w/images/e/ea/Command_Flee_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Command:_Flee",
  },
  {
    name: "Lacerate",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    save: "CON",
    recharge: "Short Rest",
    range: "weapon",
    duration: "2",
    conditions: ["Bleeding (condition)"],
    description: "Slash at your target's vital points to make it Bleed.",
    iconUrl: "https://bg3.wiki/w/images/f/fc/Lacerate_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Lacerate",
  },
  {
    name: "Hunger of Hadar",
    type: "spell",
    costs: ["action", "3"],
    spellLevel: 3,
    damages: [
      {
        dice: "2d6",
        type: DamageTypeEnum.COLD,
      },
      {
        dice: "2d6",
        type: DamageTypeEnum.ACID,
        info: "Dexterity Saving Throw to negate",
      },
    ],
    save: "DEX",
    isConcentration: true,
    range: "ranged",
    area: "Radius",
    areaMeters: 6,
    duration: "10",
    description:
      "Creatures within this black sphere are Blinded and take damage at the end of their turn and the start of their turn.",
    iconUrl: "https://bg3.wiki/w/images/1/19/Hunger_of_Hadar_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Hunger_of_Hadar",
  },
  {
    name: "Beckoning Darkness",
    type: "spell",
    costs: ["bonus"],
    spellLevel: 4,
    damages: [
      {
        dice: "2d8",
        type: DamageTypeEnum.NECROTIC,
        info: "Per turn",
      },
    ],
    save: "CHA",
    range: "4",
    duration: "2",
    conditions: ["Beckoning Darkness (condition)"],
    description:
      "Curse a creature to be haunted by darkness. It takes 2d8 Necrotic damage if it enters or starts its turn in a Lightly or Heavily Obscured area.",
    iconUrl:
      "https://bg3.wiki/w/images/6/6c/Generic_Darkness_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Beckoning_Darkness",
  },
  {
    name: "Lightning Bolt",
    type: "spell",
    costs: ["action", "3"],
    spellLevel: 3,
    damages: [
      {
        dice: "8d6",
        type: DamageTypeEnum.LIGHTNING,
      },
    ],
    save: "DEX",
    range: "self",
    area: "line",
    areaMeters: 30,
    higherLevels:
      "Casting this spell at a higher level deals an extra 1d6 Lightning for each spell slot level above 3rd.",
    description:
      "Call forth a blast of lightning that hits all creatures in the line of the eruption.",
    iconUrl: "https://bg3.wiki/w/images/e/ee/Lightning_Bolt_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Lightning_Bolt",
  },
  {
    name: "Chromatic Orb: Cold",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "2d8",
        type: DamageTypeEnum.COLD,
      },
    ],
    range: "ranged",
    duration: "2",
    higherLevels:
      "Casting this spell at a higher level deals an extra 1d8 Cold damage for each spell slot level above 1st.",
    description:
      "Hurl a sphere of energy that deals 2d8 Cold damage and creates an Ice surface.",
    iconUrl:
      "https://bg3.wiki/w/images/5/5d/Chromatic_Orb_Cold_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Chromatic_Orb:_Cold",
  },
  {
    name: "Lesser Restoration",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    range: "melee",
    description:
      "Cure a creature from Diseased, Poisoned, Paralysis, or Blinded.",
    iconUrl:
      "https://bg3.wiki/w/images/c/c6/Lesser_Restoration_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Lesser_Restoration",
  },
  {
    name: "Blur",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    isConcentration: true,
    range: "self",
    duration: "10",
    conditions: ["Blurred (condition)"],
    description: "Attackers have Disadvantage on Attack Rolls against you.",
    iconUrl: "https://bg3.wiki/w/images/d/d4/Blur_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Blur",
  },
  {
    name: "Vicious Mockery",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    damages: [
      {
        dice: "1d4",
        type: DamageTypeEnum.PSYCHIC,
      },
    ],
    save: "WIS",
    range: "18",
    duration: "1",
    conditions: ["Vicious Mockery (condition)"],
    description:
      "Insult a creature: it has Disadvantage on its next Attack Roll.",
    iconUrl: "https://bg3.wiki/w/images/a/a7/Vicious_Mockery_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Vicious_Mockery",
  },
  {
    name: "Ironbound Pursuit",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "3d8+Strengthmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    save: "DEX",
    range: "melee",
    duration: "2",
    push: "2",
    conditions: ["Prone (condition)"],
    description:
      "Launch a flying kick that pushes the target back 2 m (7 ft) and knocks it Prone.",
    iconUrl:
      "https://bg3.wiki/w/images/1/1c/Ironbound_Pursuit_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Ironbound_Pursuit",
  },
  {
    name: "Scorching Ray",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    damages: [
      {
        dice: "2d6",
        type: DamageTypeEnum.FIRE,
      },
      {
        dice: "2d6",
        type: DamageTypeEnum.FIRE,
      },
      {
        dice: "2d6",
        type: DamageTypeEnum.FIRE,
      },
    ],
    range: "ranged",
    higherLevels:
      "Casting this spell at a higher level hurls an additional ray for each spell slot level above 2nd.",
    description: "Hurl 3 rays of fire. Each ray deals 2d6 Fire damage.",
    iconUrl: "https://bg3.wiki/w/images/1/14/Scorching_Ray_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Scorching_Ray",
  },
  {
    name: "Entangle",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    save: "STR",
    isConcentration: true,
    range: "ranged",
    area: "radius",
    areaMeters: 3,
    duration: "10",
    description:
      "Vines sprout from the ground, turning it into Difficult Terrain and possibly Entangling creatures within.",
    iconUrl: "https://bg3.wiki/w/images/6/63/Entangle_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Entangle",
  },
  {
    name: "Conjure Elemental: Fire Elemental",
    type: "spell",
    costs: ["action", "5"],
    spellLevel: 5,
    range: "ranged",
    duration: "until long rest",
    description:
      "The fire elemental can use Smouldering Touch, Erupting Cinder, and can make your foes Burn.",
    iconUrl:
      "https://bg3.wiki/w/images/a/ab/Conjure_Elemental_Fire_Elemental_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Conjure_Elemental:_Fire_Elemental",
  },
  {
    name: "Claws",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d4+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    save: "CON",
    range: "melee",
    duration: "2",
    conditions: ["Paralysed (condition)"],
    description: "Lash out with deadly claws and possibly Paralyse the target.",
    iconUrl:
      "https://bg3.wiki/w/images/4/40/Generic_Physical_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Claws_(Ghoul)",
  },
  {
    name: "Psychic Rend",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    damages: [
      {
        dice: "2d8+3",
        type: DamageTypeEnum.PSYCHIC,
      },
    ],
    save: "INT",
    recharge: "Per turn",
    range: "18",
    duration: "3",
    conditions: ["Psychic Rend (condition)"],
    description:
      "Reach into an enemy's mind. Tear it to pieces and inflict Disadvantage on Intelligence and Wisdom Checks and Saving Throws.",
    iconUrl: "https://bg3.wiki/w/images/9/9e/Mind_Spike_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Psychic_Rend",
  },
  {
    name: "Death Ward",
    type: "spell",
    costs: ["action", "4"],
    spellLevel: 4,
    range: "melee",
    duration: "until long rest",
    conditions: ["Death Ward (condition)"],
    description:
      "Protect a creature from death. The next time damage would reduce it to 0 Hit Points, it remains conscious with 1 Hit Point left.",
    iconUrl: "https://bg3.wiki/w/images/1/1e/Death_Ward_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Death_Ward",
  },
  {
    name: "Guardian of Faith",
    type: "spell",
    costs: ["action", "4"],
    spellLevel: 4,
    range: "9",
    duration: "10",
    description:
      "Call forth a divine guardian that attacks nearby enemies. Every time it deals damage, the guardian loses an equal amount of Hit Points.",
    iconUrl:
      "https://bg3.wiki/w/images/e/e6/Guardian_of_Faith_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Guardian_of_Faith",
  },
  {
    name: "Heat Metal",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    damages: [
      {
        dice: "2d8",
        type: DamageTypeEnum.FIRE,
      },
    ],
    save: "CON",
    isConcentration: true,
    range: "ranged",
    conditions: [
      "Weapon Dropped! (condition)",
      "Heat Metal: Disadvantage (condition)",
      "Heat Metal (condition)",
    ],
    higherLevels:
      "Casting this spell at a higher level deals an extra 1d8 Fire damage for each spell slot level above 2nd.",
    description:
      "Cause a metal weapon or armour to glow red-hot and force the wearer to let go or receive Disadvantage on Attack Rolls and Ability Checks.",
    iconUrl: "https://bg3.wiki/w/images/8/87/Heat_Metal_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Heat_Metal",
  },
  {
    name: "Mind Blast",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "4d8+Spellcastingmod",
        type: DamageTypeEnum.PSYCHIC,
      },
    ],
    save: "INT",
    recharge: "long rest",
    area: "cone",
    areaMeters: 14,
    duration: "1",
    conditions: ["Stunned (condition)"],
    description:
      "Spew forth a conical wave of psychic energy and possibly Stun targets within.",
    iconUrl: "https://bg3.wiki/w/images/8/8e/Mind_Blast_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Mind_Blast",
  },
  {
    name: "Wrathful Smite",
    type: "spell",
    costs: ["action"],
    spellLevel: 1,
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "1d6",
        type: DamageTypeEnum.PSYCHIC,
      },
    ],
    save: "WIS",
    isConcentration: true,
    range: "weapon",
    duration: "2",
    conditions: ["Frightened (condition)"],
    description:
      "Your weapon absorbs your wrath as you strike, possibly Frightening your target.",
    iconUrl: "https://bg3.wiki/w/images/2/27/Wrathful_Smite_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Wrathful_Smite",
  },
  {
    name: "Mage Armour",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    range: "melee",
    duration: "until long rest",
    conditions: ["Mage Armour (condition)"],
    description:
      "Surround an unarmoured creature in a protective magical force. Its Armour Class increases to 13 + its Dexterity modifier.",
    iconUrl: "https://bg3.wiki/w/images/a/a2/Mage_Armour_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Mage_Armour",
  },
  {
    name: "Slam",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d8+Strengthmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    save: "DEX",
    range: "3",
    duration: "2",
    push: "2",
    conditions: ["Prone (condition)"],
    description: "Hit a target and possibly knock it Prone.",
    iconUrl: "https://bg3.wiki/w/images/2/2a/Slam_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Slam_(Ogre)",
  },
  {
    name: "Tusk Attack",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d6+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    range: "melee",
    description: "Gore a target.",
    iconUrl: "https://bg3.wiki/w/images/9/90/Tusk_Attack_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Tusk_Attack_(Boar)",
  },
  {
    name: "Hail of Thorns",
    type: "spell",
    costs: ["action", "bonus", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "1d10",
        type: DamageTypeEnum.PIERCING,
        info: "Dexterity Saving Throw to halve",
      },
    ],
    save: "DEX",
    range: "ranged",
    area: "radius",
    areaMeters: 2,
    higherLevels:
      "When the spell is cast at 2nd Level or higher, the addition AoE damage increases by 1d10 Piercing for each spell slot level above 1st.",
    description:
      "Shoot a volley of thorns. The thorns deal weapon damage to the target and then explode. The explosion deals an additional 1d10 Piercing damage to the target and surrounding creatures. On miss, the thorns still explode. On save, targets still take half damage from the explosion.",
    iconUrl: "https://bg3.wiki/w/images/7/72/Hail_of_Thorns_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Hail_of_Thorns",
  },
  {
    name: "Incubate Death",
    type: "action",
    costs: ["bonus"],
    damages: [
      {
        dice: "3d8+3",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    save: "DEX",
    range: "24",
    duration: "long rest",
    conditions: ["Incubating (condition)"],
    description:
      "Spawn a skeletal involucre. After 1 turn, the involucre explodes, dealing 3d8 Necrotic damage and birthing a necromite.",
    iconUrl:
      "https://bg3.wiki/w/images/0/0b/Generic_Necrotic_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Incubate_Death",
  },
  {
    name: "Bite",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d4+Dexmod",
        type: DamageTypeEnum.PIERCING,
      },
      {
        dice: "1d4",
        type: DamageTypeEnum.POISON,
        info: "On a failed save",
      },
    ],
    save: "CON",
    range: "melee",
    description: "Bite a target.",
    iconUrl: "https://bg3.wiki/w/images/b/bb/Bite_Spider_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bite_(Tiny_Spider)",
  },
  {
    name: "Cloud of Daggers",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    damages: [
      {
        dice: "4d4",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    isConcentration: true,
    range: "ranged",
    duration: "10",
    higherLevels:
      "Casting this spell at a higher level deals an extra 2d4 Slashing damage for each spell slot level above 2nd.",
    description:
      "Conjure a cloud of spinning daggers that attack anyone inside.",
    iconUrl:
      "https://bg3.wiki/w/images/d/d2/Cloud_of_Daggers_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Cloud_of_Daggers",
  },
  {
    name: "Bite",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d6+Strengthmod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    range: "melee",
    description: "Bite a target.",
    iconUrl: "https://bg3.wiki/w/images/9/9d/Bite_Wolf_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bite_(Dire_Wolf)",
  },
  {
    name: "Benign Transposition: Teleport",
    type: "action",
    costs: ["action"],
    recharge: "long rest",
    range: "9",
    duration: "until long rest",
    conditions: ["Benign Transposition: Spent (condition)"],
    description:
      "Teleport to a nearby, unoccupied space, or swap places with an ally.",
    iconUrl:
      "https://bg3.wiki/w/images/f/fe/Benign_Transposition_Teleport_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Benign_Transposition:_Teleport",
  },
  {
    name: "Rush Attack",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "1d4+finessemod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    save: "STR",
    recharge: "Short Rest",
    range: "9",
    duration: "2",
    conditions: ["Off Balance (condition)"],
    description:
      "Charge forward and attack the first enemy in your way, possibly pushing them Off Balance.",
    iconUrl: "https://bg3.wiki/w/images/a/ab/Rush_Attack_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Rush_Attack",
  },
  {
    name: "Elemental Warp",
    type: "action",
    costs: ["bonus"],
    range: "18",
    description:
      "Surrounded by silver mist, you teleport to an unoccupied space you can see.",
    iconUrl: "https://bg3.wiki/w/images/1/19/Generic_Utility_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Elemental_Warp",
  },
  {
    name: "Flurry of Blows",
    type: "action",
    costs: ["bonus", "ki"],
    damages: [
      {
        dice: "unarmed",
        type: DamageTypeEnum.BLUDGEONING,
      },
      {
        dice: "unarmed",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    range: "melee",
    description: "Punch twice in quick succession.",
    iconUrl: "https://bg3.wiki/w/images/5/55/Flurry_of_Blows_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Flurry_of_Blows",
  },
  {
    name: "Levitate",
    type: "action",
    costs: ["movement:4"],
    range: "18",
    description: "Float effortlessly to a destination.",
    iconUrl:
      "https://bg3.wiki/w/images/9/99/Fly_Illithid_Power_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Levitate_(Illithid_Power)",
  },
  {
    name: "Bane",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    save: "CHA",
    isConcentration: true,
    range: "9",
    duration: "10",
    conditions: ["Bane (condition)"],
    higherLevels:
      "Affects an additional target for each spell slot level above 1st.",
    description:
      "Up to 3 creatures receive a -1d4 penalty to Attack Rolls and Saving Throws.",
    iconUrl: "https://bg3.wiki/w/images/d/de/Bane_spell_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bane_(spell)",
  },
  {
    name: "Faerie Fire",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    save: "DEX",
    isConcentration: true,
    range: "18",
    area: "radius",
    areaMeters: 6,
    duration: "10",
    conditions: ["Faerie Fire (condition)"],
    description:
      "All targets within the light turn visible, and Attack Rolls against them have Advantage.",
    iconUrl: "https://bg3.wiki/w/images/a/a1/Faerie_Fire_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Faerie_Fire",
  },
  {
    name: "Multiattack",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "weapon",
      },
      {
        dice: "weapon",
      },
    ],
    recharge: "Per turn",
    range: "melee",
    description: "Aim multiple attacks at a target",
    iconUrl:
      "https://bg3.wiki/w/images/a/a0/Multiattack_Earth_Elemental_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Multiattack_(Redcap)",
  },
  {
    name: "Reckless Warcry",
    type: "action",
    costs: ["bonus"],
    recharge: "Short rest",
    range: "self",
    area: "Radius",
    areaMeters: 15,
    duration: "2",
    conditions: ["Reckless Warcry (condition)"],
    description:
      "Increase your Strength by 3, at the cost of decreasing your Armour Class by 1.",
    iconUrl: "https://bg3.wiki/w/images/3/35/Reckless_Warcry_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Reckless_Warcry",
  },
  {
    name: "Throw Stone",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d6+strmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    range: "ranged",
    push: "1",
    description: "Throws a sharp stone at a foe.",
    iconUrl: "https://bg3.wiki/w/images/5/55/Throw_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Throw_Stone_(Ogre)",
  },
  {
    name: "Enlarge",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    recharge: "Long rest",
    range: "self",
    duration: "10",
    conditions: ["Enlarged (duergar) (condition)"],
    description: "Grow in size to become stronger.",
    wikiLink: "https://bg3.wiki/wiki/Enlarge_(duergar)",
  },
  {
    name: "Pushing Attack (Melee)",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "superioritydie",
      },
    ],
    save: "STR",
    range: "weapon",
    push: "5",
    description:
      "Spend a superiority die to deal an additional 1d8 Physical damage and possibly push the target back 4.5 m (15 ft).",
    iconUrl:
      "https://bg3.wiki/w/images/e/eb/Pushing_Attack_Melee_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Pushing_Attack_(Melee)",
  },
  {
    name: "Devour",
    type: "action",
    costs: ["action"],
    recharge: "Per turn",
    range: "melee",
    description: "Devour a Downed creature, killing it instantly.",
    iconUrl: "https://bg3.wiki/w/images/7/71/Bite_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Devour_(Ghoul)",
  },
  {
    name: "Slam",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d6+Strengthmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    range: "melee",
    description: "Hit a target with your bare fists.",
    iconUrl: "https://bg3.wiki/w/images/2/2a/Slam_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Slam_(Zombie)",
  },
  {
    name: "Armour of Agathys",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "5",
        type: DamageTypeEnum.COLD,
        info: "When hit by a melee attack",
      },
    ],
    range: "self",
    duration: "until long rest",
    conditions: ["Armour of Agathys (condition)"],
    higherLevels:
      "Gain an additional 5 and deal an additional 5 Cold damage per level.",
    description:
      "Gain 5 temporary hit points and deal 5 Cold damage to any creature that hits you with a melee attack.",
    iconUrl:
      "https://bg3.wiki/w/images/2/2d/Armour_of_Agathys_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Armour_of_Agathys",
  },
  {
    name: "Claws",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d4+Dexteritymod",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    range: "melee",
    description: "Lash out with deadly claws.",
    iconUrl: "https://bg3.wiki/w/images/f/ff/Claws_Imp_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Claws_(Imp)",
  },
  {
    name: "Murderous Cloud of Daggers",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    damages: [
      {
        dice: "6d4",
        type: DamageTypeEnum.PIERCING,
        info: "Per turn",
      },
    ],
    isConcentration: true,
    range: "ranged",
    duration: "10",
    higherLevels:
      "Casting this spell at a higher level deals an extra 2d4 Piercing damage for each spell slot level above 2nd.",
    description:
      "Conjure a cloud of spinning daggers that attack anyone inside.",
    iconUrl:
      "https://bg3.wiki/w/images/d/d2/Cloud_of_Daggers_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Murderous_Cloud_of_Daggers",
  },
  {
    name: "Flurry of Blows: Topple",
    type: "action",
    costs: ["bonus", "ki"],
    damages: [
      {
        dice: "unarmed",
        type: DamageTypeEnum.BLUDGEONING,
      },
      {
        dice: "unarmed",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    save: "DEX",
    range: "melee",
    duration: "1",
    conditions: ["Prone (condition)"],
    description:
      "Punch twice in quick succession and potentially knock the target Prone.",
    iconUrl:
      "https://bg3.wiki/w/images/5/58/Flurry_of_Blows_Topple_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Flurry_of_Blows:_Topple",
  },
  {
    name: "Rage",
    type: "action",
    costs: ["bonus", "rage"],
    range: "self",
    duration: "10",
    conditions: ["Rage (condition)", "Rage Impeded (condition)"],
    description:
      "Deal 2 extra damage with melee and improvised weapons, and throwing.",
    iconUrl: "https://bg3.wiki/w/images/d/db/Rage_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Rage",
  },
  {
    name: "Open Wounds",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d6",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    save: "DEX",
    range: "18",
    duration: "2",
    conditions: ["Bleeding (condition)"],
    description: "Rend a creature's flesh and make them Bleed.",
    iconUrl: "https://bg3.wiki/w/images/5/5d/Generic_Blood_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Open_Wounds",
  },
  {
    name: "Net",
    type: "action",
    costs: ["action"],
    recharge: "Per battle",
    range: "8",
    conditions: ["Ensnared (Net) (condition)"],
    description: "Throw a net to Ensnare your target.",
    iconUrl: "https://bg3.wiki/w/images/e/e8/Net_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Net",
  },
  {
    name: "Piercing Shot",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    save: "CON",
    recharge: "Short Rest",
    range: "weapon",
    duration: "2",
    conditions: ["Gaping Wounds (condition)"],
    description:
      "Deal regular damage and possibly inflict Gaping Wounds which cause extra damage on attacks.",
    iconUrl: "https://bg3.wiki/w/images/1/1e/Piercing_Shot_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Piercing_Shot",
  },
  {
    name: "Web",
    type: "action",
    costs: ["action"],
    save: "DEX",
    range: "18",
    area: "radius",
    areaMeters: 3,
    duration: "10",
    description:
      "Expel a thick, flammable webbing that slows creatures within and possibly Enwebs them.",
    iconUrl: "https://bg3.wiki/w/images/a/af/Web_Spider_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Web_(Spider)",
  },
  {
    name: "Produce Flame",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    damages: [
      {
        dice: "1d8",
        type: DamageTypeEnum.FIRE,
      },
    ],
    range: "self",
    duration: "until long rest",
    conditions: ["Produce Flame (condition)"],
    description:
      "A flame in your hand sheds a light in a 9 m (30 ft) radius and deals 1d8 Fire damage when thrown.",
    iconUrl: "https://bg3.wiki/w/images/8/8b/Produce_Flame_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Produce_Flame",
  },
  {
    name: "Mirror Image",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    range: "self",
    duration: "10",
    conditions: [
      "Mirror Image (condition)",
      "Second Mirror Image (condition)",
      "Third Mirror Image (condition)",
    ],
    description:
      "Create 3 illusory duplicates of yourself to distract attackers. Each duplicate increases your Armour Class by 3.",
    iconUrl: "https://bg3.wiki/w/images/8/83/Mirror_Image_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Mirror_Image",
  },
  {
    name: "Fly",
    type: "action",
    costs: ["movement"],
    range: "6",
    description: "Fly to a target position",
    iconUrl: "https://bg3.wiki/w/images/f/f8/Fly_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Fly_(Spiritual_Weapon)",
  },
  {
    name: "Confusion",
    type: "spell",
    costs: ["action", "4"],
    spellLevel: 4,
    save: "WIS",
    isConcentration: true,
    range: "ranged",
    area: "radius",
    areaMeters: 6,
    duration: "3",
    conditions: ["Confused (condition)"],
    higherLevels:
      "Increases the radius of the affected area by 2 m per additional spell slot level.",
    description:
      "Confuse a group of creatures, causing them to attack at random, wander around aimlessly, and occasionally skip turns in the stupor.",
    iconUrl: "https://bg3.wiki/w/images/9/9e/Confusion_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Confusion",
  },
  {
    name: "Cone of Cold",
    type: "spell",
    costs: ["action", "5"],
    spellLevel: 5,
    damages: [
      {
        dice: "8d8",
        type: DamageTypeEnum.COLD,
      },
    ],
    save: "CON",
    range: "self",
    area: "cone",
    areaMeters: 9,
    higherLevels:
      "The damage is increased by 1d8 Cold for each spell slot level above 5th.",
    description:
      "Make a flurry of frost, crisp air, and condensed snow crystals erupt from your hands.",
    iconUrl: "https://bg3.wiki/w/images/e/ee/Cone_of_Cold_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Cone_of_Cold",
  },
  {
    name: "Ice Storm",
    type: "spell",
    costs: ["action", "4"],
    spellLevel: 4,
    damages: [
      {
        dice: "2d8",
        type: DamageTypeEnum.BLUDGEONING,
      },
      {
        dice: "4d6",
        type: DamageTypeEnum.COLD,
      },
    ],
    save: "DEX",
    range: "18",
    area: "radius",
    areaMeters: 6,
    duration: "2",
    higherLevels:
      "Casting this spell at a higher level deals an extra 1d8 Bludgeoning damage for each spell slot level above 4th.",
    description:
      "Impel a storm of hail and ice to crash from the sky, covering the ground and striking all objects and creatures within range, dealing Bludgeoning and Cold damage. It also creates an Ice surface that lasts 2 turns.",
    iconUrl: "https://bg3.wiki/w/images/5/52/Ice_Storm_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Ice_Storm",
  },
  {
    name: "Frenzy",
    type: "action",
    costs: ["bonus", "rage"],
    range: "self",
    duration: "10",
    conditions: ["Frenzied (condition)", "Rage Impeded (condition)"],
    description:
      "Your Rage turns into a frenzy! You gain Frenzied Strike and Enraged Throw. You can also make an Improvised Melee Weapon attack as a bonus action.",
    iconUrl: "https://bg3.wiki/w/images/7/71/Frenzy_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Frenzy",
  },
  {
    name: "Dash",
    type: "action",
    costs: ["bonus"],
    range: "self",
    duration: "1",
    conditions: ["Dash (condition)"],
    description: "Cover more distance this turn: double your Movement Speed.",
    iconUrl:
      "https://bg3.wiki/w/images/b/b8/Dash_bonus_action_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Dash_(bonus_action)",
  },
  {
    name: "Death Shriek",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d4+1",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    range: "self",
    area: "radius",
    areaMeters: 4,
    description: "Utter a hideous dirge that wounds nearby foes.",
    iconUrl:
      "https://bg3.wiki/w/images/0/0b/Generic_Necrotic_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Death_Shriek",
  },
  {
    name: "Headbutt",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d4+Strengthmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    save: "STR",
    range: "melee",
    push: "2",
    description: "Smash a foe with your head.",
    iconUrl:
      "https://bg3.wiki/w/images/4/40/Generic_Physical_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Headbutt",
  },
  {
    name: "Bite",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "4d6+Strengthmod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    range: "melee",
    description: "Bite a target.",
    iconUrl: "https://bg3.wiki/w/images/9/9d/Bite_Wolf_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bite_(Worg)",
  },
  {
    name: "Create Water",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    range: "9",
    area: "radius",
    areaMeters: 4,
    duration: "3",
    conditions: ["Wet (condition)"],
    higherLevels:
      "When the spell is cast a 2nd Level or higher, the area that you can create water increases by 2 m for each spell slot level above 1st.",
    description:
      "Call forth rain. It extinguishes exposed flames and forms a Water surface.",
    iconUrl: "https://bg3.wiki/w/images/7/7f/Create_Water_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Create_Water",
  },
  {
    name: "Bloodlust",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "3d6",
        type: DamageTypeEnum.HEALING,
        info: "If the target creature lands a killing blow",
      },
    ],
    isConcentration: true,
    recharge: "Once per combat",
    range: "12",
    duration: "5",
    conditions: ["Bloodlust (condition)"],
    description:
      "The redcap's bloodthirsty cries fill one of its allies with bloodlust. It heals when it kills a creature and can attack three times.",
    iconUrl: "https://bg3.wiki/w/images/d/d0/Generic_Buff_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bloodlust",
  },
  {
    name: "Extract Brain",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "10d10+finessemod",
        type: DamageTypeEnum.PIERCING,
      },
      {
        dice: "6d6",
        type: DamageTypeEnum.HEALING,
      },
    ],
    recharge: "Per turn",
    range: "melee",
    description:
      "Try to extract the brain of a Stunned or Unconscious creature.",
    iconUrl:
      "https://bg3.wiki/w/images/c/c1/Generic_Multiattack_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Extract_Brain",
  },
  {
    name: "Tentacle Whip",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d10+4",
        type: DamageTypeEnum.PSYCHIC,
      },
    ],
    save: "INT",
    range: "melee",
    duration: "1",
    conditions: ["Stunned (condition)"],
    description: "Lash out with your tentacles and possibly Stun your target.",
    iconUrl:
      "https://bg3.wiki/w/images/4/40/Generic_Physical_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Tentacle_Whip_(Mind_Flayer)",
  },
  {
    name: "Seething Fury",
    type: "action",
    costs: ["bonus"],
    recharge: "Per battle",
    range: "self",
    duration: "2",
    conditions: ["Seething Fury (condition)"],
    description:
      "Let the rage build within you. Once it overflows, you'll be able to attack multiple times per turn.",
    iconUrl: "https://bg3.wiki/w/images/d/d0/Generic_Buff_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Seething_Fury",
  },
  {
    name: "Ensnaring Strike",
    type: "spell",
    costs: ["action"],
    spellLevel: 1,
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "1d6",
        type: DamageTypeEnum.PIERCING,
        info: "Per turn",
      },
    ],
    save: "STR",
    isConcentration: true,
    duration: "10",
    conditions: ["Ensnared (Ensnaring Strike) (condition)"],
    higherLevels:
      "Ensnared condition deals an extra 1d6 Piercing damage per level.",
    description:
      "Your attack summons thorny vines that possibly Ensnare your target.",
    iconUrl:
      "https://bg3.wiki/w/images/c/c3/Ensnaring_Strike_Ranged_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Ensnaring_Strike",
  },
  {
    name: "Shatter",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    damages: [
      {
        dice: "3d8",
        type: DamageTypeEnum.THUNDER,
      },
    ],
    save: "CON",
    range: "ranged",
    area: "Radius",
    areaMeters: 3,
    higherLevels:
      "Casting this spell at a higher level deals an extra 1d8 Thunder damage for each spell slot level above 2nd.",
    description: "Damages all nearby creatures and objects.",
    iconUrl: "https://bg3.wiki/w/images/0/0b/Shatter_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Shatter",
  },
  {
    name: "Wild Shape: Bear",
    type: "action",
    costs: ["bonus", "wldshp"],
    duration: "long rest",
    conditions: ["Wild Shape: Polar Bear (condition)"],
    description:
      "Assume the shape of a polar bear that can Goad enemies into attacking it. The polar bear has a starting health of 30 hit points that increases every two druid levels.",
    iconUrl: "https://bg3.wiki/w/images/a/ae/Wild_Shape_Bear_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Wild_Shape:_Bear",
  },
  {
    name: "Hypnotic Pattern",
    type: "spell",
    costs: ["action", "3"],
    spellLevel: 3,
    save: "WIS",
    isConcentration: true,
    range: "ranged",
    area: "radius",
    areaMeters: 9,
    duration: "2",
    conditions: ["Hypnotised (condition)"],
    description:
      "Hypnotise creatures that can see the pattern. They cannot attack you. They cannot move nor act.",
    iconUrl:
      "https://bg3.wiki/w/images/e/ed/Hypnotic_Pattern_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Hypnotic_Pattern",
  },
  {
    name: "Cleave",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "halfweapon",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    recharge: "Short Rest",
    area: "cone",
    areaMeters: 2,
    description:
      "Swing your weapon in a large arc to attack up to 3 enemies at once. They each take half the damage your weapon usually deals.",
    iconUrl: "https://bg3.wiki/w/images/0/09/Cleave_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Cleave",
  },
  {
    name: "Cloudkill",
    type: "spell",
    costs: ["action", "5"],
    spellLevel: 5,
    damages: [
      {
        dice: "5d8",
        type: DamageTypeEnum.POISON,
        info: "Constitution Saving Throw to halve",
      },
    ],
    isConcentration: true,
    range: "18",
    duration: "10",
    higherLevels:
      "Casting this spell at a higher level deals an extra 1d8 Poison damage for each spell slot level above 5th.",
    description:
      "Craft a large cloud that inflicts 5d8 Poison damage per turn. You can reposition the cloud every turn.",
    iconUrl: "https://bg3.wiki/w/images/0/03/Cloudkill_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Cloudkill",
  },
  {
    name: "Staggering Smite",
    type: "spell",
    costs: ["action"],
    spellLevel: 4,
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "4d6",
        type: DamageTypeEnum.PSYCHIC,
      },
    ],
    save: "WIS",
    isConcentration: true,
    range: "weapon",
    duration: "1",
    conditions: ["Staggering Smite (condition)"],
    description:
      "Possibly Stagger your target. It can't take reactions and is more likely to miss.",
    iconUrl:
      "https://bg3.wiki/w/images/d/d0/Staggering_Smite_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Staggering_Smite",
  },
  {
    name: "Dreadful Glare",
    type: "action",
    costs: ["action"],
    save: "WIS",
    recharge: "Per turn",
    range: "18",
    duration: "2",
    conditions: ["Frightened (condition)"],
    description: "Affix a target with your baleful gaze to Frighten it.",
    iconUrl: "https://bg3.wiki/w/images/1/13/Blindness_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Dreadful_Glare",
  },
  {
    name: "Initiate Collar Detonation",
    type: "action",
    costs: ["action"],
    recharge: "Per battle",
    range: "9",
    description:
      "After the countdown is over, all Gondians will suffer a terrible fate.",
    iconUrl:
      "https://bg3.wiki/w/images/4/44/Generic_Explosion_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Initiate_Collar_Detonation",
  },
  {
    name: "Mass Healing Word",
    type: "spell",
    costs: ["bonus", "3"],
    spellLevel: 3,
    damages: [
      {
        dice: "1d4+Spellcastingmod",
        type: DamageTypeEnum.HEALING,
      },
    ],
    range: "self",
    area: "radius",
    areaMeters: 18,
    higherLevels:
      "When this spell is cast using a 4th level slot or higher, targets heal an extra 1d4 Healing for each spell slot level above 3rd.",
    description: "Heal your nearby allies.",
    iconUrl:
      "https://bg3.wiki/w/images/d/de/Mass_Healing_Word_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Mass_Healing_Word",
  },
  {
    name: "Multiattack",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "3d6+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
      {
        dice: "3d6+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    recharge: "Per turn",
    range: "melee",
    description:
      "Rake your claws across a foe. The target must have less than 60% of its hit points.",
    iconUrl:
      "https://bg3.wiki/w/images/a/a0/Multiattack_Earth_Elemental_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Multiattack_(Werewolf)",
  },
  {
    name: "Rage: Wolf Heart",
    type: "action",
    costs: ["bonus", "rage"],
    range: "self",
    duration: "10",
    conditions: ["Rage: Wolf Heart (condition)", "Rage Impeded (condition)"],
    description: "Enter a Rage so inciting it spurs on you allies.",
    iconUrl: "https://bg3.wiki/w/images/1/1f/Rage_Wolf_Heart_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Rage:_Wolf_Heart",
  },
  {
    name: "Blood Frenzy",
    type: "action",
    costs: ["bonus"],
    recharge: "Per turn",
    range: "12",
    duration: "6",
    conditions: ["Blood-Scent Frenzy (condition)"],
    description:
      "The scent of blood sends the sahuagin into a Blood-Scent Frenzy!",
    iconUrl: "https://bg3.wiki/w/images/1/12/Rage_Wild_Magic_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Blood_Frenzy",
  },
  {
    name: "Rend Vision",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d6+Dexteritymod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    range: "melee",
    duration: "2",
    conditions: ["Blinded (condition)"],
    description: "Attack a creature's eyes and Blind it.",
    iconUrl: "https://bg3.wiki/w/images/7/74/Rend_Vision_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Rend_Vision_(Dire_Raven)",
  },
  {
    name: "Fist of Unbroken Air",
    type: "action",
    costs: ["action", "ki:2"],
    damages: [
      {
        dice: "3d10",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    save: "STR",
    range: "9",
    duration: "1",
    push: "6",
    conditions: [
      "Prone (condition)",
      "Martial Arts: Unarmed Strike (condition)",
    ],
    description: "Push the target back 6 m (20 ft) and knock it Prone.",
    iconUrl:
      "https://bg3.wiki/w/images/1/1e/Fist_of_Unbroken_Air_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Fist_of_Unbroken_Air",
  },
  {
    name: "Disengage: Bonus Action",
    type: "action",
    costs: ["bonus"],
    range: "self",
    duration: "1",
    conditions: ["Disengage (condition)"],
    description: "Retreat safely. Moving won't provoke Opportunity Attacks.",
    iconUrl:
      "https://bg3.wiki/w/images/c/ce/Disengage_Bonus_Action_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Disengage:_Bonus_Action",
  },
  {
    name: "Help",
    type: "action",
    costs: ["bonus"],
    range: "1.5",
    description:
      "Help an ally in need. Remove Burning, Downed, Ensnared, Entangled, Enwebbed, Prone, Sleeping.",
    iconUrl:
      "https://bg3.wiki/w/images/d/de/Help_bonus_action_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Help_(bonus_action)",
  },
  {
    name: "Wolf Companion",
    type: "action",
    costs: ["action"],
    recharge: "Short Rest",
    range: "18",
    description:
      "Summon a wolf that can inflict devastating wounds and knock down enemies with its Lunging Bite.",
    iconUrl: "https://bg3.wiki/w/images/c/c1/Wolf_Companion_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Wolf_Companion",
  },
  {
    name: "Beak Attack",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d4+Dexteritymod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    range: "melee",
    description: "Peck at a target.",
    iconUrl: "https://bg3.wiki/w/images/f/f4/Beak_Attack_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Beak_Attack_(Dire_Raven)",
  },
  {
    name: "Searing Smite",
    type: "spell",
    costs: ["action"],
    spellLevel: 1,
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "1d6",
        type: DamageTypeEnum.FIRE,
      },
      {
        dice: "1d6",
        type: DamageTypeEnum.FIRE,
        info: "Per turn",
      },
    ],
    isConcentration: true,
    range: "weapon",
    duration: "10",
    conditions: ["Searing Smite (condition)"],
    higherLevels:
      "Casting this spell at a higher level deals an extra 1d6 Fire initial damage for each spell slot level above 1st.",
    description:
      "Your weapon flares with white-hot intensity. It deals, on top of weapon damage, an extra 1d6 Fire damage and marks the target with Searing Smite.",
    iconUrl: "https://bg3.wiki/w/images/4/46/Searing_Smite_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Searing_Smite",
  },
  {
    name: "Wild Shape: Wolf",
    type: "action",
    costs: ["action", "wldshp"],
    duration: "long rest",
    conditions: ["Wild Shape: Dire Wolf (condition)"],
    description:
      "Assume the shape of a dire wolf that can Incite allies and Distract enemies. The dire wolf has a starting health of 18 hit points that increase every two druid levels.",
    iconUrl: "https://bg3.wiki/w/images/9/94/Wild_Shape_Wolf_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Wild_Shape:_Wolf",
  },
  {
    name: "Colour Spray",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    range: "self",
    area: "Cone",
    areaMeters: 5,
    duration: "1",
    conditions: ["Colour Spray (condition)"],
    higherLevels:
      "Casting this spell at a higher level increases the combined Hit Point total by 11 for each spell slot level above 1st.",
    description: "Blind creatures up to a combined 33 Hit Points.",
    iconUrl: "https://bg3.wiki/w/images/2/2f/Colour_Spray_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Colour_Spray",
  },
  {
    name: "Claws",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d4+Dexteritymod",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    range: "melee",
    description: "Lash out with deadly claws.",
    iconUrl: "https://bg3.wiki/w/images/f/ff/Claws_Imp_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Claws_(Intellect_Devourer)",
  },
  {
    name: "Compelled Duel",
    type: "spell",
    costs: ["bonus", "1"],
    spellLevel: 1,
    save: "WIS",
    isConcentration: true,
    range: "9",
    duration: "3",
    conditions: ["Compelled Duel (condition)"],
    description:
      "Force an enemy to attack only you, giving it Disadvantage against other targets.",
    iconUrl: "https://bg3.wiki/w/images/c/ce/Compelled_Duel_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Compelled_Duel",
  },
  {
    name: "Invisibility",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    isConcentration: true,
    range: "melee",
    duration: "10",
    conditions: ["Invisible (condition)"],
    higherLevels:
      "Affects an additional target for each spell slot level above 2nd.",
    description:
      "Touch a creature to turn it Invisible. Attacks against it have Disadvantage. It attacks with Advantage.",
    iconUrl:
      "https://bg3.wiki/w/images/2/2d/Invisibility_spell_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Invisibility_(spell)",
  },
  {
    name: "Fog Cloud",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    isConcentration: true,
    range: "18",
    area: "radius",
    areaMeters: 4.5,
    duration: "10",
    higherLevels:
      "When this spell is cast at 2nd level or higher, its area of effect increases by 2 m for each spell slot level above 1st.",
    description:
      "Create a cloud of dense fog to Heavily Obscure and Blind creatures within.",
    iconUrl: "https://bg3.wiki/w/images/f/fc/Fog_Cloud_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Fog_Cloud",
  },
  {
    name: "Piercing Strike",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    save: "CON",
    recharge: "Short Rest",
    range: "weapon",
    duration: "2",
    conditions: ["Gaping Wounds (condition)"],
    description: "Stab an enemy and possibly inflict Gaping Wounds.",
    iconUrl: "https://bg3.wiki/w/images/c/c1/Piercing_Strike_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Piercing_Strike",
  },
  {
    name: "Death Burst",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "4d6",
        type: DamageTypeEnum.FORCE,
        info: "If manually triggered",
      },
      {
        dice: "2d6",
        type: DamageTypeEnum.FORCE,
        info: "If triggered on death",
      },
    ],
    save: "DEX",
    range: "self",
    area: "Radius",
    areaMeters: 3,
    duration: "2",
    conditions: ["Muddy (condition)"],
    description:
      "Explode in a burst of sticky mud. It dries instantly on any nearby creatures not made of mud, Restraining and hurting them.",
    iconUrl: "https://bg3.wiki/w/images/6/60/Death_Burst_Mud_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Death_Burst_(Mud)",
  },
  {
    name: "Mud Breath",
    type: "action",
    costs: ["action"],
    save: "DEX",
    recharge: "Per turn",
    area: "cone",
    areaMeters: 5,
    duration: "2",
    conditions: ["Muddy (condition)"],
    description: "Belch viscid mud at a foe to Restrain it.",
    iconUrl: "https://bg3.wiki/w/images/1/1c/Generic_Damage_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Mud_Breath",
  },
  {
    name: "Mud Fling",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d4+Dexteritymod",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    range: "14",
    description: "Throw a hunk of mud.",
    iconUrl: "https://bg3.wiki/w/images/1/1c/Generic_Damage_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Mud_Fling",
  },
  {
    name: "Hamstring Shot",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    save: "CON",
    recharge: "Short Rest",
    range: "weapon",
    duration: "2",
    conditions: ["Hamstrung (condition)"],
    description:
      "Shoot an enemy in the thigh and possibly reduce their movement speed by 50%.",
    iconUrl: "https://bg3.wiki/w/images/3/3f/Hamstring_Shot_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Hamstring_Shot",
  },
  {
    name: "Claws",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d8+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    range: "melee",
    push: "1.5",
    description:
      "Lash out with deadly claws and push the target back 1.5 m (5 ft).",
    iconUrl: "https://bg3.wiki/w/images/1/1a/Claws_Bear_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Claws_(Owlbear)",
  },
  {
    name: "Disintegrate",
    type: "spell",
    costs: ["action", "6"],
    spellLevel: 6,
    damages: [
      {
        dice: "10d6+40",
        type: DamageTypeEnum.FORCE,
      },
    ],
    save: "DEX",
    range: "9",
    description:
      "If the target fails a Dexterity Saving Throw, and the spell reduces it to 0 hit points, it disintegrates into a crumbly ash.",
    iconUrl: "https://bg3.wiki/w/images/e/ee/Disintegrate_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Disintegrate",
  },
  {
    name: "Rush",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d6+1",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    range: "9",
    duration: "2",
    conditions: ["Prone (condition)"],
    description:
      "Charge forward and attack all enemies and objects in the way.",
    iconUrl: "https://bg3.wiki/w/images/0/0e/Boar_Charge_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Rush_(Boar)",
  },
  {
    name: "Bestow Curse: Attack Disadvantage",
    type: "spell",
    costs: ["action", "3"],
    spellLevel: 3,
    save: "WIS",
    isConcentration: true,
    range: "melee",
    duration: "10",
    conditions: ["Cursed: Attack Disadvantage (condition)"],
    higherLevels:
      "The duration is increased to 20 turns when cast at level 4, to 50 turns at level 5, and to 100 turns at level 6.",
    description:
      "Curse a creature with your touch. It has Disadvantage on Attack Rolls against you.",
    iconUrl:
      "https://bg3.wiki/w/images/d/d9/Bestow_Curse_Attack_Disadvantage_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bestow_Curse:_Attack_Disadvantage",
  },
  {
    name: "Cunning Action: Disengage",
    type: "action",
    costs: ["bonus"],
    range: "self",
    duration: "1",
    conditions: ["Disengage (condition)"],
    description: "Retreat safely. Moving won't provoke Opportunity Attacks.",
    iconUrl:
      "https://bg3.wiki/w/images/c/ce/Disengage_Bonus_Action_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Cunning_Action:_Disengage",
  },
  {
    name: "Tasha's Hideous Laughter",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    save: "WIS",
    isConcentration: true,
    range: "18",
    duration: "10",
    conditions: ["Hideous Laughter (condition)"],
    description:
      "Leave a creature Prone with laughter, without the ability to get up.",
    iconUrl:
      "https://bg3.wiki/w/images/a/ae/Tasha%27s_Hideous_Laughter_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Tasha's_Hideous_Laughter",
  },
  {
    name: "Chain Lightning",
    type: "spell",
    costs: ["action", "6"],
    spellLevel: 6,
    damages: [
      {
        dice: "10d8",
        type: DamageTypeEnum.LIGHTNING,
      },
    ],
    save: "DEX",
    range: "18",
    description:
      "Strike an enemy with lightning. Three more bolts will leap from the target, electrifying as many as three other enemies within range.",
    iconUrl: "https://bg3.wiki/w/images/8/81/Chain_Lightning_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Chain_Lightning",
  },
  {
    name: "Polymorph",
    type: "spell",
    costs: ["action", "4"],
    spellLevel: 4,
    save: "WIS",
    isConcentration: true,
    range: "18",
    duration: "5",
    conditions: ["Polymorphed (condition)"],
    description: "Transform a creature into a harmless sheep.",
    iconUrl: "https://bg3.wiki/w/images/5/53/Polymorph_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Polymorph",
  },
  {
    name: "Throw Stone",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d4+Dexteritymod",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    range: "9",
    description: "Throws a sharp stone at a foe.",
    iconUrl:
      "https://bg3.wiki/w/images/4/40/Generic_Physical_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Throw_Stone_(Kobold)",
  },
  {
    name: "Fear",
    type: "spell",
    costs: ["action", "3"],
    spellLevel: 3,
    save: "WIS",
    isConcentration: true,
    range: "self",
    area: "cone",
    areaMeters: 9,
    duration: "2",
    conditions: ["Fearful (condition)", "Weapon Dropped! (condition)"],
    description:
      "Hostile targets drop everything and become Fearful: they have Disadvantage on Ability Checks and Attack Rolls.",
    iconUrl: "https://bg3.wiki/w/images/5/53/Fear_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Fear",
  },
  {
    name: "Claws",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d6+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    range: "melee",
    description: "Lash out with deadly claws.",
    iconUrl: "https://bg3.wiki/w/images/1/1a/Claws_Bear_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Claws_(Bear)",
  },
  {
    name: "Goading Roar",
    type: "action",
    costs: ["action"],
    save: "WIS",
    area: "radius",
    areaMeters: 9,
    duration: "2",
    conditions: ["Goaded (Goading Roar) (condition)"],
    description: "Roar at nearby enemies to goad them into attacking you.",
    iconUrl: "https://bg3.wiki/w/images/c/c4/Goading_Roar_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Goading_Roar",
  },
  {
    name: "Overwhelming Grief",
    type: "spell",
    costs: ["bonus"],
    spellLevel: 4,
    damages: [
      {
        dice: "1d8",
        type: DamageTypeEnum.NECROTIC,
      },
      {
        dice: "1d4",
        type: DamageTypeEnum.NECROTIC,
        info: "Per turn",
      },
    ],
    save: "CON",
    range: "6",
    area: "radius",
    areaMeters: 3,
    duration: "10",
    conditions: ["Call of the Dark Lady (condition)"],
    description:
      "The Justiciar strikes at their foe's brain with pure malice, inflicting Call of the Dark Lady.",
    iconUrl:
      "https://bg3.wiki/w/images/6/6c/Generic_Darkness_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Overwhelming_Grief",
  },
  {
    name: "Subsume Shadow",
    type: "action",
    costs: ["bonus"],
    range: "self",
    area: "radius",
    areaMeters: 14,
    duration: "long rest",
    conditions: ["Umbral Form (condition)"],
    description: "The Justiciar assumes their Umbral Form.",
    iconUrl:
      "https://bg3.wiki/w/images/6/6c/Generic_Darkness_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Subsume_Shadow",
  },
  {
    name: "Multiattack",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d6+Strengthmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
      {
        dice: "3d6",
        type: DamageTypeEnum.NECROTIC,
      },
      {
        dice: "2d6+Strengthmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
      {
        dice: "3d6",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    recharge: "Per turn",
    range: "melee",
    duration: "10",
    conditions: ["Mummy Rot (condition)"],
    description:
      "Aim multiple attacks at a target that is Frightened. Each one deals 2d6 Bludgeoning and 3d6 Necrotic damage.",
    iconUrl:
      "https://bg3.wiki/w/images/a/a0/Multiattack_Earth_Elemental_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Multiattack_(Mummy)",
  },
  {
    name: "Rotting Fist",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d6+Strengthmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
      {
        dice: "3d6",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    save: "CON",
    range: "melee",
    duration: "10",
    conditions: ["Mummy Rot (condition)"],
    description:
      "Drive your fist into a foe and possibly afflict them with Mummy Rot.",
    iconUrl: "https://bg3.wiki/w/images/8/8d/Unarmed_Strike_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Rotting_Fist",
  },
  {
    name: "Withering Touch",
    type: "spell",
    costs: ["action"],
    spellLevel: 4,
    damages: [
      {
        dice: "4d8+3",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    range: "melee",
    description:
      "Touch a nearby creature and pour your fetid magic through its very soul.",
    iconUrl: "https://bg3.wiki/w/images/f/f4/Inflict_Wounds_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Withering_Touch",
  },
  {
    name: "Bite",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d4+Strengthmod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    range: "melee",
    description: "Bite a target.",
    iconUrl: "https://bg3.wiki/w/images/7/71/Bite_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bite_(Gnoll)",
  },
  {
    name: "Hex",
    type: "spell",
    costs: ["bonus", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "1d6",
        type: DamageTypeEnum.NECROTIC,
        info: "Per attack from caster",
      },
    ],
    isConcentration: true,
    range: "ranged",
    conditions: ["Reapply Hex (condition)"],
    description:
      "Make your attacks deal an additional 1d6 Necrotic damage to the target and give it Disadvantage on an Ability of your choosing.",
    iconUrl: "https://bg3.wiki/w/images/a/ad/Hex_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Hex",
  },
  {
    name: "Stench",
    type: "action",
    costs: ["bonus"],
    recharge: "Per battle",
    range: "self",
    area: "radius",
    areaMeters: 2,
    duration: "long rest",
    conditions: ["Ghastly Fume (condition)"],
    description:
      "Emit the stench of tomb mould and abattoirs to Nauseate nearby foes.",
    iconUrl: "https://bg3.wiki/w/images/c/c0/Stinking_Cloud_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Stench",
  },
  {
    name: "Goading Attack (Melee)",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
      {
        dice: "superioritydie",
      },
    ],
    save: "WIS",
    range: "weapon",
    duration: "1",
    conditions: ["Goaded (Goading Attack) (condition)"],
    description:
      "Goad an enemy into attacking only you. It gains Disadvantage on attack rolls against anyone but you.",
    iconUrl:
      "https://bg3.wiki/w/images/3/37/Goading_Attack_Melee_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Goading_Attack_(Melee)",
  },
  {
    name: "Tentacle Whip",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d6+4",
        type: DamageTypeEnum.BLUDGEONING,
      },
      {
        dice: "2d6",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    range: "3",
    description: "Lash out with a sleek, spinous tentacle.",
    iconUrl:
      "https://bg3.wiki/w/images/6/66/Tentacle_Whip_Displacer_Beast_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Tentacle_Whip_(Displacer_Beast)",
  },
  {
    name: "Frenzied Charge",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d8",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    recharge: "Per turn",
    area: "Line",
    areaMeters: 9,
    description:
      "Charge forward, attacking all enemies in the way and pushing them back 3 m (10 ft).",
    iconUrl:
      "https://bg3.wiki/w/images/a/ab/Charge_Deep_Roth%C3%A9_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Frenzied_Charge",
  },
  {
    name: "Gore",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d6+Strengthmod",
        type: DamageTypeEnum.PIERCING,
      },
      {
        dice: "11",
        type: DamageTypeEnum.FORCE,
        info: "Against objects with toughness",
      },
    ],
    range: "melee",
    push: "1.5",
    description: "Impale a target",
    iconUrl:
      "https://bg3.wiki/w/images/4/49/Gore_Deep_Roth%C3%A9_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Gore_(Deep_Roth%C3%A9)",
  },
  {
    name: "Slam",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "3d6+Strengthmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
      {
        dice: "2d6",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    range: "melee",
    description: "Hit a target with your bare fists.",
    iconUrl: "https://bg3.wiki/w/images/2/2a/Slam_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Slam_(Greater_Zombie)",
  },
  {
    name: "Enraged Throw",
    type: "action",
    costs: ["bonus"],
    damages: [
      {
        dice: "weapon",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    range: "18",
    duration: "1",
    conditions: ["Prone (condition)"],
    description:
      "Pick up an item or creature and throw it at a target, dealing additional damage and knocking it Prone.",
    iconUrl: "https://bg3.wiki/w/images/f/fc/Enraged_Throw_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Enraged_Throw",
  },
  {
    name: "Frenzied Strike",
    type: "action",
    costs: ["bonus"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    recharge: "Per turn",
    range: "weapon",
    duration: "1",
    conditions: ["Frenzied Strain (condition)"],
    description:
      "As a bonus action, make a melee attack with your equipped weapon.",
    iconUrl: "https://bg3.wiki/w/images/e/e1/Frenzied_Strike_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Frenzied_Strike",
  },
  {
    name: "Terrifying Howl",
    type: "action",
    costs: ["bonus"],
    save: "WIS",
    duration: "2",
    conditions: ["Frightened (condition)"],
    description:
      "Let out a blood-curdling howl that Frightens all beasts and humanoids that hear it.",
    iconUrl:
      "https://bg3.wiki/w/images/f/f2/Generic_Wild_Animal_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Terrifying_Howl",
  },
  {
    name: "Venomous Bite",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d8",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    save: "CON",
    range: "melee",
    duration: "2",
    conditions: ["Poisoned (condition)"],
    description:
      "Bite a target to deal 1d8 + Dexterity Modifier Piercing damage and possibly Poison it.",
    iconUrl: "https://bg3.wiki/w/images/9/95/Venomous_Bite_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Venomous_Bite_(Wolf_Spider_Companion)",
  },
  {
    name: "Slam",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d8+Strengthmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
      {
        dice: "2d8",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    range: "melee",
    description: "Hit a target with your bare fists.",
    iconUrl: "https://bg3.wiki/w/images/2/2a/Slam_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Slam_(Brewer_Zombie)",
  },
  {
    name: "Flames of the Phoenix",
    type: "action",
    costs: ["action", "ki:4"],
    damages: [
      {
        dice: "8d6",
        type: DamageTypeEnum.FIRE,
      },
    ],
    save: "DEX",
    range: "ranged",
    area: "radius",
    areaMeters: 4,
    duration: "1",
    conditions: ["Martial Arts: Unarmed Strike (condition)"],
    description:
      "Shoot a bright flame from your fingers that explodes upon contact, torching everything in the vicinity",
    iconUrl: "https://bg3.wiki/w/images/2/29/Fireball_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Flames_of_the_Phoenix",
  },
  {
    name: "Detonate",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "8d4+36",
        type: DamageTypeEnum.FORCE,
      },
    ],
    area: "sphere",
    areaMeters: 2,
    description:
      "Blow up the powder keg on your back, damaging all nearby creatures and objects.",
    iconUrl: "https://bg3.wiki/w/images/8/8f/Detonate_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Detonate",
  },
  {
    name: "Thorn Whip",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    damages: [
      {
        dice: "1d6",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    range: "9",
    push: "-3",
    description: "Pulls the creature 3 m (10 ft) closer to you.",
    iconUrl: "https://bg3.wiki/w/images/8/81/Thorn_Whip_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Thorn_Whip",
  },
  {
    name: "Right Behind You",
    type: "action",
    costs: ["reaction"],
    damages: [
      {
        dice: "1d12+Summoner&#039;sCharismamodifier",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    range: "ranged",
    description: "Materialise next to your summoner's victim.",
    iconUrl:
      "https://bg3.wiki/w/images/2/25/Right_Behind_You_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Right_Behind_You",
  },
  {
    name: "Dissonant Whispers",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "3d6",
        type: DamageTypeEnum.PSYCHIC,
      },
    ],
    save: "WIS",
    range: "ranged",
    duration: "2",
    conditions: ["Frightened (condition)"],
    higherLevels: "Deal an additional 1d6 Psychic damage per level.",
    description:
      "Frighten a creature: they'll have Disadvantage on Ability Checks and Attack Rolls and they cannot move.",
    iconUrl:
      "https://bg3.wiki/w/images/c/ca/Dissonant_Whispers_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Dissonant_Whispers",
  },
  {
    name: "Shield of Faith",
    type: "spell",
    costs: ["bonus", "1"],
    spellLevel: 1,
    isConcentration: true,
    range: "ranged",
    duration: "until long rest",
    conditions: ["Shield of Faith (condition)"],
    description:
      "Surround a creature with a shimmering field of magic that increases its Armour Class by 2.",
    iconUrl: "https://bg3.wiki/w/images/c/cc/Shield_of_Faith_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Shield_of_Faith",
  },
  {
    name: "Fist",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d8",
        type: DamageTypeEnum.BLUDGEONING,
      },
      {
        dice: "1d4",
        type: DamageTypeEnum.POISON,
      },
    ],
    range: "melee",
    description: "Lash out with a fungal hand.",
    iconUrl: "https://bg3.wiki/w/images/8/8d/Unarmed_Strike_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Fist",
  },
  {
    name: "Web",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    save: "DEX",
    isConcentration: true,
    range: "ranged",
    area: "Radius",
    areaMeters: 4,
    duration: "10",
    description:
      "Cover an area in thick, flammable webbing that can Enweb creatures within. An ally can use its Help action to try and tear away the webs.",
    iconUrl: "https://bg3.wiki/w/images/f/fc/Web_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Web",
  },
  {
    name: "Punch",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d6",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    range: "melee",
    description: "Lash out with deadly fists.",
    iconUrl:
      "https://bg3.wiki/w/images/4/40/Generic_Physical_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Punch",
  },
  {
    name: "Ethereal Jaunt",
    type: "action",
    costs: ["bonus"],
    recharge: "Per turn",
    range: "22",
    description:
      "Surrounded by silver mist, you teleport to an unoccupied space you can see.",
    iconUrl: "https://bg3.wiki/w/images/3/36/Misty_Step_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Ethereal_Jaunt",
  },
  {
    name: "Brace (Ranged)",
    type: "weapon action",
    costs: ["movement:6"],
    recharge: "Short Rest",
    duration: "1",
    conditions: ["Braced (condition)"],
    description:
      "Spend 6 m (20 ft) of your movement. For the rest of your turn, roll ranged damage twice and use the highest result.",
    iconUrl: "https://bg3.wiki/w/images/b/bb/Brace_Ranged_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Brace_(Ranged)",
  },
  {
    name: "Crushing Flight",
    type: "action",
    costs: ["bonus", "movement:6"],
    save: "STR",
    recharge: "Per turn",
    range: "21",
    duration: "2",
    conditions: ["Prone (condition)"],
    description: "Leap at a target, possibly knocking it Prone.",
    iconUrl: "https://bg3.wiki/w/images/6/60/Jump_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Crushing_Flight",
  },
  {
    name: "Multiattack",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d8+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
      {
        dice: "1d10+Strengthmod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    save: "STR",
    recharge: "Per turn",
    range: "melee",
    duration: "2",
    push: "1.5",
    conditions: ["Prone (condition)"],
    description:
      "Aim multiple attacks at a target. If the second attack hits, the target is pushed back 1.5 m (5 ft) and knocked Prone.",
    iconUrl:
      "https://bg3.wiki/w/images/a/a0/Multiattack_Earth_Elemental_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Multiattack_(Owlbear)",
  },
  {
    name: "Ochre Sputum",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d6",
        type: DamageTypeEnum.ACID,
      },
    ],
    range: "12",
    duration: "3",
    description:
      "Spit out an acidic substance and create an Acid surface on impact.",
    iconUrl: "https://bg3.wiki/w/images/5/50/Generic_Acid_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Ochre_Sputum_(acid)",
  },
  {
    name: "Pseudopod",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "3d6+Strengthmod",
        type: DamageTypeEnum.BLUDGEONING,
      },
      {
        dice: "1d6",
        type: DamageTypeEnum.ACID,
      },
    ],
    range: "melee",
    description: "Lash out with a slimy grey tentacle.",
    iconUrl: "https://bg3.wiki/w/images/1/1c/Generic_Damage_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Pseudopod",
  },
  {
    name: "Witch Bolt",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "1d12",
        type: DamageTypeEnum.LIGHTNING,
      },
    ],
    isConcentration: true,
    range: "ranged",
    duration: "10",
    conditions: ["Witch Bolt (condition)"],
    higherLevels:
      "The initial damage increases by 1d12 Lightning per level; damage on subsequent turns is always 1d12 Lightning.",
    description:
      "Link yourself to a target with a bolt of lightning. Deal an additional 1d12 Lightning damage each turn by activating it.",
    iconUrl: "https://bg3.wiki/w/images/b/ba/Witch_Bolt_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Witch_Bolt",
  },
  {
    name: "Command",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    save: "WIS",
    range: "ranged",
    higherLevels:
      "Affects an additional target for each spell slot level above 1st.",
    description:
      "Command a creature to flee, move closer, freeze, drop to the ground or drop its weapon. The target must succeed on a Wisdom Saving Throw in order to resist the effects.",
    iconUrl: "https://bg3.wiki/w/images/b/b1/Command_Halt_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Command",
  },
  {
    name: "Sunbeam",
    type: "spell",
    costs: ["action", "6"],
    spellLevel: 6,
    damages: [
      {
        dice: "6d8",
        type: DamageTypeEnum.RADIANT,
      },
    ],
    save: "CON",
    isConcentration: true,
    area: "line",
    areaMeters: 18,
    duration: "10",
    conditions: ["Blinded (Sunbeam) (condition)", "Sunbeam (condition)"],
    description:
      "A beam of brilliant light sears and Blinds all creatures in its path.",
    iconUrl: "https://bg3.wiki/w/images/e/ef/Sunbeam_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Sunbeam",
  },
  {
    name: "Dark Currents",
    type: "action",
    costs: ["movement:3"],
    recharge: "Per turn",
    range: "8",
    description:
      "Dissolve into the ground and emerge from the shadows at a different location.",
    iconUrl:
      "https://bg3.wiki/w/images/6/6c/Generic_Darkness_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Dark_Currents",
  },
  {
    name: "Life Drain",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d8+Dexteritymod",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    recharge: "turn",
    range: "melee",
    duration: "long rest",
    conditions: ["Life Drain (condition)"],
    description:
      "Possibly drain a target's hit points by 2d8. The target dies if its hit points are reduced to 0.",
    iconUrl: "https://bg3.wiki/w/images/8/81/Generic_Death_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Life_Drain",
  },
  {
    name: "Shadowjaw Bite",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d6+Strengthmod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    save: "STR",
    range: "melee",
    duration: "1",
    conditions: ["Prone (condition)"],
    description: "Sink your teeth into a target and possibly knock it Prone.",
    iconUrl: "https://bg3.wiki/w/images/7/71/Bite_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Shadowjaw_Bite",
  },
  {
    name: "Sanctuary",
    type: "spell",
    costs: ["bonus", "1"],
    spellLevel: 1,
    range: "ranged",
    duration: "10",
    conditions: ["Sanctuary (condition)"],
    description:
      "You or an ally cannot be targeted until you attack or harm a creature. You can still take damage from area spells.",
    iconUrl: "https://bg3.wiki/w/images/2/20/Sanctuary_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Sanctuary",
  },
  {
    name: "Gale",
    type: "action",
    costs: ["action"],
    save: "DEX",
    area: "cone",
    areaMeters: 6,
    duration: "1",
    push: "5",
    conditions: ["Prone (condition)"],
    description:
      "Beat your majestic wings to create a gust that knocks creatures back 5 m (17 ft) and makes them fall Prone.",
    iconUrl: "https://bg3.wiki/w/images/2/2b/Thunderwave_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Gale_(class_action)",
  },
  {
    name: "Multiattack",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d8+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
      {
        dice: "2d8+Strengthmod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    recharge: "Per turn",
    range: "melee",
    description: "Aim multiple attacks at a target.",
    iconUrl:
      "https://bg3.wiki/w/images/a/a0/Multiattack_Earth_Elemental_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Multiattack_(Giant_Eagle)",
  },
  {
    name: "Talons",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d8+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    range: "melee",
    description: "Lash out with mighty talons.",
    iconUrl: "https://bg3.wiki/w/images/1/1c/Generic_Damage_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Talons",
  },
  {
    name: "Shifting Winds",
    type: "action",
    costs: ["bonus"],
    range: "ranged",
    description:
      "Surrounded by silver mist, you teleport to an unoccupied space you can see.",
    iconUrl: "https://bg3.wiki/w/images/1/10/Shifting_Winds_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Shifting_Winds",
  },
  {
    name: "Necrotic Claws",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d8+Dexteritymod",
        type: DamageTypeEnum.SLASHING,
      },
      {
        dice: "2d4",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    range: "melee",
    description: "Lash out with cursed claws.",
    iconUrl:
      "https://bg3.wiki/w/images/4/40/Generic_Physical_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Necrotic_Claws_(Shadow)",
  },
  {
    name: "No Rest for the Wicked",
    type: "spell",
    costs: ["bonus"],
    spellLevel: 3,
    range: "3",
    description:
      "Death is but a temporary inconvenience - raise a fallen undead with half of its hit points.",
    iconUrl:
      "https://bg3.wiki/w/images/b/ba/Animate_Dead_Zombie_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/No_Rest_for_the_Wicked",
  },
  {
    name: "Reach from Beyond",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    damages: [
      {
        dice: "2d4+Spellcastingmod",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    recharge: "Per turn",
    range: "18",
    description: "Defile a target with Myrkul's decaying magic.",
    iconUrl: "https://bg3.wiki/w/images/5/5a/Bone_Chill_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Reach_from_Beyond",
  },
  {
    name: "Turn Undead",
    type: "action",
    costs: ["action", "chadiv"],
    save: "WIS",
    range: "self",
    area: "radius",
    areaMeters: 9,
    duration: "3",
    conditions: ["Turned (condition)"],
    description: "Pray to Turn all undead that can see you.",
    iconUrl: "https://bg3.wiki/w/images/d/d4/Turn_Undead_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Turn_Undead",
  },
  {
    name: "Command: Halt",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    save: "WIS",
    range: "ranged",
    duration: "1",
    conditions: ["Command: Halt (condition)"],
    higherLevels:
      "Affects an additional target for each spell slot level above 1st.",
    description:
      "Command a creature to halt, preventing it from moving or taking any type of action.",
    iconUrl: "https://bg3.wiki/w/images/b/b1/Command_Halt_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Command:_Halt",
  },
  {
    name: "Pin Down",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    recharge: "Short Rest",
    range: "ranged",
    duration: "2",
    conditions: ["Pinned Down (condition)"],
    description:
      "Deal regular damage and reduce target's Movement Speed by 3 m (10 ft).",
    iconUrl: "https://bg3.wiki/w/images/9/95/Pin_Down_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Pin_Down",
  },
  {
    name: "Claws",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d8+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    range: "melee",
    description: "Lash out with deadly claws.",
    iconUrl: "https://bg3.wiki/w/images/1/1a/Claws_Bear_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Claws_(Bear_Companion)",
  },
  {
    name: "Main Hand Attack",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "3d12",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    range: "3",
    area: "circle",
    areaMeters: 2,
    duration: "1",
    conditions: ["Prone (condition)", "Maimed (condition)"],
    description:
      "Strike with a colossal blade to knock a target Prone and Maim them.",
    iconUrl:
      "https://bg3.wiki/w/images/d/d9/Main_Hand_Attack_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Main_Hand_Attack_(Steel_Watcher)",
  },
  {
    name: "Conjure Elemental",
    type: "spell",
    costs: ["action", "5"],
    spellLevel: 5,
    range: "ranged",
    higherLevels:
      "At level 6, the spellcaster can summon an Air Myrmidon, Earth Myrmidon, Fire Myrmidon, or Water Myrmidon.",
    description:
      "Bend the barrier between the Planes until they disgorge an elemental ally to follow and fight for you.",
    iconUrl:
      "https://bg3.wiki/w/images/6/6d/Conjure_Elemental_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Conjure_Elemental",
  },
  {
    name: "Topple",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "1d4",
        type: DamageTypeEnum.BLUDGEONING,
        info: "Non-lethal",
      },
    ],
    save: "DEX",
    recharge: "Short Rest",
    range: "weapon",
    duration: "1",
    conditions: ["Prone (condition)"],
    description: "Swipe at a creature to knock it Prone.",
    iconUrl: "https://bg3.wiki/w/images/a/a9/Topple_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Topple",
  },
  {
    name: "Radiance of the Dawn",
    type: "action",
    costs: ["action", "chadiv"],
    damages: [
      {
        dice: "2d10",
        type: DamageTypeEnum.RADIANT,
      },
      {
        dice: "CharacterLevel",
        type: DamageTypeEnum.RADIANT,
      },
    ],
    save: "CON",
    area: "sphere",
    areaMeters: 9,
    description: "The sun's divine power dispels any magical darkness.",
    iconUrl:
      "https://bg3.wiki/w/images/6/61/Radiance_of_the_Dawn_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Radiance_of_the_Dawn",
  },
  {
    name: "Perform (flute)",
    type: "action",
    costs: [],
    description: "Play a tune to attract and delight those around you.",
    iconUrl: "https://bg3.wiki/w/images/3/30/Perform_flute_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Perform_(flute)",
  },
  {
    name: "Claws",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d6+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    save: "CON",
    range: "melee",
    duration: "2",
    conditions: ["Paralysed (condition)"],
    description: "Lash out with deadly claws and possibly Paralyse the target.",
    iconUrl:
      "https://bg3.wiki/w/images/4/40/Generic_Physical_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Claws_(Ghast)",
  },
  {
    name: "Mind Flayer Domination",
    type: "spell",
    costs: ["action"],
    spellLevel: 4,
    save: "INT",
    isConcentration: true,
    range: "18",
    duration: "10",
    conditions: ["Dominated (condition)"],
    description:
      "Dominate a nearby humanoid. Allies are unaffected. Each time the dominated creature takes damage, it may repeat the Saving Throw against your domination.",
    iconUrl: "https://bg3.wiki/w/images/6/6c/Dominate_Person_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Mind_Flayer_Domination",
  },
  {
    name: "Illusory Copy",
    type: "action",
    costs: ["action"],
    range: "18",
    duration: "3",
    description: "Create an illusory displacer beast to attack nearby enemies.",
    iconUrl: "https://bg3.wiki/w/images/1/18/Illusory_Copy_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Illusory_Copy",
  },
  {
    name: "Bite",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d6+Dexteritymod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    range: "melee",
    description: "Bite a target.",
    iconUrl: "https://bg3.wiki/w/images/9/9d/Bite_Wolf_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bite_(dog)",
  },
  {
    name: "Exposing Bite",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d4+Strengthmod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    recharge: "Short Rest",
    range: "melee",
    duration: "2",
    conditions: ["Exposing Bite (condition)"],
    description:
      "Nip at a target and distract it. If your attack hits, the next attack against the target from within 2 m (7 ft) will be a Critical Hit.",
    iconUrl: "https://bg3.wiki/w/images/9/9d/Bite_Wolf_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Exposing_Bite",
  },
  {
    name: "Dancing Lights",
    type: "spell",
    costs: ["action"],
    spellLevel: 0,
    isConcentration: true,
    range: "18",
    area: "radius",
    areaMeters: 9,
    duration: "10",
    description: "Illuminate a 9 m (30 ft) radius.",
    iconUrl: "https://bg3.wiki/w/images/c/c2/Dancing_Lights_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Dancing_Lights",
  },
  {
    name: "Devour",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "3d10+finessemod",
        type: DamageTypeEnum.SLASHING,
      },
      {
        dice: "3d10",
        type: DamageTypeEnum.HEALING,
      },
    ],
    range: "melee",
    description:
      "Bite a knocked down, prone, or sleeping target, and deal 3d10 + Strength Modifier Slashing damage. Heal that many hit points.",
    iconUrl: "https://bg3.wiki/w/images/1/1c/Generic_Damage_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Devour_(Animate_Dead_Ghoul)",
  },
  {
    name: "Mind Mastery",
    type: "spell",
    costs: ["action"],
    spellLevel: 3,
    save: "WIS",
    isConcentration: true,
    recharge: "Per turn",
    range: "ranged",
    duration: "2",
    conditions: ["Mind Mastery (condition)"],
    description:
      "Cause an enemy to make a weapon attack against one of its allies.",
    iconUrl: "https://bg3.wiki/w/images/9/94/Mind_Mastery_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Mind_Mastery",
  },
  {
    name: "Mind Spike",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "2d8",
        type: DamageTypeEnum.PSYCHIC,
      },
    ],
    save: "WIS",
    range: "ranged",
    duration: "3",
    conditions: ["Mindstruck (condition)"],
    description:
      "Reach into an enemy's mind and impose Disadvantage on Wisdom Saving Throws.",
    iconUrl: "https://bg3.wiki/w/images/9/9e/Mind_Spike_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Mind_Spike",
  },
  {
    name: "Reduce",
    type: "spell",
    costs: ["action"],
    spellLevel: 2,
    range: "self",
    duration: "3",
    conditions: ["Reduced (Duergar) (condition)"],
    description: "Shrink in size to become harder to hit but slightly weaker.",
    iconUrl: "https://bg3.wiki/w/images/1/19/Generic_Utility_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Reduce_(duergar)",
  },
  {
    name: "Bite",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "3d6+Dexteritymod",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    range: "melee",
    description: "Bite a target.",
    iconUrl: "https://bg3.wiki/w/images/9/9d/Bite_Wolf_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Bite_(Ghost_Dogs)",
  },
  {
    name: "Have Nice Gift!",
    type: "action",
    costs: ["bonus"],
    range: "melee",
    conditions: ["Predator Essence (condition)"],
    description: "Give your Houndmaster the Prey Essence you collected.",
    iconUrl:
      "https://bg3.wiki/w/images/d/de/Help_bonus_action_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Have_Nice_Gift!",
  },
  {
    name: "Loyal Furry Friend",
    type: "action",
    costs: ["action"],
    range: "melee",
    description: "Mourn the Houndmaster's death and join him in the afterlife.",
    iconUrl: "https://bg3.wiki/w/images/9/96/Help_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Loyal_Furry_Friend",
  },
  {
    name: "Life Drain",
    type: "spell",
    costs: ["action"],
    spellLevel: 4,
    damages: [
      {
        dice: "2d8",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    save: "CON",
    recharge: "turn",
    range: "melee",
    duration: "4",
    conditions: ["Life Drain (condition)"],
    description:
      "Deals 2d8 Necrotic damage and reduces maximum hit points by 5. The target dies if their maximum hit points is zero.",
    iconUrl:
      "https://bg3.wiki/w/images/0/0b/Generic_Necrotic_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Life_Drain_(Dark_Justiciar)",
  },
  {
    name: "Urticating Hairs",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d6+Dex",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    save: "CON",
    range: "18",
    duration: "6",
    conditions: ["Blindness (condition)"],
    description: "Eject barbed bristles at a target and possibly Blind it.",
    iconUrl: "https://bg3.wiki/w/images/4/4c/Generic_Control_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Urticating_Hairs",
  },
  {
    name: "Embrace of the Inferno",
    type: "action",
    costs: ["action", "ki:3"],
    damages: [
      {
        dice: "2d6",
        type: DamageTypeEnum.FIRE,
      },
      {
        dice: "2d6",
        type: DamageTypeEnum.FIRE,
      },
      {
        dice: "2d6",
        type: DamageTypeEnum.FIRE,
      },
    ],
    range: "ranged",
    duration: "1",
    conditions: ["Martial Arts: Unarmed Strike (condition)"],
    description:
      "Expel the fire burning through your veins as 3 flaming rays. Each ray deals 2d6 Fire.",
    iconUrl: "https://bg3.wiki/w/images/1/14/Scorching_Ray_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Embrace_of_the_Inferno",
  },
  {
    name: "Stunning Strike (Unarmed)",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "unarmed",
        type: DamageTypeEnum.BLUDGEONING,
      },
    ],
    save: "CON",
    range: "weapon",
    duration: "1",
    conditions: ["Stunned (condition)"],
    description:
      "Spend a Ki Point to deal normal unarmed damage and possibly Stun the target.",
    iconUrl:
      "https://bg3.wiki/w/images/9/9f/Stunning_Strike_Unarmed_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Stunning_Strike_(Unarmed)",
  },
  {
    name: "Rage: Bear Heart",
    type: "action",
    costs: ["bonus", "rage"],
    range: "self",
    duration: "10",
    conditions: ["Rage: Bear Heart (condition)", "Rage Impeded (condition)"],
    description:
      "Enter a Rage that makes you tough enough to stand up to any punishment.",
    iconUrl: "https://bg3.wiki/w/images/f/fb/Rage_Bear_Heart_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Rage:_Bear_Heart",
  },
  {
    name: "Claws",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d8+Strengthmod",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    range: "melee",
    description: "Lash out with deadly claws.",
    iconUrl:
      "https://bg3.wiki/w/images/4/40/Generic_Physical_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Claws_(Crawling_Claw)",
  },
  {
    name: "Lacerate",
    type: "weapon action",
    costs: ["bonus"],
    damages: [
      {
        dice: "1d8+1+Spellcastingmod",
        type: DamageTypeEnum.FORCE,
      },
    ],
    save: "CON",
    recharge: "Short Rest",
    range: "melee",
    duration: "2",
    conditions: ["Bleeding (condition)"],
    description: "Slash at your target's vital points to make it Bleed.",
    iconUrl: "https://bg3.wiki/w/images/f/fc/Lacerate_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Lacerate_(Spiritual_Weapon)",
  },
  {
    name: "Boar Charge",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d4+1",
        type: DamageTypeEnum.SLASHING,
      },
    ],
    save: "STR",
    area: "line",
    areaMeters: 9,
    duration: "2",
    conditions: ["Prone (condition)"],
    description:
      "Charge forward, attacking all enemies in the way and possibly knocking them Prone.",
    iconUrl: "https://bg3.wiki/w/images/0/0e/Boar_Charge_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Boar_Charge",
  },
  {
    name: "Lunging Bite",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "1d4+Dexteritymod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    save: "STR",
    range: "melee",
    duration: "2",
    conditions: ["Prone (condition)"],
    description: "Lunge at a target to bite it and possibly knock it Prone.",
    iconUrl: "https://bg3.wiki/w/images/9/9d/Bite_Wolf_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Lunging_Bite",
  },
  {
    name: "Infernal Legacy: Hellish Rebuke",
    type: "spell",
    costs: ["reaction"],
    spellLevel: 1,
    damages: [
      {
        dice: "3d10",
        type: DamageTypeEnum.FIRE,
        info: "Dexterity Saving Throw to halve",
      },
    ],
    recharge: "Long rest",
    description:
      "React to your next attacker with flames that deal 3d10 Fire damage.",
    iconUrl: "https://bg3.wiki/w/images/b/b2/Hellish_Rebuke_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Infernal_Legacy:_Hellish_Rebuke",
  },
  {
    name: "Moonbeam",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    damages: [
      {
        dice: "2d10",
        type: DamageTypeEnum.RADIANT,
        info: "Per turn",
      },
    ],
    save: "CON",
    isConcentration: true,
    range: "ranged",
    area: "Radius",
    areaMeters: 1,
    duration: "10",
    higherLevels:
      "When the spell is cast at 3rd level or higher, damage increases by 1d10 Radiant for each spell slot level above 2nd.",
    description:
      "Call down a beam of light that damages any creatures that enters the beam or starts its turn in the light. You can use an Action to move the beam 18 m (60 ft).",
    iconUrl: "https://bg3.wiki/w/images/7/74/Moonbeam_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Moonbeam",
  },
  {
    name: "Barkskin",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    isConcentration: true,
    range: "melee",
    duration: "until long rest",
    conditions: ["Barkskin (condition)"],
    description:
      "Touch a willing creature to toughen its skin and increase its Armour Class up to 16.",
    iconUrl: "https://bg3.wiki/w/images/a/ae/Barkskin_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Barkskin",
  },
  {
    name: "Wild Shape: Boar",
    type: "action",
    costs: ["bonus", "wldshp"],
    duration: "long rest",
    conditions: ["Wild Shape: Boar (condition)"],
    description: "Take the shape of a Boar. It has 11 hit points.",
    iconUrl: "https://bg3.wiki/w/images/f/fc/Generic_Summon_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Wild_Shape:_Boar",
  },
  {
    name: "Heroism",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    isConcentration: true,
    range: "melee",
    duration: "10",
    conditions: ["Heroism (condition)"],
    higherLevels:
      "Affects an additional target for each spell slot level above 1st.",
    description:
      "Make yourself or a target immune to Frightened and gain 5 Temporary Hit Points each turn.",
    iconUrl: "https://bg3.wiki/w/images/2/25/Heroism_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Heroism",
  },
  {
    name: "Dreadful Aspect",
    type: "action",
    costs: ["action", "chaoat"],
    save: "WIS",
    range: "self",
    area: "sphere",
    areaMeters: 9,
    duration: "2",
    conditions: ["Frightened (condition)"],
    description:
      "Let your darkest emotions burst forth as a menacing pulse to Frighten nearby enemies.",
    iconUrl: "https://bg3.wiki/w/images/d/d3/Dreadful_Aspect_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Dreadful_Aspect",
  },
  {
    name: "Crown of Madness",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    save: "WIS",
    isConcentration: true,
    range: "18",
    duration: "3",
    conditions: ["Crown of Madness (condition)"],
    description:
      "Instil madness in a humanoid enemy, making them attack the creature closest to them (other than you), even if it's allied. At the end of each turn, the affected creature can make a Wisdom Saving Throw to end this condition.",
    iconUrl:
      "https://bg3.wiki/w/images/8/8a/Crown_of_Madness_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Crown_of_Madness",
  },
  {
    name: "Hook",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "2d6+finessemod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    save: "CON",
    range: "melee",
    duration: "2",
    push: "2",
    conditions: ["Bleeding (condition)"],
    description:
      "Lash out at a target to push it back 2 m (7 ft) and possibly make it Bleed.",
    iconUrl:
      "https://bg3.wiki/w/images/d/d2/Hook_class_action_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Hook_(class_action)",
  },
  {
    name: "Shillelagh",
    type: "spell",
    costs: ["bonus"],
    spellLevel: 0,
    range: "self",
    duration: "10",
    conditions: ["Shillelagh (condition)"],
    description:
      "Quarterstaff or Club Required. Your staff or club becomes magical: it deals 1d8 + Spellcasting modifier Bludgeoning damage, and uses your Spellcasting Ability for Attack Rolls.",
    iconUrl: "https://bg3.wiki/w/images/9/90/Shillelagh_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Shillelagh",
  },
  {
    name: "Chromatic Orb",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    range: "ranged",
    higherLevels:
      "Casting this spell at a higher level deals an extra Physical 1d8 damage of the chosen type for each spell slot level above 1st.",
    description:
      "Hurl a sphere of energy. It deals 3d8 Thunder damage, or 2d8 Acid, Cold, Fire, Lightning or Poison damage and creates a surface.",
    iconUrl: "https://bg3.wiki/w/images/f/f2/Chromatic_Orb_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Chromatic_Orb",
  },
  {
    name: "Dimension Door",
    type: "spell",
    costs: ["action", "4"],
    spellLevel: 4,
    range: "30",
    description:
      "Teleport yourself and up to one adjacent ally to a place you can see. The ally cannot be larger than Medium.",
    iconUrl: "https://bg3.wiki/w/images/e/e5/Dimension_Door_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Dimension_Door",
  },
  {
    name: "Haste",
    type: "spell",
    costs: ["action", "3"],
    spellLevel: 3,
    isConcentration: true,
    range: "9",
    duration: "10",
    conditions: ["Hastened (condition)", "Lethargic (condition)"],
    description:
      "Target yourself or an ally to become Hastened. The creature has a +2 bonus to Armour Class, Advantage on Dexterity Saving Throws, its Movement Speed is doubled, and can take one additional Action per turn.",
    iconUrl: "https://bg3.wiki/w/images/d/d5/Haste_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Haste",
  },
  {
    name: "Pommel Strike",
    type: "weapon action",
    costs: ["bonus"],
    damages: [
      {
        dice: "1d4",
        type: DamageTypeEnum.BLUDGEONING,
        info: "Non-lethal damage",
      },
    ],
    save: "CON",
    recharge: "Short Rest",
    range: "melee",
    duration: "2",
    conditions: ["Dazed (condition)"],
    description:
      "Make a non-lethal attack against an enemy and possibly Daze them.",
    iconUrl: "https://bg3.wiki/w/images/4/44/Pommel_Strike_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Pommel_Strike",
  },
  {
    name: "Vampiric Touch",
    type: "spell",
    costs: ["action", "3"],
    spellLevel: 3,
    damages: [
      {
        dice: "3d6",
        type: DamageTypeEnum.NECROTIC,
      },
      {
        dice: "3d6",
        type: DamageTypeEnum.HEALING,
        info: "Halved",
      },
    ],
    isConcentration: true,
    range: "melee",
    duration: "10",
    conditions: ["Vampiric Touch (condition)"],
    higherLevels:
      "Casting this spell at a higher level deals an extra 1d6 Necrotic damage for each spell slot level above 3rd.",
    description:
      "Touch an enemy to siphon their life force and regain half as many Hit Points.",
    iconUrl: "https://bg3.wiki/w/images/b/b5/Vampiric_Touch_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Vampiric_Touch",
  },
  {
    name: "Help",
    type: "action",
    costs: ["action"],
    range: "2",
    description:
      "Help up Downed characters, or remove Burning, Ensnared, Entangled, Enwebbed, Prone, and Sleeping.",
    iconUrl: "https://bg3.wiki/w/images/9/96/Help_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Help",
  },
  {
    name: "Revivify",
    type: "spell",
    costs: ["action", "3"],
    spellLevel: 3,
    range: "9",
    area: "radius",
    areaMeters: 9,
    description: "Revive a companion. They return to life with 1 hit point.",
    iconUrl: "https://bg3.wiki/w/images/e/e3/Revivify_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Revivify",
  },
  {
    name: "Piercing Strike",
    type: "weapon action",
    costs: ["bonus"],
    damages: [
      {
        dice: "1d8+1+Spellcastingmod",
        type: DamageTypeEnum.FORCE,
      },
    ],
    save: "CON",
    recharge: "Short Rest",
    range: "melee",
    duration: "2",
    conditions: ["Gaping Wounds (condition)"],
    description:
      "Deal regular damage and possibly inflict Gaping Wounds, which cause extra damage on attacks.",
    iconUrl: "https://bg3.wiki/w/images/c/c1/Piercing_Strike_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Piercing_Strike_(Spiritual_Weapon)",
  },
  {
    name: "Fire Shield",
    type: "spell",
    costs: ["action", "4"],
    spellLevel: 4,
    range: "self",
    description:
      "Wreathe your body in flames that shed light in a 3 m (10 ft) radius, provide Resistance to Fire or Cold damage, and retaliate against melee attacks.",
    iconUrl: "https://bg3.wiki/w/images/3/31/Fire_Shield_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Fire_Shield",
  },
  {
    name: "Jump",
    type: "action",
    costs: ["bonus", "movement:3"],
    range: "4.5",
    description:
      "Jump to a destination. Your Strength affects how far you can jump.",
    iconUrl: "https://bg3.wiki/w/images/6/60/Jump_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Jump",
  },
  {
    name: "Arms of Hadar",
    type: "spell",
    costs: ["action", "1"],
    spellLevel: 1,
    damages: [
      {
        dice: "2d6",
        type: DamageTypeEnum.NECROTIC,
      },
    ],
    save: "STR",
    range: "self",
    area: "Radius",
    areaMeters: 3,
    duration: "1",
    conditions: ["Arms of Hadar (condition)"],
    higherLevels: "Deals an additional 1d6 Necrotic damage per level.",
    description: "Prevent targets from using reactions.",
    iconUrl: "https://bg3.wiki/w/images/5/5c/Arms_of_Hadar_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Arms_of_Hadar",
  },
  {
    name: "Hellfire Orb",
    type: "spell",
    costs: ["action"],
    spellLevel: 6,
    damages: [
      {
        dice: "20d6",
        type: DamageTypeEnum.FIRE,
      },
    ],
    save: "DEX",
    recharge: "Per Battle",
    range: "18",
    area: "radius",
    areaMeters: 4,
    description:
      "Hurl an exploding ball of hellfire that damages all nearby creatures and objects.",
    iconUrl: "https://bg3.wiki/w/images/2/29/Fireball_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Hellfire_Orb",
  },
  {
    name: "Debilitating Shot",
    type: "weapon action",
    costs: ["action"],
    damages: [
      {
        dice: "3d10+DEXmod",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    save: "STR",
    range: "18",
    duration: "1",
    conditions: ["Pinned Down (condition)"],
    description: "Fire a hefty ballista bolt that may Pin Down the target.",
    iconUrl: "https://bg3.wiki/w/images/c/c5/Ranged_Attack_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Debilitating_Shot",
  },
  {
    name: "Curse of Terror",
    type: "spell",
    costs: ["bonus"],
    spellLevel: 0,
    damages: [
      {
        dice: "2d4+1",
        type: DamageTypeEnum.PSYCHIC,
      },
    ],
    save: "WIS",
    range: "18",
    duration: "2",
    conditions: ["Frightened (condition)"],
    description: "Strike terror into a creature's heart and Frighten it.",
    iconUrl: "https://bg3.wiki/w/images/a/a7/Vicious_Mockery_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Curse_of_Terror",
  },
  {
    name: "Otto's Irresistible Dance",
    type: "spell",
    costs: ["action", "6"],
    spellLevel: 6,
    save: "WIS",
    isConcentration: true,
    range: "9",
    duration: "10",
    conditions: ["Otto's Irresistible Dance (condition)"],
    description:
      "Cause a creature to start dancing, making it unable to take Actions or Move. Its attackers have Advantage on Attack Rolls.",
    iconUrl:
      "https://bg3.wiki/w/images/8/86/Otto%27s_Irresistible_Dance_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Otto's_Irresistible_Dance",
  },
  {
    name: "Enlarge",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    isConcentration: true,
    range: "9",
    duration: "10",
    conditions: ["Enlarged (condition)"],
    description:
      "Make a creature larger. Its weapons deal an extra 1d4 damage. It has Advantage on Strength Checks and Saving Throws.",
    iconUrl: "https://bg3.wiki/w/images/8/88/Enlarge_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Enlarge",
  },
  {
    name: "Spirit Guardians",
    type: "spell",
    costs: ["action", "3"],
    spellLevel: 3,
    save: "WIS",
    isConcentration: true,
    range: "self",
    area: "radius",
    areaMeters: 3,
    duration: "10",
    higherLevels:
      "When the spell is cast using a 4th Level spell slot or higher, damage increases by 1d8 Radiant or 1d8 Necrotic damage for each spell slot level above 3rd.",
    description: "Call forth spirits to protect you.",
    iconUrl:
      "https://bg3.wiki/w/images/b/b4/Spirit_Guardians_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Spirit_Guardians",
  },
  {
    name: "Flourish",
    type: "weapon action",
    costs: ["bonus"],
    damages: [
      {
        dice: "1d4",
        type: DamageTypeEnum.BLUDGEONING,
        info: "Non-lethal",
      },
    ],
    save: "DEX",
    recharge: "Short Rest",
    range: "weapon",
    duration: "2",
    conditions: ["Off Balance (condition)"],
    description: "Feint an attack to possibly throw your opponent Off Balance.",
    iconUrl: "https://bg3.wiki/w/images/0/09/Flourish_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Flourish",
  },
  {
    name: "Telekinesis",
    type: "spell",
    costs: ["action", "5"],
    spellLevel: 5,
    save: "STR",
    isConcentration: true,
    range: "18",
    duration: "10",
    conditions: ["Telekinesis (condition)"],
    description:
      "Throw a creature or object up to 18 m (60 ft) with a thought. Once per turn, you can use Telekinesis again without expending a Spell Slot.",
    iconUrl: "https://bg3.wiki/w/images/e/e4/Telekinesis_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Telekinesis",
  },
  {
    name: "Karsus' Compulsion",
    type: "spell",
    costs: ["action"],
    spellLevel: 9,
    range: "6",
    duration: "until long rest",
    conditions: [
      "Channelling Karsus' Compulsion (condition)",
      "Chains of Karsus (condition)",
    ],
    description:
      "Channel the stones' magic to control the Crown of Karsus and dominate the Netherbrain. The caster must channel this spell until their next turn for it to take effect.",
    iconUrl:
      "https://bg3.wiki/w/images/e/e2/Karsus%27_Compulsion_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Karsus'_Compulsion",
  },
  {
    name: "Knock",
    type: "spell",
    costs: ["action", "2"],
    spellLevel: 2,
    range: "ranged",
    description: "Unlock an object that is held shut by a mundane lock.",
    iconUrl: "https://bg3.wiki/w/images/1/1e/Knock_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Knock",
  },
  {
    name: "Shove",
    type: "action",
    costs: ["bonus"],
    range: "1.5",
    push: "shove",
    description:
      "Try to push your target away. Your chances depend on your Athletics, and are higher if you're hidden or invisible.",
    iconUrl: "https://bg3.wiki/w/images/8/8d/Shove_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Shove",
  },
  {
    name: "Flame Blade",
    type: "spell",
    costs: ["bonus", "2"],
    spellLevel: 2,
    range: "self",
    duration: "10",
    higherLevels:
      "Damage increases by 1d6 Fire for every two spell slot levels above 2nd (e.g., a total of 4d6 at levels 4 and 5, and 5d6 at level 6).",
    description:
      "Conjure a flaming Scimitar in your hand for 10 turns that deals 3d6 Fire damage. It sheds a bright light in a 3 m (10 ft) radius and a dim light in a 6 m (20 ft) radius.",
    iconUrl: "https://bg3.wiki/w/images/9/9f/Flame_Blade_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Flame_Blade",
  },
  {
    name: "Insect Plague",
    type: "spell",
    costs: ["action", "5"],
    spellLevel: 5,
    damages: [
      {
        dice: "4d10",
        type: DamageTypeEnum.PIERCING,
      },
    ],
    save: "CON",
    isConcentration: true,
    range: "ranged",
    area: "radius",
    areaMeters: 6,
    duration: "10",
    higherLevels:
      "Casting this spell at a higher level deals an extra 1d10 Piercing damage for each spell slot level above 5th.",
    description:
      "Locusts attack everyone within range, make the area Difficult Terrain, and impose Disadvantage on Perception Checks.",
    iconUrl: "https://bg3.wiki/w/images/1/11/Insect_Plague_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Insect_Plague",
  },
  {
    name: "Stunning Strike (Melee)",
    type: "action",
    costs: ["action"],
    damages: [
      {
        dice: "weapon",
      },
    ],
    save: "CON",
    range: "weapon",
    duration: "1",
    conditions: ["Stunned (condition)"],
    description:
      "Spend a Ki Point to deal normal weapon damage and possibly Stun the target.",
    iconUrl:
      "https://bg3.wiki/w/images/d/db/Stunning_Strike_Melee_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Stunning_Strike_(Melee)",
  },
  {
    name: "Eyebite",
    type: "spell",
    costs: ["action", "6"],
    spellLevel: 6,
    save: "WIS",
    isConcentration: true,
    range: "18",
    description:
      "Your eyes become black corridors walled in teeth, your gaze capable of inflicting dread, sickness, or putting creatures to sleep.",
    iconUrl:
      "https://bg3.wiki/w/images/e/ef/Eyebite_Panicked_Unfaded_Icon.webp",
    wikiLink: "https://bg3.wiki/wiki/Eyebite",
  },
];
