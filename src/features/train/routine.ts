type ExType = "weighted" | "bodyweight" | "duration";
interface ExDef {
  name: string;
  type: ExType;
  profile: string[];
  level: string[];
  equipment?: string[];
}

const EXERCISES: Record<string, ExDef[]> = {
  chest: [
    {
      name: "Bench Press",
      type: "weighted",
      profile: ["compound", "push", "horizontal", "strength"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Incline Bench Press",
      type: "weighted",
      profile: ["compound", "push", "incline"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Decline Bench Press",
      type: "weighted",
      profile: ["compound", "push", "decline"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Dumbbell Press",
      type: "weighted",
      profile: ["compound", "push", "horizontal"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Incline Dumbbell Press",
      type: "weighted",
      profile: ["compound", "push", "incline"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Dumbbell Fly",
      type: "weighted",
      profile: ["isolation", "fly", "stretch"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Cable Fly",
      type: "weighted",
      profile: ["isolation", "fly", "cable"],
      level: ["intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Cable Crossover",
      type: "weighted",
      profile: ["isolation", "fly", "cable", "squeeze"],
      level: ["intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Pec Deck",
      type: "weighted",
      profile: ["isolation", "fly", "machine"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Low Cable Fly",
      type: "weighted",
      profile: ["isolation", "fly", "cable"],
      level: ["intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Hex Press",
      type: "weighted",
      profile: ["isolation", "squeeze"],
      level: ["intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Floor Press",
      type: "weighted",
      profile: ["compound", "push", "horizontal"],
      level: ["intermediate", "advanced"],
      equipment: ["home_gym", "full_gym"],
    },
    {
      name: "Push Up",
      type: "bodyweight",
      profile: ["compound", "push", "horizontal"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Diamond Push Up",
      type: "bodyweight",
      profile: ["compound", "push", "close"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Chest Dip",
      type: "bodyweight",
      profile: ["compound", "push", "decline"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Wide Push Up",
      type: "bodyweight",
      profile: ["compound", "push", "wide"],
      level: ["beginner", "intermediate"],
    },
    {
      name: "Pause Bench Press",
      type: "weighted",
      profile: ["compound", "push", "strength"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Dumbbell Pullover",
      type: "weighted",
      profile: ["compound", "stretch"],
      level: ["intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
  ],
  back: [
    {
      name: "Deadlift",
      type: "weighted",
      profile: ["compound", "hinge", "posterior", "strength"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Barbell Row",
      type: "weighted",
      profile: ["compound", "pull", "horizontal"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Dumbbell Row",
      type: "weighted",
      profile: ["compound", "pull", "horizontal"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Single Arm Dumbbell Row",
      type: "weighted",
      profile: ["compound", "pull", "horizontal"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Lat Pulldown",
      type: "weighted",
      profile: ["compound", "pull", "vertical"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Wide Grip Lat Pulldown",
      type: "weighted",
      profile: ["compound", "pull", "vertical"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Seated Cable Row",
      type: "weighted",
      profile: ["compound", "pull", "horizontal", "cable"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "T-Bar Row",
      type: "weighted",
      profile: ["compound", "pull", "horizontal"],
      level: ["intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Chest Supported Row",
      type: "weighted",
      profile: ["compound", "pull", "horizontal"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["home_gym", "full_gym"],
    },
    {
      name: "Face Pull",
      type: "weighted",
      profile: ["isolation", "pull", "rear"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Romanian Deadlift",
      type: "weighted",
      profile: ["compound", "hinge", "posterior"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Rack Pull",
      type: "weighted",
      profile: ["compound", "hinge", "strength"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Good Morning",
      type: "weighted",
      profile: ["compound", "hinge", "posterior"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Barbell Shrug",
      type: "weighted",
      profile: ["isolation", "trap"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Straight Arm Pulldown",
      type: "weighted",
      profile: ["isolation", "pull", "vertical"],
      level: ["intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Pull Up",
      type: "bodyweight",
      profile: ["compound", "pull", "vertical"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Chin Up",
      type: "bodyweight",
      profile: ["compound", "pull", "vertical"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Inverted Row",
      type: "bodyweight",
      profile: ["compound", "pull", "horizontal"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Australian Pull Up",
      type: "bodyweight",
      profile: ["compound", "pull", "horizontal"],
      level: ["beginner", "intermediate"],
    },
    {
      name: "Hyperextension",
      type: "weighted",
      profile: ["compound", "hinge", "posterior"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym", "home_gym"],
    },
  ],
  shoulders: [
    {
      name: "Overhead Press",
      type: "weighted",
      profile: ["compound", "push", "vertical", "strength"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Dumbbell Shoulder Press",
      type: "weighted",
      profile: ["compound", "push", "vertical"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Arnold Press",
      type: "weighted",
      profile: ["compound", "push", "vertical", "rotation"],
      level: ["intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Seated Dumbbell Press",
      type: "weighted",
      profile: ["compound", "push", "vertical"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Machine Shoulder Press",
      type: "weighted",
      profile: ["compound", "push", "vertical", "machine"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Push Press",
      type: "weighted",
      profile: ["compound", "push", "power"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Lateral Raise",
      type: "weighted",
      profile: ["isolation", "medial"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Cable Lateral Raise",
      type: "weighted",
      profile: ["isolation", "medial", "cable"],
      level: ["intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Front Raise",
      type: "weighted",
      profile: ["isolation", "anterior"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Rear Delt Fly",
      type: "weighted",
      profile: ["isolation", "posterior"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Bent Over Lateral Raise",
      type: "weighted",
      profile: ["isolation", "posterior"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Face Pull",
      type: "weighted",
      profile: ["isolation", "posterior", "cable"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Rope Face Pull",
      type: "weighted",
      profile: ["isolation", "posterior", "cable"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Upright Row",
      type: "weighted",
      profile: ["compound", "pull", "medial"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Landmine Press",
      type: "weighted",
      profile: ["compound", "push", "incline"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym", "home_gym"],
    },
    {
      name: "Pike Push Up",
      type: "bodyweight",
      profile: ["compound", "push", "vertical"],
      level: ["beginner", "intermediate"],
    },
    {
      name: "Handstand Push Up",
      type: "bodyweight",
      profile: ["compound", "push", "vertical"],
      level: ["advanced"],
    },
    {
      name: "Prone Rear Delt Raise",
      type: "weighted",
      profile: ["isolation", "posterior"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
  ],
  arms: [
    {
      name: "Barbell Curl",
      type: "weighted",
      profile: ["isolation", "biceps"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Dumbbell Curl",
      type: "weighted",
      profile: ["isolation", "biceps"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Hammer Curl",
      type: "weighted",
      profile: ["isolation", "biceps", "brachialis"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Incline Dumbbell Curl",
      type: "weighted",
      profile: ["isolation", "biceps", "stretch"],
      level: ["intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "EZ Bar Curl",
      type: "weighted",
      profile: ["isolation", "biceps"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["home_gym", "full_gym"],
    },
    {
      name: "Preacher Curl",
      type: "weighted",
      profile: ["isolation", "biceps", "peak"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Cable Curl",
      type: "weighted",
      profile: ["isolation", "biceps", "cable"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Concentration Curl",
      type: "weighted",
      profile: ["isolation", "biceps", "peak"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Zottman Curl",
      type: "weighted",
      profile: ["isolation", "biceps", "brachialis"],
      level: ["intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Tricep Pushdown",
      type: "weighted",
      profile: ["isolation", "triceps", "cable"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Skull Crusher",
      type: "weighted",
      profile: ["isolation", "triceps"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Overhead Tricep Extension",
      type: "weighted",
      profile: ["isolation", "triceps", "stretch"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Close Grip Bench Press",
      type: "weighted",
      profile: ["compound", "triceps", "strength"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Tricep Kickback",
      type: "weighted",
      profile: ["isolation", "triceps"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "JM Press",
      type: "weighted",
      profile: ["compound", "triceps"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Diamond Push Up",
      type: "bodyweight",
      profile: ["compound", "triceps"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Dip",
      type: "bodyweight",
      profile: ["compound", "triceps"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Bench Dip",
      type: "bodyweight",
      profile: ["compound", "triceps"],
      level: ["beginner", "intermediate"],
    },
    {
      name: "Chin Up",
      type: "bodyweight",
      profile: ["compound", "biceps"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Reverse Curl",
      type: "weighted",
      profile: ["isolation", "brachialis", "forearm"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Wrist Curl",
      type: "weighted",
      profile: ["isolation", "forearm"],
      level: ["beginner", "intermediate", "advanced"],
    },
  ],
  legs: [
    {
      name: "Squat",
      type: "weighted",
      profile: ["compound", "quad", "strength"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Front Squat",
      type: "weighted",
      profile: ["compound", "quad"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Box Squat",
      type: "weighted",
      profile: ["compound", "quad", "strength"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Goblet Squat",
      type: "weighted",
      profile: ["compound", "quad"],
      level: ["beginner", "intermediate"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Bulgarian Split Squat",
      type: "weighted",
      profile: ["compound", "quad", "unilateral"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Dumbbell Bulgarian Split Squat",
      type: "weighted",
      profile: ["compound", "quad", "unilateral"],
      level: ["intermediate", "advanced"],
      equipment: ["dumbbells", "home_gym", "full_gym"],
    },
    {
      name: "Leg Press",
      type: "weighted",
      profile: ["compound", "quad", "machine"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Hack Squat",
      type: "weighted",
      profile: ["compound", "quad", "machine"],
      level: ["intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Lunge",
      type: "weighted",
      profile: ["compound", "quad", "unilateral"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Walking Lunge",
      type: "weighted",
      profile: ["compound", "quad", "unilateral"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Reverse Lunge",
      type: "weighted",
      profile: ["compound", "quad", "unilateral"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Step Up",
      type: "weighted",
      profile: ["compound", "quad", "unilateral"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Romanian Deadlift",
      type: "weighted",
      profile: ["compound", "hamstring", "hinge"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Stiff Leg Deadlift",
      type: "weighted",
      profile: ["compound", "hamstring", "hinge"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Good Morning",
      type: "weighted",
      profile: ["compound", "hamstring", "hinge"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Nordic Curl",
      type: "bodyweight",
      profile: ["compound", "hamstring"],
      level: ["advanced"],
    },
    {
      name: "Leg Curl",
      type: "weighted",
      profile: ["isolation", "hamstring", "machine"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Leg Extension",
      type: "weighted",
      profile: ["isolation", "quad", "machine"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Hip Thrust",
      type: "weighted",
      profile: ["compound", "glute"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Single Leg Hip Thrust",
      type: "weighted",
      profile: ["compound", "glute", "unilateral"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Glute Bridge",
      type: "weighted",
      profile: ["compound", "glute"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Single Leg Deadlift",
      type: "weighted",
      profile: ["compound", "hamstring", "unilateral"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Calf Raise",
      type: "weighted",
      profile: ["isolation", "calf"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Seated Calf Raise",
      type: "weighted",
      profile: ["isolation", "calf"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Single Leg Calf Raise",
      type: "weighted",
      profile: ["isolation", "calf", "unilateral"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Pistol Squat",
      type: "bodyweight",
      profile: ["compound", "quad", "unilateral"],
      level: ["advanced"],
    },
    {
      name: "Bodyweight Squat",
      type: "bodyweight",
      profile: ["compound", "quad"],
      level: ["beginner", "intermediate"],
    },
    {
      name: "Donkey Kick",
      type: "bodyweight",
      profile: ["isolation", "glute"],
      level: ["beginner", "intermediate"],
    },
  ],
  core: [
    {
      name: "Plank",
      type: "duration",
      profile: ["stability", "anti-extension"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Side Plank",
      type: "duration",
      profile: ["stability", "anti-lateral"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Hollow Hold",
      type: "duration",
      profile: ["stability", "anti-extension"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Bird Dog",
      type: "duration",
      profile: ["stability", "compound"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Dead Bug",
      type: "bodyweight",
      profile: ["stability", "anti-extension"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Crunch",
      type: "bodyweight",
      profile: ["isolation", "flexion"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Reverse Crunch",
      type: "bodyweight",
      profile: ["isolation", "flexion", "lower"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Leg Raise",
      type: "bodyweight",
      profile: ["compound", "flexion", "lower"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Hanging Leg Raise",
      type: "bodyweight",
      profile: ["compound", "flexion", "lower"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Hanging Knee Raise",
      type: "bodyweight",
      profile: ["compound", "flexion", "lower"],
      level: ["beginner", "intermediate"],
    },
    {
      name: "Bicycle Crunch",
      type: "bodyweight",
      profile: ["compound", "flexion", "rotation"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Russian Twist",
      type: "bodyweight",
      profile: ["compound", "rotation"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "V Up",
      type: "bodyweight",
      profile: ["compound", "flexion"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Toes to Bar",
      type: "bodyweight",
      profile: ["compound", "flexion", "lower"],
      level: ["advanced"],
    },
    {
      name: "Ab Wheel Rollout",
      type: "bodyweight",
      profile: ["compound", "anti-extension"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Dragon Flag",
      type: "bodyweight",
      profile: ["compound", "anti-extension"],
      level: ["advanced"],
    },
    {
      name: "Cable Crunch",
      type: "weighted",
      profile: ["isolation", "flexion", "cable"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Pallof Press",
      type: "weighted",
      profile: ["compound", "anti-rotation", "cable"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Cable Wood Chop",
      type: "weighted",
      profile: ["compound", "rotation", "cable"],
      level: ["intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Suitcase Carry",
      type: "weighted",
      profile: ["compound", "anti-lateral"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Turkish Get Up",
      type: "weighted",
      profile: ["compound", "stability"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Weighted Russian Twist",
      type: "weighted",
      profile: ["compound", "rotation"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "L Sit",
      type: "duration",
      profile: ["stability", "compression"],
      level: ["advanced"],
    },
    {
      name: "Hollow Body Rock",
      type: "bodyweight",
      profile: ["compound", "anti-extension"],
      level: ["intermediate", "advanced"],
    },
  ],
  cardio: [
    {
      name: "Treadmill Run",
      type: "duration",
      profile: ["aerobic", "low-impact"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Cycling",
      type: "duration",
      profile: ["aerobic", "low-impact"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Jump Rope",
      type: "duration",
      profile: ["aerobic", "high-impact"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Rowing Machine",
      type: "duration",
      profile: ["aerobic", "full-body"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Stair Climber",
      type: "duration",
      profile: ["aerobic", "legs"],
      level: ["beginner", "intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Assault Bike",
      type: "duration",
      profile: ["anaerobic", "full-body"],
      level: ["intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Battle Ropes",
      type: "duration",
      profile: ["anaerobic", "upper"],
      level: ["intermediate", "advanced"],
      equipment: ["full_gym"],
    },
    {
      name: "Sprint",
      type: "duration",
      profile: ["anaerobic", "high-impact"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "High Knees",
      type: "duration",
      profile: ["aerobic", "high-impact"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Jumping Jack",
      type: "duration",
      profile: ["aerobic", "full-body"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Mountain Climber",
      type: "duration",
      profile: ["anaerobic", "core"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Bear Crawl",
      type: "duration",
      profile: ["aerobic", "full-body"],
      level: ["beginner", "intermediate", "advanced"],
    },
    {
      name: "Burpee",
      type: "bodyweight",
      profile: ["anaerobic", "full-body"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Box Jump",
      type: "bodyweight",
      profile: ["anaerobic", "power"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Kettlebell Swing",
      type: "weighted",
      profile: ["anaerobic", "posterior", "power"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Jumping Lunge",
      type: "bodyweight",
      profile: ["anaerobic", "legs", "power"],
      level: ["intermediate", "advanced"],
    },
    {
      name: "Incline Treadmill Walk",
      type: "duration",
      profile: ["aerobic", "low-impact"],
      level: ["beginner", "intermediate"],
    },
    {
      name: "Treadmill Walk",
      type: "duration",
      profile: ["aerobic", "low-impact"],
      level: ["beginner"],
    },
  ],
};

// ─── Generator Engine ─────────────────────────────────────────────────────────
interface GoalConfig {
  sets: [number, number];
  repsMin: number;
  repsMax: number;
  restSec: number;
  increment: Record<ExType, number>;
  preferProfiles: string[];
  exerciseCount: [number, number];
  rpe: number;
  hint: string;
}

const GOAL_CONFIG: Record<string, GoalConfig> = {
  hypertrophy: {
    sets: [3, 4],
    repsMin: 8,
    repsMax: 15,
    restSec: 90,
    increment: { weighted: 2.5, bodyweight: 0, duration: 0 },
    preferProfiles: ["isolation", "stretch", "squeeze", "fly"],
    exerciseCount: [5, 6],
    rpe: 7,
    hint: "Moderate weight · higher reps · short rest to maximise muscle tension.",
  },
  strength: {
    sets: [4, 5],
    repsMin: 3,
    repsMax: 6,
    restSec: 180,
    increment: { weighted: 5, bodyweight: 0, duration: 0 },
    preferProfiles: ["compound", "strength", "hinge", "push", "pull"],
    exerciseCount: [4, 5],
    rpe: 9,
    hint: "Heavy loads · low reps · long rest to maximise neural drive.",
  },
  endurance: {
    sets: [3, 4],
    repsMin: 15,
    repsMax: 25,
    restSec: 45,
    increment: { weighted: 1.25, bodyweight: 0, duration: 0 },
    preferProfiles: ["compound", "aerobic", "full-body"],
    exerciseCount: [5, 6],
    rpe: 6,
    hint: "High reps · lighter load · minimal rest for stamina and conditioning.",
  },
  fat_loss: {
    sets: [3, 4],
    repsMin: 12,
    repsMax: 20,
    restSec: 60,
    increment: { weighted: 1.25, bodyweight: 0, duration: 0 },
    preferProfiles: ["compound", "full-body", "power", "anaerobic"],
    exerciseCount: [5, 7],
    rpe: 7,
    hint: "Compound-heavy circuit · elevated heart rate · caloric burn focus.",
  },
  maintenance: {
    sets: [3, 3],
    repsMin: 8,
    repsMax: 12,
    restSec: 90,
    increment: { weighted: 2.5, bodyweight: 0, duration: 0 },
    preferProfiles: ["compound", "push", "pull", "hinge"],
    exerciseCount: [4, 5],
    rpe: 6,
    hint: "Balanced volume across compound and accessory movements.",
  },
};

const LEVEL_ACCESS: Record<string, string[]> = {
  beginner: ["beginner"],
  intermediate: ["beginner", "intermediate"],
  advanced: ["beginner", "intermediate", "advanced"],
};
const LEVEL_SETS_MOD: Record<string, number> = {
  beginner: -1,
  intermediate: 0,
  advanced: 1,
};

const EQUIPMENT_TYPES: Record<string, ExType[]> = {
  full_gym: ["weighted", "bodyweight", "duration"],
  home_gym: ["weighted", "bodyweight", "duration"],
  dumbbells: ["weighted", "bodyweight", "duration"],
  bodyweight: ["bodyweight", "duration"],
};

const COACH_NOTES: Record<string, string> = {
  "Bench Press":
    "Retract shoulder blades · drive feet into the floor for full-body tension.",
  Deadlift: "Brace hard before the pull · neutral spine throughout.",
  Squat: "Break hips and knees together · keep chest tall.",
  "Overhead Press":
    "Lock out at top · squeeze glutes to protect the lower back.",
  "Pull Up": "Dead-hang at the bottom for full lat stretch every rep.",
  "Romanian Deadlift":
    "Feel the hamstring stretch at the bottom · control the eccentric.",
  "Hip Thrust": "Drive through heels · squeeze glutes hard at the top.",
  "Lateral Raise": "Lead with elbows · slight forward lean · avoid shrugging.",
  Plank: "Squeeze glutes, quads and lats. Don't just hold still.",
  "Cable Fly": "Slight elbow bend throughout · focus on chest squeeze at peak.",
  "Bulgarian Split Squat":
    "Front foot far enough forward so knee tracks over mid-foot.",
  "Face Pull": "External-rotate at the top · elbows flare back and out.",
  "Ab Wheel Rollout":
    "Start on knees · go only as far as you hold neutral spine.",
  Burpee: "Strong plank in the down phase · explosive jump at the top.",
  "Pallof Press": "Resist the cable pull without rotating for the entire set.",
  "Tricep Pushdown": "Keep elbows pinned to sides · fully extend to lockout.",
  "Barbell Curl": "No swinging · upper arms stay stationary throughout.",
  "Nordic Curl": "Resist the descent with maximum effort · catch if needed.",
  "Battle Ropes": "Hips low · core braced · full amplitude waves.",
  "Hanging Leg Raise":
    "Avoid swinging · initiate with hip flexors not momentum.",
};

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

interface GeneratedExercise {
  id: string;
  name: string;
  type: ExType;
  order: number;
  targetSets: number;
  targetRepsMin: number;
  targetRepsMax: number;
  incrementKg: number;
  rpe: number;
  coachNote: string;
}

export interface GeneratedRoutine {
  exercises: GeneratedExercise[];
  hint: string;
  restBetweenSets: string;
  estimatedDuration: string;
}

export function generateRoutine(
  muscleGroup: string,
  goal: string,
  level: string,
  equipment: string,
): GeneratedRoutine | null {
  const gc = GOAL_CONFIG[goal];
  if (!gc) return null;

  const allowedTypes = EQUIPMENT_TYPES[equipment] ?? EQUIPMENT_TYPES.full_gym;
  const levelAccess = LEVEL_ACCESS[level] ?? LEVEL_ACCESS.intermediate;
  const setsMod = LEVEL_SETS_MOD[level] ?? 0;

  const pool = (EXERCISES[muscleGroup] ?? []).filter((ex) => {
    const levelOk = ex.level.some((l) => levelAccess.includes(l));
    const typeOk = allowedTypes.includes(ex.type);
    const equipOk =
      !ex.equipment ||
      ex.equipment.includes(equipment) ||
      equipment === "full_gym";
    return levelOk && typeOk && equipOk;
  });

  if (pool.length === 0) return null;

  // Score
  const scored = pool.map((ex) => ({
    ...ex,
    _score:
      (ex.profile?.filter((p) => gc.preferProfiles.includes(p)).length ?? 0) *
        3 +
      (!ex.equipment ? 1 : ex.equipment.includes(equipment) ? 2 : 0) +
      Math.random() * 1.5,
  }));
  scored.sort((a, b) => b._score - a._score);

  const [minEx, maxEx] = gc.exerciseCount;
  const targetCount = Math.min(
    pool.length,
    minEx + Math.floor(Math.random() * (maxEx - minEx + 1)),
  );

  // Pick with profile diversity
  const topHalf = scored.slice(0, Math.ceil(scored.length * 0.55));
  const candidates = [...topHalf, ...shuffle(scored.slice(topHalf.length))];
  const selected: typeof scored = [];
  const profileCount: Record<string, number> = {};
  for (const ex of candidates) {
    if (selected.length >= targetCount) break;
    const key = ex.profile?.[0] ?? "misc";
    profileCount[key] = (profileCount[key] ?? 0) + 1;
    if (profileCount[key] <= 2) selected.push(ex);
  }
  while (selected.length < Math.min(minEx, pool.length)) {
    const fill = candidates.find((e) => !selected.includes(e));
    if (fill) selected.push(fill);
    else break;
  }

  const [minSets, maxSets] = gc.sets;
  const baseSets =
    minSets + Math.floor(Math.random() * (maxSets - minSets + 1));

  const exercises: GeneratedExercise[] = selected.map((ex, i) => {
    const sets = Math.max(
      1,
      baseSets +
        setsMod +
        (i < 2 && ex.profile?.includes("compound") && goal === "strength"
          ? 1
          : 0),
    );
    const isDuration = ex.type === "duration";
    let rMin = gc.repsMin,
      rMax = gc.repsMax;
    if (isDuration) {
      rMin =
        goal === "strength"
          ? 20
          : goal === "endurance" || goal === "fat_loss"
            ? 40
            : 30;
      rMax =
        goal === "strength"
          ? 30
          : goal === "endurance" || goal === "fat_loss"
            ? 60
            : 45;
    }
    return {
      id: uid(),
      name: ex.name,
      type: ex.type,
      order: i + 1,
      targetSets: sets,
      targetRepsMin: rMin,
      targetRepsMax: rMax,
      incrementKg: ex.type === "weighted" ? gc.increment.weighted : 0,
      rpe: gc.rpe,
      coachNote:
        COACH_NOTES[ex.name] ??
        "Focus on controlled form and full range of motion.",
    };
  });

  const totalSets = exercises.reduce((s, e) => s + e.targetSets, 0);
  const estMin = Math.round(totalSets * (1.5 + gc.restSec / 60));

  return {
    exercises,
    hint: gc.hint,
    restBetweenSets: `${gc.restSec}s rest`,
    estimatedDuration: `${estMin - 5}–${estMin + 5} min`,
  };
}
