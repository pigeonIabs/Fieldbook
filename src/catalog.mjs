// SPDX-License-Identifier: AGPL-3.0-only
// Interoperability data for the v1 slot format. Only identifiers, short names,
// game rules and independently written action labels belong in this directory.
export const chapters = `Wildwoods|0
Mountaintops|20
Seaside|65
Settled Valley|114
Bug Country|167
Remote Isle|218
Underground|285
Tallest of Trees|353
Miniworld|421
Moon|500
Special Studies|717
Mr. E's Challenges|999`.split("\n").map((line, i) => {
  const [name, threshold] = line.split("|");
  return { number: i + 1, name, threshold: +threshold };
});

export const courses = [];
{
  let cur;
  for (const line of `=1-1|PansySan|Crazee Dayzee|1|3
3BigFlowerBloom	Bloom the three giant flowers
1GreenArch	Cover the arch in blossoms
2TimeFlower	Open every bud on the giant tree
1FlowerBloom	Carry a Crazee Dayzee past closed buds
1Mud	Get a Crazee Dayzee muddy
1MudWash	Rinse the mud off in water
1ThrowFlowerBloom	Toss a Crazee Dayzee to open buds
2FindSpecial	Find four colors of Crazee Dayzee
2FlowerBloomAllSpecial	Bloom the whole field in one color
1EatFruits	Feed a Crazee Dayzee an apple to change its color
1CultivationFruits	Grow apples from flower buds
1CorollaYoshi	Receive a flower crown
1GreenArchColorful	Bloom the arch in multiple colors
2Assemble	Gather five different colors together
1FlowerBloomOtherColor	Match blossoms to another Crazee Dayzee color
1Eaten	Taste a Crazee Dayzee
1Carried	Carry a Crazee Dayzee on your back
1Stepped	Stun a Crazee Dayzee by jumping on it
1Filled	Plant a Crazee Dayzee with a ground pound
1HitEgg	Stun a Crazee Dayzee with an egg
1Grown	Plant a Crazee Dayzee in water to grow grass
2TimeFlowerColorful	Bloom the giant tree in multiple colors
2FlowerBloomAll	Open every bud in the habitat
2FlowerBloomSquare	Bloom the area around the fallen tree
1GrownPansySanTree	Use the switch to grow a giant tree
1Bathing	Revive a wilted Crazee Dayzee with fresh water
1EatCapsium	Turn a Crazee Dayzee red with a pepper
1CultivationCapsium	Grow hot peppers from flower buds
1PullOutTurnip	Have three Crazee Dayzees pull up a heart turnip
1RecoveryFruits	Revive a wilted Crazee Dayzee using an apple
1RecoveryCapsium	Revive a wilted Crazee Dayzee using a pepper
2FlowerBloomAllWatageSanCourse	Bloom every flower in Scatterpuff Habitat
1SeaWater	Test seawater on a wilted Crazee Dayzee
=1-2|BudoBachi|Bunchabee|12|5|Glubbit|BudoBachi_GetFlowerAll,AwaAwaKaeru_PepperBubble
3GetFlowerAll	Recover the five flowers from the swarm
1GetFlower	Recover a stolen Smiley Flower
1BeehiveEat	Taste a hive
1BeehiveBreakRoom	Clear all five hives in the cave
2BeehiveBreakAll	Destroy all thirteen hives
2GetFlowerNotNoticed	Recover a Smiley Flower unnoticed
1DieEggOnce	Knock out a swarm with one egg
2DieColonyAll	Clear the large swarm in the upper left
1RestFlower	Lure a Bunchabee onto a blossom
2RestFlowerMany	Guide the swarm to a flowering tree
1GetFlowerBeforeSteal	Grab a Smiley Flower before the bees take it
1EatApple	Lure Bunchabees to an apple
1EatChili	Anger a Bunchabee with a hot pepper
1EatChiliCoolDown	Calm an angry Bunchabee with nectar
1Eaten	Taste a Bunchabee
1DieEgg	Hit a Bunchabee with an egg
1BreakKurumi	Crack a nut with a sting
1Honey	Coat a Bunchabee in honey
2DieAll	Defeat every Bunchabee in the habitat
2GetFlowerBeforeStealAll	Grab all five flowers before the bees can take them
1RestCorolla	Attract Bunchabees to your flower crown
1PansySanFriend	Draw a swarm to a Crazee Dayzee
1EatTogether	Swallow a group of feeding Bunchabees
1BeehiveBreakColony	Destroy the five hives guarded by the large swarm
1BreakRock	Use an angry Bunchabee to crack a rock
1DiePurple	Defeat a large Bunchabee
2PurpleBeehiveBreakAll	Clear the large bees and hives in the upper right
2DiePurpleAll	Defeat the large Bunchabees at all five sites
1HidePansySanTree	Find the bees hiding in a Crazee Dayzee tree
=1-3|WatageSan|Scatterpuff|15|3|Detonut|WatageSan_WitherDorishishi,BokanGuri_BreakRock2
3WitherDorishishi	Chase Hauger out of its den with fluff
2WitherWater	Lower the pond level with Scatterpuffs
2MakeSnowMan	Stack two fluff-covered tumbleweeds
1GrowEgg	Grow a Scatterpuff on an Egg Flower
1WitherApple	Let Scatterpuffs drain an apple
2BreakBigRock	Crack a large boulder with Scatterpuffs
1Eaten	Send fluff flying with your tongue
1AllGetCoin	Collect every Token from a fluffy golden bug
1SnowBall	Roll a tumbleweed through the fluff
1Slide	Slide down a fluff-covered slope
1WitherSmall	Cover a Crazee Dayzee in fluff
2MakeChiristmasTree	Coat the potted tree in fluff
1Hipdrop	Scatter a large puff with a ground pound
1Sprout	Grow a Scatterpuff on bare ground
2BreakSpecialRock	Weaken and smash the stone statue
1Beetle	Land fluff on the golden bug
2EmptyWater	Drain the pond completely
2ManyWatageSan	Fill the habitat with Scatterpuffs
1FindAllWatageSanType	Grow all four Scatterpuff forms
1SproutWaterWatageSan	Grow a waterlogged Scatterpuff
1SproutRock	Grow a Scatterpuff on rock
2FullDorishishiNest	Fill Hauger’s empty den with fluff
1BreakRock	Smash a rock weakened by fluff
1WitherFlowerBushes	Grow a large Scatterpuff in grass
1Damage	Clear a Scatterpuff with a Detonut
2BigBokanGuriBreak	Keep fluff off the nut and blast the giant Detonut
=1-4|GuwaGuwaDori|Croakaoke|7|4|Croakaoke|GuwaGuwaDori_Song
3Song	Complete the star song on the uphill choir
2SongSub1	Play the waltz by the bell flowers
1Sing	Step on the first three birds in order
2SongSub2	Play the bridge song beneath the large blue bird
2AutoPlaySong	Start the birthday song above the blue bird
1FreePerformance	Follow the bouncing nut’s underground tune
2SongSub4	Play the lamb song above the green bird
1SongKurumi	Let a falling nut play the birds
1Eat	Give a Croakaoke a note fruit
1EatRedPepper	Make a Croakaoke hop with a hot pepper
1RedPepperCold	Cool a pepper-fed bird in the pond
1AttachLeaves	Put a leaf on a bareheaded bird
2AllAttachLeaves	Replace the three missing leaf hats	3
1RedPepperPanic	Feed peppers to several birds together
2SongAnyWhere	Repeat the star song on the right-hand row
1SongPansySan	Let a Crazee Dayzee play the choir
1MatchingHands	Fill the birthday song’s pauses with Yoshi’s voice
1KurumiCrash	Let a pepper-fed bird crack a nut
1Eaten	Try eating a full-size Croakaoke
1Jump	Step on a Croakaoke to hear its call
1Dosilasofamiredo	Play a full descending scale
2YoshiSong	Copy the Crazee Dayzee’s tune yourself
1HighJump	Launch high from a Croakaoke
1KidFound	Find the small Croakaoke in the treetop
1KidEaten	Taste a small Croakaoke
1SingComplete	Play a full ascending scale
1Heart	Feed a Croakaoke a heart turnip
1Die	Catch a Croakaoke in a Detonut blast
2AllFine	Restore all five sick birds’ voices
1MakeVoice	Help a sick bird sing with note fruit
1MakeVoiceEatRedPepper	Give a sick bird a hot pepper
=1-5|AwaAwaKaeru|Glubbit|11|5
3PopBossBubble	Bump the bubble three times to free both captives
1Eaten	Taste a Glubbit
1BubbleSomething	Catch a creature in a bubble
2Rainbow	Ride bubbles high enough to find the rainbow
1Help	Rescue a Glubbit hanging from a branch
2RingMany	Hang three Glubbits from one branch
1MudBubble	Make a heavy bubble with a muddy Glubbit
1FruitsBubble	Enlarge a bubble with an apple
1BigMudBubble	Make a giant bubble with apple and mud
1Carryalot	Catch three creatures in one large bubble
1HeartBubble	Make a heart bubble with a heart turnip
1HeartMudBubble	Add mud to make a heavy heart bubble
2Pair	Use a heart-shaped bubble to catch two creatures
1PepperBubble	Make a bursting bubble with a hot pepper
1PepperMudBubble	Coat a pepper-fed Glubbit in mud for a heavier burst
1BudoBachi	Pop a bubble to defeat a Bunchabee
1DestroyFlowerBushes	Cut grass with a bursting mud bubble
1Sleep	Wake a sleeping Glubbit below ground
1HipDrop	Send a Glubbit underground with a ground pound
2ClimbTop	Reach the top of the giant lotus
1DestroyAllFallenLeaves	Clear all the leaf piles with bubbles
1WrapFlower	Enclose a blossom in a bubble
2WrapAllFlower	Enclose every blossom in bubbles
=2-1|HirariSan|Taggit|18|3
1Catch1	Befriend a Taggit by catching it
3Catch4	Befriend all five Taggits	5
2HitEgg	Hit a Taggit from behind with an egg
1Rope	Catch a Taggit on the vines
2River	Catch a Taggit upstream
2Kurumi	Catch a Taggit on a rolling nut
1Dash	Tag one at full running speed
1TakeBackFlower	Have a Taggit fetch a Smiley Flower
1Balloon	Catch a Taggit on a balloon plant
1HeartKabu	Dislodge the heart turnip with two Taggits
2House	Climb the roots to find the den
1BloomFlower	Have a Taggit carry a Crazee Dayzee to open buds
1GrassSlide	Slide down the grass into a Taggit
1ScatterFlower	Scatter petals from a flower-carrying Taggit
1Eaten	Taste a Taggit
1RootRope	Have a Taggit tug a root down
1HatenaCloud	Free a Winged Cloud from a Taggit
1OldHouse	Explore the old burrow below Croakaoke
1Gold	Run with a golden Taggit to collect every Token
1GetPansySan	Use a Taggit to retrieve the hidden Crazee Dayzee
1GetHirariSanGold	Reveal the golden Taggit in the leaves
1ScatterLeaves	Make a Taggit drop its load of leaves
1BalloonBurst	Stun a Taggit by popping a balloon plant
1HipDrop	Flatten a Taggit with a ground pound
1PileUp	Stack five Taggits
2PileUp2	Stack ten Taggits
1MiniHirariSan	Catch a tiny Taggit in the den
2MiniHirariSanGold	Find the tiny golden Taggit through the tree hole
1CatchYoshi	Let a friendly Taggit catch Yoshi
=2-2|PuchiPuchiKun|Milde|30|3|Detonut|PuchiPuchiKun_KillBigPuchiPuchi,BokanGuri_BreakRock2
2EruptionBigPuchiPuchi	Bring out a Mega Milde in the largest pool
3KillBigPuchiPuchi	Burst the Mega Milde with a ground pound
1JustJumpTwice	Bounce across two Mildes without landing
1JustJumpThreeTimes	Bounce across three Mildes without landing
2JustJumpFourTimes	Bounce across four Mildes without landing
1Eaten	Taste a Milde
1Splash	Splash away the puddle beyond Croakaoke
1FindHiddenPansySan	Reveal a Crazee Dayzee hidden in the flowers
2FindSun	Launch out of the crater on a Milde eruption
1SmashGuwaGuwaDori	Send Croakaoke flying with a shock wave
2Kurumi	Drop a nut into the crater to release Tokens
2GetFlowerInVolcano	Multiply Mildes to reach the flower over the cool pool
1SubmergePansySan	Trap a Crazee Dayzee in a pool
1Inflate	Inflate a Milde like bubble gum
1SubmergeGuwaGuwaDori	Launch Croakaoke into a pool
2ScatterTreeArea	Shake the blossoms off every tree above the pool
1KillAllBudoBachi	Clear a Bunchabee swarm with a Milde
1SpawnHoneyPuchiPuchiKun	Produce a honey-filled Milde
1KillBeetle	Hit the golden bug with a shock wave
1Crush	Jump on a Milde to burst it
1JustJump	Time a Milde bounce for extra height
1Increase	Multiply Mildes by popping one on a pool
1EruptionPuchiPuchiKunL	Bring out a Hefty Milde
1AllBreakHatenaBox	Break every crate in the cave
1Submerge	Sink into a Milde pool
2EruptionPuchiPuchiKunXL	Bring out a Big Milde
1PuchiPuchiWaterActivation	Reheat the pool on the far right
2GetFlowerOnPansyTree	Bounce to the treetop flower left of the crater
1KurumiBreakPuchiPuchiKun	Roll over a Milde on a nut
1BokanGuriExplosion	Throw a Detonut into a Milde pool
2BokanGuriExplosionBig	Set off a Detonut in the volcano
1BreakPansySanTree	Snap a Crazee Dayzee tree branch with a blast
2ReachSky	Ride a Detonut blast into the sky
1KurumiMini	Submerge a nut in a red pool for Tokens
1Overcrowding	Gather three Mega Mildes inside the volcano
=2-3|TsuttsukiSan|Peckadee|10|4
3ThrowTargetComplete	Land a Peckadee on each of the five targets
1MiniThrow	Send a young Peckadee into the practice gap
1Carving	Carve the underground tree with a Peckadee
2Point20	Score a bullseye on every target
1Point16	Score bullseyes on several targets
1BreakLog	Let a diving Peckadee split a log
1BreakWalnut	Use a Peckadee’s beak to open a nut
1ThrowFruit	Hit the apple held by a Crazee Dayzee
1ThrowBush	Cut the treetop grass with a Peckadee
2MiniFlower	Send a young Peckadee into the treasure hollow
1EatChili	Feed a Peckadee a hot pepper
1BreakTarget	Smash a target with a pepper-fed Peckadee
2BreakTargetComplete	Smash all five targets
1Gather	Stick three Peckadees in a single target
1Clash	Make two Peckadees collide
1MiniTsuttsukiSanTarget	Land an adult and a young bird on one target
1DoubleCloud	Pierce two Winged Clouds in one throw
1Eaten	Try eating a Peckadee
1Drive	Drive a stuck Peckadee into the ground
1BreakLongLog	Open the cave by splitting its long log
1ThrowGuwaGuwaDori	Lodge a Peckadee in Croakaoke
1EatGrassHopper	Have a Peckadee eat a Springhopper
1TargetStop	Find the bird operating the target gears
1BreakAllBox	Pierce three crates with one throw
1Dodge	Dodge a Peckadee bouncing off rock
2BreakHiddenRock	Break the buried rock beneath the long log
1ThrowTarget	Stick a Peckadee in a target
2ThrowRock	Crack a rock with a Peckadee’s beak
2AllGetHiddenItem	Retrieve all three prizes from the small holes
1EatChiliMini	Give a young Peckadee a pepper
1Stab	Lodge a Peckadee’s beak in a surface
1EatBeetle	Have a Peckadee eat the golden bug
=2-4|KumoMushi|Floofly|3|5|Plumebrella|KumoMushi_Goal,KasaDori_CatchGoldenOne
3Goal	Ride the Floofly flock to the finish
1Flock1	Befriend a Floofly by landing on it
2Flock2	Gather Flooflies into a ship
2Flock3	Gather Flooflies into a whale
1Arrow	Break up the starting arrow of Flooflies
2Fish	Recruit the fish-shaped flock
2Rainbow	Reveal a rainbow among the rain clouds
1Rain	Find a rain-producing Floofly
1WitheredFlower	Revive a Smiley Flower with Floofly rain
2MakeRain	Turn a Floofly into a rain cloud with water
1Thunder	Find a lightning-producing Floofly
1BurnTree	Strike a tree with Floofly lightning
1Nest	Shrink a large Floofly by bouncing on it
2NestChilipepper	Burst a large Floofly with a pepper
2Assemble	Gather all Floofly forms
1Eaten	Try tasting a Floofly
1ScatterShip	Disperse the ship formation
1ScatterWhale	Disperse the whale formation
1ScatterFish	Disperse the fish formation
2GoalByKasadori	Carry a golden Plumebrella to the finish
2ScatterAll	Drive away every Floofly with the golden Plumebrella
1ScatterNest	Disperse the large Floofly with golden light
1HipDrop	Disperse a Floofly with a ground pound
1EndLife	Ride a Floofly until it fades
1GetFlowerSquat	Duck under the low ceiling to reach a Smiley Flower
1HiddenTree	Find and ride a hidden treetop Floofly
=2-5|KasaDori|Plumebrella|21|4|Wash Squash|KasaDori_CatchGoldenOne,HyotanSan_BigHyotanSanTop
3CatchGoldenOne	Chase down the golden bird on the updrafts
1AirCurrent	Ride a column of air with a Plumebrella
2GuideButterfly1	Shelter a butterfly on its way to the upper flowers
1GuideButterfly2	Shelter a butterfly on its way to the middle flowers
1GuideButterfly3	Shelter a butterfly on its way to the lower flowers
2GivePansy	Give a young Plumebrella to a Crazee Dayzee
1GetFlower	Reach the nest’s flower with two Plumebrellas
1SavePansy	Free a Crazee Dayzee from a Plumebrella
2TouchButterflyComplete	Recolor every butterfly
2TouchButterflyGoldenKasaDori	Use the golden bird to recolor every butterfly
1Eaten	Taste a Plumebrella
1Fly	Glide down while holding a Plumebrella
1TouchButterfly	Recolor a butterfly by touching it
1GoldenEgg	Eat a golden Plumebrella to make a golden egg
1GetFlower2	Find the Smiley Flower behind the rain clouds
1CarrySmallOne	Carry a young Plumebrella from the nest
1FindHangOne	Take the hanging bird above the passage
1BornGoldenOne	Hatch a golden chick by throwing its egg
1GoldenGivePansy	Give a golden chick to a Crazee Dayzee
1InsideOut	Invert a Plumebrella with a ground pound
1GuideButterflySmall	Guide a butterfly upward with a young Plumebrella
1DoubleJump	Switch Plumebrellas in midair
1SecretHatenaCloud	Follow the butterflies to a secret Winged Cloud
2FireExtinguishing	Douse every fire using Wash Squash
1WindMillFireExtinguishing	Use Wash Squash to save the burning windmill
=2-6|DaidaraBotchi|Thudd|0|7
3SaveBabyKoopa	Free Bowser Jr. from the rocks
1Tunnel	Let Thudd launch you through the ceiling hole
1EatFruits	Feed Thudd five apples	5
1WakeUp	Give Thudd a heart turnip to make it stand
1ThrewUpYoshi	Let Thudd swallow and spit out Yoshi
1EatPansy	Offer a Crazee Dayzee to Thudd
1EatGuwaGuwaDori	Have Thudd inhale a Croakaoke
1EatKasaDori	Offer a Plumebrella to Thudd
2EatJewel	Feed Thudd the red jewel
2EatKamek	Get Thudd to inhale Kamek
2EatGoldenGrassHopper	Feed Thudd the golden Springhopper by the ruins
1BreakDaidaraRock	Break the statue near Thudd’s sleeping spot
1EatBudoBachi	Have Thudd inhale a Bunchabee
1DiscoveredFossil	Uncover the large fossil in the wall
2EatKurumi	Crack a nut by having Thudd spit it out
2WitheredFlower	Water a wilted Smiley Flower with Thudd
2GetTreeFlower	Find the cliffside flower near the hive
1GetPondFlower	Explore the empty pond’s cave for a Smiley Flower
2EatJewel2	Feed Thudd the white jewel
1EatAwaAwaKaeru	Have Thudd inhale a Glubbit
2GrownPansy	Water all three buried Crazee Dayzees
1EatWater	Have Thudd drink the pond dry
1EatFishFossil	Deliver the fossilized fish to Thudd
1VomitFlower	Ground-pound Thudd’s belly for a Smiley Flower
2Grow	Feed Thudd a variety of things to trigger growth
1Pain	Ground-pound Thudd’s head
=3-1|Yadofuki|Weewoo|17|4
3Phrase5	Help the giant dancing flower open with music
1WitheredFlower	Play for a wilted Smiley Flower to revive it
1Phrase4	Slide down the grass with a playing Weewoo
1GrowPlant	Play for a dancing flower to open it
1PlayHarmonica	Give Weewoo an empty can to play
1PlayFlute	Use a long shell as Weewoo’s flute
2GetArowana	Lure a beautiful fish with music
1Eaten	Taste a Weewoo
1PlayLeafFlute	Have Weewoo whistle through a leaf
1HitKakure	Draw a hiding Floofly out with music
1FlowerBloom	Open note flowers with Weewoo
1GrowBranch	Help a plant grow by playing nearby
1ReleaseChikuChikuSan	Chase both Ouchins off the treasure chest
1PlayWhistle	Hear a Weewoo whistle without an instrument
1Big	Find the large Weewoo by the wreck
1Spike	Find the Weewoo with a pointed shell
1Curly	Find the Weewoo with a spiral shell
1Echo	Find the chamber where music echoes
2Band	Gather four instruments for a concert
1PlayStep	Walk with Weewoo to make it play
2PlayThemeFast	Speed up Weewoo’s playing by running
1CollectButterfly	Attract a group of blue butterflies
2BringButterfly	Guide five blue butterflies to the giant bloom
1PlayWithBird	Play for the bird to earn a Smiley Flower
2PlayHipDrop	Carry Weewoo through a long ground pound
2Phrase6	Perform with the row of note flowers
1Phrase7	Play while bouncing across four floating logs
1Phrase8	Play in the water between the four logs
=3-2|ChikuChikuSan|Ouchin|26|3|Casterway|ChikuChikuSan_SaveAllPansySan,Tsurinchu_FishingMasterFish
3SaveAllPansySan	Save all five Crazee Dayzees from Ouchins
1KillEgg	Defeat an Ouchin with an egg
1Eaten	Try to eat a spiny Ouchin
1EatApple	Feed an Ouchin an apple
1FallToSea	Drop an Ouchin into the sea
1SaveFirst	Save a Crazee Dayzee from a hungry Ouchin
1KillBeforeEatenApple	Protect both apples in the crate
2KillMany	Defeat the underwater Ouchin
2AllSaveWithNoKill	Save every Crazee Dayzee without defeating an Ouchin
1KillBySeed	Defeat an Ouchin with watermelon seeds
1EatWaterMelon	Let an Ouchin climb into a watermelon
2KillAnotherByPepper	Turn a pepper-fed Ouchin against another
1EatPansySan	Let an Ouchin eat a Crazee Dayzee
1EatenGlill	Taste a roasted Ouchin
1WakeUp	Wake a sleeping Ouchin with food
2KillAll	Defeat all Ouchins, including the one underwater
2HappyAllChikuChikuSan	Make sure no Ouchin goes hungry
1EatenWithNoSplinter	Taste an Ouchin after removing its spines
1SplinterGrown	Feed a bare Ouchin to regrow its spines
1BreakHatenaCloudByChikuChikuSan	Throw a melon-clad Ouchin at a Winged Cloud
1TakenOffWearingWatermelon	Eat the watermelon off an Ouchin
1CarriedWearingWatermelon	Carry an Ouchin inside a watermelon
1Baked	Roast an Ouchin at a campfire
2IntoNetAll	Collect all the Ouchins in the net
1IntoNetFirst	Net a single Ouchin with Casterway
=3-3|Tsurinchu|Casterway|23|4|Bafloonder|Tsurinchu_FishingMasterFish,BukuBukuUo_VolcanoFlower
3FishingMasterFish	Land the whopper using a small fish as bait
2FishingFastFish	Hook the fast fish
1FishingSimple	Reel in your first fish
1FishingMulti	Catch several fish on one cast
1DrainWater	Remove the fish blocking the drain
2ClearRiverSwitch	Cast into the current for Tokens
2FishingBeautifulFish	Reel in the beautiful fish
1FishingTotal	Bring the catch total to ten fish
1FishingWithGuwa	Bounce on Croakaoke to land a catch
2FishingBigFish	Reel in a large fish without snapping the line
1FishingShell	Cast into the left cave’s shell for a flower
1FishingCloudFlower	Hook a Winged Cloud to claim its flower
1Eaten	Taste a Casterway
1ReturnHat	Return the lost hat to its owner
1GetMudFlower	Hook the Smiley Flower hidden in mud
1FindTreeHouse	Find the lily-pad hut
1FishingWithApple	Use an apple as bait
1FishingMagnet	Fish up the submerged magnet
1FishingMetalTrash	Lift a discarded can with the magnet
2FishingAllMetalTrash	Retrieve all three submerged cans
1RootCatch	Reel in a piece of driftwood
1FishingNyoroNyoro	Pull up all three Upshoots
1HipDrop	Ground-pound Casterway into its shell
2FishingAllFish	Reel in every fish in the habitat
2TreeHouseGuwaGuwaDori	Lift Croakaoke to the lily-pad house
2BukuBukuUoFish	Land a Bafloonder on the line
1BukuBukuUoPull	Use Bafloonder to pull the line apart
=3-4|BukuBukuUo|Bafloonder|22|6
3VolcanoFlower	Reach the nest beneath the underwater volcano
1CatchAllFish	Feed Bafloonder all ten little fish
1KillAllNyoroNyoro	Defeat every Upshoot as it emerges
1ShellFlower	Dash into the red shell for a Smiley Flower
1ShipFlower	Retrieve the sunken ship’s flower
2SandwichFlower	Slip past the crushing rocks for a Smiley Flower
1ClimbWaterfall	Dash against the waterfall to climb it
1SeaUrchinFlower	Take the Smiley Flower guarded by Ouchins
2BigJump	Leap high using the volcanic current
1KillSeaUrchin	Defeat all six Ouchins	6
2CatchQuickFish	Ambush the fast fish for its Smiley Flower
1BreakCoral	Crack coral with Bafloonder’s spines
2BreakCoralAll	Break all thirteen pieces of coral
1BreakAllBox	Burst through wooden crates with a dash
1BreakFallenLeaves	Clear the leaf piles with a gust
1Eaten	Taste an adult Bafloonder
1ChiliDash	Grow spines by eating a pepper
1BreakPalmFruit	Crack a coconut with a dash
1SecretPassage	Find the passage below the waterfall
1GetBaby	Catch a lost young Bafloonder
2GetBabyAll	Catch all five missing young
1BreakEgg	Hatch the school from the nest
1Swim	Dive into deep water with Bafloonder
1EatenChild	Taste a young Bafloonder
1Deflated	Bounce on Bafloonder to deflate it
1NoDamage	Recover the guarded flower without touching an Ouchin
1BreakLeaf	Dash into a palm tree with spines out
1BackHome	Guide the lost young back to the nest
=3-5|ItaTsumuri|Snurfboard|24|4|Nep-Enut|ItaTsumuri_AllSmallGet,Unbaba_DefeatBabyKoopa
3AllSmallGet	Find all six young Snurfboards
2SurfingGetBeautifulFish	Dive for the beautiful fish
2SurfingGetBigFish	Catch the large fish in the waves
1TopSpeed	Reach top speed by crouching on a wave
1GoodLanding	Jump off in midair and land back on the board
1Eaten	Try eating a Snurfboard
1SkippingRocks2	Throw a skipping Snurfboard through a school of fish
1HighSpeedRotation	Speed up its spin with repeated upward throws
1HipDrop	Make the board flip with a ground pound
1Ride	Ride a Snurfboard across the water
1Dive	Crouch on the board to submerge
2SurfingGetAllFish	Clear the fish along the final stretch to the ship
2SurfingGetFastFish	Intercept the fast fish in midair
1BoxBreak	Free a young Snurfboard from a crate
1OpenChest	Dive to unlock the submerged chest
1SmallTouch	Share a wave with a young Snurfboard
2GetFlowerShipParts	Reach the Smiley Flower above the wreck
1GetINShipCoin	Gather all the Tokens inside the ship
1SmallTurnOver	Flip a young Snurfboard onto its back
1AllSmallTurnOver	Flip over all the young Snurfboards
1ScrewDive	Spin as you dive under a wave
1Trick	Perform an aerial trick
2ComboTrick	Chain a dive into an aerial trick
2HighComboTrick	Follow a trick with another dive
2SurfingGetAllFishRest	Catch every fish between the beach and the debris
1UnbabaTrick2	Use Nep-Enut as a ramp for tricks
2UnbabaCoinGet	Reach 350 Tokens in the Nep-Enut event
2UnbabaCoinAllGet	Finish the Nep-Enut event with all 450 Tokens
=3-6|Unbaba|Nep-Enut|6|4
3DefeatBabyKoopa	Sink Bowser Jr.’s ship
1Stick	Merge a small Nep-Enut into a larger one
1StickSizeUp	Increase a Nep-Enut’s size several times
2StickSizeUp3	Grow a Nep-Enut to its largest size
1Mud	Form a Nep-Enut in mud
2JuiceMax	Feed a Nep-Enut three apples to make juice
1Split	Split a Nep-Enut by striking it
1OnGround	Merge two small Nep-Enuts out of water
1StickJunior	Join two small Nep-Enuts together
2Chili	Feed a Nep-Enut three hot peppers
2Mix	Mix apples and hot peppers in one Nep-Enut
1WitheredFlower	Revive the wall’s wilted Smiley Flower
1PansySanEat	Offer a Crazee Dayzee a tiny Nep-Enut
1Canned	Fit a small Nep-Enut into a can
1Boing	Make a Nep-Enut wobble with a ground pound
1GetFish	Rescue a small Nep-Enut stuck on a fish
1Eaten	Taste a small Nep-Enut
1EatFruit	Change a Nep-Enut’s color with an apple
1Sing	Feed a Nep-Enut note fruit to hear it sing
2Align	Gather three Nep-Enuts together
2SingAlong	Have three Nep-Enuts sing together
2FlowerBloom	Water blossoms with a Nep-Enut
1BumpUnbaba	Burst one Nep-Enut with another’s shock wave
2BumpShipwreck	Launch the wreck with a shock wave
2LiftUpShip	Lift Bowser Jr.’s ship on a Nep-Enut
=4-1|KakkoSan|Loopdeecoop|19|4
3AllHatching	Hatch six chicks from the giant egg
1CleanNest	Knock over the stack of empty cans
2DottedCoinOnce	Collect the timed Tokens in the nest
1BreakBox	Bounce an egg into a crate to break it
1Lifting	Keep a can in the air with the hoop
2CleanForest	Clear the forest of discarded cans
1Hatching	Bounce a Loopdeecoop egg until it hatches
2Climb	Reach the peak of the nest
1Punishment	Knock back the Loopdeecoop dropping cans
1FindHoop	Return the missing hoop to its owner
2HelpFlower	Redirect waterfall spray to a wilted Smiley Flower
1FlickAwayLeaves	Scatter the leaf pile with a hoop
1EquipSpikeHoop	Equip a Loopdeecoop with the spiked hoop
1TsuttsukiSanRally	Volley a Peckadee between two hoops
1FlipGrassBall	Keep a tumbleweed bouncing with the hoop
1FlipBudoBachi	Bat a Bunchabee into a nut
1FlipPampasGrass	Mow tall grass with a spinning hoop
1BreakLeaf	Strip tree leaves with the spiked hoop
1Eaten	Taste a Loopdeecoop without its hoop
1AllEggHatching	Hatch all five eggs around the habitat	5
1DustBox	Toss empty cans into the disposal hole
1FlipKumoMushi	Bounce a Floofly off a hoop
1HeightFlip	Let a vertical hoop launch you
2AllDeath	Defeat every Loopdeecoop in the forest
1FirstFlip	Bounce an object while carrying a Loopdeecoop
1NeckFlip	Bury a Loopdeecoop and watch it keep spinning
1SpikeAttackKakkoSan	Hit another Loopdeecoop with the spiked hoop
1SpikeAttackEgg	Break an unhatched egg with the spiked hoop
1BreakRock	Smash a rock with the spiked hoop
2HoopOut	Knock a hoop loose with an egg from behind
=4-2|BokanGuri|Detonut|2|3
3BreakRock2	Reopen the river by clearing the upper blockage
2BreakRock1	Break a boulder with the giant Detonut
1BreakKurumi	Crack a hard nut with a Detonut
1Cooldown	Cool a Detonut with water before it bursts
1ReopenGenerator	Clear the cave blockage to release more Detonuts
1BreakRock3	Uncover a mud pool beneath the buried rock
1BreakFallenLeaves	Blow away the leaf pile hiding a Smiley Flower
1Crack	Knock off a Detonut’s shell with an egg
1WormEaten	Find the bug-eaten Detonut under moving leaves
1Eaten	Taste a Detonut with its shell on
1CrackEaten	Taste a peeled Detonut
1BreakRock4	Uncover the Smiley Flower among the cave rocks
1BreakDaidaraRock	Break the statue beyond the cave
1Mud	Stop a Detonut from bursting by coating it in mud
2BreakKakure2	Toss a little Detonut into the branch basket
1BreakHatenaCloud	Pop a Winged Cloud with a Detonut
1BreakKumoMushi	Disperse a Floofly with a Detonut
2EatenChuSan	Feed a peeled Detonut to the hidden Little Mouser
1SmallBomb	Trigger a small Detonut by tossing it
1WormEmpty	Open the hollow, bug-eaten shell
2KillAllNyoroNyoro	Clear out every Upshoot with Detonuts
1BigBokanGuriHipDrop	See the giant Detonut resist a ground pound
1Explosion	Toss a full-size Detonut to set it off
1EatenSmall	Taste a young Detonut
1ChainExplosion	Set off three muddy Detonuts together
1EatenGuwaGuwaDori	Feed Croakaoke a peeled Detonut
1GuwaGuwaDoriBound	Bounce a Detonut off Croakaoke into a creature
2DunkShot	Jump into the branch basket carrying a Detonut
1Sprouts	Plant a Detonut in soil to make it sprout
1Small	Find young Detonuts growing inside the tree
2BreakKakure	Roll a young Detonut into the small burrow
=4-3|Heyho|Shy Guy|29|3|Bugya|Heyho_CaughtAll,KiseiMushi_BossKilled
3CaughtAll	Round up all seven Shy Guys
1Caught	Stop and catch a Shy Guy
1Eaten	Try tasting a masked Shy Guy
1FoundKakure	Follow a Shy Guy’s directions to a hidden creature
2FoundAllKakure	Find the four creatures hidden in bushes
1FoodWarehouse	Stock the Shy Guy storeroom with food
1GetBeehive	Have a Shy Guy pick up a Bunchabee hive
2FilledWarehouse	Stock the pantry with a hive, an apple and a pepper
1CaughtMud	Catch the Shy Guy concealed in mud
1CaughtFlower	Catch the Shy Guy concealed in flowers
1PlayingYadofuki	Give a Shy Guy the shell instrument from the well
1MissionComplete	Give one Shy Guy the requested item
1PlayingFlute	Give a Shy Guy the flute from the food store
2FlowerComplete	Follow the blue Shy Guy’s lead to a Smiley Flower
1CoinGet	Collect every Token with the yellow Shy Guy
1GetFork	Lead a Shy Guy to the pitchfork
1ForkAttack	Let a Shy Guy spear an item with the fork
2ManyCaught	Catch four Shy Guys at the indicated spots
2MissionAllComplete	Fulfill all the Shy Guys’ requests
1Shelter	Uncover the secret home behind the rocks
1ThrowCatch	Toss one Shy Guy into another’s arms
2KilledKiseiMushiAll	Clear the entire Bugya swarm
2Protect	Keep every Shy Guy safe from Bugya
2BakeBread	Bring wheat to the rescued Shy Guys to make bread
=4-4|KiseiMushi|Bugya|28|3|Slugarang|KiseiMushi_BossKilled,KuruKuruBatta_Mural
3BossKilled	Beat the giant Bugya in its watermelon armor
1Killed	Defeat an exposed Bugya
2IntoHeartKabu	Let a Bugya move into a heart turnip
2KilledOneShot	Clear a row of Bugyas with one hard seed
1HitHipDrop	Dislodge a Bugya’s armor with a ground pound
1Eaten	Taste an unarmored Bugya
1IntoAvocado	Let a Bugya move into a hard seed
1IntoKurumi	Let a Bugya move into a nut
1IntoFruit	Let a Bugya move into an apple
1IntoChili	Let a Bugya move into a hot pepper
1BossFriend	Charm the giant Bugya with a heart turnip
1EatenBoss	Try eating the giant Bugya
1FlowerGrownUp	Bury an exposed Bugya to make it sprout
2PepperAttack	Shoot a rapid volley of pepper-powered melon seeds
1KickOut	Knock Bugya loose with a Crazee Dayzee
1CatchAvocado	Catch a flying hard seed with your tongue
1IntoNoteFluit	Let a Bugya move into a note fruit
1IntoCan	Let a Bugya move into an empty can
1GiveFruitJuice	Catch Bugya’s fruit juice on your tongue
2BossKilledBeforeInto	Defeat the giant Bugya before it enters the melon
2KillAll	Clear out all Bugyas and their sprouts
1BlewAndIntoSomething	Spit a Bugya into a new host
1Lovefew	Attract other Bugyas with a heart-turnip host
2LoveMany	Charm eight Bugyas with a heart turnip
2WitheredFlower	Use Bugya’s fruit spray to restore a wilted bloom
2KuruKuruBataKillFiveOneShot	Hit five melon-clad Bugyas with one Slugarang throw
2BossKurumiBroken	Crack the giant nut disguise with Slugarang
=4-5|ChuSan|Little Mouser|32|6|Weewoo|ChuSan_AllRescuedHeyho,Yadofuki_Phrase5
3AllRescuedHeyho	Bring all three Shy Guys back to the house
1NiceCatch	Catch a Little Mouser carrying stolen goods
1Regain	Take a stolen item back from a Little Mouser
1RescuedHeyho	Return a lost Shy Guy to the house
1FlowerCatch	Intercept the Smiley Flower tossed between thieves
1Eaten	Taste a Little Mouser
2GuwaGuwaDoriEatFruits	Feed a sick Croakaoke without losing the food
2PansySanBathing	Water the wilted Crazee Dayzee in the cave
2WitheredFlower	Deliver water to a wilted flower without theft
1GetHiddenItem	Send a Little Mouser through a gap to retrieve a prize
1NallowRoad	Crawl through a narrow tunnel carrying an item
1ManyRescued	Bring five rescued creatures to the house
2RescuedWell	Return every Shy Guy without theft or bites
1EatChili	Let a Little Mouser bite a stolen pepper
1Swoon	Stun a Little Mouser with a popping Milde
1Attack	Stop a pursuing Little Mouser with an attack
1Recovery	Revive a pepper-stunned Little Mouser with water
1EatChuSan	Have a Little Mouser bite a honey-coated friend
1EatAvocado	Let a Little Mouser bite a hard seed
1GetUnbaba	Send a Little Mouser into honey for a tiny Nep-Enut
1CarryWheat	Deliver wheat without letting it be stolen
1CarryFlowerPot	Bring back the flowerpot without losing it to thieves
1EatBread	Let a Little Mouser sample the bread
1CarryPansySan	Carry a Crazee Dayzee home to the Shy Guys
1PanicHeyho	Bring a Little Mouser into the Shy Guys’ home
2Chatch	Lure five Little Mousers into the trap
2ChatchMany	Lead ten Little Mousers into the trap together
1EatYadofuki	Let a Little Mouser bite a Weewoo
1Note	Attract a Little Mouser with Weewoo’s music
2NoteMany	Lead a group of Little Mousers with music
=4-6|Dorishishi|Hauger|33|5
3DefeatBabyKoopa	Win the Yu Ef Oh battle against Bowser Jr. and Kamek
1DigOutBuriedBreakableRock	Unearth a buried rock with Hauger
1CrashKurumi	Crack a falling nut before it lands
1KillBeetle	Hit the golden bug with Hauger’s drill
2GetFlowerOnTree	Burst out of the sand for the treetop Smiley Flower
1CrashDaidaraRock	Break the statue beyond the Flooflies
2ToyingUFO	Keep the Yu Ef Oh bouncing in midair
1CrashFirstBreakableRock	Smash a large rock with a dash
2JewelBug	Find and crush the underground jewel bug
1GetFlowerBigUFO	Reach the flower by the saucer in the underground lake
2BigJump	Leap from the ruins to the high Smiley Flower
1WaterDive	Try swimming underground with Hauger
1CatchTail	Grab a running Hauger by the tail
1NotKillKumoMushi	Cross the cloud bank without losing a Floofly
2BigDamageUFO	Pull Hauger’s tail to charge a hit on Yu Ef Oh
1MaxBrakePower	Stretch Hauger’s tail to its limit
1RainbowReached	Jump off the wall to reach the rainbow
1ReturnRide	Remount Hauger before touching the ground
1OnlyFly	Release the stretched tail to send Hauger flying
1BreakDiamond	Break the jewel concealed beneath fallen leaves
1RideUFO	Jump onto the Yu Ef Oh while it slows
1Hipdrop	Startle Hauger with a ground pound
1DigDeeper	Burrow through the sand on Hauger
1CounterBomb	Deflect a falling bomb with Hauger
1SkyAttackUFO	Leap off a wall to bring down Yu Ef Oh
=5-1|Damashigiri|Behedger|50|4
3Goal	Unlock the ruins exit with four keys
1BreakKurumi	Lure Behedger into slicing a nut
1HideLog	Crouch inside the log by the exit
1HideMud	Hide in the mud below the ruins
1HideJar	Hide in the upper-right jar
1HideWickerMan	Take cover in the upper-left vines
1HideFlowerBushes	Hide among the tall grass
1HideWell	Duck into the lower-left well
2GoalNoDamage	Leave the ruins with no damage
2Fend	Jump over a swinging scythe
1Attack	Stop Behedger with an egg
1Distract	Toss food or a creature as bait
2Rescue	Save a creature from a scythe swing
1Eaten	Taste an adult Behedger
1Bright	Take a young Behedger into sunlight
2GetHiddenFlower	Find the hidden flower beneath a pillar
1GetJarFlower	Get the flower from the glowing jar
1HipDrop	Ground-pound Behedger from above
1HideSomething	Break line of sight during a chase
1RescueHeyho	Guide a stranded Shy Guy to safety
2RescueHeyhoAll	Bring all three Shy Guys to safety
1WellHideMud	Cross the mud unseen
1JustCut	Toss an object into a midair scythe swing
1Mural	Let Behedger cut the leaves off the mural
1BreakJar	Smash the jar holding Croakaoke
1MudHipDrop	Splash mud on a chasing Behedger
1Guard	Bring a baby Behedger to an adult
1Meal	Toss a hatchling onto smaller prey
1EatenMini	Taste a baby Behedger
2HidingGetKeyAll	Collect the keys and escape undetected
=5-2|MakkiSan|Swirm|4|5|Tumball|MakkiSan_JumpToHugeHead,KorogariMushi_CompleteHole
3JumpToHugeHead	Bounce up to the giant Swirm’s head
1Stretch	Touch a curled Swirm to extend it
1Shrink	Touch an extended Swirm to curl it up
1Jump	Bounce off a straightened Swirm
1RunJump	Hit a Swirm with a running jump
1HipDropJump	Bounce off a Swirm after a ground pound
1SlideJump	Slide into a jump and bounce off Swirm
2JumpTwice	Chain two Swirm bounces
1AttackKurumi	Bounce into the nut by the waterfall
1PassButterflyRings	Clear every butterfly ring in one flight
1BigStretch	Uncurl the oversized Swirm
1BreakRock	Smash rocks after a fast bounce
1Thunder	Draw lightning to an extended Swirm
2BurntField	Use lightning to set the plants alight
1ClimbCliff	Bounce to the top of the cliff
1GetElectricity	Use Swirm to drain a glowing vine
1BouncePansySan	Bounce Crazee Dayzee across several Swirms
1MaskTinCan	Fit an empty can over Swirm’s head
2Spark	Put a can on an electrified Swirm
1PassElectricity	Transfer a charge while airborne
1BreakStalactite	Shatter the entire row of stalactites
1LightUpIllumination	Light every bulb on the hanging vines
1LightUpTree	Power the lights on the clifftop tree
2DiveNest	Dive into the hollow tree from a bounce
2DiveNestElectrically	Send a charge into the Swirm nest
1EggReflection	Ricochet an egg off Swirm
1AttackKumomushi	Scatter the Floofly line with a bounce
1PassRings	Clear all vine loops in a single bounce
1PansySanJump	Launch Crazee Dayzee off a Swirm
2KorogariMushiClimbCliff	Launch Tumball to the clifftop
=5-3|NobiTsumuri|Stickiwick|39|5|Floofly|NobiTsumuri_EatSkyFish,KumoMushi_Goal
3EatSkyFish	Ambush the fast-flying insect	1
1Jump	Jump to stretch the hanging web
1WellMove	Swing and reconnect the web in midair
1GetFlower	Grab the Smiley Flower below the ledge
2ReachHiddenArea	Enter the hidden passage in the right cave
1Eaten	Taste a Stickiwick
1EatButterfly	Feed the butterfly group to Stickiwick
1DiscoveredMine	Swing into the upper-left cavern
1CatchInsect	Snare a small bug with the web ball
1EatBeetle	Catch the golden beetle on the high leaf
1EatGrassHopper	Eat the Springhoppers in the lower grass
1Pull	Tug the large crate with the web
2Safe	Catch yourself just before falling
1EatBudoBachi	Eat the Bunchabees on the right
1HipDrop	Ground-pound Stickiwick’s hiding ball
1CatchManyInsectOnce	Grab a swarm with a single web throw
1EatNyoroNyoro	Catch a cluster of Upshoots
2EatAllNyoNyoroOnce	Reel in every Upshoot with one throw
2EatAllBug	Feed Stickiwick every insect in the valley
1Ring	Swing through the high vine loop
1GetBeehive	Pull down a Bunchabee hive
1HipDropSwing	Ground-pound during a web swing
1BreakBox	Swing hard enough to smash a crate
1EatGoldenButterfly	Catch the golden butterfly below the cliff
1WellGetItem	Collect the curved row of tokens with the web
1PullSurpriseSwitch	Pull the ! Switch out of the left wall
1ManySwingMove	Chain three swing jumps without landing
1CatchKumoMushi	Join two Flooflies with a web
2MakeBigKumoMushi	Combine several Flooflies into a giant
=5-4|MushitoriSo|Mawstalk|31|3|High-speed bug|MushitoriSo_NeonMushi,NobiTsumuri_EatSkyFish
3NeonMushi	Catch every neon bug
1Eaten	Taste a Mawstalk
1EatGoldenButterfly	Catch the golden butterfly in the treetops
1EatButterfly	Eat every butterfly among the flowers
1EatBudoBachi	Feed Mawstalk all the Bunchabees
1EatNyoroNyoro	Catch the Upshoots at their burrows
1EatBeetle	Chase down the flying golden beetle
1EatBeetle2	Ambush the golden beetle from the grass
1Grow	Feed Mawstalk until fully grown
2EatAll	Feed Mawstalk six kinds of insects
1EatFish	Clear the pond plants and catch every fish
1EatGrassHopper	Eat the Springhoppers in the tall grass
1EatTowerGrassHopper	Swallow the stacked Springhoppers at once
1EatGoldenGrassHopper	Catch the golden Springhopper under a rock
2EatPepper	Give Mawstalk a hot pepper
1GetNyoroNyoroFlower	Find the flower hidden by the Upshoots
2EatGoldens	Catch all three golden insect varieties
1EatSomething	Swing Mawstalk to snatch a bug
1EatArowana	Ground-pound to catch the fish at the bottom
2EatHatenaCloud	Find and eat the hidden Winged Cloud
1EatYoshi	Let a full-grown Mawstalk swallow Yoshi
1ReflectEgg	Make Mawstalk spit back an egg
1Drown	Drop Mawstalk into the water
1BreakKurumi	Feed a nut to a large Mawstalk
2CutAllGrass	Clear every patch of grass and brush
1HipDrop	Stun Mawstalk with a ground pound
2EatAllBugs	Find and eat every insect in the habitat
1EatAllBeehive	Feed Mawstalk every Bunchabee hive
2NeonMushiFast	Stop every neon bug escaping to the left
1PullRock	Make a grown Mawstalk swallow a rock
1GrowHalf	Grow Mawstalk to its intermediate size
2EatAllSkyFish	Catch all three fast-flying bugs
1EatSkyFishFirst	Ambush one fast-flying bug
=5-5|KuruKuruBatta|Slugarang|27|4
3Mural	Cut back the leaves hiding the mural
1EatAllButteflyOnce	Get the row of eight butterflies in one throw
1EatAllButteflyOnce2	Hit five circling butterflies in one throw
1DodgeOne	Dodge Slugarang on its return
2DodgeThreeTimes	Dodge three returns in succession
1EatFish	Catch the striped fish for a Smiley Flower
1EatAllGrassHopper	Clear the grass of Springhoppers
1EatManyLeaves	Slice through a large patch of leaves
2EatAllLeaves	Clear the habitat of every leaf
2KillAllRainyKumomushi	Stop the rain by clearing the Flooflies
1FindHiddenRoom	Break into the mine behind the rocks
1BreakRock	Build speed and shatter a rock
2EatGoldenBeetle	Hit the golden beetle until it’s eaten
1DiscoverKuruKuruMushiFossil	Unearth the left cavern’s Slugarang fossil
1DiscoverFishFossil	Expose a fish fossil in the lower cave
1BreakKurumi	Split a nut with Slugarang
1BreakFruit	Slice a fruit with Slugarang
2Baby	Hatch baby Slugarangs from the fossil
1Eaten	Taste a Slugarang
1EatMineral	Feed Slugarang a jewel
1Boomerang	Throw Slugarang and watch it return
1Jump	Leap from an airborne Slugarang
2BreakJewelBug	Crack a jewel bug’s shell on the return
1BreakBalloon	Burst a balloon plant with a throw
1BreakaAwaAwaKaeru	Wake the Glubbit sleeping underground
2TwoDodge	Dodge two Slugarangs twice each
1EatenBoomerang	Launch Slugarang from Yoshi’s mouth
1Juggling	Keep three Slugarangs in the air at once
=5-6|KiteKun|Wooshwing|5|4|Wooshwing|KiteKun_DefeatBabyKoopa
3DefeatBabyKoopa	Hit the sack to repel Bowser Jr. and Kamek
1Ride	Grab a passing Wooshwing by the feet
1FlyMiddle	Glide a long way with Wooshwing
2FlyLong	Ride air currents for an extended glide
1Ring	Steer through a ring of butterflies
2RingAll	Pass all ten butterfly hoops	10
2Tunnel	Thread the gap between tree branches
1Catch	Toss Crazee Dayzee to a flying Wooshwing
1Loop	Complete a full aerial loop
2RingAllOneGo	Clear every hoop on one Wooshwing
1EatFruit	Feed Wooshwing an apple for an orange trail
1EatChili	Use a pepper to trigger a burst of speed
1Dizzy	Loop repeatedly until Wooshwing gets dizzy
2Flower1	Collect the cave switch’s blue tokens
1Flower2	Catch the butterfly carrying a Smiley Flower
2BreakRock	Fly fast enough to shatter a rock
2Goal	Reach Wooshwing’s nest on the right
1Eaten	Taste a Wooshwing
1Limit	Find the large Wooshwing’s flight ceiling
2BossReturnToStart	Ride the big Wooshwing to the starting area
1BreakLimit	Use a pepper to exceed the height limit
1YoshiEatFlying	Have Yoshi eat while gliding
2CollectChildren	Locate all five little Wooshwings
1MakeBicolorContrail	Leave a two-color trail behind Wooshwing
2RaceWin	Win the race against the fast Wooshwing
1MachEatChili	Feed the fastest Wooshwing a pepper
=6-1|Ahodori|Goonie|36|4
3Arrived2	Reach the giant nest past the right cave
1Catch	Have Goonie grab an object with its feet
2Arrived1	Find the nests above the bone arches
2Pass	Ride through all three arches of bone
2CatchKaziki	Swoop down to snatch a speedy fish
1Born	Hatch the egg in the upper-left rocks
2RingAll	Chain three butterfly hoops in flight
1Eaten	Taste a Goonie with its wings out
1ChangedAhomushi	Knock a flying Goonie to the ground
1BreakCoconut	Carry a coconut to the fire to roast it
1OpenShell	Roast the big seashell over the fire
2SetSail	Pull the ropes to lower the ship’s sails
1HitEggChikuChikuSan	Dislodge Ouchin from Goonie’s feet
1Changed	Toss a grounded Goonie to reveal its wings
2ArrivedSpace	Climb past the giant nest into space
1Deliver	Bring the two stranded Shy Guys together
1BreakBox	Break the box above the arches while flying
1EatenAhomushi	Taste a grounded Goonie
1Ridden	Ride on Goonie’s back in flight
2SetHiddenSail	Open the hidden sail in the right grotto
1Fire	Bring Goonie into contact with the campfire
2NarrowRoad	Ride through the slot above the cave
1Transfer	Jump between two Goonies in flight
=6-2|Karugamo|Huffin Puffin|35|3
3HitAll	Return six chicks to their parent
1Caught	Get one chick to follow Yoshi
2CaughtAll	Lead a procession of six chicks
1EatRedPepper	Bounce a chick into a hot pepper
1MoveButterfly	Send a chick after the flower-patch butterflies
1CaughtBeetle	Hit the golden beetle among the leaves
1CaughtArowana	Use a chick to land the colorful fish
2CaughtFlower	Grab the flower beyond the riverside rocks
2CaughtButterfly	Let a chick play with butterflies
1GetBigCoin	Find the large token inside the tree
1DiscoveredFlower	Reach the flower behind the cave crates
1KumomushiBreak	Break up the fish-shaped storm cloud
1FollowAhodori	Make a chick follow the airborne Goonie
2Return	Win back a chick that followed Goonie
1Sing	Give a chick note fruit to make it sing
1MadeFlowerCrown	Get a chick a crown from Crazee Dayzee
1CaughtSleep	Wake the chick napping on a Floofly
1Hit	Lure the parent out with six chicks
1HitEgg	Stun the parent with an egg
1SingAll	Have six trailing chicks sing together
1DiscoveredEgg	Reach the egg in the parent’s nest
2Born	Help a Huffin Puffin chick hatch
1Eaten	Taste the adult Huffin Puffin
2HitMany	Reunite all eight chicks with their parent
1KillBudoBachi	Scatter Bunchabees with an apple-fed chick
2AllEat	Feed each of six followers
1Cleaning	Retrieve the submerged rain boot
1Follow	Throw a chick and let it bounce back
1Back	Toss one chick back to its parent
=6-3|JetKurage|Jetty Jelly|47|4
3EatBigKumomushi	Drain an entire giant Floofly
2SkippingStones	Skip over the water three times in a row
1GetTreasure	Dive from the air to open the sunken chest
1DoubleSalto	Perform two aerial loops with the jet
1RingAll	Jet through both sea arches
1WitheredFlower	Revive wilted flowers with a spray
1MakeBigRain	Dye a large Floofly with colored water
2ButterflyRingAll	Pass four butterfly hoops in one flight
1Eaten	Taste a Jetty Jelly
1BreakRock	Ram a tree to unblock the waterfall
1ChangedAhomushi	Knock a Goonie out of the air
1Kaziki	Catch the fast fish in mid-jump
1FlipShip	Use the jet to capsize the boat
1Rainbow	Break the rock to reveal a rainbow
2HiddenRoom	Dive to the secret passage past the cave
1PuchiPuchiJet	Refill in the pink pool for a burst jet
2ShipBreak	Destroy the ship with a boosted jet
1SeaWeed	Jet through a patch of seaweed
1DaidaraBreak	Break the stone statue with a charged jet
1Moss	Blast away the barnacles
2Cave	Enter the cave using a boosted jet
2MakeBigColorful	Spray the giant Floofly with three colors
1EatKumomushi	Refill Jetty Jelly from a Floofly
1RedPepperJet	Get a spicy jet from a pepper Floofly
1ThunderJet	Absorb a lightning Floofly for an electric jet
1Illumination	Electrify the vines to light them up
1RescueJetKurage	Rescue Jetty Jelly from Goonie’s grasp
1JetPack	Take flight on a full Jetty Jelly
2MiniJetKurage	Find the baby jellies underwater
1SplitBigKumomushi	Ram the giant Floofly to split it
=6-4|Nomozu|Lunge Fish|46|6|Bafloonder|Nomozu_BreakShip,BukuBukuUo_VolcanoFlower
3BreakShip	Ram the boat to free the young Lunge Fish
1BreakBox	Break the floating crates
1CaughtFlower	Launch toward the butterfly’s Smiley Flower
1RideKumoMushi	Reach the flower above the storm cloud
1EatFastFish	Have Lunge Fish catch the speedy fish
1CrashKurumi	Ram the nut beside the house
1Popping	Spring out of the adult’s mouth
1EatBeetle	Launch Yoshi toward the golden beetle
1HitEgg	Hit Lunge Fish with an egg
2FindTemple	Uncover the chest inside the stone blocks
1EatFish	Swallow a whole school of fish
2FindHiddenRoad	Break into the underwater cave for a flower
2RevivedFlower	Spray the drooping Smiley Flower with water
1BreakHouse	Leap out of the lake to smash the high house
1FindPansySan	Find Crazee Dayzee on the left shore
1BreakDaidaraRock	Land Lunge Fish on the stone statue
2FindHiddenRoom	Launch through the submerged opening
1Eaten	Taste a young Lunge Fish
1EatenChild	Let the young hide in their parent’s mouth
1BreakShipwreck	Smash the hull of the wreck underwater
1EatHatenaCloud	Feed Lunge Fish a Winged Cloud
1KillAllNyoroNyoro	Remove all the Upshoots on the right
1EatenParent	Taste an adult Lunge Fish
1EatKumoMushi	Swallow the storm of Flooflies
1EatLargeFish	Feed Lunge Fish the largest prey fish
1HipDrop	Ground-pound the adult from above
2KillAll	Clear the lake and shore of creatures
2GetAllCoin	Open the three submerged chests
=6-5|GenshiHeyho|Jam Guy|37|3|Jam Guy|GenshiHeyho_FinishAll
3FinishAll	Get all eight musicians through the first song
1PlayStart	Start a musician with a tail tap
1PlayTwo	Bring in a second player before the first stops
2Excite1	Build up a small ensemble
2Excite2	Raise the energy with fourth-beat cues
1PlaySolo	Time a solo cue to the beat
1SpecialPerformance1	Pair the light-blue flute and xylophone
1SpecialPerformance2	Pair the green flute and xylophone
1SpecialPerformance3	Bring both blue drummers in together
2GetFlower1	Attract the flower butterfly on beat four
1Stepped	Interrupt a musician by stepping on them
1PlayConch	Hand an idle musician the conch
2JumpRhythmically	Jump on three beats and cue the next player
1TouchDouble	Cue two musicians within a single measure
2GetFlower3	Find the flower hidden during the party
1Dodge	Make a Jam Guy evade Yoshi’s tongue
1StartBSide	Cue the next song after the players move
2FinishAllB	Finish the second song with the full band
2PracticeConch	Coach the conch player with timed taps
1HitEgg	Hit a performer with an egg during the song
2HitEggJust	Land an egg on a musician on the beat
2FollowNeonMushi	Follow the neon swarm once the dance starts
=6-6|GokurakuCho|Bewilder Bird|34|6
3DefeatBabyKoopa	Counter Bowser Jr. and Kamek by changing form
1MetamorphosisSomething	Have Bewilder Bird change form
1MetamorphosisBig	Transform into a giant creature
1MetamorphosisSmall	Transform into a tiny creature
2MetamorphosisMulti	Take on at least ten distinct forms
1PassWaterFall	Fly up the falls in a different form
1GetUnderWaterFlower	Break the sunken statue for a flower
1GetSkyFlower	Ride the updraft to the butterfly’s flower
1GetSandFlower	Slip through the sandy gap for a flower
1BreakKurumi	Use a strong form to split the nut
1KillBeetle	Hit the golden beetle high in the trees
1BreakFallenLeaves	Blow the leaf piles away
1Eaten	Catch Bewilder Bird with Yoshi’s tongue
=7-1|KorogariMushi|Tumball|13|5
3CompleteHole	Fill all five holes with Tumballs	5
1OneHole	Roll a Tumball into a matching hole	1
1Muddy	Roll through the underground mud
1RunOnWater	Build speed and roll across water
1Mini	Carry a young Tumball
2GoHome	Bring two babies back to the nursery	2
1LeavesBall	Coat a muddy shell in leaves
1Flip	Turn a toppled Tumball upright
1MiniToHole	Put a baby in an adult’s hole
1EatFruit	Feed Tumball a crushed apple
1FallCrush	Drop a Tumball onto a rock to smash it
1EatSpice	Boost Tumball with a crushed pepper
1FindLeavesRoad	Clear the leaf-covered route on the hill
1FallFruit	Ram the tree to dislodge an apple
1FindLeavesCoins	Find the tokens under leaves by the mushrooms
1Double	Balance one Tumball on another
2Triple	Build a stack of three Tumballs
2CoinFromHighGrass	Use a pepper to reach the summit tokens
2FillMiniHoleByFullMini	Feed every baby and put each to bed
1Eaten	Taste an adult Tumball
1EatenMini	Taste a baby Tumball
1Curl	Jump on Tumball to make it curl up	1
1BreakShell	Crush a shed Tumball shell
1BreakAllRocks	Smash every rock in the main chamber
1RunOverTsuttsukiSan	Roll Tumball into Peckadee
1RunOverGrassHopper	Roll over every hidden Springhopper
1RunOverBeetle	Run down the golden beetle above ground
2BreakTree	Boost Tumball to snap the apple tree
2SeacretHole	Move Croakaoke to uncover the hole
1EatWaterMelon	Give Tumball crushed watermelon for stripes
=7-2|NobiruKun|Wiggaline|25|3|Tumball|NobiruKun_PullOut,KorogariMushi_CompleteHole
3PullOut	Drag the giant Wiggaline into view
1ConnectAnchorAny	Anchor Wiggaline to a vine on a rock
1ExtendShort	Pull Wiggaline out farther
1ConnectNobiruKun	Link two Wiggalines by their antennae
2ConnectThree	Form a chain of three Wiggalines
2ExtendMax	Stretch Wiggaline as far as it can go
1ConnectNobiruSo	Connect Wiggaline to the hooked root
1Hidden	Find the Wiggaline behind the loose rock
1Wash	Rinse the muddy patch on Wiggaline
1PullOutHeartKabu	Extract the heart turnip from a spore
1FindPot	Unearth the jar holding Wiggaline
1EnterHole	Enter the giant Wiggaline’s former burrow
1MiniGame	Tug five little Wiggalines out of the soil
1PullOutKasaDori	Free Plumebrella from the tunnel wall
2ConnectTwoAnchors	Break the cracked wall using both vines
1EatChili	Give Wiggaline a pepper from the ceiling
2ConnectSpecialNobiruKun	Join the matching striped Wiggalines
1PullOutPotatoStem	Uproot a vine with Wiggaline’s antenna
1EatNoteFruit	Feed Wiggaline a note fruit to hear it hum
2CatchHatenaCloud	Hook a Winged Cloud and reel it down
1Slide	Slide down Wiggaline to scatter spores
1BreakBigSpore	Unwind the vine to break the spore mass
1ButterfryRing	Pull Wiggaline through three butterfly hoops
1ExtendFirst	Grab the antenna to start stretching
2SlideLowCeiling	Slide under the low gap at the cliff
2SlideLong	Ride an extended Wiggaline for a long slide
1HipDrop	Ground-pound to send a wave along Wiggaline
2WaveJump	Jump off the traveling wave
1ButterfryRingSingle	Pull Wiggaline through one butterfly hoop
2KorogariMushiOneHole	Guide Tumball home along Wiggaline
=7-3|PetaPetaKun|Goopsie|9|6
3ManyGlue	Attach a variety of creatures to Goopsie
1Climb	Stick to a wall or ceiling with Goopsie
1GlueBudoBachi	Trap the cave’s Bunchabees in goo
1GlueGrassHopper	Trap the underground Springhopper swarm
1GlueButterfly	Catch the cave butterflies in goo
1GlueFish	Collect fish from the underground pond
1GlueTsuttsukiSan	Stick Peckadee to Goopsie near the tree
1GlueKumoMushi	Attach a flying Floofly to Goopsie
1GlueChikuChikuSan	Trap the Ouchin hidden in the falls
2GlueGoldGrassHopper	Catch the golden Springhopper above ground
2GlueGoldButterfly	Stick the high golden butterfly to Goopsie
2GlueArowana	Trap the colorful fish beyond the falls
1Melt	Dissolve a Goopsie in water
1Water	Taste the water sweetened by Goopsie
1Eaten	Eat Goopsie on its own
1EatBudoBachi	Eat a Goopsie covered in Bunchabees
1EatApple	Eat a Goopsie with an apple attached
2FlowerGet1	Climb to the flower above the falling Ouchin
2Stack	Pile several Goopsies on top of one another
1MaxMelt	Dissolve three or more Goopsies together
1AmberCrush	Crack the amber near the waterfall pool
1HitEgg	Test Goopsie’s resilience with an egg
1BreakBalloonGrass	Burst balloon plants with a sticky Ouchin
1GlueYoshi	Bump into Goopsie to stick to it
=7-4|SunaAnko|Underbit|69|4|Hauger|SunaAnko_Max,Dorishishi_DefeatBabyKoopa
3Max	Feed Underbit until it’s full
1Eaten	Taste Underbit when it surfaces
1BreakRock	Boost Underbit to chew through a rock
2BreakJewelBug	Bite through a jewel bug’s shell
1BreakNyoroNyoro	Eat three Upshoots on the surface	3
2KorogariMushi	Launch Tumball from below with a spicy boost
2GetFlowerNobiruKun	Get the sinking-sand flower near Wiggaline
1DinosaurFossil	Uncover the fossil in the rock triangle
2GetFlowerLift	Cross the moving sand to collect a flower
2GetFlowerMagma	Reach the flower across the magma
1Beetle	Intercept and eat the golden beetle
1BeetleLarva	Eat the glowing larva underground
1Arowana	Find the colorful fish in the water plants
1Fish	Catch the six small oasis fish	6
1Mole	Use a spicy boost to catch a mole
2BreakBigRock	Grow large enough to smash the boulder
1Worm	Eat a spicy bug from under the rocks
1BreakGrassHopper	Eat the Springhoppers hiding in the grass
1BreakRockAnt	Devour all eight pebble bugs	8
1CuttableWaterPlant	Bite into aquatic plants from below
1Watermelon	Bite through a watermelon rind
1KiseiMushi	Eat the Bugya high above ground
1SecretArea	Find Wiggaline behind the falling sand
1AwaAwaKaeru	Surface with a bubble after eating Glubbit
2HirariSan	Catch Taggit in the air over the oasis
2MegaMax	Keep feeding a full Underbit for fertilizer
1BiteNobiruKun	Bite into an extended Wiggaline
1KuruKuruBatta	Eat the little Slugarang beyond the sand
1AttackDorishishi	Bite Hauger from the rear
2RepelDorishishi	Drive Hauger away with a boosted charge
1MagmaDeathDorishishi	Send Hauger into the magma
=7-5|MokuMokuSan|Billeau|38|4
3PutFull	Envelop a variety of creatures in the cloud
1Put	Jump inside the cloud for extra lift
1Extended	Stretch Billeau’s gas trail to its limit
1PutGrassHopper	Surround the underground Springhoppers
1PutButterfly	Wrap the butterflies in mist
1PutFish	Envelop the little fish in the lower pond
1PutPansySan	Cover the Crazee Dayzee on the surface
1PutBeetle	Surround the beetle in the cave branches
1PutBudoBachi	Cover the Bunchabees in the treetops
1PutNeonMushi	Envelop every neon bug in the cave
1Eaten	Taste a Billeau
2Fit	Fit Billeau into the recess over the pond
1WeaknessLight	Lead Billeau out into sunlight
2NarrowRoad	Fit the cloud through the butterfly passage
1Explosion	Bring Billeau to a campfire
2ExplosionMaster	Use Billeau to shatter the distant boulder
1Danger	Linger in the cloud until Yoshi feels ill
2BigFlowerBloom	Open the purple flower in the shaft of light
1PutWater	Splash Billeau with water
1PutGoldenButterfly	Surround the upper-left golden butterfly
2Kill	Dissolve Billeau completely
1ExplosionLeaves	Scatter the leaf piles with Billeau’s burst
1ExplosionRock	Shatter a nearby rock with Billeau’s burst
1MostDangerous	Stay in the cloud until Yoshi falls asleep
=7-6|Sunamatoi|Crudwurm|41|3
3SaveBabyKoopa	Free Bowser Jr. and Kamek from the shell
1BreakSand	Chip away the crust with an egg
2BreakSandAll	Strip away the entire outer shell
1EatSomething	Let Crudwurm turn a tossed creature to stone
2EatBokanGuri	Feed Crudwurm a Detonut
1PressKurumi	Crush the nut beneath Crudwurm
1HipDrop	Ground-pound through the crust
1SaveSomething	Release a creature trapped in the shell
2KorogariMushiBreakSand	Roll Tumball into the shell
1KuruKuruBattaBreakSand	Strike the shell with Slugarang
1GrowPansy	Make Crazee Dayzee sprout on Crudwurm
=8-1|PuchiPakkun|Piranha Plant|44|3
3AllGenerateFlowerBreak	Defeat the Piranha Plant queen with eggs
2KillManyByEgg	Hit eight or more Nippers or spores with one egg
1EatNeonMushi	Feed neon bugs to a Nipper in the cave
1BloomBlue	Grow a blue plant with butterflies
2BloomGold	Grow a gold plant with the golden beetle
1BreakKurumi	Let a mature plant split a nut
2StepOnManySeeds	Chain bounces across the airborne spores
1EatSeed	Taste a Piranha Plant spore
1GrownUp	Raise a Nipper to adulthood on bugs
1GrownUpInFlowerPot	Raise a Nipper in a pot
2AllColor	Grow Piranha Plants in all five colors
2BloomBudoBachiColor	Grow a plant the color of a Bunchabee
1BloomGreen	Raise a green plant on Springhoppers
1EatenChild	Taste a young Nipper Plant
1VomitMany	Feed a spiky plant bugs to produce spores
1EatPansySan	Feed Crazee Dayzee to a plant
1WaterDrop	Water the plant in a pot
1TryEatenPakkunFlower	Tickle a mature plant with Yoshi’s tongue
1BreakPakkunFlower	Defeat a mature plant with an egg
1KillPakkunFlowerByKurumi	Knock out a mature plant with a falling nut
1CutSlopGrass	Slide downhill with a potted plant to mow grass
2MakeGenerateFlower	Grow a spiky plant in the queen’s upper room
1SavePansySan	Rescue Crazee Dayzee at the foot of the hill
1BreakHatenaBox	Let a mature plant smash a crate
=8-2|Poyorin|Bounseed|16|3|Bugya|Poyorin_FindTop,KiseiMushi_BossKilled
3FindTop	Explore the crown of the giant tree
1FallenLeaves	Bounce through all the fallen leaves
1StepHard	Chain three jumps on a Bounseed
1Ring	Throw a Bounseed through the high butterfly hoop
2Complete	Find all seven Bounseed colors
2Grow	Raise a grove of Bounseed trees
1Recovery	Restore a wilted Bounseed with water
1WaterTree	Water a buried Bounseed to grow a tree
1Bury	Ground-pound a Bounseed into soft earth
1Eaten	Try to eat a Bounseed
1ManyStepHard	Bounce ten times on one regular Bounseed
2ManyStepHardSmall	Bounce ten times on one tiny Bounseed
1GrowSandMini	Bounce on a Bounseed grown in sand
2HighFlower	Get the high flower near the rain cloud
1GrowGold	Grow a golden tree in the sunlit cave
1FlowerBloomAll	Bounce to open all the flower buds
1StepLarge	Jump from a giant Bounseed
2ShortCut	Use bounces and flutter jumps to skip the cave
1HipDropHardGround	Ground-pound a Bounseed on hard ground
1ManyDrop	Knock the ripe Bounseeds out of the giant tree
1Lifting	Juggle an object five times on your back
2ArrivedHighArea	Bounce above the treetops
1BallPool	Gather several floating Bounseeds in the pool
1NiceThrow	Land a throw in the crooked branch
1KeepBouncing	Chain 50 bounces without landing
1ParasitizedKiseiMushi	Let Bugya take over a Bounseed
2ParasitizedLargeKiseiMushi	Pair a giant Bugya with a giant Bounseed
1ParasitizedManyKiseiMushi	Form a long chain of Bugya-controlled Bounseeds
=8-3|HyotanSan|Wash Squash|57|3
3BigHyotanSanTop	Grow the giant Wash Squash to full height
1Eaten	Try to swallow a Wash Squash
1FlowerBloom	Spray the buds to open flowers
1BigHyotanSanGrowth	Water the giant’s head to make it grow
2HyotanSanTree	Grow a tree from a buried Wash Squash
2BigHyotanSanBreak	Trigger a blast near the giant’s face
1BalloonBloom	Water the balloon buds until they open
1BudoBachi	Drive off the Bunchabees with water
1AppleBloom	Open the apple blossoms above the vine
1RedPepperBloom	Make the pepper plants flower
1NoteFruitBloom	Open the note fruit blossoms by Floofly
1Beetle	Knock down the golden beetle with water
2HeyhoField	Water Shy Guy’s field until the crops grow
2Mural	Wash the mural clean below the slopes
2Fossil	Rinse the left mud bank to reveal a fossil
1BeautifulJar	Shape a jug from a full Wash Squash
1UglyJar	Shape a jug from a wilted Wash Squash
1PoyorinTree	Raise a Bounseed tree to full size
1PansySanGrown	Grow grass around a planted Crazee Dayzee
1PansySanTree	Keep watering until Crazee Dayzee becomes a tree
1BokanGuriCooldown	Cool a heated Detonut with water
2FlowerBloomAll	Get every flower in the habitat to open
1StepOn	Jump on Wash Squash to release a spray
1BigHyotanSanShower	Ground-pound the giant to make a shower
1TwoWayJar	Form a jug with two spouts
1FerrisWheelLift	Spin the flower wheels with a water jet
1BokanGuriTree	Grow a Detonut tree by watering it
1WitherHyotanSan	Drain Wash Squash until it wilts
1WaterGun	Spray another creature with Wash Squash
1PutOutFire	Douse the campfire
1TwoWayHyotanSan	Revive a fossilized two-mouthed Wash Squash
=8-4|HugHugSo|Grab-Grass|14|7|Wooshwing|HugHugSo_ExtendMAX,KiteKun_DefeatBabyKoopa
3ExtendMAX	Evade Grab-Grass until its reach hits 300
1Extend1	Stretch Grab-Grass to a reach of 30
2Extend2	Stretch Grab-Grass to a reach of 100
1FlowerBushesCollect	Decorate Grab-Grass by leading it into flowers
2SurpriseSwitchHard	Get all blue tokens while in its grip
1Mud	Splash mud onto Grab-Grass’s face
1Discover1	Crawl along the tight passage to the right
1Discover2	Escape upward using the vines
1EggCatch	Give Grab-Grass an egg to catch
2SurpriseSwitchNormal	Dodge Grab-Grass and get all blue tokens
1HeartTurnip	Have Grab-Grass pull the bog’s heart turnip
1Hide	Stay motionless in the grass
1BackThrowCatch	Let Grab-Grass catch a midair toss
1KurumiBreak	Have Grab-Grass squeeze a nut open
1TakeHome	Let Grab-Grass carry a catch to its nest
1Lightning	Strike Grab-Grass with lightning
1avoid	Make Grab-Grass dodge Yoshi’s tongue
1GetBeetle	Catch the golden beetle up high
2Savings	Stock the nest with every food type
1GetOut	Break free when Grab-Grass catches you
1HideMud	Use the bog as cover
1TinCan	Toss the muddy can at Grab-Grass
2Eaten	Eat Grab-Grass while it’s distracted
2ExtraAllRing	Rejoin the Wooshwing flock high above
=8-5|KomaBokkuri|Spincone|43|4|Loopdeecoop|KomaBokkuri_DefeatYokoduna,KakkoSan_AllHatching
3DefeatYokoduna	Beat the champion by hitting its head
1Eaten	Try to grab Spincone with Yoshi’s tongue
1Hit	Start a spin with a tail tap
1HitAir	Tap Spincone with your tail in midair
1Ridden	Spin together with a tail swing while riding
2RideTsuta	Ride Spincone along a vine
2WinSumouFirst	Push the first rival out of the ring
2WinSumouSecond	Win the cave’s Spin Sumo match
1BreakKurumi	Spin through a nut to crack it
1BreakLogTree	Topple a tree with repeated spins
1BreakRockGround	Drill through the rocks underfoot
1BreakRock	Smash rocks with a high-speed spin
1BreakDaidaraRock	Knock down the small statue
1BreakBigDaidaraRock	Destroy the giant training statue
1HitTowerGrassHopper	Hit every Springhopper in the grass
1HitButterfly	Spin the butterflies out of the bushes
1HitJewelBug	Defeat a jewel bug with a spin
1HitBeetle	Hit the golden beetle in the pine needles
1HitHatenaCloud	Clear the exit’s Winged Cloud with a spin
1Somersault	Perform a flip while riding Spincone
1HitNyoroNyoro	Clear every Upshoot with Spincone
1HitNeonMushi	Strike the neon swarm over the treetops
1HipDrop	Stop Spincone with a ground pound
2Princess	Bring the princess down from the pine tree
2Propose	Pair Spincone with the princess by spinning
1FinishTail	Tip a wobbling Spincone over with your tail
2HotSpring	Break the ground to reveal the hot spring
1MakeRing	Turn the logs into a Spin Sumo ring
1MakeRockRing	Build a stone ring from the wall
2MakeBigRing	Use the oversized logs for a giant ring
1KakkoSanHit	Bounce Spincone off Loopdeecoop
=8-6|TamagoKazura|Gobbobble|20|3
3SaveKoopaJr	Free Bowser Jr. and Kamek by breaking eggs
1ExplosionBokanGuri	Strike Gobbobble’s body with Detonut
1FlickKakkoSan	Return a shot with Loopdeecoop
1StabTsuttsukiSan	Pierce an egg with Peckadee
2PiggyBackAll	Carry every kind of creature in the area
2FindNest	Bounce into the nest at the upper left
2WitherBoss	Dry out Gobbobble using Scatterpuff
2Full	Fill Gobbobble’s stomach
1BreakCapsuleKuruKuruBatta	Burst an egg with Slugarang
1BreakCapsulePoyorin	Burst an egg with Bounseed
1BreakCapsuleKarugamo	Burst an egg with Huffin Puffin
1BreakCapsuleTale	Pop an airborne egg with Yoshi’s tail
2GoThroughRightHole	Exit through the upper-right opening
1GetCapsuleFlower	Recover the flower inside Gobbobble
2Kill	Break every egg on Gobbobble’s body
1GetSecretFlower	Uncover the upper-right passage’s flower
=9-1|MicroKumoMushi|Floofly|52|3
3ChangeAllKind	Transform all four winged insects with Floofly wisps
1Touch	Touch a wisp so it trails Yoshi
1Collect	Try swallowing a Floofly wisp
1HipDrop	Test a wisp with a ground pound
1Attach	Stick a wisp to a flying insect
1ChangeButterfly	Cover a butterfly in wisps to form a Floofly
1_ChangeBeetle	Turn a golden bug into a golden Floofly
1ChangeNeonMushi	Give a neon bug Floofly wings
1BudoBachi	Transform a Bunchabee using wisps
1ReflectionHit	Bounce a wisp twice off a wall and onto a bug
2TripleJump	Chain three jumps across wisps
1MassiveSpores	Send a wisp bouncing between mushrooms
1WindChimes	Ring the chime bugs with a wisp
1ThrowTowardsKumoMushi	Feed a loose wisp to a large Floofly
1Enter	Climb inside a Floofly
2CreateRainVer	Soak a Floofly until it rains
1Bloom	Use Floofly rain to water a bloom
2PlayerinNest	Let the wisp vent shoot Yoshi out
1EggInNest	Toss a wisp back into its vent
1EatKumoMushi	Swallow a winged Floofly
1WindmillFlower	Keep three pinwheel plants spinning together
=9-2|MicroWatageSan|Scatterpuff|40|3|Springhopper|MicroWatageSan_Ahodori,BaneBatta_All
3Ahodori	Grow a Scatterpuff on a flying Goonie
2FiveTypes	Grow Scatterpuffs in all five colors
2PansySan	Plant fluff on the Crazee Dayzee by the pond
1Touch	Ride a floating tuft of fluff
1EggShot	Spin a tuft with an egg hit
1Cotton	Sample the airborne cotton
1Grow	Steer a tuft into a surface to sprout it
1Bushes	Grow a Scatterpuff on the grass over the pond
1Apple	Plant fluff on the central tree’s apple
1Rock	Grow a Scatterpuff on the tree’s rock
1Water	Dip a tuft in the pond to grow it
2Butterfly	Catch a butterfly with floating fluff
2BreakRock	Crack a rock after seeding it with fluff
1HipDropWater	Ground-pound a waterlogged Scatterpuff
2KickOutFish	Bounce a fish out of the water membrane
1Clean	Wipe away a stain with a Scatterpuff
2Ruby	Grow a Scatterpuff on the cliffside jewel
1Eaten	Lick a Scatterpuff until it shrinks
2GuwaGuwaDori	Muffle the Croakaoke behind the rock
2GetTreeFlower	Reach the Smiley Flower inside the hollow tree
1BreakRuby	Break a jewel using multiple Scatterpuffs
2Pass	Shrink a Scatterpuff to clear the narrow gap
2Ahodori2	Put the Goonie to sleep with enough fluff
1RubyAttack	Ram plain fluff with a jewel-hardened Scatterpuff
1Layover	Chain leaps across Scatterpuffs without landing
1CrushedBaneBatta	Knock floating tufts down with a Springhopper
1BaneBatta	Plant fluff on a Springhopper
1GoldGround	Sprout a Scatterpuff on the shining patch of ground
2ArrivedBaneBatta	Bounce up to the Springhopper nest
=9-3|MicroNyoroNyoro|Upshoot|45|3
3AttackBudoBachiAll	Defeat the whole Bunchabee swarm to rescue a friend
1Butterfly	Knock a butterfly down with an Upshoot
1BigJump	Ground-pound an Upshoot for a high bounce
1FaceDamage	Hit the Upshoot in the face with an egg
1Lick	Lick an Upshoot so it retreats underground
1PushUpBall	Smash a tumbleweed overhead
1PushPansySan	Bump a sleeping Crazee Dayzee awake
1GetFlower	Reach the Smiley Flower above the fallen log
1FallenLeaves	Burst through a pile of leaves from below
1TakeWaterDrop	Bounce a water droplet onto a flower bud
1EatButterfly	Let an Upshoot eat a grounded butterfly
1Larva	Nudge a larva off a leaf
1Fit	Fit the Upshoot into a tall hollow log
1DoubleHipDrop	Ground-pound the flower and then the Upshoot’s head
1AttackBudoBachi	Knock down a Bunchabee
1AttackBeetle	Strike a golden bug with an Upshoot
2AttackGoldButterFly	Catch the golden butterfly near the hill
1WellAttackBudoBachi	Beat a swarm of at least three Bunchabees
2Full	Gather all four Upshoots
1BounceBudoBachi	Bounce one attacking Bunchabee three times
2Unscathed	Win without letting the Upshoot take damage
2One	Face the swarm with just one Upshoot
1FitChird	Guide the small Upshoot into the cave hollow
1OneKillLast	Defeat the final swarm with one hit
1Move	Move the cave blocker to reunite the Upshoots
=9-4|MekiMekiSan|Hufungous|8|5
3DeliverAllPansy	Bring mushrooms, an apple and a crown to the three Crazee Dayzees
1FlushLeaves	Deflect water off the cap to wash away leaves
1GrowLonger	Stretch a Hufungous to its limit
1Hipdrop	Make a Hufungous shrink with a ground pound
1WashingMudLeaves	Wash mud and leaves off the walls
2OnMicroPansySan	Lift a Crazee Dayzee on a mushroom cap
1OnChildMekiMekiSan	Carry small Hufungous on a moving cap
2OnManyChildMekiMekiSan	Send several small mushrooms up the middle exit
1Linking	Line up two Hufungous so they move together
1SecretRoom	Uncover the room behind the left leaf pile
1CrushRock	Crush a rock between the cap and a wall
1Ride	Ride a growing Hufungous upward
1JumpTypeRide	Launch from a yellow spring cap
1LiftTypeRide	Ride the green sideways-growing cap
1DeliverFlowerApple	Take the left passage’s apple to a Crazee Dayzee
1BreakAllSporophyte	Clear all the spore growths
1Eaten	Try to swallow a full-size Hufungous
2GetAllLeave	Catch all the leaves on a mushroom cap
2GrowOutside	Keep growing the cap above the surface
1ChildMekiMekiSanEaten	Eat a small Hufungous
2DeliverFlowerClown	Take the right passage’s crown to a Crazee Dayzee
=9-5|BaneBatta|Springhopper|51|3|Piranha Plant|BaneBatta_All,PuchiPakkun_AllGenerateFlowerBreak
3All	Find all four Springhopper colors
1Rotation	Complete one flip on a Springhopper
1BigJump	Bounce again the instant you land
1MaxJump	Ground-pound a Springhopper for a stronger launch
1Stack	Build a stack of Springhoppers
1Scatter	Scatter flowers with a bouncing jump
1Deliver	Shake an apple loose with a bounce
1DubuleRotations	Complete two flips in one leap
1RotationThreeTimes	Land three single flips in succession
1StackRotation	Flip while riding a stack of Springhoppers
1Caught	Find the camouflaged Springhopper under the leaves
1WitheredFlower	Splash water onto the wilted flower
1ScatterHight	Bounce into the blooms high overhead
1OnceWindChimes	Ring the chime bugs on the cliff
1Colors	Build a stack of three different colors
1WindChimes	Play the chime bugs by the leaf pile
1Eaten	Taste a Springhopper
1AttackButterfly	Reach the butterfly over the cave with a stack
2Climb	Climb the cave by bouncing between walls
2BreakBeetle	Ram a golden bug in midair
1HighJump	Jump high enough to disturb the nesting Goonie
2CombineFour	Stack all four Springhoppers
2TripleRotations	Pull off a triple flip in one jump
1FallenLeaves	Sweep up every fallen leaf
1ClimbAlone	Scale the cave on just one Springhopper
1GetCoin	Gather every token inside the cave
1FlyAway	Launch a four-high stack into the sky
1StepMicroWatageSan	Use a Scatterpuff to boost your bounce
2AttackMicroAhodori	Bump the feeding Goonie several times
1AttackMicroPuchiPakkun	Leap onto a Piranha Plant’s head
2AttackAllMicroPuchiPakkun	Defeat all nine Piranha Plants
=9-6|MicroNomozu|Lunge Fish|49|4
3SaveBabyKoopa	Free Bowser Jr. and Kamek from the egg
1Touch	Stomp a fish egg to hatch a baby
1EatenNomozuEgg	Hatch a fish egg in Yoshi’s mouth
1EatenBabyNomozu	Swallow a baby Lunge Fish
1Wave	Ground-pound the soft floor to start a wave
1Slide	Crouch on a rising slope to slide
2StepOnAttack	Bounce repeatedly on a fallen giant egg
2HipDropAttack	Crack a giant egg with a ground pound
1BabyNomozuMissile	Fire a baby fish at a giant egg
1WaveJumpAttack	Ride a rising wave into an egg from below
2GetFlowerInStomach	Time a leap to get the stomach’s Smiley Flower
1GetFlowerInBottomArea	Reach the deepest Smiley Flower with a big wave
2GetFlowerInUpArea	Launch up to the Smiley Flower at the ceiling
1ToothDecay	Throw an egg at the cracked upper tooth
1GoOutside	Escape through the Lunge Fish’s mouth
2BreakNomozuEggCapsuleInBabyNomozu	Release the baby fish trapped in a giant egg
1ToothDecay2	Explore the cavity in the lower tooth
1BreakBigFragileRock	Break the stony growth with repeated throws
2BreakNomozuEggCapsuleInMicroFish	Free the larger fish behind the stony growth
1AcidWaterBox	Change a baby fish’s color in the green acid
1MicroNomozuWart	Knock a giant egg out of the fleshy bump
2CompleteMealMicroFish	Feed the young fish a full meal
1SlideMaster	Slide down an especially tall wave
2ReachSmallRoom	Reach the hidden chamber near the trapped pair
2BabyNomozuComplete	Hatch all the eggs, including the concealed ones
1ReachCircleSpace	Enter the round pocket behind the bump
=10-1|Slime|Blorp|70|3|Blorp|Slime_MakeWingBeakHead
3MakeWingBeakHead	Combine Blorps to inherit wings, a beak and a puffy head
1MakeHead	Merge two Blorps with puffy heads
1MakeWing	Combine two hoop-bearing Blorps to grow wings
1MakeBeak	Cross two small beaks to make a sharp one
1Unite	Use the platform to create a third Blorp
1EatApple	Feed a Blorp an apple so it divides
2MakeBeakHead	Combine a beak with a puffy head
2MakeWingBeak	Create a winged Blorp with a beak
2MakeWingHead	Create a winged Blorp with a puffy head
2IncreaseDots	Introduce spots using a Blorp from outside
1IncreaseBlack	Breed black coloring into a Blorp
2IncreaseGold	Pass on the hidden gold Blorp’s color
1IncreaseRed	Mix in red from the Blorp near the vine
1IncreaseGreen	Breed a green Blorp using the one in the leaves
1Eaten	Taste a Blorp
1JunpOnHead	Bounce off a Blorp’s puffy head
1BreakKurumi	Have a beaked Blorp crack a nut
1GatherToFluit	Attract Blorps by carrying an apple
1FlyButterflyRing	Fly a Blorp through five butterfly rings
2BreakHatenaCloud	Peck a Winged Cloud with a beaked Blorp
1RollKurumi	Balance a Blorp on a rolling nut
1IncreaseGoldMany	Breed a large group of golden Blorps
1BlendWhite	Blend a white Blorp with another color
2DeliverToDome	Deliver every requested Blorp to the study room
1IncreaseBlue	Pass on the blue Blorp’s coloring
=10-2|KyuChan|Raven|53|5|Raven|KyuChan_CatchAllHinaKyuChan,KyuChan_FindedMeteorshower
3FindedMeteorshower	Trigger the meteor shower at the giant star
1EatShootingStar	Feed a falling star to a Raven
2OrderComplete	Summon Yu Ef Oh by playing the satellite sequence
1RideKyuChan	Ride a Raven between small planets
1RideMeteorite	Land on a moving meteorite
2CoolBurnPlanet	Cool the fiery planet using icy meteorites
1EatButterfly	Feed a butterfly to a Raven
1FindArtificalSatellite	Step on a satellite to play a note
1PowerUp	Power up a Raven with five stars
1PowerUpMax	Max out a Raven’s star power
1GoThroughChikuChikuSan	Pass beneath the orbiting Ouchin
1BreakMeteorite	Shatter a meteorite with a ground pound
1CantEat	Try to swallow an adult Raven
1CatchHinaKyuChan	Catch a young Raven in a game of tag
1JumpDoubleTurn	Flip twice inside the hollow planet
1EatGrassHopper	Feed a line of Springhoppers to a Raven
2ClimbTop	Reach the Smiley Flower above the stars
1Ring	Jump through a butterfly ring on a powered-up Raven
2CatchAllHinaKyuChan	Get all three young Ravens to follow
1HipdropStarPlanet	Ground-pound the rainbow star to release stars
1HipDrop	Uncover the patchwork planet’s buried treasure
1ArrivalGreenPlanet	Touch down on the tree-covered planet
1ArrivalChikuChikuSanPlanet	Find the Ouchin inside the hollow planet
1ArrivalSatellite	Land on the planet with orbiting satellites
1RideIceMeteorite	Stand on an icy meteorite
1FindBurnPlanet	Reach the hot planet by riding the ice
2BreakUfo	Ground-pound Yu Ef Oh
2CatchAllHinaKyuChanEx	Catch three golden Ravens in one game of tag	3
=10-3|FusenObake|Cuttlefwoosh|54|4
3Champion	Win the race to Mama Cuttlefwoosh
2BestTime	Finish in less than 28 seconds
1TimeUpdate	Finish in less than 36 seconds
1VacuumFlower	Bump a flowering tree and inhale its blossoms
1Stepped	Launch into space on a Cuttlefwoosh
1Change	Switch to a Cuttlefwoosh of another color
1VacuumApple	Inhale an apple from the right cave
1AttackHipdrop	Knock out a rival with a ground pound
2MaxSpeed	Reach top speed by eating nine apples
2BreakUFO	Smash Yu Ef Oh inside the right cave
1VacuumNoteFruit	Inhale a note fruit to make Cuttlefwoosh whistle
1GetFlowerTreeBox	Find the Smiley Flower in a crate near Mama
1CollectVacuumFlower	Inhale a large batch of flowers in the caves
2FullCollectVacuumFlower	Reach the higher flower target during the race
1Hit	Ram another racer at speed
1PuchiBoost	Get a boost from Milde on the left route
1AirCurrent	Ride the strong current on the right route
1KillRingKumomushi	Swallow every Floofly in the left cave
1MotherSpeedUP	Win after eating apples to speed up Mama
2MotherMaxSpeed	Win at top speed to give Mama the fastest boost
2MotherSong	Win after inhaling a note fruit to hear Mama sing
1GetFlowerWind	Rescue the Smiley Flower in the wind tunnel
1Eaten	Taste a Cuttlefwoosh
1VacuumFish	Inhale the jumping fish in the left cave
2VacuumBeautifulFish	Dive after an apple boost and catch the deep-water fish
1HitWater	Test a Cuttlefwoosh’s buoyancy in water
1VacuumPansySan	Inhale a Crazee Dayzee in the left cave
1VacuumAllButterfly	Swallow the entire group of butterflies
1VacuumGoldButterfly	Catch a golden butterfly by inhaling
2UFOOutsideWorld	Blow Yu Ef Oh out of hiding
=10-4|HoyaBoya|Eleedee|48|3
3ActivateRuin	Restore power to the facility’s generator
1Fever	Step on an Eleedee to hear its tone
1Eaten	Try pulling an Eleedee free with Yoshi’s tongue
1FeverSection1	Light enough small bulbs to power a big one
1FeverSection2	Switch on all four large lights
1FeverSection4	Reach the hidden bulbs with an egg through the gap
1FeverSection5	Light the bulbs beyond the shut door
1Spin1	Spin the four-bulb wheel at top speed for tokens
1Pulse	Carry the triangle to trigger a sequence of tones
2PlayMelody1	Follow the arrows to play the disc-room tune
2PlayMelody2	Play an ascending scale while holding the triangle
1Tremolo	Pick up the square to make the pitch waver
2ConnectMany	Link every bulb without landing
2PlayMelody3	Play a descending scale by skipping alternate bulbs
1ConnectSome	Chain several bulbs while staying airborne
1ShockHoyaBoya	Send a charge to the isolated Eleedee
1MakeZigzag	Link upper and lower bulbs in a zigzag with the triangle
1HipDrop	Ground-pound an Eleedee for a different tone
1SingAlong	Layer several notes by stepping on bulbs in sequence
1MakeWheel	Connect all the bulbs on the rotating disc
1Harmonizer	Find the harmony sphere near the giant bulb
1PlayWithHarmonizer	Carry the sphere along the arrows to play a chord
=10-5|UchuJin|Yu Ef Oh|55|5
3ResearchEnd	Finish Yu Ef Oh’s survey of the moon
2BreakEscapePod	Break open the alien’s escape pod
1HeyhoPrison	Find the captive Shy Guys beneath the base
1EggLab	Uncover the egg laboratory under the rock
1Plant	Find the greenhouse below the apple-tree gate
1BreakRock	Use an absorbed Tumball to break a rock
1AbsorbApple	Draw an apple into the beam
1AbsorbChikuChikuSan	Remove an Ouchin’s spikes with the beam
2AbsorbKumoMushi	Combine all the high clouds into a giant Floofly
2AbsorbUnbaba	Turn Nep-Enut into rain with the beam
1AbsorbBokanGuri	Absorb a Detonut and withstand its blast
1AbsorbNeonMushi	Collect neon bugs to make Yu Ef Oh sparkle
2AbsorbMokuMokuSan	Absorb Billeau’s fog and fire a gas blast
2AbsorbRedPepper	Make Yu Ef Oh spin by absorbing a hot pepper
1Shoot	Have Yu Ef Oh eject Yoshi
1HipDrop	Knock the craft off balance with a ground pound
1TractorBeam	Let the tractor beam lift Yoshi
2BigPuchiPuchi	Burst the giant Milde in the pink pool
2ReturnEarth	Help the freed Shy Guys get home
1Eaten	Try to swallow the rescued alien
1Beetle	Collect a golden bug for a shower of tokens
1HatenaCloud	Reveal the Winged Cloud in the central tree
1PansySan	Drain a Crazee Dayzee with the beam
1FlowerCrown	Make a flower crown using the craft
2ChildTsukiUsagi	Open the containers to release the mixed Blorp
2Unlocking	Use pepper power to get the cage key
1KakkoSanEggSmall	Hatch a Loopdeecoop egg inside the craft
1Up	Pull a specimen aboard with the beam
1EggShot	Disrupt the tractor beam with an egg
1Upload	Lift the uploader to transmit the survey results
1WaterMelon	Absorb a watermelon and eject the seeds
2SafeHouse	Blast through the base ceiling to find the alien hideout
1GroundFallenLeaves	Clear the lunar leaves to expose the pink pool
=10-6|BossPansySan|Crazee Dayzee|56|3
3DefeatBossPansySan	Use creature forms to defeat the Crazee Dayzee core
1DestroyPlant	Break through the wall of vines
1DestroyPlantSand	Cut the vines with a sand-burrowing creature
1DestroyPlantWater	Smash through the spinning vine barrier
=11-1|SizeRanking|Short-to-Tall Roll Call|42|0
3Update	Record a range of creature sizes
1SizeCompleteXS	Complete the XXS group with three measurements
1SizeCompleteSS	Complete the XS group with seven measurements
1SizeCompleteS	Measure all three creatures in size S
1SizeCompleteM	Fill the seven entries in size M
1SizeCompleteL	Fill the four entries in size L
1SizeCompleteXL	Record all three XL measurements
=11-2|SeaSpeedRanking|Seaside Speed Rankings|60|0
3KiteKunTime	Post a sea-race time on Wooshwing
3ItaTsumuriTime	Post a sea-race time on Snurfboard
3BukuBukuUoTime	Post a sea-race time on Bafloonder
3JetKurageTime	Post a sea-race time on Jetty Jelly
3AhodoriTime	Post a sea-race time on Goonie
3KorogariMushiTime	Post a sea-race time on Tumball
1BukuBukuUoRideItaTsumuri	Ride Snurfboard while carrying Bafloonder
1JetKurageRideItaTsumuri	Boost Snurfboard by carrying Jetty Jelly
1JetKurageRideKiteKun	Boost a Wooshwing glide with Jetty Jelly
2YoshiTime	Finish the sea race as Yoshi without a mount
1Another	Finish the sea race on a different mount
=11-3|HiddenRanking|Sneaky Hide & Seek|58|0
3DicoverdAll	Find every creature in hiding
1DicoverdPansySan	Find Crazee Dayzee in the grass
1DicoverdPoyorin	Spot Bounseed among the pinwheels
1DicoverdKiseiMushi	Find Bugya by the nuts
1DicoverdKorogariMushi	Reveal Tumball by feeding Croakaoke a pepper
1DicoverdChildKarugamo	Find the young Huffin Puffin near the apple tree
1DicoverdHyotansan	Spot Wash Squash above the pond
1DicoverdAwaAwaKaeru	Find Glubbit in the still water
1DicoverdKuruKuruMushi	Locate Slugarang in the cave
1DicoverdBokanGuri	Spot Detonut in the mud
1DicoverdHeyho	Find Shy Guy inside the fallen log
1DicoverdTsukushinbo	Find Upshoot in the narrow cave opening
1DicoverdGuwaguwaDori	Uncover Croakaoke beneath the leaves
2DicoverdFourth	Find four hidden creatures
2DicoverdEighth	Find eight hidden creatures
=11-4|MusicRanking|Merry Music Festival|59|0
3clear	Finish a performance with the whole band
1Slow	Perform the slower arrangement
1Fast	Perform the faster arrangement
1ControlBPM	Switch creatures in rhythm to control the tempo
1Attack	Ring a chime bug during the performance
1AttackMultiple	Strike the chime bugs three times in one leap
1AttackOnce	Ring multiple chime bugs together
1PlayHyotanSan	Give Weewoo a water-filled Wash Squash
1PlayWitherHyotanSan	Give Weewoo a dried Wash Squash
=11-5|LandSpeedRanking|All-Terrain Race|61|0
3HirariSanTime	Post a land-race time on Taggit
3SunaAnkoTime	Post a land-race time on Underbit
3ItaTsumuriTime	Post a land-race time on Snurfboard
3KorogariMushiTime	Post a land-race time on Tumball
3KomaBokkuriTime	Post a land-race time on Spincone
3DorishishiTime	Post a land-race time on Hauger
2YoshiTime	Run the entire race as Yoshi without a mount
1HirariSanRideKorogariMushi	Ride Taggit on top of Tumball
1ItaTsumuriRideDorishishi	Grab Hauger’s tail while riding Snurfboard
1KomaBokkuriClashDorishishi	Ram Spincone with Hauger
1ChangeAnimal	Leap between mounts during the race
1EatHirariSan	Have Underbit swallow Taggit
1KeepHold	Stay on a mount all the way to the finish
1Another	Cross the line on a different mount
2FirstPlace	Win without switching mounts
1Bump	Make two racers collide
=11-6|DangerRanking|A Perilous Passage|62|0
3Goal	Escort at least three Crazee Dayzees to safety
1Yoshi	Eat a Crazee Dayzee during the escort
1MushitoriSoAndPakkunFlower	Set a Piranha Plant and a Mawstalk against each other
1ProtectFromBokanGuri	Protect the Crazee Dayzees from Detonut blasts
1ProtectFromPuchiPakkun	Stop Piranha Plants from eating the group
1ProtectFromWatageSan	Clear out Scatterpuffs to protect the group
1ProtectFromKiseiMushi	Shield the group from Bugya’s seeds
1ProtectFromTsuttsukiSan	Repel the attacking Peckadees from behind
1ProtectFromDamashigiri	Block Behedger’s strikes to protect the group
2GoalAllPansySan	Get every Crazee Dayzee safely across
=12-1|Extra1|Explode to Escape|63|4
3Clear	Escape by throwing Detonuts
=12-2|Extra2|Protect the Apple|64|4
3Clear	Defend the apple from Little Mousers
=12-3|Extra3|Twilight Bug Catching|65|3
3Clear	Finish the twilight neon-bug hunt
=12-4|Extra4|Flee from the Leaf|66|5
3Clear	Distract the leaf and reach safety
=12-5|Extra5|Survive the Risky Skies|67|3
3Clear	Complete the aerial survival challenge
=12-6|Extra6|Hop or Drop|68|3
3Clear	Finish the precision jumping challenge`.split("\n")) {
    if (line[0] === "=") {
      const [id, actor, name, slot, flowers, event = "", req = ""] = line.slice(1).split("|");
      cur = {
        id, chapter: +id.split("-")[0], actor, name, slot: +slot, flowers: +flowers,
        event: event || null, requires: req ? req.split(",") : [], entries: []
      };
      courses.push(cur);
    } else {
      const a = line.indexOf("\t"), b = line.indexOf("\t", a + 1);
      const id = cur.actor + "_" + line.slice(1, a), stars = +line[0];
      cur.entries.push(b < 0 ? [id, stars, line.slice(a + 1)] : [id, stars, line.slice(a + 1, b), +line.slice(b + 1)]);
    }
  }
}

export const characterKeys = "System Favorite PansySan BudoBachi WatageSan GuwaGuwaDori AwaAwaKaeru HirariSan PuchiPuchiKun TsuttsukiSan KumoMushi KasaDori DaidaraBotchi Yadofuki ChikuChikuSan Tsurinchu BukuBukuUo ItaTsumuri Unbaba KakkoSan BokanGuri Heyho KiseiMushi ChuSan Dorishishi Damashigiri MakkiSan NobiTsumuri MushitoriSo KuruKuruBatta KiteKun Ahodori Karugamo JetKurage Nomozu GenshiHeyho GokurakuCho KorogariMushi NobiruKun PetaPetaKun SunaAnko MokuMokuSan Sunamatoi PuchiPakkun Poyorin HyotanSan HugHugSo KomaBokkuri TamagoKazura MicroKumoMushi MicroWatageSan MicroNyoroNyoro MekiMekiSan BaneBatta MicroNomozu Slime KyuChan FusenObake HoyaBoya UchuJin BossPansySan SizeRanking SeaSpeedRanking HiddenRanking MusicRanking LandSpeedRanking DangerRanking Extra1 Extra2 Extra3 Extra4 Extra5 Extra6 Tsuchinoko NyoroNyoro Kakure Nenkin MatoManta TeppoUo TakaAshiGumo WaveKun Choropu TsukiUsagi APPLE BigApple RedPepper TinCan KakkoSanHoop Watermelon Avocado NoteFruit Ruby Diamond JewelFragment BudoBachiBeehive FishFossil KurukuruMushiFossil WheatStraw Bread WheatBag Dough Magnet FlowerPot KakkoSanEgg AvocadoSeed HeartKabu BackGroundFallenBigLeaf EggFlower GrassHopper Butterfly Fish Kaziki Arowana GoldKasaDori CryJumpStand_Small SmallKasaDori SmallGoldKasaDori ItaTsumuriSmall MiniHirariSan MiniKuruKuruBatta ChildKiteKun BossKiteKun SmallBokanGuri ChibiDamashigiri HyotanSanFossil PuchiPakkunSeed NobiruKunPot YadofukiYadoTrombone YadofukiYadoFlute HyotanSanJar UchuJinUFO Ecology Outline MagmaWater AcidWater Kamek KoopaJr BossKoopaJr WaterBox BigBudoBachi FoodShot MotherFusenObake TsuruBokkuri BuriedBreakableRock PuchiPuchiWater".split(" ");

export const tools = `LifeGauge_Big	Life Gauge (20 ♡)
LifeGauge_Small	Life Gauge (10 ♡)
FlowerRadar_Inside	Smiley Flower Radar (Omni)
FlowerRadar_Outside	Smiley Flower Radar (Cardinal)
FlowerRadar_Small	Smiley Flower Radar (Small)
HatenaCloudRadar_Inside	Winged Cloud Radar (Omni)
HatenaCloudRadar_Outside	Winged Cloud Radar (Cardinal)
HatenaCloudRadar_Small	Winged Cloud Radar (Small)
FruitRadar_All	Fruit Radar
FruitRadar_Apple	Apple Radar
FruitRadar_RedPepper	Hot-Pepper Radar
FruitRadar_Watermelon	Watermelon Radar
FruitRadar_NoteFruit	Note-Fruit Radar
FruitRadar_HeartKabu	Heart-Turnip Radar
FruitRadar_Avocado	Hard-Seed Radar
FruitRadar_Kurumi	Nut Radar
Bioscanner_Square	Bioscanner (Square)
Bioscanner_Circle	Bioscanner (Circle)
Bioscanner_Wide	Bioscanner (Distant)
NameBoard_A	Name Plate (Simple)
NameBoard_B	Name Plate (Fancy)
SpeedMeter_Horizontal	Speedometer (Horizontal)
SpeedMeter_Vertical	Speedometer (Vertical)
SpeedMeter_Vector	Speedometer (Omni)
WeightScale_Plate	Scale (Measure)
WeightScale_Balance	Scale (Balance)
WeightScale_Spring	Scale (Spring)
Cardiometer_Wave	Heart Rate (Waveform)
Cardiometer_Heart	Heart Rate (Beats)
FlavorSensor_Triangle	Taste Sensor (Triangle)
FlavorSensor_ReversedTriangle	Taste Sensor (Bar Graph)
Pedometer_Count	Step Counter
WaterQualityMeter_Aquarium	Water Quality (Bowl)
WaterQualityMeter_Beaker	Water Quality (Beaker)
Inclinometer_Inside	Tilt Meter (Needle)
Inclinometer_Outside	Tilt Meter (Number)
ElevationGauge_Big	Altitude Meter (Large)
ElevationGauge_Small	Altitude Meter (Small)
HorizontalGauge_Big	Azimuth Meter (Large)
HorizontalGauge_Small	Azimuth Meter (Small)
Thermometer_Gauge	Thermometer (Liquid)
Thermometer_Meter	Thermometer (Meter)
AchievementsCounter_PieChart	Discovery Counter (Radial)
AchievementsCounter_Percent	Discovery Counter (Percent)
AchievementsCounter_Star	Discovery Counter (Stars)
EggCounter_Appearance	Egg Counter (Type)
EggCounter_Material	Egg Counter (Log)
EggCounter_Count	Egg Counter (Total)
ElapsedTimer_Digital	Clock (Digital)
ElapsedTimer_Analog	Clock (Analog)
PictureBookLog_Big	Message Log (Large)
PictureBookLog_Small	Message Log (Small)
*CompleteAward_BiologicalResearch	All-Creatures Badge
*CompleteAward_MainAchievements	Completed-Entries Badge
*CompleteAward_SpecialFlower	All-Smiley Flowers Badge
*CompleteAward_Achievements	Completed-Book Badge`.split("\n").map(line => {
  const badge = line[0] === "*", s = badge ? line.slice(1) : line, t = s.indexOf("\t");
  return { id: s.slice(0, t), name: s.slice(t + 1), badge };
});

export const otherFlags = "BossPansySan_Restart DaidaraBotchi_IsStand DaidaraBotchi_IsStandUp FLAG_AppearDemoEnd_TsuttsukiSan FLAG_AwaAwaKaeru_BeFruity FLAG_AwaAwaKaeru_OpenDemo FLAG_BaneBatta_ClearDemo FLAG_Carried_SpecialFlower1 FLAG_Carried_SpecialFlower2 FLAG_Carried_SpecialFlower3 FLAG_Carried_SpecialFlower4 FLAG_Carried_SpecialFlower5 FLAG_ChuSanDemo_End FLAG_Demonstration_Clear FLAG_Demonstration_Complete FLAG_DorishishiDemo_End FLAG_EventTutorialCourse_In FLAG_EventTutorial_World FLAG_FirstHint FLAG_GokurakuCho_AppearDemo FLAG_GokurakuCho_InitAchvTag FLAG_GuwaGuwaDori_Tutorial_End FLAG_GuwaGuwaDori_Tutorial_Page FLAG_Hint_LastPageTutorial FLAG_Hint_LastPageTutorial_2 FLAG_Hint_Tutorial FLAG_Index_Begin FLAG_Karugamo_AppearDemo FLAG_KasaDori_Open FLAG_KiseiMushiDemo_End FLAG_KyuChanMoonRotation FLAG_KyuChanMoonRotation_Reference FLAG_MekiMekiSan_ClearDemo FLAG_MicroKumoMushi_ClearDemo FLAG_MicroKumoMushi_NomozuDemo FLAG_MicroKumoMushi_OpenW2 FLAG_MicroNomozu_Demo FLAG_MicroWatageSan_ClearDemo FLAG_MicroWatageSan_OpenW1 FLAG_Move_Kurumi FLAG_Opening_End FLAG_Outline_Begin FLAG_PansySan_Clear_Tutorial FLAG_PansySan_SurpriseSwitchDemo FLAG_ReturnEnding_World10 FLAG_SensorCollection_MainMenuTalk FLAG_SensorCollection_Open FLAG_SunaAnko_Pause FLAG_Switch_MoonCamera FLAG_Tsuchinoko_Open FLAG_Tsuchinoko_Tutorial_End FLAG_Tsuchinoko_World FLAG_UMA_Begin FLAG_UMA_FindFirstOverlap FLAG_UMA_FindFirst_inAchievement FLAG_Uma_IsUpdate FLAG_WelcomeBack FLAG_WiseMan_FirstMeeting FLAG_WiseMan_LetsSee FLAG_World10_MoonCamera FLAG_World10_MoonDemo FLAG_World10_Rotator FLAG_World1112_Open FLAG_WorldShow_W11_12 FLAG_World_NewWorldExist FLAG_pansysans_see_flowers IsAchievementsGachaTutorial IsAchievementsHintTutorial IsEnableExtraMode IsEnableFavorite IsEnableIndex IsEnableOutline IsExtraModeCourseIn IsExtraModeTutorial IsFavoriteAchievementsTutorial IsFumuFumuTutorial IsIndexTutorial IsIndexTutorial_Patch IsOutlineTutorial IsPlayedSwapAchievementsTutorial IsPlayingBasicTutorial IsSensorCollectionEnabled IsSensorCollectionOpened IsSensorCollectionTutorial IsSwapAchievementsCompletedTutorial ItaTsumuri_ProhibitTakingSection MES_2ndRound_FirstCourseIn Tsuchinoko_Achieve".split(" ");
export const integerKeys = ["INT_MusicNum","INT_StarPansySan","KumoMushi_GroupMemberCount","WorldClearIntCount"];

export const cards = courses.flatMap(course => course.entries.map(([id, stars, label, target = 0], index) =>
  ({ id, stars, label, target, index, course })
));
export const byCard = new Map(cards.map(card => [card.id, card]));
export const byLevel = new Map(courses.map(course => [course.id, course]));
export const byActor = new Map(courses.map(course => [course.actor, course]));
export const byTool = new Map(tools.map(tool => [tool.id, tool]));
