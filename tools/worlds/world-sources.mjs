/**
 * What counts as a film or a series of each world, by TMDB search names (the first hit is used).
 * `collections`: TMDB collections; `movies`: single films as "Title (year)"; `tv`: series by name;
 * `movieKeywords` / `tvKeywords`: TMDB keyword ids for universes that have no collection (Marvel, DC).
 * `tools/worlds/count-worlds.mjs` turns this into the counts shown on the world cards.
 */
export const WORLD_SOURCES = {
	'middle-earth': { collections: ['The Lord of the Rings Collection', 'The Hobbit Collection', 'The Lord of the Rings (Animated) Collection'], movies: ['The Lord of the Rings: The War of the Rohirrim (2024)', 'The Lord of the Rings (1978)'], tv: ['The Lord of the Rings: The Rings of Power'] },
	marvel: { exclude: /Holiday Special|All Roads Lead|Slingshot|Marvel Studios|MPower|WHIH|Podcast|Legends|Assembled/, movieKeywords: [180547], tvKeywords: [180547], collections: ['X-Men Collection', 'Spider-Man Collection', 'The Amazing Spider-Man Collection', 'Spider-Man: Spider-Verse Collection', 'Deadpool Collection', 'Venom Collection', 'The Wolverine Collection'], tv: ["Marvel's Agents of S.H.I.E.L.D.", "Marvel's Daredevil", 'Daredevil: Born Again'] },
	dc: { exclude: /Etta/, movieKeywords: [229266], movies: ['Superman (2025)'], collections: ['Batman Collection', 'The Dark Knight Collection', 'The Batman Collection', 'Superman Collection', 'Wonder Woman Collection', 'Aquaman Collection', 'Shazam! Collection', 'Joker Collection', 'Suicide Squad Collection'], tv: ['#225171', 'Superman & Lois', 'Peacemaker', 'The Penguin', 'Arrow', 'The Flash', 'Supergirl', 'Gotham', '#75450', 'Smallville'] },
	'star-wars': { collections: ['Star Wars Collection'], movies: ['Rogue One: A Star Wars Story (2016)', 'Solo: A Star Wars Story (2018)', 'Star Wars: The Clone Wars (2008)'], tv: ['The Mandalorian', 'Andor', 'Ahsoka', 'Star Wars: The Clone Wars', 'Star Wars Rebels', 'Star Wars: The Bad Batch', 'Obi-Wan Kenobi', 'The Book of Boba Fett', 'Star Wars: Visions', 'Star Wars: Skeleton Crew'] },
	'wizarding-world': { collections: ['Harry Potter Collection', 'Fantastic Beasts Collection'], tv: [] },
	westeros: { tv: ['Game of Thrones', 'House of the Dragon', 'A Knight of the Seven Kingdoms'] },
	'star-trek': { collections: ['Star Trek: The Original Series Collection', 'Star Trek: The Next Generation Collection', 'Star Trek: Alternate Reality Collection'], movies: ['Star Trek: Section 31 (2025)'], tv: ['Star Trek', 'Star Trek: The Next Generation', 'Star Trek: Deep Space Nine', 'Star Trek: Voyager', 'Star Trek: Enterprise', 'Star Trek: Discovery', 'Star Trek: Picard', 'Star Trek: Lower Decks', 'Star Trek: Prodigy', 'Star Trek: Strange New Worlds', 'Star Trek: The Animated Series'] },
	'the-walking-dead': { tv: ['The Walking Dead', 'Fear the Walking Dead', 'The Walking Dead: World Beyond', 'Tales of the Walking Dead', 'The Walking Dead: Dead City', 'The Walking Dead: Daryl Dixon', 'The Walking Dead: The Ones Who Live'] },
	dune: { collections: ['Dune Collection'], movies: ['Dune (1984)'], tv: ['Dune: Prophecy', 'Frank Herbert\'s Dune'] },
	'the-witcher': { movies: ['The Witcher: Nightmare of the Wolf (2021)', 'The Witcher: Sirens of the Deep (2025)'], tv: ['The Witcher', 'The Witcher: Blood Origin'] },
	'alien-predator': { collections: ['#8091', 'Predator Collection', 'AVP Collection'], movies: ['Prometheus (2012)', 'Alien: Covenant (2017)', 'Alien: Romulus (2024)'], tv: ['Alien: Earth'] },
	'the-matrix': { collections: ['The Matrix Collection'], movies: ['The Animatrix (2003)'], tv: [] },
	terminator: { collections: ['The Terminator Collection'], tv: ['Terminator: The Sarah Connor Chronicles', 'Terminator Zero'] },
	'planet-of-the-apes': { collections: ['Planet of the Apes (Original) Collection', 'Planet of the Apes (Reboot) Collection'], movies: ['Planet of the Apes (2001)'], tv: ['Planet of the Apes', 'Return to the Planet of the Apes'] },
	'resident-evil': { collections: ['Resident Evil Collection', 'Resident Evil (Animated) Collection'], movies: ['Resident Evil: Welcome to Raccoon City (2021)', 'Resident Evil: Death Island (2023)'], tv: ['Resident Evil', 'Resident Evil: Infinite Darkness'] },
	underworld: { collections: ['Underworld Collection'], tv: [] },
	'james-bond': { collections: ['James Bond Collection'], tv: ['007: Road to a Million'] },
	'fast-furious': { collections: ['The Fast and the Furious Collection'], movies: [], tv: ['Fast & Furious Spy Racers'] },
	'mission-impossible': { collections: ['Mission: Impossible Collection'], tv: ['Mission: Impossible'] },
	'jurassic-park': { collections: ['Jurassic Park Collection'], tv: ['Jurassic World Camp Cretaceous', 'Jurassic World: Chaos Theory'] },
	'john-wick': { collections: ['John Wick Collection'], movies: ['Ballerina (2025)'], tv: ['The Continental: From the World of John Wick'] },
	halo: { tv: ['Halo', 'Halo Legends', '#56295', '#61634'] },
	'mortal-kombat': { collections: ['Mortal Kombat Collection', 'Mortal Kombat (Reboot) Collection', 'Mortal Kombat Legends Collection'], tv: ['Mortal Kombat: Conquest', 'Mortal Kombat: Legacy'] },
};
