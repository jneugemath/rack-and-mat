// Equipment and exercise lists. Pure data, loaded before logic.js. Check it with: node check-exercises.js
(function (root) {
  const GEAR = {
    'Bars and benches': ['Barbell', 'EZ curl bar', 'Trap bar', 'Safety squat bar', 'Landmine', 'Smith machine', 'Rack', 'Bench', 'Incline bench', 'Decline bench', 'Preacher bench', 'Back extension bench', 'GHD'],
    'Free weights': ['Dumbbells', 'Kettlebells', 'Loose plates', 'Medicine ball', 'Slam ball', 'Sandbag', 'Steel mace', 'Clubs', 'Bulgarian bag', 'Weighted vest', 'Dip belt', 'Ankle weights'],
    'Bodyweight gear': ['Pull-up bar', 'Dip bars', 'Rings', 'Suspension trainer', 'Parallettes', 'Climbing rope', "Captain's chair", 'Plyo box', 'Ab wheel', 'Stability ball', 'Balance trainer', 'Sliders'],
    'Bands and small stuff': ['Bands', 'Mini bands', 'Jump rope', 'Battle ropes', 'Hand gripper', 'Wrist roller', 'Foam roller'],
    // "Machines" covers every one in this group.
    'Machines': ['Machines', 'Cables', 'Lat pulldown', 'Seated row', 'Chest press', 'Pec deck', 'Shoulder press machine', 'Leg press', 'Hack squat', 'Leg extension', 'Leg curl', 'Calf raise machine', 'Hip abductor', 'Glute kickback machine', 'Assisted pull-up', 'Ab crunch machine'],
    'Cardio': ['Treadmill', 'Exercise bike', 'Air bike', 'Rowing machine', 'Elliptical', 'Stair climber', 'Ski machine', 'Sled'],
  };

  // group -> [what the yoga picker loosens up afterwards, lines]
  // Line: kind | gear needed ("+" = and, "/" = or) | names. A name ending in (sec) counts seconds as reps.
  const LIST = {
    'Quads': [['hips'], `
      barbell|Barbell+Rack|Squat;Front Squat;High-Bar Squat;Low-Bar Squat;Pause Squat;Box Squat;Overhead Squat;Barbell Lunge;Barbell Split Squat;Barbell Step-up
      barbell|Barbell|Zercher Squat;Barbell Hack Squat
      ssb|Safety squat bar+Rack|Safety Bar Squat;Safety Bar Split Squat
      trap|Trap bar|Trap Bar Squat
      dumbbell|Dumbbells|Dumbbell Lunge;Dumbbell Walking Lunge;Dumbbell Reverse Lunge;Dumbbell Squat;Dumbbell Front Squat;Dumbbell Split Squat;Dumbbell Goblet Squat
      dumbbell|Dumbbells+Bench/Plyo box|Dumbbell Bulgarian Split Squat;Dumbbell Step-up
      kettlebell|Kettlebells|Kettlebell Goblet Squat;Kettlebell Front Squat;Kettlebell Double Front Squat;Kettlebell Lunge;Kettlebell Reverse Lunge;Kettlebell Lateral Lunge;Kettlebell Split Squat;Kettlebell Cossack Squat;Kettlebell Racked Lunge;Kettlebell Overhead Squat
      kettlebell|Kettlebells+Bench/Plyo box|Kettlebell Bulgarian Split Squat;Kettlebell Step-up
      other|Landmine|Landmine Squat;Landmine Reverse Lunge
      other|Smith machine|Smith Machine Squat;Smith Machine Split Squat
      other|Leg press|Leg Press;Single-Leg Press
      other|Hack squat|Hack Squat Machine
      other|Leg extension|Leg Extension
      other|Sandbag|Sandbag Squat;Sandbag Lunge
      other|Medicine ball|Medicine Ball Squat
      other|Bands|Band Squat;Band Spanish Squat;Band Terminal Knee Extension
      other|Suspension trainer/Rings|Suspension Squat;Suspension Lunge
      other|Bench/Plyo box|Bulgarian Split Squat;Step-up;Box Pistol Squat
      other|Stability ball|Stability Ball Wall Squat
      other||Bodyweight Squat;Lunge;Walking Lunge;Reverse Lunge;Lateral Lunge;Split Squat;Cossack Squat;Pistol Squat;Skater Squat;Sissy Squat;Wall Sit (sec)`],
    'Glutes and hamstrings': [['hips', 'hamstrings'], `
      barbell|Barbell|Deadlift;Sumo Deadlift;Romanian Deadlift;Stiff-Leg Deadlift;Deficit Deadlift;Pause Deadlift;Snatch-Grip Deadlift;Barbell Glute Bridge
      barbell|Barbell+Rack|Good Morning;Rack Pull
      barbell|Barbell+Bench|Barbell Hip Thrust
      trap|Trap bar|Trap Bar Deadlift;Trap Bar Romanian Deadlift
      dumbbell|Dumbbells|Dumbbell Deadlift;Dumbbell Romanian Deadlift;Dumbbell Single-Leg Deadlift;Dumbbell Sumo Deadlift;Dumbbell Glute Bridge
      dumbbell|Dumbbells+Bench|Dumbbell Hip Thrust
      kettlebell|Kettlebells|Kettlebell Swing;Kettlebell One-Arm Swing;Kettlebell Hand-to-Hand Swing;Kettlebell Double Swing;Kettlebell American Swing;Kettlebell Deadlift;Kettlebell Sumo Deadlift;Kettlebell Romanian Deadlift;Kettlebell Single-Leg Deadlift;Kettlebell Staggered-Stance Deadlift;Kettlebell Suitcase Deadlift;Kettlebell Good Morning;Kettlebell Glute Bridge
      kettlebell|Kettlebells+Bench|Kettlebell Hip Thrust
      other|Landmine|Landmine Romanian Deadlift
      other|Smith machine|Smith Machine Romanian Deadlift
      other|Leg curl|Leg Curl;Seated Leg Curl;Single-Leg Curl
      other|Hip abductor|Hip Abduction;Hip Adduction
      other|Glute kickback machine|Glute Kickback Machine
      other|Cables|Cable Pull-Through;Cable Glute Kickback;Cable Hip Abduction
      other|Back extension bench/GHD|Back Extension;Single-Leg Back Extension
      other|GHD|Glute-Ham Raise
      other|Bands|Band Deadlift;Band Good Morning;Band Pull-Through;Band Leg Curl
      other|Mini bands|Mini Band Lateral Walk;Mini Band Monster Walk;Mini Band Glute Bridge;Mini Band Clamshell
      other|Sandbag|Sandbag Deadlift
      other|Ankle weights|Ankle Weight Leg Lift;Ankle Weight Kickback
      other|Sliders|Slider Leg Curl
      other|Stability ball|Stability Ball Leg Curl
      other|Suspension trainer|Suspension Leg Curl
      other|Bench|Bodyweight Hip Thrust
      other||Glute Bridge;Single-Leg Glute Bridge;Bodyweight Single-Leg Deadlift;Nordic Curl;Donkey Kick;Fire Hydrant;Clamshell;Side-Lying Leg Raise`],
    'Calves': [['hamstrings'], `
      barbell|Barbell+Rack|Barbell Calf Raise
      dumbbell|Dumbbells|Dumbbell Calf Raise
      kettlebell|Kettlebells|Kettlebell Calf Raise
      other|Calf raise machine|Calf Raise Machine;Seated Calf Raise
      other|Leg press|Leg Press Calf Raise
      other|Smith machine|Smith Machine Calf Raise
      other||Calf Raise;Single-Leg Calf Raise;Tibialis Raise`],
    'Chest': [['shoulders'], `
      barbell|Barbell+Rack+Bench|Bench Press;Close-Grip Bench Press;Pause Bench Press;Spoto Press
      barbell|Barbell+Rack+Incline bench|Incline Bench Press
      barbell|Barbell+Rack+Decline bench|Decline Bench Press
      barbell|Barbell|Floor Press
      dumbbell|Dumbbells+Bench|Dumbbell Bench Press;Dumbbell Fly;Dumbbell Squeeze Press;Dumbbell Pullover
      dumbbell|Dumbbells+Incline bench|Incline Dumbbell Press;Incline Dumbbell Fly
      dumbbell|Dumbbells+Decline bench|Decline Dumbbell Press
      dumbbell|Dumbbells|Dumbbell Floor Press
      kettlebell|Kettlebells|Kettlebell Floor Press;Kettlebell One-Arm Floor Press;Kettlebell Push-up
      kettlebell|Kettlebells+Bench|Kettlebell Bench Press;Kettlebell Fly
      other|Smith machine+Bench|Smith Machine Bench Press
      other|Chest press|Machine Chest Press
      other|Pec deck|Pec Deck Fly
      other|Cables|Cable Crossover;Low Cable Fly;High Cable Fly;Cable Chest Press
      other|Bands|Band Chest Press;Band Fly;Band Push-up
      other|Dip bars|Chest Dip
      other|Rings|Ring Push-up;Ring Dip;Ring Fly
      other|Suspension trainer|Suspension Push-up;Suspension Chest Fly
      other|Medicine ball|Medicine Ball Chest Pass;Medicine Ball Push-up
      other|Loose plates|Plate Squeeze Press
      other|Weighted vest|Weighted Push-up
      other|Parallettes|Parallette Push-up
      other|Bench/Plyo box|Incline Push-up;Decline Push-up
      other||Push-up;Knee Push-up;Wide Push-up;Diamond Push-up;Archer Push-up;Hindu Push-up;Clapping Push-up`],
    'Back': [['shoulders', 'back'], `
      barbell|Barbell|Pendlay Row;Barbell Row;Underhand Barbell Row;T-Bar Row;Barbell Shrug
      barbell|Barbell+Bench|Seal Row
      ez|EZ curl bar|EZ Bar Row
      trap|Trap bar|Trap Bar Row;Trap Bar Shrug
      dumbbell|Dumbbells|Dumbbell Row;Dumbbell Bent-Over Row;Dumbbell Renegade Row;Dumbbell Shrug
      dumbbell|Dumbbells+Incline bench|Chest-Supported Dumbbell Row
      kettlebell|Kettlebells|Kettlebell Row;Kettlebell Double Row;Kettlebell Gorilla Row;Kettlebell Renegade Row;Kettlebell High Pull;Kettlebell Shrug
      other|Landmine|Landmine Row
      other|Lat pulldown/Cables|Lat Pulldown;Close-Grip Pulldown;Underhand Pulldown;Straight-Arm Pulldown
      other|Seated row/Cables|Seated Cable Row;Single-Arm Cable Row
      other|Assisted pull-up|Assisted Pull-up;Assisted Chin-up
      other|Smith machine|Smith Machine Row
      other|Bands|Band Row;Band Lat Pulldown;Band Pull-Apart
      other|Bands+Pull-up bar|Band-Assisted Pull-up
      other|Pull-up bar/Rings|Pull-up;Chin-up;Neutral-Grip Pull-up;Wide-Grip Pull-up;Negative Pull-up;Scapular Pull-up;Muscle-up
      other|Pull-up bar+Dip belt/Weighted vest|Weighted Pull-up;Weighted Chin-up
      other|Rings/Suspension trainer/Smith machine|Inverted Row
      other|Suspension trainer|Suspension Row
      other|Climbing rope|Rope Climb
      other|Sandbag|Sandbag Row
      other||Superman;Prone Y Raise;Bird Dog Row Hold (sec)`],
    'Shoulders': [['shoulders'], `
      barbell|Barbell|Overhead Press;Push Press;Upright Row;Z Press
      barbell|Barbell+Rack+Bench|Seated Overhead Press
      ez|EZ curl bar|EZ Bar Upright Row;EZ Bar Front Raise
      dumbbell|Dumbbells|Dumbbell Shoulder Press;Arnold Press;Dumbbell Push Press;Lateral Raise;Front Raise;Rear Delt Fly;Dumbbell Upright Row;Dumbbell Cuban Press
      kettlebell|Kettlebells|Kettlebell Press;Kettlebell Double Press;Kettlebell Push Press;Kettlebell Bottoms-Up Press;Kettlebell Half-Kneeling Press;Kettlebell Z Press;Kettlebell Seesaw Press;Kettlebell Arm Bar;Kettlebell Halo;Kettlebell Upright Row;Kettlebell Lateral Raise
      other|Landmine|Landmine Press
      other|Smith machine|Smith Machine Shoulder Press
      other|Shoulder press machine|Machine Shoulder Press
      other|Pec deck|Reverse Pec Deck
      other|Cables|Face Pull;Cable Lateral Raise;Cable Rear Delt Fly;Cable External Rotation
      other|Bands|Band Shoulder Press;Band Lateral Raise;Band Face Pull;Band External Rotation
      other|Loose plates|Plate Front Raise;Plate Halo
      other|Rings/Suspension trainer|Suspension Y Fly
      other|Steel mace|Mace 360;Mace 10-to-2
      other|Clubs|Club Shoulder Cast;Club Mill
      other|Bulgarian bag|Bulgarian Bag Spin
      other||Pike Push-up;Handstand Push-up;Wall Walk;Handstand Hold (sec)`],
    'Arms': [['shoulders'], `
      barbell|Barbell|Barbell Curl;Barbell Reverse Curl
      barbell|Barbell+Bench|Barbell Skull Crusher
      ez|EZ curl bar|EZ Bar Curl;EZ Bar Reverse Curl;EZ Bar Overhead Extension
      ez|EZ curl bar+Bench|EZ Bar Skull Crusher
      ez|EZ curl bar+Preacher bench|EZ Bar Preacher Curl
      dumbbell|Dumbbells|Dumbbell Curl;Hammer Curl;Concentration Curl;Zottman Curl;Dumbbell Overhead Extension;Dumbbell Kickback
      dumbbell|Dumbbells+Incline bench|Incline Dumbbell Curl
      dumbbell|Dumbbells+Bench|Dumbbell Skull Crusher
      kettlebell|Kettlebells|Kettlebell Curl;Kettlebell Hammer Curl;Kettlebell Overhead Extension;Kettlebell Skull Crusher
      other|Cables|Cable Curl;Rope Hammer Curl;Triceps Pushdown;Rope Pushdown;Overhead Cable Extension
      other|Bands|Band Curl;Band Pushdown;Band Overhead Extension
      other|Dip bars|Dip
      other|Dip bars+Dip belt/Weighted vest|Weighted Dip
      other|Suspension trainer/Rings|Suspension Curl;Suspension Triceps Extension
      other|Bench/Plyo box|Bench Dip
      other||Close-Grip Push-up;Bodyweight Triceps Extension`],
    'Core': [['back'], `
      barbell|Barbell|Barbell Rollout
      dumbbell|Dumbbells|Dumbbell Side Bend;Dumbbell Russian Twist;Dumbbell Woodchop
      kettlebell|Kettlebells|Kettlebell Turkish Get-up;Kettlebell Half Get-up;Kettlebell Windmill;Kettlebell Russian Twist;Kettlebell Sit-up;Kettlebell Figure Eight;Kettlebell Around the World;Kettlebell Side Bend;Kettlebell Dead Bug;Kettlebell Plank Drag
      other|Landmine|Landmine Rotation
      other|Cables|Cable Crunch;Cable Woodchop;Pallof Press
      other|Bands|Band Pallof Press;Band Woodchop;Band Dead Bug
      other|Ab wheel|Ab Wheel Rollout
      other|Ab crunch machine|Ab Crunch Machine
      other|Pull-up bar|Hanging Knee Raise;Hanging Leg Raise;Toes to Bar;Windshield Wiper
      other|Captain's chair/Dip bars|Captain's Chair Knee Raise
      other|Parallettes/Dip bars|L-Sit (sec)
      other|Medicine ball|Medicine Ball Russian Twist;Medicine Ball V-up;Medicine Ball Rotational Throw
      other|Loose plates|Plate Russian Twist
      other|Stability ball|Stability Ball Crunch;Stability Ball Pike;Stability Ball Stir the Pot;Stability Ball Rollout
      other|Sliders|Slider Pike;Slider Body Saw
      other|Suspension trainer|Suspension Pike;Suspension Knee Tuck
      other|Balance trainer|Balance Trainer Plank (sec)
      other|GHD|GHD Sit-up
      other||Plank (sec);Side Plank (sec);Hollow Hold (sec);Copenhagen Plank (sec);Dead Bug;Bird Dog;Crunch;Sit-up;Bicycle Crunch;Reverse Crunch;Leg Raise;V-up;Flutter Kick;Russian Twist;Heel Tap;Bear Plank (sec)`],
    'Full body and power': [['hips', 'shoulders', 'back'], `
      barbell|Barbell|Power Clean;Hang Clean;Clean;Clean and Jerk;Clean and Press;Power Snatch;Hang Snatch;Snatch;Barbell Thruster;Clean Pull;Snatch Pull;Push Jerk;Split Jerk;Barbell Complex
      dumbbell|Dumbbells|Dumbbell Thruster;Dumbbell Snatch;Dumbbell Clean;Dumbbell Clean and Press;Dumbbell Swing;Dumbbell Man Maker;Devil Press
      kettlebell|Kettlebells|Kettlebell Clean;Kettlebell Double Clean;Kettlebell Clean and Press;Kettlebell Clean and Jerk;Kettlebell Long Cycle;Kettlebell Snatch;Kettlebell Half Snatch;Kettlebell Dead Snatch;Kettlebell Thruster;Kettlebell Squat to Press;Kettlebell Jerk;Kettlebell Sots Press;Kettlebell Complex;Kettlebell Flow
      other|Landmine|Landmine Thruster
      other|Medicine ball|Wall Ball Shot;Medicine Ball Clean
      other|Slam ball|Ball Slam;Side Ball Slam
      other|Sandbag|Sandbag Clean;Sandbag Clean and Press;Sandbag Shouldering;Sandbag Get-up
      other|Bulgarian bag|Bulgarian Bag Swing;Bulgarian Bag Snatch
      other|Clubs|Club Swing
      other|Steel mace|Mace Swing;Mace Squat to Press
      other|Plyo box|Box Jump;Box Step-over;Burpee Box Jump
      other||Burpee;Jump Squat;Jumping Lunge;Broad Jump;Tuck Jump;Bear Crawl (sec);Crab Walk (sec);Inchworm`],
    'Carries and grip': [['shoulders', 'back'], `
      barbell|Barbell|Barbell Wrist Curl;Barbell Hold (sec)
      trap|Trap bar|Trap Bar Carry (sec)
      dumbbell|Dumbbells|Dumbbell Farmer Carry (sec);Dumbbell Suitcase Carry (sec);Dumbbell Overhead Carry (sec);Dumbbell Wrist Curl
      kettlebell|Kettlebells|Kettlebell Farmer Carry (sec);Kettlebell Suitcase Carry (sec);Kettlebell Rack Carry (sec);Kettlebell Overhead Carry (sec);Kettlebell Bottoms-Up Carry (sec);Kettlebell Goblet Carry (sec);Kettlebell Cross-Body Carry (sec)
      other|Loose plates|Plate Pinch Hold (sec)
      other|Sandbag|Sandbag Bear-Hug Carry (sec)
      other|Hand gripper|Hand Gripper
      other|Wrist roller|Wrist Roller
      other|Pull-up bar/Rings|Dead Hang (sec);Towel Hang (sec)`],
    'Conditioning': [['hips'], `
      other|Jump rope|Jump Rope (sec);Double-Unders
      other|Battle ropes|Battle Rope Waves (sec);Battle Rope Slams (sec)
      other|Sled|Sled Push (sec);Sled Pull (sec);Sled Drag (sec)
      other|Treadmill|Treadmill Sprint (sec);Incline Walk (sec)
      other|Exercise bike/Air bike|Bike Sprint (sec)
      other|Rowing machine|Rowing Sprint (sec)
      other|Ski machine|Ski Machine Sprint (sec)
      other|Stair climber|Stair Climb (sec)
      other|Elliptical|Elliptical Sprint (sec)
      other||Jumping Jack (sec);Mountain Climber (sec);High Knees (sec);Butt Kick (sec);Skater Hop (sec);Shadow Boxing (sec);Sprint (sec)`],
    'Mobility': [[], `
      kettlebell|Kettlebells|Kettlebell Prying Squat (sec)
      other|Foam roller|Foam Roll Back (sec);Foam Roll Quads (sec);Foam Roll Glutes (sec)
      other|Bands|Band Shoulder Dislocate;Band Hamstring Stretch (sec)
      other||World's Greatest Stretch;Cat-Cow;Hip 90/90 Switch;Hip Flexor Stretch (sec);Deep Squat Hold (sec);Thoracic Rotation;Ankle Rock;Wall Slide;Arm Circle;Leg Swing`],
  };

  // ---- Build me a workout ----
  // What each kind of place usually has. Home comes from Settings.
  const PLACES = {
    'Home': { note: 'From your equipment in Settings. Changes here are just for today.' },
    'Planet Fitness': { note: 'What most locations have. They use Smith machines instead of barbells and squat racks. Tap off anything yours is missing.',
      items: ['Dumbbells', 'Bench', 'Incline bench', 'Smith machine', 'Cables', 'Lat pulldown', 'Seated row', 'Chest press', 'Pec deck', 'Shoulder press machine', 'Leg press', 'Leg extension', 'Leg curl', 'Hip abductor', 'Ab crunch machine', 'Treadmill', 'Elliptical', 'Exercise bike', 'Stair climber'] },
    'Hotel gym': { note: 'The usual basics. Hotels vary a lot, so tap off what is missing and add what you see.',
      items: ['Dumbbells', 'Bench', 'Incline bench', 'Stability ball', 'Treadmill', 'Elliptical', 'Exercise bike'] },
    'Full gym': { note: 'A typical commercial gym. Tap off anything yours is missing.',
      items: ['Barbell', 'EZ curl bar', 'Trap bar', 'Smith machine', 'Landmine', 'Rack', 'Bench', 'Incline bench', 'Back extension bench', 'Dumbbells', 'Kettlebells', 'Medicine ball', 'Pull-up bar', 'Dip bars', "Captain's chair", 'Plyo box', 'Stability ball', 'Bands', 'Machines', 'Treadmill', 'Elliptical', 'Exercise bike', 'Stair climber', 'Rowing machine'] },
    'Park': { note: 'Bars and a bench. Tap off anything yours is missing.', items: ['Pull-up bar', 'Dip bars', 'Bench'] },
    'No equipment': { note: 'Just you and some floor.', items: [] },
  };
  // Movement -> exercises that suit a quick workout. Names must be in LIST.
  const MOVES = {
    squat: 'Squat;Front Squat;Dumbbell Goblet Squat;Dumbbell Squat;Kettlebell Goblet Squat;Kettlebell Front Squat;Leg Press;Hack Squat Machine;Smith Machine Squat;Landmine Squat;Sandbag Squat;Medicine Ball Squat;Band Squat;Suspension Squat;Bodyweight Squat;Wall Sit (sec)',
    hinge: 'Romanian Deadlift;Trap Bar Deadlift;Deadlift;Dumbbell Romanian Deadlift;Dumbbell Deadlift;Kettlebell Deadlift;Kettlebell Romanian Deadlift;Smith Machine Romanian Deadlift;Cable Pull-Through;Back Extension;Band Good Morning;Sandbag Deadlift;Single-Leg Glute Bridge;Glute Bridge;Bodyweight Single-Leg Deadlift',
    lunge: 'Dumbbell Lunge;Dumbbell Reverse Lunge;Dumbbell Split Squat;Dumbbell Step-up;Kettlebell Reverse Lunge;Kettlebell Split Squat;Smith Machine Split Squat;Landmine Reverse Lunge;Suspension Lunge;Sandbag Lunge;Reverse Lunge;Split Squat;Walking Lunge;Step-up;Lateral Lunge',
    hpush: 'Bench Press;Incline Bench Press;Dumbbell Bench Press;Incline Dumbbell Press;Dumbbell Floor Press;Kettlebell Floor Press;Machine Chest Press;Smith Machine Bench Press;Cable Chest Press;Band Chest Press;Suspension Push-up;Push-up;Incline Push-up;Knee Push-up',
    vpush: 'Overhead Press;Dumbbell Shoulder Press;Arnold Press;Kettlebell Press;Machine Shoulder Press;Smith Machine Shoulder Press;Landmine Press;Band Shoulder Press;Pike Push-up',
    hpull: 'Barbell Row;Dumbbell Row;Dumbbell Bent-Over Row;Chest-Supported Dumbbell Row;Kettlebell Row;Kettlebell Gorilla Row;Seated Cable Row;Single-Arm Cable Row;Landmine Row;Band Row;Suspension Row;Inverted Row;Sandbag Row;Superman',
    vpull: 'Lat Pulldown;Close-Grip Pulldown;Underhand Pulldown;Assisted Pull-up;Pull-up;Chin-up;Negative Pull-up;Band Lat Pulldown;Straight-Arm Pulldown;Dumbbell Pullover;Prone Y Raise',
    chest: 'Dumbbell Fly;Incline Dumbbell Fly;Pec Deck Fly;Cable Crossover;Low Cable Fly;Band Fly;Dumbbell Squeeze Press;Wide Push-up',
    delts: 'Lateral Raise;Front Raise;Cable Lateral Raise;Band Lateral Raise;Kettlebell Halo;Plate Front Raise;Arm Circle',
    rear: 'Rear Delt Fly;Face Pull;Reverse Pec Deck;Cable Rear Delt Fly;Band Face Pull;Band Pull-Apart;Suspension Y Fly;Prone Y Raise',
    biceps: 'Dumbbell Curl;Hammer Curl;Incline Dumbbell Curl;Barbell Curl;EZ Bar Curl;Cable Curl;Rope Hammer Curl;Kettlebell Curl;Band Curl;Suspension Curl',
    triceps: 'Triceps Pushdown;Rope Pushdown;Overhead Cable Extension;Dumbbell Overhead Extension;Dumbbell Kickback;Dumbbell Skull Crusher;Kettlebell Overhead Extension;EZ Bar Skull Crusher;Band Pushdown;Band Overhead Extension;Suspension Triceps Extension;Bench Dip;Close-Grip Push-up',
    legs: 'Leg Extension;Leg Curl;Seated Leg Curl;Stability Ball Leg Curl;Band Leg Curl;Slider Leg Curl;Suspension Leg Curl;Skater Squat',
    glutes: 'Barbell Hip Thrust;Dumbbell Hip Thrust;Dumbbell Glute Bridge;Kettlebell Glute Bridge;Hip Abduction;Glute Kickback Machine;Cable Glute Kickback;Mini Band Lateral Walk;Bodyweight Hip Thrust;Donkey Kick;Fire Hydrant',
    calves: 'Calf Raise Machine;Seated Calf Raise;Leg Press Calf Raise;Smith Machine Calf Raise;Dumbbell Calf Raise;Kettlebell Calf Raise;Calf Raise;Single-Leg Calf Raise',
    core: "Plank (sec);Dead Bug;Hollow Hold (sec);Reverse Crunch;Bicycle Crunch;Leg Raise;Cable Crunch;Ab Crunch Machine;Stability Ball Crunch;Stability Ball Stir the Pot;Ab Wheel Rollout;Hanging Knee Raise;Captain's Chair Knee Raise;Bear Plank (sec)",
    twist: 'Side Plank (sec);Russian Twist;Heel Tap;Pallof Press;Cable Woodchop;Band Pallof Press;Band Woodchop;Dumbbell Russian Twist;Dumbbell Side Bend;Kettlebell Around the World;Medicine Ball Russian Twist;Landmine Rotation',
    spine: 'Bird Dog;Superman;Back Extension;Glute Bridge',
    cardio: 'Jumping Jack (sec);Mountain Climber (sec);High Knees (sec);Skater Hop (sec);Shadow Boxing (sec);Bear Crawl (sec);Butt Kick (sec);Crab Walk (sec);Jump Squat;Burpee;Jump Rope (sec);Kettlebell Swing;Dumbbell Thruster;Kettlebell Thruster;Ball Slam;Wall Ball Shot;Battle Rope Waves (sec);Rowing Sprint (sec);Bike Sprint (sec);Incline Walk (sec);Elliptical Sprint (sec);Stair Climb (sec);Ski Machine Sprint (sec);Sled Push (sec);Box Step-over',
  };
  for (const k in MOVES) MOVES[k] = MOVES[k].split(';');
  // Focus -> movements in order. Short workouts use the first few.
  const FOCUS = {
    'Full body': ['squat', 'hpush', 'hpull', 'hinge', 'vpush', 'core', 'vpull', 'lunge'],
    'Upper body': ['hpush', 'hpull', 'vpush', 'vpull', 'delts', 'biceps', 'triceps', 'chest'],
    'Lower body': ['squat', 'hinge', 'lunge', 'glutes', 'legs', 'calves', 'core', 'squat'],
    'Push': ['hpush', 'vpush', 'chest', 'triceps', 'delts', 'hpush', 'triceps', 'core'],
    'Pull': ['vpull', 'hpull', 'hinge', 'biceps', 'rear', 'hpull', 'biceps', 'spine'],
    'Core': ['core', 'twist', 'spine', 'core', 'twist', 'core', 'spine', 'twist'],
    'Cardio': ['cardio', 'cardio', 'cardio', 'cardio', 'cardio', 'cardio', 'cardio', 'cardio'],
  };

  const EXERCISES = [];
  for (const group in LIST) {
    const [areas, text] = LIST[group];
    text.trim().split('\n').forEach((line) => {
      const [kind, needs, names] = line.trim().split('|');
      const all = needs ? needs.split('+').map((x) => x.split('/')) : [];
      names.split(';').forEach((name) => EXERCISES.push({ name, group, kind, needs: all, areas, secs: name.endsWith('(sec)') }));
    });
  }
  const api = { GEAR, EXERCISES, GROUPS: Object.keys(LIST), PLACES, MOVES, FOCUS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SLX = api;
})(this);
