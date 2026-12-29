/* Free teacher courses. To edit a lesson, change the text here.
   Lesson text: a blank line starts a new block; lines starting "- " are bullets; "## " is a heading.
   Quiz: the FIRST option is the correct one (options are shuffled on screen). */
const COURSES = [
{ id: 'ai-for-teachers', icon: '🤖', title: 'AI for Teachers', blurb: 'Save preparation time with AI, and use it safely.',
lessons: [
['What AI can and cannot do', `AI assistants such as ChatGPT, Gemini and Claude write text in reply to your instructions. Think of one as a quick assistant who has read a lot but has never met your students.

## Good uses
- Drafting lesson plans, worksheets and quiz questions
- Explaining one idea in simpler words or with a new example
- Turning your rough notes into a message to parents

## Be careful
AI can state wrong facts, make calculation mistakes and invent references, all in a confident voice. Check everything before it reaches a child.

## Try this
Ask an AI tool to explain a topic you know very well. Look for anything wrong or unclear.`],
['Writing a clear request', `A vague request gets a vague answer. Tell the tool four things:
- Who: the class, age and level
- What: the topic and what students should be able to do
- How: length, language, difficulty and format
- Limits: what you have (board only, 35 minutes, 40 students)

## Example
"I teach Class 4 in Lahore. Make a 35-minute lesson on equivalent fractions. I have only a board and paper. Students should be able to show two equal fractions with a drawing. Use simple English."

If the answer is not right, reply with what to change: "Make the examples about rotis and sharing food."`],
['Worksheets and questions', `Ask for questions at three levels so every child has something to do:
- Recall: remember a fact or rule
- Apply: use it in a familiar problem
- Think: explain why, or use it in a new situation

Ask for the answer key separately, then solve the questions yourself. Remove any that are confusing, have two answers or go beyond your syllabus.

## Try this
Make a ten-question worksheet for your next topic: four recall, four apply, two think.`],
['Privacy and honesty', `## Protect children
Never type a child's full name, photo, phone number, address, marks linked to a name, or family matters into an AI tool. Write "Student A" instead.

## Stay responsible
You are the teacher. Check facts, language and examples, and make sure they suit your students' age and culture. Do not send parents a report about their child that you have not read and agreed with.

## Teach students too
Be open about when AI is allowed. Ask students to explain their answers aloud, so that you can see what they understand.`]],
quiz: [
['What should you do with a worksheet an AI tool wrote?', ['Solve and check it before using it', 'Print it straight away', 'Trust it if it sounds confident', 'Check only the spelling']],
['Which request will give the most useful answer?', ['A 30-minute Class 3 lesson on nouns, board only', 'Make a lesson', 'Teach nouns', 'Write something about English']],
['What should you never type into an AI tool?', ["A child's name with their marks and address", 'A lesson topic', 'The class level', 'The length of your lesson']],
['AI tools can sometimes...', ['Invent facts and references', 'Know each of your students', 'Guarantee correct maths', 'Replace your judgement']],
['The answer is too hard for your class. What is best?', ['Reply saying what to change and for which age', 'Give up', 'Use it anyway', 'Ask the students to search for it']]] },

{ id: 'classroom-management', icon: '🧑‍🏫', title: 'Classroom Management', blurb: 'A calm, safe class where children can learn.',
lessons: [
['Start with routines', `Children behave better when they know what happens next. Teach routines the way you teach a lesson.
- Entering the room and starting a short task
- Asking for help
- Handing out and collecting books
- Packing up

Show the routine, let the class practise it, and praise it when done well. After holidays, practise again.

## Try this
Choose the one moment of your day that is noisiest. Write three clear steps for it and practise them for a week.`],
['Few rules, said positively', `Three to five rules are enough. Say what to do, not only what to avoid.
- "Walk inside" instead of "Don't run"
- "One voice at a time" instead of "No shouting"

Make the rules with your class and explain why each one matters. Follow them yourself: a teacher who listens teaches listening.`],
['Notice good behaviour', `Attention is powerful. If only noise gets your attention, children learn to make noise.

Praise the action, not the child: "Sana, you waited for your turn" is more useful than "Good girl". Praise effort and improvement, so that struggling students can earn it too.

Use a quiet signal, such as a raised hand, to get attention instead of raising your voice.`],
['When there is a problem', `Stay calm and start small:
- Move closer or make eye contact
- Remind the whole class of the rule
- Speak to the child quietly and privately
- Talk later about what happened and what to do next time

Never hit, humiliate, mock or threaten a child. It causes harm, and corporal punishment is against school rules and the law in Pakistan in many settings.

If a child's behaviour changes suddenly, or you are worried about their safety, tell the school head or another responsible adult.`]],
quiz: [
['How should a new routine be introduced?', ['Show it, practise it and praise it', 'Announce it once', 'Wait until someone gets it wrong', 'Write it on the wall only']],
['Which rule is stated best?', ['One voice at a time', "Don't ever talk", 'No bad behaviour', 'Stop being noisy']],
['Which praise helps most?', ['You checked your work carefully', 'Good boy', 'You are the best', 'Clever']],
['A child is disturbing others. What do you try first?', ['A quiet, small step such as moving closer', 'Shouting', 'Making them stand in front of everyone', 'Ignoring it all term']],
['A child suddenly becomes withdrawn and fearful. You should...', ['Tell a responsible adult at the school', 'Assume it will pass', 'Scold them', 'Discuss it in front of the class']]] },

{ id: 'concept-first', icon: '💡', title: 'Concept-First Lesson Planning', blurb: 'Plan lessons that children understand, not just memorise.',
lessons: [
['One clear goal', `Before choosing activities, finish this sentence: "By the end, students can..."

Use something you can see or hear: explain, draw, sort, solve, compare. "Understand fractions" is hard to check. "Draw two fractions that are equal" is easy to check.

One or two goals for one lesson are enough.`],
['From object to picture to symbol', `Children often learn an idea more securely in three steps:
- Object: handle real things, such as beads, stones or paper strips
- Picture: draw what they did
- Symbol: write the numbers or words

For addition, first join two groups of pebbles, then draw the groups, then write 3 + 2 = 5. Older students also gain from real examples before formulas.`],
['A simple lesson shape', `For a 35-minute lesson:
- 5 minutes: recall what they already know
- 10 minutes: show the new idea and think aloud
- 10 minutes: practise together or in pairs
- 7 minutes: students try alone
- 3 minutes: a quick check

Adjust the times to your class. The aim is that students do the thinking, not only watch.`],
['Check understanding', `Do not ask only "Do you understand?" Most children say yes.
- Ask "How do you know?"
- Ask a student to explain it to a partner
- Give one exit question on a slip of paper
- Give an example with a mistake and ask them to find it

Sort the slips into "got it", "nearly" and "not yet", and start the next lesson from there.`]],
quiz: [
['Which is the clearest lesson goal?', ['Students can draw two equal fractions', 'Students will know fractions', 'Finish page 24', 'Teach the chapter']],
['What is a good order for a new number idea?', ['Object, picture, symbol', 'Symbol, test, object', 'Test, symbol, picture', 'Copying, then homework']],
['Which question shows understanding best?', ['How do you know?', 'Do you understand?', 'Is it clear?', 'Have you copied it?']],
['In a good lesson, students mostly...', ['Think and practise', 'Copy silently', 'Watch the teacher', 'Wait for answers']],
['Many exit slips show "not yet". What next?', ['Teach it again in a different way', 'Move to the next chapter', 'Give a harder test', 'Blame the class']]] },

{ id: 'online-home-tutoring', icon: '🏠', title: 'Online and Home Tutoring', blurb: 'Run good sessions and earn parents’ trust.',
lessons: [
['The first session', `Before teaching, find out:
- What the parent hopes will improve
- What the student finds hard, in their own words
- The school syllabus and coming tests

Give a short, friendly check of the basics. Then agree on days, timing, fee, payment date and what happens if a session is missed. Send it in a message so everyone has the same record.`],
['A good session', `- Start by recalling the last lesson
- Work on one main goal
- Let the student solve and explain while you guide
- End with what was learned and a small task

Do not do the homework for the student. Ask a question or give a hint, then wait.

## Online
Test your sound and camera first. Use a shared screen or a paper under the camera, and ask the student to respond every few minutes.`],
['Keeping parents informed', `Send a short note every week or two:
- One thing that improved
- One thing still difficult
- What you will do next
- One simple thing the family can do

Be honest and kind. Do not promise a particular grade. Promise your preparation and regular feedback.`],
['Safety and professional conduct', `These protect both the child and you.
- Teach at home only where a parent or trusted adult is nearby, in an open room
- Online, keep a parent informed of the timing and let them join or look in
- Message the parent, not the child privately
- Do not take or share photos of the child without the parent's permission
- Never use physical punishment or hurtful words

Arrive on time, dress professionally and give notice if you cannot come.`]],
quiz: [
['What should be agreed in the first week?', ['Timing, fee and missed-session rules', 'Only the fee', 'A guaranteed grade', 'Nothing until later']],
['A student is stuck on homework. You should...', ['Give a hint and let them try', 'Write the answer for them', 'Tell them to skip it', 'Scold them']],
['Who should tuition messages go to?', ['The parent', 'The child privately', "The child's friends", 'A public group']],
['A good progress note includes...', ['An improvement, a difficulty and the next step', 'Only complaints', 'A promise of top marks', 'Comparison with other students']],
['Where should a home session take place?', ['In an open room with an adult nearby', 'Behind a closed door', 'Anywhere with no adult at home', 'At a place the parent does not know']]] },
];
