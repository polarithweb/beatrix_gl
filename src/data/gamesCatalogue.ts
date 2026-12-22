import gtaImg from '../assets/images/game_gta_urban_1794498289968.jpg';
import minecraftImg from '../assets/images/game_minecraft_cubes_1794498290205.jpg';
import tacticalImg from '../assets/images/game_tactical_shooter_1794498290719.jpg';
import fantasyImg from '../assets/images/game_fantasy_elden_1794498291075.jpg';
import battleRoyaleImg from '../assets/images/game_battle_royale_1794498471636.jpg';
import animeFantasyImg from '../assets/images/game_anime_fantasy_1794498486883.jpg';
import darkDungeonImg from '../assets/images/game_dark_dungeon_1794498501595.jpg';
import esportsArenaImg from '../assets/images/game_esports_arena_1794498515197.jpg';
import robloxImg from '../assets/images/roblox_metaverse_card_1794513255631.jpg';
import codImg from '../assets/images/cod_warzone_card_1794513257304.jpg';
import wowImg from '../assets/images/wow_azeroth_card_1794513257033.jpg';
import rocketLeagueImg from '../assets/images/rocket_league_card_1794513259191.jpg';
import apexLegendsImg from '../assets/images/apex_legends_card_1794513259663.jpg';
import osrsImg from '../assets/images/osrs_fantasy_card_1794513258478.jpg';
import clashClansImg from '../assets/images/clash_clans_card_1794513259035.jpg';
import bloxFruitsImg from '../assets/images/blox_fruits_card_1794513260878.jpg';
import fcStadiumImg from '../assets/images/fc_stadium_card_1794513261760.jpg';
import poe2Img from '../assets/images/poe2_relic_card_1794513261705.jpg';
import overwatchImg from '../assets/images/overwatch_hero_card_1794513261155.jpg';
import brawlStarsImg from '../assets/images/brawl_stars_card_1794513263154.jpg';
import { Game } from '../types';
import { GAME_LOGOS } from './gameLogos';

export interface ProminentGameCard {
  id: string;
  title: string;
  slug: string;
  badge: string;
  subtitle: string;
  imageUrl: string;
  categories: string;
  activeOffersCount: number;
}

export const TOP_20_PROMINENT_GAMES: ProminentGameCard[] = [
  {
    id: 'gta-5',
    title: 'Grand Theft Auto 5',
    slug: 'grand-theft-auto-5',
    badge: 'Trending Worldwide',
    subtitle: 'GTA Online cash drops, modded accounts, vehicles & properties',
    imageUrl: gtaImg,
    categories: 'Cash · Modded Accounts · Boosting · Vehicles',
    activeOffersCount: 1420,
  },
  {
    id: 'minecraft',
    title: 'Minecraft',
    slug: 'minecraft',
    badge: 'Community Favorite',
    subtitle: 'Hypixel SkyBlock coins, Java & Bedrock accounts, rare capes',
    imageUrl: minecraftImg,
    categories: 'Hypixel Coins · Capes · Accounts · Items',
    activeOffersCount: 980,
  },
  {
    id: 'counter-strike-2',
    title: 'Counter-Strike 2',
    slug: 'counter-strike-2',
    badge: 'Premier Competitive',
    subtitle: 'Rare knife skins, gloves, Prime status accounts & boosting',
    imageUrl: tacticalImg,
    categories: 'Knife Skins · Gloves · Prime Accounts · Rank Boosting',
    activeOffersCount: 2310,
  },
  {
    id: 'fortnite',
    title: 'Fortnite',
    slug: 'fortnite',
    badge: 'Battle Royale #1',
    subtitle: 'V-Bucks gifting, OG Renegade Raider accounts & Black Knight skins',
    imageUrl: battleRoyaleImg,
    categories: 'OG Accounts · V-Bucks · Exclusive Skins · Rank Boost',
    activeOffersCount: 1850,
  },
  {
    id: 'elden-ring',
    title: 'Elden Ring',
    slug: 'elden-ring',
    badge: 'GOTY Masterpiece',
    subtitle: 'Shadow of the Erdtree runes, max-upgraded weapons & talismans',
    imageUrl: fantasyImg,
    categories: 'Runes · Max Weapons · Boss Boosting · Items',
    activeOffersCount: 640,
  },
  {
    id: 'genshin-impact',
    title: 'Genshin Impact',
    slug: 'genshin-impact',
    badge: 'Global Hit Anime',
    subtitle: 'Genesis Crystals, C6 5-star character accounts & Primogems',
    imageUrl: animeFantasyImg,
    categories: 'Primogems · Starter Accounts · C6 Whales · Top Up',
    activeOffersCount: 1120,
  },
  {
    id: 'diablo-4',
    title: 'Diablo 4',
    slug: 'diablo-4',
    badge: 'Dark Fantasy ARPG',
    subtitle: 'Vessel of Hatred seasonal gold, Mythic Uniques & boss carries',
    imageUrl: darkDungeonImg,
    categories: 'Seasonal Gold · Mythic Uniques · Torment Carries · Gear',
    activeOffersCount: 890,
  },
  {
    id: 'roblox',
    title: 'Roblox',
    slug: 'roblox',
    badge: 'Global Metaverse',
    subtitle: 'Robux vouchers, limited items, Korblox accounts & collectibles',
    imageUrl: robloxImg,
    categories: 'Robux · Limited Items · Korblox · Headless',
    activeOffersCount: 3100,
  },
  {
    id: 'call-of-duty',
    title: 'Call of Duty',
    slug: 'call-of-duty',
    badge: 'Warzone & Modern Warfare',
    subtitle: 'COD Points, weapon camo mastery boosting & unlocked accounts',
    imageUrl: codImg,
    categories: 'Borealis Camos · Bot Lobbies · Accounts · CP Top Up',
    activeOffersCount: 760,
  },
  {
    id: 'world-of-warcraft',
    title: 'World of Warcraft',
    slug: 'world-of-warcraft',
    badge: 'The War Within',
    subtitle: 'Mythic+ carries, retail & classic gold, raid mounts & gear',
    imageUrl: wowImg,
    categories: 'Gold · Mythic+ Keystones · Raid Boost · Mounts',
    activeOffersCount: 1940,
  },
  {
    id: 'league-of-legends',
    title: 'League of Legends',
    slug: 'league-of-legends',
    badge: 'Esports Titan',
    subtitle: 'Unranked Level 30 Smurf accounts, RP gifting & ranked boosting',
    imageUrl: esportsArenaImg,
    categories: 'Smurf Accounts · RP Gifts · Elo Boost · High MMR',
    activeOffersCount: 2200,
  },
  {
    id: 'rocket-league',
    title: 'Rocket League',
    slug: 'rocket-league',
    badge: 'Vehicular Esports',
    subtitle: 'White Octane, Alpha Boost items, credits & Grand Champion boost',
    imageUrl: rocketLeagueImg,
    categories: 'Credits · Alpha Items · White Octane · Rank Boost',
    activeOffersCount: 450,
  },
  {
    id: 'apex-legends',
    title: 'Apex Legends',
    slug: 'apex-legends',
    badge: 'Fast Squad Shooter',
    subtitle: 'Heirloom shards, Predator rank boosting & 4K 20 bomb badges',
    imageUrl: apexLegendsImg,
    categories: 'Heirloom Accounts · Predator Boost · Badges · Coins',
    activeOffersCount: 820,
  },
  {
    id: 'old-school-runescape',
    title: 'Old School RuneScape',
    slug: 'old-school-runescape',
    badge: 'Legendary MMORPG',
    subtitle: 'OSRS Millions gold, twisted bow, max combat accounts & questing',
    imageUrl: osrsImg,
    categories: 'OSRS Gold · Twisted Bow · Max Accounts · Fire Cape',
    activeOffersCount: 1670,
  },
  {
    id: 'clash-of-clans',
    title: 'Clash of Clans',
    slug: 'clash-of-clans',
    badge: 'Base Strategy Classic',
    subtitle: 'Max Town Hall 16/17 accounts, gems, hero skins & CWL clans',
    imageUrl: clashClansImg,
    categories: 'Max TH16/TH17 · Level 20+ Clans · Gems · Skins',
    activeOffersCount: 530,
  },
  {
    id: 'blox-fruits',
    title: 'Blox Fruits',
    slug: 'blox-fruits',
    badge: 'Roblox Phenomenon',
    subtitle: 'Physical Kitsune, Dragon & Leopard fruits, godhuman accounts',
    imageUrl: bloxFruitsImg,
    categories: 'Permanent Fruits · Kitsune · Godhuman Accounts · Beli',
    activeOffersCount: 2840,
  },
  {
    id: 'ea-sports-fc',
    title: 'EA Sports FC',
    slug: 'ea-sports-fc',
    badge: 'Ultimate Team',
    subtitle: 'Ultimate Team coins, comfort trade, Weekend League qualification',
    imageUrl: fcStadiumImg,
    categories: 'FC Coins · Comfort Trade · Weekend League · Team Building',
    activeOffersCount: 1390,
  },
  {
    id: 'path-of-exile-2',
    title: 'Path of Exile 2',
    slug: 'path-of-exile-2',
    badge: 'Next-Gen ARPG',
    subtitle: 'Early access divine orbs, unique gear, campaign & mapping carries',
    imageUrl: poe2Img,
    categories: 'Divine Orbs · Chaos · Campaign Rush · Mapping Carries',
    activeOffersCount: 1040,
  },
  {
    id: 'overwatch',
    title: 'Overwatch',
    slug: 'overwatch',
    badge: 'Hero Shooter',
    subtitle: 'Top 500 accounts, Pink Mercy skins, mythic prisms & win boost',
    imageUrl: overwatchImg,
    categories: 'Pink Mercy · Top 500 · Mythic Prisms · Placement Boost',
    activeOffersCount: 410,
  },
  {
    id: 'brawl-stars',
    title: 'Brawl Stars',
    slug: 'brawl-stars',
    badge: 'Supercell Action',
    subtitle: 'High trophy accounts, hypercharge brawlers, gem top up & skins',
    imageUrl: brawlStarsImg,
    categories: 'Trophy Push · Hypercharge · Legendary Brawlers · Gems',
    activeOffersCount: 380,
  },
];

/**
 * Full game catalogue sourced from eldorado_games_catalogue_4c3fad1b.csv
 * expanded with the complete Grand Theft Auto series.
 */
export const RAW_CATALOGUE_TITLES: string[] = [
  '8 Ball Pool',
  '99 Nights in the Forest',
  'A Universal Time',
  'ABA',
  'Abyss',
  'Adopt Me',
  'AFK Journey',
  'Aion 2',
  'Aion Online',
  'Albion Online',
  'All Star Tower Defense X',
  'Anarchia SMP',
  'Aniimo',
  'Animal Crossing: New Horizons',
  'Anime Adventures',
  'Anime Apocalypse',
  'Anime Astral Simulator',
  'Anime Card Clash',
  'Anime Card Farm',
  'Anime Defenders',
  'Anime Dice',
  'Anime Dimensions Simulator',
  'Anime Eternal',
  'Anime Expeditions',
  'Anime Fighting Simulator: Endless',
  'Anime Last Stand',
  'Anime Origins',
  'Anime Squadron',
  'Anime Vanguards',
  'Anime Warriors 3',
  'Anime Zero',
  'Apex Legends',
  'Arc Raiders',
  'ArcheAge Chronicles',
  'Arena Breakout',
  'Arena Breakout: Infinite',
  'ARK: Survival Ascended',
  'Arknights',
  'Arknights: Endfield',
  'Attack on Titan Revolution',
  'Baddies',
  'Ball VS Ball',
  'Basketball Legends',
  'Battlefield',
  'Be a Lucky Block',
  'Bedwars',
  'Bee Swarm Simulator',
  'Bite by Night',
  'Black Desert Online',
  'Blade Ball',
  'Bleach: Brave Souls',
  'Bleach: Soul Resonance',
  'Blood Strike',
  'Bloodlines',
  'Blox Fruits',
  'BloxStrike',
  'Blue Lock: Rivals',
  'Borderlands 4',
  'Brawl Stars',
  'Break a Lucky Block',
  'Break and Steal an Egg',
  'Broken Blade',
  'Bubble Gum Simulator INFINITY',
  'Build a Ring Farm',
  'Build a Zoo',
  'Call of Duty',
  'Call of Duty Mobile',
  'Cameraman Tower Defense',
  'Captain Tsubasa: Dream Team',
  'Capybaras vs Plants',
  'Car Parking Multiplayer',
  'Case Paradise',
  'Catch And Tame',
  'Chaos Zero Nightmare',
  'Chicken SMP',
  'Clash of Clans',
  'Clash Royale',
  'Clover RPG',
  'Clover Time',
  'College Football',
  'Cookie Run: Kingdom',
  'Counter-Strike 2',
  'Creatures of Sonaria',
  'Da Hood',
  'Dark and Darker',
  'DarkOrbit',
  'DayZ',
  'Dead by Daylight',
  'Dead Rails',
  'Deadlock',
  'Death Ball',
  'Deep Fishing',
  'Deepwoken',
  'Defeat Anime RNG',
  'Delta Force',
  'Destiny 2',
  'Devil Hunter',
  'Dhub Hunting',
  'Diablo 2: Resurrected',
  'Diablo 4',
  'Diablo Immortal',
  'Disney Dreamlight Valley',
  'Dofus',
  'DonutSMP',
  'DOORS',
  'Dota 2',
  'Drag Drive Simulator',
  'Dragon Adventures',
  'Dragon Ball Legends',
  'Dragon Ball Z Dokkan Battle',
  'Driving Empire',
  'Dune: Awakening',
  'Dungeon Loot',
  'Dungeon Quest Reborn',
  'EA Sports FC',
  'EA Sports FC Mobile',
  'eFootball 2027',
  'Elden Ring',
  'Elder Scrolls Online',
  'Epic Seven',
  'Escape from Tarkov',
  'Escape Tsunami For Brainrots',
  'Etheria: Restart',
  'Evade',
  'EVE Echoes',
  'EVE Online',
  'Evomon',
  'Fallout 76',
  'Farever',
  'Fate/Grand Order',
  'Fight in a School',
  'Final Fantasy XI',
  'Final Fantasy XIV',
  'Fisch',
  'Fish an Anime RNG',
  'Fish It!',
  'Fix It Up',
  'Flee the Facility',
  'Fortnite',
  'Forza Horizon 5',
  'Forza Horizon 6',
  'Free Fire',
  'Gakuran',
  'Garden Tower Defense',
  'Garena Free Fire',
  'Genshin Impact',
  'Girls Frontline 2: Exilium',
  'Goddess of Victory: Nikke',
  'Grand Blue',
  'Grand Piece Online',
  'Grand Theft Auto',
  'Grand Theft Auto 2',
  'Grand Theft Auto 5',
  'Grand Theft Auto Advance',
  'Grand Theft Auto III',
  'Grand Theft Auto IV',
  'Grand Theft Auto IV: The Lost and Damned',
  'Grand Theft Auto Online',
  'Grand Theft Auto VI',
  'Grand Theft Auto: Chinatown Wars',
  'Grand Theft Auto: Episodes from Liberty City',
  'Grand Theft Auto: Liberty City Stories',
  'Grand Theft Auto: London 1961',
  'Grand Theft Auto: London 1969',
  'Grand Theft Auto: San Andreas',
  'Grand Theft Auto: The Ballad of Gay Tony',
  'Grand Theft Auto: The Trilogy - The Definitive Edition',
  'Grand Theft Auto: Vice City',
  'Grand Theft Auto: Vice City Stories',
  'Greedy Growers',
  'Greenville',
  'Grow a Garden',
  'Grow a Garden 2',
  'Growtopia',
  'Guild Wars 2',
  'Halloween: The Game',
  'Hay Day',
  'Haze Seas',
  'Hearthstone',
  'hololive Dreams',
  'Honkai Impact 3rd',
  'Honkai: Star Rail',
  'Honor of Kings',
  'HugoSMP',
  'Huss Valley',
  'Hypershot',
  'Hytale',
  'Identity V',
  'Ink Game',
  'InPvP',
  'Iron Soul: Dungeon',
  'Jailbreak',
  'Jujutsu Infinite',
  'Jujutsu Kaisen Phantom Parade',
  'Jujutsu: Zero',
  'Kaiju No. 8',
  'KAIZEN',
  'Kick a Lucky Block',
  'King Legacy',
  'Kingshot',
  'Knife Duels',
  'Knight Online',
  'Knockout',
  'Last Epoch',
  'Last Island of Survival',
  'Last War: Survival',
  'League of Legends',
  'League of Legends: Wild Rift',
  'Legacy Piece',
  'Lords Mobile',
  'Lost Ark',
  'Lumber Tycoon 2',
  'Madden NFL',
  'MapleStory',
  'Marvel Contest of Champions',
  'Marvel Rivals',
  'Metin2',
  'Miliastra Wonderland',
  'Mine a Mountain',
  'Minecraft',
  'Mini War',
  'Mistfall Hunter',
  'MLB: The Show',
  'Mobile Legends',
  'Monopoly GO',
  'Monster Hunter Now',
  'Monster Strike',
  'Mortal Kombat Mobile',
  'Mortal Online 2',
  'Murder Duels',
  'Murder Mystery 2',
  'Murderers VS Sheriffs DUELS',
  'Muscle Legends',
  'My Anime Mine',
  'Neverness to Everness',
  'New World',
  'Noob Tower Defense',
  'Old School RuneScape',
  'Old School RuneScape Hardcore Worlds',
  'One Piece Bounty Rush',
  'One Piece Treasure Cruise',
  'Origin',
  'Overwatch',
  'Path of Exile',
  'Path of Exile 2',
  'Peroxide',
  'Pet Simulator 99',
  'Pets Go',
  'Pixel Lineage',
  'Pixel Worlds',
  'Plants vs Brainrots',
  'PlayerUnknown\'s Battlegrounds',
  'Point Blank',
  'Pokemon GO',
  'Pokemon Legends: Z-A',
  'Pokemon TCG Pocket',
  'Practical Basketball',
  'Project SEKAI',
  'PUBG',
  'PUBG Mobile',
  'Raid: Shadow Legends',
  'Rainbow Six Siege X',
  'Rapy SMP',
  'Re:Rangers X',
  'Ride A Pet',
  'Rise of Kingdoms',
  'Rise Online',
  'Roblox',
  'Roblox Rivals',
  'Rocket League',
  'Roll a Fisherman',
  'Roll Anime to Fight',
  'Royale High',
  'Royale Online',
  'Run a Restaurant',
  'RuneScape 3',
  'Rust',
  'Sailor Piece',
  'San Diego Border Roleplay',
  'SD Gundam G Generation ETERNAL',
  'Sea of Thieves',
  'Seven Knights Re:BIRTH',
  'Shindo Life',
  'Silkroad Online Türkiye',
  'Sky: Children of the Light',
  'Slayers 2',
  'Slime RNG',
  'Slop Tower Defense',
  'Sniper Arena',
  'Sniper Duels',
  'Sol\'s RNG',
  'Sorcerer Tower Defense',
  'Space Engineers',
  'Spin a Baddie',
  'Spin a Soccer Card',
  'SpiritVale',
  'SpongeBob Tower Defense',
  'Standoff 2',
  'Star Citizen',
  'Steal a Brainrot',
  'Steal an Egg',
  'Storage Hunters',
  'Street Life Remastered',
  'Summon Heroes',
  'Summoners War',
  'Super Sus',
  'Survive Lava for Brainrots',
  'Swing Obby for Brainrots',
  'SWTOR',
  'Tap Simulator REBORN',
  'Team Fortress 2',
  'Teamfight Tactics',
  'Temtem',
  'The Division 2',
  'The Finals',
  'The First Descendant',
  'The Forge',
  'The Quinfall',
  'The Seven Deadly Sins',
  'The Seven Deadly Sins Origin',
  'Throne and Liberty',
  'Throw Food For Animals',
  'Tibia',
  'Toilet Tower Defense',
  'Torchlight: Infinite',
  'Tower Defense Simulator',
  'Tower of Fantasy',
  'Trove',
  'TYPE://SOUL',
  'Uma Musume Pretty Derby',
  'Universal Tower Defense',
  'Valorant',
  'Volleyball Legends',
  'VV: Ultimatum',
  'War Thunder',
  'WARDOGS',
  'Warframe',
  'Wartune Ultra',
  'Watcher of Realms',
  'Welcome to Bloxburg',
  'Where Winds Meet',
  'Whiteout Survival',
  'Wizard Alchemy',
  'WolfTeam',
  'World of Tanks',
  'World of Warcraft',
  'World of Warcraft Classic',
  'World of Warcraft Forever',
  'World of Warcraft Mists of Pandaria',
  'World of Warships',
  'Wuthering Waves',
  'Yalla Ludo',
  'Yo-kai Watch: Wibble Wobble',
  'Yu-Gi-Oh! Master Duel',
  'Zenless Zone Zero',
  'ZEPETO',
  'Zula',
];

function titleToSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Builds the full Game array for the complete marketplace catalogue.
 * Used for search suggestions, seller/admin game selection, and dynamic /game/:slug routing.
 */
export const DEFAULT_GAMES_CATALOGUE: Game[] = RAW_CATALOGUE_TITLES.map((title, index) => {
  const slug = titleToSlug(title) || `game-${index}`;

  return {
    id: `cat_${slug}`,
    title,
    slug,
    iconUrl: GAME_LOGOS[slug] || '',
    bannerUrl: '',
    featured: false,
    categoryIds: [],
  };
});

/**
 * Curated map of popular alternate names, acronyms, Roman/Arabic numeral variants,
 * and community nicknames mapped by game slug.
 */
export const GAME_SEARCH_ALIASES: Record<string, string[]> = {
  minecraft: [
    'mc',
    'mcpe',
    'mcbe',
    'minecraft pe',
    'minecraft pocket edition',
    'minecraft bedrock',
    'minecraft java',
    'hypixel',
    'hypixel skyblock',
    'mine craft',
  ],
  'grand-theft-auto-5': [
    'gta 5',
    'gta v',
    'gtav',
    'gta5',
    'grand theft auto v',
    'gta five',
    'grand theft auto five',
    'gta 5 online',
    'gta v online',
  ],
  'grand-theft-auto-online': [
    'gta online',
    'gtao',
    'gta o',
    'gta 5 online',
    'gta v online',
  ],
  'grand-theft-auto-vi': [
    'gta 6',
    'gta vi',
    'gtavi',
    'gta6',
    'grand theft auto 6',
    'gta six',
  ],
  'grand-theft-auto-iv': [
    'gta 4',
    'gta iv',
    'gta4',
    'gtaiv',
    'grand theft auto 4',
  ],
  'grand-theft-auto-iv-the-lost-and-damned': [
    'gta tlad',
    'tlad',
    'gta 4 lost and damned',
    'lost and damned',
  ],
  'grand-theft-auto-the-ballad-of-gay-tony': [
    'gta tbogt',
    'tbogt',
    'ballad of gay tony',
    'gta 4 ballad of gay tony',
  ],
  'grand-theft-auto-episodes-from-liberty-city': [
    'gta eflc',
    'eflc',
    'episodes from liberty city',
  ],
  'grand-theft-auto-iii': [
    'gta 3',
    'gta iii',
    'gta3',
    'gtaiii',
    'grand theft auto 3',
  ],
  'grand-theft-auto-2': ['gta 2', 'gta ii', 'gta2', 'grand theft auto ii'],
  'grand-theft-auto': ['gta 1', 'gta i', 'gta1', 'original gta'],
  'grand-theft-auto-san-andreas': [
    'gta sa',
    'gtasa',
    'san andreas',
    'gta san andreas',
    'cj',
  ],
  'grand-theft-auto-vice-city': ['gta vc', 'gtavc', 'vice city', 'gta vice city'],
  'grand-theft-auto-vice-city-stories': ['gta vcs', 'gtavcs', 'vice city stories'],
  'grand-theft-auto-liberty-city-stories': ['gta lcs', 'gtalcs', 'liberty city stories'],
  'grand-theft-auto-chinatown-wars': ['gta ctw', 'chinatown wars', 'gta chinatown'],
  'grand-theft-auto-the-trilogy-the-definitive-edition': [
    'gta trilogy',
    'gta definitive edition',
  ],
  'grand-theft-auto-advance': ['gta advance', 'gba gta'],
  'grand-theft-auto-london-1969': ['gta london 1969', 'gta london'],
  'grand-theft-auto-london-1961': ['gta london 1961'],
  'counter-strike-2': [
    'cs2',
    'cs 2',
    'csgo',
    'cs:go',
    'cs go',
    'counter strike',
    'counter strike 2',
    'counter-strike global offensive',
  ],
  fortnite: ['fn', 'fnbr', 'fortnite battle royale', 'vbucks', 'v-bucks'],
  'elden-ring': ['er', 'shadow of the erdtree', 'sote'],
  'genshin-impact': ['gi', 'genshin', 'primogems'],
  'diablo-4': ['d4', 'diablo iv', 'vessel of hatred'],
  'diablo-2-resurrected': ['d2r', 'd2', 'diablo ii', 'diablo 2'],
  'diablo-immortal': ['di', 'diablo mobile'],
  roblox: ['rbx', 'robux', 'rblx'],
  'call-of-duty': ['cod', 'mw3', 'mw2', 'bo6', 'black ops 6', 'warzone', 'wz', 'modern warfare'],
  'call-of-duty-mobile': ['codm', 'cod mobile'],
  'world-of-warcraft': ['wow', 'wow retail', 'the war within', 'tww', 'dragonflight'],
  'world-of-warcraft-classic': ['wow classic', 'vanilla wow', 'sod', 'season of discovery'],
  'world-of-warcraft-mists-of-pandaria': ['wow mop', 'mop classic', 'mists of pandaria'],
  'league-of-legends': ['lol', 'league', 'riot'],
  'league-of-legends-wild-rift': ['wr', 'wild rift', 'lol mobile', 'lol wr'],
  'rocket-league': ['rl', 'rocket'],
  'apex-legends': ['apex'],
  'old-school-runescape': ['osrs', 'rs07', '2007scape', 'runescape old school', 'osrs gold'],
  'runescape-3': ['rs3', 'runescape'],
  'clash-of-clans': ['coc', 'clash'],
  'clash-royale': ['cr'],
  'blox-fruits': ['bf', 'blox fruit', 'roblox blox fruits'],
  'ea-sports-fc': ['fc 25', 'fc25', 'fc 26', 'fc26', 'eafc', 'fifa', 'fifa 25', 'fut', 'ultimate team'],
  'ea-sports-fc-mobile': ['fc mobile', 'fifa mobile', 'fcm'],
  'path-of-exile': ['poe', 'poe1', 'poe 1'],
  'path-of-exile-2': ['poe2', 'poe 2', 'path of exile ii'],
  overwatch: ['ow', 'ow2', 'overwatch 2'],
  'brawl-stars': ['bs', 'brawl'],
  pubg: ['pubg pc', 'battlegrounds', 'playerunknowns battlegrounds'],
  'playerunknowns-battlegrounds': ['pubg', 'battlegrounds'],
  'pubg-mobile': ['pubgm', 'bgmi', 'battlegrounds mobile india', 'uc'],
  'free-fire': ['ff', 'freefire', 'garena ff'],
  'garena-free-fire': ['ff', 'freefire', 'free fire max', 'ff max'],
  'mobile-legends': ['ml', 'mlbb', 'mobile legends bang bang'],
  'honkai-star-rail': ['hsr', 'star rail'],
  'honkai-impact-3rd': ['hi3', 'honkai 3rd'],
  'zenless-zone-zero': ['zzz', 'zenless'],
  'wuthering-waves': ['wuwa', 'ww'],
  'escape-from-tarkov': ['eft', 'tarkov'],
  'dead-by-daylight': ['dbd'],
  'rainbow-six-siege-x': ['r6', 'r6s', 'rainbow six', 'rainbow 6', 'siege'],
  'final-fantasy-xiv': ['ff14', 'ffxiv', 'final fantasy 14'],
  'final-fantasy-xi': ['ff11', 'ffxi', 'final fantasy 11'],
  'elder-scrolls-online': ['eso', 'teso'],
  'guild-wars-2': ['gw2'],
  'black-desert-online': ['bdo', 'black desert'],
  'team-fortress-2': ['tf2'],
  'teamfight-tactics': ['tft'],
  'dota-2': ['dota', 'dota2'],
  'animal-crossing-new-horizons': ['acnh', 'animal crossing'],
  'ark-survival-ascended': ['asa', 'ark', 'ark survival'],
  'monster-hunter-now': ['mhn', 'mh now'],
  'marvel-contest-of-champions': ['mcoc'],
  'marvel-rivals': ['mr', 'rivals'],
  'raid-shadow-legends': ['rsl', 'raid'],
  'rise-of-kingdoms': ['rok'],
  'Goddess of Victory: Nikke': ['nikke'],
  'goddess-of-victory-nikke': ['nikke'],
  'fate-grand-order': ['fgo'],
  'dragon-ball-legends': ['dbl', 'db legends'],
  'dragon-ball-z-dokkan-battle': ['dokkan', 'dbz dokkan'],
  'one-piece-bounty-rush': ['opbr'],
  'one-piece-treasure-cruise': ['optc'],
  'pokemon-go': ['pogo', 'poke go'],
  'pokemon-tcg-pocket': ['ptcgp', 'pokemon pocket', 'tcg pocket'],
  'pokemon-legends-z-a': ['plza', 'pokemon za', 'legends za'],
  'yu-gi-oh-master-duel': ['md', 'yugioh', 'master duel'],
  'cookie-run-kingdom': ['crk'],
  'seven-deadly-sins': ['7ds', 'sds'],
  'the-seven-deadly-sins': ['7ds', '7dsgc', 'grand cross'],
  'throne-and-liberty': ['tl', 'tnl'],
  'the-division-2': ['td2', 'division 2'],
  'the-first-descendant': ['tfd'],
  'forza-horizon-5': ['fh5', 'forza 5'],
  'forza-horizon-6': ['fh6', 'forza 6'],
  'sea-of-thieves': ['sot'],
  'star-citizen': ['sc'],
  'war-thunder': ['wt'],
  'world-of-tanks': ['wot'],
  'world-of-warships': ['wows'],
  'murder-mystery-2': ['mm2', 'roblox mm2'],
  'pet-simulator-99': ['ps99', 'pet sim 99'],
  'adopt-me': ['adm', 'roblox adopt me'],
  'tower-defense-simulator': ['tds'],
  'toilet-tower-defense': ['ttd'],
  'all-star-tower-defense-x': ['astd', 'astdx'],
  'anime-vanguards': ['av'],
  'anime-defenders': ['ad'],
  'anime-last-stand': ['als'],
  'anime-adventures': ['aa'],
  'a-universal-time': ['aut'],
  'grand-piece-online': ['gpo'],
  'king-legacy': ['kl'],
  'welcome-to-bloxburg': ['bloxburg'],
  'bee-swarm-simulator': ['bss'],
  'car-parking-multipayer': ['cpm'],
  'car-parking-multiplayer': ['cpm'],
  'efootball-2027': ['pes', 'efootball'],
  swtor: ['star wars the old republic', 'old republic'],
  'valorant': ['val', 'valo', 'vp'],
};

const ROMAN_TO_ARABIC: Record<string, string> = {
  i: '1',
  ii: '2',
  iii: '3',
  iv: '4',
  v: '5',
  vi: '6',
  vii: '7',
  viii: '8',
  ix: '9',
  x: '10',
  xi: '11',
  xii: '12',
  xiii: '13',
  xiv: '14',
  xv: '15',
  xvi: '16',
};

const ARABIC_TO_ROMAN: Record<string, string> = Object.entries(ROMAN_TO_ARABIC).reduce(
  (acc, [roman, arabic]) => {
    acc[arabic] = roman;
    return acc;
  },
  {} as Record<string, string>
);

function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Generates all normalized searchable strings (title, slug, automatic initials/acronyms,
 * Roman/Arabic numeral swaps, and curated aliases) for a game.
 */
export function getGameSearchTerms(game: Pick<Game, 'title' | 'slug'>): string[] {
  const normTitle = normalizeSearchText(game.title);
  const normSlug = normalizeSearchText(game.slug);
  const terms = new Set<string>([normTitle, normSlug, normTitle.replace(/\s+/g, '')]);

  // Automatic acronym from words (e.g., "Grand Theft Auto 5" -> "gta5", "gta 5")
  const stopWords = new Set(['of', 'the', 'and', 'in', 'to', 'for', 'a', 'an', 'vs']);
  const words = normTitle.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    const allInitials = words.map((w) => (/^\d+$/.test(w) ? w : w[0])).join('');
    if (allInitials.length >= 2) terms.add(allInitials);

    const majorInitials = words
      .filter((w) => !stopWords.has(w))
      .map((w) => (/^\d+$/.test(w) ? w : w[0]))
      .join('');
    if (majorInitials.length >= 2) terms.add(majorInitials);
  }

  // Roman <-> Arabic numeral variants (e.g., "5" <-> "v", "4" <-> "iv", "14" <-> "xiv")
  const swappedToRoman = words.map((w) => ARABIC_TO_ROMAN[w] || w).join(' ');
  const swappedToArabic = words.map((w) => ROMAN_TO_ARABIC[w] || w).join(' ');
  terms.add(swappedToRoman);
  terms.add(swappedToArabic);
  terms.add(swappedToRoman.replace(/\s+/g, ''));
  terms.add(swappedToArabic.replace(/\s+/g, ''));

  // "Grand Theft Auto ..." automatic "gta ..." expansion
  if (normTitle.startsWith('grand theft auto')) {
    const suffix = normTitle.replace(/^grand theft auto\s*/, '').trim();
    if (suffix) {
      terms.add(`gta ${suffix}`);
      terms.add(`gta${suffix.replace(/\s+/g, '')}`);
      const suffixRoman = suffix
        .split(/\s+/)
        .map((w) => ARABIC_TO_ROMAN[w] || w)
        .join(' ');
      const suffixArabic = suffix
        .split(/\s+/)
        .map((w) => ROMAN_TO_ARABIC[w] || w)
        .join(' ');
      terms.add(`gta ${suffixRoman}`);
      terms.add(`gta${suffixRoman.replace(/\s+/g, '')}`);
      terms.add(`gta ${suffixArabic}`);
      terms.add(`gta${suffixArabic.replace(/\s+/g, '')}`);
    } else {
      terms.add('gta');
    }
  }

  // Curated aliases by slug
  const curated = GAME_SEARCH_ALIASES[game.slug.toLowerCase()] || [];
  for (const alias of curated) {
    const normAlias = normalizeSearchText(alias);
    if (normAlias) {
      terms.add(normAlias);
      terms.add(normAlias.replace(/\s+/g, ''));
    }
  }

  return Array.from(terms);
}

/**
 * Returns a relevance score (> 0 if matching, 0 if not matching).
 * Higher score means closer match (exact alias/title > prefix > substring/token match).
 */
export function scoreGameSearchMatch(game: Pick<Game, 'title' | 'slug'>, rawQuery: string): number {
  const normQuery = normalizeSearchText(rawQuery);
  if (!normQuery) return 1;
  const compactQuery = normQuery.replace(/\s+/g, '');

  const normTitle = normalizeSearchText(game.title);
  const compactTitle = normTitle.replace(/\s+/g, '');

  if (normTitle === normQuery || compactTitle === compactQuery) return 100;
  if (normTitle.startsWith(normQuery) || compactTitle.startsWith(compactQuery)) return 90;

  const terms = getGameSearchTerms(game);
  for (const term of terms) {
    if (term === normQuery || term === compactQuery) return 85;
  }
  for (const term of terms) {
    if (term.startsWith(normQuery) || term.startsWith(compactQuery)) return 75;
  }
  if (normTitle.includes(normQuery) || compactTitle.includes(compactQuery)) return 65;

  for (const term of terms) {
    if (term.includes(normQuery) || term.includes(compactQuery)) return 55;
  }

  // Multi-word token check across combined terms
  const queryTokens = normQuery.split(/\s+/).filter(Boolean);
  if (queryTokens.length > 1) {
    const allTermsJoined = terms.join(' ');
    if (queryTokens.every((tok) => allTermsJoined.includes(tok))) {
      return 45;
    }
  }

  return 0;
}

export function matchesGameQuery(game: Pick<Game, 'title' | 'slug'>, rawQuery: string): boolean {
  return scoreGameSearchMatch(game, rawQuery) > 0;
}

