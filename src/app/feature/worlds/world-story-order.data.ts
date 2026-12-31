/** Screen title placements grouped by continuity. Series and anthologies may span several entries. */
type StoryGroup = {
	name: string;
	titles: ReadonlyArray<readonly [key: string, when: string]>;
};

export const SCREEN_STORY_ORDER: Readonly<Partial<Record<string, readonly StoryGroup[]>>> = {
	"marvel": [
		{
			name: "Infinity Saga",
			titles: [
				["movie:1771", "World War II"],
				["tv:61550","Peggy Carter’s work after World War II"],
				["movie:299537", "1995"],
				["movie:1726", "Tony becomes Iron Man"],
				["movie:10138", "Stark Expo"],
				["movie:1724", "Banner on the run"],
				["movie:10195", "Thor arrives on Earth"],
				["movie:24428", "Battle of New York"],
				["movie:76338", "The Convergence"],
				["movie:68721", "After the Battle of New York"],
				["movie:100402", "The fall of S.H.I.E.L.D."],
				["tv:1403","Begins after the Battle of New York and spans several timelines"],
				["movie:118340", "The Guardians form"],
				["movie:283995", "After the Guardians form"],
				["tv:232125","Groot’s early adventures"],
				["movie:99861", "Ultron and Sokovia"],
				["movie:102899", "Scott Lang becomes Ant-Man"],
				["movie:271110", "The Avengers split"],
				["movie:497698", "After Civil War"],
				["movie:284054", "T’Challa’s coronation"],
				["movie:315635", "Peter after Civil War"],
				["movie:284052", "Strange trains in the mystic arts"],
				["movie:284053", "Asgard falls"],
				["movie:363088", "Before and during the Snap"],
				["movie:299536", "Thanos collects the Stones"],
				["movie:299534", "The Avengers undo the Snap"],
			],
		},
		{
			name: "MCU after Endgame",
			titles: [
				["tv:85271", "After the Blip"],
				["tv:88396", "After the Blip"],
				["movie:429617", "Peter’s school trip"],
				["movie:634649", "After Peter’s identity becomes public"],
				["movie:566525", "Shang-Chi confronts the Ten Rings"],
				["movie:524434", "Present-day return with historical flashbacks"],
				["movie:453395", "After WandaVision"],
				["tv:88329", "Christmas in New York"],
				["tv:92749", "Marc confronts his past"],
				["tv:92782", "Kamala discovers her powers"],
				["movie:616037", "Thor faces Gorr"],
				["movie:505642", "After T’Challa’s death"],
				["tv:114471","Riri works in Chicago after Wakanda Forever"],
				["movie:640146", "The Quantum Realm expedition"],
				["movie:447365", "Rocket’s past returns"],
				["tv:114472", "Skrull infiltration"],
				["movie:609681", "After Ms. Marvel"],
				["tv:122226", "After Hawkeye"],
				["tv:92783","Jennifer Walters becomes She-Hulk"],
				["tv:138501", "After WandaVision"],
				["tv:213375","Vision’s story after WandaVision"],
				["movie:822119", "Sam Wilson as Captain America"],
				["movie:986056", "Valentina gathers a team"],
				["movie:969681", "Peter’s life after No Way Home"],
				["movie:1003596", "Avengers crossover in the Multiverse Saga"],
			],
		},
		{
			name: "Standalone MCU stories",
			titles: [
				["movie:894205", "A gathering of monster hunters"],
				["tv:198178", "Simon Williams pursues an acting career"],
			],
		},
		{
			name: "Alternate MCU branches",
			titles: [
				["tv:84958", "Time Variance Authority and branching timelines"],
				["tv:91363", "Alternate MCU histories"],
				["movie:617126", "Retro-futurist alternate Earth"],
				["tv:138502","Continuation of the 1990s animated series"],
				["tv:138503", "Alternate Peter Parker"],
				["tv:138505", "Alternate outbreak timeline"],
				["tv:241388", "Anthology across Wakandan history"],
			],
		},
		{
			name: "Fox X-Men films in viewing order",
			titles: [
				["movie:36657", "The first X-Men mission on film"],
				["movie:36658", "The attack on Xavier’s school"],
				["movie:36668", "The mutant cure"],
				["movie:2080", "Logan’s earlier history"],
				["movie:49538", "Cold War origins"],
				["movie:76170", "Logan in Japan"],
				["movie:127585", "The timeline branches in 1973"],
				["movie:246655", "1980s branch"],
				["movie:320288", "1990s branch"],
				["movie:263115", "Logan’s later years"],
			],
		},
		{
			name: "Deadpool and crossover films",
			titles: [
				["movie:293660", "Wade becomes Deadpool"],
				["movie:383498", "Cable arrives"],
				["movie:533535", "The Time Variance Authority intervenes"],
			],
		},
		{
			name: "Raimi Spider-Man films",
			titles: [
				["movie:557", "Peter becomes Spider-Man"],
				["movie:558", "Peter faces Doctor Octopus"],
				["movie:559", "Peter encounters the symbiote"],
			],
		},
		{
			name: "Amazing Spider-Man films",
			titles: [
				["movie:1930", "Peter faces the Lizard"],
				["movie:102382", "Peter faces Electro"],
			],
		},
		{
			name: "Spider-Verse animated films",
			titles: [
				["movie:324857", "Miles meets other Spider-People"],
				["movie:569094", "Miles encounters the Spider Society"],
			],
		},
		{
			name: "Venom films",
			titles: [
				["movie:335983", "Eddie bonds with Venom"],
				["movie:580489", "Carnage emerges"],
				["movie:912649", "Eddie and Venom on the run"],
			],
		},
		{
			name: "Marvel street-level stories",
			titles: [
				["tv:61889","Matt Murdock becomes Daredevil"],
				["tv:38472","Jessica investigates Kilgrave"],
				["tv:62126","Luke returns to Harlem"],
				["tv:62127","Danny returns to New York"],
				["tv:62285","The street-level heroes unite"],
				["tv:67178","Frank Castle’s solo story"],
				["tv:202555","Matt and Fisk return"],
				["movie:1439930","Frank Castle’s later story"],
			],
		},
		{
			name: "Other Marvel television stories",
			titles: [
				["tv:67466","The Runaways uncover their parents’ secret"],
				["tv:66190","Tandy and Tyrone discover their powers"],
				["tv:68716","The royal family flees Attilan"],
				["tv:88987","The Helstrom siblings confront their family history"],
			],
		},
	],
	"dc": [
		{
			name: "Nolan film continuity",
			titles: [
				["movie:272", "Bruce becomes Batman"],
				["movie:155", "The Joker’s campaign"],
				["movie:49026", "Eight years after The Dark Knight"],
			],
		},
		{
			name: "Burton and Schumacher Batman films",
			titles: [
				["movie:268", "Batman faces the Joker"],
				["movie:364", "The Penguin’s rise"],
				["movie:414", "Bruce meets Dick Grayson"],
				["movie:415", "Batman and Robin face Mr. Freeze"],
			],
		},
		{
			name: "Classic Superman films",
			titles: [
				["movie:1924", "Clark arrives in Metropolis"],
				["movie:8536", "General Zod arrives"],
				["movie:9531", "Superman faces a computer threat"],
				["movie:11411", "The Nuclear Man conflict"],
			],
		},
		{
			name: "New DC Universe",
			titles: [
				["tv:219543", "Task Force M’s first mission"],
				["movie:1061474", "The crisis in Metropolis"],
			],
		},
		{
			name: "DCEU film continuity",
			titles: [
				["movie:297762", "World War I"],
				["movie:464052", "1984"],
				["movie:49521", "First contact with Kryptonians"],
				["movie:209112", "After the Battle of Metropolis"],
				["movie:297761", "Task Force X assembles"],
				["movie:141052", "Justice League forms"],
				["movie:297802", "Arthur claims Atlantis"],
				["movie:287947", "Billy gains his powers"],
				["movie:495764", "Harley after leaving the Joker"],
				["movie:436969", "Task Force X goes to Corto Maltese"],
				["tv:110492", "Begins after Corto Maltese"],
				["movie:436270", "Teth-Adam awakens"],
				["movie:594767", "Billy’s family faces the Daughters of Atlas"],
				["movie:298618", "Barry changes the timeline"],
				["movie:565770", "Jaime finds the Scarab"],
				["movie:572802", "Arthur returns to Atlantis"],
			],
		},
		{
			name: "Alternate Justice League cut",
			titles: [
				["movie:791373", "The League forms in an alternate cut"],
			],
		},
		{
			name: "The Batman continuity",
			titles: [
				["movie:414906", "Batman’s second year"],
				["tv:194764", "After the flood in Gotham"],
			],
		},
		{
			name: "Joker film continuity",
			titles: [
				["movie:475557", "Arthur becomes Joker"],
				["movie:889737", "Arthur faces trial"],
			],
		},
		{
			name: "Arrowverse series",
			titles: [
				["tv:1412", "Oliver returns to Starling City"],
				["tv:60735", "Barry becomes the Flash"],
				["tv:62688", "Kara becomes Supergirl"],
			],
		},
		{
			name: "Other live-action DC continuities",
			titles: [
				["tv:60708", "Bruce Wayne’s childhood"],
				["tv:4604", "Clark before Superman"],
				["tv:75450", "Dick and the Titans"],
				["tv:95057", "Clark and Lois return to Smallville"],
			],
		},
	],
	"star-trek": [
		{
			name: "Prime timeline",
			titles: [
				["movie:199", "2063 and the 24th century"],
				["tv:314", "22nd century"],
				["tv:67198", "Starts in the 23rd century and later jumps to the 32nd century"],
				["tv:103516", "23rd century before the original series"],
				["tv:253", "Kirk’s five-year mission"],
				["tv:1992", "Kirk-era animated adventures"],
				["movie:152", "Kirk returns to command"],
				["movie:154", "Khan returns"],
				["movie:157", "Immediately after The Wrath of Khan"],
				["movie:168", "After The Search for Spock"],
				["movie:172", "The new Enterprise-A"],
				["movie:174", "The Klingon peace talks"],
				["movie:1114894","The early 24th century and Rachel Garrett’s service"],
				["tv:655", "24th-century Enterprise-D"],
				["tv:580", "Overlaps The Next Generation and continues into the Dominion War"],
				["tv:1855", "24th-century voyage in the Delta Quadrant"],
				["movie:193", "End of the Enterprise-D"],
				["movie:200", "The Ba’ku incident"],
				["movie:201", "Romulan succession crisis"],
				["tv:85948", "After Nemesis"],
				["tv:106393", "After Voyager’s return"],
				["tv:85949", "Late 24th and early 25th centuries"],
			],
		},
		{
			name: "Kelvin timeline",
			titles: [
				["movie:13475", "Alternate origins of Kirk and Spock"],
				["movie:54138", "The Enterprise faces Khan"],
				["movie:188927", "During the Enterprise’s five-year mission"],
			],
		},
	],
	"star-wars": [
		{
			name: "Fall of the Jedi",
			titles: [
				["movie:1893", "32 BBY"],
				["movie:1894", "22 BBY"],
				["movie:12180", "Opening of the Clone Wars"],
				["tv:4194", "Clone Wars, with a finale overlapping Order 66"],
				["movie:1895", "19 BBY"],
			],
		},
		{
			name: "Reign of the Empire",
			titles: [
				["tv:105971", "After Order 66"],
				["movie:348350", "Imperial rule"],
				["tv:92830", "9 BBY"],
				["tv:83867", "Lead-up to Rogue One"],
				["tv:60554", "Formation of the Rebel Alliance"],
				["movie:330459", "Immediately before A New Hope"],
			],
		},
		{
			name: "Age of Rebellion",
			titles: [
				["movie:11", "Battle of Yavin"],
				["movie:1891", "3 ABY"],
				["movie:1892", "4 ABY"],
			],
		},
		{
			name: "New Republic",
			titles: [
				["tv:82856", "Early New Republic"],
				["tv:115036", "After the first two seasons of The Mandalorian"],
				["tv:114461", "Search for Thrawn"],
				["tv:202879", "New Republic era"],
			],
		},
		{
			name: "Rise of the First Order",
			titles: [
				["movie:140607", "34 ABY"],
				["movie:181808", "Immediately after The Force Awakens"],
				["movie:181812", "35 ABY"],
			],
		},
		{
			name: "Non-canon anthology",
			titles: [
				["tv:114478", "Independent short films"],
			],
		},
	],
	"wizarding-world": [
		{
			name: "1920s wizarding world",
			titles: [
				["movie:259316", "1926"],
				["movie:338952", "After the New York incident"],
				["movie:338953", "Grindelwald seeks political power"],
			],
		},
		{
			name: "Harry’s school years",
			titles: [
				["movie:671", "First year"],
				["movie:672", "Second year"],
				["movie:673", "Third year"],
				["movie:674", "Fourth year"],
				["movie:675", "Fifth year"],
				["movie:767", "Sixth year"],
				["movie:12444", "Search for Horcruxes"],
				["movie:12445", "Battle of Hogwarts"],
			],
		},
	],
	"the-walking-dead": [
		{
			name: "AMC television continuity",
			titles: [
				["tv:62286", "Begins at the outbreak"],
				["tv:1402", "Begins after the outbreak"],
				["tv:94305", "Ten years after the outbreak"],
				["tv:206586", "Rick’s captivity and reunion"],
				["tv:211684", "After the main series"],
				["tv:194583", "Years after the main series"],
			],
		},
		{
			name: "AMC anthology",
			titles: [
				["tv:136248", "Multiple points in the outbreak"],
			],
		},
	],
	"dune": [
		{
			name: "Villeneuve film continuity",
			titles: [
				["tv:90228", "Thousands of years before Paul"],
				["movie:438631", "Paul arrives on Arrakis"],
				["movie:693134", "Paul joins the Fremen"],
				["movie:1170608", "After Paul’s rise"],
			],
		},
		{
			name: "Earlier screen adaptations",
			titles: [
				["movie:841", "David Lynch film adaptation"],
				["tv:19566", "Miniseries adaptation of the first novel"],
			],
		},
	],
	"the-witcher": [
		{
			name: "Netflix continuity",
			titles: [
				["tv:106541", "Before the Conjunction"],
				["movie:666243", "Vesemir before Geralt’s story"],
				["tv:71912", "Geralt and Ciri converge"],
				["movie:1203329", "During the first season of The Witcher"],
			],
		},
	],
	"alien-predator": [
		{
			name: "Alien films",
			titles: [
				["movie:70981", "Prometheus expedition"],
				["movie:126889", "After Prometheus"],
				["tv:157239", "2120"],
				["movie:348", "2122"],
				["movie:945961", "Between Alien and Aliens"],
				["movie:679", "2179"],
				["movie:8077", "Immediately after Aliens"],
				["movie:8078", "2379"],
			],
		},
		{
			name: "Predator films",
			titles: [
				["movie:766507", "1719"],
				["movie:106", "1987"],
				["movie:169", "1997"],
				["movie:34851", "Hunt on an alien game preserve"],
				["movie:346910", "Modern military encounter"],
				["movie:1242898", "Future-set story"],
			],
		},
		{
			name: "Alien vs. Predator crossover",
			titles: [
				["movie:395", "Antarctic expedition"],
				["movie:440", "Immediately after the expedition"],
			],
		},
	],
	"the-matrix": [
		{
			name: "Original film continuity",
			titles: [
				["movie:603", "Neo joins the resistance"],
				["movie:604", "Zion under threat"],
				["movie:605", "Battle for Zion"],
				["movie:624860", "After the original trilogy"],
			],
		},
		{
			name: "Animated anthology",
			titles: [
				["movie:55931", "Stories spanning the machine war and the Matrix"],
			],
		},
	],
	"terminator": [
		{
			name: "Rise of the Machines branch",
			titles: [
				["movie:296", "John’s adulthood"],
				["movie:534", "Future human resistance"],
			],
		},
		{
			name: "Alternate screen timelines",
			titles: [
				["movie:87101", "A rewritten 1984 and its aftermath"],
				["tv:433", "TV continuation after Judgment Day"],
				["tv:239287", "Parallel events around Judgment Day in Japan"],
			],
		},
	],
	"planet-of-the-apes": [
		{
			name: "Caesar continuity",
			titles: [
				["movie:61791", "Caesar’s origins"],
				["movie:119450", "After the pandemic"],
				["movie:281338", "War with human soldiers"],
				["movie:653346", "Generations after Caesar"],
			],
		},
		{
			name: "Original films in viewing order",
			titles: [
				["movie:871", "Taylor arrives on Earth"],
				["movie:1685", "Brent follows Taylor"],
				["movie:1687", "Apes travel into Earth’s past"],
				["movie:1688", "Caesar leads an uprising"],
				["movie:1705", "Early ape civilization"],
			],
		},
		{
			name: "Separate screen adaptations",
			titles: [
				["movie:869", "Tim Burton film"],
				["tv:19", "Live-action TV continuity"],
				["tv:12443", "Animated TV continuity"],
			],
		},
	],
	"resident-evil": [
		{
			name: "Alice film continuity",
			titles: [
				["movie:1576", "Outbreak in the Hive"],
				["movie:1577", "Raccoon City outbreak"],
				["movie:7737", "After the outbreak spreads"],
				["movie:35791", "Alice searches for survivors"],
				["movie:71679", "Alice is held by Umbrella"],
				["movie:173897", "Return to the Hive"],
			],
		},
		{
			name: "Animated screen stories",
			titles: [
				["movie:13648", "Airport outbreak"],
				["tv:110642", "White House investigation"],
				["movie:133121", "Eastern European conflict"],
				["movie:400136", "New York outbreak"],
				["movie:1083862", "Alcatraz investigation"],
			],
		},
		{
			name: "Other live-action adaptations",
			titles: [
				["movie:460458", "Raccoon City reimagining"],
				["tv:108296", "New Raccoon City and post-outbreak timelines"],
			],
		},
	],
	"underworld": [
		{
			name: "Film continuity",
			titles: [
				["movie:12437", "Lycan uprising"],
				["movie:277", "Selene discovers Michael"],
				["movie:834", "After Selene breaks with the coven"],
				["movie:52520", "After the Purge begins"],
				["movie:346672", "Conflict over the vampire covens"],
			],
		},
	],
	"james-bond": [
		{
			name: "Classic Eon films in viewing order",
			titles: [
				["movie:646", "Jamaica"],
				["movie:657", "Istanbul"],
				["movie:658", "Fort Knox"],
				["movie:660", "Missing nuclear weapons"],
				["movie:667", "Japan"],
				["movie:668", "Blofeld and Tracy"],
				["movie:681", "Diamond smuggling"],
				["movie:253", "Mr. Big’s operation"],
				["movie:682", "Scaramanga’s challenge"],
				["movie:691", "Missing submarines"],
				["movie:698", "Drax’s space project"],
				["movie:699", "The missing transmitter"],
				["movie:700", "The Fabergé egg"],
				["movie:707", "Zorin’s microchip plan"],
				["movie:708", "The defection"],
				["movie:709", "Bond leaves MI6"],
				["movie:710", "The GoldenEye weapon"],
				["movie:714", "Carver’s news empire"],
				["movie:36643", "The oil pipeline"],
				["movie:36669", "Bond returns from captivity"],
			],
		},
		{
			name: "Daniel Craig film continuity",
			titles: [
				["movie:36557", "Bond gains 00 status"],
				["movie:10764", "Immediately after Casino Royale"],
				["movie:37724", "Attack on MI6"],
				["movie:206647", "Bond investigates Spectre"],
				["movie:370172", "After Bond leaves active service"],
			],
		},
		{
			name: "Independent film",
			titles: [
				["movie:36670", "An alternate adaptation of Thunderball"],
			],
		},
	],
	"fast-furious": [
		{
			name: "Main film continuity",
			titles: [
				["movie:9799", "Brian goes undercover"],
				["movie:584", "Brian in Miami"],
				["movie:13804", "Brian and Dom reunite"],
				["movie:51497", "The Rio heist"],
				["movie:82992", "Hobbs recruits Dom"],
				["movie:9615", "After the London mission"],
				["movie:168259", "After Han’s crash"],
				["movie:337339", "Cipher recruits Dom"],
				["movie:384018", "Hobbs and Shaw work together"],
				["movie:385128", "Jakob returns"],
				["movie:385687", "Revenge for the Rio heist"],
			],
		},
		{
			name: "Animated spin-off",
			titles: [
				["tv:95594", "Tony Toretto’s undercover missions"],
			],
		},
	],
	"mission-impossible": [
		{
			name: "Ethan Hunt film continuity",
			titles: [
				["movie:954", "Prague mission"],
				["movie:955", "Chimera outbreak threat"],
				["movie:956", "Davian targets Ethan’s family"],
				["movie:56292", "The IMF is disavowed"],
				["movie:177677", "Syndicate investigation"],
				["movie:353081", "Plutonium crisis"],
				["movie:575264", "The Entity emerges"],
				["movie:575265", "Continuation of the Entity mission"],
			],
		},
		{
			name: "Original television series",
			titles: [
				["tv:4357", "The Briggs and Phelps IMF teams"],
			],
		},
	],
	"jurassic-park": [
		{
			name: "Film continuity",
			titles: [
				["movie:329", "First park visit"],
				["movie:330", "Isla Sorna expedition"],
				["movie:331", "Return to Isla Sorna"],
				["movie:135397", "The park reopens"],
				["tv:93741", "Begins during the Jurassic World evacuation"],
				["movie:351286", "Isla Nublar evacuation"],
				["tv:237512", "After Camp Cretaceous"],
				["movie:507086", "Dinosaurs live outside the islands"],
				["movie:1234821", "Five years after Dominion"],
			],
		},
	],
	"john-wick": [
		{
			name: "Main film continuity",
			titles: [
				["tv:72710", "New York Continental in the 1970s"],
				["movie:245891", "John returns to the underworld"],
				["movie:324552", "Santino calls in a debt"],
				["movie:458156", "John breaks Continental rules"],
				["movie:541671", "During the Chapter 3 period"],
				["movie:603692", "After John’s break with the High Table"],
			],
		},
	],
	"halo": [
		{
			name: "Core continuity screen companions",
			titles: [
				["tv:56295", "Covenant attack on the military academy"],
				["tv:61634", "Before Halo 5"],
			],
		},
		{
			name: "Halo animated anthology",
			titles: [
				["tv:60879", "Stories from different eras"],
			],
		},
	],
	"mortal-kombat": [
		{
			name: "1995 film continuity",
			titles: [
				["movie:9312", "Earthrealm tournament"],
				["movie:9823", "After the tournament"],
			],
		},
		{
			name: "Reboot films",
			titles: [
				["movie:460465", "Cole Young learns about the tournament"],
				["movie:931285", "Earthrealm faces the next tournament"],
			],
		},
		{
			name: "Legends animated films",
			titles: [
				["movie:664767", "Scorpion enters the tournament"],
				["movie:841755", "After Scorpion’s Revenge"],
				["movie:1007401", "Kenshi confronts Kano"],
				["movie:1034062", "Johnny Cage in 1980s Hollywood"],
			],
		},
		{
			name: "Live-action television stories",
			titles: [
				["tv:237", "The era of the Great Kung Lao"],
				["tv:61579", "Independent retellings of character origins"],
			],
		},
	],
};
