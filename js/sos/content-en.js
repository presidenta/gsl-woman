/* «СКОРАЯ ПОМОЩЬ ДЛЯ ПАРЫ» на английском (владелец 30.12.2026: «попереводи там, где остался непереведённый язык») —
   перевод content-ru.js раздел в раздел (проверка — tests/sos.test.js). Партнёр — по части приложения: {he}, {him}, {his}. */

import { valyaevaEn } from './valyaeva-en.js';
const ALARM = true;

const groups = (side) => [
  {
    alarm: ALARM,
    title: 'If it hits hard — call for help',
    calm: '— call for help',
    by: 'A selection by the GSL training — based on the principles of psychological first aid (WHO: “look, listen, link”)',
    lead: 'When there is a storm inside, the app can suggest a step. But a living voice near you calms best of all. The first rule of first aid is not to stay alone with this.',
    list: 'ol',
    entries: [
      { text: 'Call someone you trust.', note: 'A friend, a sister, a brother, your mother or father if things are warm between you, a mentor. You can say it straight: “I feel very bad right now. Stay on the line with me for ten minutes.” Asking for help is strength, not weakness.' },
      { text: 'If it hits again and again — a psychologist or a psychotherapist.', note: 'When quarrels go round in circles, sleep has gone, anxiety has held you for weeks, thoughts like “why live” come — this is work for a specialist. A family psychologist helps the couple, a personal one helps you. One doesn’t get in the way of the other.' },
      { text: 'If there is danger to life or health — emergency services at once.', note: '112 is the international emergency number: it works in Europe and in many countries of the world, from a mobile phone often even without a SIM card and without credit. 911 is for the USA, Canada and many countries of the Americas. If you don’t know the local number, dial 112: in many countries it will redirect you to the emergency services.' },
      { text: 'Free support lines in any country.', note: 'findahelpline.com is an international directory of free psychological and crisis support lines: choose a country and a language, and the site will show a phone number, a chat or text messaging. Many lines work round the clock and anonymously.' },
      { text: 'Thoughts of harming yourself or someone else are a reason to call right now.', note: 'A support line, an ambulance or someone close to you. Such thoughts come to strong people in a weak moment. They are dealt with together, not alone.' },
    ],
  },
  {
    alarm: ALARM,
    title: 'Panic attacks. What to do? First aid',
    calm: 'What to do?',
    by: 'A selection by the GSL training — based on clinical guidelines on panic disorder and on cognitive behavioural therapy',
    lead: 'A panic attack is a sudden wave of strong fear: your heart pounds, you can’t get enough air, your head spins, it seems that you are about to die, go mad or lose control. The peak comes within a few minutes, and usually it all passes in 10–30 minutes. At that moment the body sets off a “fire” alarm although there is no fire. It is very frightening — and yet the attack itself is not dangerous to life.',
    sections: [
      {
        title: 'First check: is it really panic',
        unit: null, list: 'ul',
        entries: [
          { text: 'Call an ambulance (112 or the local ambulance number) if: this is the first attack in your life; a pressing pain in the chest spreads to the arm, jaw, back; there is loss of consciousness; there is heart disease, asthma, diabetes; the person is over 40 and nothing like this has happened before.', note: 'A heart attack, asthma and low blood sugar look like panic. First a doctor rules out what is dangerous — then we speak of panic.' },
          { text: 'If a doctor has already said “these are panic attacks” and this attack is like the earlier ones, follow the steps below.' },
        ],
      },
      {
        title: 'For an adult: helping yourself right now',
        unit: null, list: 'ol',
        entries: [
          { text: 'Name what is happening, aloud or to yourself.', note: '“This is a panic attack. I’m scared, but I’m safe. It will pass in a few minutes.” When fear is named, it loses half its strength.' },
          { text: 'Breathe with a long breath out.', note: 'Breathe in through your nose for a count of 4 — breathe out through your mouth for a count of 6–8, as if you were blowing on hot tea. A long breath out switches on the “brake” of the nervous system. You can do a “double breath in”: breathe in, one more small breath in on top — and a long slow breath out. You don’t need a bag at your face, that advice is out of date.' },
          { text: 'Ground yourself: 5–4–3–2–1.', note: 'Name 5 things you can see, 4 you can touch, 3 sounds, 2 smells, 1 taste. This brings your attention back from the fear into the room.' },
          { text: 'Cold and support.', note: 'Cold water on your face and wrists, an ice cube in your palm, a cool bottle at your neck. Put your feet on the floor and press hard, clench and unclench your fists.' },
          { text: 'Stay where you are if the place is safe.', note: 'You want very badly to run away. But when you wait out the wave where you are, the brain remembers: “I got through it, nothing terrible happened.” That is how attacks grow weaker with time.' },
          { text: 'Afterwards — gently.', note: 'A glass of water, a warm drink, rest. Praise yourself for having got through it. On such days it is better to leave out coffee, energy drinks and alcohol — they stir up anxiety.' },
        ],
      },
      {
        title: 'For an adult: how to help someone who is having an attack',
        unit: null, list: 'ol',
        entries: [
          { text: 'Be near and stay calm yourself.', note: 'Your even voice and slow breathing are passed on. Speak quietly, in short phrases.' },
          { text: 'Say the main thing.', note: '“I’m here. This is a panic attack. You are safe. It will pass.” Repeat it as many times as needed.' },
          { text: 'Breathe together.', note: '“Breathe with me: in — one, two, three, four… out — slowly, for a long time…” You can put {his} palm on your belly or chest so that {he} feels your rhythm.' },
          { text: 'Ask what helps.', note: '“Do you want me to hug you or just be near? Go out into the air? Some water?” One person needs a hug, another needs space.' },
          { text: 'What not to say.', note: '“Calm down”, “pull yourself together”, “you’re imagining it”, “it’s nothing”. The person is ashamed as it is — these words add shame. Better: “I can see how frightened you are. I’m with you.”' },
          { text: 'Don’t leave until it lets go.', note: 'And if the symptoms are not like the earlier ones or there is chest pain, call an ambulance: 112 or the local number.' },
        ],
      },
      {
        title: 'Children: how to recognise a panic attack in a child',
        unit: null, list: 'ul',
        entries: [
          { text: 'A small child often can’t name fear in words. They say: “my tummy hurts”, “my heart hurts”, “I can’t breathe”, cry, cling to their mother, tremble, turn pale or red, want to run away.' },
          { text: 'A teenager may be ashamed and hide it: “leave me alone, everything’s fine”, runs off to the toilet, refuses to go to school or to the club where it happened.' },
          { text: 'A child’s first attack like this always means a visit to the paediatrician: the doctor will rule out asthma, the heart, blood sugar, the thyroid.' },
        ],
      },
      {
        title: 'Children: what to do during an attack',
        unit: null, list: 'ol',
        entries: [
          { text: 'First put the mask on yourself.', note: `One slow breath out for yourself. A child “reads” an adult’s body faster than words: a calm ${side === 'man' ? 'dad' : 'mum'} is already half the help.` },
          { text: 'Get down to the level of their eyes.', note: 'A quiet voice, a soft face. “I’m here. You are very frightened. It will pass, I’m holding you.”' },
          { text: 'Breathing as a game.', note: 'For little ones: “smell the flower — blow out the candle” (breathe in through the nose, a long breath out through the mouth), “blow up a balloon in your tummy”, “blow on a dandelion”. For older ones, counting “4 in — 6 out” together with you.' },
          { text: 'The game “Find it with your eyes”.', note: '“Find five blue things… four round ones… three soft ones…” Attention moves away from the fear into the room.' },
          { text: 'Body and warmth.', note: 'A hug if they want one. A favourite toy, a blanket, cool water to wash their face, a sip of water. Some feel better when they are held tight, others when someone simply holds their hand.' },
          { text: 'What not to do.', note: 'Shame them (“you’re a big boy”, “boys don’t cry”), frighten them, shout, distract them with promises (“we’ll buy a toy, just stop”). And most important of all — don’t walk away.' },
        ],
      },
      {
        title: 'Children: after an attack',
        unit: null, list: 'ul',
        entries: [
          { text: 'When it has all passed, talk calmly: “What did you feel? Where in your body was the fear? What was it like?” You can draw the fear — and then add a funny hat to it or tear the drawing up.' },
          { text: 'Explain it simply: “It was like a false fire alarm in the body. The body got frightened although there was no danger. Now we know how to switch it off.”' },
          { text: 'Practise “flower — candle” breathing at a calm time, in the evenings, as a game. Then in a hard minute the skill is already there.' },
          { text: 'Tell the teacher or carer how to help the child — without details in front of other children.' },
          { text: 'See a child psychologist if the attacks repeat, if the child begins to avoid school, places, people, sleeps badly, complains of tummy ache before nursery or school. This is treated well, especially early on.' },
        ],
      },
      {
        title: 'When attacks repeat — see a specialist',
        unit: null, list: 'ul',
        entries: [
          { text: 'If the attacks come back, you are afraid of the next one and begin to avoid places (the metro, shops, the road), this is panic disorder. It can be treated.' },
          { text: 'The best studied method is cognitive behavioural therapy (CBT): in a few months a person learns not to fear the sensations themselves, and the attacks go away. Medicines, if they are needed, are prescribed only by a psychiatrist or a medical psychotherapist.' },
          { text: 'What helps: sleep, movement every day, less caffeine and alcohol, breathing with a long breath out for 5 minutes every day — as training, not only when in trouble.' },
        ],
      },
    ],
  },
  {
    title: 'I’m not myself right now: first the body, then words',
    by: 'A selection by the GSL training — based on John Gottman’s research on “emotional flooding” and on self-regulation practices',
    lead: 'In strong anger or hurt the pulse shoots up and the brain switches to “fight or flight”. In this state it is physically hard to hear the other person — for you and for {him}. That is why in first aid the body comes first.',
    list: 'ol',
    entries: [
      { text: 'A stop phrase instead of a blow with words.', note: '“I need 20 minutes, I’ll come back and we’ll finish talking.” It has to be “I’ll come back”, so that the pause is care and not punishment. Gottman showed: if the pulse is above 100 beats, it is better to break off the conversation for at least 20 minutes.' },
      { text: 'A glass of water, slowly, in small sips.', note: 'Swallowing and coolness calm the nervous system. It is also a pause before words that people regret later.' },
      { text: 'A breath out longer than the breath in.', note: 'In for 4, out for 6–8. Five or six rounds. Or “a double breath in and a long breath out” 3 times.' },
      { text: 'Cold water on your face and wrists.', note: 'Cold on the face switches on a natural reflex that slows the heart.' },
      { text: 'Move instead of thinking in circles.', note: 'Walk fast, do 20 squats, shake your arms, go out onto the balcony. Anger is energy, it needs a way out through the body and not through words.' },
      { text: 'During the pause don’t rehearse the hurt.', note: 'Thoughts like “and {he} always…”, “and {he} again…” raise the pulse once more. Better music, a shower, a walk, breathing. Come back when the body is calm.' },
      { text: 'Agree on a stop phrase in advance, in peaceful times.', note: 'Have your own word or gesture for “we need a pause”. Then the pause doesn’t look like running away.' },
    ],
  },
  side === 'man' ? null : valyaevaEn,
  {
    title: 'John and Julie Gottman — how to quarrel and stay at peace',
    by: 'Based on the research of John and Julie Gottman (The Gottman Institute, the book “The Seven Principles for Making Marriage Work”) — in our own words',
    lead: 'For decades the Gottmans observed thousands of couples in a laboratory. The main conclusion: happy couples quarrel too. The difference is how they begin the conversation, what they say in an argument and whether they know how to make up.',
    sections: [
      {
        title: 'A soft start — the first three minutes decide everything',
        unit: null, list: 'ul',
        entries: [
          { text: 'The way a conversation began is most likely the way it will end. Begin with yourself, not with an accusation.', note: `Instead of “you’ve dumped everything on me again” — “I’m very tired today, I need your help with ${side === 'man' ? 'the children' : 'dinner'}”. The formula: “I feel… because of… I need…”` },
          { text: 'One topic at a time. Speak about a specific case, not about “always” and “never”.' },
          { text: 'Begin with something warm: “It matters to me that we are good together, so I want to talk…”' },
        ],
      },
      {
        title: 'The four horsemen — and their antidotes',
        unit: null, list: 'ol',
        entries: [
          { text: 'Criticism (“you’re selfish”, “you always…”) → a complaint about an act, and a request.', note: '“I was hurt when you didn’t call. It matters to me to know that you’re running late.”' },
          { text: 'Contempt (mockery, eye-rolling, sarcasm) is the most dangerous horseman → a culture of gratitude.', note: 'Every day notice and name what you value. Contempt grows where unspoken hurts pile up.' },
          { text: 'Defensiveness (“look at yourself!”, “it’s not my fault”) → take your own part on yourself.', note: '“Yes, there is my part in this. I really did forget.” Even a small “my part is here too” puts out the fire.' },
          { text: 'Stonewalling (silence, retreating into the phone, “I don’t care”) → an honest pause.', note: 'Most often there is flooding behind the wall, not indifference. Say: “It’s too much for me right now, let’s do it in 20 minutes” — and come back.' },
        ],
      },
      {
        title: 'Attempts to make up — phrases that stop a quarrel',
        unit: null, list: 'ul',
        entries: [
          { text: 'The Gottmans call them “repair” in the very middle of an argument. Couples whose repair works stay together.' },
          { text: '“Let’s start again, I began the wrong way.”', note: '“I put it too harshly, forgive me.” “You’re right about this.” “It frightens me when we quarrel like this.” “Let’s take a pause.” “I love you even when I’m angry.” “Hug me.”' },
          { text: 'A joke, a smile, a touch are repair too. The main thing is to accept the other’s attempt even if it is clumsy.' },
        ],
      },
      {
        title: 'Five to one',
        unit: null, list: 'ul',
        entries: [
          { text: 'In stable couples, for every hard word or act there are about five warm ones: a smile, a “thank you”, a touch, an interest in each other’s affairs. On good days a “reserve” builds up that holds you on bad ones.' },
        ],
      },
      {
        title: 'After the storm — a conversation that heals',
        unit: null, list: 'ol',
        entries: [
          { text: 'When both are calm (in an hour or the next day), each in turn names their feelings — simply a list: hurt, fear, loneliness, tiredness. Without “because you”.' },
          { text: 'My truth is how I saw the situation. Not “how it really was”: each has their own truth, and both are real.' },
          { text: 'What hurt me so much — perhaps it is an old wound, from childhood or from past relationships.' },
          { text: 'My part in this: tiredness, stored-up hurt, a harsh word. Admit it aloud.' },
          { text: 'What we will do differently next time. One small decision — and hug each other.' },
        ],
      },
    ],
  },
  {
    title: 'Gary Chapman — the love languages and the four seasons of marriage',
    by: 'Based on Gary Chapman’s books “The Five Love Languages” and “The Four Seasons of Marriage” — in our own words. The whole book in our own words is in the “Secret archive”',
    lead: 'For more than forty years Chapman helped couples and came to a simple conclusion: relationships are like the seasons. Winter and autumn come to everyone. But what we think and do decides where our marriage moves — towards spring or towards even greater cold.',
    sections: [
      {
        title: 'The love tank is empty — first aid',
        unit: null, list: 'ul',
        entries: [
          { text: 'Everyone has a “love tank” inside. When it is empty, a person becomes prickly, touchy, cold — and doesn’t understand why. Half of all quarrels are the cry of an empty tank.' },
          { text: 'The “tank check” is Chapman’s question:', note: '“On a scale from 0 to 10, how full is your love tank today?” If it is less than 10: “What can I do this week that matters to you most?” — and do it.' },
          { text: 'Fill the tank this very day — in {his} love language:', sub: [
            'Words — say a specific “thank you” and “I’m proud of you”.',
            'Time — 20 minutes without a phone, eye to eye.',
            'Help with deeds — do what {he} has long been asking for.',
            'A gift — a small “I was thinking of you”: a bar of chocolate, a flower, a note.',
            'Touch — a hug, holding hands, stroking {his} head.',
          ] },
          { text: 'A hint as to what {his} language is: what {he} complains about most often. “We are never alone together” — time. “You only criticise” — words. “Nobody helps me” — help with deeds.' },
        ],
      },
      {
        title: 'I need to talk it out — how not to quarrel',
        unit: null, list: 'ol',
        entries: [
          { text: 'Decide who is speaking now and who is listening. Then swap.' },
          { text: 'The listener is silent for at least five minutes, looks into the other’s eyes, nods. Switch off the phone and the television.' },
          { text: 'Listen not only to the facts but to the feelings: what is {he} going through behind these words?' },
          { text: 'Check whether you have understood correctly — Chapman’s phrases:', note: '“So you’re saying that ________? Have I understood you correctly?” — “It seems to me that you’re upset because ________. Is that so?”' },
          { text: 'Support {him} even if you don’t agree: “Now I understand why it hurts you so much. In your place I would feel the same.”' },
          { text: 'And only then ask: “May I speak now?” A person who has been heard is ready to listen.' },
        ],
      },
      {
        title: 'Hurts have piled up',
        unit: null, list: 'ol',
        entries: [
          { text: 'First — your own mistakes. Chapman suggests beginning not with {his} fault but with an honest list of your own: where you were harsh, cold, where you stayed silent, hurt {him}. This is the hardest and the most freeing.' },
          { text: 'Then — a letter about your pain. Every phrase begins with the words “I felt…” and not “You made me…”. The goal is for {him} to understand, not to plead guilty.' },
          { text: 'Admit your part aloud and ask forgiveness — without hurry, point by point.' },
          { text: 'Forgiveness is a decision, not a feeling. A decision to hold no more grudge and not to bring up the old things in every quarrel. The pain may come to mind — that is normal, it heals gradually.' },
        ],
      },
      {
        title: 'Everything annoys me',
        unit: null, list: 'ol',
        entries: [
          { text: 'Annoyance almost always points to a difference, not a vice: {he} likes spontaneity — you like order, {he} likes quiet at home — you like people and parties.' },
          { text: 'Ask yourself: “Why does this annoy me? What difference between us does it speak of?”' },
          { text: 'Find how this difference is useful to both of you. The quiet one teaches the pause, the quick one teaches movement.' },
          { text: 'Write a list of {his} good qualities — even if it now seems that there are few. Ask the children to help, if you have them. And every day be thankful for one of them — first to yourself, then aloud.' },
          { text: 'One sincere word of praise a week, then two, then every day. Ice melts from words of recognition.' },
        ],
      },
      {
        title: '{He} won’t do anything',
        unit: null, list: 'ul',
        entries: [
          { text: 'You can’t change another person. But you can influence them every day — with words, tone, deeds. Chapman calls this the power of positive influence.' },
          { text: 'The decision begins with you: “I choose to act kindly even when I feel hurt.” Admit your feelings — but don’t let them steer.' },
          { text: 'Speak {his} love language, listen, support {his} dreams, praise {him} for what is good — without the condition “let {him} do it first”. Chapman saw hundreds of couples where one such person melted the winter.' },
          { text: 'This is not about putting up with humiliation. If there is violence and danger, see the last section.' },
        ],
      },
      {
        title: 'What season we are in',
        unit: null, list: 'ul',
        entries: [
          { text: 'Winter — cold, hurt, silence or quarrels. Begin with putting your own mistakes right and with looking for help: a counsellor, a wise friend.' },
          { text: 'Autumn — we are drifting apart, there is anxiety, “something is wrong”. The main medicine is to stop neglecting each other: time for two, talking, shared interests.' },
          { text: 'Spring — hope and new beginnings. Protect it from flashes of irritation.' },
          { text: 'Summer — warmth and closeness. Keep “watering the flower” and sort out hidden conflicts before they sting.' },
          { text: 'The test for finding the season of your marriage is in the book in the “Secret archive”.' },
        ],
      },
    ],
  },
  {
    title: 'A child is angry, shouting, losing control',
    by: 'Based on Gary Chapman and Ross Campbell’s book “The Five Love Languages of Children” — in our own words. The “Anger Ladder” and the whole book are in the “Secret archive”',
    lead: 'A child’s anger is not an enemy. It will come out anyway — in words or in actions, there is no third way. Better in words: then it can be seen and worked with. An adult’s task at this minute is not to win but to remain an adult.',
    list: 'ol',
    link: { href: '#/goals?open=kidsheart', text: 'Read in the book: “Anger and love” and the “Anger Ladder” →' },
    entries: [
      { text: 'First, safety.', note: 'If a child hits, bites, throws things — calmly stop their hand, put away what is dangerous, take the younger ones out. Briefly: “You may be angry. You may not hit.”' },
      { text: 'Don’t shout back.', note: 'Your anger is added to theirs — a child has no protection from it. Your voice is lower and quieter than theirs. To yourself, like Ross Campbell: “Go on, say it in words.”' },
      { text: 'With a child under 4–5 — first the body, then words.', note: 'A small child’s tantrum is overload, not “manipulation”. Get down to eye level, hug them if they let you; if not, sit beside them: “I’m here. I’ll wait.”' },
      { text: 'Name the feeling.', note: '“You are very angry because…” A feeling that has been named becomes smaller, and the child hears that they have been understood.' },
      { text: 'Let them finish.', note: 'Don’t cut them off with “How dare you talk to me like that?!” — otherwise the anger will go inside and come back as passive aggression: “out of spite”, unexplained bad marks, stubbornness.' },
      { text: 'Don’t punish the anger itself. Deeds — yes.', note: 'Angry words meant to wound and a scene made for gain are misbehaviour: kindly but firmly. The anger itself is not.' },
      { text: 'A talk — when both have cooled down.', note: '“I’m not condemning you” → “it’s good that it was with words and not with fists” → one request for next time: “Please don’t call me that. All right?” One step at a time.' },
      { text: 'Fill the love tank.', note: 'Behind frequent outbursts there is often an empty tank. Today, something in the child’s “native language”: a hug, time for the two of you, a warm word.' },
      { text: 'When to see a specialist.', note: 'Outbursts almost every day; a child harms themselves, others or animals; a teenager takes drugs, runs away, talks of death — see a child psychologist or psychiatrist. If there is talk of death — at once (the section “If it hits hard”).' },
    ],
  },
  {
    title: 'I snapped at my child — how to put it right',
    by: 'Based on Gary Chapman and Ross Campbell’s book “The Five Love Languages of Children” and on research about restoring the bond with a child — in our own words',
    lead: 'All parents snap. What wounds a child is not a single outburst but the silence after it — when nobody comes back and explains. An outburst that has been put right even teaches: the child sees how an adult admits a mistake and makes up.',
    list: 'ol',
    link: { href: '#/goals?open=kidsheart', text: 'Read in the book: loving discipline, punishment — what you may and may not do →' },
    entries: [
      { text: 'Stop and breathe out.', note: 'If you need to, go out for a minute: “I need to calm down, I’ll be right back.” A glass of water, a breath out longer than the breath in.' },
      { text: 'Come back — today, not tomorrow.', note: 'Sit down beside them, at eye level.' },
      { text: 'Apologise simply, without “but”.', note: '“I shouted at you. It was wrong. Forgive me.” Without excuses like “but it’s all because of you”. The authors advise: if you broke into shouting, apologise even if the anger was fair.' },
      { text: 'Say that the shouting is not their fault.', note: '“There was a mistake — and we’ll talk about it. But I shouted because I was tired and couldn’t cope. That is my part.”' },
      { text: 'Confirm your love.', note: '“I love you even when I’m angry.” And in their love language: hug them, spend time together, do something for them.' },
      { text: 'About the misbehaviour — separately and calmly.', note: 'If there was a reason, talk about it after the apology, not instead of it. A consequence is linked to the act and in proportion to it.' },
      { text: 'Understand where the outburst came from.', note: 'Tiredness, hunger, a quarrel with your partner, your own empty tank. What can be changed: sleep, help, a pause at the front door. A parent who can’t manage their own anger won’t teach a child to do it — begin with yourself.' },
      { text: 'Don’t torment yourself.', note: 'Guilt without action is only tiredness. Action is an apology, putting it right, a plan for next time.' },
      { text: 'If you snap often, if there are blows, or you are afraid of yourself — you need help.', note: 'A psychologist, a parents’ group, a support line (findahelpline.com). Asking for help is strength, not disgrace.' },
    ],
  },
  side === 'man' ? {
    title: 'Pavel Rakov — to a man, when there is a storm in the couple',
    by: 'Based on Pavel Rakov’s books “Mum Won’t Teach You This”, “The Power of Feminine Attraction”, “Actually I’m Clever but I Live Like a Fool” (in Russian) — in our own words',
    lead: 'Rakov writes for women, but his books say a lot about what a woman needs from a man at a hard minute. For a man this is a direct hint.',
    list: 'ul',
    entries: [
      { text: '“A lion has no need to roar — the forest knows he is a lion anyway.”', note: 'Shouting adds no strength. A man who shouts loses respect and seems to shift the responsibility onto the woman. Strength is in a calm voice.' },
      { text: 'When she feels bad, be near with deeds, not advice.', note: 'She asks: “I feel very bad… I want to feel that you are near.” She doesn’t need a plan right now — she needs your arms, your shoulder, quiet and “I’m with you”.' },
      { text: 'The decision is yours.', note: 'In a crisis it matters to a woman to feel that the man takes the situation into his hands: he calmly says “let’s take a pause, I’ll be back in half an hour and we’ll decide”.' },
      { text: 'Without checks and interrogations.', note: '“The longer the lead, the less one wants to leave” — it works for her too. Checking her phone and controlling her every step destroy trust faster than any quarrel.' },
      { text: 'Peace with her family.', note: 'It matters to her that there is peace between you and those close to her. Don’t make her family a battlefield in your quarrel.' },
      { text: 'Home — with warmth.', note: 'Before the door, three calm breaths in. Leave the working day and the anger outside: at home your woman is waiting for you.' },
    ],
  } : {
    title: 'Pavel Rakov — to a woman, when there is a storm in the couple',
    by: 'Based on Pavel Rakov’s books “Mum Won’t Teach You This”, “The Power of Feminine Attraction”, “Actually I’m Clever but I Live Like a Fool” (in Russian) — in our own words',
    lead: 'Rakov advises a woman to be a soft strength: not to fight with a man but to give him back his calm and faith in himself. With one correction that matters most: all this is with a reasonable man and where it is safe.',
    list: 'ul',
    entries: [
      { text: '“I understand your feelings.”', note: 'The first words in answer to his jealousy, anger or hurt. First acknowledge his feelings — then speak of your boundaries: “Put yourself in my place…”' },
      { text: '“It’s hard for me right now, stay with me.”', note: 'Ask directly and aloud, don’t wait for him to guess: a man often doesn’t understand that he is needed now. A direct request for help switches on the protector in him.' },
      { text: 'Emotions are allowed.', note: 'You may shout, stamp, cry it out. And then come up and hug him. Feelings that have been lived through don’t pile up into hurt.' },
      { text: 'Don’t call a third person into a quarrel.', note: 'Don’t draw your mother, a friend or relatives into a family conflict. A quarrel of two is the business of two; outsiders make it bigger and longer.' },
      { text: 'First feed him and warm him — then ask and talk.', note: 'A talk “on the doorstep” means “he came from one army into another”. Welcome him, let him breathe out, feed him — and then say what matters.' },
      { text: 'To his anger — neither laughter nor coldness.', note: 'To laugh at his anger is “like laughing at a crying child”. Eyes on the floor and indifference are a challenge to a man too.' },
      { text: '“The door to the temple.”', note: 'A pause before the front door: the key at the lock, close your eyes, breathe in and out. Imagine that the man you love is waiting behind the door. The sack of work stays outside.' },
      { text: 'A pause — with a way out of it.', note: 'Rakov recommends pauses and silence. In a couple, more softly: say that you need time, and be sure to come back with a warm word.' },
    ],
  },
  side === 'man' ? {
    title: 'Robert Glover — to a man: a calm boundary instead of war',
    by: 'Based on Robert Glover’s book “No More Mr. Nice Guy” — in our own words',
    lead: 'Glover writes about men who please others for years, store up discontent and then explode. The way out is to speak directly and calmly before it has piled up.',
    list: 'ul',
    entries: [
      { text: 'Speak of your wishes aloud — directly and at once, not after a month of hurt and thoughts like “she’ll guess”. Everything that matters has to be said.' },
      { text: 'A clear boundary without shouting: “I hear you. Let’s talk kindly — then I’m all yours.”' },
      { text: 'Meet a conflict face to face instead of hiding in work, your phone or the garage. A calm man in an argument is exactly what strength is.' },
      { text: 'For a week notice where you agreed only to avoid an argument while inside you were against it. That is the future explosion.' },
    ],
  } : null,
  {
    alarm: ALARM,
    title: 'When it is no longer a quarrel — safety above all',
    calm: '— safety above all',
    by: 'A selection by the GSL training — based on the recommendations of services that help survivors of domestic violence',
    lead: 'All the advice above is for ordinary quarrels between two people who care. There are situations where you must not “work on the relationship” until there is safety.',
    list: 'ul',
    entries: [
      { text: 'Blows, shoves, choking, threats to kill or to take the children, being locked in, documents and money taken away, fear of going home — this is violence, not a quarrel.' },
      { text: 'In danger, go to a safe place and call 112 (or 911 where it is in use). In advance: a charged phone, documents and some money where you can take them quickly, the number of a person you can come to at night.' },
      { text: 'There are crisis centres and helplines for survivors of domestic violence in almost every country — find yours through findahelpline.com (the topic of domestic violence). There are also chats there for those for whom it is dangerous to speak aloud.' },
      { text: 'You are not to blame and you don’t have to “earn” being treated well. Softness and wisdom are for someone who takes care of you too.' },
    ],
  },
].filter(Boolean);

const P = {
  woman: { '{He}': 'He', '{he}': 'he', '{him}': 'him', '{his}': 'his' },
  man: { '{He}': 'She', '{he}': 'she', '{him}': 'her', '{his}': 'her' },
};
function deep(x, words) {
  if (Array.isArray(x)) return x.map((y) => deep(y, words));
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v, words)]));
  return typeof x === 'string' ? x.replace(/\{\w+\}/g, (w) => words[w] ?? w) : x;
}

/** Содержание раздела на английском для части приложения ('woman' | 'man'). */
export function contentEn(side = 'woman') {
  const s = side === 'man' ? 'man' : 'woman';
  return deep({ groups: groups(s) }, P[s]);
}
