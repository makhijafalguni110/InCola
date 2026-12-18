// Scenario-based lifestyle questions. Ask what people would DO, not what they "are",
// to reduce social-desirability bias. Each option's `value` is a position (0..3) on the
// dimension's scale: 0 = lowLabel end, 3 = highLabel end. Options are listed low -> high;
// the UI should shuffle display order per user so position doesn't bias answers.

export type Dimension = 'sleep'|'cleanliness'|'guests'|'noise'|'smoking'|'drinking'|'food'|'sharing'|'wfh'|'pets'|'conflict'|'bills';
export type Option = { id: string; label: string; value: number }; // value 0..3 on the dimension's scale
export type Question = { id: string; dimension: Dimension; scenario: string; options: Option[]; lowLabel: string; highLabel: string };

export const QUESTIONS: Question[] = [
  {
    id: 'q1', dimension: 'sleep',
    scenario: "It's Tuesday, 11:30pm. What's usually happening in your room?",
    lowLabel: 'Early sleeper', highLabel: 'Night owl',
    options: [
      { id: 'q1a', label: 'Lights off, I am asleep or nearly', value: 0 },
      { id: 'q1b', label: 'Winding down, asleep by midnight', value: 1 },
      { id: 'q1c', label: 'Still up, asleep around 1 to 2am', value: 2 },
      { id: 'q1d', label: 'The day is just getting going for me', value: 3 },
    ],
  },
  {
    id: 'q2', dimension: 'cleanliness',
    scenario: "Sunday evening. The kitchen has a few used plates and the floor needs a sweep. What do you do?",
    lowLabel: 'Relaxed', highLabel: 'Very tidy',
    options: [
      { id: 'q2a', label: 'Leave it, it can wait a day or two', value: 0 },
      { id: 'q2b', label: 'Clean it before the weekend ends', value: 1 },
      { id: 'q2c', label: 'Clean it today, I like it sorted', value: 2 },
      { id: 'q2d', label: 'It would never get this far, I clean every day', value: 3 },
    ],
  },
  {
    id: 'q3', dimension: 'guests',
    scenario: "It's Friday 11pm. What's happening in your flat?",
    lowLabel: 'Quiet home', highLabel: 'Open house',
    options: [
      { id: 'q3a', label: 'Just us, a quiet night in', value: 0 },
      { id: 'q3b', label: 'One or two close friends over', value: 1 },
      { id: 'q3c', label: 'A small get-together, maybe 4 to 6 people', value: 2 },
      { id: 'q3d', label: 'Friends drop by often, the more the better', value: 3 },
    ],
  },
  {
    id: 'q4', dimension: 'noise',
    scenario: "It's 9pm on a weekday. You want to unwind. What does that sound like?",
    lowLabel: 'Quiet', highLabel: 'Lively',
    options: [
      { id: 'q4a', label: 'Silence, or very soft sound with earphones', value: 0 },
      { id: 'q4b', label: 'Low music or a show at a gentle volume', value: 1 },
      { id: 'q4c', label: 'Music or a show on the speaker, normal volume', value: 2 },
      { id: 'q4d', label: 'Loud music, games or video calls with friends', value: 3 },
    ],
  },
  {
    id: 'q5', dimension: 'smoking',
    scenario: "A flatmate's friend lights a cigarette on the balcony of your flat. How does that sit with you?",
    lowLabel: 'Smoke-free', highLabel: 'Fine with smoking',
    options: [
      { id: 'q5a', label: 'I would rather no smoking anywhere in the flat', value: 0 },
      { id: 'q5b', label: 'Fine outside the flat, not on the balcony', value: 1 },
      { id: 'q5c', label: 'Balcony is okay if it stays there', value: 2 },
      { id: 'q5d', label: 'No issue, I might join them', value: 3 },
    ],
  },
  {
    id: 'q6', dimension: 'drinking',
    scenario: "Saturday night, a flatmate brings home drinks for a few friends. What is your take?",
    lowLabel: 'Alcohol-free home', highLabel: 'Comfortable with it',
    options: [
      { id: 'q6a', label: 'I would prefer no alcohol in the flat', value: 0 },
      { id: 'q6b', label: 'Okay now and then, if it stays low-key', value: 1 },
      { id: 'q6c', label: 'Fine on weekends, with some notice', value: 2 },
      { id: 'q6d', label: 'Completely fine, happy to join', value: 3 },
    ],
  },
  {
    id: 'q7', dimension: 'food',
    scenario: "Dinner time. A flatmate is cooking egg curry in the shared kitchen. How do you feel?",
    lowLabel: 'Strict veg kitchen', highLabel: 'Anything goes',
    options: [
      { id: 'q7a', label: 'I need a fully vegetarian kitchen', value: 0 },
      { id: 'q7b', label: 'Veg kitchen, non-veg only outside the flat', value: 1 },
      { id: 'q7c', label: 'Okay with separate utensils and care', value: 2 },
      { id: 'q7d', label: 'No problem, everyone cooks what they like', value: 3 },
    ],
  },
  {
    id: 'q8', dimension: 'sharing',
    scenario: "You run out of milk and spot your flatmate's packet in the fridge. What do you do?",
    lowLabel: 'Keep separate', highLabel: 'Share freely',
    options: [
      { id: 'q8a', label: 'Never touch it, I buy my own', value: 0 },
      { id: 'q8b', label: 'Ask first, and replace it', value: 1 },
      { id: 'q8c', label: 'Use a little and tell them later', value: 2 },
      { id: 'q8d', label: 'Just use it, we share everyday things', value: 3 },
    ],
  },
  {
    id: 'q9', dimension: 'wfh',
    scenario: "It's a Wednesday at 11am. Where are you most likely to be?",
    lowLabel: 'Out most of the day', highLabel: 'Home all day',
    options: [
      { id: 'q9a', label: 'Out at college or office, home by evening', value: 0 },
      { id: 'q9b', label: 'Home one or two days a week', value: 1 },
      { id: 'q9c', label: 'Home most days, with some calls', value: 2 },
      { id: 'q9d', label: 'Home every day, working or studying in my room', value: 3 },
    ],
  },
  {
    id: 'q10', dimension: 'pets',
    scenario: "A flatmate says they want to adopt a puppy. What is your first reaction?",
    lowLabel: 'No pets', highLabel: 'Love pets',
    options: [
      { id: 'q10a', label: 'I would prefer no pets in the flat', value: 0 },
      { id: 'q10b', label: 'Maybe a small caged pet or fish, not a dog or cat', value: 1 },
      { id: 'q10c', label: 'Okay if they handle the cleaning and noise', value: 2 },
      { id: 'q10d', label: 'Great, I would help look after it', value: 3 },
    ],
  },
  {
    id: 'q11', dimension: 'conflict',
    scenario: "Your flatmate has left wet towels on the shared sofa for the third time. What do you do?",
    lowLabel: 'Let it go', highLabel: 'Talk it out',
    options: [
      { id: 'q11a', label: 'Let it go, it is not worth a fuss', value: 0 },
      { id: 'q11b', label: 'Drop a hint or leave a light note', value: 1 },
      { id: 'q11c', label: 'Mention it politely when we next meet', value: 2 },
      { id: 'q11d', label: 'Sit down together and agree on a rule', value: 3 },
    ],
  },
  {
    id: 'q12', dimension: 'bills',
    scenario: "The electricity bill is higher than usual this month. How should it be split?",
    lowLabel: 'Split evenly', highLabel: 'Split by use',
    options: [
      { id: 'q12a', label: 'Equal shares, keep it simple', value: 0 },
      { id: 'q12b', label: 'Equal, unless someone clearly used much more', value: 1 },
      { id: 'q12c', label: 'Based on who has the AC or heavy appliances', value: 2 },
      { id: 'q12d', label: 'Track each room with a sub-meter and split exactly', value: 3 },
    ],
  },
];
