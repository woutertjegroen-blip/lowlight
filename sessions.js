// start/stop (seconds) are where the player begins and ends inside the untouched recording:
// it skips spoken introductions and the wake-up at the end. gain is in steps of 1.5 dB.
const SESSIONS = [
 {id:'nidra',kind:'Yoga Nidra',title:'Yoga Nidra for sleep',note:'A slow journey through the body',by:'Dr. Melissa West',file:'west-nidra-sleep.mp3',start:213.2,stop:1355,fade:15,gain:-3,art:'lake'},
 {id:'scan',kind:'Body scan',title:'Body scan for sleep',note:'Release tension, one part at a time',by:'Diana Winston',file:'winston-body-scan-sleep.mp3',start:11,stop:789,fade:9,art:'dune'},
 {id:'short',kind:'Yoga Nidra',title:'Short Yoga Nidra',note:'A quick full body scan',by:'Dr. Melissa West',file:'west-nidra-short.mp3',start:48.5,stop:572,fade:15,gain:-3,art:'still'},
 {id:'relax',kind:'Yoga Nidra',title:'Yoga Nidra to let go',note:'Breath and body, deeper and deeper',by:'Dr. Melissa West',file:'west-nidra-relax.mp3',start:43.7,stop:1375,fade:15,gain:-3,art:'wood'},
 {id:'ocean',kind:'Yoga Nidra',title:'Ocean Yoga Nidra',note:'Sink below the waves',by:'Dr. Melissa West',file:'west-nidra-ocean.mp3',start:162,stop:1505,fade:15,gain:-3,art:'sea'},
 {id:'long',kind:'Breathing',title:'Longer breath out',note:'In for 4, out for 6. Follow the tone with your eyes closed',cyc:[4,0,6,0],file:'breath-long.mp3',art:'sea'},
 {id:'478',kind:'Breathing',title:'4-7-8 breathing',note:'In for 4, hold for 7, out for 8',cyc:[4,7,8,0],file:'breath-calm478.mp3',art:'sea'},
 {id:'box',kind:'Breathing',title:'Box breathing',note:'In, hold, out, hold: 4 each',cyc:[4,4,4,4],file:'breath-box.mp3',art:'sea'},
 {id:'breath',kind:'Breathing',title:'Breathing meditation',note:'Follow your breath, for daytime',by:'Diana Winston',file:'winston-breathing.mp3',len:331,art:'still'},
 {id:'bsb',kind:'Meditation',title:'Breath, sound and body',note:'A longer sit, for daytime',by:'Diana Winston',file:'winston-breath-sound-body.mp3',len:720,art:'wood'},
 {id:'kind',kind:'Meditation',title:'Loving kindness',note:'Warmth for yourself and others',by:'Diana Winston',file:'winston-loving-kindness.mp3',len:571,art:'dune'}
];
const ND = '<a href="https://creativecommons.org/licenses/by-nd/4.0/">CC BY-ND 4.0</a>', W = (id, t) => `<a href="https://archive.org/details/${id}">${t}</a>`;
const CREDITS = [
 `Diana Winston, director of UCLA Mindful: body scan for sleep, breathing, breath, sound and body, and loving kindness. From <a href="https://www.uclahealth.org/uclamindful/guided-meditations">UCLA Mindful</a>, © The Regents of the University of California, <a href="https://creativecommons.org/licenses/by-nc-nd/4.0/">CC BY-NC-ND 4.0</a>.`,
 `Dr. Melissa West, Yoga with Melissa: ${W('430720P','Yoga Nidra for Sleep')} (<a href="https://creativecommons.org/licenses/by-nd/3.0/">CC BY-ND 3.0</a>), ${W('549-hd','10 min Yoga Nidra Full Body Scan')}, ${W('600-hd','Yoga Nidra for Relaxation')} and ${W('463YT','Yoga Nidra Ocean Meditation')} (${ND}). The sound was taken from the videos and converted to MP3.`,
 `The player starts after the spoken introduction and stops before the wake-up. The recordings themselves are complete and unedited. The makers did not endorse this app.`,
 `Background sounds and breathing tones were made for this app. Do not use it while driving. If holding your breath feels unpleasant, choose Longer breath out.`
];
const BEST = 'nidra', NEEDS = [['scan','My body feels tense'],['short','I want something short'],['long','I need to slow down'],['ocean','I am awake again']];
