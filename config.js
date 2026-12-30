// Third Eye: settings. Change the values on the right; keep the names on the left.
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

  // Folders holding each network. All of them are included. Faces, the uniform and voices are learned on the Students page
  MODELS: {
    who: 'models/known-faces/', // Already included: turns a face into numbers, so that a few photos of each student are enough
    wear: 'models/uniform-check/', // Already included: looks at the clothes, and compares them with the photos of the full uniform
    pose: 'models/pose/',       // Already included: head direction, used during a test
    eyes: 'models/eyes/',       // Already included: where the eyes point, used during a test
    body: 'models/body/',       // Already included: head direction from head and shoulders, for faces that cannot be seen
    finder: ['models/finder/', 'https://huggingface.co/litert-community/MediaPipe-ObjectDetector-EfficientDet-Lite2/resolve/main/efficientdet_lite2_float16.tflite'],   // Already included: Google's ready-made object finder for people (and for phones, if the finder below cannot run). The second address is a spare copy
    look: 'models/look/',       // Already included: looks at the hair, the shoes and the socks, for the haircut and shoe check
    phones: 'models/phones/',   // Already included: a stronger finder for phones. It works beside the app, on another part of the processor
    sounds: 'models/sounds/',   // Already included: the ear, for laughing and muttering
    voices: 'models/known-voices/', // Already included: turns speech into numbers, so that half a minute of reading from each student is enough
    facecheck: 'models/face-check/' // Already included: face landmarks plus our smiling-face checker
  },

  // Camera picture size. 0: the app chooses (1920 x 1080 on a fast computer, otherwise 1280 x 720). A bigger picture shows students further away more clearly; 640 x 480 is lighter for a slow laptop
  CAMERA_WIDTH: 0, CAMERA_HEIGHT: 0,

  // Class names
  NO_ONE_CLASS: 'No one',
  FULL_UNIFORM_CLASS: 'Full uniform',
  POSE_FLAG_CLASSES: ['Looking sideways', 'Eyes looking sideways', 'Looking down at lap', 'Turning back', 'Repeated peeks', 'Two students facing each other', 'Leaning to a neighbour', 'Out of the seat', 'Phone in view', 'Camera covered'],
  SOUND_FLAG_CLASSES: ['Laughing', 'Shouting'],

  // Confidence rules
  FACE_MIN: 0.80, FACE_LOOKS: 3,   // attendance: how sure, and how many looks at the same face are put together
  FACE_PIXELS: 12,             // the eyes must be at least this many camera pixels apart: up to about 4 metres away with a normal webcam
  UNIFORM_MIN: 0.75,

  // During a test. Every student near the camera is followed separately. Degrees are measured from that student's own normal direction.
  TEST_LEARN_SECONDS: 10,      // when a test starts, it first learns how each student normally sits
  TEST_SIDE: 24,               // head turned this many degrees or more to a side: looking sideways. Too many wrong flags? raise it to 28 or 30
  TEST_BACK: 65,               // turned this many degrees or more: turning back
  TEST_DOWN: 15,               // head bent this many degrees lower than usual: looking down at the lap
  WRITE_BEND: 27,              // how far heads are usually bent for writing. Only for students who have not started to write yet
  TEST_EARLY: 10, TEST_EARLY_SECONDS: 25,   // while a student is still new, all lines are up to this many degrees higher; this goes away within this many seconds
  EYE_RISE: 20,                // eyes lifted more than this above their usual (desk) level count as looking up, not as looking at a neighbour's paper
  EYE_LINE: 19, EYE_MIN: 0.6, EYE_SECONDS: 4,   // head still, but the eyes point this many degrees or more to a side of their usual direction, on average over this many seconds
  EYE_SIDE: 22,                // the same for one single look (used for quick peeks)
  DESK_MORE: 14, DESK_LOW: 24, DESK_RISE: 16,   // own book or paper lying to a side: the two lines above go up by up to the first number when the eyes look down this low (degrees) and are lifted less than the third number above their usual level
  EYE_UNDER: 26,               // eyes this many degrees higher than a bent head: not read, nearly always a mistake (a cap, glasses, hair)
  EYE_MIN_PIXELS: 27,          // eyes are read only when a face is close enough: this many camera pixels between the outer corners of the eyes
  PEEKS: 4, PEEK_SECONDS: 40, PEEK_SPREAD: 18,   // this many short looks in the same direction within this many seconds: repeated peeks. The third number: how many degrees they may differ
  PEEK_MIN: 0.7, PEEK_ONE: 0.95,   // the score a peek needs when it was seen in two or more looks, and when it was seen in only one
  SEAT_MOVE: 1.8, AWAY_SECONDS: 10,   // a face this many face-widths away from its usual place, or not seen for this long: out of the seat
  LEAN_TO: 0.65,               // two neighbours' heads closer than this part of their usual distance: leaning to a neighbour
  FACING_SIDE: 16, FACING_MIN: 0.6,   // two neighbours turned towards each other by this many degrees or more at the same moment
  PERSON_MIN: 0.35, PERSON_PIXELS: 45, PEOPLE_MAX: 48,   // people: how sure the finder must be, the smallest width in camera pixels, and how many are followed
  PERSON_SURE: 0.75,           // a flag needs a student the finder was this sure about once (or a little less sure, but several times)
  // Head and shoulders, for students whose face can't be seen. Every look is compared with that student's own earlier looks: how far to the side or backwards, and how unusual
  BODY_LINE: 36, BODY_SOFT: 8,   // the line for "turned", in degrees (both added up). Too many wrong flags? raise it to 45 or 55. Too many missed? lower it to 30
  BODY_EARLY: 14, BODY_EARLY_SECONDS: 600,   // stricter at the start of a test, when it does not know the students yet: the line starts this much higher and comes down over this many seconds
  BODY_SECONDS: 3, BODY_MIN: 0.8, BODY_LOOKS: 3,   // a flag needs this average score over this many seconds, with at least this many looks
  BODY_REMEMBER: 900, BODY_REMEMBER_EVERY: 2,   // how far back it remembers how a student sits, in seconds, and how often it notes it down
  BODY_AWAY: 30,               // turned by this much or more: this moment does not count when the app learns how the student's face usually points
  GONE_MIN: 0.6,               // from here on a hidden face counts as a second sign: about "visible in 3 of 4 looks before"
  BODY_MOVE: 1.5, BODY_SIZE: 1.5,   // the head is suddenly this many heads away from its usual place, or this many times bigger or smaller: that is somebody else's head
  BODY_NEAR: 0.07,             // heads higher than this part of the picture's width are read more surely: the strict start (BODY_EARLY) is made smaller for them
  BODY_AGREE: 15,              // head and shoulders this near to normal (in degrees) say "not turned"; they must agree when a face is hidden most of the time
  BODY_NEW_USUAL: 10,          // a way of sitting that lasts longer than this many seconds becomes usual for that student
  BODY_SAME: 5, BODY_PLACE: 120,   // not flagged when the student sat just like this this many times before; the second number: how much the place of the head counts
  BODY_BACK: -0.35, BODY_HAIR: [1.5, 1.06, 0.36, 6.7, -2.88],   // only hair in view: from where on "turned round or bent low?" is checked, and the weights of the four facts that decide it
  BODY_MS: 120,                // the time one round of head-and-shoulder looks may take, in thousandths of a second
  PHONE_LINE: 0.6, PHONE_LOOKS: 3, PHONE_OF: 8, PHONE_MEAN: 0.5, PHONE_ROW: [0.3, 0.52], PHONE_SECONDS: 2,   // phones: the score needed in one look, in how many of the last looks at the same place, or on average over all of them, or five times in a row (the least and the average), and for how long it must be seen. Too many wrong flags? raise the first number by 0.1
  PHONE_EVERY_SECONDS: 0.7, PHONE_AGAIN_SECONDS: 600, PHONE_MIN: 0.4,   // how often to look, the wait before a second flag for the same place, and the score needed when only the old finder can run
  COVER_FLAT: 0.35, COVER_DARK: 0.25,   // camera covered: the picture is this much flatter or darker than at the start of the test
  POSE_MIN: 0.75, POSE_SECONDS: 3,   // a flag needs an average score of at least this much over this many seconds
  // Sounds. Every half second the ear network gives a score from 0 to 1 for each kind of sound in the newest 2 seconds
  MUTTER_MIN: 0.80, MUTTER_ANSWERS: 2,   // muttering: the average score of this many answers in a row (2 answers: 2.5 seconds of sound)
  MUTTER_LONG_MIN: 0.80, MUTTER_LONG_ANSWERS: 3,   // and the average over this many, so that a cough or a falling pen is not enough (not needed when somebody's lips are moving). Too many wrong flags? raise it to 0.9
  LIPS_MIN: 0.014,             // how much a mouth must open and close to count as moving lips
  // Laughing
  SOUND_MIN_WITH_FACE: 0.50, SOUND_SUPPORT: 0.20,   // a smiling face is seen: two answers in a row, one at least this sure and the other at least the second number
  SMILE_MIN: 0.95,             // one look at a face counts as smiling at this score or more (0 to 1). Strict, so a straight face is
                               // almost never taken for a smile. Missing laughs with clear smiles? lower it to 0.90
  SMILE_LOOKS: 2,              // smiling looks needed in the last 2 seconds
  SOUND_POINTS: 4, SOUND_STEP: 0.50,   // no smiling face seen: sure answers add points, unsure ones take some away (the second number is taken away every time), and this many points make a flag. Too many wrong flags? raise the points to 6
  VOICE_MIN: 0.70,
  FLAG_COOLDOWN_SECONDS: 20,   // no second flag of the same kind within this time. In a test, a student who went back to work and then does it again can be flagged as soon as the first clip is complete

  // Haircut, shoes and socks. Each student shows the front, a side and the back of the head, then the shoes and socks from 3 metres
  LOOK_UNIFORM: true, LOOK_HAIR: true, LOOK_FEET: true,   // which checks are on when the page opens. The teacher can switch each of them on the Classroom screen
  LOOK_STEP_SECONDS: 10,       // how long a student has for one step (twice as long for the shoes). After that, "not shown" is flagged
  LOOK_NEAR: 56,               // the head must be at least this many camera pixels high for the haircut check
  LOOK_TIMES: 2,               // looks at each side, and their average counts. Up to two more when the answers differ a lot, because then the student was still moving
  LOOK_SURE: 0.75,             // less sure than this: the flag says "please look"
  LOOK_VOICE: true,            // the computer says each step aloud, because a student who has turned around cannot read the screen

  // Clips: seconds kept before and after a flag
  CLIP_SECONDS_BEFORE: 10,
  CLIP_SECONDS_AFTER: 10,
  CLIP_BITRATE: 600000,        // about 1.5 MB per 20-second clip

  // Alerts
  ALERT_ATTENDANCE_BELOW: 75,
  ALERT_UNIFORM_PER_WEEK: 3,
  ALERT_FLAGS_IN_14_DAYS: 3
};
