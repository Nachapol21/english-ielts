export default {
  minutes: 60,
  passages: [
    {
      id: 'passage1',
      title: `Cork: The Tree That Grows Its Coat Back`,
      paragraphs: [
        {
          label: 'A',
          text: `Walk through a cork oak forest in southern Europe or North Africa and you will notice something odd. The trunks of many trees have been stripped of their bark up to about shoulder height, leaving a smooth, reddish-brown surface beneath. The trees are not diseased or damaged. They have simply been harvested. The cork oak is one of very few trees that can lose its thick outer bark without dying, and then grow a new layer to replace it. This unusual ability has shaped both the landscape and the economy of the regions where the tree grows, and it has done so for centuries.`,
        },
        {
          label: 'B',
          text: `A cork oak must be around twenty-five years old before it is stripped for the first time. The cork from this first harvest, known as virgin cork, is hard and uneven, and is of little use for making bottle stoppers; it is usually ground up and used for insulation or flooring. The second harvest takes place about nine years later and produces a better material, though still not the best. Only from the third harvest, when the tree is around forty-three years old, does the cork have the smooth, even texture needed for wine stoppers. After that, a tree can be harvested roughly every nine years for the rest of its life, which may be more than two hundred years. A farmer who plants a cork oak today is therefore working for the benefit of several future generations.`,
        },
        {
          label: 'C',
          text: `Harvesting is still done by hand. Skilled workers use a small axe to cut through the bark, then lever off large curved planks, taking great care not to damage the living layer underneath. Machines cannot judge how deeply to cut, and a single careless blow can leave a scar that reduces the tree's future yield. The work can only be done in summer, when the bark separates easily from the trunk, so it provides seasonal employment for thousands of people in rural areas. After each harvest, foresters paint the final digit of the year on the trunk, so that everyone knows when the tree will next be ready. A forest in which the numbers on the trees are all different shows that the owner is managing the land carefully, with a steady supply of cork from year to year.`,
        },
        {
          label: 'D',
          text: `Because a cork oak is worth far more standing than cut down, landowners have a strong reason to protect their forests rather than clear them for other uses. Ecologists regard these managed woodlands as valuable habitats, supporting a wide variety of birds, insects and mammals, some of which are rare elsewhere. The open, park-like structure of the forest, with space between the trees, allows sunlight to reach the ground, where grasses and wild flowers grow. There may be a climate benefit as well. Some studies suggest that a tree absorbs more carbon dioxide while it is regrowing its bark than an unharvested tree does, although researchers disagree about how large the effect is.`,
        },
        {
          label: 'E',
          text: `The industry is facing a serious challenge, however. In recent decades, many wine producers have switched to plastic stoppers or aluminium screw caps, which are cheaper and more consistent in quality. A musty smell known as cork taint, caused by chemical contamination, has also damaged the reputation of natural stoppers, although producers have invested heavily in better testing and now claim that the problem is much rarer than it once was. Some conservationists fear that if demand for cork continues to fall, landowners may be tempted to replace their cork oaks with faster-growing crops, and the habitats that depend on the trees would disappear.`,
        },
        {
          label: 'F',
          text: `At the same time, cork is finding new markets. Its light weight, elasticity and resistance to heat have made it popular as a building material, particularly for floors and walls that need to absorb sound. It has even been used as thermal protection on some spacecraft. Designers have also turned it into bags, shoes and furniture, appealing to customers who want a material that is natural, renewable and, unlike leather, free from animal products. For a tree that has been harvested in much the same way for hundreds of years, the future may turn out to be surprisingly varied.`,
        },
      ],
      groups: [
        {
          instructions: `Do the following statements agree with the information given in the passage? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.`,
          type: 'tfng',
          questions: [
            { id: 'R01', n: 1, prompt: `The first harvest of a cork oak takes place when the tree is about twenty-five years old.`, answer: 'TRUE', explainTh: 'ย่อหน้า B: "must be around twenty-five years old before it is stripped for the first time"' },
            { id: 'R02', n: 2, prompt: `Virgin cork is well suited to making wine bottle stoppers.`, answer: 'FALSE', explainTh: 'ย่อหน้า B: virgin cork แข็งและไม่เรียบ "of little use for making bottle stoppers" จึงขัดแย้งกับข้อความ' },
            { id: 'R03', n: 3, prompt: `Cork from the second harvest is the best quality a tree can produce.`, answer: 'FALSE', explainTh: 'ย่อหน้า B: การเก็บเกี่ยวครั้งที่สอง "better... though still not the best" คุณภาพที่ดีที่สุดมาจากครั้งที่สามเป็นต้นไป' },
            { id: 'R04', n: 4, prompt: `Cork harvesters earn higher wages than most other rural workers.`, answer: 'NOT GIVEN', explainTh: 'ย่อหน้า C พูดถึงว่าเป็นงานตามฤดูกาลที่ให้การจ้างงาน แต่ไม่ได้เปรียบเทียบค่าจ้างกับงานอื่นเลย' },
            { id: 'R05', n: 5, prompt: `Cork can only be harvested during the summer.`, answer: 'TRUE', explainTh: 'ย่อหน้า C: "The work can only be done in summer, when the bark separates easily"' },
          ],
        },
        {
          instructions: `Complete the sentences below. Choose NO MORE THAN TWO WORDS from the passage for each answer.`,
          type: 'gap',
          wordLimit: 2,
          questions: [
            { id: 'R06', n: 6, prompt: `Foresters know when a tree is next due for harvest because the ______ of the harvest year is painted on its trunk.`, accept: ['final digit'], explainTh: 'ย่อหน้า C: foresters paint the final digit of the year on the trunk' },
            { id: 'R07', n: 7, prompt: `Some studies suggest that a tree absorbs more ______ while it regrows its bark.`, accept: ['carbon dioxide'], explainTh: 'ย่อหน้า D: "absorbs more carbon dioxide while it is regrowing its bark"' },
            { id: 'R08', n: 8, prompt: `Many wine producers now use plastic stoppers or aluminium ______ instead of cork.`, accept: ['screw caps'], explainTh: 'ย่อหน้า E: "plastic stoppers or aluminium screw caps"' },
            { id: 'R09', n: 9, prompt: `A musty smell caused by chemical contamination is called cork ______.`, accept: ['taint'], explainTh: 'ย่อหน้า E: "A musty smell known as cork taint"' },
          ],
        },
        {
          instructions: `Choose the correct letter, A, B, C or D.`,
          type: 'mcq',
          questions: [
            { id: 'R10', n: 10, prompt: `What is unusual about the cork oak, according to paragraph A?`, options: ['It grows only in southern Europe and North Africa.', 'It survives having its outer bark removed.', 'It has reddish-brown wood.', 'It can grow without much water.'], answer: 'B', explainTh: 'ย่อหน้า A: เป็นหนึ่งในไม่กี่ต้นที่ "lose its thick outer bark without dying" และงอกใหม่ได้ ตัวเลือก C เป็นสีของเนื้อไม้ใต้เปลือก ไม่ใช่สิ่งผิดปกติ' },
            { id: 'R11', n: 11, prompt: `From which harvest does cork become suitable for wine stoppers?`, options: ['the first', 'the second', 'the third', 'the fourth'], answer: 'C', explainTh: 'ย่อหน้า B: "Only from the third harvest... does the cork have the smooth, even texture needed for wine stoppers"' },
            { id: 'R12', n: 12, prompt: `Why is cork still harvested by hand?`, options: ['It is cheaper than using machines.', 'The planks are too heavy for machines.', 'Workers are only available in summer.', 'Machines cannot judge how deeply to cut.'], answer: 'D', explainTh: 'ย่อหน้า C: "Machines cannot judge how deeply to cut" ตัวเลือกอื่นไม่มีในบทความเป็นเหตุผล' },
            { id: 'R13', n: 13, prompt: `What do some conservationists fear could happen if demand for cork keeps falling?`, options: ['Landowners may replace cork oaks with other crops.', 'Producers may stop testing cork for contamination.', 'Rural workers may move to the cities.', 'Designers may stop using cork in furniture.'], answer: 'A', explainTh: 'ย่อหน้า E: เจ้าของที่ดินอาจ "replace their cork oaks with faster-growing crops"' },
          ],
        },
      ],
    },
    {
      id: 'passage2',
      title: `The Open-Plan Office: Does It Really Bring People Together?`,
      paragraphs: [
        {
          label: 'A',
          text: `Few features of modern working life are as familiar as the open-plan office: a large room, rows of desks, and no walls. The layout became popular because it offered clear advantages. It allowed companies to fit more employees into less space, which reduced the cost of each desk, and it made it easier for managers to see what was going on. Designers and executives also argued that removing walls would remove barriers between people, so that colleagues would talk more, share ideas and solve problems faster. For many years these claims were widely accepted without ever being properly tested.`,
        },
        {
          label: 'B',
          text: `When researchers did begin to measure what actually happens, the results were surprising. In one study of a mid-sized firm, here called Harlow & Dunne, around two hundred employees moved from small offices to a single open floor. Before and after the move, staff wore sensors that recorded how often they spoke to colleagues face to face. After the move, such conversations fell by about forty percent. Instead, employees sent more messages: their use of email rose by twenty-five percent. Many people, it seems, avoided speaking in a space where everyone could overhear them, and chose to write instead. The researchers noted that the change was strongest in the first few weeks, and that it did not fully disappear later. Managers, who had expected the opposite result, were initially reluctant to believe the figures.`,
        },
        {
          label: 'C',
          text: `Noise is the most common complaint. Researchers have found that people can adapt to steady background sounds, such as the hum of air conditioning, with little loss of concentration. Overheard speech is much harder to ignore, because the brain automatically tries to follow the meaning of words. A telephone conversation at the next desk can therefore interrupt a task that requires careful thought. Many employees try to defend themselves by wearing headphones, which creates an awkward situation: a layout designed to bring people together ends up with each person sitting inside a private bubble of music.`,
        },
        {
          label: 'D',
          text: `Not everyone is affected equally, however. People who describe themselves as sociable often enjoy the energy of a busy room, while those who prefer quiet tend to find it tiring. The type of work matters even more. Employees doing routine tasks, such as processing forms, are usually able to cope with distractions, whereas those who need to write, plan or analyse complex information suffer most. A further factor is control. Staff who can choose where to sit and when to move report being much more satisfied than those who are assigned a fixed desk in the middle of the room. Even small choices, such as sitting near a window or beside a wall, seem to give people a feeling of ownership over their working day, and that feeling is closely linked with motivation.`,
        },
        {
          label: 'E',
          text: `Some organisations have responded by abandoning the idea of a single, uniform floor. Under a system known as activity-based working, employees have no fixed desk. Instead, the office contains a range of settings: silent rooms for concentrated work, small phone booths for private calls, sofas for informal discussions, and large tables for team projects. Staff choose the space that suits their task each day. The approach can work well, but only when people feel genuinely free to use it. In one company, employees avoided the quiet rooms because they feared that managers would assume they were not working if they were out of sight.`,
        },
        {
          label: 'F',
          text: `The lesson for employers is not that open-plan offices are always bad, nor that private offices should return. It is that no single layout suits every kind of work. Before redesigning a workplace, managers would be wise to ask what their employees actually do during the day, how much of it needs concentration and how much needs conversation. They should then measure the results, such as the quality of the work produced, rather than relying on the assumptions that guided earlier decisions. A well-designed office is one that can be adapted by the people who use it, and not one that forces everyone to behave in the same way.`,
        },
      ],
      groups: [
        {
          instructions: `Paragraphs B to F each have a heading in the list below. Choose the correct heading for each paragraph and write the correct letter, A–H, next to Questions 14–18.`,
          type: 'match',
          options: [
            { key: 'A', text: 'The cost of constant noise' },
            { key: 'B', text: 'A range of spaces to choose from' },
            { key: 'C', text: 'Financial reasons behind the trend' },
            { key: 'D', text: 'Falling face-to-face contact despite high hopes' },
            { key: 'E', text: 'Matching the layout to the work people do' },
            { key: 'F', text: 'Differences between employees' },
            { key: 'G', text: 'A return to private offices' },
            { key: 'H', text: 'The role of technology in remote work' },
          ],
          questions: [
            { id: 'R14', n: 14, prompt: `Paragraph B`, answer: 'D', explainTh: 'ย่อหน้า B: การพูดคุยแบบเห็นหน้าลดลงประมาณ 40% ทั้งที่คาดหวังว่าจะเพิ่ม' },
            { id: 'R15', n: 15, prompt: `Paragraph C`, answer: 'A', explainTh: 'ย่อหน้า C: เสียงรบกวนเป็นข้อร้องเรียนหลัก เสียงพูดที่ได้ยินรบกวนสมาธิ' },
            { id: 'R16', n: 16, prompt: `Paragraph D`, answer: 'F', explainTh: 'ย่อหน้า D: คนแต่ละคนได้รับผลต่างกัน ตามนิสัย งาน และการควบคุมที่นั่ง' },
            { id: 'R17', n: 17, prompt: `Paragraph E`, answer: 'B', explainTh: 'ย่อหน้า E: activity-based working มีหลายพื้นที่ให้เลือก ห้องเงียบ ตู้โทรศัพท์ โซฟา' },
            { id: 'R18', n: 18, prompt: `Paragraph F`, answer: 'E', explainTh: 'ย่อหน้า F: ไม่มีรูปแบบเดียวที่เหมาะกับทุกงาน ให้ดูว่าพนักงานทำงานอะไร ส่วนหัวข้อ G ผิดเพราะผู้เขียนบอกว่าไม่ได้ต้องกลับไปใช้ห้องส่วนตัว' },
          ],
        },
        {
          instructions: `Complete the sentences below. Choose NO MORE THAN TWO WORDS from the passage for each answer.`,
          type: 'gap',
          wordLimit: 2,
          questions: [
            { id: 'R19', n: 19, prompt: `Employees at Harlow & Dunne wore ______ that recorded how often they spoke to colleagues.`, accept: ['sensors'], explainTh: 'ย่อหน้า B: "staff wore sensors that recorded how often they spoke"' },
            { id: 'R20', n: 20, prompt: `After the move, face-to-face conversations fell by about forty percent, while the use of ______ rose by twenty-five percent.`, accept: ['email'], explainTh: 'ย่อหน้า B: "their use of email rose by twenty-five percent"' },
            { id: 'R21', n: 21, prompt: `Many employees wear ______ to protect themselves from overheard speech.`, accept: ['headphones'], explainTh: 'ย่อหน้า C: "defend themselves by wearing headphones"' },
            { id: 'R22', n: 22, prompt: `In activity-based working, small ______ are provided for private calls.`, accept: ['phone booths'], explainTh: 'ย่อหน้า E: "small phone booths for private calls"' },
          ],
        },
        {
          instructions: `Do the following statements agree with the information given in the passage? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.`,
          type: 'tfng',
          questions: [
            { id: 'R23', n: 23, prompt: `Open-plan offices usually cost less per employee than offices with separate rooms.`, answer: 'TRUE', explainTh: 'ย่อหน้า A: ใส่พนักงานได้มากขึ้นในพื้นที่น้อยลง จึง "reduced the cost of each desk"' },
            { id: 'R24', n: 24, prompt: `Steady background noise is more distracting than overheard conversation.`, answer: 'FALSE', explainTh: 'ย่อหน้า C: คนปรับตัวกับเสียงคงที่ได้ แต่เสียงพูดที่ได้ยิน "much harder to ignore" จึงตรงข้าม' },
            { id: 'R25', n: 25, prompt: `Employees doing routine tasks suffer more from distractions than those doing complex tasks.`, answer: 'FALSE', explainTh: 'ย่อหน้า D: คนทำงานประจำรับมือได้ ส่วนคนที่ต้องวิเคราะห์ข้อมูลซับซ้อน "suffer most"' },
            { id: 'R26', n: 26, prompt: `Most companies that adopted activity-based working reported higher profits.`, answer: 'NOT GIVEN', explainTh: 'ย่อหน้า E พูดถึงว่าวิธีนี้ใช้ได้ดีถ้าพนักงานรู้สึกอิสระ แต่ไม่มีข้อมูลเรื่องกำไรของบริษัทเลย' },
          ],
        },
      ],
    },
    {
      id: 'passage3',
      title: `In Defence of Boredom`,
      paragraphs: [
        {
          label: 'A',
          text: `There was a time when waiting meant simply waiting. People sat at bus stops, stood in queues and stared out of train windows, with nothing to do but think. Today, almost any gap in the day can be filled instantly by a phone. Technology has, in effect, abolished the empty moment. This is usually described as a convenience, and in many ways it is. But I want to suggest that we may be losing something valuable along with those empty moments. To see what, we first need to be clear about what boredom is. Psychologists generally define it as the unpleasant feeling of wanting to be engaged in a satisfying activity but being unable to find one. It is, in other words, a feeling of wanting.`,
        },
        {
          label: 'B',
          text: `Is the feeling of boredom entirely wasted? Some small experiments suggest not. A typical design runs as follows. Volunteers are asked to wait alone in a bare room for twenty minutes, with no phone and no reading material. Afterwards, they are asked to think of as many uses as possible for an ordinary paper cup. Their lists are then compared with those of a second group, who spent the same twenty minutes reading a magazine. In several versions of this kind of study, the people left to wait produced slightly longer and more unusual lists. The differences are modest, and the samples are small, so the results certainly do not prove that boredom produces creativity. They do, however, hint at a connection worth investigating.`,
        },
        {
          label: 'C',
          text: `One possible explanation lies in what the mind does when it is not given a task. Freed from outside demands, attention drifts inwards. We replay past events, rehearse future conversations and, crucially, link together thoughts that have no obvious connection. Many writers, scientists and designers say that their best ideas arrive not at their desks but during a walk or a shower, when their minds are only loosely occupied. Constant stimulation, by contrast, leaves little room for this kind of drifting. Each notification pulls attention outwards, and the thoughts that might have connected are never given time to meet.`,
        },
        {
          label: 'D',
          text: `None of this means that all boredom is helpful. There is a difference between the passing boredom of a delayed train and the chronic boredom of someone whose work or life feels meaningless. The second kind has been associated with low mood, risk-taking and a tendency to seek excitement at any price. A pupil who sits through lessons that are far too easy is not developing a rich imagination; the time is simply wasted. My argument is therefore a limited one: brief, occasional boredom may do some good, but I am certainly not claiming that every kind of boredom is beneficial.`,
        },
        {
          label: 'E',
          text: `The question is especially pressing for children. Many parents now fill their children's weekends with organised lessons, clubs and supervised activities, partly from a genuine wish to help and partly from anxiety about falling behind. Unstructured time, by contrast, has become rare. Yet it is precisely when no one has told them what to do that children learn to invent games, to tolerate their own company and to decide what interests them. I would not claim to know for certain that the loss of free time harms development, because the evidence is limited and comparisons with earlier generations are difficult. Still, parents might sometimes resist the urge to fill every hour of a child's day.`,
        },
        {
          label: 'F',
          text: `It would be unfair to put all of the blame on individuals. Many apps are deliberately designed to capture attention, using endless scrolling and unpredictable rewards, and expecting people to resist them through willpower alone is rather like expecting them to walk through a shop designed to make them buy without buying anything. Nevertheless, small personal changes are possible. Leaving the phone in a bag during a short journey, or choosing to walk without headphones, creates a little space in which the mind can wander. These habits cost nothing, and anyone can try them for a week.`,
        },
        {
          label: 'G',
          text: `Perhaps the best way to think about boredom is as a signal, much like hunger. Hunger is unpleasant, but it tells us that the body needs something, and a person who never felt it would be in danger. Boredom, in the same way, tells us that our present activity is not meeting a need of the mind. We can respond by reaching for a distraction, or we can pause long enough to ask what we would rather be doing. The aim is not to seek boredom for its own sake, but to stop treating it as an emergency that must be fixed at once.`,
        },
      ],
      groups: [
        {
          instructions: `Do the following statements agree with the views of the writer in the passage? Choose YES if the statement agrees with the views of the writer, NO if the statement contradicts the views of the writer, or NOT GIVEN if it is impossible to say what the writer thinks about this.`,
          type: 'ynng',
          questions: [
            { id: 'R27', n: 27, prompt: `Technology has removed most of the opportunities people once had for idle moments.`, answer: 'YES', explainTh: 'ย่อหน้า A: "Technology has, in effect, abolished the empty moment" และช่องว่างของวันถูกเติมได้ทันทีด้วยโทรศัพท์' },
            { id: 'R28', n: 28, prompt: `Experiments have proved that boredom produces creativity.`, answer: 'NO', explainTh: 'ย่อหน้า B: ผลต่างน้อยและกลุ่มตัวอย่างเล็ก "certainly do not prove that boredom produces creativity"' },
            { id: 'R29', n: 29, prompt: `All kinds of boredom are equally beneficial.`, answer: 'NO', explainTh: 'ย่อหน้า D: "I am certainly not claiming that every kind of boredom is beneficial" และความเบื่อเรื้อรังสัมพันธ์กับอารมณ์ซึมเศร้า' },
            { id: 'R30', n: 30, prompt: `Parents should sometimes avoid filling every hour of their children's day.`, answer: 'YES', explainTh: 'ย่อหน้า E: "parents might sometimes resist the urge to fill every hour of a child\'s day"' },
            { id: 'R31', n: 31, prompt: `Schools should ban pupils from using phones during the day.`, answer: 'NOT GIVEN', explainTh: 'ผู้เขียนไม่ได้พูดถึงนโยบายของโรงเรียนเรื่องโทรศัพท์เลย (ย่อหน้า D พูดถึงนักเรียนแค่ในบริบทบทเรียนง่ายเกินไป)' },
          ],
        },
        {
          instructions: `Choose the correct letter, A, B, C or D.`,
          type: 'mcq',
          questions: [
            { id: 'R32', n: 32, prompt: `What is the purpose of the experiment described in paragraph B?`, options: ['to show that boredom is harmful', 'to prove that waiting improves creativity', 'to illustrate a possible link between boredom and creative thinking', 'to explain how psychologists measure boredom'], answer: 'C', explainTh: 'ย่อหน้า B: ผลเพียง "hint at a connection worth investigating" จึงเป็นแค่ภาพประกอบความเป็นไปได้ ไม่ใช่การพิสูจน์ (B ผิด)' },
            { id: 'R33', n: 33, prompt: `What does the writer suggest about mind-wandering in paragraph C?`, options: ['It allows unconnected thoughts to be linked together.', 'It happens only when people are walking.', 'It reduces anxiety about the future.', 'It is easier for scientists than for other people.'], answer: 'A', explainTh: 'ย่อหน้า C: จิตที่ล่องลอย "link together thoughts that have no obvious connection"' },
            { id: 'R34', n: 34, prompt: `Why does the writer mention chronic boredom in paragraph D?`, options: ['to suggest that boredom is becoming more common', 'to criticise the education system', 'to argue that creativity cannot be measured', 'to show that the argument does not apply to every kind of boredom'], answer: 'D', explainTh: 'ย่อหน้า D: ผู้เขียนระบุว่าข้อโต้แย้งของตน "limited" ใช้กับความเบื่อชั่วคราวเท่านั้น' },
            { id: 'R35', n: 35, prompt: `What is the writer's view of technology in paragraph F?`, options: ['Apps are less harmful than people believe.', 'Responsibility for distraction does not lie with users alone.', 'Personal habits are unlikely to make any difference.', 'Companies should be forced to remove scrolling features.'], answer: 'B', explainTh: 'ย่อหน้า F: "unfair to put all of the blame on individuals" เพราะแอปถูกออกแบบมาดึงความสนใจ ส่วน D เป็นข้อเสนอที่ไม่มีในบทความ' },
          ],
        },
        {
          instructions: `The passage has seven paragraphs, A–G. Which paragraph contains the following information? Write the correct letter, A–G, next to Questions 36–40. You may use any letter more than once.`,
          type: 'match',
          options: [
            { key: 'A', text: 'Paragraph A' },
            { key: 'B', text: 'Paragraph B' },
            { key: 'C', text: 'Paragraph C' },
            { key: 'D', text: 'Paragraph D' },
            { key: 'E', text: 'Paragraph E' },
            { key: 'F', text: 'Paragraph F' },
            { key: 'G', text: 'Paragraph G' },
          ],
          questions: [
            { id: 'R36', n: 36, prompt: `an example of how parents tend to organise the time of their children`, answer: 'E', explainTh: 'ย่อหน้า E: พ่อแม่เติมเต็มวันหยุดของลูกด้วยคลาสเรียนและกิจกรรมที่มีผู้ดูแล' },
            { id: 'R37', n: 37, prompt: `a description of an experiment that involves a period of waiting`, answer: 'B', explainTh: 'ย่อหน้า B: อาสาสมัครรอคนเดียวในห้องเปล่า 20 นาที' },
            { id: 'R38', n: 38, prompt: `a warning that some forms of boredom may be harmful`, answer: 'D', explainTh: 'ย่อหน้า D: ความเบื่อเรื้อรังสัมพันธ์กับอารมณ์ซึมเศร้าและการเสี่ยง' },
            { id: 'R39', n: 39, prompt: `a definition of the term being discussed`, answer: 'A', explainTh: 'ย่อหน้า A: "Psychologists generally define it as the unpleasant feeling of wanting..."' },
            { id: 'R40', n: 40, prompt: `a comparison between boredom and a physical sensation`, answer: 'G', explainTh: 'ย่อหน้า G: เปรียบความเบื่อเป็นสัญญาณเหมือนความหิว (hunger)' },
          ],
        },
      ],
    },
  ],
};
