# Movieton world guide research

Research references for all 23 worlds in Movieton. Years beside titles are release years. The examples below document selected story and character decisions. The complete configured film and TV release catalog lives alongside the guide data.

## How Middle-earth is made

The [guide data](../src/app/feature/worlds/guide.middle-earth.ts) and [schema](../src/app/feature/worlds/guide.model.ts) supply four views. Releases use premiere or publication date. Story uses its own era, date label, and sort order. Characters reference specific titles for appearances and actor credits, and relationship edges connect character IDs. Events link characters and titles and record both what happened and what changed.

The screen story file groups adaptations and reboots into named continuities. The TMDB catalog supplies release dates, title IDs, and principal cast. Hand-written story events, relationships and book or game entries use the franchise references below.

## Marvel

- **Release anchors**: Iron Man (2008), The Avengers (2012), Infinity War (2018), Endgame (2019)
- **Story, characters, and events**: Tony Stark and Steve Rogers are allies against Thanos. The Snap sets up Endgame. Keep comics, Fox and Sony continuities identifiable.
- [Source](https://www.disneyplus.com/explore/articles/marvel-movies-in-order)

## DC

- **Release anchors**: Man of Steel (2013), The Batman (2022), Creature Commandos (2024), Superman (2025)
- **Story, characters, and events**: Separate DCEU, standalone Batman, and new DCU. In the DCU, start with Task Force M’s first mission and Superman’s rivalry with Lex Luthor.
- [Source](https://www.dc.com/blog/2023/01/31/james-gunn-and-peter-safran-on-building-a-new-dc-universe)

## Star Wars

- **Release anchors**: A New Hope (1977), The Phantom Menace (1999), Revenge of the Sith (2005), The Mandalorian (2019)
- **Story, characters, and events**: Use official eras. Obi-Wan mentors Anakin. Order 66 marks the fall of the Jedi and the transition to the Empire. Label Legends separately.
- [Source](https://www.starwars.com/eras)

## Wizarding World

- **Release anchors**: Fantastic Beasts (2016 film), Philosopher’s Stone (1997 book), Hogwarts Legacy (2023 game)
- **Story, characters, and events**: Story starts earlier in the game’s 1800s and Newt’s 1920s. Harry, Ron, and Hermione meet in their first year at Hogwarts. Track game, book, and film versions separately.
- [Source](https://www.harrypotter.com/features/questions-answered-about-hogwarts-legacy-game)

## Westeros

- **Release anchors**: Game of Thrones (2011), House of the Dragon (2022), A Knight of the Seven Kingdoms (2026)
- **Story, characters, and events**: Story order is House, Knight, Thrones. Rhaenyra and Alicent lead opposing factions in the Dance. Dunk and Egg form a knight-and-squire pair. Keep the books separate.
- [Source](https://www.hbo.com/series/a-z)

## Star Trek

- **Release anchors**: The Original Series (1966), The Next Generation (1987), Enterprise (2001), Strange New Worlds (2022)
- **Story, characters, and events**: Prime chronology starts with Enterprise among these titles. Split Discovery’s early and far-future settings and label Kelvin separately. Pike commands Spock. First Contact establishes relations with the Vulcans.
- [Source](https://www.startrek.com/gallery/how-to-watch-every-star-trek-series-and-movie-in-the-right-order)

## The Walking Dead

- **Release anchors**: The Walking Dead (2010), Fear (2015), World Beyond (2020), Dead City (2023), The Ones Who Live (2024)
- **Story, characters, and events**: Use separate comics and TV tracks. Start Fear at the outbreak. Link Rick and Michonne’s reunion to The Ones Who Live, and Maggie and Negan’s alliance to Dead City.
- [Source](https://www.amc.com/blogs/every-season-of-the-walking-dead-series-will-be-available-for-the-first-time-ever-on-amc-january-7--1076213)

## Dune

- **Release anchors**: Dune (1965 novel), Dune Messiah (1969 novel), Dune (2021 film), Part Two (2024), Prophecy (2024)
- **Story, characters, and events**: Prophecy precedes Paul’s story. The fall of House Atreides sends Paul and Jessica into the desert. Track books and adaptations independently.
- [Source](https://www.penguinrandomhouse.com/series/AU8/dune/)

## The Witcher

- **Release anchors**: The Last Wish, The Witcher 3 (2015), The Witcher (2019), Blood Origin (2022)
- **Story, characters, and events**: Keep books, games and Netflix separate. Blood Origin depicts the Conjunction before the Netflix series. Link Geralt’s bond with Ciri to the Law of Surprise.
- [Source](https://www.netflix.com/tudum/articles/witcher-timeline-blood-origin)

## Alien and Predator

- **Release anchors**: Alien (1979), Predator (1987), Prey (2022), Romulus (2024), Alien: Earth (2025)
- **Story, characters, and events**: Split Alien, Predator and crossovers. In story order Prey comes before Predator. Alien: Earth precedes Alien, and Ripley’s Nostromo encounter precedes her return to LV-426.
- [Source](https://www.hulu.com/guides/alien-movies-in-order)

## The Matrix

- **Release anchors**: The Matrix (1999), Reloaded (2003), Revolutions (2003), The Animatrix (2003), Resurrections (2021)
- **Story, characters, and events**: Morpheus recruits Neo and Trinity becomes Neo’s ally and partner. Link the siege of Zion to Revolutions. Date Animatrix shorts individually.
- [Source](https://www.youtube.com/watch?v=zOh_pjoYTq8)

## Terminator

- **Release anchors**: The Terminator (1984), T2 (1991), Genisys (2015), Dark Fate (2019), Terminator Zero (2024)
- **Story, characters, and events**: Branch stories after T2. Sarah is John’s mother. Different T-800s threaten and protect the Connors. Keep Judgment Day dates branch-specific.
- [Source](https://www.youtube.com/watch?v=rrhpXGvAiAI)

## Planet of the Apes

- **Release anchors**: Planet of the Apes (1968), Rise (2011), Dawn (2014), War (2017), Kingdom (2024)
- **Story, characters, and events**: Separate the original, 2001 and reboot tracks. Caesar leads the apes’ escape in Rise. Noa’s story is generations after Caesar.
- [Source](https://www.20thcenturystudios.com/movies/rise-of-the-planet-of-the-apes)

## Resident Evil

- **Release anchors**: Resident Evil (1996), Resident Evil 2 (1998), Resident Evil 4 (2005), Resident Evil 7 (2017), Village (2021)
- **Story, characters, and events**: Chris and Jill investigate the mansion. Leon and Claire survive the Raccoon City outbreak. Tag remakes as versions and separate screen adaptations.
- [Source](https://game.capcom.com/residentevil/en/re-history.html)

## Underworld

- **Release anchors**: Underworld (2003), Evolution (2006), Rise of the Lycans (2009), Awakening (2012), Blood Wars (2016)
- **Story, characters, and events**: Start story order with Rise. Lucian and Sonja’s relationship crosses factions. Lucian leads the revolt against the vampires.
- [Source](https://www.sonypictures.com/movies/underworldriseofthelycans)

## James Bond

- **Release anchors**: Dr. No (1962), On Her Majesty’s Secret Service (1969), GoldenEye (1995), Casino Royale (2006), No Time to Die (2021)
- **Story, characters, and events**: Group by performer and track the Craig arc from Bond gaining 00 status. Vesper shapes Craig’s early Bond. Keep Fleming and non-Eon titles separate.
- [Source](https://www.007.com/the-films/)

## Fast & Furious

- **Release anchors**: The Fast and the Furious (2001), Tokyo Drift (2006), Fast Five (2011), Fast & Furious 6 (2013), Furious 7 (2015)
- **Story, characters, and events**: Dom and Brian go from adversaries to family. Han’s Tokyo crash links Tokyo Drift, which is set after Fast & Furious 6, to Furious 7.
- [Source](https://www.inverse.com/entertainment/fast-and-furious-viewing-order-correct-gear-shift-streaming)

## Mission: Impossible

- **Release anchors**: Mission: Impossible (1996), Ghost Protocol (2011), Rogue Nation (2015), Fallout (2018), The Final Reckoning (2025)
- **Story, characters, and events**: Separate the TV runs from the films. Ethan works with Luther and Benji. In Fallout, saving his team costs him the plutonium and starts the pursuit.
- [Source](https://www.paramountmovies.com/collections/mission-impossible-franchise)

## Jurassic Park

- **Release anchors**: Jurassic Park (1993), The Lost World (1997), Jurassic World (2015), Dominion (2022), Rebirth (2025)
- **Story, characters, and events**: Separate Crichton novels and screen versions. Grant and Sattler witness the first park’s collapse. Rebirth starts five story years after Dominion.
- [Source](https://prodau.universalpictures.com/micro/jurassic-world-rebirth)

## John Wick

- **Release anchors**: John Wick (2014), Chapter 2 (2017), Chapter 3 (2019), The Continental (2023), Chapter 4 (2023), Ballerina (2025)
- **Story, characters, and events**: Winston manages the Continental. A debt pulls John back in during Chapter 2. Track The Continental as a prequel and verify the exact Ballerina placement before ordering it.
- [Source](https://www.lionsgate.com/movies/john-wick-chapter-2)

## Halo

- **Release anchors**: The Fall of Reach (2001 novel), Combat Evolved (2001), Reach (2010), Infinite (2021), Halo (2022 TV)
- **Story, characters, and events**: Reach precedes Combat Evolved. Master Chief and Cortana are allies. The fall of Reach leads into the discovery of Halo. Separate TV’s Silver Timeline from core canon.
- [Source](https://www.halowaypoint.com/news/silver-debrief-a-new-beginning)

## Mortal Kombat

- **Release anchors**: Mortal Kombat (1992 game), Mortal Kombat (1995 film), Mortal Kombat (2011 game), Mortal Kombat 11 (2019), Mortal Kombat 1 (2023)
- **Story, characters, and events**: Split the original timeline, reboot, New Era, and film continuities. Liu Kang creates the New Era. Source Scorpion and Sub-Zero’s relationship individually for each branch.
- [Source](https://www.mortalkombat.com/en-th/faq)


## Additional sources for the in-app guides

These sources supplement the franchise overviews above with examples of title, cast, continuity, and story material.

- [Marvel](https://movies.disney.com/avengers-infinity-war)
- [Star Wars](https://www.starwars.com/databank/Obi-Wan-Kenobi)
- [Star Trek](https://www.startrek.com/news/origin-of-first-contact-day-explained)
- [The Walking Dead](https://www.netflix.com/tudum/articles/walking-dead-ones-who-live-netflix-date-cast-details)
- [Dune](https://www.dunemovie.com/characterart/)
- [The Witcher](https://www.netflix.com/tudum/articles/the-witcher-season-1-recap)
- [Alien and Predator](https://www.disneyplus.com/explore/articles/watch-the-alien-saga-in-order)
- [The Matrix](https://www.youtube.com/watch?v=ky7ksownEEE)
- [Terminator](https://www.paramount.com/movies/terminator-2-judgment-day)
- [Planet of the Apes](https://www.20thcenturystudios.com/movies/rise-of-the-planet-of-the-apes)
- [Underworld](https://www.sonypictures.com/movies/underworldriseofthelycans)
- [James Bond](https://www.007.com/the-films/casino-royale)
- [Fast & Furious](https://www.cbssports.com/general/news/the-remarkable-evolution-of-the-fast-and-furious-movie-franchise/)
- [Mission: Impossible](https://www.paramount.com/movies/mission-impossible-fallout)
- [Jurassic Park](https://www.universalproductsexperiences.com/businesses/live-entertainment/jurassic-park-in-concert)
- [John Wick](https://www.inverse.com/article/27761-john-wick-chapter-2-keanu-reeves-blood-oath-marker)
- [Halo](https://haloevolved.co/lore/timeline/battle-of-installation-04)
- [Mortal Kombat](https://warnerbrosgames.com/article/mk1)

## Expanded catalog coverage

The app uses the same TMDB collections, keywords and explicit title lists as the Library card counts. The checked-in release catalog supplies dates, TMDB IDs and up to four leading cast credits per title. Refresh it with `node tools/worlds/count-worlds.mjs --catalog`.

Story entries are grouped by continuity. Groups that span overlapping seasons, alternate universes, anthologies, or a viewing order identify that in their labels. The Bond competition show appears in Releases without an in-universe placement. TMDB principal credits supplement the hand-written character profiles and documented relationships.

- [Star Wars films and series guide](https://www.starwars.com/news/star-wars-movies-and-series-guide)
- [Predator films and chronology](https://www.hulu.com/guides/predator-movies)
- [Planet of the Apes watch guide](https://www.hulu.com/guides/planet-of-the-apes)
- [Jurassic timeline through Chaos Theory](https://www.syfy.com/syfy-wire/jurassic-world-timeline-explained-from-chaos-theory-to-dominion)
- [John Wick screen chronology](https://www.techradar.com/features/how-to-watch-the-john-wick-movies-in-order-chronological-where-to-stream-and-more)
- [Harry Potter reading order](https://www.harrypotter.com/features/handy-guide-to-reading-harry-potter-for-first-time)
- [A Song of Ice and Fire novels](https://www.penguinrandomhouse.com/series/SOO/a-song-of-ice-and-fire/)
- [Frank Herbert’s six Dune novels](https://www.penguinrandomhouse.com/books/667750/frank-herberts-dune-saga-collection-books-1---6-by-frank-herbert/)
- [Original Witcher games](https://www.thewitcher.com/us/en/classics)
- [Ian Fleming’s Bond library](https://ianfleming.com/ian-fleming/the-james-bond-library/)
- [Halo book guide](https://www.halowaypoint.com/news/official-halo-book-guide)
- [Capcom’s Resident Evil game history](https://game.capcom.com/residentevil/en/re-history.html)

## Comic and adaptation references

- [Marvel’s Fantastic Four reading guide](https://share.marvel.com/comics/discover/1233/start-here-fantastic-four)
- [DC’s Batman reading guide](https://www.dc.com/blog/2026-01-21/how-to-start-reading-batman-comics)
- [Image Comics’ The Walking Dead #1](https://imagecomics.com/comics/releases/the-walking-dead-1)
- [Dark Horse’s The Witcher comics](https://digital.darkhorse.com/series/526/the-witcher)
- [Lucasfilm’s High Republic publishing guide](https://www.starwars.com/news/star-wars-the-high-republic-is-here)
- [Lucasfilm’s Marvel Star Wars and Darth Vader series](https://www.starwars.com/news/sdcc-2014-inside-marvels-new-star-wars-comics-exclusive)
- [Tolkien Gateway’s Rankin/Bass Return of the King entry](https://tolkiengateway.net/wiki/Rankin/Bass%27_The_Return_of_the_King)
- [StarTrek.com’s Rachel Garrett and Section 31 guide](https://www.startrek.com/news/who-is-rachel-garrett)
