/* The task bank the app picks from. Plain, proven habits only.
   p: 1 morning, 2 daytime, 3 evening   fix: given every day   am: only makes sense in the morning   m: about how many minutes
   a step is 'text', or [text, seconds], or [text, seconds, moving figure] */
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.Tasks = m; })(typeof self !== 'undefined' ? self : this, function () {
  const AREA = { looks: 'Looks', body: 'Body', skin: 'Skin', study: 'Study' };
  const BANK = [
    /* looks */
    { id: 'looks-teeth', p: 3, fix: 1, i: 'tooth', n: 'Brush and floss', s: ['Get a soft brush and a pea of fluoride toothpaste.', ['Brush in small circles along the gums, front and back.', 120], 'Floss every gap.', 'Brush your tongue. Spit, but don’t rinse, so the fluoride stays on.'] },
    { id: 'looks-posture', p: 2, i: 'person', n: 'Reset your posture', s: [['Chin tucks: slide your head straight back, hold, let go. Repeat.', 40], ['Wall angels: back on a wall, slide your arms up and down.', 45], ['Doorway stretch: forearms on the frame and lean in.', 30], 'Move your screen up to eye level.'] },
    { id: 'looks-style', m: 4, p: 1, am: 1, i: 'comb', n: 'Style your hair', s: ['Dampen your hair a little.', 'Comb it the way you want it to sit.', 'Rub a pea-sized bit of product in your hands first, then work it in from the back.'] },
    { id: 'looks-wash', m: 8, p: 1, i: 'drop', n: 'Wash your hair well', s: ['Wet it all the way through with warm water, not hot.', ['Shampoo: rub your scalp with your fingertips, not your nails.', 60], 'Conditioner on the ends only. Leave it for a minute or two.', 'Rinse, then squeeze dry with a towel. Don’t rub.'] },
    { id: 'looks-brows', m: 5, p: 2, i: 'scissors', n: 'Tidy brows and facial hair', s: ['Stand in good light and comb your brows upward.', 'Trim only the hairs that stick out past the shape.', 'Clean up any strays on your neck or cheeks.', 'Step back and look. When you’re not sure, leave it.'] },
    { id: 'looks-nails', m: 5, p: 2, i: 'scissors', n: 'Trim and clean your nails', s: ['Wash your hands and scrub under the nails.', 'Clip them straight across, then round the corners.', 'Rub in a bit of hand cream.'] },
    { id: 'looks-outfit', m: 5, p: 3, i: 'shirt', n: 'Pick tomorrow’s outfit', s: ['Check tomorrow’s weather and what you’re doing.', 'Pick two or three colours that go together.', 'Check for stains, creases and loose threads.', 'Lay it all out, socks and shoes too.'] },
    { id: 'looks-fit', m: 10, p: 2, i: 'shirt', n: 'Check how your clothes fit', s: ['Try on one top. The shoulder seam should sit on your shoulder bone.', 'Try on one pair of trousers. They should stay up without a belt.', 'Put anything that doesn’t fit in a bag to swap or give away.'] },
    { id: 'looks-shoes', m: 10, p: 2, i: 'shoe', n: 'Clean your shoes', s: ['Knock off the dirt and pull out the laces.', 'Wipe the soles and sides with a damp cloth and a drop of soap.', 'Dry them with a cloth and lace them back up.'] },
    { id: 'looks-lips', p: 1, i: 'smile', n: 'Look after your lips', s: ['Rinse your lips with warm water and pat them dry.', 'Put on a plain lip balm. One with SPF is best in the day.', 'Put the balm in your bag or pocket.'] },
    { id: 'looks-fresh', m: 12, p: 1, i: 'drop', n: 'Smell fresh all day', s: ['Shower, and wash your armpits, feet and behind your ears.', 'Dry off all the way, then put on deodorant.', 'Put on a clean T-shirt, underwear and socks.'] },
    { id: 'looks-sleep', m: 5, p: 3, i: 'bed', n: 'Set up a good night’s sleep', s: ['Count back from when you get up: 8 to 10 hours if you’re a teenager, 7 or more if you’re an adult.', 'Set your alarm and put your phone out of reach.', 'Make the room dark and cool.', 'Read or listen to something calm until you’re sleepy.'] },
    { id: 'looks-relax', p: 2, i: 'smile', n: 'Relax your face', s: ['Unclench your jaw and let your tongue rest.', 'Drop your shoulders away from your ears.', ['Breathe in for 4 seconds, out for 6. Keep going.', 60]] },
    { id: 'looks-hello', m: 3, p: 2, i: 'smile', n: 'Look someone in the eye', s: ['Stand tall with your shoulders back.', 'Say hi to someone and hold eye contact a second longer than usual.', 'Ask them one question, and listen to the answer.'] },
    /* body */
    { id: 'body-workout', p: 2, fix: 1, i: 'dumbbell', n: 'Workout' },
    { id: 'body-walk', p: 2, i: 'shoe', n: 'Take a 20-minute walk', s: ['Put your shoes on and go. Outside is best.', ['Walk fast enough that you could talk but not sing.', 1200]] },
    { id: 'body-water', p: 1, i: 'glass', n: 'Drink a big glass of water', s: ['Fill a big glass.', 'Drink it, no rush.', 'Fill a bottle to take with you today.'] },
    { id: 'body-breakfast', m: 10, p: 1, am: 1, i: 'egg', n: 'Eat a breakfast with protein', s: ['Pick one: eggs, yoghurt, milk, beans, tofu or peanut butter.', 'Add oats, bread or rice for energy.', 'Add a piece of fruit.'] },
    { id: 'body-plate', m: 15, p: 2, i: 'egg', n: 'Build a strong plate', s: ['Start with protein about the size of your palm.', 'Fill half the plate with vegetables or fruit.', 'Fill the rest with rice, potatoes, bread or pasta.', 'Eat until you’re full. Food is what builds muscle.'] },
    { id: 'body-snack', m: 5, p: 2, i: 'egg', n: 'Have a better snack', s: ['Pick one: fruit, nuts, yoghurt, a boiled egg or cheese and crackers.', 'Sit down and eat it without your phone.'] },
    { id: 'body-stretch', p: 3, i: 'stretch', n: 'Evening stretch', s: [['Hip stretch: one knee down, lean forward. First side.', 40, 'kneellunge'], ['Other side.', 40, 'kneellunge'], ['Fold forward with soft knees and hang.', 40, 'fold'], ['Child’s pose: sit back on your heels and reach forward.', 60, 'child']] },
    { id: 'body-wake', p: 1, am: 1, i: 'stretch', n: 'Wake-up moves', s: [['Arm circles, nice and big.', 30, 'armcircle'], ['Easy squats.', 30, 'squat'], ['Fold forward and hang.', 30, 'fold'], ['March on the spot with high knees.', 30, 'highknee']] },
    { id: 'body-pushups', m: 5, p: 2, i: 'dumbbell', n: 'Three push-up sets', s: [['Do as many clean push-ups as you can. On your knees is fine.', 0, 'pushup'], ['Rest.', 60], ['Second set.', 0, 'pushup'], ['Rest.', 60], ['Last set. Stop when your form breaks.', 0, 'pushup']] },
    { id: 'body-plank', p: 2, i: 'dumbbell', n: 'Plank ladder', s: [['Plank. Squeeze your stomach and glutes.', 20, 'plank'], ['Rest.', 20], ['Plank again.', 30, 'plank'], ['Rest.', 30], ['Last one.', 40, 'plank']] },
    { id: 'body-squat', p: 2, i: 'stretch', n: 'Deep squat holds', s: [['Sit low with your heels down. Hold a door frame if you need to.', 30, 'squathold'], ['Stand and shake your legs.', 20], ['Sit low again.', 30, 'squathold'], ['Stand and shake your legs.', 20], ['Last one.', 30, 'squathold']] },
    { id: 'body-stairs', p: 2, i: 'stairs', n: 'Five minutes of stairs', s: ['Find some stairs, or a sturdy step.', ['Up and down at a steady pace. Hold the rail if you need it.', 300], 'Walk around for a minute to cool down.'] },
    { id: 'body-knees', p: 2, i: 'person', n: 'Quick heart-pumper', s: [['High knees, as fast as you can.', 30, 'highknee'], ['Walk on the spot.', 20], ['Mountain climbers.', 30, 'climber'], ['Walk on the spot.', 20], ['High knees again. Finish strong.', 30, 'highknee']] },
    /* skin */
    { id: 'skin-am', m: 3, p: 1, fix: 1, am: 1, i: 'sun', n: 'Morning face routine', s: [['Wash with a gentle, unscented cleanser and lukewarm water.', 30], 'Pat dry with a clean towel. Don’t rub.', 'Put on a thin layer of moisturiser.', 'Sunscreen, SPF 30 or higher: two finger-lengths for your face, ears and neck.'] },
    { id: 'skin-pm', m: 2, p: 3, fix: 1, i: 'moon', n: 'Night face routine', s: [['Wash off today’s sunscreen, sweat and oil.', 45], 'Pat dry with a clean towel.', 'Moisturise your face and neck.'] },
    { id: 'skin-pillow', m: 3, p: 3, i: 'bed', n: 'Change your pillowcase', s: ['Take the old one off and put it in the wash.', 'Put a clean one on.', 'Once a week is a good habit.'] },
    { id: 'skin-phone', p: 2, i: 'phone', n: 'Wipe down your phone', s: ['Take the case off.', 'Wipe both sides with a soft cloth or a screen wipe.', 'It touches your face, so do this often.'] },
    { id: 'skin-top', p: 2, i: 'sun', n: 'Top up your sunscreen', s: ['Going outside? Put sunscreen on your face, neck and hands again.', 'Staying in? Sit out of direct sun and tick this off.', 'Outdoors, top up every 2 hours.'] },
    { id: 'skin-hands', p: 2, i: 'timer', n: 'Hands off your face', s: ['No touching, picking or popping for the next 20 minutes. Picking is what leaves marks.', ['Do anything else. Your hands stay busy.', 1200]] },
    { id: 'skin-body', m: 4, p: 3, i: 'drop', n: 'Moisturise the rest of you', s: ['Start right after a shower, while your skin is a bit damp.', 'Do your elbows, knees, hands and shins first.', 'Rub in whatever is left on your arms and shoulders.'] },
    { id: 'skin-towel', p: 1, i: 'drop', n: 'Get a fresh face towel', s: ['Put your old face towel in the wash.', 'Hang up a clean one that’s only for your face.'] },
    { id: 'skin-shelf', p: 3, i: 'glass', n: 'Check your products', s: ['Read the dates. Throw out anything old or that smells wrong.', 'If something stings or makes you red, stop using it.', 'You only need three: cleanser, moisturiser and sunscreen.', 'Spots that hurt or leave marks? Ask a pharmacist or doctor.'] },
    { id: 'skin-gear', p: 2, i: 'phone', n: 'Clean what touches your face', s: ['Wipe your headphones or earbuds.', 'Wipe your glasses, if you wear them.', 'Put any sweaty caps or hoodies in the wash.'] },
    { id: 'skin-rinse', p: 2, i: 'drop', n: 'Rinse off after sweating', s: ['Take off the sweaty shirt first.', 'Rinse your face, chest and back with lukewarm water.', 'Pat dry and put on a clean shirt.'] },
    /* study */
    { id: 'study-focus', p: 2, fix: 1, i: 'timer', n: '25 minutes of focus', s: ['Pick one thing to finish.', 'Close everything else and put your phone face down.', ['Work on that one thing. Stuck? Write the question down and move on.', 1500], 'Write one line about what you got done. Then take 5 minutes off.'] },
    { id: 'study-recall', m: 12, p: 2, i: 'bulb', n: 'Test yourself from memory', s: ['Close the book and get a blank page.', ['Write down all you remember from your last lesson.', 300], 'Open the book and mark what you missed.', 'Study only the parts you missed.'] },
    { id: 'study-cards', m: 10, p: 2, i: 'pencil', n: 'Make five flashcards', s: ['Pick a topic you keep forgetting.', 'Write 5 questions, with the answers on the back.', 'Go through them until you get all 5 right.'] },
    { id: 'study-teach', m: 6, p: 2, i: 'bulb', n: 'Teach it out loud', s: ['Pick one idea from this week.', ['Explain it out loud as if to a 10-year-old.', 180], 'Notice where you got stuck, then look that part up.'] },
    { id: 'study-hard', m: 15, p: 2, i: 'pencil', n: 'Do the hardest one first', s: ['Find the question you’ve been avoiding.', ['Work on it with no help.', 600], 'Still stuck? Look at one hint only, then try again.'] },
    { id: 'study-plan', m: 3, p: 3, i: 'pencil', n: 'Plan tomorrow’s study', note: 1, s: ['Write what you’ll study tomorrow. Three things at most.', 'Pack your bag now.'] },
    { id: 'study-desk', m: 4, p: 1, i: 'book', n: 'Clear your desk', s: [['Take everything off that you don’t need today.', 120], 'Put out just your book, paper, a pen and some water.'] },
    { id: 'study-read', m: 17, p: 3, i: 'book', n: 'Read for 15 minutes', s: ['Pick a real book. Any book counts.', ['Read with your phone in another room, or face down.', 900], 'Say the main point in one sentence.'] },
    { id: 'study-past', m: 15, p: 2, i: 'timer', n: 'Beat the clock', s: ['Pick a past question, or one from the end of a chapter.', ['Answer it like it’s the real test.', 600], 'Mark it yourself. Write down one thing to fix.'] },
    { id: 'study-mistake', m: 10, p: 2, i: 'pencil', n: 'Fix an old mistake', s: ['Find something you got wrong in homework or a test.', 'Do it again from the start without looking.', 'Write one line on why it went wrong.'] },
    { id: 'study-short', m: 8, p: 3, i: 'pencil', n: 'Shrink a page to 5 lines', s: ['Pick one page of notes.', ['Write it again in 5 lines, in your own words.', 300], 'Circle the line that matters most.'] },
    { id: 'study-five', p: 1, i: 'bulb', n: 'Five facts from yesterday', s: ['Don’t look at your notes yet.', ['Say or write 5 things you learned yesterday.', 120], 'Check them. Anything wrong goes on today’s list.'] },
    { id: 'study-due', m: 5, p: 1, i: 'book', n: 'Check what’s due', s: ['Look at your homework and tests for the next 7 days.', 'Write each one down with its date.', 'Pick the one you’ll start today.'] },
    { id: 'study-ask', m: 10, p: 2, i: 'bulb', n: 'Get one question answered', s: ['Write down one thing you don’t get.', 'Ask a teacher or a friend, or look it up.', 'Write the answer in your own words.'] },
    { id: 'study-old', m: 6, p: 3, i: 'book', n: 'Go back to last week', s: ['Pick something you learned about a week ago.', ['Write what you remember.', 180], 'Check it. Going back over things is how they stick.'] },
  ];
  const rounds = (moves, n = 3, rest = 60) => Array.from({ length: n }, (_, r) => [...moves.map(([t, s, f], i) => [t, s, f, `Round ${r + 1} of ${n}`]), ...(r < n - 1 ? [['Rest. Shake it out.', rest]] : [])]).flat();
  const WEEK = [
    { name: 'Push workout', s: rounds([['8 to 12 push-ups. On your knees is fine.', 0, 'pushup'], ['6 to 10 pike push-ups.', 0, 'pike'], ['Hold a plank.', 30, 'plank']]) },
    { name: 'Leg workout', s: rounds([['15 squats.', 0, 'squat'], ['10 lunges on each leg.', 0, 'lunge'], ['15 glute bridges.', 0, 'bridge'], ['20 calf raises.', 0, 'calf']]) },
    { name: 'Easy stretch day', s: [['Hip stretch, first side.', 45, 'kneellunge'], ['Hip stretch, other side.', 45, 'kneellunge'], ['Fold forward and hang.', 45, 'fold'], ['Deep squat hold.', 45, 'squathold'], ['Child’s pose.', 60, 'child']] },
    { name: 'Back and arms workout', s: rounds([['12 bent-over rows with a loaded backpack.', 0, 'bentrow'], ['12 backpack curls.', 0, 'curl'], ['Superman hold: chest and legs off the floor.', 20, 'superman']]) },
    { name: 'Full body workout', s: rounds([['12 squats.', 0, 'squat'], ['8 to 12 push-ups. On your knees is fine.', 0, 'pushup'], ['12 bent-over rows with a loaded backpack.', 0, 'bentrow'], ['Mountain climbers.', 30, 'climber']]) },
    { name: 'Core workout', s: rounds([['10 slow leg raises.', 0, 'legraise'], ['Hold a plank.', 30, 'plank'], ['Side plank, first side.', 20, 'sidehold'], ['Side plank, other side.', 20, 'sidehold']]) },
    { name: 'Rest day', s: ['Muscle grows while you rest, so there’s no workout today.', ['Stretch anything that feels tight.', 60, 'fold'], 'That’s it. Resting on rest day counts.'] },
  ];
  const byId = Object.fromEntries(BANK.map(t => [t.id, t]));
  const areaOf = id => String(id).split('-')[0];
  /* one task as given on a weekday (1 Monday ... 7 Sunday) */
  function get(id, wd) {
    const t = byId[id] || { id, p: 2, i: 'bulb', n: 'Old task', s: ['This task isn’t used any more.'] }, w = id === 'body-workout' && WEEK[wd - 1];
    return Object.assign({}, t, { a: areaOf(id), n: w ? w.name : t.n, steps: (w ? w.s : t.s).map(x => typeof x === 'string' ? { t: x, sec: 0 } : { t: x[0], sec: x[1] || 0, fig: x[2], tag: x[3] }) });
  }
  /* a rough guess of how long it takes, for the label */
  const minutes = t => t.m || Math.max(1, Math.round(t.steps.reduce((n, s) => n + (s.sec || (s.fig ? 45 : 25)), 0) / 60));
  return { AREA, BANK, WEEK, get, minutes, areaOf };
});
