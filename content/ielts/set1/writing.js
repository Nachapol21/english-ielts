export default {
  task1: {
    minutes: 20,
    minWords: 150,
    prompt: `The bar chart below shows the main reasons why people visited the public libraries in one town in 2005, 2015 and 2025.

Summarise the information by selecting and reporting the main features, and make comparisons where relevant.

Write at least 150 words.`,
    chart: {
      type: 'bar',
      title: `Main reasons for visiting public libraries (percentage of visitors naming each reason; visitors could name more than one)`,
      unit: '%',
      xLabel: `Reason for visit`,
      yLabel: `Percentage of visitors`,
      categories: ['Borrowing books', 'Using computers', 'Studying', 'Attending events', 'Reading newspapers'],
      series: [
        { name: '2005', values: [72, 18, 25, 8, 30] },
        { name: '2015', values: [55, 46, 34, 15, 17] },
        { name: '2025', values: [41, 33, 52, 27, 6] },
      ],
    },
    samples: [
      {
        band: 5,
        text: `The bar chart show the reasons why people go to the library in one town in three years, 2005, 2015 and 2025. The reasons are borrow books, use computers, study, events and newspapers.

In 2005, borrowing books was the most popular reason with 72%. After that it go down to 55% in 2015 and 41% in 2025. Newspapers also go down. It was 30% in 2005 and only 6% in 2025.

About study, it was 25% in 2005 and it go up to 34% in 2015 and 52% in 2025. So study is the most popular in 2025. Events also increase from 8% to 27%.

Computers is 18% in 2005, then 46% in 2015, and it is 33% in 2025. Computers was higher in 2015 than study and events.

In conclusion, the library are changing. Some things are more popular and some things are less popular. People use the library for different reasons now.`,
        notesTh: `TR: ให้ข้อมูลครบทุกหมวดและตัวเลขถูก แต่ไม่มี overview ที่ชัดเจน (ย่อหน้าสุดท้ายพูดกว้างๆ ว่า "บางอย่างนิยมขึ้น บางอย่างลดลง" ไม่ระบุแนวโน้มหลัก) · CC: เรียงเป็นย่อหน้าได้ แต่ใช้ In 2005, After that, About study ซ้ำๆ เชื่อมโยงเชิงเปรียบเทียบน้อย เป็นการไล่ตัวเลขทีละหมวด · LR: คำศัพท์พื้นฐานและซ้ำ (go down, go up, popular) ใช้ borrow books แทน borrowing books ไม่มีคำบอกแนวโน้มที่หลากหลาย · GRA: ผิดพื้นฐานหลายจุด เช่น chart show, it go, library are, Computers is/was ทำให้อ่านติดขัด ใช้ประโยคง่ายเป็นหลัก. วิธีขึ้น band 6–6.5: เขียน overview ที่ระบุแนวโน้มหลักให้ชัด (หนังสือและหนังสือพิมพ์ลดลง ส่วนการเรียน/อ่านหนังสือในห้องสมุดและกิจกรรมเพิ่มขึ้น) · จัดกลุ่มหมวดที่มีแนวโน้มเดียวกันมาเขียนด้วยกัน · แก้การผันกริยา (shows, goes, rose, fell) และ subject–verb agreement ให้ถูก`,
      },
      {
        band: 6.5,
        text: `The bar chart shows why people visited the public libraries in one town in 2005, 2015 and 2025. There are five reasons, and the figures are percentages of visitors.

Overall, borrowing books and reading newspapers became less popular over the 20 years, while studying and attending events became more popular. Using computers went up first and then went down.

In 2005, most people went to the library to borrow books (72%). This figure fell to 55% in 2015 and then to 41% in 2025. The number of people who read newspapers also fell a lot, from 30% to only 6%.

On the other hand, more people used the library for study. It rose from 25% in 2005 to 34% in 2015, and 52% in 2025, so it became the most popular reason. Events also increased, from 8% to 27%.

Computer use was 18% in 2005. It rose strongly to 46% in 2015 but fell to 33% in 2025, which is still higher than at the start.`,
        notesTh: `TR: มี overview ที่ระบุแนวโน้มหลักชัดเจน ข้อมูลหลักถูกต้องและเลือกมาเหมาะสม แต่ยังไม่ได้เน้นจุดเด่นเชิงเปรียบเทียบมากนัก (เช่น คอมพิวเตอร์เป็นอันดับสองในปี 2015) · CC: จัดย่อหน้าเป็นกลุ่มแนวโน้ม ใช้ On the other hand, Overall ได้เหมาะสม แต่ลำดับความคิดยังตรงๆ และคำเชื่อมไม่หลากหลาย · LR: คำบอกแนวโน้มพอใช้ (rose, fell, increased, strongly) แต่ซ้ำ fell/rose และ "a lot" ยังไม่แม่นยำ · GRA: ส่วนใหญ่ถูกต้อง มีประโยคซับซ้อนบ้าง (which is still higher...) มีข้อผิดเล็กน้อย เช่น "The number of people who read newspapers ... fell ... from 30% to 6%" ซึ่งจริงๆ เป็นสัดส่วน (percentage) ไม่ใช่จำนวนคน และ "34% in 2015, and 52%" ขาด to. วิธีขึ้น band 7–8: ใช้คำบอกระดับ/อัตราที่หลากหลาย (sharply, steadily, more than threefold) · เปรียบเทียบข้ามหมวดเพิ่ม (ปี 2025 การเรียนนำหนังสือ) · ระวังการใช้ number กับ percentage`,
      },
      {
        band: 8,
        text: `The bar chart compares the percentage of library visitors in one town who gave five different reasons for their visit in 2005, 2015 and 2025. Visitors could name more than one reason.

Overall, the library has shifted from a place to borrow books and read newspapers towards a place to study and attend events. Borrowing and newspaper reading both declined throughout the period, whereas studying and events grew, and computer use rose before falling back.

Borrowing books was by far the most common reason in 2005, cited by 72% of visitors, but this fell to 55% in 2015 and to 41% in 2025. Newspaper reading showed the steepest proportional decline, dropping from 30% to just 6%.

In contrast, studying became steadily more popular, climbing from 25% to 34% and finally to 52%, which made it the leading reason by 2025. Events grew more than threefold, from 8% to 27%. Computer use followed a different pattern. It more than doubled between 2005 and 2015, from 18% to 46%, making it the second most common reason that year, before slipping to 33% in 2025.`,
        notesTh: `TR: overview ชัดเจนและจับภาพรวมครบ (เปลี่ยนจากยืมหนังสือ/อ่านหนังสือพิมพ์ ไปสู่การเรียนและกิจกรรม) เลือกจุดเด่นและเปรียบเทียบตรงประเด็น เช่น การเรียนขึ้นมาเป็นอันดับหนึ่ง คอมพิวเตอร์เป็นอันดับสองในปี 2015 ตัวเลขถูกทุกจุด · CC: จัดกลุ่มข้อมูลเป็นลำดับตรรกะ (ลดลงก่อน แล้วเพิ่ม แล้วรูปแบบพิเศษ) ใช้ whereas, In contrast, before falling back เชื่อมความคิดเป็นธรรมชาติ ไม่ใช้คำเชื่อมเกินจำเป็น · LR: คำบอกแนวโน้มและปริมาณหลากหลายและแม่นยำ (steepest proportional decline, more than threefold, slipping, cited by) · GRA: ใช้โครงสร้างหลากหลาย (present participle, relative clause, whereas) แทบไม่มีข้อผิด. ถ้าจะให้ถึง 9: คงความกระชับและเพิ่มการเปรียบเทียบระหว่างหมวดในปีเดียวกันอีกเล็กน้อย โดยไม่ยาวเกินไป`,
      },
    ],
  },
  task2: {
    minutes: 40,
    minWords: 250,
    prompt: `Some people think that all university students should be required to do unpaid community work as part of their degree.

To what extent do you agree or disagree?

Give reasons for your answer and include any relevant examples from your own knowledge or experience.

Write at least 250 words.`,
    samples: [
      {
        band: 5,
        text: `Nowadays many people discuss about university students must do community work without payment. In my opinion I agree with this idea but I think it have some problem too.

Firstly, community work is good for student. When they do community work they can learn many thing. For example they can learn how to work with other people and they can be more responsible. Also they can have experience for their future job. Many company like student who have experience so it is very good for student.

Secondly, community work is good for the society. There are many people who need help like old people and poor people. If the student help them the society will be better. The student have a lot of energy so they can help many thing.

However, some students is very busy. They must study hard and they have exam and also some student have a job. If the university force them to do community work they will have no time and maybe they feel tired and sad. This is a problem for them. And some student don't want to do it, so they will do it not good.

In my opinion, community work is good for student and for society. Student can learn many thing and society get help. But the university should think about the busy student. So I agree with the idea but not complete.

In conclusion, community work is very good for student and society and universities should make it for all student.`,
        notesTh: `TR: ตอบโจทย์บางส่วน มีจุดยืน (เห็นด้วย) แต่ไม่ชัดและขัดกันเอง (ย่อหน้าก่อนสุดท้ายว่า "ไม่เห็นด้วยทั้งหมด" แต่สรุปว่าควรบังคับทุกคน) ความคิดทั่วไปและไม่ขยายความ ตัวอย่างน้อย · CC: มีย่อหน้าและ Firstly/Secondly/However แต่ความคิดวนซ้ำ (good for student ซ้ำหลายครั้ง) และข้อสรุปกับเนื้อหาไม่สอดคล้อง · LR: คำศัพท์จำกัดและซ้ำ (good, many thing, student) มีข้อผิดการใช้คำ เช่น discuss about, do it not good · GRA: ผิดพื้นฐานหลายจุด เช่น it have, student ไม่เติม s, some students is, many thing ทำให้ผู้อ่านต้องเดาความหมายบางที่. วิธีขึ้น band 6–6.5: ตัดสินใจจุดยืนให้ชัดเจนตั้งแต่บทนำและคงเดิมถึงบทสรุป · ขยายแต่ละเหตุผลด้วยตัวอย่างจริงหนึ่งตัวอย่าง · ฝึก plural/subject–verb agreement และใช้คำที่เฉพาะกว่า good (เช่น gain practical skills)`,
      },
      {
        band: 6.5,
        text: `I partly agree that university students should do unpaid community work, but I do not think it should be compulsory for all students.

On the one hand, there are many benefits of community work. First, students can learn useful skills like communication and teamwork, which will help them find a job after they graduate. For example, a student who helps in a hospital will learn how to talk with different kinds of people. Second, the community also get help from students. Many charities do not have enough money to pay workers, so volunteers are very important for them.

On the other hand, I think making it a rule is not a good idea. Many students are very busy with their studies, and some of them also have part-time jobs to pay for their living costs. If they have to do community work too, they might feel stressed and their grades could become worse. In addition, if students are forced to volunteer, they may not take it seriously. They may only go there to finish the hours, so the work will not be good quality and the people they help may not benefit much.

Instead of making it compulsory, universities could encourage students to volunteer by giving them extra credit or a certificate. In this way, students who are interested can join, and the ones who are too busy do not have problems.

In conclusion, community work is useful for students and society, but I believe it should be a choice, not a requirement.`,
        notesTh: `TR: ตอบทุกส่วนของโจทย์ จุดยืน (เห็นด้วยบางส่วน: ดีแต่ไม่ควรบังคับ) ชัดและคงเดิมตลอด มีเหตุผลและตัวอย่าง แต่ตัวอย่างยังกว้าง (a student who helps in a hospital) และการอธิบายไม่ลึกเท่า band 8 · CC: โครงสร้างชัด (On the one hand / On the other hand / Instead) ใช้คำเชื่อมถูกต้องแต่ค่อนข้างตามสูตร ความต่อเนื่องภายในย่อหน้ายังเป็นลำดับตรงๆ · LR: คำศัพท์เพียงพอและมีบางคำที่ดี (compulsory, volunteer, charities) แต่ซ้ำ (very, good, important) และมีคำกว้าง (a rule, not good quality) · GRA: ผสมประโยคง่ายและประโยคซับซ้อนได้ ส่วนใหญ่ถูก แต่มีข้อผิดซ้ำ เช่น "the community also get help" (ควร gets) "have problems" ใช้คลุมเครือ. วิธีขึ้น band 7–8: ขยายตัวอย่างให้เฉพาะเจาะจงและชี้ผลลัพธ์ · แทนคำกว้าง (very busy, not good) ด้วยคำที่แม่นยำ (overstretched, superficial) · ลดข้อผิดไวยากรณ์เล็กน้อยและใช้ประโยคซับซ้อนหลากหลายขึ้น`,
      },
      {
        band: 8,
        text: `Although unpaid community work can benefit both students and society, I believe it is better to encourage it than to make it compulsory for every degree.

Supporters of the requirement have a reasonable point. Students who spend a few hours each week helping at a food bank or teaching younger pupils often develop practical skills that lectures cannot provide, such as teamwork, communication and the ability to cope with unexpected problems. Such experience also exposes young people from comfortable backgrounds to difficulties that they might otherwise never meet, which can make them more thoughtful future professionals. Moreover, communities gain a large pool of energetic volunteers at no cost.

Nevertheless, making the work compulsory raises serious problems. First, many students already struggle to balance study with part-time jobs, and an extra obligation could leave them exhausted or push their grades down. Those who must work to pay their rent would be especially disadvantaged, as they cannot afford to give up paid hours. Second, volunteering loses much of its value when it is forced. A student who attends only to collect a certificate is unlikely to treat vulnerable people with care, and charities may find that supervising reluctant participants costs more effort than it saves.

A better solution would be for universities to reward voluntary participation, for example by offering course credit, flexible deadlines or a mention on the final transcript. This would motivate students without penalising those with heavy commitments.

In conclusion, while community work has clear benefits, I only partly agree with the proposal. It should be strongly encouraged and supported rather than imposed on every student.`,
        notesTh: `TR: จุดยืนชัดเจนตั้งแต่ประโยคแรกและสม่ำเสมอ พิจารณาทั้งสองด้านอย่างยุติธรรม แต่ละประเด็นถูกขยายด้วยเหตุผลและผลที่ตามมา (เช่น นักเรียนที่ต้องทำงานหาเงินเสียเปรียบ) และเสนอทางออกเชิงปฏิบัติ · CC: ลำดับความคิดไหลเป็นเหตุเป็นผล ใช้ Nevertheless, First/Second, Moreover อย่างเป็นธรรมชาติ ประโยคแรกของแต่ละย่อหน้าบอกประเด็นชัด มีการอ้างถึงกลับ (This would motivate...) · LR: ใช้คำหลากหลายและแม่นยำ (compulsory, disadvantaged, reluctant participants, penalising, commitments) มี collocation ธรรมชาติ · GRA: ประโยคซับซ้อนหลายแบบ (relative clause, participle, conditional, passive) ถูกต้องเกือบทั้งหมด. ถ้าจะให้ถึง 9: ใส่ตัวอย่างเฉพาะเจาะจงจากประสบการณ์หรือความรู้เพิ่มหนึ่งจุด และลดการใช้โครงสร้างสำเร็จรูปบางส่วน`,
      },
    ],
  },
};
