// Tunable constants and lookup tables for the game. No logic, no React.
import type { StatBonus, TerrainType, TransportId } from "@/game/types";

// Static assets live in public/ and are served from the site root by URL.
export const mapImage = "/map.jpg";
export const terrainImage = "/map.gif";
// Selectable background maps, all sharing the terrain mask's projection. Add a
// file here to offer it in settings; the chosen index is remembered per browser.
export const MAP_VARIANTS = [mapImage, "/map2.jpg", "/map3.jpg"] as const;
export const ringImage = "/ring.png";

export const TRANSPORT_ICONS: Record<TransportId, string> = {
  pony: "/ui/pony.png",
  horse: "/ui/horse.png",
  ship: "/ui/ship.png",
  eagle: "/ui/eagle.png",
};
const ON_FOOT_ICON = "/ui/foot.png";

export function transportIconSrc(transport: TransportId | null, sailingWithCirdan = false): string {
  if (transport) {
    return TRANSPORT_ICONS[transport];
  }
  if (sailingWithCirdan) {
    return TRANSPORT_ICONS.ship;
  }
  return ON_FOOT_ICON;
}

// View / camera.
export const DEFAULT_VIEW_SIZE = 480;
export const DEFAULT_ZOOM = 1;
// Max zoom is this many times the initial fit zoom; the min is derived per frame
// so the map always at least covers the viewport (no empty gaps).
export const MAX_ZOOM_FACTOR = 4;
// Wheel/trackpad zoom is multiplicative and proportional to the scroll delta
// (zoom × e^(−deltaY × this)), so it glides smoothly instead of jumping by a
// fixed step. ~1.16× per typical 100px wheel notch; trackpads nudge finely.
export const ZOOM_WHEEL_SENSITIVITY = 0.0015;
// Roughly this share of the whole map area is visible by default.
export const DEFAULT_VISIBLE_FRACTION = 0.25;
// Start zoomed in a bit more than the plain fit (×1.5 closer).
export const DEFAULT_ZOOM_BOOST = 1.5;
export const SPEED_PX_PER_SECOND = 10;
export const ANIMATION_SPEEDS = [1, 2, 4];
export const SPEED_STORAGE_KEY = "lotr-speed";

// Travel / movement.
export const MILES_PER_DAY = 30;
export const INITIAL_FOOD_DAYS = 3;
export const SAM_CATCH_UP_FOOD_DAYS = 14;
// Trail is stored as line segments: a new vertex is added only when the heading
// changes (dot of consecutive directions ≤ PATH_COLLINEAR_DOT). Sub-pixel moves
// are ignored. On touch devices the vertex count is capped (MAX_PATH_POINTS).
export const PATH_MIN_STEP = 2;
export const PATH_COLLINEAR_DOT = 0.999; // ~2.5° — straighter than this just extends
export const MAX_PATH_POINTS = 400;
export const MOVE_SUBSTEPS = 4;
// Deflection angles (deg) tried in order when the straight path is blocked, so
// the figure slides along walls toward the goal rather than stopping dead.
export const SLIDE_DEFLECTIONS = [0, 18, -18, 36, -36, 54, -54, 72, -72, 88, -88];
// Ring bearer picks up a left-behind companion within this map distance.
export const MEMBER_PICKUP_RANGE = 24;
export const TERRAIN_OVERLAY_OPACITY = 0.3;
// Remembers the terrain-layer toggle between sessions.
export const TERRAIN_PREF_KEY = "lotr-terrain";
// Remembers the chosen MAP_VARIANTS index between sessions.
export const MAP_PREF_KEY = "lotr-map";
// Remembers the light/dark interface theme between sessions.
export const THEME_PREF_KEY = "lotr-theme";
// Remembers the optional-chatter (companion reactions) toggle between sessions.
export const REACTIONS_PREF_KEY = "lotr-reactions";
// Remembers how long a speech bubble lingers (whole seconds) between sessions.
export const REACTIONS_SECS_PREF_KEY = "lotr-reaction-secs";
// Bounds + default for the "bubble linger" slider, in whole seconds.
export const REACTION_SECS_MIN = 1;
export const REACTION_SECS_MAX = 5;
export const REACTION_SECS_DEFAULT = 2;
// Fixed pop-in / pop-out fade length, independent of the linger — so the fade
// edges stay crisp at 1s or 5s (only the middle "hold" stretches). Must match
// the 140ms hard-coded in index.css's .reaction-pop-* animations.
export const REACTION_FADE_MS = 140;
// Remembers the chosen level-up split-button mode (see LevelUpMode) between sessions.
export const LEVELUP_MODE_PREF_KEY = "lotr-levelup-mode";
// Narrow water (rivers) up to this many cells can be forded; wider water blocks.
export const MAX_WATER_CROSSING_CELLS = 2;
// The figure stays within this margin (share of viewport) from each edge.
export const FOLLOW_MARGIN_RATIO = 0.2;

// Location ids — must match data/locations.json.
export const CARN_DUM_ID = 1;
const EREBOR_ID = 2;
const WOODLAND_REALM_ID = 3;
const FORNOST_ID = 4;
const BEORN_ID = 5;
export const RIVENDELL_ID = 7;
export const BREE_ID = 8;
export const WEATHERTOP_ID = 9;
export const HOBBITON_ID = 10;
const GREY_HAVENS_ID = 11;
const OLD_FOREST_ID = 12;
export const MORIA_GATE_ID = 14;
export const LOTHLORIEN_ID = 15;
export const ISENGARD_ID = 16;
export const HELMS_DEEP_ID = 17;
export const EDORAS_ID = 18;
const FORLOND_ID = 6;
const HARLOND_ID = 13;
const DOL_AMROTH_ID = 26;
const PELARGIR_ID = 27;
export const CORSAIRS_CITY_ID = 28;
export const BARAD_DUR_ID = 19;
export const ERECH_ID = 20;
export const ORODRUIN_ID = 21;
export const CIRITH_UNGOL_ID = 22;
export const MINAS_MORGUL_ID = 23;
export const MINAS_TIRITH_ID = 24;
export const OSGILIATH_ID = 25;
const UMBAR_ID = 29;
const BUCKLAND_ID = 30;
const ESGAROTH_ID = 31;
export const THARBAD_ID = 32;
export const DOL_GULDUR_ID = 33;

// Locations that can be searched for a hidden item (location id → item id).
// Isengard's palantír only turns up once Saruman is beaten there.
export const EXPLORE_ITEM_BY_LOCATION: Record<number, string> = {
  [FORNOST_ID]: "numenor_dagger",
  [ISENGARD_ID]: "palantir",
  [EREBOR_ID]: "mithril_helmet",
  [MORIA_GATE_ID]: "book_of_mazarbul",
  [OLD_FOREST_ID]: "numenor_blade",
  [THARBAD_ID]: "old_helmet",
  [DOL_GULDUR_ID]: "durin_ring",
};

// Auto-play march: Buckland → Bree → Rivendell → Moria → Lothlórien → Rohan → Minas Tirith → Doom.
export const AUTO_ROUTE = [
  BUCKLAND_ID,
  BREE_ID,
  RIVENDELL_ID,
  MORIA_GATE_ID,
  LOTHLORIEN_ID,
  EDORAS_ID,
  MINAS_TIRITH_ID,
  MINAS_MORGUL_ID,
  ORODRUIN_ID,
] as const;
// When auto-play stops gaining ground on impassable terrain, back off and turn
// the heading (in 45° steps, widening and alternating sides) to find a way past.
export const AUTO_STALL_MS = 450;
export const AUTO_TURN_DEG = 45;
export const AUTO_MAX_TURN_STEPS = 4; // up to ±180° before flipping the turn side
export const AUTO_STORY_RECRUITS: Partial<Record<number, string[]>> = {
  [HOBBITON_ID]: ["sam"],
  [BUCKLAND_ID]: ["merry", "pippin"],
  [BREE_ID]: ["aragorn"],
  [RIVENDELL_ID]: ["elrond", "gandalf", "aragorn", "legolas", "gimli"],
};
export const AUTO_SKIP_RECRUITS = new Set([
  "bilbo",
  "gollum",
  "saruman",
  "bombadil",
  "arwen",
  "boromir",
]);

// RPG model. Max health is split evenly between brawn and guard:
// 5×strength + 5×defense. So strength still buys HP (plus damage) while defense
// now buys HP too (plus its mitigation) — a real tank build, not just a stat tax.
export const HEALTH_PER_STR = 5;
export const HEALTH_PER_DEF = 5;
// Combat is on equal terms: attack = strength and defense subtracts the same
// for heroes and foes alike. Enemies are a threat through their stats and
// numbers, not a hidden damage multiplier.
//
// A landed blow always deals at least this fraction of its attack, even against
// very high defense. Without it, attack ≈ defense collapses to 1 damage and
// fights turn into 100-swing grinds; with it, defense still cuts damage by up to
// two-thirds but can never fully nullify a hit.
export const MIN_DAMAGE_FRACTION = 0.34;
// Crits are wits, not luck: a landed blow crits for a flat CRIT_MULTIPLIER, and
// how OFTEN it crits climbs with the attacker's intelligence — chance =
// (intelligence − CRIT_INT_FLOOR) × CRIT_PER_INT, capped at CRIT_MAX_CHANCE, nil
// at or below the floor. The bite is constant so intelligence only sets
// frequency (no double-dipping freq × size); most foes are dull and rarely crit.
export const CRIT_INT_FLOOR = 3;
export const CRIT_PER_INT = 0.03;
export const CRIT_MAX_CHANCE = 0.2;
export const CRIT_MULTIPLIER = 1.5;
// Whom a fighter strikes depends on wits: focus the most dangerous foe with
// probability (intelligence − FOCUS_INT_FLOOR) × FOCUS_PER_INT (capped), else
// flail at a random target. The dimmer the fighter, the wilder the swing.
// Whom a foe strikes among the party scales with its wits: the dumbest lash out
// at anyone with equal odds (top-level chance = 1/N), the smartest single out the
// party's most seasoned hero up to ENEMY_TARGET_TOP_MAX_CHANCE — linearly between
// these intelligence bounds.
export const ENEMY_TARGET_TOP_MAX_CHANCE = 0.75;
export const ENEMY_TARGET_INT_FLOOR = 2; // at/below this int → fully random
export const ENEMY_TARGET_INT_CEIL = 10; // at/above this int → max focus
export const FOCUS_INT_FLOOR = 2;
export const FOCUS_PER_INT = 0.12;
export const FOCUS_MAX_CHANCE = 0.95;
// Player battle orders (click a portrait to frame it). Framing a hero sets the
// party to shield him: a blow aimed at him lands only GUARD_PASS_CHANCE of the
// time, else a random other ally takes it for him. Faramir in the fight tightens
// the screen to FARAMIR_GUARD_PASS_CHANCE. A ring-hidden bearer can't be shielded
// — the Ring already hides him. Framing a foe rallies the party onto it,
// overriding each fighter's wit-based target pick with probability
// commandFocusChance — the passive coordination odds boosted by COMMAND_FOCUS_BONUS
// (still capped at FOCUS_MAX_CHANCE, so even a commanded flail isn't guaranteed).
export const GUARD_PASS_CHANCE = 0.5;
export const FARAMIR_GUARD_PASS_CHANCE = 0.25;
export const COMMAND_FOCUS_BONUS = 0.35;
export const RING_BEARER_ID = "frodo";
export const DEFAULT_PARTY = ["frodo"];
// Terrain mask is 192 px wide; one "cell" of map = mapWidth / this.
export const MAP_GRID_COLS = 192;

// Food.
export const FOOD_DAYS_BASE = 30;
export const FOOD_DAYS_PONY = 50;
export const FOOD_DAYS_HORSE = 60;
// Double rations (2 food/day) heal this much health per day while damaged.
export const HEAL_PER_DAY = 10;
// Starvation damage per day as a share of each character's max health.
export const HUNGER_DAMAGE_FRACTION = 0.05;

// Encounters & difficulty gradient (distance to Mordor, south-east).
export const ENCOUNTER_CHANCE_PER_DAY = 1 / 6;
export const MORDOR_POINT = { x: 1332, y: 1130 };
export const ENCOUNTER_TIER_SPAN = 1100; // px over which the tier falls from 5 to 0
export const DANGEROUS_ENCOUNTER_CHANCE = 0.15;

// Region grid thresholds (habitats).
export const REGION_X = 1080;
export const REGION_Y_NORTH = 870;
export const REGION_Y_SOUTH = 1290;

// Per-companion ability tuning.
export const GANDALF_HEAL_MULTIPLIER = 1.5;
export const CLOAKS_ENCOUNTER_MULTIPLIER = 0.55;
export const ARAGORN_ENCOUNTER_MULTIPLIER = 5 / 6;
// A generally clever party travels more warily: its average intelligence above
// PARTY_INT_STEALTH_BASELINE trims the daily encounter chance by PER_POINT each,
// down to FLOOR. Gentle, and separate from a wise Ring-bearer picking safe paths.
export const PARTY_INT_STEALTH_BASELINE = 4;
export const PARTY_INT_STEALTH_PER_POINT = 0.03;
export const PARTY_INT_STEALTH_FLOOR = 0.65;
// Party size shifts the encounter chance around a neutral size: each member off
// PARTY_STEALTH_NEUTRAL_SIZE moves it by PARTY_STEALTH_PER_MEMBER, between FLOOR
// and CEIL. Small bands draw only mildly fewer eyes (so early-game, naturally
// small and cloakless, isn't gutted — cloaks are the real lever); a big host
// (7-8+) is markedly easier to spot and largely cancels its own cloaks.
export const PARTY_STEALTH_NEUTRAL_SIZE = 4;
export const PARTY_STEALTH_PER_MEMBER = 0.15;
export const PARTY_STEALTH_FLOOR = 0.7;
export const PARTY_STEALTH_CEIL = 1.7;
export const EOMER_SPEED_MULTIPLIER = 1.5;
// Bombadil dawdles — the march takes 1.5× as long while he travels along.
export const BOMBADIL_SLOW_FACTOR = 1.5;
export const SAM_FARM_BONUS = 3;
export const GRIMBEORN_BEAST_BONUS = 4;

// Roaming specials.
export const EDORAS_POINT = { x: 909, y: 1062 };
export const ROHAN_RADIUS = 200;
// Gollum stalks the Ring ever more boldly the nearer it draws to Mordor: his
// per-encounter chance ramps from the base (far north-west) up to the max right
// at the Mountain, scaled by proximity to MORDOR_POINT (the SE diagonal).
export const GOLLUM_ENCOUNTER_CHANCE = 0.033;
export const GOLLUM_ENCOUNTER_CHANCE_MAX = 0.3;
export const EOMER_ENCOUNTER_CHANCE = 0.2;
// Fangorn: a ~6×6-cell wood between Isengard and Lothlórien where Treebeard
// roams (centre + half-extent in map px; cell ≈ 9.6px).
export const FANGORN_CENTER = { x: 894, y: 885 };
export const FANGORN_HALF = 40;
export const TREEBEARD_ENCOUNTER_CHANCE = 0.85;
// A spared Saruman (with Gríma if still alive) roams the NW — the Shire and its
// borders — until run down. Found at Hobbiton itself he holds it (the Scouring).
export const SARUMAN_ENCOUNTER_CHANCE = 0.2;
// Days after being spared before Saruman reaches the Shire: he roams the NW and
// can be run down until then; after this he's come to the Shire and no longer
// turns up in the wild.
export const SARUMAN_SCOUR_DAYS = 60;
// He doesn't despoil Hobbiton at once — for this grace period after he arrives the
// village stays its normal self; only then does it become his scoured camp.
export const SARUMAN_SCOUR_GRACE_DAYS = 7;
// A masterless Gríma skulks the wilds if Isengard fell before he fled there —
// uncommon, and no real threat to a couple of stout hobbits.
export const GRIMA_ENCOUNTER_CHANCE = 0.04;
// Rare roaming Nazgul patrols: about one in five road encounters.
export const NAZGUL_ENCOUNTER_CHANCE = 0.2;
export const NAZGUL_PACK_MAX = 3;
export const ROAMING_RECRUIT_IDS = new Set(["gollum", "eomer", "treebeard"]);
export const BOMBADIL_LEAVE_CHANCE = 1 / 40;

// Gandalf the White: if the Grey falls in battle, he may be met anew upon the
// road — but not before this many days have passed. After that the meeting is
// fairly likely (a touch more so than running into Gollum), since he's actively
// seeking the company. On meeting he at once offers to rejoin.
export const GANDALF_WHITE_DELAY_DAYS = 30;
export const GANDALF_WHITE_ENCOUNTER_CHANCE = 0.08;

// Betrayal: a traitor must travel with the party a while before the Ring works
// on them, then it's a low per-encounter roll (betrayal ~1-3 months after joining).
export const TRAITORS = new Set(["bilbo", "boromir", "gollum", "saruman", "denethor"]);
export const BETRAYAL_GRACE_DAYS = 30;
export const BETRAYAL_CHANCE = 0.06;

// If the Ring leaves your hands (the bearer breaks at 100% corruption, or a
// betrayer wins and takes it), you have this many days to hunt the rogue down
// before he reaches Mount Doom and crowns himself. He's invisible — only about
// ROGUE_HIT_CHANCE of strikes against him land — and only shows up on the trail
// after ROGUE_MIN_CHASE_DAYS of marching, then rarely each day after.
export const ROGUE_CHASE_DAYS = 60;
export const ROGUE_HIT_CHANCE = 0.25;
// No encounter rolls until the party has chased at least this long (~a month
// of travel before the first cornering is even possible).
export const ROGUE_MIN_CHASE_DAYS = 25;
// Per travel day once the minimum is met; ~12 more days on average to catch him.
export const ROGUE_ENCOUNTER_CHANCE = 0.08;

// Leveling. XP to reach the next level = LEVEL_BASE_XP × current level: 1000 to
// leave level 1, 2000 to leave level 2, and so on — a simple linear climb.
export const LEVEL_BASE_XP = 1000;
// Intelligence is learning aptitude: each point above XP_INT_FLOOR grants a
// per-battle XP bonus of XP_BONUS_PER_INT, applied to each survivor's share
// individually (a wits-7 hero earns +5%, wits-10 earns +20%).
export const XP_INT_FLOOR = 6;
export const XP_BONUS_PER_INT = 0.05;

// Spoken companion reactions (speech bubbles over the party figure).
export const REACTION_SHOW_MS = 1800; // how long a bubble lingers (matches the pop animation)
export const REACTION_GAP_MS = 450; // quiet beat between consecutive bubbles
export const REACTION_QUEUE_MAX = 3; // drop extras so chatter never piles up
export const REACTION_CHANCE = 0.6; // most events only sometimes draw a remark
export const REACTION_IDLE_MS = 30000; // idle this long on the map → a waiting line
export const REACTION_FOOD_LOW_DAYS = 4; // grumble about food at/under this many days
export const REACTION_CORRUPTION_1 = 60; // the bearer complains crossing these %
export const REACTION_CORRUPTION_2 = 80;
// Points the player distributes over Frodo's four stats at game start.
export const CREATION_POINTS = 10;
export const ZERO_BONUS: StatBonus = { strength: 0, defense: 0, intelligence: 0, luck: 0 };

// Battle. Base tick is 1.5× faster than before; the 1×/2×/4× speed control still
// divides this further.
export const BATTLE_TICK_MS = 367;
// Four sweep directions for the hit-stripe, indexed by BattleState.hitDir.
export const SWEEP_ANGLES = ["-45deg", "45deg", "135deg", "-135deg"];

// Races / combat affinities.
export const HOBBIT_IDS = new Set(["frodo", "sam", "merry", "pippin", "bilbo"]);
export const DWARF_IDS = new Set(["gimli"]);
// Lofty speakers (elves, wizards, Bombadil) — they greet in a grander register.
export const LOFTY_TALKERS = new Set([
  "elrond",
  "galadriel",
  "celeborn",
  "arwen",
  "cirdan",
  "galdor",
  "haldir",
  "thranduil",
  "gandalf",
  "bombadil",
  "saruman",
  "king_dead",
]);
// Elves who refuse to march with a dwarf in the party (Legolas excepted).
export const ELF_IDS = new Set([
  "elrond",
  "arwen",
  "galadriel",
  "celeborn",
  "haldir",
  "thranduil",
  "cirdan",
  "galdor",
]);
// Wraith/undead foes see the bearer even with the Ring on (no invisibility).
export const NAZGUL_NAME = "Назгул";
const WITCHKING_NAME = "Король-чародей";
export const SARUMAN_NAME = "Саруман";
export const WRAITH_FOES = new Set(["Умертвие", NAZGUL_NAME, WITCHKING_NAME]);
// The Ringwraiths are driven off at half strength instead of slain — at
// Weathertop and on the open road. Only in Minas Morgul, the seat of their
// power, do they stand and fight to the death (the battle sets `wraithsStand`).
export const FLEE_AT_HALF_FOES = new Set([NAZGUL_NAME, WITCHKING_NAME]);
// The Ringwraiths — Éowyn, no living man, strikes them a touch harder.
export const RINGWRAITH_FOES = new Set([NAZGUL_NAME, WITCHKING_NAME]);
export const EOWYN_NAZGUL_BONUS = 3;
// Haldir, marchwarden, lands heavier blows on orc-kin; Thranduil crits trolls
// far more often. Both are secondary-elf combat abilities.
export const HALDIR_ORC_BONUS = 3;
// The King of the Dead drains the living: a random share of the damage he lands
// on a non-undead foe returns to him as health (no leech from other undead).
export const KING_DEAD_LEECH_MIN = 0.3;
export const KING_DEAD_LEECH_MAX = 0.6;
export const TROLL_FOES = new Set(["Горный тролль", "Тролль Горгорота"]);
export const THRANDUIL_TROLL_CRIT_BONUS = 0.2;
// Orc-kin — targets of the elven arrows' bonus.
export const ORC_FOES = new Set(["Гоблин", "Орк-разведчик", "Орк", "Урук-хай"]);
// Shelob recoils from the Phial of Galadriel — her strength is halved.
export const SHELOB_NAME = "Шелоб";
// Barrow-wights — they stop assailing the party once Aragorn rouses the Dead.
export const WIGHT_NAME = "Умертвие";
const BALROG_NAME = "Балрог";
// Supernatural foes that pierce the Ring's invisibility (wraiths and the Balrog).
export const RING_PIERCING_FOES = new Set([...WRAITH_FOES, BALROG_NAME]);
// Only these beings can wound the Balrog.
export const BALROG_DAMAGERS = new Set(["gandalf", "bombadil", "saruman"]);
// Everyone can hit the Balrog now, but only these three land a serious blow —
// enough to have a chance one-on-one.
export const BALROG_DAMAGER_BONUS = 10;
// Beast-type foes (Grimbeorn hits them harder).
export const BEAST_MONSTERS = new Set([
  "Лис",
  "Крыса-переросток",
  "Волк",
  "Гигантский паук",
  "Варг",
  "Мумак",
]);

// Towns where provisions can be restocked.
export const FOOD_SUPPLY_LOCATION_IDS = new Set<number>([
  HOBBITON_ID,
  RIVENDELL_ID,
  EDORAS_ID,
  MINAS_TIRITH_ID,
  LOTHLORIEN_ID,
  ESGAROTH_ID,
]);
// Always available at these locations (no schedule in recruitment.json).
export const RECRUITS_BY_LOCATION: Record<number, string[]> = {
  [HOBBITON_ID]: ["sam"],
  [BUCKLAND_ID]: ["merry", "pippin"],
  [WOODLAND_REALM_ID]: ["thranduil"],
  [BEORN_ID]: ["grimbeorn"],
  [GREY_HAVENS_ID]: ["cirdan"],
  [RIVENDELL_ID]: ["elrond", "arwen", "bilbo"],
  [OLD_FOREST_ID]: ["bombadil"],
  [LOTHLORIEN_ID]: ["galadriel", "celeborn", "haldir"],
  [ISENGARD_ID]: ["saruman"],
  [EDORAS_ID]: ["theoden", "eowyn", "grima"],
  [MINAS_TIRITH_ID]: ["faramir", "denethor"],
};
// Characters who are only sometimes home; rolled once per visit.
export const RANDOM_PRESENCE: Record<string, number> = {
  bombadil: 1 / 5,
  grimbeorn: 1 / 2,
};
// The One Ring has no hold on these — they can never become its bearer.
export const NON_BEARERS = new Set<string>(["bombadil", "boromir", "saruman", "gollum", "king_dead", "treebeard"]);
// Bilbo only relents after much pestering — he gives in on this many tries.
// Reluctant recruits who only relent after this many pestering attempts.
export const RELUCTANT_RECRUIT_ATTEMPTS: Record<string, number> = {
  bilbo: 7,
  denethor: 5,
};

// No ship at the Grey Havens — Cirdan grants passage by sea there. The southern
// haven (Umbar) still hires out ships.
// Harbours — the whole class of seaside havens. A ship can be boarded at any of
// them, and they are the only coast a ship may put back ashore at (it's lost
// when it does). Boarding drops the figure onto the open water beside the haven.
export const HARBOR_IDS = new Set([
  GREY_HAVENS_ID,
  FORLOND_ID,
  HARLOND_ID,
  DOL_AMROTH_ID,
  PELARGIR_ID,
  CORSAIRS_CITY_ID,
  UMBAR_ID,
]);
export const TRANSPORT_BY_LOCATION: Record<number, TransportId> = {
  [CARN_DUM_ID]: "eagle",
  [BREE_ID]: "pony",
  [EDORAS_ID]: "horse",
  [GREY_HAVENS_ID]: "ship",
  [FORLOND_ID]: "ship",
  [HARLOND_ID]: "ship",
  [DOL_AMROTH_ID]: "ship",
  [PELARGIR_ID]: "ship",
  [CORSAIRS_CITY_ID]: "ship",
  [UMBAR_ID]: "ship",
};
// Preferred water cell beside a harbour (a hint; boarding falls back to scanning
// the harbour's neighbours for sea if this isn't water).
export const SHIP_BOARD_OFFSET: Record<number, { x: number; y: number }> = {
  [GREY_HAVENS_ID]: { x: -10, y: -10 }, // a cell up-and-left
  [FORLOND_ID]: { x: 10, y: 0 }, // a cell east
  [UMBAR_ID]: { x: 0, y: -10 }, // a cell north
};
// A ship isn't always in port — its presence is rolled each visit and each day
// waited (per harbour). Umbar's corsair haven is busiest, the Grey Havens less
// so, the rest rarer still — landing roughly between every couple of days and
// once a week.
export const SHIP_PRESENCE_CHANCE: Record<number, number> = {
  [UMBAR_ID]: 0.5,
  [CORSAIRS_CITY_ID]: 0.5,
  [GREY_HAVENS_ID]: 0.3,
  [DOL_AMROTH_ID]: 0.22,
  [PELARGIR_ID]: 0.2,
  [FORLOND_ID]: 0.16,
  [HARLOND_ID]: 0.16,
};
// Círdan the Shipwright doubles the party's pace at sea.
export const CIRDAN_SEA_SPEED = 2;
// Corsair raids at sea grow likelier the further south you sail — chance per day
// = MAX × (latitude fraction)^POWER. The steep power keeps them all but absent at
// the Grey Havens' latitude, ramping to a middling chance off Harad.
export const CORSAIR_SEA_MAX = 0.25;
export const CORSAIR_SEA_POWER = 3;
// Eagles of Manwë only happen to be at Carn Dûm on some visits, and tire of
// carrying you after this many days.
export const EAGLE_PRESENCE_CHANCE = 0.25;
export const EAGLE_STAY_DAYS = 30;

export const RECRUITMENT_PLACE_IDS: Record<string, number> = {
  hobbiton: HOBBITON_ID,
  bucklebury: BUCKLAND_ID,
  bree: BREE_ID,
  weathertop: WEATHERTOP_ID,
  rivendell: RIVENDELL_ID,
  grey_havens: GREY_HAVENS_ID,
  wood_elves: WOODLAND_REALM_ID,
  erebor: EREBOR_ID,
  minas_tirith: MINAS_TIRITH_ID,
};

// Terrain types indexed by id; id is the value stored in the precomputed grid.
export const TERRAIN_TYPES: TerrainType[] = [
  { name: "plain", cost: 1 },
  { name: "slow", cost: 1.5 },
  { name: "forest", cost: 1.5 },
  { name: "road", cost: 0.5 },
  { name: "mountain", cost: 4 }, // passable, but four times slower than plains
  { name: "water", cost: 2 },
  // The black-painted Mordor mountain wall: a hard barrier nothing crosses on
  // foot — only the Eagles fly over it.
  { name: "barrier", cost: 4, impassable: true },
];
export const TERRAIN = {
  plain: TERRAIN_TYPES[0],
  slow: TERRAIN_TYPES[1],
  forest: TERRAIN_TYPES[2],
  road: TERRAIN_TYPES[3],
  mountain: TERRAIN_TYPES[4],
  water: TERRAIN_TYPES[5],
  barrier: TERRAIN_TYPES[6],
};
// map.gif is an 8-color indexed image; every color maps to one terrain type.
export const TERRAIN_PALETTE: { rgb: [number, number, number]; id: number }[] = [
  { rgb: [255, 255, 255], id: 0 }, // white  -> plain (land/background)
  { rgb: [221, 154, 99], id: 1 }, //  tan    -> slow (hills)
  { rgb: [0, 205, 13], id: 2 }, //    green  -> forest
  { rgb: [255, 255, 0], id: 3 }, //   yellow -> road
  { rgb: [116, 48, 48], id: 4 }, //   brown  -> mountain
  { rgb: [48, 48, 209], id: 5 }, //   blue   -> water
  { rgb: [0, 0, 0], id: 6 }, //       black  -> barrier (Mordor wall)
];
