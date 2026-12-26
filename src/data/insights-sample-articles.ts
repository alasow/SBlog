import type { BlogPublicPost } from "@/lib/server/blogPublic";

const insightsSampleArticles: BlogPublicPost[] = [
  {
    id: "insights-sample-active-recall",
    title: "Study Smarter at University: A Practical Guide to Active Recall",
    slug: "study-smarter-active-recall-university",
    category: "Education",
    summary: "A research-informed, manageable routine for remembering more without turning every evening into a marathon study session.",
    coverImageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=85",
    authorName: "Sarmad Learning Team",
    createdAt: "2025-05-12T09:00:00.000Z",
    updatedAt: "2025-05-12T09:00:00.000Z",
    publishedAt: "2025-05-12T09:00:00.000Z",
    content: `University courses move quickly. A lecture can introduce a dozen new ideas, then the next class assumes you still remember the first ones. The answer is not simply to spend more hours rereading. It is to make your study time ask more of your memory.

## Replace rereading with retrieval

Active recall means closing the notes and trying to bring an idea back from memory. That effort reveals what is secure and what still needs work. Start with a small prompt after class: *What were the three important ideas, and how would I explain each without looking?*

![Students reviewing notes together in a university study space](https://images.unsplash.com/photo-1529390079861-591de354faf5?auto=format&fit=crop&w=1200&q=80)

The first attempt may feel slower than highlighting a page. That is useful feedback, not failure. Check the source, correct your explanation, and try again later.

## A simple weekly rhythm

1. **After class:** write three questions while the material is still fresh.
2. **The next day:** answer them from memory before opening your notes.
3. **At the weekend:** mix questions from earlier weeks with the newest material.
4. **Before an assessment:** explain the ideas aloud, then work through a new example.

| Study action | What it practices | A useful check |
| --- | --- | --- |
| Closed-note questions | Recall | Can I explain it in my own words? |
| Worked problems | Application | Can I solve a new version? |
| Mixed-topic review | Choosing a method | Can I tell which idea applies? |

> The best revision session is not the one that feels easiest. It is the one that shows you what to do next.

## Make it sustainable

Use short sessions that fit your schedule. Ten focused minutes with three well-made questions can be more useful than an hour of distracted rereading. For difficult topics, create one question for each concept and add a brief answer key so you can correct yourself.
  
  \`\`\`text
Prompt: Why does a plant need light?
Try: Explain the role of light without looking at your notes.
Check: Compare your explanation with the lesson, then refine it.
  \`\`\`

Active recall works best alongside sleep, breaks, and asking for help when a concept remains unclear. Treat each study check as information about your learning, not a score of your ability.

## Try this today

Choose one idea from your latest lecture. Write a question that would require an explanation, answer it from memory, and note the one part you want to revisit. That small loop is a strong start.`
  },
  {
    id: "insights-sample-ml-project",
    title: "A First Machine Learning Project Should Be Small, Clear, and Testable",
    slug: "first-machine-learning-project-small-clear-testable",
    category: "Technology",
    summary: "Build a complete beginner project by asking one answerable question, keeping a clean baseline, and explaining what the model cannot tell you.",
    coverImageUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=85",
    authorName: "Sarmad Technology Desk",
    createdAt: "2025-05-08T09:00:00.000Z",
    updatedAt: "2025-05-08T09:00:00.000Z",
    publishedAt: "2025-05-08T09:00:00.000Z",
    content: `Machine learning can look mysterious when the first step is a large model and a pile of unfamiliar tools. A better first project is deliberately modest: predict a clearly defined outcome from a small dataset, compare against a simple baseline, and explain where the prediction may be wrong.

## Start with a question, not a model

For example: *Can measurements of a flower help us predict its species?* This question gives the project a target, a set of inputs, and a way to check the answer. Before writing code, inspect the dataset and write down what one row represents.

![A close view of colorful flowers representing a small classification dataset](https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80)

## Establish a baseline first

A baseline is a simple result your model must improve on. If the most common class makes up 60% of the dataset, a model that predicts that class every time can already score 60% accuracy. Beating that number is necessary, but it does not prove the model is fair or useful in every setting.

| Stage | Question | Evidence to keep |
| --- | --- | --- |
| Explore | What is in each row? | Feature names and missing values |
| Split | How will we test fairly? | Train/test split and random seed |
| Baseline | What happens with a simple rule? | Baseline score |
| Model | Does a small model improve it? | Metrics and confusion matrix |

  \`\`\`python
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X_train, X_test, y_train, y_test = train_test_split(
    features, labels, test_size=0.2, random_state=42, stratify=labels
)
model = DecisionTreeClassifier(max_depth=3, random_state=42)
model.fit(X_train, y_train)
print(f"Test accuracy: {model.score(X_test, y_test):.2f}")
  \`\`\`

This example keeps the model small enough to inspect. A held-out test set gives a more honest estimate than evaluating on the same examples used for training.

## Understand the mistakes

Accuracy compresses many outcomes into one number. Look at which classes are confused, how many examples are available, and whether the data represents the people or situations where the model might be used. A strong project report includes limitations, not just a winning metric.

![video:How neural networks learn from examples](https://www.youtube.com/watch?v=aircAruvnKk)

> A useful model is not just one that predicts. It is one whose assumptions, evidence, and failure cases you can explain.

## A clear finish line

Your first project is complete when another student can run it, understand the dataset, reproduce the evaluation, and see what you would improve next. Keep the scope small; clear reasoning is the real achievement.`
  },
  {
    id: "insights-sample-sport-feedback",
    title: "The Student-Athlete Advantage: Turning Practice into a Feedback Loop",
    slug: "student-athlete-practice-feedback-loop",
    category: "Sport & Wellbeing",
    summary: "The habits behind steady athletic improvement can also help students make progress in coursework, teamwork, and technical practice.",
    coverImageUrl: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1400&q=85",
    authorName: "Sarmad Sport & Wellbeing",
    createdAt: "2025-05-03T09:00:00.000Z",
    updatedAt: "2025-05-03T09:00:00.000Z",
    publishedAt: "2025-05-03T09:00:00.000Z",
    content: `A training session is not only a repetition of movement. It is a cycle: set an intention, try the skill, notice what happened, and choose one adjustment. Students can use the same cycle when learning a difficult concept or building a technical skill.

## Practice with one focus

“Get better at the course” is too broad to guide today’s work. Replace it with a small target: *explain one concept without notes*, *complete three problems while showing each step*, or *give one teammate a specific piece of feedback*.

![A runner training on a track in daylight](https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=80)

After the attempt, record one observation. Keep it factual: “I lost track of units in the last two questions” is more actionable than “I’m bad at physics.”

## Use the loop

1. **Set:** choose one behavior you can observe.
2. **Try:** work for a short, defined period.
3. **Notice:** name what worked and where you got stuck.
4. **Adjust:** make one change for the next attempt.

| Practice note | Example |
| --- | --- |
| Target | Keep a steady pace through the final interval |
| Observation | The last interval started too quickly |
| Next adjustment | Reduce the opening pace and check at halfway |

> Progress is easier to see when the next step is small enough to practice and clear enough to notice.

## Recovery is part of the plan

Students balancing classes and sport need routines that include rest. Breaks, hydration, sleep, and asking a coach or instructor for support are part of sustainable performance. More effort is not always the right adjustment; sometimes better recovery is.

The same idea applies to study: alternate focused work with a real pause, and ask for feedback before a small misunderstanding becomes a large one.

## Bring it back to learning

At the end of your next practice or study session, write one sentence: *Next time, I will…* Make the action specific and kind to your future self. Repeated small adjustments add up to skill, confidence, and better teamwork.`
  },
  {
    id: "insights-sample-accessible-digital-classroom",
    title: "Designing a More Accessible Digital Classroom for Every Learner",
    slug: "designing-accessible-digital-classroom-every-learner",
    category: "Teaching Practice",
    summary: "A practical checklist for making online course materials easier to navigate, understand, and use across devices and learning needs.",
    coverImageUrl: "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1400&q=85",
    authorName: "Sarmad Teaching Practice",
    createdAt: "2025-04-28T09:00:00.000Z",
    updatedAt: "2025-04-28T09:00:00.000Z",
    publishedAt: "2025-04-28T09:00:00.000Z",
    content: `A digital classroom works best when students can spend their attention on the subject, not on figuring out where the lesson begins or how to open a resource. Accessibility is a foundation for that clarity. It helps learners using keyboards, screen readers, captions, mobile devices, or a slower connection—and often makes the course easier for everyone.

## Make the learning path predictable

Use consistent names for units and activities. Put the objective first, then the explanation, example, and practice. When a file is important, say what it is and what students should do with it instead of posting an unexplained attachment.

![A teacher supporting students in a bright classroom](https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80)

## A short accessibility pass

- Use headings in order so learners can scan and navigate the page.
- Add meaningful alternative text to images that teach something.
- Caption recorded explanations and provide a text summary.
- Keep link labels descriptive, such as “Download the lab worksheet.”
- Check color contrast and never use color as the only signal.
- Test the activity with a keyboard and on a narrow screen.

## Offer more than one way in

A short written overview beside a video lets students preview the idea, review it later, or follow along when audio is unavailable. A worked example can make an abstract explanation concrete. A quick practice question gives students a low-pressure way to check understanding.

| Resource | Helpful companion |
| --- | --- |
| Lecture video | Captions, transcript, and key-term summary |
| Diagram | Text description and labeled version |
| Assignment | Clear criteria, due date, and submission steps |
| Interactive task | Keyboard access and a non-interactive alternative |

> Accessibility is not a special version of teaching. It is thoughtful teaching made easier to reach.

## Invite feedback and improve

Ask students where they lose time or encounter barriers. Review the answers, make one improvement, and tell learners what changed. Small, visible fixes build trust and make the course better with every offering.

An accessible course is never finished once and for all. It is a habit of checking, listening, and making the next step clearer.`
  }
];

export default insightsSampleArticles;
