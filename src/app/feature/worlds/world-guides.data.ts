import { MIDDLE_EARTH_GUIDE } from './guide.middle-earth';
import type { GuideCharacter, GuideEntity, WorldGuide } from './guide.model';
import releases from './world-releases.json';
import { SCREEN_STORY_ORDER } from './world-story-order.data';

/** Curated entries. Era groups distinguish adaptations where they use separate timelines. */
export const WORLD_GUIDES: Readonly<Partial<Record<string, WorldGuide>>> = {
	'middle-earth': MIDDLE_EARTH_GUIDE,
	"marvel": {
		sources: ["Disney and Disney+"],
		eras: [
			{ id: "infinity-saga", name: "Infinity Saga", order: 1 },
			{ id: "marvel-comics-reading-entry-points", name: "Marvel Comics reading entry points", order: 2 },
		],
		entities: [
			{ id: "infinity-war", kind: "movie", title: "Avengers: Infinity War", released: "2018", releasedLabel: "2018", era: "infinity-saga", storyLabel: "Thanos’s search", storyOrder: 2, about: "Thanos pursues the Infinity Stones while the Avengers fight on several fronts.", tmdb: {"type":"movie","id":299536} },
			{ id: "iron-man", kind: "movie", title: "Iron Man", released: "2008", releasedLabel: "2008", era: "infinity-saga", storyLabel: "Tony’s first armor", storyOrder: 1, about: "Tony Stark builds the armor that changes his public role.", tmdb: {"type":"movie","id":1726} },
			{ id: "endgame", kind: "movie", title: "Avengers: Endgame", released: "2019", releasedLabel: "2019", era: "infinity-saga", storyLabel: "After the Snap", storyOrder: 3, about: "The surviving Avengers try to reverse the Snap.", tmdb: {"type":"movie","id":299534} },
			{ id: "comic-fantastic-four-1", kind: "comic", title: "Fantastic Four #1", released: "1961", releasedLabel: "1961", era: "marvel-comics-reading-entry-points", storyLabel: "First appearance of the Fantastic Four", storyOrder: 1 },
			{ id: "comic-amazing-fantasy-15", kind: "comic", title: "Amazing Fantasy #15", released: "1962", releasedLabel: "1962", era: "marvel-comics-reading-entry-points", storyLabel: "Spider-Man’s first story", storyOrder: 2 },
			{ id: "comic-the-avengers-1", kind: "comic", title: "The Avengers #1", released: "1963", releasedLabel: "1963", era: "marvel-comics-reading-entry-points", storyLabel: "The original team forms", storyOrder: 3 },
			{ id: "comic-the-infinity-gauntlet", kind: "comic", title: "The Infinity Gauntlet", released: "1991", releasedLabel: "1991", era: "marvel-comics-reading-entry-points", storyLabel: "Thanos and the Infinity Gems", storyOrder: 4 },
			{ id: "comic-civil-war", kind: "comic", title: "Civil War", released: "2006", releasedLabel: "2006", era: "marvel-comics-reading-entry-points", storyLabel: "The Superhuman Registration Act", storyOrder: 5 },
			{ id: "comic-secret-wars", kind: "comic", title: "Secret Wars", released: "2015", releasedLabel: "2015", era: "marvel-comics-reading-entry-points", storyLabel: "Battleworld and the collapsing multiverse", storyOrder: 6 },
		],
		characters: [
			{ id: "tony-stark", name: "Tony Stark", group: "Infinity Saga", about: "A founding Avenger who fights Thanos on Titan.", actors: [{"name":"Robert Downey Jr.","entity":"infinity-war"}], entities: ["infinity-war"] },
			{ id: "thanos", name: "Thanos", group: "Infinity Saga", about: "A warlord seeking all six Infinity Stones.", actors: [{"name":"Josh Brolin","entity":"infinity-war"}], entities: ["infinity-war"] },
			{ id: "steve-rogers", name: "Steve Rogers", group: "Infinity Saga", about: "The Avenger who leads the surviving team alongside Tony.", actors: [{"name":"Chris Evans","entity":"endgame"}], entities: ["endgame"] },
		],
		relations: [
			{ from: "tony-stark", to: "thanos", kind: "enemy", text: "Tony tries to stop Thanos from completing the Gauntlet." },
			{ from: "steve-rogers", to: "tony-stark", kind: "friend", text: "Steve and Tony put aside their past disagreement to recover the Stones." },
		],
		events: [
			{ id: "the-snap", name: "The Snap", when: "Thanos’s search", what: "Thanos activates the completed Gauntlet.", impact: "Half of all life disappears, setting up the Avengers’ attempt to bring it back.", characters: ["tony-stark","thanos"], entities: ["infinity-war"] },
			{ id: "the-avengers-reverse-the-snap", name: "The Avengers reverse the Snap", when: "After the Snap", what: "The team retrieves versions of the Stones from earlier points in its history.", impact: "Bruce Banner restores the people who disappeared.", characters: ["steve-rogers","tony-stark"], entities: ["endgame"] },
			{ id: "battle-of-new-york", name: "Battle of New York", what: "The Avengers fight Loki’s invasion after he opens a portal over Manhattan.", impact: "The Avengers become a public team and Earth learns it faces threats from space.", characters: [], entities: ["catalog-movie-24428"], when: "2012" },
			{ id: "the-sokovia-accords-divide-the-avengers", name: "The Sokovia Accords divide the Avengers", what: "Governments demand international oversight and the Avengers split over whether to accept it.", impact: "Several members go into hiding and the team is divided before Thanos arrives.", characters: ["tony-stark"], entities: ["catalog-movie-271110"], when: "2016" },
		],
	},
	"dc": {
		sources: ["DC and Warner Bros."],
		eras: [
			{ id: "new-dc-universe", name: "New DC Universe", order: 1 },
			{ id: "nolan-film-continuity", name: "Nolan film continuity", order: 2 },
			{ id: "dc-comics-reading-entry-points", name: "DC Comics reading entry points", order: 3 },
		],
		entities: [
			{ id: "superman", kind: "movie", title: "Superman", released: "2025", releasedLabel: "2025", era: "new-dc-universe", storyLabel: "Metropolis crisis", storyOrder: 2, about: "Clark faces a public crisis and a campaign led by Lex Luthor.", tmdb: {"type":"movie","id":1061474} },
			{ id: "creature-commandos", kind: "series", title: "Creature Commandos", released: "2024", releasedLabel: "2024", era: "new-dc-universe", storyLabel: "Task Force M’s first mission", storyOrder: 1, about: "Amanda Waller dispatches a team of imprisoned monsters.", tmdb: { type: "tv", id: 219543 } },
			{ id: "the-dark-knight", kind: "movie", title: "The Dark Knight", released: "2008", releasedLabel: "2008", era: "nolan-film-continuity", storyLabel: "The Joker’s campaign", storyOrder: 1, about: "Batman faces the Joker in Gotham City.", tmdb: {"type":"movie","id":155} },
			{ id: "comic-action-comics-1", kind: "comic", title: "Action Comics #1", released: "1938", releasedLabel: "1938", era: "dc-comics-reading-entry-points", storyLabel: "Superman’s debut", storyOrder: 1 },
			{ id: "comic-detective-comics-27", kind: "comic", title: "Detective Comics #27", released: "1939", releasedLabel: "1939", era: "dc-comics-reading-entry-points", storyLabel: "Batman’s debut", storyOrder: 2 },
			{ id: "comic-crisis-on-infinite-earths", kind: "comic", title: "Crisis on Infinite Earths", released: "1985", releasedLabel: "1985", era: "dc-comics-reading-entry-points", storyLabel: "The multiverse in crisis", storyOrder: 3 },
			{ id: "comic-batman-year-one", kind: "comic", title: "Batman Year One", released: "1987", releasedLabel: "1987", era: "dc-comics-reading-entry-points", storyLabel: "Early years of Batman and Gordon", storyOrder: 4 },
			{ id: "comic-flashpoint", kind: "comic", title: "Flashpoint", released: "2011", releasedLabel: "2011", era: "dc-comics-reading-entry-points", storyLabel: "Barry Allen changes history", storyOrder: 5 },
		],
		characters: [
			{ id: "clark-kent", name: "Clark Kent", group: "New DC Universe", about: "A reporter who protects Metropolis as Superman.", actors: [{"name":"David Corenswet","entity":"superman"}], entities: ["superman"] },
			{ id: "lex-luthor", name: "Lex Luthor", group: "New DC Universe", about: "A businessman who sets out to discredit Superman.", actors: [{"name":"Nicholas Hoult","entity":"superman"}], entities: ["superman"] },
			{ id: "lois-lane", name: "Lois Lane", group: "New DC Universe", about: "A Daily Planet reporter who investigates the campaign against Superman.", actors: [{"name":"Rachel Brosnahan","entity":"superman"}], entities: ["superman"] },
		],
		relations: [
			{ from: "clark-kent", to: "lex-luthor", kind: "enemy", text: "Lex engineers a campaign against Superman." },
			{ from: "lois-lane", to: "clark-kent", kind: "love", text: "Lois and Clark are partners, even when she challenges his decisions as a journalist." },
		],
		events: [
			{ id: "lex-turns-public-opinion-against-superman", name: "Lex turns public opinion against Superman", when: "Metropolis crisis", what: "Lex exploits a Kryptonian message to cast doubt on Clark’s intentions.", impact: "Clark must defend his place on Earth while confronting Lex.", characters: ["clark-kent","lex-luthor"], entities: ["superman"] },
			{ id: "lois-investigates-lex", name: "Lois investigates Lex", when: "Metropolis crisis", what: "Lois pursues the evidence linking Lex to the crisis.", impact: "The reporting challenges Lex’s account of events.", characters: ["lois-lane","clark-kent"], entities: ["superman"] },
			{ id: "gotham-s-ferries-reject-the-joker-s-ultimatum", name: "Gotham’s ferries reject the Joker’s ultimatum", what: "The Joker gives two groups of passengers a chance to destroy the other ferry.", impact: "Both groups refuse, undermining his claim that ordinary people will turn on one another.", characters: [], entities: ["the-dark-knight"], when: "Late in the Joker’s campaign" },
			{ id: "batman-returns-to-gotham", name: "Batman returns to Gotham", what: "Bruce Wayne returns after training abroad and adopts the Batman identity.", impact: "His campaign against organized crime gives Gotham a new kind of vigilante.", characters: [], entities: ["catalog-movie-272"], when: "Bruce’s first year as Batman" },
		],
	},
	"star-wars": {
		sources: ["StarWars.com"],
		eras: [
			{ id: "fall-of-the-jedi", name: "Fall of the Jedi", order: 1 },
			{ id: "age-of-rebellion", name: "Age of Rebellion", order: 2 },
			{ id: "high-republic-publishing", name: "High Republic publishing", order: 3 },
			{ id: "marvel-canon-comics", name: "Marvel canon comics", order: 4 },
		],
		entities: [
			{ id: "revenge-of-the-sith", kind: "movie", title: "Revenge of the Sith", released: "2005", releasedLabel: "2005", era: "fall-of-the-jedi", storyLabel: "End of the Clone Wars", storyOrder: 2, about: "Palpatine draws Anakin to the dark side as the Clone Wars end.", tmdb: {"type":"movie","id":1895} },
			{ id: "the-phantom-menace", kind: "movie", title: "The Phantom Menace", released: "1999", releasedLabel: "1999", era: "fall-of-the-jedi", storyLabel: "Naboo crisis", storyOrder: 1, about: "Two Jedi discover Anakin during the Naboo crisis.", tmdb: {"type":"movie","id":1893} },
			{ id: "a-new-hope", kind: "movie", title: "A New Hope", released: "1977", releasedLabel: "1977", era: "age-of-rebellion", storyLabel: "Battle of Yavin", storyOrder: 1, about: "Luke joins the Rebellion against the Empire’s Death Star.", tmdb: {"type":"movie","id":11} },
			{ id: "book-light-of-the-jedi", kind: "book", title: "Light of the Jedi", released: "2021", releasedLabel: "2021", era: "high-republic-publishing", storyLabel: "High Republic before the fall of the Jedi", storyOrder: 1 },
			{ id: "book-the-rising-storm", kind: "book", title: "The Rising Storm", released: "2021", releasedLabel: "2021", era: "high-republic-publishing", storyLabel: "After the Great Hyperspace Disaster", storyOrder: 2 },
			{ id: "book-the-fallen-star", kind: "book", title: "The Fallen Star", released: "2022", releasedLabel: "2022", era: "high-republic-publishing", storyLabel: "The attack on Starlight Beacon", storyOrder: 3 },
			{ id: "comic-star-wars-1", kind: "comic", title: "Star Wars #1", released: "2015", releasedLabel: "2015", era: "marvel-canon-comics", storyLabel: "Rebellion after A New Hope", storyOrder: 1 },
			{ id: "comic-darth-vader-1", kind: "comic", title: "Darth Vader #1", released: "2015", releasedLabel: "2015", era: "marvel-canon-comics", storyLabel: "Vader after the Empire loses the Death Star", storyOrder: 2 },
		],
		characters: [
			{ id: "obi-wan-kenobi", name: "Obi-Wan Kenobi", group: "Fall of the Jedi", about: "A Jedi who trained Anakin Skywalker.", actors: [{"name":"Ewan McGregor","entity":"revenge-of-the-sith"}], entities: ["revenge-of-the-sith"] },
			{ id: "anakin-skywalker", name: "Anakin Skywalker", group: "Fall of the Jedi", about: "A Jedi Knight who becomes Darth Vader.", actors: [{"name":"Hayden Christensen","entity":"revenge-of-the-sith"}], entities: ["revenge-of-the-sith"] },
			{ id: "qui-gon-jinn", name: "Qui-Gon Jinn", group: "Fall of the Jedi", about: "A Jedi who discovers Anakin on Tatooine.", actors: [{"name":"Liam Neeson","entity":"the-phantom-menace"}], entities: ["the-phantom-menace"] },
		],
		relations: [
			{ from: "obi-wan-kenobi", to: "anakin-skywalker", kind: "mentor", text: "Obi-Wan trains Anakin after the death of Qui-Gon Jinn." },
			{ from: "qui-gon-jinn", to: "obi-wan-kenobi", kind: "mentor", text: "Qui-Gon trains Obi-Wan and asks him to train Anakin." },
		],
		events: [
			{ id: "order-66", name: "Order 66", when: "End of the Clone Wars", what: "Palpatine orders the clone troops to turn on the Jedi.", impact: "The Jedi Order is devastated as the Republic gives way to the Empire.", characters: ["obi-wan-kenobi","anakin-skywalker"], entities: ["revenge-of-the-sith"] },
			{ id: "the-naboo-blockade-ends", name: "The Naboo blockade ends", when: "Naboo crisis", what: "The people of Naboo and the Gungans join forces against the Trade Federation.", impact: "Naboo is freed and Obi-Wan takes Anakin as his apprentice.", characters: ["qui-gon-jinn","obi-wan-kenobi"], entities: ["the-phantom-menace"] },
			{ id: "destruction-of-the-first-death-star", name: "Destruction of the first Death Star", what: "Rebel pilots attack the station using the plans recovered by the Rebellion.", impact: "The Empire loses its weapon and the Rebellion survives.", characters: ["obi-wan-kenobi"], entities: ["a-new-hope"], when: "Battle of Yavin" },
			{ id: "battle-of-endor", name: "Battle of Endor", what: "The Rebels attack the second Death Star while Luke confronts Vader and the Emperor.", impact: "Vader turns against the Emperor, and the Empire loses the station and its leader.", characters: [], entities: ["catalog-movie-1892"], when: "4 ABY" },
		],
	},
	"wizarding-world": {
		sources: ["HarryPotter.com"],
		eras: [
			{ id: "harry-s-school-years", name: "Harry’s school years", order: 1 },
			{ id: "1920s-wizarding-world", name: "1920s wizarding world", order: 2 },
			{ id: "19th-century-game-setting", name: "19th-century game setting", order: 3 },
			{ id: "original-novels", name: "Original novels", order: 4 },
		],
		entities: [
			{ id: "harry-potter-and-the-philosopher-s-stone", kind: "movie", title: "Harry Potter and the Philosopher’s Stone", released: "2001", releasedLabel: "2001", era: "harry-s-school-years", storyLabel: "First year at Hogwarts", storyOrder: 1, about: "Harry enters Hogwarts and learns about his family and magic.", tmdb: {"type":"movie","id":671} },
			{ id: "fantastic-beasts-and-where-to-find-them", kind: "movie", title: "Fantastic Beasts and Where to Find Them", released: "2016", releasedLabel: "2016", era: "1920s-wizarding-world", storyLabel: "1926", storyOrder: 1, about: "Newt Scamander arrives in New York with a case of magical creatures.", tmdb: {"type":"movie","id":259316} },
			{ id: "hogwarts-legacy", kind: "game", title: "Hogwarts Legacy", released: "2023", releasedLabel: "2023", era: "19th-century-game-setting", storyLabel: "1890s", storyOrder: 1, about: "A new Hogwarts student investigates a form of ancient magic." },
			{ id: "book-harry-potter-and-the-philosopher-s-stone", kind: "book", title: "Harry Potter and the Philosopher’s Stone", released: "1997", releasedLabel: "1997", era: "original-novels", storyLabel: "First school year", storyOrder: 1 },
			{ id: "book-harry-potter-and-the-chamber-of-secrets", kind: "book", title: "Harry Potter and the Chamber of Secrets", released: "1998", releasedLabel: "1998", era: "original-novels", storyLabel: "Second school year", storyOrder: 2 },
			{ id: "book-harry-potter-and-the-prisoner-of-azkaban", kind: "book", title: "Harry Potter and the Prisoner of Azkaban", released: "1999", releasedLabel: "1999", era: "original-novels", storyLabel: "Third school year", storyOrder: 3 },
			{ id: "book-harry-potter-and-the-goblet-of-fire", kind: "book", title: "Harry Potter and the Goblet of Fire", released: "2000", releasedLabel: "2000", era: "original-novels", storyLabel: "Fourth school year", storyOrder: 4 },
			{ id: "book-harry-potter-and-the-order-of-the-phoenix", kind: "book", title: "Harry Potter and the Order of the Phoenix", released: "2003", releasedLabel: "2003", era: "original-novels", storyLabel: "Fifth school year", storyOrder: 5 },
			{ id: "book-harry-potter-and-the-half-blood-prince", kind: "book", title: "Harry Potter and the Half-Blood Prince", released: "2005", releasedLabel: "2005", era: "original-novels", storyLabel: "Sixth school year", storyOrder: 6 },
			{ id: "book-harry-potter-and-the-deathly-hallows", kind: "book", title: "Harry Potter and the Deathly Hallows", released: "2007", releasedLabel: "2007", era: "original-novels", storyLabel: "Search for Horcruxes", storyOrder: 7 },
		],
		characters: [
			{ id: "harry-potter", name: "Harry Potter", group: "Harry’s school years", about: "A first-year student discovering his place in the wizarding world.", actors: [{"name":"Daniel Radcliffe","entity":"harry-potter-and-the-philosopher-s-stone"}], entities: ["harry-potter-and-the-philosopher-s-stone"] },
			{ id: "hermione-granger", name: "Hermione Granger", group: "Harry’s school years", about: "A skilled student who becomes one of Harry’s closest friends.", actors: [{"name":"Emma Watson","entity":"harry-potter-and-the-philosopher-s-stone"}], entities: ["harry-potter-and-the-philosopher-s-stone"] },
			{ id: "ron-weasley", name: "Ron Weasley", group: "Harry’s school years", about: "Harry’s first friend at Hogwarts.", actors: [{"name":"Rupert Grint","entity":"harry-potter-and-the-philosopher-s-stone"}], entities: ["harry-potter-and-the-philosopher-s-stone"] },
		],
		relations: [
			{ from: "harry-potter", to: "hermione-granger", kind: "friend", text: "Harry and Hermione bond with Ron after a dangerous encounter at Hogwarts." },
			{ from: "ron-weasley", to: "harry-potter", kind: "friend", text: "The two meet on the train and face their first year together." },
		],
		events: [
			{ id: "the-halloween-troll", name: "The Halloween troll", when: "First year at Hogwarts", what: "Harry and Ron find Hermione trapped with a troll and help her defeat it.", impact: "The encounter turns the three students into friends.", characters: ["harry-potter","hermione-granger"], entities: ["harry-potter-and-the-philosopher-s-stone"] },
			{ id: "the-stone-is-protected", name: "The Stone is protected", when: "First year at Hogwarts", what: "Harry, Ron, and Hermione pass the protections beneath Hogwarts and Harry confronts Quirrell.", impact: "Voldemort fails to gain the Stone.", characters: ["ron-weasley","harry-potter"], entities: ["harry-potter-and-the-philosopher-s-stone"] },
			{ id: "voldemort-returns", name: "Voldemort returns", what: "The Triwizard Cup transports Harry and Cedric to a graveyard where Voldemort regains a body.", impact: "Harry returns with a warning that many officials initially reject.", characters: ["harry-potter"], entities: ["catalog-movie-674"], when: "End of Harry’s fourth year" },
			{ id: "battle-of-hogwarts", name: "Battle of Hogwarts", what: "Students and staff defend Hogwarts as Harry and his allies search for the remaining Horcruxes.", impact: "Voldemort is defeated and his control over the wizarding world ends.", characters: ["harry-potter","hermione-granger","ron-weasley"], entities: ["catalog-movie-12445"], when: "End of the Second Wizarding War" },
		],
	},
	"westeros": {
		sources: ["HBO"],
		eras: [
			{ id: "targaryen-rule", name: "Targaryen rule", order: 1 },
			{ id: "war-of-the-five-kings-and-aftermath", name: "War of the Five Kings and aftermath", order: 2 },
			{ id: "a-song-of-ice-and-fire-novels", name: "A Song of Ice and Fire novels", order: 3 },
		],
		entities: [
			{ id: "house-of-the-dragon", kind: "series", title: "House of the Dragon", released: "2022", releasedLabel: "2022", era: "targaryen-rule", storyLabel: "Targaryen succession crisis", storyOrder: 1, about: "Competing succession claims divide the Targaryen dynasty.", tmdb: {"type":"tv","id":94997} },
			{ id: "a-knight-of-the-seven-kingdoms", kind: "series", title: "A Knight of the Seven Kingdoms", released: "2026", releasedLabel: "2026", era: "targaryen-rule", storyLabel: "Dunk and Egg’s travels", storyOrder: 2, about: "Dunk and his squire Egg travel through Westeros a century before Game of Thrones.", tmdb: { type: "tv", id: 224372 } },
			{ id: "game-of-thrones", kind: "series", title: "Game of Thrones", released: "2011", releasedLabel: "2011", era: "war-of-the-five-kings-and-aftermath", storyLabel: "Struggle for the Iron Throne", storyOrder: 1, about: "Great houses contest the Iron Throne as danger grows beyond the Wall.", tmdb: {"type":"tv","id":1399} },
			{ id: "book-a-game-of-thrones", kind: "book", title: "A Game of Thrones", released: "1996", releasedLabel: "1996", era: "a-song-of-ice-and-fire-novels", storyLabel: "The death of Jon Arryn", storyOrder: 1 },
			{ id: "book-a-clash-of-kings", kind: "book", title: "A Clash of Kings", released: "1998", releasedLabel: "1998", era: "a-song-of-ice-and-fire-novels", storyLabel: "War of the Five Kings", storyOrder: 2 },
			{ id: "book-a-storm-of-swords", kind: "book", title: "A Storm of Swords", released: "2000", releasedLabel: "2000", era: "a-song-of-ice-and-fire-novels", storyLabel: "War of the Five Kings", storyOrder: 3 },
			{ id: "book-a-feast-for-crows", kind: "book", title: "A Feast for Crows", released: "2005", releasedLabel: "2005", era: "a-song-of-ice-and-fire-novels", storyLabel: "War’s aftermath in Westeros", storyOrder: 4 },
			{ id: "book-a-dance-with-dragons", kind: "book", title: "A Dance with Dragons", released: "2011", releasedLabel: "2011", era: "a-song-of-ice-and-fire-novels", storyLabel: "Overlaps A Feast for Crows", storyOrder: 5 },
		],
		characters: [
			{ id: "rhaenyra-targaryen", name: "Rhaenyra Targaryen", group: "Targaryen rule", about: "Viserys’s named heir and a claimant to the Iron Throne.", actors: [{"name":"Emma D’Arcy","entity":"house-of-the-dragon"}], entities: ["house-of-the-dragon"] },
			{ id: "alicent-hightower", name: "Alicent Hightower", group: "Targaryen rule", about: "Queen and mother of Aegon, the rival claimant.", actors: [{"name":"Olivia Cooke","entity":"house-of-the-dragon"}], entities: ["house-of-the-dragon"] },
			{ id: "ser-duncan-the-tall", name: "Ser Duncan the Tall", group: "Targaryen rule", about: "A hedge knight who takes Egg as his squire.", actors: [{"name":"Peter Claffey","entity":"a-knight-of-the-seven-kingdoms"}], entities: ["a-knight-of-the-seven-kingdoms"] },
		],
		relations: [
			{ from: "rhaenyra-targaryen", to: "alicent-hightower", kind: "enemy", text: "Former friends become leaders of opposing camps in the succession dispute." },
		],
		events: [
			{ id: "aegon-is-crowned", name: "Aegon is crowned", when: "Targaryen succession crisis", what: "Alicent’s faction places Aegon on the throne after Viserys dies.", impact: "Rhaenyra’s supporters reject the succession and the realm divides.", characters: ["rhaenyra-targaryen","alicent-hightower"], entities: ["house-of-the-dragon"] },
			{ id: "the-trial-at-ashford", name: "The trial at Ashford", when: "Dunk and Egg’s travels", what: "Dunk faces a trial by combat after intervening against Prince Aerion.", impact: "His decision brings an itinerant knight into direct conflict with the royal family.", characters: ["ser-duncan-the-tall"], entities: ["a-knight-of-the-seven-kingdoms"] },
			{ id: "the-red-wedding", name: "The Red Wedding", what: "The Freys and Boltons turn a wedding feast into an ambush against Robb Stark and his allies.", impact: "The Northern campaign collapses and control of the North changes hands.", characters: [], entities: ["game-of-thrones"], when: "War of the Five Kings" },
			{ id: "viserys-names-rhaenyra-heir", name: "Viserys names Rhaenyra heir", what: "King Viserys has the lords swear fealty to his daughter as his successor.", impact: "The oath becomes the basis for Rhaenyra’s claim when another faction crowns Aegon.", characters: ["rhaenyra-targaryen"], entities: ["house-of-the-dragon"], when: "Early in Viserys’s reign" },
		],
	},
	"star-trek": {
		sources: ["StarTrek.com"],
		eras: [
			{ id: "prime-timeline", name: "Prime timeline", order: 1 },
		],
		entities: [
			{ id: "star-trek-first-contact", kind: "movie", title: "Star Trek: First Contact", released: "1996", releasedLabel: "1996", era: "prime-timeline", storyLabel: "2063 and the 24th century", storyOrder: 1, about: "The Enterprise crew follows the Borg to the day of humanity’s first warp flight.", tmdb: {"type":"movie","id":199} },
			{ id: "star-trek-enterprise", kind: "series", title: "Star Trek: Enterprise", released: "2001", releasedLabel: "2001", era: "prime-timeline", storyLabel: "22nd century", storyOrder: 2, about: "An early human starship explores beyond familiar space.", tmdb: {"type":"tv","id":314} },
			{ id: "star-trek-the-next-generation", kind: "series", title: "Star Trek: The Next Generation", released: "1987", releasedLabel: "1987", era: "prime-timeline", storyLabel: "24th century", storyOrder: 3, about: "Picard commands the Enterprise-D on diplomatic and exploratory missions.", tmdb: {"type":"tv","id":655} },
		],
		characters: [
			{ id: "jean-luc-picard", name: "Jean-Luc Picard", group: "Prime timeline", about: "The Enterprise captain who previously survived Borg assimilation.", actors: [{"name":"Patrick Stewart","entity":"star-trek-first-contact"}], entities: ["star-trek-first-contact"] },
			{ id: "data", name: "Data", group: "Prime timeline", about: "An android officer whom the Borg Queen tries to recruit.", actors: [{"name":"Brent Spiner","entity":"star-trek-first-contact"}], entities: ["star-trek-first-contact"] },
			{ id: "zefram-cochrane", name: "Zefram Cochrane", group: "Prime timeline", about: "The inventor who pilots the Phoenix.", actors: [{"name":"James Cromwell","entity":"star-trek-first-contact"}], entities: ["star-trek-first-contact"] },
		],
		relations: [
			{ from: "jean-luc-picard", to: "data", kind: "friend", text: "Data serves on Picard’s crew and helps him stop the Borg." },
			{ from: "zefram-cochrane", to: "jean-luc-picard", kind: "friend", text: "Picard’s crew helps Cochrane complete the flight that history records." },
		],
		events: [
			{ id: "first-contact-with-the-vulcans", name: "First contact with the Vulcans", when: "2063 and the 24th century", what: "Zefram Cochrane’s warp flight draws the attention of a passing Vulcan ship.", impact: "Humanity begins formal contact with another civilization.", characters: ["jean-luc-picard","data"], entities: ["star-trek-first-contact"] },
			{ id: "the-phoenix-flies", name: "The Phoenix flies", when: "2063 and the 24th century", what: "Cochrane takes his ship to warp while the Enterprise crew fights the Borg.", impact: "The flight attracts a Vulcan ship and preserves the Prime timeline.", characters: ["zefram-cochrane","jean-luc-picard"], entities: ["star-trek-first-contact"] },
			{ id: "the-dominion-war-begins", name: "The Dominion War begins", what: "The conflict between the Federation and the Dominion escalates into open war.", impact: "Deep Space Nine becomes central to the struggle over the Bajoran wormhole.", characters: [], entities: ["catalog-tv-580"], when: "Late 24th century" },
			{ id: "the-borg-capture-picard", name: "The Borg capture Picard", what: "The Borg assimilate Picard and use his knowledge to attack Starfleet.", impact: "The encounter at Wolf 359 shows how vulnerable the Federation is to the Borg.", characters: ["jean-luc-picard"], entities: ["star-trek-the-next-generation"], when: "2366–2367" },
		],
	},
	"the-walking-dead": {
		sources: ["AMC and Netflix Tudum"],
		eras: [
			{ id: "amc-television-continuity", name: "AMC television continuity", order: 1 },
			{ id: "original-image-comics-continuity", name: "Original Image Comics continuity", order: 2 },
		],
		entities: [
			{ id: "the-walking-dead-the-ones-who-live", kind: "series", title: "The Walking Dead: The Ones Who Live", released: "2024", releasedLabel: "2024", era: "amc-television-continuity", storyLabel: "After Rick’s disappearance", storyOrder: 3, about: "Rick and Michonne struggle to reunite under the shadow of the Civic Republic Military.", tmdb: { type: "tv", id: 206586 } },
			{ id: "fear-the-walking-dead", kind: "series", title: "Fear the Walking Dead", released: "2015", releasedLabel: "2015", era: "amc-television-continuity", storyLabel: "Start of the outbreak", storyOrder: 1, about: "A family faces the outbreak as ordinary institutions collapse.", tmdb: {"type":"tv","id":62286} },
			{ id: "the-walking-dead", kind: "series", title: "The Walking Dead", released: "2010", releasedLabel: "2010", era: "amc-television-continuity", storyLabel: "Early outbreak onward", storyOrder: 2, about: "Rick wakes in a hospital and searches for his family in the aftermath of the outbreak.", tmdb: {"type":"tv","id":1402} },
			{ id: "comic-the-walking-dead-1", kind: "comic", title: "The Walking Dead #1", released: "2003", releasedLabel: "2003", era: "original-image-comics-continuity", storyLabel: "Rick wakes after the outbreak", storyOrder: 1 },
			{ id: "comic-the-walking-dead-volume-2", kind: "comic", title: "The Walking Dead Volume 2", released: "2004", releasedLabel: "2004", era: "original-image-comics-continuity", storyLabel: "The group seeks temporary shelter away from Atlanta", storyOrder: 2 },
		],
		characters: [
			{ id: "rick-grimes", name: "Rick Grimes", group: "AMC television continuity", about: "A former sheriff’s deputy held by the Civic Republic Military.", actors: [{"name":"Andrew Lincoln","entity":"the-walking-dead-the-ones-who-live"}], entities: ["the-walking-dead-the-ones-who-live"] },
			{ id: "michonne", name: "Michonne", group: "AMC television continuity", about: "A survivor who searches for Rick after his disappearance.", actors: [{"name":"Danai Gurira","entity":"the-walking-dead-the-ones-who-live"}], entities: ["the-walking-dead-the-ones-who-live"] },
			{ id: "daryl-dixon", name: "Daryl Dixon", group: "AMC television continuity", about: "A skilled tracker who becomes one of Rick’s closest allies.", actors: [{"name":"Norman Reedus","entity":"the-walking-dead"}], entities: ["the-walking-dead"] },
		],
		relations: [
			{ from: "rick-grimes", to: "michonne", kind: "love", text: "Michonne and Rick build a family, then fight to get back to it." },
			{ from: "daryl-dixon", to: "rick-grimes", kind: "friend", text: "Daryl and Rick come to rely on each other as their group changes." },
		],
		events: [
			{ id: "rick-and-michonne-reunite", name: "Rick and Michonne reunite", when: "After Rick’s disappearance", what: "Michonne finds Rick after years of separation.", impact: "They must decide how to escape the military organization keeping Rick away.", characters: ["rick-grimes","michonne"], entities: ["the-walking-dead-the-ones-who-live"] },
			{ id: "the-survivors-reach-the-cdc", name: "The survivors reach the CDC", when: "Early outbreak onward", what: "Rick’s group seeks answers from the last researcher at the Atlanta facility.", impact: "They learn that scientific help is scarce and must leave to survive.", characters: ["daryl-dixon","rick-grimes"], entities: ["the-walking-dead"] },
			{ id: "the-prison-falls", name: "The prison falls", what: "The Governor attacks the prison and the survivors are scattered.", impact: "Rick’s group loses a settled home and must find one another again.", characters: ["rick-grimes","daryl-dixon"], entities: ["the-walking-dead"], when: "During the Governor’s second attack" },
			{ id: "maggie-travels-to-manhattan", name: "Maggie travels to Manhattan", what: "Maggie enlists Negan to help find her abducted son.", impact: "The rescue forces the pair into an alliance neither fully trusts.", characters: [], entities: ["catalog-tv-194583"], when: "Years after the main series" },
		],
	},
	"dune": {
		sources: ["Warner Bros. and Penguin Random House"],
		eras: [
			{ id: "villeneuve-film-continuity", name: "Villeneuve film continuity", order: 1 },
			{ id: "original-novels", name: "Original novels", order: 2 },
		],
		entities: [
			{ id: "dune", kind: "movie", title: "Dune", released: "2021", releasedLabel: "2021", era: "villeneuve-film-continuity", storyLabel: "Atreides rule", storyOrder: 1, about: "House Atreides takes control of Arrakis and faces a rival house’s trap.", tmdb: {"type":"movie","id":438631} },
			{ id: "dune-part-two", kind: "movie", title: "Dune: Part Two", released: "2024", releasedLabel: "2024", era: "villeneuve-film-continuity", storyLabel: "Fremen resistance", storyOrder: 2, about: "Paul and Jessica take refuge with the Fremen while Paul confronts competing ideas about his future.", tmdb: {"type":"movie","id":693134} },
			{ id: "dune-novel", kind: "book", title: "Dune", released: "1965", releasedLabel: "1965", era: "original-novels", storyLabel: "Struggle for Arrakis", storyOrder: 1, about: "Frank Herbert’s novel follows the struggle for Arrakis and its spice." },
			{ id: "book-dune-messiah", kind: "book", title: "Dune Messiah", released: "1969", releasedLabel: "1969", era: "original-novels", storyLabel: "Paul’s reign", storyOrder: 2 },
			{ id: "book-children-of-dune", kind: "book", title: "Children of Dune", released: "1976", releasedLabel: "1976", era: "original-novels", storyLabel: "The rise of Leto II", storyOrder: 3 },
			{ id: "book-god-emperor-of-dune", kind: "book", title: "God Emperor of Dune", released: "1981", releasedLabel: "1981", era: "original-novels", storyLabel: "Leto II’s long reign", storyOrder: 4 },
			{ id: "book-heretics-of-dune", kind: "book", title: "Heretics of Dune", released: "1984", releasedLabel: "1984", era: "original-novels", storyLabel: "After the Scattering", storyOrder: 5 },
			{ id: "book-chapterhouse-dune", kind: "book", title: "Chapterhouse: Dune", released: "1985", releasedLabel: "1985", era: "original-novels", storyLabel: "The Bene Gesserit face the Honored Matres", storyOrder: 6 },
		],
		characters: [
			{ id: "paul-atreides", name: "Paul Atreides", group: "Villeneuve film continuity", about: "The heir of House Atreides.", actors: [{"name":"Timothée Chalamet","entity":"dune"}], entities: ["dune"] },
			{ id: "lady-jessica", name: "Lady Jessica", group: "Villeneuve film continuity", about: "Paul’s mother and a member of the Bene Gesserit.", actors: [{"name":"Rebecca Ferguson","entity":"dune"}], entities: ["dune"] },
			{ id: "chani", name: "Chani", group: "Villeneuve film continuity", about: "A Fremen fighter and Paul’s partner.", actors: [{"name":"Zendaya","entity":"dune-part-two"}], entities: ["dune-part-two"] },
		],
		relations: [
			{ from: "paul-atreides", to: "lady-jessica", kind: "family", text: "Jessica protects Paul as they flee into the desert." },
			{ from: "chani", to: "paul-atreides", kind: "love", text: "Chani and Paul grow close while Paul joins the Fremen resistance." },
		],
		events: [
			{ id: "the-fall-of-house-atreides", name: "The fall of House Atreides", when: "Atreides rule", what: "A Harkonnen attack breaks Atreides rule on Arrakis.", impact: "Paul and Jessica escape into territory held by the Fremen.", characters: ["paul-atreides","lady-jessica"], entities: ["dune"] },
			{ id: "paul-challenges-the-emperor", name: "Paul challenges the Emperor", when: "Fremen resistance", what: "Paul uses his victory on Arrakis to press his claim to the throne.", impact: "The conflict expands beyond Arrakis when the Great Houses resist.", characters: ["chani","paul-atreides"], entities: ["dune-part-two"] },
			{ id: "paul-takes-the-water-of-life", name: "Paul takes the Water of Life", what: "Paul survives drinking the Water of Life and gains a wider view of his lineage and possible futures.", impact: "He steps into a leadership role he previously tried to avoid.", characters: ["paul-atreides","chani"], entities: ["dune-part-two"], when: "During the Fremen campaign" },
			{ id: "the-sisterhood-pursues-control-of-the-imperial-succession", name: "The Sisterhood pursues control of the imperial succession", what: "The Sisterhood tries to secure its influence through the Corrino court.", impact: "Opposition at court puts the order’s breeding program and political power at risk.", characters: [], entities: ["catalog-tv-90228"], when: "Imperial court before Paul’s era" },
		],
	},
	"the-witcher": {
		sources: ["Netflix Tudum"],
		eras: [
			{ id: "netflix-continuity", name: "Netflix continuity", order: 1 },
			{ id: "cd-projekt-game-continuity", name: "CD Projekt game continuity", order: 2 },
			{ id: "original-polish-books", name: "Original Polish books", order: 3 },
			{ id: "dark-horse-comics", name: "Dark Horse comics", order: 4 },
		],
		entities: [
			{ id: "the-witcher", kind: "series", title: "The Witcher", released: "2019", releasedLabel: "2019", era: "netflix-continuity", storyLabel: "Geralt and Ciri converge", storyOrder: 2, about: "A monster hunter, a sorceress, and a displaced princess follow paths that eventually converge.", tmdb: {"type":"tv","id":71912} },
			{ id: "the-witcher-blood-origin", kind: "series", title: "The Witcher: Blood Origin", released: "2022", releasedLabel: "2022", era: "netflix-continuity", storyLabel: "Before the Conjunction", storyOrder: 1, about: "An earlier story follows a changing Continent before Geralt’s time.", tmdb: { type: "tv", id: 106541 } },
			{ id: "the-witcher-3-wild-hunt", kind: "game", title: "The Witcher 3: Wild Hunt", released: "2015", releasedLabel: "2015", era: "cd-projekt-game-continuity", storyLabel: "Search for Ciri", storyOrder: 1, about: "Geralt searches for Ciri as the Wild Hunt closes in." },
			{ id: "book-the-last-wish", kind: "book", title: "The Last Wish", released: "1993", releasedLabel: "1993", era: "original-polish-books", storyLabel: "Early Geralt stories", storyOrder: 1 },
			{ id: "book-sword-of-destiny", kind: "book", title: "Sword of Destiny", released: "1992", releasedLabel: "1992", era: "original-polish-books", storyLabel: "Geralt’s path crosses Ciri’s", storyOrder: 2 },
			{ id: "book-blood-of-elves", kind: "book", title: "Blood of Elves", released: "1994", releasedLabel: "1994", era: "original-polish-books", storyLabel: "Ciri trains at Kaer Morhen", storyOrder: 3 },
			{ id: "book-time-of-contempt", kind: "book", title: "Time of Contempt", released: "1995", releasedLabel: "1995", era: "original-polish-books", storyLabel: "War and political intrigue separate the characters", storyOrder: 4 },
			{ id: "book-baptism-of-fire", kind: "book", title: "Baptism of Fire", released: "1996", releasedLabel: "1996", era: "original-polish-books", storyLabel: "Geralt gathers companions", storyOrder: 5 },
			{ id: "book-the-tower-of-the-swallow", kind: "book", title: "The Tower of the Swallow", released: "1997", releasedLabel: "1997", era: "original-polish-books", storyLabel: "Ciri tells Vysogota about her flight", storyOrder: 6 },
			{ id: "book-the-lady-of-the-lake", kind: "book", title: "The Lady of the Lake", released: "1999", releasedLabel: "1999", era: "original-polish-books", storyLabel: "Ciri seeks a way home across worlds", storyOrder: 7 },
			{ id: "comic-the-witcher-house-of-glass", kind: "comic", title: "The Witcher House of Glass", released: "2014", releasedLabel: "2014", era: "dark-horse-comics", storyLabel: "Geralt investigates a house with a troubled past", storyOrder: 1 },
			{ id: "comic-the-witcher-fox-children", kind: "comic", title: "The Witcher Fox Children", released: "2015", releasedLabel: "2015", era: "dark-horse-comics", storyLabel: "Geralt takes a voyage with a dangerous cargo", storyOrder: 2 },
		],
		characters: [
			{ id: "geralt-of-rivia", name: "Geralt of Rivia", group: "Netflix continuity", about: "A witcher bound to Ciri through the Law of Surprise.", actors: [{"name":"Henry Cavill","entity":"the-witcher"}], entities: ["the-witcher"] },
			{ id: "cirilla", name: "Cirilla", group: "Netflix continuity", about: "A princess whose home is overrun by Nilfgaard.", actors: [{"name":"Freya Allan","entity":"the-witcher"}], entities: ["the-witcher"] },
			{ id: "yennefer-of-vengerberg", name: "Yennefer of Vengerberg", group: "Netflix continuity", about: "A sorceress whose life becomes intertwined with Geralt and Ciri.", actors: [{"name":"Anya Chalotra","entity":"the-witcher"}], entities: ["the-witcher"] },
		],
		relations: [
			{ from: "geralt-of-rivia", to: "cirilla", kind: "mentor", text: "Geralt becomes Ciri’s protector and later helps train her." },
			{ from: "yennefer-of-vengerberg", to: "geralt-of-rivia", kind: "love", text: "Yennefer and Geralt form a complicated partnership after their encounter with a djinn." },
		],
		events: [
			{ id: "the-law-of-surprise", name: "The Law of Surprise", when: "Geralt and Ciri converge", what: "Geralt invokes the custom after saving Duny, unaware that Pavetta is pregnant.", impact: "The bargain ties his future to their unborn daughter, Ciri.", characters: ["geralt-of-rivia","cirilla"], entities: ["the-witcher"] },
			{ id: "the-battle-of-sodden-hill", name: "The Battle of Sodden Hill", when: "Geralt and Ciri converge", what: "Sorcerers and their allies try to stop the Nilfgaardian advance.", impact: "The Northern Kingdoms gain time, with heavy losses among the defending mages.", characters: ["yennefer-of-vengerberg","geralt-of-rivia"], entities: ["the-witcher"] },
			{ id: "the-conjunction-of-the-spheres", name: "The Conjunction of the Spheres", what: "Worlds collide and creatures from other realms enter the Continent.", impact: "The event changes the population of the Continent and shapes the need for monster hunters.", characters: [], entities: ["the-witcher-blood-origin"], when: "About 1,200 years before Geralt’s story" },
			{ id: "nilfgaard-captures-cintra", name: "Nilfgaard captures Cintra", what: "Nilfgaard defeats Cintra and Ciri escapes the capital.", impact: "Ciri loses her home and searches for Geralt.", characters: ["cirilla"], entities: ["the-witcher"], when: "During the Nilfgaardian invasion" },
		],
	},
	"alien-predator": {
		sources: ["Hulu and Disney+"],
		eras: [
			{ id: "alien-films", name: "Alien films", order: 1 },
			{ id: "predator-films", name: "Predator films", order: 2 },
			{ id: "licensed-games", name: "Licensed games", order: 3 },
		],
		entities: [
			{ id: "alien", kind: "movie", title: "Alien", released: "1979", releasedLabel: "1979", era: "alien-films", storyLabel: "Nostromo encounter", storyOrder: 1, about: "The Nostromo crew encounters a creature after investigating a distress signal.", tmdb: {"type":"movie","id":348} },
			{ id: "aliens", kind: "movie", title: "Aliens", released: "1986", releasedLabel: "1986", era: "alien-films", storyLabel: "LV-426 rescue", storyOrder: 2, about: "Ripley joins a mission to a colony that has lost contact with Earth.", tmdb: {"type":"movie","id":679} },
			{ id: "prey", kind: "movie", title: "Prey", released: "2022", releasedLabel: "2022", era: "predator-films", storyLabel: "1719", storyOrder: 1, about: "A young Comanche hunter encounters a Predator in 1719.", tmdb: {"type":"movie","id":766507} },
			{ id: "game-alien-isolation", kind: "game", title: "Alien Isolation", released: "2014", releasedLabel: "2014", era: "licensed-games", storyLabel: "Amanda Ripley investigates her mother’s disappearance", storyOrder: 1 },
			{ id: "game-aliens-fireteam-elite", kind: "game", title: "Aliens Fireteam Elite", released: "2021", releasedLabel: "2021", era: "licensed-games", storyLabel: "Colonial Marines investigate a distress call", storyOrder: 2 },
		],
		characters: [
			{ id: "ellen-ripley", name: "Ellen Ripley", group: "Alien films", about: "A Nostromo officer who tries to enforce quarantine.", actors: [{"name":"Sigourney Weaver","entity":"alien"}], entities: ["alien"] },
			{ id: "ash", name: "Ash", group: "Alien films", about: "The Nostromo science officer with secret orders.", actors: [{"name":"Ian Holm","entity":"alien"}], entities: ["alien"] },
			{ id: "newt", name: "Newt", group: "Alien films", about: "A child who survives the fall of the LV-426 colony.", actors: [{"name":"Carrie Henn","entity":"aliens"}], entities: ["aliens"] },
		],
		relations: [
			{ from: "ellen-ripley", to: "ash", kind: "enemy", text: "Ash obstructs Ripley to protect the company’s interest in the creature." },
			{ from: "newt", to: "ellen-ripley", kind: "friend", text: "Ripley protects Newt after the rescue team finds her." },
		],
		events: [
			{ id: "the-nostromo-infestation", name: "The Nostromo infestation", when: "Nostromo encounter", what: "A creature brought aboard the ship grows and attacks the crew.", impact: "Ripley must escape the ship while the crew’s mission falls apart.", characters: ["ellen-ripley","ash"], entities: ["alien"] },
			{ id: "the-colony-rescue-fails", name: "The colony rescue fails", when: "LV-426 rescue", what: "The Marines discover the colony has been overrun and struggle to reach their evacuation ship.", impact: "Ripley and the survivors must escape before the colony is destroyed.", characters: ["newt","ellen-ripley"], entities: ["aliens"] },
			{ id: "naru-survives-the-predator-hunt", name: "Naru survives the Predator hunt", what: "Naru uses what she has learned about the hunter and its equipment to defeat it.", impact: "She returns to her community having proved herself as a hunter.", characters: [], entities: ["prey"], when: "1719" },
			{ id: "the-scavengers-board-romulus-and-remus", name: "The scavengers board Romulus and Remus", what: "A group of young workers enters a derelict research station seeking equipment to escape their mining colony.", impact: "The station’s experiments turn their escape plan into a struggle to survive.", characters: [], entities: ["catalog-movie-945961"], when: "Between Alien and Aliens" },
		],
	},
	"the-matrix": {
		sources: ["Warner Bros. and GamesRadar"],
		eras: [
			{ id: "original-film-continuity", name: "Original film continuity", order: 1 },
		],
		entities: [
			{ id: "the-matrix", kind: "movie", title: "The Matrix", released: "1999", releasedLabel: "1999", era: "original-film-continuity", storyLabel: "Neo joins the resistance", storyOrder: 1, about: "A programmer learns that the world he knows is a simulation.", tmdb: {"type":"movie","id":603} },
			{ id: "the-matrix-reloaded", kind: "movie", title: "The Matrix Reloaded", released: "2003", releasedLabel: "2003", era: "original-film-continuity", storyLabel: "Zion under threat", storyOrder: 2, about: "Neo seeks the source of the simulation as the machines close in on Zion.", tmdb: {"type":"movie","id":604} },
			{ id: "the-matrix-revolutions", kind: "movie", title: "The Matrix Revolutions", released: "2003", releasedLabel: "2003", era: "original-film-continuity", storyLabel: "Battle for Zion", storyOrder: 3, about: "Zion attempts to survive the machine assault while Neo seeks a way to end the conflict.", tmdb: {"type":"movie","id":605} },
		],
		characters: [
			{ id: "neo", name: "Neo", group: "Original film continuity", about: "A programmer recruited by the human resistance.", actors: [{"name":"Keanu Reeves","entity":"the-matrix"}], entities: ["the-matrix"] },
			{ id: "morpheus", name: "Morpheus", group: "Original film continuity", about: "A resistance captain who believes Neo can change the war.", actors: [{"name":"Laurence Fishburne","entity":"the-matrix"}], entities: ["the-matrix"] },
			{ id: "trinity", name: "Trinity", group: "Original film continuity", about: "A resistance operative who helps recruit Neo.", actors: [{"name":"Carrie-Anne Moss","entity":"the-matrix"}], entities: ["the-matrix"] },
		],
		relations: [
			{ from: "neo", to: "morpheus", kind: "mentor", text: "Morpheus trains Neo after freeing him from the simulation." },
			{ from: "trinity", to: "neo", kind: "love", text: "Trinity and Neo become partners in the resistance." },
		],
		events: [
			{ id: "neo-wakes-up", name: "Neo wakes up", when: "Neo joins the resistance", what: "Neo accepts Morpheus’s offer and is freed from the Matrix.", impact: "He discovers the machine war and joins the resistance.", characters: ["neo","morpheus"], entities: ["the-matrix"] },
			{ id: "morpheus-is-rescued", name: "Morpheus is rescued", when: "Neo joins the resistance", what: "Neo and Trinity return to the simulation to rescue Morpheus from the Agents.", impact: "The rescue changes the crew’s understanding of what Neo can do inside the Matrix.", characters: ["trinity","neo"], entities: ["the-matrix"] },
			{ id: "neo-meets-the-architect", name: "Neo meets the Architect", what: "The Architect reveals that the Matrix has gone through earlier cycles and lays out Neo’s expected choice.", impact: "Neo rejects the normal cycle and changes what the machines can predict.", characters: ["neo"], entities: ["the-matrix-reloaded"], when: "During the search for the Source" },
			{ id: "neo-bargains-to-end-the-war", name: "Neo bargains to end the war", what: "Neo offers to stop Smith in exchange for peace with Zion.", impact: "The machines halt their attack and the war ends under a truce.", characters: ["neo"], entities: ["the-matrix-revolutions"], when: "Final battle for Zion" },
		],
	},
	"terminator": {
		sources: ["Paramount"],
		eras: [
			{ id: "original-films-and-dark-fate-branch", name: "Original films and Dark Fate branch", order: 1 },
		],
		entities: [
			{ id: "terminator-2-judgment-day", kind: "movie", title: "Terminator 2: Judgment Day", released: "1991", releasedLabel: "1991", era: "original-films-and-dark-fate-branch", storyLabel: "Before Judgment Day", storyOrder: 2, about: "Two machines arrive with conflicting missions involving John Connor.", tmdb: {"type":"movie","id":280} },
			{ id: "the-terminator", kind: "movie", title: "The Terminator", released: "1984", releasedLabel: "1984", era: "original-films-and-dark-fate-branch", storyLabel: "1984", storyOrder: 1, about: "A machine travels back to target Sarah Connor before John is born.", tmdb: {"type":"movie","id":218} },
			{ id: "terminator-dark-fate", kind: "movie", title: "Terminator: Dark Fate", released: "2019", releasedLabel: "2019", era: "original-films-and-dark-fate-branch", storyLabel: "After Sarah changes the future", storyOrder: 3, about: "Sarah helps protect a new target when another future sends back a machine.", tmdb: {"type":"movie","id":290859} },
		],
		characters: [
			{ id: "sarah-connor", name: "Sarah Connor", group: "Original films and Dark Fate branch", about: "A survivor determined to prevent the future war.", actors: [{"name":"Linda Hamilton","entity":"terminator-2-judgment-day"}], entities: ["terminator-2-judgment-day"] },
			{ id: "john-connor", name: "John Connor", group: "Original films and Dark Fate branch", about: "Sarah’s son and the future leader sought by the machines.", actors: [{"name":"Edward Furlong","entity":"terminator-2-judgment-day"}], entities: ["terminator-2-judgment-day"] },
			{ id: "the-t-800", name: "The T-800", group: "Original films and Dark Fate branch", about: "A reprogrammed machine sent back to protect John.", actors: [{"name":"Arnold Schwarzenegger","entity":"terminator-2-judgment-day"}], entities: ["terminator-2-judgment-day"] },
		],
		relations: [
			{ from: "sarah-connor", to: "john-connor", kind: "family", text: "Sarah is John’s mother and teaches him to survive." },
			{ from: "the-t-800", to: "john-connor", kind: "friend", text: "The T-800 follows John’s instructions and protects him from the T-1000." },
		],
		events: [
			{ id: "the-cyberdyne-raid", name: "The Cyberdyne raid", when: "Before Judgment Day", what: "Sarah, John, and their protector try to destroy the research behind Skynet.", impact: "They attempt to prevent the future that sent the Terminators back.", characters: ["sarah-connor","john-connor"], entities: ["terminator-2-judgment-day"] },
			{ id: "two-machines-reach-john", name: "Two machines reach John", when: "Before Judgment Day", what: "A T-1000 tracks John down, and a reprogrammed T-800 intervenes.", impact: "The Connors gain an ally capable of fighting the machine sent against them.", characters: ["the-t-800","john-connor"], entities: ["terminator-2-judgment-day"] },
			{ id: "sarah-escapes-the-first-terminator", name: "Sarah escapes the first Terminator", what: "Sarah and Kyle flee a machine sent to kill Sarah before John can be born.", impact: "Sarah survives and starts preparing for the future Kyle described.", characters: ["sarah-connor"], entities: ["the-terminator"], when: "1984" },
			{ id: "a-new-protector-arrives-for-dani", name: "A new protector arrives for Dani", what: "Grace travels back to protect Dani from a machine created by Legion.", impact: "Sarah discovers that preventing Skynet did not remove every possible machine future.", characters: ["sarah-connor"], entities: ["terminator-dark-fate"], when: "The Dark Fate branch" },
		],
	},
	"planet-of-the-apes": {
		sources: ["20th Century Studios"],
		eras: [
			{ id: "caesar-continuity", name: "Caesar continuity", order: 1 },
		],
		entities: [
			{ id: "rise-of-the-planet-of-the-apes", kind: "movie", title: "Rise of the Planet of the Apes", released: "2011", releasedLabel: "2011", era: "caesar-continuity", storyLabel: "Caesar’s origins", storyOrder: 1, about: "An experimental treatment gives Caesar unusual intelligence.", tmdb: {"type":"movie","id":61791} },
			{ id: "dawn-of-the-planet-of-the-apes", kind: "movie", title: "Dawn of the Planet of the Apes", released: "2014", releasedLabel: "2014", era: "caesar-continuity", storyLabel: "After the pandemic", storyOrder: 2, about: "Caesar’s community encounters survivors of the pandemic.", tmdb: {"type":"movie","id":119450} },
			{ id: "war-for-the-planet-of-the-apes", kind: "movie", title: "War for the Planet of the Apes", released: "2017", releasedLabel: "2017", era: "caesar-continuity", storyLabel: "War with human soldiers", storyOrder: 3, about: "Caesar leads his people through a war with human soldiers.", tmdb: {"type":"movie","id":281338} },
		],
		characters: [
			{ id: "caesar", name: "Caesar", group: "Caesar continuity", about: "An intelligent chimpanzee who becomes a leader.", actors: [{"name":"Andy Serkis","entity":"rise-of-the-planet-of-the-apes"}], entities: ["rise-of-the-planet-of-the-apes"] },
			{ id: "will-rodman", name: "Will Rodman", group: "Caesar continuity", about: "A scientist who raises Caesar at home.", actors: [{"name":"James Franco","entity":"rise-of-the-planet-of-the-apes"}], entities: ["rise-of-the-planet-of-the-apes"] },
			{ id: "koba", name: "Koba", group: "Caesar continuity", about: "An ape who distrusts humans after years of captivity.", actors: [{"name":"Toby Kebbell","entity":"dawn-of-the-planet-of-the-apes"}], entities: ["dawn-of-the-planet-of-the-apes"] },
		],
		relations: [
			{ from: "caesar", to: "will-rodman", kind: "family", text: "Will raises Caesar and becomes his human family." },
			{ from: "koba", to: "caesar", kind: "enemy", text: "Koba turns against Caesar over his willingness to negotiate with humans." },
		],
		events: [
			{ id: "caesar-leads-the-escape", name: "Caesar leads the escape", when: "Caesar’s origins", what: "Caesar frees captive apes and leads them toward the redwoods.", impact: "The apes establish a life independent of human institutions.", characters: ["caesar","will-rodman"], entities: ["rise-of-the-planet-of-the-apes"] },
			{ id: "caesar-s-peace-breaks-down", name: "Caesar’s peace breaks down", when: "After the pandemic", what: "Koba attacks Caesar and makes it appear that humans were responsible.", impact: "The deception pushes the ape settlement into war.", characters: ["koba","caesar"], entities: ["dawn-of-the-planet-of-the-apes"] },
			{ id: "caesar-leads-the-apes-to-safety", name: "Caesar leads the apes to safety", what: "Caesar helps free his people and leads them out of the Colonel’s reach.", impact: "The apes gain a new home after the conflict with the soldiers.", characters: ["caesar"], entities: ["war-for-the-planet-of-the-apes"], when: "End of Caesar’s war" },
			{ id: "noa-challenges-proximus-caesar", name: "Noa challenges Proximus Caesar", what: "Noa confronts a leader who uses Caesar’s legacy to justify coercion.", impact: "Noa’s clan has a chance to rebuild outside Proximus’s control.", characters: [], entities: ["catalog-movie-653346"], when: "Generations after Caesar" },
		],
	},
	"resident-evil": {
		sources: ["Capcom"],
		eras: [
			{ id: "capcom-game-continuity", name: "Capcom game continuity", order: 1 },
		],
		entities: [
			{ id: "resident-evil", kind: "game", title: "Resident Evil", released: "1996", releasedLabel: "1996", era: "capcom-game-continuity", storyLabel: "Mansion investigation", storyOrder: 2, about: "A S.T.A.R.S. team investigates an isolated mansion." },
			{ id: "resident-evil-2", kind: "game", title: "Resident Evil 2", released: "1998", releasedLabel: "1998", era: "capcom-game-continuity", storyLabel: "Raccoon City outbreak", storyOrder: 3, about: "Leon and Claire arrive in Raccoon City during the outbreak." },
			{ id: "resident-evil-4", kind: "game", title: "Resident Evil 4", released: "2005", releasedLabel: "2005", era: "capcom-game-continuity", storyLabel: "Leon’s rescue mission", storyOrder: 6, about: "Leon searches for the kidnapped daughter of the US president." },
			{ id: "game-resident-evil-zero", kind: "game", title: "Resident Evil Zero", released: "2002", releasedLabel: "2002", era: "capcom-game-continuity", storyLabel: "Before the mansion incident", storyOrder: 1 },
			{ id: "game-resident-evil-3-nemesis", kind: "game", title: "Resident Evil 3: Nemesis", released: "1999", releasedLabel: "1999", era: "capcom-game-continuity", storyLabel: "Overlaps the Raccoon City outbreak", storyOrder: 4 },
			{ id: "game-resident-evil-code-veronica", kind: "game", title: "Resident Evil Code: Veronica", released: "2000", releasedLabel: "2000", era: "capcom-game-continuity", storyLabel: "Raccoon City aftermath", storyOrder: 5 },
			{ id: "game-resident-evil-5", kind: "game", title: "Resident Evil 5", released: "2009", releasedLabel: "2009", era: "capcom-game-continuity", storyLabel: "The Kijuju incident", storyOrder: 7 },
			{ id: "game-resident-evil-6", kind: "game", title: "Resident Evil 6", released: "2012", releasedLabel: "2012", era: "capcom-game-continuity", storyLabel: "Interlocking outbreak stories", storyOrder: 8 },
			{ id: "game-resident-evil-7-biohazard", kind: "game", title: "Resident Evil 7: Biohazard", released: "2017", releasedLabel: "2017", era: "capcom-game-continuity", storyLabel: "The Baker estate", storyOrder: 9 },
			{ id: "game-resident-evil-village", kind: "game", title: "Resident Evil Village", released: "2021", releasedLabel: "2021", era: "capcom-game-continuity", storyLabel: "After the Baker estate", storyOrder: 10 },
		],
		characters: [
			{ id: "jill-valentine", name: "Jill Valentine", group: "Capcom game continuity", about: "A S.T.A.R.S. officer investigating the mansion.", actors: [], entities: ["resident-evil"] },
			{ id: "chris-redfield", name: "Chris Redfield", group: "Capcom game continuity", about: "A S.T.A.R.S. officer sent into the Arklay Mountains.", actors: [], entities: ["resident-evil"] },
			{ id: "claire-redfield", name: "Claire Redfield", group: "Capcom game continuity", about: "Chris’s sister, who reaches Raccoon City looking for him.", actors: [], entities: ["resident-evil-2"] },
		],
		relations: [
			{ from: "jill-valentine", to: "chris-redfield", kind: "friend", text: "Jill and Chris are teammates on the S.T.A.R.S. Alpha Team." },
			{ from: "claire-redfield", to: "chris-redfield", kind: "family", text: "Claire goes looking for Chris after losing contact with him." },
		],
		events: [
			{ id: "the-mansion-incident", name: "The mansion incident", when: "Mansion investigation", what: "The team finds evidence of Umbrella’s experiments beneath the estate.", impact: "The survivors begin to understand the source of the outbreak.", characters: ["jill-valentine","chris-redfield"], entities: ["resident-evil"] },
			{ id: "the-raccoon-city-outbreak", name: "The Raccoon City outbreak", when: "Raccoon City outbreak", what: "Claire and Leon reach a city already overwhelmed by the infection.", impact: "Their escape exposes the scale of Umbrella’s experiments.", characters: ["claire-redfield","chris-redfield"], entities: ["resident-evil-2"] },
			{ id: "the-hive-is-sealed", name: "The Hive is sealed", what: "The Red Queen seals the underground complex after a viral release.", impact: "The incident sets up the quarantine and later spread in the Alice film continuity.", characters: [], entities: ["catalog-movie-1576"], when: "Before the initial Hive mission" },
			{ id: "raccoon-city-is-overrun", name: "Raccoon City is overrun", what: "Claire returns home as the city falls apart and the survivors uncover Umbrella’s role.", impact: "The collapse connects the mansion and police station stories in this adaptation.", characters: [], entities: ["catalog-movie-460458"], when: "The Raccoon City collapse" },
		],
	},
	"underworld": {
		sources: ["Sony Pictures"],
		eras: [
			{ id: "film-continuity", name: "Film continuity", order: 1 },
		],
		entities: [
			{ id: "underworld-rise-of-the-lycans", kind: "movie", title: "Underworld: Rise of the Lycans", released: "2009", releasedLabel: "2009", era: "film-continuity", storyLabel: "Lycan uprising", storyOrder: 1, about: "A prequel explains how the enslaved Lycans rebelled.", tmdb: {"type":"movie","id":12437} },
			{ id: "underworld", kind: "movie", title: "Underworld", released: "2003", releasedLabel: "2003", era: "film-continuity", storyLabel: "Selene discovers Michael", storyOrder: 2, about: "Selene investigates why Lycans are pursuing a human named Michael.", tmdb: {"type":"movie","id":277} },
			{ id: "underworld-evolution", kind: "movie", title: "Underworld: Evolution", released: "2006", releasedLabel: "2006", era: "film-continuity", storyLabel: "Selene breaks with the coven", storyOrder: 3, about: "Selene and Michael uncover more of the feud’s origins.", tmdb: {"type":"movie","id":834} },
		],
		characters: [
			{ id: "lucian", name: "Lucian", group: "Film continuity", about: "A Lycan who leads the rebellion.", actors: [{"name":"Michael Sheen","entity":"underworld-rise-of-the-lycans"}], entities: ["underworld-rise-of-the-lycans"] },
			{ id: "sonja", name: "Sonja", group: "Film continuity", about: "Viktor’s daughter, whose relationship with Lucian crosses the factions.", actors: [{"name":"Rhona Mitra","entity":"underworld-rise-of-the-lycans"}], entities: ["underworld-rise-of-the-lycans"] },
			{ id: "selene", name: "Selene", group: "Film continuity", about: "A vampire Death Dealer who questions what she was told about the feud.", actors: [{"name":"Kate Beckinsale","entity":"underworld"}], entities: ["underworld"] },
		],
		relations: [
			{ from: "lucian", to: "sonja", kind: "love", text: "Lucian and Sonja conceal a relationship forbidden by Viktor." },
		],
		events: [
			{ id: "the-lycan-uprising", name: "The Lycan uprising", when: "Lycan uprising", what: "Lucian leads the Lycans in revolt against the vampires.", impact: "The revolt turns the Lycans’ enslavement into open war.", characters: ["lucian","sonja"], entities: ["underworld-rise-of-the-lycans"] },
			{ id: "selene-finds-michael", name: "Selene finds Michael", when: "Selene discovers Michael", what: "Selene investigates the Lycans’ pursuit of Michael and discovers his unusual heritage.", impact: "Michael gives both factions a reason to fear a hybrid.", characters: ["selene"], entities: ["underworld"] },
			{ id: "marcus-awakens", name: "Marcus awakens", what: "The original vampire elder rises and searches for his imprisoned brother William.", impact: "The feud’s origins become central to Selene and Michael’s fight.", characters: ["selene"], entities: ["underworld-evolution"], when: "After Selene breaks with the coven" },
			{ id: "the-purge-forces-vampires-and-lycans-into-hiding", name: "The Purge forces vampires and Lycans into hiding", what: "Humans learn that both species exist and organize a campaign against them.", impact: "Selene wakes in a world where her old enemies also face human persecution.", characters: ["selene"], entities: ["catalog-movie-52520"], when: "After the human discovery of the species" },
		],
	},
	"james-bond": {
		sources: ["007.com"],
		eras: [
			{ id: "daniel-craig-film-continuity", name: "Daniel Craig film continuity", order: 1 },
			{ id: "ian-fleming-novels", name: "Ian Fleming novels", order: 2 },
		],
		entities: [
			{ id: "casino-royale", kind: "movie", title: "Casino Royale", released: "2006", releasedLabel: "2006", era: "daniel-craig-film-continuity", storyLabel: "Bond gains 00 status", storyOrder: 1, about: "Newly promoted Bond wagers against Le Chiffre in Montenegro.", tmdb: {"type":"movie","id":36557} },
			{ id: "quantum-of-solace", kind: "movie", title: "Quantum of Solace", released: "2008", releasedLabel: "2008", era: "daniel-craig-film-continuity", storyLabel: "After Casino Royale", storyOrder: 2, about: "Bond traces the organization linked to Vesper’s fate.", tmdb: {"type":"movie","id":10764} },
			{ id: "skyfall", kind: "movie", title: "Skyfall", released: "2012", releasedLabel: "2012", era: "daniel-craig-film-continuity", storyLabel: "Attack on MI6", storyOrder: 3, about: "An attack on MI6 forces Bond to confront a threat from M’s past.", tmdb: {"type":"movie","id":37724} },
			{ id: "book-casino-royale", kind: "book", title: "Casino Royale", released: "1953", releasedLabel: "1953", era: "ian-fleming-novels", storyLabel: "Bond faces Le Chiffre", storyOrder: 1 },
			{ id: "book-live-and-let-die", kind: "book", title: "Live and Let Die", released: "1954", releasedLabel: "1954", era: "ian-fleming-novels", storyLabel: "Bond investigates Mr. Big", storyOrder: 2 },
			{ id: "book-moonraker", kind: "book", title: "Moonraker", released: "1955", releasedLabel: "1955", era: "ian-fleming-novels", storyLabel: "Drax’s rocket project", storyOrder: 3 },
			{ id: "book-diamonds-are-forever", kind: "book", title: "Diamonds Are Forever", released: "1956", releasedLabel: "1956", era: "ian-fleming-novels", storyLabel: "Diamond smuggling investigation", storyOrder: 4 },
			{ id: "book-from-russia-with-love", kind: "book", title: "From Russia, with Love", released: "1957", releasedLabel: "1957", era: "ian-fleming-novels", storyLabel: "The Soviet operation against Bond", storyOrder: 5 },
			{ id: "book-dr-no", kind: "book", title: "Dr. No", released: "1958", releasedLabel: "1958", era: "ian-fleming-novels", storyLabel: "Bond investigates in Jamaica", storyOrder: 6 },
			{ id: "book-goldfinger", kind: "book", title: "Goldfinger", released: "1959", releasedLabel: "1959", era: "ian-fleming-novels", storyLabel: "The plot against Fort Knox", storyOrder: 7 },
			{ id: "book-for-your-eyes-only", kind: "book", title: "For Your Eyes Only", released: "1960", releasedLabel: "1960", era: "ian-fleming-novels", storyLabel: "Collected short missions", storyOrder: 8 },
			{ id: "book-thunderball", kind: "book", title: "Thunderball", released: "1961", releasedLabel: "1961", era: "ian-fleming-novels", storyLabel: "SPECTRE’s first major operation", storyOrder: 9 },
			{ id: "book-the-spy-who-loved-me", kind: "book", title: "The Spy Who Loved Me", released: "1962", releasedLabel: "1962", era: "ian-fleming-novels", storyLabel: "The motel encounter", storyOrder: 10 },
			{ id: "book-on-her-majesty-s-secret-service", kind: "book", title: "On Her Majesty’s Secret Service", released: "1963", releasedLabel: "1963", era: "ian-fleming-novels", storyLabel: "Bond pursues Blofeld", storyOrder: 11 },
			{ id: "book-you-only-live-twice", kind: "book", title: "You Only Live Twice", released: "1964", releasedLabel: "1964", era: "ian-fleming-novels", storyLabel: "Bond travels to Japan", storyOrder: 12 },
			{ id: "book-the-man-with-the-golden-gun", kind: "book", title: "The Man with the Golden Gun", released: "1965", releasedLabel: "1965", era: "ian-fleming-novels", storyLabel: "Bond returns to MI6", storyOrder: 13 },
			{ id: "book-octopussy-and-the-living-daylights", kind: "book", title: "Octopussy and The Living Daylights", released: "1966", releasedLabel: "1966", era: "ian-fleming-novels", storyLabel: "Collected short missions", storyOrder: 14 },
		],
		characters: [
			{ id: "james-bond", name: "James Bond", group: "Daniel Craig film continuity", about: "An MI6 officer newly elevated to 00 status.", actors: [{"name":"Daniel Craig","entity":"casino-royale"}], entities: ["casino-royale"] },
			{ id: "vesper-lynd", name: "Vesper Lynd", group: "Daniel Craig film continuity", about: "A Treasury representative overseeing the funds for Bond’s mission.", actors: [{"name":"Eva Green","entity":"casino-royale"}], entities: ["casino-royale"] },
			{ id: "m", name: "M", group: "Daniel Craig film continuity", about: "The head of MI6 whose past catches up with her in Skyfall.", actors: [{"name":"Judi Dench","entity":"skyfall"}], entities: ["skyfall"] },
		],
		relations: [
			{ from: "james-bond", to: "vesper-lynd", kind: "love", text: "Bond and Vesper grow close during the mission." },
			{ from: "m", to: "james-bond", kind: "serves", text: "Bond answers to M and protects her when Silva attacks MI6." },
		],
		events: [
			{ id: "the-casino-royale-game", name: "The Casino Royale game", when: "Bond gains 00 status", what: "Bond faces Le Chiffre in a high-stakes poker game financed by the Treasury.", impact: "The operation exposes Bond to a wider network and changes his trust in others.", characters: ["james-bond","vesper-lynd"], entities: ["casino-royale"] },
			{ id: "silva-targets-mi6", name: "Silva targets MI6", when: "Attack on MI6", what: "A former agent attacks the service and pursues a personal vendetta against M.", impact: "Bond moves the confrontation away from London and back to his childhood home.", characters: ["m","james-bond"], entities: ["skyfall"] },
			{ id: "the-goldeneye-weapon-is-stolen", name: "The GoldenEye weapon is stolen", what: "A former intelligence officer tries to use a satellite weapon against London.", impact: "Bond confronts a betrayal that began with an earlier mission.", characters: ["james-bond"], entities: ["catalog-movie-710"], when: "After the Severnaya attack" },
			{ id: "bond-uncovers-spectre", name: "Bond uncovers Spectre", what: "Bond follows a trail to an organization linked to several of his recent enemies.", impact: "The discovery ties the Craig-era investigations to a single adversary.", characters: ["james-bond"], entities: ["catalog-movie-206647"], when: "After the attack on MI6" },
		],
	},
	"fast-furious": {
		sources: ["Peacock and Inverse"],
		eras: [
			{ id: "main-film-continuity", name: "Main film continuity", order: 1 },
		],
		entities: [
			{ id: "the-fast-and-the-furious", kind: "movie", title: "The Fast and the Furious", released: "2001", releasedLabel: "2001", era: "main-film-continuity", storyLabel: "Brian goes undercover", storyOrder: 1, about: "An undercover officer enters Dom’s street-racing circle.", tmdb: {"type":"movie","id":9799} },
			{ id: "fast-furious-6", kind: "movie", title: "Fast & Furious 6", released: "2013", releasedLabel: "2013", era: "main-film-continuity", storyLabel: "Hobbs recruits Dom", storyOrder: 2, about: "Dom’s team helps Hobbs pursue a rival crew.", tmdb: {"type":"movie","id":82992} },
			{ id: "the-fast-and-the-furious-tokyo-drift", kind: "movie", title: "The Fast and the Furious: Tokyo Drift", released: "2006", releasedLabel: "2006", era: "main-film-continuity", storyLabel: "After the London mission", storyOrder: 3, about: "A teenager in Tokyo learns to drift under Han’s guidance.", tmdb: {"type":"movie","id":9615} },
		],
		characters: [
			{ id: "dominic-toretto", name: "Dominic Toretto", group: "Main film continuity", about: "A racer whose crew is under investigation.", actors: [{"name":"Vin Diesel","entity":"the-fast-and-the-furious"}], entities: ["the-fast-and-the-furious"] },
			{ id: "brian-o-conner", name: "Brian O’Conner", group: "Main film continuity", about: "An undercover officer who forms a bond with Dom and his family.", actors: [{"name":"Paul Walker","entity":"the-fast-and-the-furious"}], entities: ["the-fast-and-the-furious"] },
			{ id: "luke-hobbs", name: "Luke Hobbs", group: "Main film continuity", about: "An agent who recruits Dom’s crew to stop Owen Shaw.", actors: [{"name":"Dwayne Johnson","entity":"fast-furious-6"}], entities: ["fast-furious-6"] },
		],
		relations: [
			{ from: "dominic-toretto", to: "brian-o-conner", kind: "friend", text: "Their rivalry and mutual trust complicate Brian’s investigation." },
			{ from: "luke-hobbs", to: "dominic-toretto", kind: "friend", text: "Hobbs offers pardons in exchange for the crew’s help." },
		],
		events: [
			{ id: "brian-lets-dom-go", name: "Brian lets Dom go", when: "Brian goes undercover", what: "After their final race, Brian gives Dom the keys to his car.", impact: "Brian chooses loyalty to Dom over making the arrest.", characters: ["dominic-toretto","brian-o-conner"], entities: ["the-fast-and-the-furious"] },
			{ id: "dom-s-crew-takes-hobbs-s-deal", name: "Dom’s crew takes Hobbs’s deal", when: "Hobbs recruits Dom", what: "The team agrees to help stop Shaw and learns that Letty survived.", impact: "The mission gives them a reason to return from hiding.", characters: ["luke-hobbs","dominic-toretto"], entities: ["fast-furious-6"] },
			{ id: "the-rio-heist", name: "The Rio heist", what: "Dom and Brian recruit a crew to steal from a corrupt Brazilian businessman.", impact: "The successful heist gives the crew a way out of life on the run.", characters: ["dominic-toretto","brian-o-conner"], entities: ["catalog-movie-51497"], when: "Rio de Janeiro" },
			{ id: "deckard-shaw-comes-after-the-crew", name: "Deckard Shaw comes after the crew", what: "Shaw targets Dom’s team in retaliation for what happened to Owen.", impact: "Han’s death in Tokyo becomes part of a broader conflict.", characters: ["dominic-toretto"], entities: ["catalog-movie-168259"], when: "After Han’s crash" },
		],
	},
	"mission-impossible": {
		sources: ["Paramount"],
		eras: [
			{ id: "ethan-hunt-film-continuity", name: "Ethan Hunt film continuity", order: 1 },
		],
		entities: [
			{ id: "mission-impossible-fallout", kind: "movie", title: "Mission: Impossible – Fallout", released: "2018", releasedLabel: "2018", era: "ethan-hunt-film-continuity", storyLabel: "Plutonium crisis", storyOrder: 3, about: "The IMF hunts for missing plutonium after a deal goes wrong.", tmdb: {"type":"movie","id":353081} },
			{ id: "mission-impossible", kind: "movie", title: "Mission: Impossible", released: "1996", releasedLabel: "1996", era: "ethan-hunt-film-continuity", storyLabel: "Prague mission", storyOrder: 1, about: "Ethan attempts to clear his name after a failed mission in Prague.", tmdb: {"type":"movie","id":954} },
			{ id: "mission-impossible-rogue-nation", kind: "movie", title: "Mission: Impossible – Rogue Nation", released: "2015", releasedLabel: "2015", era: "ethan-hunt-film-continuity", storyLabel: "Syndicate investigation", storyOrder: 2, about: "Ethan investigates a covert network known as the Syndicate.", tmdb: {"type":"movie","id":177677} },
		],
		characters: [
			{ id: "ethan-hunt", name: "Ethan Hunt", group: "Ethan Hunt film continuity", about: "An IMF agent who puts his team first.", actors: [{"name":"Tom Cruise","entity":"mission-impossible-fallout"}], entities: ["mission-impossible-fallout"] },
			{ id: "luther-stickell", name: "Luther Stickell", group: "Ethan Hunt film continuity", about: "A technical specialist who has worked with Ethan for years.", actors: [{"name":"Ving Rhames","entity":"mission-impossible-fallout"}], entities: ["mission-impossible-fallout"] },
			{ id: "jim-phelps", name: "Jim Phelps", group: "Ethan Hunt film continuity", about: "The leader of the Prague team whose apparent death conceals his role in the betrayal.", actors: [{"name":"Jon Voight","entity":"mission-impossible"}], entities: ["mission-impossible"] },
		],
		relations: [
			{ from: "ethan-hunt", to: "luther-stickell", kind: "friend", text: "Ethan relies on Luther and chooses to save him during the operation." },
			{ from: "jim-phelps", to: "ethan-hunt", kind: "enemy", text: "Ethan discovers that his former team leader set him up." },
		],
		events: [
			{ id: "the-plutonium-is-lost", name: "The plutonium is lost", when: "Plutonium crisis", what: "Ethan rescues Luther while the plutonium is taken.", impact: "The IMF must recover it before the buyers can use it.", characters: ["ethan-hunt","luther-stickell"], entities: ["mission-impossible-fallout"] },
			{ id: "the-prague-mission-collapses", name: "The Prague mission collapses", when: "Prague mission", what: "The operation falls apart, and Ethan becomes the suspect in a leak.", impact: "He has to work outside the IMF to identify the real traitor.", characters: ["jim-phelps","ethan-hunt"], entities: ["mission-impossible"] },
			{ id: "ethan-exposes-the-syndicate", name: "Ethan exposes the Syndicate", what: "Ethan and his allies work to prove a covert organization is operating beyond official oversight.", impact: "The Syndicate is exposed and its leader is taken into custody.", characters: ["ethan-hunt"], entities: ["mission-impossible-rogue-nation"], when: "After the IMF is dissolved" },
			{ id: "ethan-pursues-the-entity-s-key", name: "Ethan pursues the Entity’s key", what: "Multiple groups compete for a key associated with a powerful artificial intelligence.", impact: "Winning the key leaves Ethan with a larger problem that continues into The Final Reckoning.", characters: ["ethan-hunt"], entities: ["catalog-movie-575264"], when: "The Entity’s first pursuit" },
		],
	},
	"jurassic-park": {
		sources: ["Universal Pictures"],
		eras: [
			{ id: "film-continuity", name: "Film continuity", order: 1 },
			{ id: "michael-crichton-novels", name: "Michael Crichton novels", order: 2 },
		],
		entities: [
			{ id: "jurassic-park", kind: "movie", title: "Jurassic Park", released: "1993", releasedLabel: "1993", era: "film-continuity", storyLabel: "First park visit", storyOrder: 1, about: "Scientists tour a park populated by cloned dinosaurs.", tmdb: {"type":"movie","id":329} },
			{ id: "the-lost-world-jurassic-park", kind: "movie", title: "The Lost World: Jurassic Park", released: "1997", releasedLabel: "1997", era: "film-continuity", storyLabel: "Isla Sorna expedition", storyOrder: 2, about: "A second island draws two competing expeditions.", tmdb: {"type":"movie","id":330} },
			{ id: "jurassic-world", kind: "movie", title: "Jurassic World", released: "2015", releasedLabel: "2015", era: "film-continuity", storyLabel: "A new park opens", storyOrder: 3, about: "A working dinosaur park faces a new containment failure.", tmdb: {"type":"movie","id":135397} },
			{ id: "book-jurassic-park", kind: "book", title: "Jurassic Park", released: "1990", releasedLabel: "1990", era: "michael-crichton-novels", storyLabel: "An island park loses control of its dinosaurs", storyOrder: 1 },
			{ id: "book-the-lost-world", kind: "book", title: "The Lost World", released: "1995", releasedLabel: "1995", era: "michael-crichton-novels", storyLabel: "An expedition visits Site B", storyOrder: 2 },
		],
		characters: [
			{ id: "alan-grant", name: "Alan Grant", group: "Film continuity", about: "A paleontologist invited to evaluate the original park.", actors: [{"name":"Sam Neill","entity":"jurassic-park"}], entities: ["jurassic-park"] },
			{ id: "ellie-sattler", name: "Ellie Sattler", group: "Film continuity", about: "A paleobotanist who helps the visitors survive the breakdown.", actors: [{"name":"Laura Dern","entity":"jurassic-park"}], entities: ["jurassic-park"] },
			{ id: "claire-dearing", name: "Claire Dearing", group: "Film continuity", about: "The operations manager responsible for the reopened park.", actors: [{"name":"Bryce Dallas Howard","entity":"jurassic-world"}], entities: ["jurassic-world"] },
		],
		relations: [
			{ from: "alan-grant", to: "ellie-sattler", kind: "friend", text: "Alan and Ellie arrive as colleagues and work to keep the group safe." },
		],
		events: [
			{ id: "the-park-loses-containment", name: "The park loses containment", when: "First park visit", what: "Sabotage and a storm leave the park without its usual safeguards.", impact: "The visitors must escape an island where the dinosaurs can move freely.", characters: ["alan-grant","ellie-sattler"], entities: ["jurassic-park"] },
			{ id: "the-indominus-escapes", name: "The Indominus escapes", when: "A new park opens", what: "The Indominus rex gets out of its enclosure while the resort is full of visitors.", impact: "The park shifts from normal operations to evacuation.", characters: ["claire-dearing"], entities: ["jurassic-world"] },
			{ id: "dinosaurs-leave-isla-nublar", name: "Dinosaurs leave Isla Nublar", what: "An expedition removes survivors from an island threatened by an eruption.", impact: "Some of the dinosaurs escape into the wider world.", characters: [], entities: ["catalog-movie-351286"], when: "During the evacuation of Isla Nublar" },
			{ id: "a-tyrannosaur-reaches-san-diego", name: "A tyrannosaur reaches San Diego", what: "InGen brings a captured tyrannosaur to the mainland and it escapes containment.", impact: "The public sees a dinosaur outside the islands, and the animal is returned.", characters: [], entities: ["the-lost-world-jurassic-park"], when: "After the Isla Sorna expedition" },
		],
	},
	"john-wick": {
		sources: ["Lionsgate"],
		eras: [
			{ id: "main-film-continuity", name: "Main film continuity", order: 1 },
		],
		entities: [
			{ id: "john-wick-chapter-2", kind: "movie", title: "John Wick: Chapter 2", released: "2017", releasedLabel: "2017", era: "main-film-continuity", storyLabel: "Santino calls in a debt", storyOrder: 2, about: "A debt draws John from retirement into an assignment in Rome.", tmdb: {"type":"movie","id":324552} },
			{ id: "john-wick", kind: "movie", title: "John Wick", released: "2014", releasedLabel: "2014", era: "main-film-continuity", storyLabel: "John returns to the underworld", storyOrder: 1, about: "A former assassin returns to the underworld after an attack on his home.", tmdb: {"type":"movie","id":245891} },
			{ id: "john-wick-chapter-3-parabellum", kind: "movie", title: "John Wick: Chapter 3 – Parabellum", released: "2019", releasedLabel: "2019", era: "main-film-continuity", storyLabel: "John breaks Continental rules", storyOrder: 3, about: "John seeks a way to survive after losing the protection of the Continental.", tmdb: {"type":"movie","id":458156} },
		],
		characters: [
			{ id: "john-wick", name: "John Wick", group: "Main film continuity", about: "A former assassin bound by an old debt.", actors: [{"name":"Keanu Reeves","entity":"john-wick-chapter-2"}], entities: ["john-wick-chapter-2"] },
			{ id: "santino-d-antonio", name: "Santino D’Antonio", group: "Main film continuity", about: "A crime figure whose marker binds John to an assignment.", actors: [{"name":"Riccardo Scamarcio","entity":"john-wick-chapter-2"}], entities: ["john-wick-chapter-2"] },
			{ id: "winston-scott", name: "Winston Scott", group: "Main film continuity", about: "The manager of the New York Continental.", actors: [{"name":"Ian McShane","entity":"john-wick-chapter-3-parabellum"}], entities: ["john-wick-chapter-3-parabellum"] },
		],
		relations: [
			{ from: "john-wick", to: "santino-d-antonio", kind: "enemy", text: "Santino uses John’s obligation to force him back into the underworld." },
			{ from: "winston-scott", to: "john-wick", kind: "friend", text: "Winston gives John time to leave after John kills Santino on hotel grounds." },
		],
		events: [
			{ id: "santino-calls-in-the-marker", name: "Santino calls in the marker", when: "Santino calls in a debt", what: "An old blood oath obliges John to take Santino’s assignment.", impact: "John is drawn into a power struggle with wider consequences.", characters: ["john-wick","santino-d-antonio"], entities: ["john-wick-chapter-2"] },
			{ id: "john-loses-sanctuary", name: "John loses sanctuary", when: "John breaks Continental rules", what: "John’s killing of Santino results in his expulsion from the Continental’s protections.", impact: "He has to survive with a bounty while the High Table pressures his allies.", characters: ["winston-scott","john-wick"], entities: ["john-wick-chapter-3-parabellum"] },
			{ id: "john-returns-from-retirement", name: "John returns from retirement", what: "An attack on John and the death of his dog draw him back into the network he left behind.", impact: "The underworld learns he is active again.", characters: ["john-wick"], entities: ["john-wick"], when: "After the attack at John’s home" },
			{ id: "john-challenges-the-marquis", name: "John challenges the Marquis", what: "John invokes a High Table tradition to demand a duel.", impact: "The duel forces the Table to settle John and Winston’s claims within its own rules.", characters: ["john-wick","winston-scott"], entities: ["catalog-movie-603692"], when: "The High Table duel" },
		],
	},
	"halo": {
		sources: ["Halo Waypoint and Halo Evolved"],
		eras: [
			{ id: "core-game-continuity", name: "Core game continuity", order: 1 },
			{ id: "silver-timeline", name: "Silver Timeline", order: 2 },
			{ id: "core-continuity-novels", name: "Core continuity novels", order: 3 },
		],
		entities: [
			{ id: "halo-combat-evolved", kind: "game", title: "Halo: Combat Evolved", released: "2001", releasedLabel: "2001", era: "core-game-continuity", storyLabel: "After the fall of Reach", storyOrder: 3, about: "The Pillar of Autumn reaches a mysterious ring while fleeing the Covenant." },
			{ id: "halo-reach", kind: "game", title: "Halo: Reach", released: "2010", releasedLabel: "2010", era: "core-game-continuity", storyLabel: "Fall of Reach", storyOrder: 2, about: "Noble Team fights as the Covenant overruns Reach." },
			{ id: "halo", kind: "series", title: "Halo", released: "2022", releasedLabel: "2022", era: "silver-timeline", storyLabel: "Silver Team’s campaign", storyOrder: 1, about: "A TV interpretation of Master Chief’s conflict with the Covenant.", tmdb: {"type":"tv","id":52814} },
			{ id: "game-halo-wars", kind: "game", title: "Halo Wars", released: "2009", releasedLabel: "2009", era: "core-game-continuity", storyLabel: "Before the fall of Reach", storyOrder: 1 },
			{ id: "game-halo-2", kind: "game", title: "Halo 2", released: "2004", releasedLabel: "2004", era: "core-game-continuity", storyLabel: "After Installation 04", storyOrder: 4 },
			{ id: "game-halo-3-odst", kind: "game", title: "Halo 3: ODST", released: "2009", releasedLabel: "2009", era: "core-game-continuity", storyLabel: "During Halo 2", storyOrder: 5 },
			{ id: "game-halo-3", kind: "game", title: "Halo 3", released: "2007", releasedLabel: "2007", era: "core-game-continuity", storyLabel: "End of the Human–Covenant War", storyOrder: 6 },
			{ id: "game-halo-4", kind: "game", title: "Halo 4", released: "2012", releasedLabel: "2012", era: "core-game-continuity", storyLabel: "Requiem", storyOrder: 7 },
			{ id: "game-halo-5-guardians", kind: "game", title: "Halo 5: Guardians", released: "2015", releasedLabel: "2015", era: "core-game-continuity", storyLabel: "The rise of the Created", storyOrder: 8 },
			{ id: "game-halo-wars-2", kind: "game", title: "Halo Wars 2", released: "2017", releasedLabel: "2017", era: "core-game-continuity", storyLabel: "The Banished at the Ark", storyOrder: 9 },
			{ id: "game-halo-infinite", kind: "game", title: "Halo Infinite", released: "2021", releasedLabel: "2021", era: "core-game-continuity", storyLabel: "The conflict on Zeta Halo", storyOrder: 10 },
			{ id: "book-the-fall-of-reach", kind: "book", title: "The Fall of Reach", released: "2001", releasedLabel: "2001", era: "core-continuity-novels", storyLabel: "The Spartan program and the fall of Reach", storyOrder: 1 },
			{ id: "book-the-flood", kind: "book", title: "The Flood", released: "2003", releasedLabel: "2003", era: "core-continuity-novels", storyLabel: "Events of the first Halo game", storyOrder: 2 },
			{ id: "book-first-strike", kind: "book", title: "First Strike", released: "2003", releasedLabel: "2003", era: "core-continuity-novels", storyLabel: "After Installation 04", storyOrder: 3 },
			{ id: "book-ghosts-of-onyx", kind: "book", title: "Ghosts of Onyx", released: "2006", releasedLabel: "2006", era: "core-continuity-novels", storyLabel: "The Spartan-III program and Onyx", storyOrder: 4 },
		],
		characters: [
			{ id: "master-chief", name: "Master Chief", group: "Core game continuity", about: "A Spartan who escapes the Pillar of Autumn with Cortana.", actors: [{"name":"Steve Downes","entity":"halo-combat-evolved"}], entities: ["halo-combat-evolved"] },
			{ id: "cortana", name: "Cortana", group: "Core game continuity", about: "An AI who helps the Chief interpret the ring and its systems.", actors: [{"name":"Jen Taylor","entity":"halo-combat-evolved"}], entities: ["halo-combat-evolved"] },
			{ id: "carter-a259", name: "Carter-A259", group: "Core game continuity", about: "The Spartan who leads Noble Team on Reach.", actors: [{"name":"Freddy Bosche","entity":"halo-reach"}], entities: ["halo-reach"] },
		],
		relations: [
			{ from: "master-chief", to: "cortana", kind: "friend", text: "Cortana and the Chief work together after escaping the ship." },
		],
		events: [
			{ id: "arrival-at-installation-04", name: "Arrival at Installation 04", when: "After the fall of Reach", what: "The Pillar of Autumn reaches the ring after escaping Reach.", impact: "The survivors and the Covenant bring their conflict to a Forerunner installation.", characters: ["master-chief","cortana"], entities: ["halo-combat-evolved"] },
			{ id: "the-pillar-of-autumn-escapes", name: "The Pillar of Autumn escapes", when: "Fall of Reach", what: "Noble Team helps deliver Cortana’s fragment to the Pillar of Autumn before it leaves Reach.", impact: "The ship carries information that leads to the discovery of Installation 04.", characters: ["carter-a259"], entities: ["halo-reach"] },
			{ id: "the-covenant-attacks-corbulo-academy", name: "The Covenant attacks Corbulo Academy", what: "Officer cadets face a Covenant attack and receive unexpected help from Master Chief.", impact: "Thomas Lasky experiences the wider war directly.", characters: [], entities: ["catalog-tv-56295"], when: "Before the fall of Reach" },
			{ id: "locke-investigates-the-threat-on-alpha-shard", name: "Locke investigates the threat on Alpha Shard", what: "A team investigates a biological threat connected to a fragment of the destroyed Halo.", impact: "The mission becomes a test of survival and command for Locke.", characters: [], entities: ["catalog-tv-61634"], when: "After the discovery of Alpha Shard" },
		],
	},
	"mortal-kombat": {
		sources: ["Warner Bros. Games"],
		eras: [
			{ id: "new-era-game-continuity", name: "New Era game continuity", order: 1 },
			{ id: "reboot-game-continuity", name: "Reboot game continuity", order: 2 },
			{ id: "1995-film-continuity", name: "1995 film continuity", order: 3 },
			{ id: "original-game-continuity", name: "Original game continuity", order: 4 },
		],
		entities: [
			{ id: "mortal-kombat-1", kind: "game", title: "Mortal Kombat 1", released: "2023", releasedLabel: "2023", era: "new-era-game-continuity", storyLabel: "Liu Kang’s New Era", storyOrder: 1, about: "Liu Kang reshapes history and brings together new champions." },
			{ id: "mortal-kombat-2011", kind: "game", title: "Mortal Kombat", released: "2011", releasedLabel: "2011", era: "reboot-game-continuity", storyLabel: "Raiden changes history", storyOrder: 1, about: "Raiden receives a warning that changes the original tournament’s outcome." },
			{ id: "mortal-kombat-1995", kind: "movie", title: "Mortal Kombat", released: "1995", releasedLabel: "1995", era: "1995-film-continuity", storyLabel: "Earthrealm tournament", storyOrder: 1, about: "Earthrealm’s fighters enter a tournament against Outworld.", tmdb: {"type":"movie","id":9312} },
			{ id: "game-mortal-kombat", kind: "game", title: "Mortal Kombat", released: "1992", releasedLabel: "1992", era: "original-game-continuity", storyLabel: "The first Earthrealm tournament", storyOrder: 1 },
			{ id: "game-mortal-kombat-ii", kind: "game", title: "Mortal Kombat II", released: "1993", releasedLabel: "1993", era: "original-game-continuity", storyLabel: "Outworld challenges the champions again", storyOrder: 2 },
			{ id: "game-mortal-kombat-3", kind: "game", title: "Mortal Kombat 3", released: "1995", releasedLabel: "1995", era: "original-game-continuity", storyLabel: "Shao Kahn invades Earthrealm", storyOrder: 3 },
			{ id: "game-mortal-kombat-armageddon", kind: "game", title: "Mortal Kombat Armageddon", released: "2006", releasedLabel: "2006", era: "original-game-continuity", storyLabel: "The conflict at the Pyramid of Argus", storyOrder: 4 },
		],
		characters: [
			{ id: "liu-kang", name: "Liu Kang", group: "New Era game continuity", about: "A former champion who becomes the creator of a new timeline.", actors: [], entities: ["mortal-kombat-1"] },
			{ id: "geras", name: "Geras", group: "New Era game continuity", about: "A guardian who helps watch over the new timeline.", actors: [], entities: ["mortal-kombat-1"] },
			{ id: "raiden", name: "Raiden", group: "New Era game continuity", about: "A young champion chosen to represent Earthrealm in Liu Kang’s New Era.", actors: [], entities: ["mortal-kombat-1"] },
		],
		relations: [
			{ from: "liu-kang", to: "geras", kind: "friend", text: "Geras works with Liu Kang to safeguard the New Era." },
			{ from: "raiden", to: "liu-kang", kind: "mentor", text: "Liu Kang recruits and guides Raiden as a defender of Earthrealm." },
		],
		events: [
			{ id: "liu-kang-creates-the-new-era", name: "Liu Kang creates the New Era", when: "Liu Kang’s New Era", what: "Liu Kang uses control over time to rebuild the universe.", impact: "Familiar fighters enter the story with different roles and histories.", characters: ["liu-kang","geras"], entities: ["mortal-kombat-1"] },
			{ id: "earthrealm-enters-the-new-era-tournament", name: "Earthrealm enters the New Era tournament", when: "Liu Kang’s New Era", what: "Liu Kang gathers champions and sends them to Outworld for the tournament.", impact: "Raiden’s role in Earthrealm begins from a different position than in earlier timelines.", characters: ["raiden","liu-kang"], entities: ["mortal-kombat-1"] },
			{ id: "liu-kang-defeats-shang-tsung", name: "Liu Kang defeats Shang Tsung", what: "Earthrealm’s fighters enter the tournament and Liu Kang faces Shang Tsung.", impact: "Earthrealm avoids immediate conquest at the tournament’s conclusion.", characters: [], entities: ["mortal-kombat-1995"], when: "End of the Earthrealm tournament" },
			{ id: "cole-joins-earthrealm-s-defenders", name: "Cole joins Earthrealm’s defenders", what: "Cole learns why Outworld is hunting him and trains alongside the chosen fighters.", impact: "Earthrealm’s champions organize their defense before the next tournament.", characters: [], entities: ["catalog-movie-460465"], when: "Before the next tournament" },
		],
	},
};

interface WorldRelease {
	id: number;
	title: string;
	released: string;
	cast?: readonly { name: string; character: string; profilePath?: string }[];
}

const releaseCatalog: Readonly<Partial<Record<string, {
	movies: readonly WorldRelease[];
	series: readonly WorldRelease[];
}>>> = releases;

/** Words of a role label that are a rank or a title, not part of the character's name. */
const ROLE_TITLES = new Set(['the', 'of', 'dr', 'doctor', 'col', 'colonel', 'captain', 'lt', 'lieutenant', 'commander', 'queen', 'king', 'princess', 'prince', 'lady', 'ser', 'sir']);

/** Names that stand for one character although they share no word: hero names, disguises and the like. */
const ROLE_ALIASES: readonly (readonly string[])[] = [
	['tony stark', 'iron man'],
	['steve rogers', 'captain america'],
	['sam wilson', 'falcon', 'captain america'],
	['bucky barnes', 'winter soldier'],
	['natasha romanoff', 'natalie rushman', 'black widow'],
	['peter quill', 'star-lord'],
	['jane foster', 'mighty thor'],
	['carol danvers', 'vers', 'captain marvel'],
	['hope van dyne', 'wasp'],
	['reed richards', 'mr. fantastic', 'mister fantastic'],
	['shaun', 'shang-chi'],
	['alexei', 'red guardian'],
	['talos', 'keller'],
	['monica rambeau', 'geraldine'],
	['kamala khan', 'ms. marvel'],
	['maya lopez', 'echo'],
	['frank castle', 'punisher'],
	['wilson fisk', 'kingpin'],
	['danny rand', 'iron fist'],
	['logan', 'wolverine'],
	['erik lehnsherr', 'magneto'],
	['charles xavier', 'professor x', 'xavier', 'charles'],
	['harry osborn', 'new goblin'],
	['wade wilson', 'deadpool'],
	['bruce wayne', 'batman'],
	['clark kent', 'kal-el', 'superman'],
	['diana prince', 'wonder woman'],
	['arthur curry', 'arthur', 'aquaman'],
	['orm marius', 'orm', 'ocean master'],
	['christopher smith', 'christopher chris smith', 'peacemaker'],
	['oz', 'penguin'],
	['anakin skywalker', 'darth vader'],
	['kylo ren', 'ben solo'],
	['duncan idaho', 'hayt'],
	['jaskier', 'young jaskier', 'sandpiper'],
	['neo', 'thomas anderson'],
	['trinity', 'tiffany'],
	['leon s. kennedy', 'leon scott kennedy'],
	['t-800', 'terminator', 'guardian', 'carl'],
];

/** The names inside a role label: `Tony Stark / Iron Man (voice)` holds two. */
function roleNames(role: string): string[][] {
	return role
		.toLowerCase()
		.replace(/’/g, "'")
		.replace(/\(.*?\)/g, '')
		.split('/')
		.map((name) =>
			name
				.split(/\s+/)
				// quotes around a nickname and the periods of an abbreviation are not part of the name
				.map((word) => word.replace(/^['"]+|['"]+$|\./g, ''))
				.filter((word) => word && !ROLE_TITLES.has(word)),
		)
		.filter((words) => words.length > 0);
}

/** The aliases in the same form as the names they are compared with (ranks and titles dropped). */
const ALIAS_GROUPS = ROLE_ALIASES.map((group) => group.flatMap((name) => roleNames(name).map((words) => words.join(' '))));

function isSameName(a: string[], b: string[]): boolean {
	const within = (part: string[], whole: string[]) => part.every((word) => whole.includes(word));
	// a short form of the first name: Sam for Samwise
	const short = (part: string[], whole: string[]) =>
		part.length === 1 && part[0].length >= 3 && whole[0].startsWith(part[0]);

	return (
		within(a, b) ||
		within(b, a) ||
		short(a, b) ||
		short(b, a) ||
		ALIAS_GROUPS.some((group) => group.includes(a.join(' ')) && group.includes(b.join(' ')))
	);
}

/**
 * Whether two role labels name one character (`Frodo`, `Sam`, `Captain Jean-Luc Picard`). Every name in
 * each label must have a counterpart in the other, so a double role (`David / Walter`) is not folded into
 * one of its halves. Ask only about the same performer: a shared word alone proves nothing.
 */
function isSameRole(known: string, credited: string): boolean {
	const a = roleNames(known);
	const b = roleNames(credited);
	const covered = (names: string[][], others: string[][]) =>
		names.every((name) => others.some((other) => isSameName(name, other)));

	return covered(a, b) && covered(b, a);
}

function addScreenCredits(
	guide: WorldGuide,
	entities: readonly GuideEntity[],
	catalog: NonNullable<(typeof releaseCatalog)[string]>,
): GuideCharacter[] {
	const entityByTitle = new Map(entities.flatMap((entity) =>
		entity.tmdb ? [[`${entity.tmdb.type}:${entity.tmdb.id}`, entity] as const] : [],
	));
	const characters = new Map(guide.characters.map((character) => [character.id, character]));
	const castKey = (role: string, performer: string) => `${role.trim().toLowerCase()}:${performer.toLowerCase()}`;
	const roles = new Map(guide.characters.flatMap((character) =>
		character.actors.map((actor) => [castKey(character.name, actor.name), character.id] as const),
	));

	const credits = [
		...catalog.movies.map((release) => ({ release, type: 'movie' as const })),
		...catalog.series.map((release) => ({ release, type: 'tv' as const })),
	];
	const portraits = new Map<string, string>();
	for (const { release, type } of credits) {
		const entity = entityByTitle.get(`${type}:${release.id}`);
		if (!entity) {
			continue;
		}

		for (const [index, credit] of (release.cast ?? []).entries()) {
			if (credit.profilePath) {
				portraits.set(credit.name, credit.profilePath);
			}
			const key = castKey(credit.character, credit.name);
			const alias = () =>
				[...characters.values()].find(
					(character) =>
						character.actors.some((actor) => actor.name === credit.name) &&
						isSameRole(character.name, credit.character),
				)?.id;
			const id = roles.get(key) ?? alias() ?? `credit-${type}-${release.id}-${index}`;
			const existing = characters.get(id);
			const actor = { name: credit.name, entity: entity.id };

			if (existing) {
				if (!existing.actors.some((item) => item.name === actor.name && item.entity === actor.entity)) {
					characters.set(id, {
						...existing,
						actors: [...existing.actors, actor],
						entities: existing.entities.includes(entity.id) ? existing.entities : [...existing.entities, entity.id],
					});
				}
			} else {
				characters.set(id, { id, name: credit.character, group: entity.era, about: '', actors: [actor], entities: [entity.id] });
				roles.set(key, id);
			}
		}
	}

	return [...characters.values()].map((character) => ({
		...character,
		actors: character.actors.map((actor) => ({
			...actor,
			profilePath: portraits.get(actor.name),
		})),
	}));
}

export function worldGuide(slug: string): WorldGuide | undefined {
	if (!Object.hasOwn(WORLD_GUIDES, slug)) {
		return undefined;
	}

	const guide = WORLD_GUIDES[slug];
	const catalog = releaseCatalog[slug];
	if (!guide || !catalog) {
		return guide;
	}

	const movies = new Map(catalog.movies.map((release) => [release.id, release]));
	const series = new Map(catalog.series.map((release) => [release.id, release]));
	const entities = guide.entities.map((entity) => {
		if (!entity.tmdb) {
			return entity;
		}

		const titles = entity.tmdb.type === 'tv' ? series : movies;
		const release = titles.get(entity.tmdb.id);
		if (!release) {
			return entity;
		}

		titles.delete(release.id);
		return { ...entity, released: release.released };
	});

	const catalogEntries = (titles: Iterable<WorldRelease>, type: 'movie' | 'tv'): GuideEntity[] =>
		Array.from(titles, ({ id, title, released }) => ({
			id: `catalog-${type}-${id}`,
			kind: type === 'tv' ? 'series' : 'movie',
			title,
			released,
			releasedLabel: released.slice(0, 4),
			tmdb: { type, id },
			era: '',
			storyLabel: '',
			storyOrder: 0,
			releaseOnly: true,
		}));

	const allEntities = [...entities, ...catalogEntries(movies.values(), 'movie'), ...catalogEntries(series.values(), 'tv')];
	const screenGroups = SCREEN_STORY_ORDER[slug] ?? [];
	const eras = screenGroups.map(({ name }, index) => ({
		id: guide.eras.find((era) => era.name === name)?.id ?? `screen-${index + 1}`,
		name,
		order: index + 1,
	}));
	const placements = new Map(screenGroups.flatMap(({ titles }, groupIndex) =>
		titles.map(([key, storyLabel], index) => [key, {
			era: eras[groupIndex].id,
			storyLabel,
			storyOrder: index + 1,
			releaseOnly: false,
		}] as const),
	));
	const placedEntities = allEntities.map((entity) => {
		const placement = entity.tmdb && placements.get(`${entity.tmdb.type}:${entity.tmdb.id}`);
		return placement ? { ...entity, ...placement } : entity;
	});

	return {
		...guide,
		eras: [...eras, ...guide.eras.filter((era) => !eras.some((group) => group.id === era.id))],
		entities: placedEntities,
		characters: addScreenCredits(guide, placedEntities, catalog),
		sources: [...guide.sources, 'TMDB for film and series releases and cast'],
	};
}
