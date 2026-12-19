// 4-in-1 Classroom Helper: settings. Change the values on the right; keep the names on the left.
window.APP_CONFIG = {
  // From Supabase > Project Settings > API (or the Connect button): Project URL and the anon public key
  SUPABASE_URL: 'https://vriirgbxbdmlholpbyqu.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZyaWlyZ2J4YmRtbGhvbHBieXF1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1MTIxNDQsImV4cCI6MjExMzA4ODE0NH0.rv5swrv9-gSx1hHhC2-6GOrOhZC6oZNK4k3wbAUr0JQ',

  CLASS_NAME: 'Class 9',
  SUBJECTS: ['Maths', 'Science', 'English', 'Tamil', 'Social Science', 'AI'],

  LATE_AFTER: '08:15',        // morning arrivals after this time are marked Late
  AFTERNOON_FROM: '12:00',    // attendance taken after this time is the Afternoon session
  TERM_START: '2026-10-01',   // "This term" on the History screen starts here
  YEAR_START: '2026-06-01',   // "Whole year" starts here

  // Folders holding each exported Teachable Machine model (model.json, metadata.json, weights.bin)
  MODELS: {
    faces: 'models/faces/',     // Image project: one class per student + "No one"
    uniform: 'models/uniform/', // Image project
    pose: 'models/pose/',       // Pose project
    sounds: 'models/sounds/',   // Already included: Background Noise, Talking, Laughing (giggles count as Laughing)
    voices: 'models/voices/',   // Audio project: one class per student + "Many voices"
    facecheck: 'models/face-check/' // Already included: face landmarks plus our smiling-face checker
  },

  // Class names exactly as typed in Teachable Machine
  NO_ONE_CLASS: 'No one',
  FULL_UNIFORM_CLASS: 'Full uniform',
  POSE_FLAG_CLASSES: ['Looking sideways', 'Looking down at lap', 'Turning back'],
  SOUND_FLAG_CLASSES: ['Laughing', 'Shouting'],
  VOICE_IGNORE_CLASSES: ['Background Noise', 'Many voices'],

  // Confidence rules
  FACE_MIN: 0.80,
  UNIFORM_MIN: 0.75,
  POSE_MIN: 0.70, POSE_SECONDS: 3,
  // Laughing. The sound model answers about every half second. "Two answers in a row" covers about 1.5 seconds of sound.
  SOUND_MIN_WITH_FACE: 0.80,   // a smiling face is seen: two answers in a row, one at least this sure (the other at least SOUND_SUPPORT)
  SMILE_MIN: 0.95,             // one look at a face counts as smiling at this score or more (0 to 1). Strict, so a straight face is
                               // almost never taken for a smile. Missing laughs with clear smiles? lower it to 0.90
  SMILE_LOOKS: 2,              // smiling looks needed in the last 2 seconds
  SOUND_MIN_ALONE: 0.98,       // no smiling face seen: two answers in a row, both at least this sure
  SOUND_MIN: 0.90, SOUND_SUPPORT: 0.30, // used only when the face check is not running
  VOICE_MIN: 0.70,
  FLAG_COOLDOWN_SECONDS: 20,   // no second flag of the same kind within this time

  // Clips: seconds kept before and after a flag
  CLIP_SECONDS_BEFORE: 10,
  CLIP_SECONDS_AFTER: 10,
  CLIP_BITRATE: 600000,        // about 1.5 MB per 20-second clip

  // Alerts
  ALERT_ATTENDANCE_BELOW: 75,
  ALERT_UNIFORM_PER_WEEK: 3,
  ALERT_FLAGS_IN_14_DAYS: 3
};
