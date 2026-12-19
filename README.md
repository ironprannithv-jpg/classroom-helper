# 4-in-1 Classroom Helper: setup

Everything here is free. Use a laptop with Chrome to set it up. The finished app opens on any laptop, phone or tablet in Chrome or Edge.

## 1. Create the database (about 10 minutes)

1. Go to supabase.com, sign up for free, and create a new project. Note the database password somewhere safe.
2. Open **SQL Editor**, click **New query**, paste everything from `supabase-setup.sql`, and click **Run**.
3. Open **Authentication > Users > Add user > Create new user**. Create one login for each teacher and the principal, and tick **Auto Confirm User**.
4. Back in **SQL Editor**, copy the three `insert into public.staff` lines from the end of `supabase-setup.sql`. Remove the `--` at the start, change the emails, names and subjects, and run them.
5. Open **Project Settings > API** (or the **Connect** button). Copy the **Project URL** and the **anon public** key into `config.js`.

## 2. Add your trained models

For each of the five Teachable Machine projects: **Export Model > Tensorflow.js > Download my model**. Unzip it, then put the three files (`model.json`, `metadata.json`, `weights.bin`) in the matching folder:

| Folder | Teachable Machine project | Classes (type them exactly like this) |
|---|---|---|
| `models/faces/` | Image | One per student, using the student's full name, plus `No one` |
| `models/uniform/` | Image | `Full uniform`, `ID card missing`, `Tie missing`, `Not in uniform` |
| `models/pose/` | Pose | `Writing`, `Looking sideways`, `Looking down at lap`, `Turning back` |
| `models/sounds/` | Already included (see below) | `Background Noise`, `Talking`, `Laughing` |
| `models/voices/` | Audio | `Background Noise`, one per student (full name), `Many voices` |

If you name a class differently, change the same name in `config.js`. A missing model just switches that part off.

The face check is already in `models/face-check/`. While the camera is on, it looks for smiling faces near the camera (up to about 1.5 metres away). It checks each face in two ways, by its expression scores and by a picture model we trained on 18,561 labelled face photos, and combines them. A laugh is flagged when the laughing sound and a smiling face come at the same moment. If no smiling face is seen, only a very clear laugh is flagged. Everything runs inside the browser: no picture or sound leaves the computer unless a flag saves its 20-second clip. Credits are in `models/face-check/CREDITS.txt`.

The sound model is already in `models/sounds/`. We trained it on public recordings of laughs, giggles, talking, coughs and room sounds (credits in `models/sounds/CREDITS.txt`). Giggles and chuckles count as `Laughing`. To use your own Teachable Machine audio model instead, replace the three files. Add a `Shouting` class if you want shouting flagged too.

## 3. Put it online (GitHub Pages)

1. Sign up at github.com and create a new **public** repository, for example `classroom-helper`.
2. Click **Add file > Upload files** and drag in everything from this folder: `index.html`, `app.js`, `config.js` and the `models` folder. Then click **Commit changes**.
3. Open **Settings > Pages**, set **Branch** to `main`, and click **Save**. After a minute, the link appears, for example `https://yourname.github.io/classroom-helper/`.

The camera only works on an `https://` link like this one. Double-clicking `index.html` on your computer won't work.

The anon key in `config.js` is safe to publish: the access rules in the database decide who sees what. Never put the database password or the `service_role` key in any file.

## 4. First run

1. Sign in as the class teacher. In **Students**, add each team member with exactly the same name used in the Faces and Voices models.
2. In **Classroom**, choose the period, tap **Turn on camera**, and allow the camera and microphone. Wait until the models show `ready`.
3. Tap **Start attendance**. Each student faces the camera for about 2 seconds. Tap **End attendance** to mark everyone not seen as Absent.
4. During a mock test, tap **Test in progress**. Laughing and giggling are listened for whenever the camera is on.
5. Sign in as the period teacher to review flags. Use **Student history** and **Alerts and summaries** to see the data.

## Good to know

- The free Supabase project pauses after a week with no use. Open the Supabase dashboard and click **Restore** to wake it.
- Free storage holds about 1 GB of clips, roughly 600 clips at the default quality.
- Clips are saved in WebM format and play in Chrome and Edge. The seek bar in a clip can look odd; the clip itself plays normally.
- When a student leaves, the class teacher taps **Student has left** in **Students**. This deletes all of that student's records and clips.
