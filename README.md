# Part: your AI assistant

One app with a particle face. Claude is the brain and ElevenLabs Nathaniel is the voice. Tap **Call Part** and just talk.

## Files
- `index.html`: the screen
- `app.js`: the live voice call (ElevenLabs agent `agent_3601m8jz9r6sepds6n80tmn9wyje`)
- `face.js`: the particle face. It moves with Part's real voice and reacts when you speak.
- `manifest.webmanifest`, `sw.js`, `icon-*.png`: these make it installable as an app

## Put it online from your phone (free, GitHub Pages)
1. In Chrome, go to github.com and sign up or sign in.
2. Tap **+**, then **New repository**. Name it `part`, set it to **Public**, and tap **Create repository**.
3. Tap **uploading an existing file**. Select **all** the files from the unzipped `part-app` folder, then tap **Commit changes**.
4. Go to the repo's **Settings → Pages**. Under "Branch", choose **main** and **/ (root)**, then tap **Save**.
5. Wait about a minute. Your app is at `https://YOUR-USERNAME.github.io/part/`.

## Install on Android
Open that link in Chrome, then tap **⋮ → Install app** (or **Add to Home screen**). Allow the microphone the first time you call.
Then remove the old "Part · AI Assistant" and ElevenLabs icons.

## Good to know
- Calls use your ElevenLabs credits. Anyone who has your app link can call Part, so keep the link to yourself.
- To change Part's voice, speed or personality, change the ElevenLabs agent. The app picks up the change automatically.
