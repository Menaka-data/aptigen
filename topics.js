/* AptiGen – topic taxonomy and formula reference */
(function () {
  'use strict';
  const APQ = window.APQ;
  const mk = (id, name, icon, color, desc, topics) => ({ id, name, icon, color, desc, topics: topics.map((t) => ({ id: id + ':' + APQ.slug(t), name: t, cat: id })) });
  APQ.CATEGORIES = [
    mk('quant', 'Quantitative Aptitude', '🧮', 'c1', 'Numbers, percentages, interest, time & work, geometry and more.', ['Number System', 'Simplification', 'Percentage', 'Profit and Loss', 'Simple Interest', 'Compound Interest', 'Ratio and Proportion', 'Average', 'Problems on Ages', 'Time and Work', 'Pipes and Cisterns', 'Time, Speed and Distance', 'Trains', 'Boats and Streams', 'Mixture and Alligation', 'Partnership', 'HCF and LCM', 'Mensuration', 'Probability', 'Permutation and Combination', 'Data Interpretation']),
    mk('logic', 'Logical Reasoning', '🧩', 'c2', 'Series, coding, relations, arrangements, syllogisms and visual reasoning.', ['Number Series', 'Alphabet Series', 'Coding and Decoding', 'Blood Relations', 'Direction Sense', 'Seating Arrangement', 'Puzzles', 'Syllogism', 'Analogy', 'Classification', 'Ranking and Order', 'Statement and Conclusion', 'Statement and Assumption', 'Inequality', 'Alphanumeric Series', 'Calendar', 'Clock', 'Non-Verbal Reasoning']),
    mk('verbal', 'Verbal Ability', '📚', 'c3', 'Vocabulary, grammar, comprehension and sentence skills.', ['Synonyms', 'Antonyms', 'Vocabulary', 'Sentence Correction', 'Error Spotting', 'Fill in the Blanks', 'Reading Comprehension', 'Para Jumbles', 'One Word Substitution', 'Idioms and Phrases', 'Active and Passive Voice', 'Direct and Indirect Speech', 'Cloze Test', 'Sentence Completion']),
    mk('di', 'Data Interpretation', '📊', 'c4', 'Tables, bar graphs, pie charts, line graphs and caselets.', ['Table Interpretation', 'Bar Graph', 'Pie Chart', 'Line Graph', 'Caselet DI', 'Missing Data Interpretation', 'Mixed Graph Interpretation']),
  ];
  APQ.ALL_TOPICS = APQ.CATEGORIES.flatMap((c) => c.topics);
  APQ.topicById = (id) => APQ.ALL_TOPICS.find((t) => t.id === id);
  APQ.catById = (id) => APQ.CATEGORIES.find((c) => c.id === id);

  /* Formula reference: [topic, [formulae…]] */
  APQ.FORMULAS = {
    quant: [
      ['Number System', ['Dividend = Divisor × Quotient + Remainder', 'Sum of first n natural numbers = n(n+1)/2', 'Sum of first n odd numbers = n²; first n even numbers = n(n+1)', 'Number of factors of aᵖbᵠ = (p+1)(q+1)', 'Trailing zeros in n! = ⌊n/5⌋ + ⌊n/25⌋ + ⌊n/125⌋ + …']],
      ['Simplification', ['BODMAS: Brackets, Orders, Division, Multiplication, Addition, Subtraction', '(a+b)² = a² + 2ab + b²; (a−b)² = a² − 2ab + b²', 'a² − b² = (a+b)(a−b)']],
      ['Percentage', ['x% of y = xy/100', 'Percentage change = (Change ÷ Original) × 100', 'Successive changes of a% and b%: net = a + b + ab/100', 'If price rises r%, reduce consumption by [r/(100+r)] × 100 % to keep expenditure same']],
      ['Profit and Loss', ['Profit = SP − CP; Loss = CP − SP', 'Profit % = (Profit/CP) × 100', 'SP = CP × (100 + P%)/100; CP = SP × 100/(100 + P%)', 'Discount = Marked price − SP; SP = MP × (100 − D%)/100']],
      ['Simple Interest', ['SI = PRT/100', 'Amount = P + SI', 'A sum becomes n times in T years at rate R: T = 100(n−1)/R']],
      ['Compound Interest', ['A = P(1 + R/100)ⁿ; CI = A − P', 'Half-yearly: A = P(1 + R/200)²ⁿ', 'CI − SI for 2 years = P(R/100)²']],
      ['Ratio and Proportion', ['a : b = c : d ⇒ ad = bc', 'Third proportional to a, b: b²/a; Mean proportional: √(ab)', 'Share of a in a:b of total T = T × a/(a+b)']],
      ['Average', ['Average = Sum of observations ÷ Number of observations', 'Weighted average = (n₁a₁ + n₂a₂)/(n₁ + n₂)', 'New member raising average by k: his value = old avg + k(n+1)']],
      ['Problems on Ages', ['Age after t years = present age + t', 'If ratio a:b, ages are ak and bk', 'Form linear equations from each condition and solve']],
      ['Time and Work', ['Work = Rate × Time', 'A and B together: 1/t = 1/a + 1/b ⇒ t = ab/(a+b)', 'M₁D₁H₁/W₁ = M₂D₂H₂/W₂', 'Wages are shared in proportion to work done']],
      ['Pipes and Cisterns', ['Inlet fills +1/t per hour; outlet empties −1/t per hour', 'Net rate = sum of fill rates − sum of empty rates', 'Time = 1 ÷ Net rate']],
      ['Time, Speed and Distance', ['Speed = Distance/Time', 'km/h → m/s: multiply by 5/18; m/s → km/h: multiply by 18/5', 'Average speed (equal distances) = 2ab/(a+b)', 'Relative speed: add (opposite), subtract (same direction)']],
      ['Trains', ['Crossing pole: time = length ÷ speed', 'Crossing platform: time = (train + platform) ÷ speed', 'Two trains: time = (l₁ + l₂) ÷ relative speed']],
      ['Boats and Streams', ['Downstream = u + v; Upstream = u − v', 'Still-water speed u = (D + U)/2; stream v = (D − U)/2']],
      ['Mixture and Alligation', ['(Cheaper qty)/(Dearer qty) = (d − m)/(m − c)', 'Replacement: Final = X(1 − Y/X)ⁿ', 'Mean price m = (c₁q₁ + c₂q₂)/(q₁ + q₂)']],
      ['Partnership', ['Profit ratio = (Investment × Time) ratio', 'Share = Total profit × own ratio ÷ sum of ratios']],
      ['HCF and LCM', ['HCF × LCM = Product of the two numbers', 'Greatest number dividing a, b leaving remainders r₁, r₂ = HCF(a − r₁, b − r₂)', 'Least number leaving remainder r = LCM + r']],
      ['Mensuration', ['Circle: A = πr²; C = 2πr', 'Cylinder: V = πr²h; Curved SA = 2πrh; Cone: V = ⅓πr²h', 'Sphere: V = 4/3 πr³; SA = 4πr²', 'Cuboid: V = lbh; diagonal = √(l²+b²+h²)', 'Heron: A = √[s(s−a)(s−b)(s−c)]']],
      ['Probability', ['P(E) = Favourable outcomes / Total outcomes', 'P(not E) = 1 − P(E)', 'P(A or B) = P(A) + P(B) − P(A and B)']],
      ['Permutation and Combination', ['ⁿPᵣ = n!/(n−r)!; ⁿCᵣ = n!/[r!(n−r)!]', 'Arrangements with repeats = n!/(p!q!…)', 'Circular arrangements of n = (n−1)!']],
      ['Data Interpretation', ['% change = (New − Old)/Old × 100', 'Pie chart angle = % × 3.6°', 'Average = Total ÷ Number of items']],
    ],
    logic: [
      ['Number Series', ['Check difference, ratio, squares/cubes, alternating patterns, second-order differences']],
      ['Coding and Decoding', ['Letter position: A=1 … Z=26; opposite letter = 27 − position']],
      ['Direction Sense', ['Right turn clockwise, left turn anticlockwise; distance = √(x² + y²)']],
      ['Ranking and Order', ['Total = Rank from top + Rank from bottom − 1']],
      ['Calendar', ['Odd days: ordinary year = 1, leap year = 2; 100 years = 5 odd days; 400 years = 0', 'Leap year if divisible by 4 (centuries by 400)']],
      ['Clock', ['Angle = |30H − 5.5M|°', 'Hands overlap 11 times in 12 hours; 22 times in a day', 'Mirror image of time = 11:60 − time']],
      ['Syllogism', ['All A are B → Some B are A', 'No A is B → No B is A', 'Some A are B → Some B are A']],
    ],
    verbal: [
      ['Grammar', ['Subject–verb agreement: singular subject takes singular verb', 'Passive: Object + be + past participle + by + Subject', 'Direct → Indirect: shift tense back; change pronouns and time/place words']],
      ['Vocabulary', ['Learn words in families (roots, prefixes, suffixes)', 'Read context before choosing a synonym or antonym']],
    ],
    di: [
      ['Data Interpretation', ['% change = (New − Old)/Old × 100', 'Pie chart: value = (% / 100) × total; angle = % × 3.6°', 'Ratio a:b – reduce by the HCF', 'Average = Sum ÷ Count']],
    ],
  };
})();
