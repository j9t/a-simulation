# The Simulation (Beta)

[![Test status](https://github.com/j9t/the-simulation/workflows/Tests/badge.svg)](https://github.com/j9t/the-simulation/actions) <!-- [![GitHub Sponsors](https://badgen.net/static/Support/Open%20Source/cyan)](https://github.com/sponsors/j9t) --> [![Releases limited in December—consider supporting the maintainer](https://badgen.net/static/Releases%20limited%20in%20December/Maintainer%20is%20underfunded/red)](https://github.com/sponsors/j9t)

[**The Simulation**](https://j9t.github.io/the-simulation/) is a sandbox about well-being. People on a grid need resources, and they can be resources to each other. The Simulation allows deciding how far they care, how much they hoard, and how readily they use others, to test what that does to their well-being.

It’s a thought experiment, not evidence: The assumptions largely determine the results, which is why you can change most of them (see [“Assumptions and Limits”](#assumptions-and-limits)).

## How It Works

Each step, the following happens:

1. Land regrows toward a limit, and that limit rises.
2. In random order, people move, gather resources, and may meet someone.
3. People use up resources, and their well-being changes.
4. Some people die, and some have children.
5. If turned on, some people copy others.

### Care

Everyone’s circle of care has one of six sizes: no one else, family and friends, region, nation, continent, or everyone. Family and friends are personal ties; regions, nations, and continents are parts of the grid. When someone meets a person

* inside their circle, they share surplus if the other is in need, and gather together;
* outside their circle, they ignore them or, depending on their readiness to exploit, use them.

Using someone has an economic side (they lose what they worked for) and a psychological side (they get strained, which lowers well-being and, by default, work).

### Consequences

People remember who used them. The resulting resentment lowers their well-being, and makes them avoid the person responsible. When enough people nearby resent the same person enough, they revolt: If they succeed, they take some of that person’s belongings, and that person exploits others less from then on. Either way, revolting causes strain. Resentment fades over time.

### Well-Being

Well-being runs from 0 to 100, and covers more than mood: whether people have what they need, how they’re treated, and how they relate to others. Each step, it moves toward a baseline plus the weighted effects of access to resources, working with and helping others, being used, resentment, having less than others nearby (more so the larger the gap, and less so if those who have more care about the person), the well-being of others one cares about, and, off by default, wealth beyond a reserve and using others.

## Assumptions and Limits

The Simulation can show what follows from assumptions—not whether they’re true, or how people behave. Research supports the direction of some rules. The defaults are an estimate of the world today: Few of them are based on figures, and all of them can be changed.

This section aims to list every assumption: those you can change, and those built into the rules. If you find one that’s missing, please [report it](https://github.com/j9t/the-simulation/issues).

### Time and Calibration

**One step stands for about 10 weeks,** and five steps for about a year. People hence live for 74 years on average, become adults at 16, can have children until 45, consider about a year of supplies a sensible reserve, and don’t survive a step without any food. The limit of the land grows by about 1% every 4 years.

**The defaults are an estimate of the world today.** Where we found figures, the default world was compared with them (3 seeds):

| | At the start | After 100 steps (20 years) | World |
| --- | --- | --- | --- |
| Belongings of the richest tenth | 67–78% | 34–37% | 75% of wealth (2025) |
| Belongings of the poorer half | 3% | 11–13% | 2% of wealth (2025) |
| Average well-being | 45 (baseline) | 61–64 | 59, if 5.9 of 10 is taken as such (2024) |

The table under [“Configurable Assumptions”](#configurable-assumptions) names the sources. Two limits matter:

* **The estimate describes the start, not the future.** What follows isn’t a forecast. In particular, inequality falls faster than it probably would, as the model has no property rights, companies, or states that keep wealth in place.
* **Most defaults have no figure to compare with,** like how readily people exploit others. There, the estimate is a judgment.

Contacts are the exception: With one contact every 20 weeks on average, they stand for encounters that matter, not for everyday ones.

### What Results Depend On

`npm run sensitivity` changes one or more assumptions at a time, and compares worlds that differ only in care and exploitation. The table shows average well-being, with the number of people in parentheses, after 600 steps and across 4 seeds. All worlds start with 300 people. Differences of a few points may be chance.

| Assumption changed | No care, exploitation | No care, no exploitation | Family and friends | Everyone |
| --- | --- | --- | --- | --- |
| Defaults | 49 (581) | 71 (607) | 51 (577) | 90 (531) |
| Working with and helping others doesn’t add well-being | 49 (581) | 71 (607) | 50 (577) | 79 (531) |
| Well-being of others doesn’t matter | 49 (581) | 71 (607) | 51 (577) | 82 (531) |
| Neither of the two | 49 (581) | 71 (607) | 50 (577) | 74 (531) |
| No cooperation | 49 (581) | 71 (607) | 49 (577) | 80 (594) |
| Cooperation requires mutual care | 49 (581) | 71 (607) | 51 (577) | 90 (531) |
| Being used doesn’t cost well-being | 60 (581) | 71 (607) | 61 (577) | 90 (531) |
| Strain reduces work completely | 48 (567) | 71 (607) | 50 (582) | 90 (531) |
| Strain makes people work more | 51 (605) | 71 (607) | 51 (599) | 90 (531) |
| People don’t remember being used | 56 (594) | 71 (607) | 58 (571) | 90 (531) |
| People start equal, are equally able, and wealth has no returns | 51 (630) | 71 (611) | 52 (617) | 91 (621) |
| No mutinies | 47 (583) | 71 (607) | 48 (566) | 90 (531) |
| Individuals retaliate on their own | 58 (623) | 71 (607) | 58 (586) | 90 (531) |
| Being used causes no strain | 60 (586) | 71 (607) | 61 (591) | 90 (531) |
| Using others adds well-being (40) | 66 (581) | 71 (607) | 68 (577) | 90 (531) |
| Having less than others doesn’t matter | 54 (581) | 74 (607) | 57 (577) | 91 (531) |
| Having less hurts the same, whether others care or not | 49 (581) | 71 (607) | 51 (577) | 84 (531) |
| Wealth beyond a reserve adds well-being (10) | 55 (581) | 76 (607) | 58 (577) | 97 (531) |
| Wealth beyond a reserve adds much well-being (40) | 74 (581) | 90 (607) | 78 (577) | 98 (531) |
| Using others adds well-being, care and being used don’t matter | 77 (581) | 71 (607) | 75 (577) | 74 (531) |

* **That exploitation lowers well-being in a world without care** holds in most variants. It reverses when using others adds well-being while being used costs none.
* **That caring about everyone beats not caring (without exploitation)** largely depends on assuming that connection and the well-being of others matter to people. Without both, little of the difference remains, mostly because having less hurts less among people who care.
* **That resistance helps** depends on its form: Worlds with exploitation do better when individuals retaliate on their own, and slightly better with mutinies than without. Remembering being used lowers well-being overall, as resentment and avoidance have a cost, too.

In the “Everyone” world, as in the “Universal Care” preset, people care about everyone equally (_Thinning of care_ is 0%). In the default world, care gets weaker with distance. The preset goes further, as people there don’t exploit others, and save only for a reserve and children.

### Configurable Assumptions

“Supported” means that research points in the same direction, “disputed” that findings diverge, “plausible” that there’s a model or reason for it but no evidence we checked, “calibrated” that the value was chosen to match a reference point, and “estimate” that the value is our judgment, without research behind it that we checked. Sources were reviewed through abstracts and summaries, not systematically.

<!-- Assumptions: generated by `npm run assumptions` -->

#### Essentials

| Setting | Default | Assumption | Basis |
| --- | --- | --- | --- |
| _People at the start_ | 300 | How many people the simulation begins with. | Estimate |
| _Readiness to exploit_ | 30% | How readily people, on average, use those they don’t care about. How often that happens also depends on how far they care, whom they meet, and what they want. | Estimate |
| _Saving and hoarding_ | 30% | How much people, on average, want to keep beyond a sensible reserve, from nothing (0%) through savings to a complete hoard (100%). | Estimate |
| _Regrowth_ | 4% | How much of its limit the land can regrow per step. | Estimate |
| _Growth of the limit_ | 5% | How much more the land can hold every 100 steps, compared with the start. | Estimate |
| _Seed_ | 1 | The number all chance derives from. The same seed and settings always lead to the same run. | Estimate |

#### Care

| Setting | Default | Assumption | Basis |
| --- | --- | --- | --- |
| _No one else_ | 10 | Care only about themselves. | Supported: How far people’s moral concern reaches differs ([Waytz et al., 2019](https://doi.org/10.1038/s41467-019-12227-0)), and more people feel close to their country (83%) than to people all over the world (50%, [Pew Research Center, 2023](https://www.pewresearch.org/global/2023/12/06/attitudes-on-an-interconnected-world/)). The shares are estimates. |
| _Family and friends_ | 35 | Care about the people they have ties with, wherever they are. | Supported: How far people’s moral concern reaches differs ([Waytz et al., 2019](https://doi.org/10.1038/s41467-019-12227-0)), and more people feel close to their country (83%) than to people all over the world (50%, [Pew Research Center, 2023](https://www.pewresearch.org/global/2023/12/06/attitudes-on-an-interconnected-world/)). The shares are estimates. |
| _Region_ | 15 | Also care about everyone from their region. | Supported: How far people’s moral concern reaches differs ([Waytz et al., 2019](https://doi.org/10.1038/s41467-019-12227-0)), and more people feel close to their country (83%) than to people all over the world (50%, [Pew Research Center, 2023](https://www.pewresearch.org/global/2023/12/06/attitudes-on-an-interconnected-world/)). The shares are estimates. |
| _Nation_ | 20 | Also care about everyone from their nation. | Supported: How far people’s moral concern reaches differs ([Waytz et al., 2019](https://doi.org/10.1038/s41467-019-12227-0)), and more people feel close to their country (83%) than to people all over the world (50%, [Pew Research Center, 2023](https://www.pewresearch.org/global/2023/12/06/attitudes-on-an-interconnected-world/)). The shares are estimates. |
| _Continent_ | 5 | Also care about everyone from their continent. | Supported: How far people’s moral concern reaches differs ([Waytz et al., 2019](https://doi.org/10.1038/s41467-019-12227-0)), and more people feel close to their country (83%) than to people all over the world (50%, [Pew Research Center, 2023](https://www.pewresearch.org/global/2023/12/06/attitudes-on-an-interconnected-world/)). The shares are estimates. |
| _Everyone_ | 15 | Care about every person. | Supported: How far people’s moral concern reaches differs ([Waytz et al., 2019](https://doi.org/10.1038/s41467-019-12227-0)), and more people feel close to their country (83%) than to people all over the world (50%, [Pew Research Center, 2023](https://www.pewresearch.org/global/2023/12/06/attitudes-on-an-interconnected-world/)). The shares are estimates. |
| _Thinning of care_ | 25% | How much weaker care gets with distance. At 0%, people treat strangers they care about like family. | Supported: People place close relationships first ([Waytz et al., 2019](https://doi.org/10.1038/s41467-019-12227-0)). |
| _Where people belong_ | Where they were born | What decides someone’s region, nation, and continent. | Estimate |
| _Continents per side_ | 2 | How the world is divided: 2 means 2 by 2 continents. Each continent has 4 nations, and each nation has 4 regions. | Estimate |
| _Family and friends per person_ | 4 | How many ties people have on average at the start. Children add ties later. | Estimate |
| _Closeness of friends_ | 6 cells | How far apart family and friends are, at most, at the start. | Estimate |

#### Land

| Setting | Default | Assumption | Basis |
| --- | --- | --- | --- |
| _Grid size_ | 48 cells | Cells per side. Each cell holds resources and at most one person. | Estimate |
| _Resource limit_ | 10 per cell | How much a cell can hold at the start, on average. | Estimate |
| _Resources at the start_ | 60% | How full the land is when the simulation begins. | Estimate: Humanity uses nature 80% faster than it regenerates ([Global Footprint Network, 2025](https://overshoot.footprintnetwork.org/newsroom/press-release-june-2025-english/)), so the land isn’t full. How full it is, is a guess. |
| _Unevenness_ | 60% | How much some places are richer than others. | Estimate |
| _Harm from overuse_ | 50% | How much slower empty land regrows than full land. At 100%, land that’s used up never recovers. | Estimate |

#### People

| Setting | Default | Assumption | Basis |
| --- | --- | --- | --- |
| _Need_ | 1 per step | How many resources a person uses up per step. | Estimate |
| _Gathering_ | 1.5 per step | How many resources a person can collect from their cell per step. | Estimate |
| _Differences in ability_ | 50% | How much more or less than average individuals can gather. Ability isn’t inherited. | Estimate |
| _Returns on wealth_ | 2% | How much more people can gather per step, as a share of what they own beyond a reserve. This lets wealth create wealth. | Estimate |
| _Belongings at the start_ | 60 | How many resources each person begins with. | Estimate |
| _Inequality at the start_ | 95% | How unequally belongings are spread at the start. At 100%, a few people own most. | Calibrated: The richest tenth begins with about 75% of all belongings, and the poorer half with about 3%. Worldwide, it was 75% and 2% in 2025 ([World Inequality Report 2026, through Al Jazeera](https://aljazeera.com/news/2025/12/10/where-in-the-world-are-wealth-and-income-most-unequal)). |
| _Sensible reserve_ | 5 steps | How many steps’ worth of resources everyone wants to have. People with less are in need, and people with more have a surplus. | Estimate |
| _Size of a hoard_ | 100 steps | How many more steps’ worth of resources a complete hoarder wants to have. | Estimate |
| _Rising wants_ | 100% | How much people’s wants grow with what they have. The more people save or hoard, the more this applies to them. | Estimate |
| _Differences between people_ | 50% | How far individuals can be from the average for readiness to exploit, and for saving and hoarding. | Estimate |
| _Age from which people work_ | 0 steps | Younger people can’t gather, and live off what they got at birth and what others share. At 0, everyone works. | Estimate |
| _Oldest people at the start_ | 85% of lifespan | Ages at the start are spread evenly up to this. | Estimate |
| _People move_ | On | People move to the richest free cell in sight when their own can’t provide what they want. | Estimate |
| _Vision_ | 3 cells | How far people see, and hence move. | Estimate |

#### Relations

| Setting | Default | Assumption | Basis |
| --- | --- | --- | --- |
| _Contact_ | 50% | How likely a person is to approach another person per step. This is about encounters that matter, not everyday ones. | Estimate |
| _Contact range_ | 3 cells | How far away people can be to interact, compare themselves, and learn from each other. | Estimate |
| _Distant contact_ | 10% | How many contacts are with anyone in the world, regardless of distance. | Estimate |
| _Sharing_ | On | People give surplus to those in need whom they care about. | Estimate |
| _Generosity_ | 50% | How much of their surplus people offer at once. The more people save or hoard, the less they offer. | Estimate |
| _Cooperation_ | On | People gather together with those they care about, and split the result evenly. | Estimate |
| _Teamwork bonus_ | 50% | How much more people can gather together, on top of what they gather alone. | Estimate |
| _Cooperation requires mutual care_ | Off | Both people need to care about each other. If off, it’s enough if the person who approaches the other cares. | Estimate |
| _Exploitation is possible_ | On | People can use those they don’t care about. If off, no one is ever used. | Estimate |
| _Economic exploitation_ | 80% | How much of a step’s worth of work a used person loses to the other. | Estimate |
| _Psychological exploitation_ | 10% | How much strain being used causes each time, as through lost attention, energy, and dignity. | Supported: Abuse at work goes along with lower well-being ([Zhang and Liao, 2015](https://doi.org/10.1007/s10490-015-9425-0)). |
| _Exploitation requires more wealth_ | Off | Only people with more resources than the other person can use them. | Estimate |
| _Exploitation only for a purpose_ | On | People use others only while they have less than they want. If off, they do so regardless. | Estimate |
| _Recovery from strain_ | 4% | How much strain goes away per step. | Estimate |
| _Effect of strain on work_ | 25% | How much less a completely strained person gathers. Below 0, strain makes people work more, as if under pressure. | Disputed: A pay cut lowered output by more than 20% ([Kube et al., 2013](https://doi.org/10.1111/jeea.12022)), but in theory, coercion raises effort ([Acemoglu and Wolitzky](https://www.nber.org/papers/w15581)). |

#### Consequences

| Setting | Default | Assumption | Basis |
| --- | --- | --- | --- |
| _People remember being used_ | On | Being used causes resentment toward the person responsible. If off, there’s no resentment, avoidance, or mutiny. | Estimate |
| _Growth of resentment_ | 25% | How much resentment toward someone grows each time they use a person. | Supported: Resentment about unfair disadvantages predicts attitudes and behavior ([Smith et al., 2012](https://doi.org/10.1177/1088868311430825)). |
| _Forgiving_ | 1% | How much resentment fades per step. At 0%, people never forgive. | Estimate |
| _Avoidance_ | 50% | How likely people are to avoid someone they fully resent. Avoiding someone means not helping, not working with, and not being used by them. | Supported: In experiments, people avoid or leave those who don’t cooperate ([Rand et al., 2011](https://doi.org/10.1073/pnas.1108243108); [Wang et al., 2012](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/w_s_w_PNAS_12.pdf)). |
| _Mutiny_ | On | People who resent the same person nearby can revolt together. | Supported: Mutinies in the Royal Navy followed from grievances, especially from unexpected ones on top of usual ones ([Hechter et al., 2016](https://soc.washington.edu/research/publications/grievances-and-genesis-rebellion-analysis-mutiny-royal-navy-1740-1820)). The model doesn’t distinguish these. |
| _Breaking point_ | 40% | The resentment from which people are ready to revolt. | Plausible: Follows a model in which people rebel when grievance outweighs risk by enough ([Epstein, 2002](https://doi.org/10.1073/pnas.092080199)), simplified to grievance only. |
| _People needed for a mutiny_ | 3 | How many people near the same person need to be ready. At 1, individuals retaliate on their own. | Estimate |
| _Chance of success_ | 50% | How likely a mutiny is to succeed. If it fails, only the cost remains. Either way, resentment starts over. | Estimate |
| _Loss through mutiny_ | 50% | How much of their belongings the person responsible loses to those who revolt, if successful. | Estimate |
| _Deterrence_ | 25% | How much less the person responsible exploits others after a successful mutiny. | Disputed: Punishment can sustain cooperation ([Fehr and Gächter, 2002](https://doi.org/10.1038/415137a)), but can also hit those who cooperate, and then not help ([Herrmann et al., 2008](https://doi.org/10.1126/science.1153808)). |
| _Cost of revolting_ | 10% | How much strain a mutiny causes for those who revolt. | Estimate |

#### Well-being

| Setting | Default | Assumption | Basis |
| --- | --- | --- | --- |
| _Baseline_ | 45 | How well people are if nothing affects them. | Calibrated: Leads to an average well-being of 61 to 64 after 100 steps. Worldwide, people rated their lives at 5.9 of 10 in 2024 ([Gallup, 2025](https://news.gallup.com/poll/692816/people-globally-living-better-lives.aspx)). The scales aren’t the same. |
| _Access to resources_ | 30 | Gained with a full reserve, lost with nothing. More than a reserve doesn’t add to this. | Supported: Emotional well-being rises with income ([Killingsworth et al., 2023](https://doi.org/10.1073/pnas.2208661120)). Equating resources with income is a simplification. |
| _Working with and helping others_ | 10 | Gained through recent sharing (on both sides) and cooperation. | Supported: Spending on others makes people happier, but the effect is small ([Aknin et al., 2020](https://pubmed.ncbi.nlm.nih.gov/32250135/)). |
| _Being used_ | 40 | Lost at full strain. | Supported: Abuse at work goes along with lower well-being ([Zhang and Liao, 2015](https://doi.org/10.1007/s10490-015-9425-0)). |
| _Having less than others_ | 20 | Lost if everyone nearby has far more. Smaller gaps cost less. | Disputed: Higher earnings of neighbors go along with lower happiness ([Luttmer, 2005](https://www.nber.org/papers/w10667)), but later work also finds positive effects of close neighbors. |
| _Comfort of being cared about_ | 95% | How much less it hurts to have less than people who care about oneself. At 100%, it doesn’t hurt at all if they care fully. At 0%, it hurts the same whether they care or not. | Plausible, but not checked against research: Wealth nearby is less of a threat if it’s shared. |
| _Well-being of others_ | 10 | Gained or lost with the well-being of people nearby whom one cares about. People who care about no one feel neither. | Estimate |
| _Using others_ | 0 | Gained through recently using others or, below 0, lost, as through guilt. | Estimate |
| _Resentment_ | 10 | Lost at full resentment. | Plausible, but not checked against research. |
| _Wealth beyond a reserve_ | 0 | Gained with a complete hoard. At 0, more than enough doesn’t add to well-being. | Disputed: For most people, emotional well-being keeps rising with income, but for an unhappy minority, it levels off ([Killingsworth et al., 2023](https://doi.org/10.1073/pnas.2208661120)). As this may reflect security and status, which the model covers through access and comparison, it’s off by default. |
| _Fading of experiences_ | 10% | How quickly the effects of sharing, cooperating, and using others wear off per step. | Estimate |
| _Speed of change_ | 10% | How quickly well-being follows circumstances. | Estimate |

#### Life and Death

| Setting | Default | Assumption | Basis |
| --- | --- | --- | --- |
| _Births_ | On | Adults with enough resources and a free cell nearby can have children. For simplicity, one parent is enough. | Estimate |
| _Birth rate_ | 3% | How likely a person who can have a child is to have one per step. | Estimate |
| _Cost of a child_ | 15 | How many resources a parent hands to a child at birth. Parents need this on top of their reserve. | Estimate |
| _Saving for children_ | On | People who can have children want to have enough for one, on top of their reserve and other savings. If off, those who save little rarely have children. | Estimate |
| _Adulthood_ | 80 steps | The age from which people can have children. | Estimate |
| _End of fertility_ | 225 steps | The age until which people can have children. | Estimate |
| _Caution about births_ | 70% | How much scarcity discourages births. At 100%, no one has children where the land nearby is half empty or worse. | Estimate |
| _Only people who are well have children_ | Off | People below a certain well-being don’t have children. | Estimate |
| _Well-being needed for children_ | 50 | The least well-being with which people have children. | Estimate |
| _Death from old age_ | On | People die when they reach the end of their lifespan. | Estimate |
| _Lifespan_ | 370 steps | How long people live on average. 5 steps stand for about a year. Everyone’s own lifespan is set at birth. | Calibrated: Global life expectancy was about 73 years in 2024 ([United Nations, 2024](https://www.un.org/en/global-issues/population)). |
| _Differences in lifespan_ | 20% | How much individual lifespans can differ from the average. | Estimate |
| _Death from hunger_ | On | People die when they go without resources for too long. | Estimate |
| _Endurance_ | 1 step | How long people survive without any resources. With some, but not enough, they survive longer. | Supported: Hunger strikers died after about 45 to 61 days without food ([Open University](https://www.open.edu/openlearn/course/view.php?id=12669)), which is less than a step. |
| _Death from exhaustion_ | Off | Very strained people are at risk of dying. | Estimate |
| _Deadly strain_ | 90% | The strain from which people are at risk. | Estimate |
| _Death from despair_ | Off | People with very low well-being are at risk of dying. | Estimate |
| _Deadly despair_ | 10 | The well-being up to which people are at risk. | Estimate |
| _Risk of dying_ | 2% | How likely exhausted or despairing people at risk are to die per step. | Estimate |
| _Inheritance_ | On | Belongings go to family and friends in equal parts. If off, or if there’s no one, they return to the land. | Estimate |

#### Change

| Setting | Default | Assumption | Basis |
| --- | --- | --- | --- |
| _Difference between generations_ | 10% | How likely children are to care one level more or less than their parent, and how much their readiness to exploit, and their saving and hoarding, can differ. | Estimate |
| _People copy others_ | No | Whether people take over how others nearby care, exploit, save, and hoard. | Estimate |
| _Speed of copying_ | 2% | How likely a person is to copy someone per step. | Estimate |

<!-- /Assumptions -->

### Built-In Assumptions

These are part of the rules, and can’t be changed through settings. Unless noted otherwise, they’re simplifications without a basis in research.

Land and resources:

* There’s one kind of resource. It doesn’t spoil, and nothing people do raises the limit of the land.
* The limit grows evenly over time and everywhere. Regrowth slows in proportion to how empty the land is.
* The world has edges, and rich and poor places are spread smoothly.

People:

* Everyone has the same needs and vision, and weighs what affects their well-being the same way. Abilities differ, but aren’t inherited, and only affect gathering.
* Wealth yields returns only through gathering more from the land, and rising wants only affect those who save or hoard.
* People act on simple rules. They don’t plan, learn (unless they copy others), or expect anything.
* People know everyone’s relation to them, and what everyone nearby has.
* Hunger goes away as quickly as it builds up.
* Children have one parent, are born next to them, and act like adults apart from the settings for work and births. Caution about births considers land within contact range.

Care:

* Circles of care are nested: Whoever cares about their nation also cares about their region, family, and friends. In reality, people may care about strangers, but not about their family.
* Reach of care, readiness to exploit, and saving and hoarding are independent of each other, and don’t change during a life, unless people copy others or a mutiny deters them.
* Each nation has 4 regions, and each continent has 4 nations. Nations and other areas do nothing but define who belongs together.
* New ties come only from births. Friendships neither form nor end.

Relations:

* People meet in pairs, by chance, and one of them decides what happens.
* People never exploit those they care about.
* Sharing goes only to people below a reserve. Cooperation splits results evenly.
* There’s no trade, property in land, employment, money, law, government, or conflict between groups.
* Who’s used can’t refuse, except by avoiding the other person. Exploitation always works, and takes no effort.

Consequences:

* Resentment is directed at individuals, not at groups or circumstances, and doesn’t spread to family, friends, or witnesses.
* Being helped by someone doesn’t reduce resentment, and there’s no gratitude or reputation.
* People avoid each other when they meet, but don’t move away.
* Mutinies happen as soon as enough people are ready. Everyone who’s ready takes part, the number of people doesn’t affect success, and there’s no punishment beyond strain.

Well-being:

* Well-being is a single number that adds up separate effects, which don’t influence each other.
* People compare only what they own, only with those nearby, and only with those who have more.
* People don’t get used to good or bad circumstances.
* Low well-being doesn’t affect behavior, other than through optional settings for births, deaths, and copying.

## Usage

[Open The Simulation](https://j9t.github.io/the-simulation/), pick a starting point under _Settings_, and change what you like. Every setting comes with an explanation.

No starting point is pure: Even in worlds like “Universal Care” or “Everyone for Themselves,” about 1% of people care differently at the start, and _Difference between generations_ is 1% (instead of 10%), so that these worlds change slowly but keep their character.

Apart from what a starting point changes, everything is as in the world today. In “Family First,” for example, people are as ready to exploit as today, but do so more often, as they care about fewer people. In “Everyone for Themselves,” people also save and hoard more, as no one else provides for them. “Universal Care” begins with today’s inequality, and shows what happens if people start to care, not a world that has always been caring.

* **Settings that shape the start** (like the number of people) restart the simulation. All others take effect immediately.
* **Links** contain all changed settings and the seed for chance, so that everyone who opens one sees the same run. Changes during a run are part of the link, but the link applies them from the start.
* **Comparisons:** After a restart, charts show the previous run in gray.
* **Export:** _Download report (HTML)_ saves one file that contains everything: milestones (like the first mutiny, or when the population halved), results, charts as SVG, the map as PNG, all settings, changes made during the run, and the data as CSV and JSON. It works offline, and without The Simulation. You can export at any time, also while the simulation is running. The report then shows the step of the export, and links to a replay from the start.
* **Lines on the map** show who interacts with whom. While the simulation runs, they fade in and out, and only a sample is shown if there are many (but always all mutinies). When paused, the map shows all interactions of the current step.
* **Individuals:** Select someone on the map to see who they care about, and what affects their well-being.

### Accessibility

* The map works with the keyboard: Arrow keys select people, and <kbd>Esc</kbd> clears the selection. A slider shows past values in the charts, and the export contains all data.
* The map moves and flickers, but no spot on it flashes more than three times per second, at any speed and with any settings ([WCAG 2.3.1](https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html)). For this, it changes at most five times per second, and blends in between. Even so, it can be uncomfortable: Lower the speed, turn off interactions, or pause.
* If your system is set to reduce motion, the simulation starts paused and without lines.
* The map itself has no full text alternative. The results and the details for each person cover what it shows in numbers, but not where people are.

## Development

```shell
npm test
npm run lint
npm run serve
npm run build
npm run assumptions
npm run sensitivity
```

* `site/lib/settings.js` defines all settings, defaults, and presets. The user interface, links, and tests derive from it.
* `site/lib/simulation.js` contains the model, which works without a browser.
* `site/lib/report.js` creates the export.
* `scripts/sensitivity.js` tests how much results depend on assumptions. When changing the model or its defaults, run it, and update [“What Results Depend On”](#what-results-depend-on).
* `scripts/assumptions.js` writes the tables under [“Configurable Assumptions”](#configurable-assumptions). When changing settings, run `npm run assumptions`; a test fails if you forget. Add new built-in assumptions to the README by hand.
* When a change to the model or its defaults alters what existing links show, increase `VERSION` in `site/lib/settings.js`. Links from other versions then come with a note.

***

You might like some of my other work:

* Optimization tools: [hihtml](https://github.com/j9t/hihtml) · [HTML Minifier](https://github.com/j9t/html-minifier) · [CSS Dedup](https://github.com/j9t/css-dedup) · [Image Guard](https://github.com/j9t/image-guard) · [more](https://github.com/j9t?tab=repositories)
* Defense tools: [AWAGAM TLD, Domain, and URL Blocker](https://iadefensa.com/solutions/awagam-chromium/) · [Middleman Alerter](https://iadefensa.com/solutions/middleman-alerter-chromium/) · [New Tab Traffic Randomizer](https://iadefensa.com/solutions/new-tab-traffic-randomizer-chromium/) · [Searcher](https://iadefensa.com/solutions/searcher-chromium/) · [more](https://iadefensa.com/solutions/)
* Resources for quality web development: [Articles](https://meiert.com/topics/development/) · [Books](https://meiert.com/topics/books/) · [News](https://dxsrc.org/) · [Terminology](https://webglossary.info/)