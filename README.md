# Third Eye: setup

Everything here is free. Use a laptop with Chrome to set it up. The finished app opens on any laptop, phone or tablet in Chrome or Edge.

## 1. Create the database (about 10 minutes)

If your database was made before December 29, 2026, open **SQL Editor**, paste everything from `supabase-update.sql`, and click **Run** once. Nothing that is saved gets lost. For a new database, follow these steps:

1. Go to supabase.com, sign up for free, and create a new project. Note the database password somewhere safe.
2. Open **SQL Editor**, click **New query**, paste everything from `supabase-setup.sql`, and click **Run**.
3. Open **Authentication > Users > Add user > Create new user**. Create one login for each teacher and the principal, and tick **Auto Confirm User**.
4. Back in **SQL Editor**, copy the three `insert into public.staff` lines from the end of `supabase-setup.sql`. Remove the `--` at the start, change the emails, names and subjects, and run them.
5. Open **Project Settings > API** (or the **Connect** button). Copy the **Project URL** and the **anon public** key into `config.js`.

## 2. Teach the app your class

All networks are already included, so nothing has to be trained. The app learns your class from a few photos, on the **Students** page. Only the class teacher can do this. The app turns each photo into numbers and keeps only the numbers, in your own database. The photos and voice recordings themselves are not saved. When a student leaves, the numbers are deleted too.

| What | How |
|---|---|
| **Faces**, for attendance and for the names on flags | Tap **Face photos** at a student and choose 5 to 10 photos, or use the camera. From the front, a little to each side, in different light. If the student wears glasses: some with, some without. Only that student in the photo |
| **Uniform** | Tap **Uniform photos**. Choose who wears it (everyone, boys or girls) and what the photos show. Take at least 3, better 10 photos of the full uniform, of different students: the whole body, from the front, about 3 metres away. Then 2 or 3 photos with each thing missing: the ID card, the tie, or other clothes. Best of all is **Use the camera** in your own classroom |
| **Voices**, if you want | Tap **Voice** at a student. The student reads a short text aloud and whispers another one, about 35 seconds. Then the app can say who probably talked during a test. With **Voice of a teacher**, a teacher who talks during a test is not flagged |
| **Import a file** | Adds photos that were already turned into numbers |

- **Faces:** in tests with photos of Indian film actors, in classes of 40 with 5 photos each, 28,755 of 28,756 students were named right after three looks, nobody got a wrong name, and 12 of 7,200 looks at strangers got a name. When a head is turned more than about 35°, it is often not recognised. Teenagers were not tested, and brothers, sisters or twins can be mixed up.
- **Uniform:** in tests with photos from other colleges, 108 of 109 ID cards and 42 of 45 ties were found, and 2 of 160 people without a card and 0 of 175 without a tie seemed to have one. With six photos of the full uniform from other places, 97% of other clothes were noticed after five students in uniform and five others had stood in front of the camera (80% with the photos alone). About 2 in 1,000 students in uniform were called wrong, and 2 in 100 were `Not sure`. A white shirt instead of a light grey one, for example, can be missed.
- **Voices:** in tests with 107 people, in classes of 40, about 4 seconds of normal talking were enough to name 95% of the voices, 82% of whispers and 73% of low mumbling. Nearly all others got no name; fewer than 1 in 100 got a wrong one. If a voice was not learned, the app may take it for another student's (up to 10% of the time), so learn all or none. Laughing is not named by the voice.

What the model folders are for:

| Folder | What it does |
|---|---|
| `models/known-faces/` | Turns a face into numbers |
| `models/uniform-check/` | Looks at the clothes, the tie and the ID card |
| `models/known-voices/` | Turns speech into numbers |
| `models/look/` | Haircut, shoes and socks |
| `models/pose/`, `models/eyes/`, `models/body/` | During a test: where the head and the eyes point, also when only head and shoulders can be seen |
| `models/finder/`, `models/phones/` | Finds people, and phones |
| `models/sounds/` | The ear: laughing, talking and muttering |
| `models/face-check/` | Finds faces, and smiles |

**Uniform.** Right after attendance, the student stands about 3 metres away and looks at the camera. The app answers `Full uniform`, `ID card missing`, `Tie missing`, `Not in uniform`, or `Not sure`. While the camera is on, the app also gets to know the classroom by itself: in the same room and light, students in full uniform look very much alike, and other clothes don't. So it compares the students with each other too, and judges those who came first once more. An answer that was saved can therefore change a few minutes later. Without photos of the uniform, this step is left out.

**Haircut, shoes and socks.** The front of the head is looked at together with the uniform. Then the student shows a side, the back and the other side of the head. The app looks at the shoes while the student turns. At the end, the student lifts the trouser leg a little to show the socks; this step is left out when the app has already seen them, or when the shoes are certainly wrong. The computer says each step aloud. Together with the uniform it takes about 20 to 30 seconds for each student. During a test this check is off. If something is not as it should be, or is not shown, a flag is saved with the name and a picture. The picture is deleted as soon as a teacher marks the flag Correct or Wrong. When the app is not sure, the flag says "please look".

| What is flagged | For | In our tests |
|---|---|---|
| Hair over the ears | boys | 95% of 416 heads found; 4% of 526 called wrong by mistake |
| Fringe on the eyebrows | boys | 92% of 132 found; 3% of 563 called wrong by mistake |
| Hair on the collar, from behind | boys | 90% of 181 found; 3% of 299 called wrong by mistake |
| Special haircut (spikes, strips, very tall hair, lines, one side longer) | boys | 91% of 209 found; 1% of 971 called wrong by mistake |
| Long hair not tied | girls | 92% of 568 found; 2% of 1,223 called wrong by mistake |
| Coloured hair | everyone | 96% of 315 found; 3% of 414 called wrong by mistake |
| Shoes not black | everyone | 96% of 982 people found; 4% of 302 called wrong by mistake |
| Socks not black, or no socks | everyone | 98% of 650 found; 2% of 452 called wrong by mistake |

- Choose the haircut rule (boys or girls) for each student in **Students**. The app never guesses it. Students who are excused (religion, health, a shaved head or any other reason) are ticked there once and are not checked. A covered head, such as a turban or a scarf, is not judged either. The app then says that the haircut was not checked.
- Without a rule, only coloured hair is checked.
- If a teacher marks a flag as **Wrong**, the same thing is not flagged again for that student for a week, unless the app is clearly surer. Shoes and socks can change every day, so for them this counts only after a "please look".
- The app also learns from the whole class: when a reason was marked **Wrong** more often than **Correct** in the last 30 days, the app has to be surer before it flags that reason again.
- Turn **Uniform** and **Shoes and socks** off on PT days, with the buttons on the Classroom screen. To check one student again, pick the name there and tap **Check**.
- With black trousers, the app can't see where black socks begin. It then only notices socks of another colour.
- The student must stand alone in front of the camera, with the whole body in the picture for the shoes, in good light. The camera should be about as high as a table. If the head is too small in the picture, the app says "Come a little closer".
- Two networks were trained for these tests, and each photo was tested with one that had not learned from it. The app uses both, merged into one. For the fringe, hair on the collar and hair colour, the network of the uniform check is asked too when the first answer is not clear. It needs photos of the full uniform; without them, about 2 in 100 fewer are found and slightly more are wrong. The limits (from which answer on something is flagged) were set with the same answers, so in class it may do a little worse. Haircuts and hair colours that were not clear even to the eye were left out. Most of the people are adults from other countries, so test it in your own class. Of 90 photos of four Indian cricketers with ordinary haircuts and black hair, which also helped to set the limits, three were called special, and nothing else was flagged. In the app four sides are compared, so something that shows only from one side counts less. A special haircut always gets a "please look". For the socks, the trouser legs in the photos were lifted on the computer.

**During a test** the app watches for these signs. Each one is only a "please check": a teacher always watches the clip and decides.

| Sign | How it is noticed |
|---|---|
| Looking sideways, turning back, looking down at the lap | The head stays away from that student's own normal direction for about 3 seconds |
| Eyes looking sideways | The head stays still, but the eyes point to a side for about 4 seconds. Looking up to think, or down at their own book lying to one side, is left alone |
| Repeated peeks | 4 short looks in the same direction within 40 seconds |
| Two students facing each other, leaning to a neighbour | Two heads turned towards each other, or much closer than usual |
| Out of the seat | The student stands up, leaves the usual place, or can't be seen for 10 seconds |
| Phone in view | A phone is seen several times in the same place |
| Muttering | Whispering, mumbling or talking for about 3 seconds. If someone's lips are moving too, the flag says "heard and seen". The flag also says who it probably was, when the face or the voice is known |
| Camera covered | The picture suddenly turns dark or flat |

For the first 10 seconds of a test, everyone should look to the front and then start writing: the app learns how each student sits. Each student is followed separately, with a box on the screen. The message gives the student's name when the face is known, says which side of the screen the student is on, and how many signs that student has shown in the last 5 minutes. If more than half of the class turns or gets up at the same moment (somebody came in, or the test is over), nobody is flagged for it.

What to expect:

- **Near the camera (up to about 3 metres):** in mock tests made on the computer from photos of new people, 97% of the cheating moments were flagged, with about 2 wrong flags an hour for each student. Eyes-only looks were caught 94% of the time. The eye check works better for some people than for others, and not through dark glasses.
- **Further away, or bent low over the paper:** the camera can't see the face, so the app follows the head and shoulders instead. In mock tests made from photos of three classrooms that the networks had never seen, 94.9% of the moments when a student turned back or looked far away were flagged, with about 4 wrong flags an hour for each student. More than half of the wrong ones came when a student looked up or raised a hand. The hardest cases are long hair seen from the side and heads bent so low that only hair is in view.
- **Phones:** a phone in the hand or at the ear, in clear view, was found in 96% of 271 photos of new people, and in 79% of everyday photos, where many phones are small. In photos of a full class, with small and half-hidden phones, about 6 of 10 were found. Of 1,000 desks in a lesson without phones, 5 were taken for a phone by mistake. A dark pouch, a calculator or a pen in a hand can look like a phone, so look at the clip.
- **Muttering:** in mock tests with people the network had never heard, 98.5% of the whispering and mumbling was flagged, with 4 wrong flags in 7 hours of fans, pens, pages, coughs and sudden sounds. It is heard only when it is about as loud as the room or louder, so keep the laptop close to the students being watched.
- **Real films:** the numbers above come from mock tests, and real rooms are harder. In four films of real people that the app had never seen, 7 of 9 flags were right, and 2 of 7 cheating moments were found. A phone held low, a book in the lap and students standing up were missed. After that, noticing students who stand up was added. The newest version was shown the same films again: 5 of 7 moments were found, and 8 of 9 flags were right. Reading a book in the lap was still missed. In one more new film of 12 seconds, the phone of a student at the back was missed, and a hand with a pencil was called a phone. Watch the clip before you decide anything.

It can't catch everything, and some flags will be wrong. For the best results, put the camera at about the students' eye height, 1 to 3 metres in front of them, in good light. The teacher should walk behind the camera: anyone who stays in its view for more than 10 seconds may be watched like a student. The settings are in `config.js` under *During a test*. Credits are in the model folders. People are found with a ready-made object finder by Google (`models/finder/`, 12 MB). Phones are found with a second, stronger finder that we trained further (`models/phones/`, 18 MB). It works beside the app and is ready a little later than the rest, so turn the camera on a minute before a test. On a fast computer (8 or more processor threads) two of them work side by side. A fast computer also uses the sharper picture of the webcam (1920 x 1080, if the webcam can do that), so that students further away are seen more clearly. On a very slow computer the head-and-shoulders part switches itself off, and the finder for people looks for phones too.

The face check is already in `models/face-check/`. While the camera is on, it looks for smiling faces near the camera (up to about 1.5 metres away). It checks each face in two ways, by its expression scores and by a picture network we trained further on 18,561 labelled face photos, and combines them: right for 93% of 4,396 new faces. A laugh is flagged when the laughing sound and a smiling face come at the same moment. If no smiling face is seen, only a clear laugh is flagged. When the smiling face is known, the flag says who it probably was. Everything runs inside the browser: no picture or sound leaves the computer unless a flag saves its 20-second clip. Credits are in `models/face-check/CREDITS.txt`.

The ear is already in `models/sounds/`. It is one network that hears laughing, talking and muttering, and answers every half second. On 6,000 two-second sounds from new people it is right 94% of the time. In mock tests, 91.3% of laughs were flagged when a smiling face was in view (group laughter 98.6%, giggles 80.7%) and 69.3% when no smiling face could be seen, with 2 wrong flags in an hour of non-stop talking. Credits are in `models/sounds/CREDITS.txt`.

## 3. Put it online (GitHub Pages)

1. Sign up at github.com and create a new **public** repository, for example `third-eye`.
2. Click **Add file > Upload files** and drag in everything from this folder: `index.html`, `app.js`, `config.js`, `icon.svg` and the `models` folder. Then click **Commit changes**.
3. Open **Settings > Pages**, set **Branch** to `main`, and click **Save**. After a minute, the link appears, for example `https://yourname.github.io/third-eye/`.

The camera only works on an `https://` link like this one. Double-clicking `index.html` on your computer won't work.

The anon key in `config.js` is safe to publish: the access rules in the database decide who sees what. Never put the database password or the `service_role` key in any file.

## 4. First run

1. Sign in as the class teacher. In **Students**, add each student, then the face photos and the photos of the uniform. A name, roll number, class or parent contact can be changed later with **Edit**.
2. In **Classroom**, choose the period, tap **Turn on camera**, and allow the camera and microphone. Wait until the models show `ready`.
3. Tap **Start attendance**. Each student faces the camera for about 2 seconds, and then follows the steps of the uniform, haircut, shoe and sock check. Tap **End attendance**: the app shows who was not seen and asks before it marks them absent.
4. For a test, ask everyone to look to the front, tap **Start test**, and let them begin writing. Tap **End test** when it is over. Laughing and giggling are listened for whenever the camera is on.
5. Sign in as the period teacher to review flags. **History** shows the attendance, uniform and discipline of each student, and **Alerts and messages** shows who needs attention and the messages for parents.

## Good to know

- If the internet drops, the app keeps the new records and clips on the computer and sends them when the connection is back. Don't close the page until it says everything is saved.
- The free Supabase project pauses after a week with no use. Open the Supabase dashboard and click **Restore** to wake it.
- Free storage holds about 1 GB of clips, roughly 600 clips at the default quality. The pictures of haircut and shoe flags are small and are deleted after the review.
- Clips are saved in WebM format and play in Chrome and Edge.
- When a student leaves, the class teacher taps **Student has left** in **Students**. This deletes all of that student's records and clips.
