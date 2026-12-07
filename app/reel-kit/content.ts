export const GROUPS: [title: string, ids: string[]][] = [
  ["Story and character", ["stickmanskill", "faceless-shorts", "roblox-story-shorts", "scale-shorts", "hooded-cat-reel", "hooded-cat-hindi-reel"]],
  ["Talking reels", ["split-panel-talking-reel", "night-court-talking-reel", "styled-split-reel"]],
  ["Clipping and editing", ["podcast-clipper", "stream-clips", "trial-reel-video-editor", "famous-repurpose-ig"]],
  ["Motion, promo and news", ["brand-motion-reel", "excalidraw-explainer-video", "visual-explainer-reel", "launch-video", "site-pitch-video", "daily-news-reel"]],
  ["Long-form YouTube", ["long-form-faceful-orange-paper-edit", "long-form-faceless-orange-paper-edit"]],
];

export const ICONS: Record<string, string> = {
  reel: '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M10.5 9.5v5l4-2.5z" fill="currentColor"/>',
  lang: '<path d="M4 5h8M8 3v2M5.5 5c.8 3 3 5.5 6 6.5M10.5 5c-.8 3-3 5.5-6 6.5"/><path d="M13 21l4-9 4 9M14.5 18h5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
  slash: '<rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="M13.5 8l-3 8"/>',
  loop: '<path d="M4 12a8 8 0 0 1 13.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 0 1-13.7 5.6L4 15.5M4 20v-4.5h4.5"/>',
};

export const FEATURES: [icon: string, title: string, body: string][] = [
  ["reel", "Finished reels", "Script, voice, word-timed captions, sound and music in one MP4. No editing timeline."],
  ["lang", "Hindi + English", "Write and caption in Hindi or English. The hooded-cat skill has its own Hindi version."],
  ["mic", "Your voice or a free one", "Drop in your own voiceover, or let the skill use a free local AI voice."],
  ["grid", "Eighteen skills", "3D stickman, Roblox stories, podcast and stream clips, launch videos, news reels and more."],
  ["slash", "One slash command", "Each skill runs as a command in Claude. Type it with a topic and go."],
  ["loop", "Respin your winners", "Turn a reel that already worked into a fresh variant with a new hook and cut."],
];

export type Preview = { id: string; prompt: string; steps: string[]; out: string };

export const PREVIEWS: Preview[] = [
  { id: "stickmanskill", prompt: "make a 30 second short: what happens if you never sleep for a week", steps: ["Writing the script and beats", "Building the 3D Blender world", "Animating the stick figures", "Voiceover, captions and SFX"], out: "stickman-never-sleep.mp4 · 9:16 · 0:30" },
  { id: "hooded-cat-reel", prompt: "explain why we dream, use the foggy forest image", steps: ["Writing the dialogue for the cat", "Generating the deep voice", "Syncing captions to the voice", "Mixing the lo-fi bed"], out: "hooded-cat-dreams.mp4 · 9:16 · 0:42" },
  { id: "excalidraw-explainer-video", prompt: "here is my voiceover.mp3, make it a 9:16 reel", steps: ["Transcribing the voiceover", "Planning the drawings per line", "Drawing boxes, arrows and neon words", "Syncing every word to the audio"], out: "explainer-reel.mp4 · 9:16 · 0:55" },
];

export const FAQ: [question: string, answer: string][] = [
  ["What is the Reel Kit?", "A set of twenty-one Claude skills. Each one is a full workflow that turns a topic, a script, a voiceover or your camera footage into a finished video with voice, captions and music."],
  ["What do I need to run it?", "Claude with the skills added. Some skills render on your own computer: the stickman skill uses Blender and Faceless Shorts renders locally with a free voice."],
  ["Does it work in Hindi?", "Yes. Most skills take Hindi or English, and the hooded-cat skill has a Hindi version built around the ElevenLabs “Harsh – Deep Whisper” voice."],
  ["Do I need paid voice tools?", "Not for most skills. Faceless Shorts and the stickman skill use free voices, and several skills use your own voiceover. The Hindi hooded-cat reel uses an MP3 you make in ElevenLabs."],
  ["Can it clip my long videos?", "Yes. The podcast clipper turns a podcast, interview or talk into 20 to 60 second vertical clips, and stream clips does the same for livestreams, with facecam on top and gameplay below."],
  ["Can I use my own voice?", "Yes. The split reel, split-panel, night court and Excalidraw skills are built around your own voiceover or talking-head video."],
  ["Which formats do I get?", "9:16 for Shorts, Reels and TikTok. The Excalidraw explainer, the visual explainer and both orange paper edits also render 16:9 for long-form YouTube."],
  ["Can I post the videos anywhere?", "You render the files yourself, so you can post them to any platform you like."],
];
