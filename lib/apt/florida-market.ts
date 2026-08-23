/** Statewide Florida pull. DataForSEO, 23 Aug 2026. Does not replace the Coconut Creek canon in scorecard.ts. */

export const floridaCollectedAt = "2026-08-23T08:08:00Z";

export const floridaSource =
  "DataForSEO Google Ads search volume (US 2840 + Florida,United States) + Labs keyword difficulty + Google Maps SERP by city name.";

export type VolumeRow = {
  keyword: string;
  us: number | null;
  florida: number | null;
  difficulty: number | null;
  lane: "pathway" | "rec" | "cage" | "club" | "performance" | "speed" | "category" | "apt";
  note: string;
};

export const floridaVolumes: VolumeRow[] = [
  {
    keyword: "img academy",
    us: 135000,
    florida: 40500,
    difficulty: null,
    lane: "pathway",
    note: "Bradenton boarding brand. Statewide fantasy door. Not after-practice U12 demand.",
  },
  {
    keyword: "i9 sports",
    us: 135000,
    florida: 14800,
    difficulty: null,
    lane: "rec",
    note: "Saturday rec league. Non-ICP for a soccer speed gym.",
  },
  {
    keyword: "soccer shots",
    us: 40500,
    florida: 2900,
    difficulty: null,
    lane: "rec",
    note: "Toddler / rec franchise. Non-ICP.",
  },
  {
    keyword: "d1 training",
    us: 33100,
    florida: 4400,
    difficulty: 22,
    lane: "performance",
    note: "National performance franchise. Florida already has a dozen-plus doors.",
  },
  {
    keyword: "indoor soccer",
    us: 27100,
    florida: 1900,
    difficulty: 29,
    lane: "cage",
    note: "Cage / 5v5 category. Soccer 5 lives here.",
  },
  {
    keyword: "soccer 5",
    us: 2900,
    florida: 1600,
    difficulty: 20,
    lane: "cage",
    note: "Florida is more than half of national Soccer 5 demand.",
  },
  {
    keyword: "soccer 5 coconut creek",
    us: 1600,
    florida: 1600,
    difficulty: null,
    lane: "cage",
    note: "The Coconut Creek cage IS the Florida Soccer 5 query. Same 1,600 in both geos.",
  },
  {
    keyword: "soccer 5 palm beach",
    us: 1000,
    florida: null,
    difficulty: null,
    lane: "cage",
    note: "John Prince Park cage. Second Soccer 5 branded door in the state.",
  },
  {
    keyword: "soccer 5 kendall",
    us: 880,
    florida: null,
    difficulty: null,
    lane: "cage",
    note: "Third Soccer 5 branded door. Maps also shows Tropical Park, Hialeah, Medley, Brian Piccolo.",
  },
  {
    keyword: "weston fc",
    us: 1900,
    florida: 1300,
    difficulty: null,
    lane: "club",
    note: "Club west of I-75. Parents type the jersey.",
  },
  {
    keyword: "inter miami academy",
    us: 1300,
    florida: 590,
    difficulty: 2,
    lane: "pathway",
    note: "MLS pathway. 4.5 / 825 at the Fort Lauderdale training center.",
  },
  {
    keyword: "orlando city academy",
    us: 1000,
    florida: 720,
    difficulty: null,
    lane: "pathway",
    note: "MLS youth door in Central Florida.",
  },
  {
    keyword: "5 star soccer academy",
    us: 1300,
    florida: null,
    difficulty: null,
    lane: "club",
    note: "Named academy brand (related-keyword pull).",
  },
  {
    keyword: "house of athlete",
    us: 720,
    florida: 480,
    difficulty: 13,
    lane: "performance",
    note: "Mostly a Florida brand. Did not win these city Maps packs.",
  },
  {
    keyword: "d1 training coral springs",
    us: 590,
    florida: 590,
    difficulty: null,
    lane: "performance",
    note: "The D1 door on APT’s corridor.",
  },
  {
    keyword: "d1 training orlando",
    us: 480,
    florida: 480,
    difficulty: null,
    lane: "performance",
    note: "Lake Mary / Winter Garden. Proves the franchise works outside Broward.",
  },
  {
    keyword: "south florida football academy",
    us: 590,
    florida: 480,
    difficulty: null,
    lane: "club",
    note: "Named academy beating APT on search volume.",
  },
  {
    keyword: "psg academy florida",
    us: 590,
    florida: null,
    difficulty: null,
    lane: "pathway",
    note: "European import. Wins Miami soccer-academy and soccer-speed packs.",
  },
  {
    keyword: "florida elite soccer",
    us: 480,
    florida: 480,
    difficulty: null,
    lane: "club",
    note: "Statewide club brand.",
  },
  {
    keyword: "florida rush",
    us: 480,
    florida: 390,
    difficulty: null,
    lane: "club",
    note: "Rush network. Fort Lauderdale Rush FC leads the FTL academy pack.",
  },
  {
    keyword: "parkland soccer",
    us: 720,
    florida: 390,
    difficulty: null,
    lane: "club",
    note: "Town + soccer. APT is not in that pack.",
  },
  {
    keyword: "raptors soccer academy",
    us: 320,
    florida: 320,
    difficulty: null,
    lane: "club",
    note: "#1 Coconut Creek youth-soccer pack. Also #2–3 in Fort Lauderdale academy.",
  },
  {
    keyword: "my speed trainer",
    us: 140,
    florida: 140,
    difficulty: null,
    lane: "speed",
    note: "Same industrial park as APT. Already took the word speed.",
  },
  {
    keyword: "bommarito performance",
    us: 210,
    florida: 170,
    difficulty: null,
    lane: "performance",
    note: "Combine / NFL door. Not U12 club-parent demand.",
  },
  {
    keyword: "coral springs soccer academy",
    us: 170,
    florida: 170,
    difficulty: 13,
    lane: "club",
    note: "CSSA owns Coral Springs academy intent.",
  },
  {
    keyword: "toca football",
    us: 8100,
    florida: 110,
    difficulty: null,
    lane: "cage",
    note: "National cage brand. Thin Florida branded volume.",
  },
  {
    keyword: "athletes performance training",
    us: 880,
    florida: null,
    difficulty: 12,
    lane: "apt",
    note: "Polluted by EXOS / national Athletes’ Performance. Not APT demand.",
  },
  {
    keyword: "aptspeed",
    us: 0,
    florida: 0,
    difficulty: null,
    lane: "apt",
    note: "Zero in US and Florida. The domain is not a word in anyone’s head.",
  },
  {
    keyword: "south florida speed school",
    us: null,
    florida: null,
    difficulty: null,
    lane: "speed",
    note: "No Google Ads volume recorded. Still #2–3 on the Coconut Creek / Boca speed pack.",
  },
];

export const floridaCategory: VolumeRow[] = [
  {
    keyword: "soccer training",
    us: 8100,
    florida: 390,
    difficulty: null,
    lane: "category",
    note: "Generic. Taken by clubs and cages.",
  },
  {
    keyword: "soccer academy",
    us: 6600,
    florida: 720,
    difficulty: 31,
    lane: "category",
    note: "The word academy is taken in every Florida metro we pulled.",
  },
  {
    keyword: "speed and agility training near me",
    us: 2900,
    florida: null,
    difficulty: 0,
    lane: "category",
    note: "Open nationally. Local packs are owned by D1 and independent speed gyms.",
  },
  {
    keyword: "speed and agility training",
    us: 2400,
    florida: 110,
    difficulty: 0,
    lane: "category",
    note: "KD 0. Florida-state volume is thin; the fight is local Maps.",
  },
  {
    keyword: "sports performance training",
    us: 2400,
    florida: 210,
    difficulty: 6,
    lane: "category",
    note: "D1’s category. APT is not the word.",
  },
  {
    keyword: "youth soccer training",
    us: 1300,
    florida: 70,
    difficulty: 10,
    lane: "category",
    note: "US 1,300. Florida-state 70. Coconut Creek geo was 10. Clubs own the pack.",
  },
  {
    keyword: "soccer academy miami",
    us: 1900,
    florida: null,
    difficulty: 0,
    lane: "category",
    note: "Miami already has a named academy query.",
  },
  {
    keyword: "soccer speed training",
    us: 260,
    florida: 10,
    difficulty: 0,
    lane: "category",
    note: "Open. KD 0. APT is #4 for this phrase in Fort Lauderdale.",
  },
  {
    keyword: "soccer camp florida",
    us: 110,
    florida: null,
    difficulty: 4,
    lane: "category",
    note: "Seasonal. Not the category to own.",
  },
];

export type PackLeader = {
  rank: number;
  title: string;
  rating: string;
  address: string;
};

export type MetroPack = {
  metro: string;
  query: string;
  aptRank: number | null;
  leaders: PackLeader[];
};

/** City-name Maps, 23 Aug 2026. Coconut Creek corridor stays in scorecard.ts. */
export const floridaPacks: MetroPack[] = [
  {
    metro: "Miami",
    query: "soccer academy",
    aptRank: null,
    leaders: [
      { rank: 1, title: "Miami soccer academy", rating: "5/41", address: "799 SW 3rd St" },
      { rank: 2, title: "Paris Saint-Germain Academy Miami", rating: "4.4/82", address: "1101 Brickell Ave" },
      { rank: 3, title: "Miami Soccer Academy", rating: "5/1", address: "851 NE 1st Ave" },
      { rank: 4, title: "Barcelona Athletic Academy", rating: "5/1", address: "80 SW 8th St" },
      { rank: 5, title: "FC Miami City", rating: "4.6/20", address: "1101 Brickell Ave" },
    ],
  },
  {
    metro: "Miami",
    query: "soccer speed training",
    aptRank: 11,
    leaders: [
      { rank: 1, title: "Paris Saint-Germain Academy Miami", rating: "4.4/82", address: "1101 Brickell Ave" },
      { rank: 2, title: "Sportunity Soccer Academy", rating: "5/233", address: "571 NW 73rd St" },
      { rank: 3, title: "Select Generation", rating: "5/65", address: "55 NW 29th St" },
      { rank: 4, title: "Modern Elite Training", rating: "5/178", address: "6944 NW 50th St" },
    ],
  },
  {
    metro: "Miami",
    query: "speed and agility training",
    aptRank: null,
    leaders: [
      { rank: 1, title: "Athletics: Sports and Performance", rating: "5/31", address: "6350 NE 4th Ave" },
      { rank: 2, title: "Victory Proformance", rating: "5/96", address: "4280 SW 73rd Ave" },
      { rank: 3, title: "Old Bull Athletics", rating: "5/148", address: "Coral Gables" },
      { rank: 4, title: "Elite U Sports Performance", rating: "4.7/64", address: "8854 SW 129th St" },
    ],
  },
  {
    metro: "Fort Lauderdale",
    query: "soccer academy",
    aptRank: null,
    leaders: [
      { rank: 1, title: "Fort Lauderdale Rush FC", rating: "5/6", address: "1401 E Broward Blvd" },
      { rank: 2, title: "Raptors Soccer Academy", rating: "4.7/21", address: "Brian Piccolo Park" },
      { rank: 3, title: "Raptors Soccer Academy North Broward", rating: "4.7/47", address: "5281 Coconut Creek Pkwy" },
      { rank: 4, title: "Inter Miami CF", rating: "4.5/825", address: "1350 NW 55th St" },
      { rank: 5, title: "Brazil Soccer Academy", rating: "4.6/106", address: "Tradewinds Park" },
    ],
  },
  {
    metro: "Fort Lauderdale",
    query: "soccer speed training",
    aptRank: 4,
    leaders: [
      { rank: 1, title: "Zakari indoor training", rating: "5/14", address: "1823 NW 38th Ave, Lauderhill" },
      { rank: 2, title: "SO FLO Soccer Training Center", rating: "5/30", address: "1461 SW 31st Ave, Pompano" },
      { rank: 3, title: "coaching soccer", rating: "5/32", address: "1823 NW 38th Ave" },
      { rank: 4, title: "APT – Athletes Performance Training", rating: "4.8/62", address: "4801 Johnson Rd #2" },
    ],
  },
  {
    metro: "Fort Lauderdale",
    query: "speed and agility training",
    aptRank: 18,
    leaders: [
      { rank: 1, title: "Rathletics Performance", rating: "4.9/46", address: "400 NE 3rd Ave" },
      { rank: 2, title: "Zakari indoor training", rating: "5/14", address: "Lauderhill" },
      { rank: 3, title: "XPE Sports", rating: "4.8/47", address: "5300 Powerline Rd" },
      { rank: 4, title: "Krss Fitness & Athletics", rating: "5/15", address: "Oakland Park" },
    ],
  },
  {
    metro: "Boca Raton",
    query: "soccer academy",
    aptRank: null,
    leaders: [
      { rank: 1, title: "FAU Soccer Camp", rating: "5/113", address: "777 Glades Rd" },
      { rank: 2, title: "Brazil Soccer Academy", rating: "4.6/106", address: "Tradewinds Park" },
      { rank: 3, title: "Goal To Goal Soccer Academy", rating: "—", address: "631 Palmetto Cir N" },
      { rank: 4, title: "Schulz Academy", rating: "4.3/17", address: "11150 Cypress Pond Loop" },
    ],
  },
  {
    metro: "Boca Raton",
    query: "speed and agility training",
    aptRank: 6,
    leaders: [
      { rank: 1, title: "Game Speed Trainer", rating: "4.9/55", address: "2920 NW Boca Raton Blvd" },
      { rank: 2, title: "South Florida Speed School", rating: "5/21", address: "7600 Lyons Rd" },
      { rank: 3, title: "My Speed Trainer", rating: "5/83", address: "6855 Lyons Technology Cir" },
      { rank: 4, title: "Speed Evolution", rating: "4.4/7", address: "1021 S Rogers Cir" },
      { rank: 5, title: "D1 Training Deerfield Beach", rating: "4.9/211", address: "1401 Green Rd" },
      { rank: 6, title: "APT – Athletes Performance Training", rating: "4.8/62", address: "4801 Johnson Rd #2" },
    ],
  },
  {
    metro: "West Palm Beach",
    query: "soccer academy",
    aptRank: null,
    leaders: [
      { rank: 1, title: "elite soccer academy", rating: "4.4/21", address: "5444 N Haverhill Rd" },
      { rank: 2, title: "Asaf's Academy", rating: "—", address: "1016 Clare Ave" },
      { rank: 3, title: "A&M FOOTY", rating: "5/38", address: "2154 Zip Code Pl" },
      { rank: 4, title: "Palm Beach Soccer Academy", rating: "4.8/17", address: "Palm Beach Gardens" },
    ],
  },
  {
    metro: "West Palm Beach",
    query: "speed and agility training",
    aptRank: 15,
    leaders: [
      { rank: 1, title: "Track Fit", rating: "5/6", address: "330 Clematis St" },
      { rank: 2, title: "Sprint Interval Training", rating: "1/1", address: "313 Datura St" },
      { rank: 3, title: "Florida Sports Performance", rating: "4.8/6", address: "Palm Beach Gardens" },
      { rank: 4, title: "SEDULOUS Strength and Conditioning", rating: "4.9/54", address: "Lake Park" },
    ],
  },
  {
    metro: "Orlando",
    query: "soccer academy",
    aptRank: null,
    leaders: [
      { rank: 1, title: "R9 Ronaldo Academy", rating: "4.6/302", address: "3516 President Barack Obama Pkwy" },
      { rank: 2, title: "My Soccer Academy Azalea Park", rating: "5/1", address: "1 Carol Ave" },
      { rank: 3, title: "Orlando City Soccer Club", rating: "4.7/706", address: "655 W Church St" },
      { rank: 4, title: "Fuse Soccer", rating: "5/102", address: "825 Courtland St" },
    ],
  },
  {
    metro: "Orlando",
    query: "speed and agility training",
    aptRank: null,
    leaders: [
      { rank: 1, title: "D1 Training Orlando", rating: "4.6/107", address: "635 Century Point, Lake Mary" },
      { rank: 2, title: "The Athlete Factory", rating: "4.9/131", address: "Altamonte Springs" },
      { rank: 3, title: "Starting Strength Orlando", rating: "5/68", address: "Maitland" },
      { rank: 4, title: "Narrow Path Athletics", rating: "5/87", address: "2221 Forsyth Rd" },
    ],
  },
  {
    metro: "Tampa",
    query: "soccer academy",
    aptRank: null,
    leaders: [
      { rank: 1, title: "Tampa Elite Soccer Academy", rating: "4/2", address: "4105 W Watrous Ave" },
      { rank: 2, title: "R9 Ronaldo Academy", rating: "4.6/64", address: "7601 Jackson Springs Rd" },
      { rank: 3, title: "Tampa Bay Sun Football Club", rating: "4.8/17", address: "1701 N Blvd" },
      { rank: 4, title: "Heights Soccer Tots", rating: "4.9/23", address: "2923 N Tampa St" },
    ],
  },
  {
    metro: "Tampa",
    query: "speed and agility training",
    aptRank: null,
    leaders: [
      { rank: 1, title: "Optimal Athlete Kollective Sports", rating: "5/13", address: "2737 W Main St" },
      { rank: 2, title: "The Elite Factory", rating: "4.8/25", address: "Tampa Park Plaza" },
      { rank: 3, title: "VertiMax", rating: "4.9/372", address: "400 N Ashley Dr" },
      { rank: 4, title: "Athlete Innovations", rating: "5/61", address: "5402 W Laurel St" },
    ],
  },
  {
    metro: "St. Petersburg",
    query: "soccer academy",
    aptRank: null,
    leaders: [
      { rank: 1, title: "Tampa Bay Rowdies", rating: "4.7/97", address: "230 1st St SE" },
      { rank: 2, title: "Central Academy Youth Soccer Association", rating: "2.9/19", address: "2001 Country Club Way S" },
      { rank: 3, title: "Empower soccer academy", rating: "5/51", address: "Pinellas Park" },
      { rank: 4, title: "BT World Cup Soccer Center", rating: "4.8/353", address: "6351 49th Street N" },
    ],
  },
  {
    metro: "Jacksonville",
    query: "soccer academy",
    aptRank: null,
    leaders: [
      { rank: 1, title: "Turf House Jax | Lavilla", rating: "4.6/53", address: "546 Myrtle Ave N" },
      { rank: 2, title: "CH4 SOCCER ACADEMY", rating: "—", address: "4012 University Blvd N" },
      { rank: 3, title: "Duval F.C. Academy", rating: "4.9/16", address: "800 Hammond Blvd" },
      { rank: 4, title: "Bold City Soccer", rating: "4.9/186", address: "9790 Historic Kings Rd S" },
    ],
  },
  {
    metro: "Jacksonville",
    query: "speed and agility training",
    aptRank: null,
    leaders: [
      { rank: 1, title: "Ground Force Strength and Conditioning", rating: "5/41", address: "233 E Bay St" },
      { rank: 2, title: "TSD Athletes", rating: "5/10", address: "1650 Art Museum Dr" },
      { rank: 3, title: "Top Tier Performance Jacksonville", rating: "5/16", address: "4849 Dawin Rd" },
      { rank: 4, title: "D1 Training East Jacksonville", rating: "4.9/70", address: "11744 Beach Blvd" },
    ],
  },
  {
    metro: "Naples",
    query: "soccer academy",
    aptRank: null,
    leaders: [
      { rank: 1, title: "NAPLES UNITED FC Soccer Academy", rating: "4.6/14", address: "3940 City Gate Blvd N" },
      { rank: 2, title: "Soccer 3 Academy", rating: "—", address: "3161 Santa Barbara Blvd" },
      { rank: 3, title: "Naples Elite Soccer Club", rating: "4.9/43", address: "Naples" },
    ],
  },
  {
    metro: "Fort Myers",
    query: "speed and agility training",
    aptRank: null,
    leaders: [
      { rank: 1, title: "Redline Athletics Ft. Myers", rating: "4.8/42", address: "4429 Cleveland Ave" },
      { rank: 2, title: "Dynamic Athletic Performance", rating: "5/34", address: "Cape Coral" },
      { rank: 3, title: "D1 Training Fort Myers", rating: "4.3/95", address: "9359 6 Mile Cypress Pkwy" },
    ],
  },
  {
    metro: "Sarasota",
    query: "soccer academy",
    aptRank: null,
    leaders: [
      { rank: 1, title: "DME Academy Sarasota", rating: "5/1", address: "1680 Fruitville Rd" },
      { rank: 2, title: "Florida Soccer Academy", rating: "5/3", address: "Bradenton" },
      { rank: 3, title: "IMG Academy Soccer Fields", rating: "4.6/58", address: "5650 Bollettieri Blvd, Bradenton" },
    ],
  },
  {
    metro: "Tallahassee",
    query: "soccer academy",
    aptRank: null,
    leaders: [
      { rank: 1, title: "Level Up Fútbol", rating: "4.9/54", address: "431 Capital Cir SW" },
      { rank: 2, title: "Warner Soccer / ASG", rating: "4/25", address: "1624A Metropolitan Cir" },
      { rank: 3, title: "Sporting Club Tallahassee", rating: "4.5/18", address: "Tallahassee Soccer Complex" },
    ],
  },
  {
    metro: "Tallahassee",
    query: "speed and agility training",
    aptRank: null,
    leaders: [
      { rank: 1, title: "D1 Training Tallahassee", rating: "4.8/99", address: "1706 Capital Cir NE" },
      { rank: 2, title: "Peak Human Performance", rating: "5/59", address: "Raymond Diehl Business Lane" },
      { rank: 3, title: "Science of Speed", rating: "5/22", address: "2104 Delta Way" },
    ],
  },
  {
    metro: "Gainesville",
    query: "soccer academy",
    aptRank: null,
    leaders: [
      { rank: 1, title: "Brazilian Skills", rating: "5/12", address: "3832 Newberry Rd" },
      { rank: 2, title: "Gainesville Soccer Alliance", rating: "3.2/21", address: "NW 143rd St" },
      { rank: 3, title: "Inter Gainesville KF", rating: "5/6", address: "7400 SW 41st Pl" },
    ],
  },
  {
    metro: "Pensacola",
    query: "soccer academy",
    aptRank: null,
    leaders: [
      { rank: 1, title: "FAST Futbol LLC", rating: "5/1", address: "1417 W Cervantes St" },
      { rank: 2, title: "Snap Soccer", rating: "—", address: "25 W Avery St" },
      { rank: 3, title: "Pensacola Youth Soccer", rating: "4.7/15", address: "3221 Langley Ave" },
    ],
  },
];

export const soccer5Doors = [
  { name: "Soccer 5 Coral Springs – Coconut Creek", rating: "4.9/163", address: "3600 W Sample Rd", branded: 1600 },
  { name: "Soccer 5 Miami – Tropical Park", rating: "4.9/299", address: "7900 SW 40th St", branded: null },
  { name: "Soccer 5 Miami – Kendall", rating: "4.6/271", address: "8011 SW 127th Ave", branded: 880 },
  { name: "Soccer 5 Miami – Hialeah", rating: "4.7/357", address: "401 E 65th St", branded: null },
  { name: "Soccer 5 Fort Lauderdale – Brian Piccolo", rating: "4.8/150", address: "9501 Sheridan St", branded: null },
  { name: "Medley Soccer 5 Vs 5", rating: "4.5/56", address: "6991 NW 74th St", branded: null },
  { name: "Soccer 5 Palm Beach – John Prince Park", rating: "4.9/94", address: "2520 Lake Worth Rd", branded: 1000 },
];

export const d1Doors = [
  { name: "D1 Training Coral Springs", rating: "5.0/37", address: "Margate", branded: 590 },
  { name: "D1 Training Deerfield Beach", rating: "4.9/211", address: "Pompano Beach", branded: 30 },
  { name: "D1 Training Kendall Miami", rating: "5.0/61", address: "12568 SW 88th St", branded: 30 },
  { name: "D1 Training Orlando (Lake Mary)", rating: "4.6/107", address: "635 Century Point", branded: 480 },
  { name: "D1 Training Winter Garden", rating: "5.0/24", address: "765 Garden Commerce Pkwy", branded: null },
  { name: "D1 Training Brandon", rating: "5.0/11", address: "1915 W Lumsden Rd", branded: null },
  { name: "D1 Training Westchase", rating: "4.7/31", address: "Oldsmar", branded: null },
  { name: "D1 Training Clearwater", rating: "4.1/7", address: "2265 Gulf To Bay Blvd", branded: null },
  { name: "D1 Training St. Petersburg", rating: "4.8/25", address: "7141 22nd Ave N", branded: null },
  { name: "D1 Training South Lakeland", rating: "4.9/16", address: "4740 Florida Ave S", branded: null },
  { name: "D1 Training East Jacksonville", rating: "4.9/70", address: "11744 Beach Blvd", branded: 90 },
  { name: "D1 Training Ponte Vedra", rating: "4.4/38", address: "10860 US-1", branded: null },
  { name: "D1 Training St. Augustine", rating: "5.0/19", address: "35 Summerlin Ln", branded: null },
  { name: "D1 Training Fort Myers", rating: "4.3/95", address: "9359 6 Mile Cypress Pkwy", branded: null },
  { name: "D1 Training Tallahassee", rating: "4.8/99", address: "1706 Capital Cir NE", branded: null },
];

export const aptStatewideRanks: {
  metro: string;
  query: string;
  rank: number | null;
  note?: string;
}[] = [
  { metro: "Fort Lauderdale", query: "soccer speed training", rank: 4 },
  { metro: "Boca Raton", query: "speed and agility training", rank: 6 },
  { metro: "Miami", query: "soccer speed training", rank: 11 },
  { metro: "Boca Raton", query: "youth soccer training", rank: 14 },
  { metro: "West Palm Beach", query: "speed and agility training", rank: 15 },
  { metro: "Miami", query: "sports performance training", rank: 16 },
  { metro: "Fort Lauderdale", query: "speed and agility training", rank: 18 },
  { metro: "Coconut Creek", query: "youth soccer training", rank: 14, note: "Canon from 23 Aug morning pull." },
  { metro: "Coconut Creek", query: "soccer academy", rank: null, note: "Absent from top 20." },
];

export const floridaTakeaway = {
  headline: "Florida already picked names. None of them is aptspeed.",
  lede: "Parents in this state type IMG, D1, Soccer 5, and the club on the jersey. They do not type APT. The open word in every metro we pulled is still soccer speed.",
  doNotDo: "Do not try to become a Florida brand. Do not chase IMG, Inter Miami, or i9. Own 33073.",
  doThis:
    "Stay the soccer speed gym in Coconut Creek. The statewide map proves the pattern: every metro has a named academy and a franchise performance door. The after-practice speed slot is still empty.",
};
