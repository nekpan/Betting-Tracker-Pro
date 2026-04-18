import { z } from "zod";

export const MARKETS: { group: string; items: string[] }[] = [
  {
    group: "Match Result (1X2)",
    items: ["1", "X", "2", "1X", "X2", "12"],
  },
  {
    group: "Draw No Bet",
    items: ["DNB 1", "DNB 2"],
  },
  {
    group: "Goals — Over",
    items: [
      "Over 0.5", "Over 1.5", "Over 2.5", "Over 3.5", "Over 4.5", "Over 5.5",
    ],
  },
  {
    group: "Goals — Under",
    items: [
      "Under 0.5", "Under 1.5", "Under 2.5", "Under 3.5", "Under 4.5", "Under 5.5",
    ],
  },
  {
    group: "Both Teams to Score",
    items: ["GG", "NG", "GG + 1", "GG + X", "GG + 2", "NG + 1", "NG + X", "NG + 2"],
  },
  {
    group: "Asian Handicap",
    items: [
      "AH -2.0", "AH -1.5", "AH -1.0", "AH -0.5",
      "AH 0", "AH +0.5", "AH +1.0", "AH +1.5", "AH +2.0",
    ],
  },
  {
    group: "Half Time — Result",
    items: ["1 HT", "X HT", "2 HT", "1X HT", "X2 HT", "12 HT"],
  },
  {
    group: "Half Time — Goals",
    items: [
      "Over 0.5 HT", "Over 1.5 HT", "Over 2.5 HT",
      "Under 0.5 HT", "Under 1.5 HT", "Under 2.5 HT",
    ],
  },
  {
    group: "Correct Score",
    items: [
      "1-0", "2-0", "2-1", "3-0", "3-1", "3-2",
      "0-0", "1-1", "2-2", "3-3",
      "0-1", "0-2", "1-2", "0-3", "1-3", "2-3",
    ],
  },
  {
    group: "Clean Sheet",
    items: ["CS Home", "CS Away", "No CS Home", "No CS Away"],
  },
  {
    group: "Corners",
    items: [
      "Corners Over 7.5", "Corners Over 8.5", "Corners Over 9.5",
      "Corners Over 10.5", "Corners Over 11.5",
      "Corners Under 7.5", "Corners Under 8.5", "Corners Under 9.5",
      "Corners Under 10.5",
    ],
  },
  {
    group: "Cards",
    items: [
      "Cards Over 1.5", "Cards Over 2.5", "Cards Over 3.5", "Cards Over 4.5",
      "Cards Under 2.5", "Cards Under 3.5", "Cards Under 4.5",
    ],
  },
  {
    group: "Goalscorer",
    items: [
      "Player to score",
      "Player 1st goal",
      "Player last goal",
      "Player 2+ goals",
    ],
  },
  {
    group: "Other",
    items: ["Other"],
  },
];

export const MARKETS_FLAT: string[] = MARKETS.flatMap((g) => g.items);

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
    signDisplay: "always",
  }).format(value);
};

export const formatPercent = (value: number) => {
  return new Intl.NumberFormat("en-US", {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / 100);
};

export const formatOdds = (value: number) => {
  return value.toFixed(2);
};

export const COUNTRY_FLAGS: Record<string, string> = {
  "International": "🌍", "World": "🌍", "Europe": "🇪🇺",
  "Africa": "🌍", "Asia": "🌏", "South America": "🌎", "North America": "🌎",
  "England": "🏴󠁧󠁢󠁥󠁮󠁧󠁿", "Scotland": "🏴󠁧󠁢󠁳󠁣󠁴󠁿", "Wales": "🏴󠁧󠁢󠁷󠁬󠁳󠁿",
  "Spain": "🇪🇸", "Germany": "🇩🇪", "Italy": "🇮🇹", "France": "🇫🇷",
  "Netherlands": "🇳🇱", "Portugal": "🇵🇹", "Belgium": "🇧🇪", "Turkey": "🇹🇷",
  "Greece": "🇬🇷", "Russia": "🇷🇺", "Ukraine": "🇺🇦", "Poland": "🇵🇱",
  "Croatia": "🇭🇷", "Serbia": "🇷🇸", "Switzerland": "🇨🇭", "Austria": "🇦🇹",
  "Denmark": "🇩🇰", "Sweden": "🇸🇪", "Norway": "🇳🇴", "Finland": "🇫🇮",
  "Czech Republic": "🇨🇿", "Slovakia": "🇸🇰", "Romania": "🇷🇴", "Hungary": "🇭🇺",
  "Bulgaria": "🇧🇬", "Slovenia": "🇸🇮", "Albania": "🇦🇱", "Kosovo": "🇽🇰",
  "Bosnia": "🇧🇦", "North Macedonia": "🇲🇰", "Montenegro": "🇲🇪", "Georgia": "🇬🇪",
  "Armenia": "🇦🇲", "Kazakhstan": "🇰🇿", "Ireland": "🇮🇪", "Iceland": "🇮🇸",
  "Cyprus": "🇨🇾", "Israel": "🇮🇱", "Belarus": "🇧🇾", "Lithuania": "🇱🇹",
  "Latvia": "🇱🇻", "Estonia": "🇪🇪", "Moldova": "🇲🇩", "Luxembourg": "🇱🇺",
  "Malta": "🇲🇹", "Faroe Islands": "🇫🇴", "Andorra": "🇦🇩",
  "Brazil": "🇧🇷", "Argentina": "🇦🇷", "Colombia": "🇨🇴", "Chile": "🇨🇱",
  "Uruguay": "🇺🇾", "Paraguay": "🇵🇾", "Ecuador": "🇪🇨", "Peru": "🇵🇪",
  "Bolivia": "🇧🇴", "Venezuela": "🇻🇪",
  "USA": "🇺🇸", "Canada": "🇨🇦", "Mexico": "🇲🇽", "Costa Rica": "🇨🇷",
  "Panama": "🇵🇦", "Honduras": "🇭🇳", "Guatemala": "🇬🇹", "El Salvador": "🇸🇻",
  "Morocco": "🇲🇦", "Egypt": "🇪🇬", "Nigeria": "🇳🇬", "Ghana": "🇬🇭",
  "Senegal": "🇸🇳", "South Africa": "🇿🇦", "Cameroon": "🇨🇲", "Tunisia": "🇹🇳",
  "Algeria": "🇩🇿", "Ivory Coast": "🇨🇮",
  "Saudi Arabia": "🇸🇦", "UAE": "🇦🇪", "Qatar": "🇶🇦", "Iran": "🇮🇷",
  "Iraq": "🇮🇶", "Jordan": "🇯🇴", "Bahrain": "🇧🇭", "Kuwait": "🇰🇼",
  "Japan": "🇯🇵", "South Korea": "🇰🇷", "China": "🇨🇳", "Australia": "🇦🇺",
  "India": "🇮🇳", "Indonesia": "🇮🇩", "Thailand": "🇹🇭", "Vietnam": "🇻🇳",
  "Malaysia": "🇲🇾", "New Zealand": "🇳🇿",
  "Other": "🌐",
};
