/* AptiGen – Verbal Ability generators (curated banks + grammar templates) */
(function () {
  'use strict';
  const { R, tmcq, reg, bankPick } = window.APQ;
  const V = 'verbal';
  const parse = (lines) => lines.map((l) => { const p = l.split('|'); const d = +p.pop(); return [...p, d]; });

  /* word|correct|w1|w2|w3|difficulty */
  const SYN = parse([
    'happy|joyful|sorrowful|angry|tired|0', 'big|large|tiny|narrow|slow|0', 'quick|fast|late|weak|silent|0', 'begin|start|finish|stop|delay|0', 'smart|clever|foolish|lazy|rude|0', 'brave|courageous|timid|selfish|gentle|0',
    'silent|quiet|noisy|angry|careless|0', 'rich|wealthy|poor|selfish|famous|0', 'ancient|old|modern|fragile|distant|0', 'calm|peaceful|violent|restless|curious|0',
    'abundant|plentiful|scarce|costly|useless|1', 'candid|frank|secretive|polite|harsh|1', 'diligent|hardworking|careless|clever|talkative|1', 'eminent|distinguished|ordinary|hidden|greedy|1', 'frugal|thrifty|wasteful|generous|lavish|1',
    'obstinate|stubborn|flexible|clumsy|friendly|1', 'pragmatic|practical|dreamy|careless|ideal|1', 'ubiquitous|omnipresent|rare|ancient|harmful|1', 'meagre|scanty|plentiful|rich|costly|1', 'vivid|bright|dull|hidden|vague|1',
    'ephemeral|transient|eternal|fragile|ancient|2', 'loquacious|talkative|silent|boring|angry|2', 'sagacious|wise|foolish|powerful|cunning|2', 'obdurate|unyielding|gentle|clever|obedient|2', 'perfidious|treacherous|loyal|careless|cruel|2',
    'recalcitrant|defiant|obedient|cheerful|cautious|2', 'pernicious|harmful|useful|mild|secret|2', 'laconic|brief|wordy|rude|polite|2', 'ostentatious|showy|modest|vulgar|cheerful|2', 'inimical|hostile|friendly|harmless|ordinary|2',
  ]);
  const ANT = parse([
    'brave|cowardly|bold|strong|loud|0', 'generous|stingy|kind|polite|wealthy|0', 'ancient|modern|old|historic|distant|0', 'victory|defeat|success|triumph|battle|0', 'expand|contract|grow|spread|stretch|0', 'increase|decrease|add|multiply|raise|0',
    'honest|dishonest|truthful|sincere|loyal|0', 'strong|weak|tough|sturdy|healthy|0', 'accept|reject|receive|allow|agree|0', 'arrive|depart|reach|come|enter|0',
    'benevolent|malevolent|kind|generous|gentle|1', 'optimistic|pessimistic|hopeful|cheerful|careful|1', 'transparent|opaque|clear|thin|bright|1', 'scarce|abundant|rare|costly|limited|1', 'temporary|permanent|brief|fragile|short|1',
    'diligent|lazy|careful|eager|honest|1', 'humble|arrogant|polite|quiet|modest|1', 'vacant|occupied|empty|free|hollow|1', 'conceal|reveal|hide|cover|protect|1', 'hostile|friendly|angry|distant|cruel|1',
    'ephemeral|permanent|brief|lovely|light|2', 'verbose|concise|wordy|loud|shy|2', 'meticulous|careless|careful|slow|proud|2', 'magnanimous|petty|generous|noble|proud|2', 'lucid|obscure|clear|simple|bright|2',
    'candid|deceitful|frank|open|polite|2', 'frugal|extravagant|thrifty|careful|poor|2', 'zenith|nadir|peak|summit|height|2', 'benign|malignant|harmless|gentle|curable|2', 'prodigal|thrifty|wasteful|lavish|generous|2',
  ]);
  /* word|meaning|wrong meanings…|difficulty */
  const VOC = parse([
    'Benevolent|kind and generous|cruel and selfish|quiet and shy|rich and famous|0', 'Reluctant|unwilling|eager|careless|certain|0', 'Fragile|easily broken|very heavy|brightly coloured|very old|0', 'Genuine|real|false|expensive|rare|0',
    'Hesitate|pause before acting|hurry|refuse loudly|forget|0', 'Gratitude|feeling of thankfulness|feeling of anger|lack of interest|great wealth|0',
    'Ambiguous|having more than one meaning|very clear|extremely rare|dangerous|1', 'Meticulous|very careful about details|very lazy|very noisy|very curious|1', 'Resilient|able to recover quickly|easily broken|very proud|very slow|1', 'Altruism|selfless concern for others|love of money|fear of heights|desire for power|1',
    'Pragmatic|dealing with things sensibly|full of dreams|always angry|easily fooled|1', 'Eloquent|fluent and persuasive in speech|unable to speak|angry in speech|silent by nature|1', 'Scrutinize|examine closely|ignore|praise|copy|1',
    'Ostracize|exclude from a group|welcome warmly|punish physically|reward publicly|2', 'Equivocal|open to more than one interpretation|completely equal|very honest|easily angered|2', 'Sycophant|a person who flatters for personal gain|a brave leader|a wise teacher|a clever thief|2',
    'Capricious|given to sudden changes of mood|very careful|always generous|extremely shy|2', 'Recluse|a person who lives in seclusion|a famous speaker|a skilled soldier|a wealthy trader|2', 'Obsequious|excessively eager to please|very rude|extremely lazy|deeply religious|2', 'Munificent|very generous|very hungry|very proud|very quiet|2',
  ]);
  /* definition|word|wrongs|d */
  const OWS = parse([
    'A person who loves books|Bibliophile|Philanthropist|Linguist|Misanthrope|0', 'One who can speak two languages|Bilingual|Polyglot|Linguist|Orator|0', 'A place where birds are kept|Aviary|Apiary|Nursery|Zoo|0', 'Government by the people|Democracy|Autocracy|Monarchy|Anarchy|0',
    'A person who does not believe in God|Atheist|Theist|Agnostic|Optimist|0', 'Medicine that counteracts poison|Antidote|Vaccine|Tonic|Stimulant|0', 'One who walks in sleep|Somnambulist|Insomniac|Sleeper|Dreamer|0',
    'A person who knows everything|Omniscient|Omnipotent|Omnivorous|Omnipresent|1', 'One who hates mankind|Misanthrope|Philanthropist|Misogynist|Pessimist|1', 'A fear of closed spaces|Claustrophobia|Acrophobia|Hydrophobia|Xenophobia|1', 'That which cannot be read|Illegible|Inaudible|Invisible|Incorrigible|1',
    'A person who eats human flesh|Cannibal|Carnivore|Omnivore|Herbivore|1', 'Study of birds|Ornithology|Entomology|Etymology|Ecology|1', 'One who is present everywhere|Omnipresent|Omniscient|Omnipotent|Ubiquity|1',
    'A government by a few people|Oligarchy|Democracy|Theocracy|Aristocracy|2', 'One who is indifferent to pleasure and pain|Stoic|Epicure|Cynic|Sceptic|2', 'Words that cannot be expressed|Ineffable|Inevitable|Indelible|Inexorable|2', 'A medicine that cures all diseases|Panacea|Placebo|Antidote|Elixir of calm|2',
    'Rule by priests|Theocracy|Autocracy|Plutocracy|Bureaucracy|2', 'A person who is fond of good food and drink|Epicure|Ascetic|Stoic|Cynic|2', 'A speech delivered without preparation|Extempore|Soliloquy|Monologue|Oration|2',
  ]);
  /* idiom|meaning|wrongs|d */
  const IDI = parse([
    'A piece of cake|something very easy|something very sweet|a small portion|a costly gift|0', 'Break the ice|start a conversation in a social setting|break something cold|end a friendship|make a mistake|0', 'Once in a blue moon|very rarely|every month|at night|never|0',
    'Under the weather|feeling unwell|in a storm|very cheerful|hard-working|0', 'Hit the nail on the head|say exactly the right thing|hurt oneself|work very hard|fail completely|0', 'Spill the beans|reveal a secret|waste food|cook badly|make a mess|0',
    'Cost an arm and a leg|be very expensive|cause an injury|be very cheap|be worth little|0', 'Let the cat out of the bag|reveal a secret by mistake|free an animal|make a loud noise|cause trouble|0',
    'Bite the bullet|face a difficult situation bravely|argue angrily|eat quickly|give up easily|1', 'Burn the midnight oil|work late into the night|waste energy|start a fire|sleep early|1', 'The ball is in your court|it is your turn to act|you are in trouble|you are playing well|the game is over|1',
    'Beat around the bush|avoid the main point|search carefully|hit something gently|run in circles|1', 'Cry over spilt milk|regret something that cannot be undone|waste milk|be very sensitive|complain loudly|1', 'Add fuel to the fire|make a bad situation worse|help someone in need|cook a meal|stay warm|1',
    'A blessing in disguise|a good thing that seemed bad at first|a hidden danger|a religious act|a costly mistake|1', 'Call it a day|stop working for the day|name a day|celebrate a festival|start afresh|1',
    'Throw in the towel|admit defeat|clean the house|begin a fight|show anger|2', 'A Herculean task|an extremely difficult task|a very easy job|a heroic story|a boring duty|2', 'Pull the wool over someone\'s eyes|deceive someone|help someone see|steal wool|make someone angry|2',
    'The lion\'s share|the largest part|a fair portion|a small portion|the last portion|2', 'Cut the Gordian knot|solve a difficult problem in a bold way|tie a complex knot|break a relationship|waste time|2', 'At sixes and sevens|in a state of confusion|very happy|exactly right|in a fight|2',
    'Leave no stone unturned|try every possible means|damage a place|be careless|give up quickly|2',
  ]);
  /* sentence with ___ |correct|wrongs|d */
  const FIB = parse([
    'She ___ to school every day.|goes|go|going|gone|0', 'He is good ___ mathematics.|at|in|on|for|0', 'I have lived here ___ 2015.|since|for|from|during|0', 'The children ___ playing in the garden.|are|is|was|has|0',
    'Neither of the boys ___ present.|was|were|are|have been|1', 'She is senior ___ me by two years.|to|than|from|over|1', 'He insisted ___ paying the bill.|on|to|for|at|1', 'The committee ___ its decision yesterday.|announced|announce|have announced|announcing|1',
    'If I ___ you, I would accept the offer.|were|am|was|be|1', 'The news ___ not true.|is|are|were|have|1', 'By the time we reached, the film ___.|had started|has started|starts|was starting|1', 'He prefers tea ___ coffee.|to|than|over|from|1',
    'Hardly had he reached the station ___ the train left.|when|than|then|as|2', 'She congratulated me ___ my success.|on|for|at|with|2', 'Not only the teacher but also the students ___ present.|were|was|is|has|2', 'The old man, along with his sons, ___ to the market.|has gone|have gone|are going|were gone|2',
    'No sooner did he enter the room ___ the lights went out.|than|when|then|before|2', 'I wish I ___ a bird.|were|am|was|will be|2', 'He is too weak ___ walk.|to|for|that he can|so that|2', 'Each of the players ___ given a medal.|was|were|have been|are|2',
  ]);
  /* correct|wrong1|wrong2|wrong3|d */
  const SC = parse([
    'She doesn\'t like coffee.|She don\'t like coffee.|She not like coffee.|She doesn\'t likes coffee.|0', 'He has finished his homework.|He have finished his homework.|He has finish his homework.|He finished has his homework.|0', 'The children are playing outside.|The children is playing outside.|The children playing outside are.|The children are play outside.|0',
    'I have been waiting for an hour.|I am waiting since an hour.|I have been wait for an hour.|I was waiting since an hour.|1', 'Each of the students has submitted the project.|Each of the students have submitted the project.|Each of the student has submitted the project.|Each of the students are submitted the project.|1', 'The furniture in the room is old.|The furnitures in the room are old.|The furniture in the room are old.|The furniture in the room were old.|1',
    'He is one of the best players who have ever played.|He is one of the best player who has ever played.|He is one of the best players who has ever played.|He is the one of best players who have ever played.|2', 'Scarcely had she left when it began to rain.|Scarcely she had left when it began to rain.|Scarcely had she left than it began to rain.|Scarcely she left when it began to rain.|2',
    'The number of students is increasing.|The number of students are increasing.|A number of students is increasing.|The numbers of students is increasing.|1', 'If he had studied harder, he would have passed.|If he studied harder, he would have passed.|If he had studied harder, he will have passed.|If he would have studied harder, he would have passed.|2',
    'Mathematics is my favourite subject.|Mathematics are my favourite subject.|The Mathematics are my favourite subject.|Mathematic is my favourite subject.|0', 'She is taller than her sister.|She is more taller than her sister.|She is taller from her sister.|She is tallest than her sister.|0',
    'Please lend me your pen.|Please borrow me your pen.|Please lend me your pen to.|Please lent me your pen.|0', 'He suggested that she go to a doctor.|He suggested that she goes to a doctor.|He suggested that she should to go to a doctor.|He suggested her to go to a doctor.|2',
  ]);
  /* p1|p2|p3|p4|errorIndex(1-4)|explanation|d */
  const ERR = [
    ['He do not know', 'the answer to', 'this difficult', 'question.', 1, '"do" should be "does" – the subject "He" is singular.', 0], ['She sings', 'very good', 'at the', 'annual function.', 2, '"good" should be the adverb "well".', 0],
    ['I have been', 'living in this city', 'since five years.', 'It is lovely.', 3, 'Use "for five years" – "for" with a period, "since" with a point in time.', 1], ['The team of', 'players are', 'ready for', 'the match.', 2, '"The team" is singular – use "is".', 1],
    ['Each of the', 'boys have', 'completed', 'his work.', 2, '"Each" takes a singular verb – "has".', 1], ['He is senior', 'than me', 'by two', 'years.', 2, '"senior" takes "to": senior to me.', 1],
    ['The news', 'which he gave', 'were surprising', 'to everyone.', 3, '"news" is uncountable and singular – use "was".', 1], ['Hardly had he', 'entered the room', 'than the phone', 'rang.', 3, '"Hardly … when", not "than".', 2],
    ['She is', 'one of the', 'best teacher', 'in our school.', 3, '"one of the" is followed by a plural noun: teachers.', 1], ['If I', 'would have known', 'the truth, I would', 'have helped him.', 2, 'In an "if" clause use past perfect: "had known".', 2],
    ['The committee', 'have submitted', 'its report', 'to the chairman.', 2, 'Mixed number: either "has submitted its" or "have submitted their".', 2], ['He gave me', 'a good advice', 'before I', 'left.', 2, '"advice" is uncountable – drop "a".', 1],
    ['Neither the teacher', 'nor the students', 'was present', 'in the hall.', 3, 'The verb agrees with the nearer subject (students) – "were".', 2], ['Despite of', 'the heavy rain,', 'the match', 'continued.', 1, '"Despite" is not followed by "of".', 1],
  ];
  /* beginning|correct ending|wrong endings|d */
  const SCMP = parse([
    'Although he worked very hard,|he could not pass the examination.|he passed with distinction.|so he succeeded.|and therefore he rested.|0', 'Unless you start now,|you will miss the train.|you will catch the train.|you caught the train.|you have caught the train.|0',
    'As soon as the bell rang,|the students left the classroom.|the students will leave the classroom.|the students are leaving the classroom tomorrow.|the students leaves the classroom.|0', 'The more you practise,|the better you become.|the best you became.|you are better.|better you will.|1',
    'Had I known about the meeting,|I would have attended it.|I will attend it.|I attended it.|I am attending it.|1', 'The manager, who was impressed by her work,|promoted her to a senior post.|promote her to senior post.|was promoting she.|promotes she.|1',
    'Not only was the food delicious,|but it was also reasonably priced.|but also it reasonably priced.|and also was priced reasonable.|but it also priced reasonable.|2', 'Hardly had the speech ended|when the audience began to applaud.|than the audience began to applaud.|when the audience begins to applaud.|then the audience applauded.|2',
    'Having finished his assignment,|he went out to play.|his friends went out to play with him.|the teacher praised the class.|it was time for dinner.|2', 'By the time the police arrived,|the thieves had escaped.|the thieves escape.|the thieves will escape.|the thieves have escaped yesterday.|1',
  ]);

  const bankQ = (bank, build) => (d) => build(bankPick(bank, d));
  reg(V, 'Synonyms', [bankQ(SYN, (t) => tmcq(`Choose the word that is closest in meaning to "${t[0].toUpperCase()}".`, t[1], [t[2], t[3], t[4]], `"${t[0]}" means ${t[1]}.`, 'Use context and word roots'))]);
  reg(V, 'Antonyms', [bankQ(ANT, (t) => tmcq(`Choose the word that is opposite in meaning to "${t[0].toUpperCase()}".`, t[1], [t[2], t[3], t[4]], `The opposite of "${t[0]}" is "${t[1]}".`, 'Antonym = word of opposite meaning'))]);
  reg(V, 'Vocabulary', [(d) => { const t = bankPick(VOC, d); if (!R.chance(0.4)) throw new Error('fwd'); const others = R.sample(VOC.filter((x) => x[0] !== t[0]), 3); return tmcq(`Which word means "${t[1]}"?`, t[0], others.map((x) => x[0]), `"${t[0]}" means ${t[1]}.`, 'Build vocabulary through reading'); }, bankQ(VOC, (t) => tmcq(`What does the word "${t[0]}" mean?`, t[1], [t[2], t[3], t[4]], `"${t[0]}" means ${t[1]}.`, 'Build vocabulary through reading'))]);
  reg(V, 'One Word Substitution', [bankQ(OWS, (t) => tmcq(`Choose the one word that can replace: "${t[0]}"`, t[1], [t[2], t[3], t[4]], `"${t[1]}" – ${t[0].charAt(0).toLowerCase() + t[0].slice(1)}.`, 'One word for a phrase'))]);
  reg(V, 'Idioms and Phrases', [(d) => { const t = bankPick(IDI, d); if (!R.chance(0.4)) throw new Error('fwd'); const others = R.sample(IDI.filter((x) => x[0] !== t[0]), 3); return tmcq(`Which idiom means "${t[1]}"?`, t[0], others.map((x) => x[0]), `The idiom "${t[0]}" means: ${t[1]}.`, 'Idioms are figurative, not literal'); }, bankQ(IDI, (t) => tmcq(`Choose the meaning of the idiom: "${t[0]}"`, t[1], [t[2], t[3], t[4]], `The idiom "${t[0]}" means: ${t[1]}.`, 'Idioms are figurative, not literal'))]);
  reg(V, 'Fill in the Blanks', [bankQ(FIB, (t) => tmcq(`Fill in the blank:\n${t[0]}`, t[1], [t[2], t[3], t[4]], `The correct word is "${t[1]}": ${t[0].replace('___', t[1])}`, 'Check agreement, tense and preposition'))]);
  reg(V, 'Sentence Correction', [bankQ(SC, (t) => tmcq('Which of the following sentences is grammatically correct?', t[0], [t[1], t[2], t[3]], `"${t[0]}" is correct; the others contain agreement, tense or word-order errors.`, 'Check subject–verb agreement, tense and word order'))]);
  reg(V, 'Sentence Completion', [bankQ(SCMP, (t) => tmcq(`Choose the best way to complete the sentence:\n"${t[0]} …"`, t[1], [t[2], t[3], t[4]], `The clause "${t[0]}" is best completed with: "${t[1]}"`, 'Match tense and logic'))]);
  reg(V, 'Error Spotting', [(d) => { const pool = ERR.filter((e) => e[6] === d); const e = R.pick(pool.length ? pool : ERR); const labels = ['A', 'B', 'C', 'D'];
    return tmcq(`Find the part of the sentence that contains an error:\n${e.slice(0, 4).map((p, i) => `(${labels[i]}) ${p}`).join('\n')}`, labels[e[4] - 1] + ') ' + e[e[4] - 1], labels.filter((_, i) => i !== e[4] - 1).map((l, _i) => l + ') ' + e[labels.indexOf(l)]), `Error in part (${labels[e[4] - 1]}): ${e[5]}`, 'Check agreement, prepositions and tense'); }]);

  /* ---- Para Jumbles ---- */
  const PJ = [
    ['Rohan woke up early in the morning.', 'He freshened up and wore his school uniform.', 'After breakfast, he picked up his bag.', 'Finally, he walked to the bus stop.'],
    ['Tea is first grown on hillsides in cool climates.', 'The leaves are plucked by hand.', 'They are then dried and processed in factories.', 'Finally, the tea is packed and sent to markets.'],
    ['A seed is planted in fertile soil.', 'With water and sunlight it begins to sprout.', 'Slowly, the sprout grows into a small plant.', 'In time, the plant becomes a tall tree bearing fruit.'],
    ['The internet has changed the way people communicate.', 'Earlier, letters took days to reach their destination.', 'Today, an email arrives within seconds.', 'This speed has made the world feel much smaller.'],
    ['The farmer prepared his field for sowing.', 'He sowed the seeds after the first rain.', 'Over the next months, he watered and weeded the crop.', 'At last, he harvested a rich yield.'],
    ['Priya wanted to start a small business.', 'She prepared a plan and saved some money.', 'Then she rented a shop in the market.', 'Within a year, her business began to make profits.'],
    ['Water evaporates from oceans and rivers.', 'The vapour rises and cools to form clouds.', 'The clouds release the water as rain.', 'The rain flows back into rivers and oceans.'],
    ['A new library opened in our town last month.', 'It has thousands of books on many subjects.', 'Students now visit it every evening.', 'As a result, reading habits in the town have improved.'],
  ];
  reg(V, 'Para Jumbles', [(d) => { const g = R.pick(PJ), L = 'PQRS'; const perm = R.until(() => R.shuffle([0, 1, 2, 3]), (p) => p.join() !== '0,1,2,3'); // perm[i] = original index shown at label i
    const order = [0, 1, 2, 3].map((o) => L[perm.indexOf(o)]).join(''); const wrongs = new Set(); while (wrongs.size < 6) { const p = R.shuffle(L.split('')).join(''); if (p !== order) wrongs.add(p); }
    return tmcq(`Rearrange the following sentences into a meaningful paragraph:\n${perm.map((o, i) => `${L[i]}. ${g[o]}`).join('\n')}\nChoose the correct order:`, order, [...wrongs], `The logical sequence is ${order.split('').join(' → ')}: ${g.join(' ')}`, 'Find the opening sentence, then link each with connectors'); }]);

  /* ---- Active and Passive voice ---- */
  const VERBS = [['write', 'writes', 'wrote', 'written', 'writing'], ['clean', 'cleans', 'cleaned', 'cleaned', 'cleaning'], ['open', 'opens', 'opened', 'opened', 'opening'], ['solve', 'solves', 'solved', 'solved', 'solving'], ['paint', 'paints', 'painted', 'painted', 'painting'], ['build', 'builds', 'built', 'built', 'building'], ['send', 'sends', 'sent', 'sent', 'sending'], ['take', 'takes', 'took', 'taken', 'taking'], ['prepare', 'prepares', 'prepared', 'prepared', 'preparing'], ['read', 'reads', 'read', 'read', 'reading']];
  const SUBJ = ['Rahul', 'The teacher', 'My mother', 'The chef', 'Priya', 'The manager', 'Our coach'];
  const OBJ = [['the letter', 0], ['the letters', 1], ['a song', 0], ['the windows', 1], ['the report', 0], ['the questions', 1], ['the house', 0], ['these books', 1]];
  reg(V, 'Active and Passive Voice', [(d) => {
    const v = R.pick(VERBS), s = R.pick(SUBJ), [o, pl] = R.pick(OBJ), O = o.charAt(0).toUpperCase() + o.slice(1), pp = v[3];
    const T = d === 0 ? ['pres', 'past', 'fut'] : d === 1 ? ['pres', 'past', 'fut', 'perf', 'cont'] : ['perf', 'cont', 'modal', 'pastcont', 'fut'];
    const t = R.pick(T);
    const act = { pres: `${s} ${v[1]} ${o}.`, past: `${s} ${v[2]} ${o}.`, fut: `${s} will ${v[0]} ${o}.`, perf: `${s} has ${pp} ${o}.`, cont: `${s} is ${v[4]} ${o}.`, modal: `${s} can ${v[0]} ${o}.`, pastcont: `${s} was ${v[4]} ${o}.` };
    const pas = (k) => ({ pres: `${O} ${pl ? 'are' : 'is'} ${pp} by ${s}.`, past: `${O} ${pl ? 'were' : 'was'} ${pp} by ${s}.`, fut: `${O} will be ${pp} by ${s}.`, perf: `${O} ${pl ? 'have' : 'has'} been ${pp} by ${s}.`, cont: `${O} ${pl ? 'are' : 'is'} being ${pp} by ${s}.`, modal: `${O} can be ${pp} by ${s}.`, pastcont: `${O} ${pl ? 'were' : 'was'} being ${pp} by ${s}.` }[k]);
    const keys = ['pres', 'past', 'fut', 'perf', 'cont', 'modal', 'pastcont'];
    return tmcq(`Change the sentence into the passive voice:\n"${act[t]}"`, pas(t), keys.filter((k) => k !== t).map(pas), `Passive = Object + correct form of "be" + past participle (${pp}) + by + Subject. The tense of the "be" form must match the active sentence.`, 'Passive: Object + be (same tense) + V3 + by + Subject'); }]);

  /* ---- Direct and Indirect speech ---- */
  const DI_ = [
    ['"I am tired,"', 'that {h} was tired.', ['that {h} is tired.', 'that I was tired.', 'that {h} has been tired.'], 0], ['"I will come tomorrow,"', 'that {h} would come the next day.', ['that {h} will come tomorrow.', 'that {h} would come tomorrow.', 'that {h} will come the next day.'], 0],
    ['"I have finished my work,"', 'that {h} had finished {hi} work.', ['that {h} has finished {hi} work.', 'that {h} finished my work.', 'that {h} had finished my work.'], 1], ['"I like this book,"', 'that {h} liked that book.', ['that {h} likes this book.', 'that {h} liked this book.', 'that {h} like that book.'], 1],
    ['"I saw her yesterday,"', 'that {h} had seen her the previous day.', ['that {h} saw her yesterday.', 'that {h} has seen her the previous day.', 'that {h} had seen her yesterday.'], 1], ['"I can solve this problem,"', 'that {h} could solve that problem.', ['that {h} can solve this problem.', 'that {h} could solve this problem.', 'that {h} can solve that problem.'], 1],
    ['"I am going home today,"', 'that {h} was going home that day.', ['that {h} is going home today.', 'that {h} was going home today.', 'that {h} is going home that day.'], 1], ['"Where do you live?"', 'where I lived.', ['where do I live.', 'where I live.', 'where did I live.'], 2],
    ['"Do you like music?"', 'if I liked music.', ['if I like music.', 'did I like music.', 'that I liked music.'], 2], ['"Please help me,"', 'me to help {o}.', ['me that I help {o}.', 'me helped {o}.', 'if I helped {o}.'], 2], ['"What are you doing?"', 'what I was doing.', ['what was I doing.', 'what I am doing.', 'what did I do.'], 2], ['"Don\'t make noise,"', 'me not to make noise.', ['me do not make noise.', 'me that I not make noise.', 'me to not making noise.'], 2],
  ];
  reg(V, 'Direct and Indirect Speech', [(d) => { const pool = DI_.filter((x) => x[3] === d), it = R.pick(pool.length ? pool : DI_); const fe = R.chance(0.5), nm = fe ? R.pick(['Priya', 'Meera', 'Anita', 'Kavya']) : R.pick(['Rahul', 'Arun', 'Karan', 'Vikram']), h = fe ? 'she' : 'he', hi = fe ? 'her' : 'his', ob = fe ? 'her' : 'him'; const sub = (s) => s.replace(/\{h\}/g, h).replace(/\{hi\}/g, hi).replace(/\{o\}/g, ob);
    const isQ = it[0].includes('?'), isReq = it[0].startsWith('"Please') || it[0].startsWith('"Don'); const verb = isQ ? 'asked' : isReq ? (it[0].startsWith('"Don') ? 'told' : 'requested') : 'said';
    const direct = `${nm} ${isQ || isReq ? 'said to me' : 'said'}, ${it[0].replace(/\{h\}/g, h)}`;
    const mk = (end) => `${nm} ${verb === 'said' ? 'said' : verb}${isQ ? ' me' : isReq ? '' : ''} ${isReq ? sub(end) : sub(end)}`.replace(' me me', ' me');
    const build = (end) => (isReq ? `${nm} ${verb} ${sub(end)}` : isQ ? `${nm} asked me ${sub(end)}` : `${nm} said ${sub(end)}`);
    return tmcq(`Change into indirect speech:\n${nm} ${isQ || isReq ? 'said to me' : 'said'}, ${it[0].replace(/\{h\}/g, h).replace(/ ?$/, '')}`, build(it[1]), it[2].map(build), `In reported speech the tense shifts back, pronouns change to match the speaker, and time/place words change (today → that day, tomorrow → the next day, this → that).`, 'Backshift tense; change pronouns and time words'); }]);

  /* ---- Cloze Test ---- */
  const CLOZE = [
    { t: 'Water is (1) essential for life. Every living being (2) on it to survive. Yet, many people (3) water carelessly, not realising that clean water is becoming (4) .', b: [['absolutely', 'absolute', 'absolution', 'absolved', 1], ['depends', 'depend', 'depending', 'depended', 1], ['waste', 'wastes', 'wasting', 'wasted', 1], ['scarce', 'scarcity', 'scarcely', 'scare', 1]] },
    { t: 'Reading is a habit that (1) the mind. A person who reads regularly (2) a rich vocabulary and a sharp imagination. Books also (3) us to different cultures and (4) our knowledge.', b: [['sharpens', 'sharpen', 'sharpened', 'sharp', 0], ['develops', 'develop', 'developing', 'develope', 0], ['introduce', 'introduces', 'introducing', 'introduced', 0], ['widen', 'widens', 'widely', 'wide', 0]] },
    { t: 'Technology has (1) our lives in many ways. Communication is now (2) and instant. However, excessive use of devices can (3) our health and (4) us from real relationships.', b: [['transformed', 'transform', 'transforming', 'transformation', 1], ['faster', 'fast', 'fastest', 'fasting', 1], ['harm', 'harms', 'harmful', 'harmed', 1], ['distance', 'distant', 'distances', 'distancing', 1]] },
    { t: 'Honesty is the (1) of good character. A person who is honest (2) respect from others and (3) a clear conscience. Dishonesty, on the other hand, may bring (4) gains but never lasting peace.', b: [['foundation', 'found', 'founded', 'foundry', 2], ['earns', 'earn', 'earning', 'earned', 2], ['enjoys', 'enjoy', 'enjoying', 'enjoyed', 2], ['temporary', 'temporarily', 'temper', 'temporal', 2]] },
  ];
  reg(V, 'Cloze Test', [(d) => { const p = R.pick(CLOZE), i = R.int(0, 3), b = p.b[i]; const c = b[0]; const body = p.t.replace(/\((\d)\)/g, (m, n) => (+n === i + 1 ? `(${n}) ______` : `(${n}) ___`));
    return tmcq(`Read the passage and choose the best word for blank (${i + 1}):\n\n${body}`, c, [b[1], b[2], b[3]], `The word "${c}" fits grammatically and logically in blank (${i + 1}).`, 'Check grammar form, then meaning'); }]);

  /* ---- Reading Comprehension ---- */
  const RC = [
    { p: 'Urbanisation has led to a rapid rise in the number of vehicles on city roads. While this reflects economic growth, it has also increased air pollution and traffic congestion. Many cities are now encouraging public transport and cycling to reduce these problems. Experts believe that planning for people rather than vehicles is the key to sustainable cities.', qs: [['What is the main idea of the passage?', 'Cities must reduce vehicle dependence to become sustainable.', ['Vehicles are essential for economic growth.', 'Cycling is dangerous in cities.', 'Public transport has failed in most cities.'], 1], ['According to the passage, what has increased because of more vehicles?', 'Air pollution and congestion', ['Public transport', 'Economic growth only', 'Cycling lanes'], 0], ['Which solution do cities adopt, according to the passage?', 'Encouraging public transport and cycling', ['Banning all vehicles', 'Building more highways', 'Reducing population'], 0]] },
    { p: 'Sleep is not a luxury; it is a biological necessity. During sleep the body repairs tissues, consolidates memories and regulates hormones. Students who sleep less than seven hours often find it difficult to concentrate and remember what they have studied. Sleeping well, therefore, is as important as studying hard.', qs: [['What is the central message of the passage?', 'Adequate sleep is essential for health and learning.', ['Students should study less.', 'Sleep is a luxury for the rich.', 'Hormones control all learning.'], 1], ['What happens during sleep, according to the passage?', 'The body repairs tissues and consolidates memories', ['The mind stops working', 'Hormones are destroyed', 'Concentration increases automatically'], 0], ['Students sleeping less than seven hours often …', 'struggle to concentrate and remember', ['score the highest marks', 'become taller', 'learn faster'], 1]] },
    { p: 'Honeybees play a vital role in agriculture because they pollinate crops. Without pollination many fruits, vegetables and nuts would not grow. In recent years, bee populations have declined due to pesticides and loss of habitat. Scientists warn that protecting bees is essential to ensure food security.', qs: [['Why are honeybees important?', 'They pollinate crops', ['They produce all fruits', 'They destroy pests', 'They make soil fertile'], 0], ['What has caused the decline of bee populations?', 'Pesticides and habitat loss', ['Excess rainfall', 'Increase in crops', 'Lack of scientists'], 1], ['The word "vital" in the passage is closest in meaning to:', 'essential', ['harmful', 'optional', 'ordinary'], 1]] },
    { p: 'Mahatma Gandhi believed that true freedom could be achieved only through non-violence. He led several peaceful movements against British rule, including the Salt March of 1930. His methods inspired leaders across the world, such as Martin Luther King Jr. Today he is remembered as a symbol of peace and moral courage.', qs: [['According to Gandhi, how could true freedom be achieved?', 'Through non-violence', ['Through war', 'Through trade', 'Through wealth'], 0], ['Which movement is mentioned in the passage?', 'The Salt March', ['The Quit Marathon', 'The Tea Boycott', 'The Plough Movement'], 1], ['Who was inspired by Gandhi\'s methods?', 'Martin Luther King Jr.', ['Winston Churchill', 'Napoleon', 'Julius Caesar'], 2]] },
  ];
  reg(V, 'Reading Comprehension', [(d) => { const p = R.pick(RC), q = R.pick(p.qs); return tmcq(`Read the passage and answer:\n\n${p.p}\n\n${q[0]}`, q[1], q[2], `The passage states this directly or implies it: ${q[1]}`, 'Read the question first, then locate the evidence'); }]);
})();
