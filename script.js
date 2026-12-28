(() => {
	const journal = document.querySelector('.journal');
	const leftPage = document.getElementById('left-page');
	const rightPage = document.getElementById('right-page');
	const extraPage = document.getElementById('extra-page');
	const ghostInfo = document.getElementById('ghost-info');
	const ghostScrollbar = document.getElementById('ghost-scrollbar');
	const sectionTabs = document.querySelector('.section-tabs');
	const leftContent = document.getElementById('left-content');
	const rightContent = document.getElementById('right-content');
	const previous = document.getElementById('previous');
	const next = document.getElementById('next');
	const mobilePageLabel = document.getElementById('mobile-page-label');
	const mobilePageRange = document.getElementById('mobile-page-range');
	const pages = new Map([...document.querySelectorAll('.page-data')].map(page => [Number(page.dataset.page), page]));
	const journalData = typeof JOURNAL_DATA === 'undefined' ? null : JOURNAL_DATA;
	const ghostNames = [...document.querySelectorAll('.ghost-name[data-ghost]')].map(button => button.dataset.ghost);
	const evidenceRows = journalData?.evidence || [...document.querySelectorAll('.evidence-option[data-evidence]')].map(row => [row.dataset.evidence, row.querySelector('small')?.textContent || '']);
	const ghostData = journalData?.ghosts || ghostNames.map(name => ({ name, evidence: [], description: 'Reference data is unavailable.', strength: '', weakness: '', ability: '', info: '' }));
	const caseFirstNames = {
		male: ["Alex", "Andrew", "Anthony", "Benjamin", "Billy", "Bradley", "Brenden", "Brian", "Carlos", "Charles", "Christopher", "Corey", "Daniel", "Dave", "David", "Donald", "Edward", "Eric", "Gary", "George", "Grant", "Gregory", "Harold", "Jack", "James", "Jan", "Jason", "Jay", "Jerry", "Jim", "John", "Joseph", "Justin", "Keith", "Kenneth", "Kenny", "Kevin", "Kyle", "Larry", "Luke", "Mark", "Michael", "Paul", "Peter", "Raymond", "Richard", "Robert", "Ronald", "Russell", "Steven", "Thomas", "Ted", "Tim", "Walter", "William"],
		female: ["Ann", "April", "Barbara", "Becky", "Betty", "Carla", "Carol", "Catherine", "Catiana", "Cora", "Donna", "Doris", "Dorothy", "Edie", "Elizabeth", "Ella", "Ellen", "Emily", "Emma", "Eva", "Georgia", "Gloria", "Heather", "Helen", "Holly", "Jane", "Jazz", "Jennifer", "Jennise", "Jessica", "Jo", "Josefine", "Judy", "Julie", "Karen", "Kate", "Kelly", "Kim", "Leslie", "Linda", "Lisa", "Livy", "Lori", "Lucy", "Marcia", "Margaret", "Maria", "Marie", "Mary", "Megan", "Michelle", "Nancy", "Nellie", "Patricia", "Robin", "Rose", "Ruth", "Sandra", "Sarah", "Shannon", "Sharne", "Shelly", "Sophie", "Stacey", "Susan", "Tricia"]
	};
	const caseSurnames = ["Alexander", "Anderson", "Bailey", "Baker", "Barber", "Barton", "Bellfield", "Birch", "Bishop", "Bowen", "Brock", "Brooks", "Brown", "Buckley", "Carey", "Carter", "Clarke", "Cordero", "Corrigan", "Dexter", "Dixon", "Doe", "Douglas", "Dyer", "Elliott", "Emmett", "Everly", "Gacy", "Garcia", "Gayton", "Hall", "Halstead", "Hans", "Harris", "Hill", "Holland", "Holmes", "Huntley", "Jackson", "Johnson", "Jones", "Kemper", "Knight", "Kraft", "Kray", "Lancaster", "Lavender", "Lee", "Lewis", "Manson", "Marsh", "Martin", "Martinez", "Maudsley", "Miller", "Mills", "Moore", "Myers", "Nilsen", "Norris", "Pettit", "Phillips", "Ramirez", "Rhoades", "Roberts", "Robinson", "Rook", "Roswell", "Schelin", "Shawcross", "Sherman", "Shipman", "Skinner", "Smith", "Stevens", "Straffen", "Sweeney", "Taylor", "Thompson", "Todd", "Walker", "Watts", "West", "White", "Williams", "Wilson", "Winter", "Wright", "Young"];
	function initializeCasePage() {
		const number = document.getElementById('case-number');
		const person = document.getElementById('case-person');
		const genderIcon = document.getElementById('case-gender');
		if (!number || !person || !genderIcon) return;
		let caseNumber = 1;
		try {
			const previousNumber = Number(localStorage.getItem('journalPlusCaseNumber'));
			caseNumber = Number.isInteger(previousNumber) && previousNumber > 0 ? previousNumber + 1 : 1;
			localStorage.setItem('journalPlusCaseNumber', String(caseNumber));
		} catch { /* Keep the first case number when storage is unavailable. */ }
		number.textContent = `#${caseNumber}`;
		const gender = Math.random() < 0.5 ? 'male' : 'female';
		const names = caseFirstNames[gender];
		const firstName = names[Math.floor(Math.random() * names.length)];
		const surname = caseSurnames[Math.floor(Math.random() * caseSurnames.length)];
		genderIcon.textContent = gender === 'male' ? '♂' : '♀';
		person.textContent = `${firstName} ${surname}`;
	}

	const researchData = typeof GHOST_RESEARCH === 'undefined' ? [] : GHOST_RESEARCH;
	const huntResearchByName = Object.fromEntries([{"name":"Aswang","minSpeed":1.53,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":null},{"name":"Banshee","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":{"type":null,"text":"Hunts when target's sanity is 50% or lower (even if target is outside), meaning it can hunt as early as 87% (or as late as 12%) average sanity in certain conditions","definitive":null},"huntSpeedNotes":null},{"name":"Dayan","minSpeed":1.2,"maxSpeed":2.25,"altSpeed":1.7,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":{"type":null,"text":"65% when near the ghost and walking, 45% when near the ghost and standing still, 50% when away from the ghost","definitive":null},"huntSpeedNotes":[{"type":null,"text":"2.25m/s if nearest player is walking within 10m of the ghost, 1.2m/s if nearest player is not moving within 10m of the ghost, 1.7m/s if all players are further than 10m from the ghost","definitive":null},{"type":null,"text":"Has LOS speed-up while greater than 10m from any player. Once within 10m, LOS speed-up is no longer applied, but is still accrued in the background","definitive":null}]},{"name":"Deildegast","minSpeed":0.4,"maxSpeed":3.0,"altSpeed":null,"speedIsRange":true,"hasLos":false,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":[{"type":null,"text":"3.0m/s if no items have been moved since the end of the previous hunt attempt, 0.4m/s at its slowest. Speed cannot be changed during hunts","definitive":null},{"type":null,"text":"Does not speed up in line-of-sight","definitive":null}]},{"name":"Demon","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"70%","huntSanityNotes":{"type":null,"text":"Ability to hunt at any sanity, hunts normally at 70%","definitive":null},"huntSpeedNotes":null},{"name":"Deogen","minSpeed":0.4,"maxSpeed":3.0,"altSpeed":null,"speedIsRange":false,"hasLos":false,"huntSanity":"40%","huntSanityNotes":{"type":null,"text":"Does not hunt until 40% average sanity","definitive":null},"huntSpeedNotes":{"type":null,"text":"3.0m/s when far away, drops to 0.4m/s when close to the player","definitive":null}},{"name":"Gallu","minSpeed":1.36,"maxSpeed":1.955,"altSpeed":1.7,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":{"type":null,"text":"50% in Normal State, 60% in Enraged State, 40% in Weakened State","definitive":null},"huntSpeedNotes":{"type":null,"text":"1.7m/s in Normal State, 1.96m/s in Enraged State, 1.36m/s in Weakened State","definitive":null}},{"name":"Goryo","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":null},{"name":"Hantu","minSpeed":1.4,"maxSpeed":2.7,"altSpeed":null,"speedIsRange":true,"hasLos":false,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":[{"type":null,"text":"Faster in colder temperatures","definitive":null},{"type":null,"text":"Does not speed up in line-of-sight","definitive":null}]},{"name":"Jinn","minSpeed":1.7,"maxSpeed":2.5,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":[{"type":null,"text":"2.5m/s when breaker is on, has LOS, and is further than 3m from the seen player, 1.7m/s otherwise","definitive":null},{"type":null,"text":"LOS speed-up is not applied when conditions are met for ghost to hunt at the fixed 2.5m/s speed, but is still accrued in the background. Has normal LOS speed-up the rest of the time.","definitive":null}]},{"name":"Kormos","minSpeed":1.7,"maxSpeed":2.21,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":{"type":null,"text":"Can hunt up to 70% sanity when player is sprinting in the same room as it, hunts normally at 50%","definitive":null},"huntSpeedNotes":[{"type":null,"text":"2.21m/s if a player has been detected more than 5m away, 1.7m/s otherwise","definitive":null},{"type":null,"text":"Accumulated LOS speed transfers between 1.7m/s base speed and 2.21m/s increased speed","definitive":null}]},{"name":"Mare","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"60%","huntSanityNotes":{"type":null,"text":"60% when lights are off in the ghost's current room, 40% when on","definitive":null},"huntSpeedNotes":null},{"name":"Moroi","minSpeed":1.5,"maxSpeed":2.25,"altSpeed":null,"speedIsRange":true,"hasLos":true,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":{"type":null,"text":"Faster when average sanity is lower, can reach a speed of 3.71 m/s when in continuous LOS","definitive":null}},{"name":"Myling","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":null},{"name":"Obake","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":null},{"name":"Obambo","minSpeed":1.445,"maxSpeed":1.955,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"65%","huntSanityNotes":{"type":null,"text":"65% when aggressive, 10% when calm","definitive":null},"huntSpeedNotes":[{"type":null,"text":"Faster when aggressive (1.96m/s), slower when calm (1.45m/s)","definitive":null},{"type":null,"text":"Can change states during a hunt","definitive":null}]},{"name":"Oni","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":null},{"name":"Onryo","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"60%","huntSanityNotes":{"type":null,"text":"Can hunt at any sanity using its ability, hunts normally at 60%, can't hunt until 40% when near lit firelights","definitive":null},"huntSpeedNotes":null},{"name":"Phantom","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":null},{"name":"Poltergeist","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":null},{"name":"Raiju","minSpeed":1.7,"maxSpeed":2.5,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":{"type":null,"text":"Can hunt at 65% sanity near active player equipment","definitive":null},"huntSpeedNotes":[{"type":null,"text":"2.5m/s near active player equipment, 1.7m/s otherwise","definitive":null},{"type":null,"text":"Has LOS speed-up when not within range of active electronic equipment. Once within range, LOS speed-up is no longer applied, but is still accrued in the background","definitive":null}]},{"name":"Revenant","minSpeed":1.0,"maxSpeed":3.0,"altSpeed":null,"speedIsRange":false,"hasLos":false,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":{"type":null,"text":"3.0m/s while player is detected, 1.0m/s otherwise","definitive":null}},{"name":"Shade","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"35%","huntSanityNotes":{"type":null,"text":"Does not hunt until 35% average sanity","definitive":null},"huntSpeedNotes":null},{"name":"Spirit","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":null},{"name":"Thaye","minSpeed":1.0,"maxSpeed":2.75,"altSpeed":null,"speedIsRange":true,"hasLos":false,"huntSanity":"75%","huntSanityNotes":{"type":null,"text":"Hunts at 75% at its youngest, 15% at its oldest","definitive":null},"huntSpeedNotes":[{"type":null,"text":"2.75m/s at its youngest, 1.0m/s at its oldest","definitive":null},{"type":null,"text":"Does not speed up in line-of-sight","definitive":null}]},{"name":"The Mimic","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":{"type":null,"text":"Copies behavior of currently mimicked ghost","definitive":null},"huntSpeedNotes":{"type":null,"text":"Copies speed of currently mimicked ghost","definitive":null}},{"name":"The Twins","minSpeed":1.5,"maxSpeed":1.9,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":{"type":null,"text":"1.5m/s when hunting from its standard range, 1.9m/s when hunting from its extended range","definitive":null}},{"name":"Wraith","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":null},{"name":"Yokai","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":{"type":null,"text":"Can hunt up to 80% sanity when talking in the same room as it, hunts normally at 50%","definitive":null},"huntSpeedNotes":null},{"name":"Yurei","minSpeed":1.7,"maxSpeed":null,"altSpeed":null,"speedIsRange":false,"hasLos":true,"huntSanity":"50%","huntSanityNotes":null,"huntSpeedNotes":null}].map(item => [item.name, item]));
	const savedDisplaySettings = (() => {
		try { return JSON.parse(localStorage.getItem('journalPlusDisplaySettings') || '{}'); }
		catch { return {}; }
	})();
	const lastView = (() => {
		try { return JSON.parse(localStorage.getItem('journalPlusLastView') || 'null'); }
		catch { return null; }
	})();
	const navigationType = performance.getEntriesByType?.('navigation')?.[0]?.type;
	const restoreLastView = navigationType === 'reload' && lastView && typeof lastView === 'object';
	function applySiteBackground() {
		const useRedBackground = Math.random() < 0.10;
		const backgroundOptions = useRedBackground
			? ['red1.png', 'red2.png', 'red3.png']
			: ['normal1.png', 'normal2.png', 'normal3.png'];
		const selectedBackground = backgroundOptions[Math.floor(Math.random() * backgroundOptions.length)];
		document.body.classList.add('fixed-background');
		document.documentElement.style.setProperty('--site-background', `url("assets/BGs/${selectedBackground}")`);
	}
	applySiteBackground();
	const evidenceState = Object.fromEntries(evidenceRows.map(([name]) => [name, 0]));
	const ghostState = Object.fromEntries(ghostData.map(ghost => [ghost.name, 0]));
	let spread = restoreLastView && lastView.mode === 'spread' && Number.isInteger(lastView.spread) && lastView.spread >= 1 && lastView.spread <= 29
		? lastView.spread
		: restoreLastView && lastView.mode === 'ghost' ? 13 : 12;
	let ghostStep = restoreLastView && lastView.mode === 'ghost' && Number.isInteger(lastView.ghostStep)
		? Math.max(0, Math.min(ghostData.length, lastView.ghostStep))
		: 0;
	let turning = false;
	let fastUntil = 0;
	let requestedTabPage = null;
	function pageFlipAnimationEnabled() {
		return pageFlipAnimation && !window.matchMedia('(max-width: 650px)').matches;
	}
	let activeSheet = null;
	let searchTerm = '';
	let hoverEvidence = null;
	let hoverGhost = null;
	let notedGhost = null;
	let lastHoveredGhost = null;
	let activeExtraContent = null;
	let activeEvidenceDetail = null;
	let ghostListPreviewState = null;
	let ghostInfoRenderKey = null;
	const displayOptionsInitialized = savedDisplaySettings.displayOptionsVersion === 2;
	let showEvidenceIcons = displayOptionsInitialized && savedDisplaySettings.showEvidenceIcons === true;
	let showGhostSpeed = displayOptionsInitialized && savedDisplaySettings.showGhostSpeed === true;
	let showSanityLevel = displayOptionsInitialized && savedDisplaySettings.showSanityLevel === true;
	let pageFlipAnimation = savedDisplaySettings.pageFlipAnimation !== false;
	let pageFlipSound = savedDisplaySettings.pageFlipSound !== false;
	let evidenceEffectsOff = savedDisplaySettings.evidenceEffectsOff === true;
	let darkMode = savedDisplaySettings.darkMode === true;
	function applyDarkMode() {
		document.body.classList.toggle('dark-mode', darkMode);
	}
	function applyEvidenceEffectsSetting() {
		document.body.classList.toggle('evidence-effects-off', evidenceEffectsOff);
	}
	applyDarkMode();
	applyEvidenceEffectsSetting();
	const pageFlipSoundFiles = [1, 2, 3, 4, 5].map(number => `assets/audio/pageflip${number}.mp3`);
	function playPageFlipSound() {
		if (!pageFlipSound) return;
		const sound = new Audio(pageFlipSoundFiles[Math.floor(Math.random() * pageFlipSoundFiles.length)]);
		sound.volume = 0.55;
		sound.play().catch(() => {});
	}
	function saveDisplaySettings() {
		try {
			localStorage.setItem('journalPlusDisplaySettings', JSON.stringify({ displayOptionsVersion: 2, showEvidenceIcons, showGhostSpeed, showSanityLevel, pageFlipAnimation, pageFlipSound, darkMode, evidenceEffectsOff }));
		} catch { /* Storage may be unavailable for local files. */ }
	}
	if (!displayOptionsInitialized) saveDisplaySettings();
	function syncSettingsMarkup(markup) {
		const wrapper = document.createElement('div');
		wrapper.innerHTML = markup;
		const settingInputs = {
			'page-flipping-animation': pageFlipAnimation,
			'page-flipping-sound': pageFlipSound,
			'dark-mode': darkMode,
			'turn-off-evidence-effects': evidenceEffectsOff
		};
		Object.entries(settingInputs).forEach(([id, checked]) => {
			const input = wrapper.querySelector(`#${id}`);
			if (input) input.toggleAttribute('checked', checked);
		});
		return wrapper.innerHTML;
	}

	const evidenceIconFiles = {
		'EMF Level 5': 'emf5.png',
		'D.O.T.S. Projector': 'dots.png',
		'Ultraviolet': 'uv.png',
		'Freezing Temperatures': 'freezing.png',
		'Ghost Orb': 'orbs.png',
		'Ghost Writing': 'writing.png',
		'Spirit Box': 'spiritbox.png'
	};
	const mediaRewardData = {
		photo: {
			title: 'Photo Evidence',
			description: 'Photo evidence can be collected by taking a photo of certain items with the Photo Camera.',
			rows: [
				['Ghost', 15, 3], ['Shadow Ghost', 15, 3], ['Translucent Ghost', 15, 3], ['Mist Form', 15, 3], ['D.O.T.S. Ghost', 10, 2],
				['Bone', 5, 1], ['Burned Crucifix', 10, 2], ['Dead Body', 5, 1], ['Dirty Water', 5, 1], ['EMF Reading', 5, null],
				['EMF Level 5', 10, null], ['Obake Fingerprint', 10, 2], ['Fingerprint', 5, 1], ['Footprint', 5, 1],
				['Freezing Temperatures', 10, null], ['Ghost Writing', 10, 2], ['Object Levitating (recorded as “Interaction”)', 5, 1],
				['Haunted Mirror', 5, null], ['Monkey Paw', 5, null], ['Music Box', 5, null], ['Ouija Board', 5, null],
				['Summoning Circle', 5, null], ['Tarot Cards', 5, null], ['Voodoo Doll', 5, null], ['Moon Totem (Crimson Eye event)', 5, 1],
				['Shadow (Phasmophobia by Alan Wake event)', 5, 1]
			]
		},
		video: {
			title: 'Video Evidence',
			description: 'Video evidence can be collected by recording certain items with the Video Camera.',
			rows: [
				['Ghost Shapeshift', 20, 5], ['Hunting Ghost', 20, 5], ['Ghost', 15, 3], ['Shadow Ghost', 15, 3],
				['Translucent Ghost', 15, 3], ['Mist Form', 15, 3], ['D.O.T.S. Ghost', 10, 2], ['Burned Crucifix', 10, 2],
				['Chapel Crucifix', 5, 1], ['Wall Crucifix', 5, 1], ['Dead Body', 5, 1], ['Disturbed Salt', 10, 2],
				['Door Moved', 5, 1], ['Fire Extinguish', 5, 1], ['Fire Interaction', 5, 1], ['Ghost Writing', 10, 2],
				['Ghost Orbs', 10, 2], ['Interaction', 5, 1], ['Light Flickering', 10, 2], ['Light Exploded', 10, 2],
				['Lights Switched', 5, 1], ['Fuse Box', 5, 1], ['Motion Sensed', 5, 1], ['Object Thrown', 5, 1],
				['Distorted Music', 5, 1], ['Rocking Chair', 5, 1], ['Shower Turned On', 5, 1], ['Ouija Board', 5, 1]
			]
		},
		sound: {
			title: 'Sound Evidence',
			description: 'Sound evidence can be collected by recording certain sounds and events with the Sound Recorder.',
			rows: [
				['Paranormal Scream', 10, 2], ['Paranormal Breathing', 10, 2], ['Hunting Ghost', 20, 5], ['Mist Form', 15, 3],
				['Ghost Event', 15, 3], ['Burned Crucifix', 10, 2], ['EMF 5 Reading', 10, 2], ['Fire Extinguish', 5, 1],
				['Ghost Writing', 10, 2], ['Paranormal Groaning', 5, 1], ['Paranormal Laughing', 5, 1],
				['Paranormal Talking', 5, 1], ['Paranormal Whisper', 5, 1], ['Possessed Toy', 5, 1], ['Distorted Music', 5, 1],
				['Spirit Box Response', 10, 2], ['Music Box', 5, 1], ['Ouija Board', 5, 1]
			]
		}
	};
	const mediaRewardGroups = [
		{ name: 'Evidence', items: ['D.O.T.S. Ghost', 'EMF Reading', 'EMF Level 5', 'Obake Fingerprint', 'Fingerprint', 'Footprint', 'Freezing Temperatures', 'Ghost Writing', 'Ghost Orbs', 'EMF 5 Reading', 'Spirit Box Response'] },
		{ name: 'Ghost', items: ['Ghost', 'Shadow Ghost', 'Translucent Ghost', 'Mist Form', 'Ghost Shapeshift', 'Hunting Ghost', 'Ghost Event', 'Paranormal Scream', 'Paranormal Breathing', 'Paranormal Groaning', 'Paranormal Laughing', 'Paranormal Talking', 'Paranormal Whisper'] },
		{ name: 'Item', items: ['Burned Crucifix', 'Chapel Crucifix', 'Wall Crucifix', 'Disturbed Salt', 'Motion Sensed', 'Fire Extinguish', 'Fire Interaction'] },
		{ name: 'Curse Possession', items: ['Haunted Mirror', 'Monkey Paw', 'Music Box', 'Ouija Board', 'Summoning Circle', 'Tarot Cards', 'Voodoo Doll'] },
		{ name: 'Interactions', items: ['Object Levitating (recorded as “Interaction”)', 'Door Moved', 'Interaction', 'Light Flickering', 'Light Exploded', 'Lights Switched', 'Fuse Box', 'Object Thrown', 'Distorted Music', 'Rocking Chair', 'Shower Turned On'] },
		{ name: 'Other', items: ['Bone', 'Dead Body', 'Dirty Water', 'Moon Totem (Crimson Eye event)', 'Shadow (Phasmophobia by Alan Wake event)', 'Possessed Toy'] }
	];
	const mediaRewardGroupByItem = new Map(mediaRewardGroups.flatMap(group => group.items.map(item => [item, group.name])));
	function mediaRewardMarkup(kind) {
		const details = mediaRewardData[kind];
		if (!details) return '';
		const reward = amount => amount == null ? '—' : `$${amount} / ${amount} XP`;
		const groupedRows = mediaRewardGroups.map(group => {
			const rows = details.rows.filter(([category]) => (mediaRewardGroupByItem.get(category) || 'Other') === group.name);
			if (!rows.length) return '';
			return `<tr class="media-reward-group"><th colspan="3">${escapeHTML(group.name)}</th></tr>${rows.map(([category, unique, duplicate]) => `<tr><th scope="row">${escapeHTML(category)}</th><td>${reward(unique)}</td><td>${reward(duplicate)}</td></tr>`).join('')}`;
		}).join('');
		return `<div class="media-reward-details"><p>${escapeHTML(details.description)}</p><table class="media-reward-table"><thead><tr><th>Category</th><th>Unique reward</th><th>Duplicate reward</th></tr></thead><tbody>${groupedRows}</tbody></table></div>`;
	}
	const objectiveDetails = [
		['Capture a Photo of any successful reading on an EMF Reader', 'Photograph the EMF Reader while it is showing level 2 or higher.'],
		['Capture a photo of the ghost', 'Photograph the ghost with a Photo Camera while it manifests during a Ghost Event or Hunt, or appears as a D.O.T.S. silhouette.'],
		['Capture a video of a Ghost', 'Record the ghost with a Video Camera while it manifests during a Ghost Event or Hunt, or appears as a D.O.T.S. silhouette. The video must save to the Journal.'],
		['Capture 3 unique photos with a Photo Camera', 'Capture three photos that receive a Unique stamp.'],
		['Capture 3 unique videos with a Video Camera', 'Capture three videos that receive a Unique stamp.'],
		['Capture 2 unique paranormal sounds with a Sound Recorder', 'Capture two paranormal sounds that receive a Unique stamp.'],
		['Detect a ghost presence with a Motion Sensor', 'Have the ghost trigger a placed Motion Sensor.'],
		['Prevent the ghost from hunting with a Crucifix', 'The ghost attempts to start a Hunt within range of a Crucifix.'],
		['Have a member of your team witness a Ghost event', 'A Ghost Event is triggered.'],
		['Cleanse the area near the ghost using Incense', 'Light Incense near the ghost using an Igniter or Firelight.'],
		['Repel the Ghost with Incense while it’s chasing someone', 'Stun the ghost with Incense while it is chasing and has line of sight to at least one player.'],
		['Get the Ghost to blow out a Firelight', 'The ghost blows out an equipped Firelight.'],
		['Have a member of the team escape the Ghost during a Hunt', 'Everyone inside the location survives a Hunt during which the ghost had line of sight to at least one player.'],
		['Get an average sanity below 25%', 'The displayed average sanity reaches 25% or lower at least once.'],
		['Detect a paranormal sound with a Parabolic Microphone', 'A held Parabolic Microphone picks up a paranormal sound, such as groaning, laughing, talking, whispering, or a Banshee scream.']
	];
	function optionalObjectivesMarkup() {
		return `<div class="optional-objectives-detail-content"><table class="objective-details-table"><thead><tr><th>Objective description</th><th>Condition for completion</th></tr></thead><tbody>${objectiveDetails.map(([description, condition]) => `<tr><th scope="row">${escapeHTML(description)}</th><td>${escapeHTML(condition)}</td></tr>`).join('')}</tbody></table></div>`;
	}
	const evidenceDetails = {
		'EMF Level 5': { item: 'EMF Reader', image: 'EMFT', how: 'Get a level 5 reading on the EMF Reader. Switch it on and check near fresh ghost interactions; scan the spot promptly while the reading is active.', tiers: ['T1  |  GheistField Meter (default; T2 unlocks at level 18): 1.7 m range, low accuracy, clicking and a moving needle. EMF 5 sends the needle rapidly past the 5 mark.', 'T2  |  K2 Meter (T3 unlocks at level 46): 2 m range, medium accuracy, five colored LEDs and audio indicator. All five lights signal an EMF 5 reading.', 'T3  |  EMF ParaMeter: 3.5 m range, high accuracy; tracks up to three EMF spots and shows their level, distance, and direction.'], note: 'A ghost interaction can produce a reading, but only level 5 is this evidence. Levels 2–4 indicate other activity. Each eligible EMF 2 or 3 occurrence has a 33% chance to appear as level 5 when the ghost has EMF Level 5.\n\nThe Site Activity Monitor can hint at EMF 5 when you see repeated jumps of 4–5 levels, especially with no players inside. It is only an estimate: multiple interactions, a Poltergeist multi-throw, events, hunts, and cursed possessions can create similar jumps. Confirm with the EMF Reader.', media: ['Photo  |  Photograph a successful EMF Reader reading while the reader shows level 2 or higher. The photo is an EMF Reading; it does not have to be level 5.', 'Sound  |  Record the EMF 5 sound with a Sound Recorder while the reader is registering an EMF 5 reading.'] },
		'D.O.T.S. Projector': { item: 'D.O.T.S. Projector', image: 'DOTST', how: 'Witness a ghostly disturbance within the D.O.T.S. Projector lights. Place a projector near ghost activity and watch the green light field for a visible ghost form; the Tier I projector can also be held and aimed.', tiers: ['T1  |  Laser pen (default; T2 unlocks at level 27): 5 m narrow spotlight; placeable or handheld and aimed while moving.', 'T2  |  Area projector (T3 unlocks at level 49): 2.5 m area light; place it for a medium sphere of coverage.', 'T3  |  Motorized projector: 7 m wide spotlight with a scanning motion; place it for broad coverage.'], note: 'The projector reveals the ghost’s movement through its light field. The Tier III scan can be paused by interacting with it while it rotates. Place projectors across the room to cover more of the ghost’s path.', media: ['Photo  |  Photograph the ghost as it appears in the D.O.T.S. silhouette.', 'Video  |  Record the D.O.T.S. silhouette with the Video Camera.'] },
		'Ultraviolet': { item: 'UV Light', image: 'UVT', how: 'Check surfaces the ghost touched, such as doors, light switches, and windows, and shine UV on any fingerprints. Salt helps you find UV evidence: place it in the ghost’s path and watch for a disturbed pile followed by footsteps.', tiers: ['T1  |  Tactical UV flashlight (default; T2 unlocks at level 18): narrow, long-distance beam; 5 second UV charge time.', 'T2  |  Glowstick (T3 unlocks at level 46): 60 second area light; shake it after it dims. Prints take 10 seconds to charge, then remain visible for photos without the UV light.', 'T3  |  UV Light Pro: wide spotlight and 1.5 second UV charge time.'], note: 'A disturbed salt pile is not itself UV evidence. If the ghost has UV evidence and it is not hidden by the difficulty, it normally leaves UV footprints as it walks after stepping in the salt; the ghost must keep moving for prints to appear. Shine UV on those footprints to reveal them. A ghost without available UV evidence will not leave visible UV footprints. The Obake can also fail to leave a footprint.', media: ['Photo  |  Charge a fingerprint or salt footprint with UV, then photograph the visible print with the Photo Camera. An Obake fingerprint can receive its own photo label.'] },
		'Freezing Temperatures': { item: 'Thermometer', image: 'TermoT', how: 'Get a reading below 0°C / 32°F on a Thermometer. The ghost cools rooms as it moves through them, so check likely rooms over time.', tiers: ['T1  |  Wall thermometer (default; T2 unlocks at level 27): low accuracy and slow sample speed; passively updates for the room where it was held.', 'T2  |  Infrared thermometer (T3 unlocks at level 65): medium accuracy and sample speed; hold Use to scan the room temperature.', 'T3  |  Air thermometer: high accuracy and sample speed; hold Use to scan more quickly.'], note: 'A T2 or T3 reading of 0.9°C (33.6°F) or lower counts as Freezing Temperatures; the game threshold is below 1°C. Tier I is less accurate near freezing, so wait until it reads strictly below 0°C / 32°F to confirm. Cold breath alone is not evidence.', media: ['Photo  |  Photograph the thermometer while it displays a freezing temperature.'] },
		'Ghost Orb': { item: 'Video Camera', image: 'VideoCameraT', how: 'See floating orbs on video. Turn on night vision and check a Video Camera screen, the video feed, or Tier I Head Gear’s camera feed for a small spot of light moving in the room.', tiers: ['T1  |  Vintage camcorder (default; T2 unlocks at level 27): low image quality and low resistance to paranormal interference; night vision.', 'T2  |  Video camera: medium image quality, better night vision, and medium resistance to interference.', 'T3  |  Cinema camera (unlocks at level 49): high image quality and high resistance to interference.'], note: 'Ghost Orbs belong to the ghost’s favourite room, not necessarily its current position. They float and periodically shift around that room; if the favourite room changes on the selected difficulty, the Orbs move with it.\n\nThe Mimic always has extra Ghost Orbs, even when the evidence setting is 0. They are secondary evidence and remain visible regardless of which ghost it mimics.', media: ['Video  |  Use the Video Camera’s Record control to capture Ghost Orbs moving through the camera feed.'] },
		'Ghost Writing': { item: 'Ghost Writing Book', image: 'WritingBookT', how: 'Use the Place keybind to set the open Ghost Writing Book down near ghost activity. Do not use Throw; place the book open on the floor or a surface, then wait for the writing animation.', tiers: ['T1  |  Paper notepad (default; T2 unlocks at level 23): 3 m range and low interaction rate; 51% writing chance per attempt.', 'T2  |  Parchment book (T3 unlocks at level 55): 4 m range and medium interaction rate; 67% writing chance.', 'T3  |  Grimoire: 5 m range and high interaction rate; 76% writing chance.'], note: 'The book must be open and within range. The ghost tries every 45–90 seconds. If the ghost throws the book without writing, it does not have Ghost Writing evidence or that evidence is hidden.', media: ['Photo  |  Photograph the written-in book after a successful writing interaction.', 'Video  |  Record the ghost actively writing in the book with the Video Camera.', 'Sound  |  Record the writing sound while the ghost is actively writing with the Sound Recorder.'] },
		'Spirit Box': { item: 'Spirit Box', image: 'SpiritBoxT', how: 'Hear a reply on a Spirit Box after asking the ghost a question. The player asking must be in the same room as the ghost and within the box’s tier range; the box itself can be elsewhere. Turn off that room’s lights and check whether the ghost responds only to players who are alone.', tiers: ['T1  |  FM/AM radio (default; T2 unlocks at level 23): 3 m range, low audio quality and low response rate; a white light marks a reply.', 'T2  |  P-SB7T (T3 unlocks at level 46): 4 m range, medium audio quality and response rate, with a display; an X means no reply and the ghost icon means a response.', 'T3  |  SB11-Z: 5 m range, high audio quality and response rate; scans two channels and filters static. Red response LEDs mean no reply; white LEDs accompany a response.'], note: 'A ghost event can pinpoint where the ghost appeared. Ask at that spot promptly to improve your chance of being within range, but the event itself is not Spirit Box evidence and does not guarantee a reply; the normal tier response chance still applies. A no-response indicator does not rule it out after one question.\n\nDeogen has a 33% chance to answer with heavy breathing instead of a normal reply when you are within 1 m. Moroi curses the player who gets a Spirit Box response; the curse sounds like a normal reply and increases that player’s passive sanity drain.', media: ['Sound  |  Record an active Spirit Box reply with the Sound Recorder. A successful response can be logged as Spirit Box Response; Deogen breathing has its own sound entry.'] }
	};
	const evidenceTierStats = {
		'EMF Level 5': [
			['Range: 1.7 m | Accuracy: Low | Cost: $45 | Unlock: Default item | Upgrade: Tier 2 at Level 18 for $3,000', 'Needle moves and clicks as the reading changes. EMF 5 pushes the needle rapidly past the 5 mark.'],
			['Range: 2 m | Accuracy: Medium | Cost: $45 | Unlock: Level 18 | Upgrade: Tier 3 at Level 46 for $4,500', 'Five colored LEDs and an audio indicator. All five lights indicate EMF 5.'],
			['Range: 3.5 m | Accuracy: High | Cost: $45 | Unlock: Level 46 | Upgrade: Fully upgraded', 'Tracks up to three EMF sources and reports their level, distance, and direction.']
		],
		'D.O.T.S. Projector': [
			['Range: 5 m | Beam: Narrow spotlight | Cost: $65 | Unlock: Default item | Upgrade: Tier 2 at Level 27 for $3,000', 'Can be placed or held and aimed while moving.'],
			['Range: 2.5 m | Coverage: Area light | Cost: $65 | Unlock: Level 27 | Upgrade: Tier 3 at Level 49 for $3,000', 'Projects a stationary, rounded area of green light.'],
			['Range: 7 m | Coverage: Wide scanning beam | Cost: $65 | Unlock: Level 49 | Upgrade: Fully upgraded', 'Motorized scan can be paused by interacting with the projector while it rotates.']
		],
		'Ultraviolet': [
			['Charge time: 5 s | Beam: Narrow spotlight | Cost: $35 | Unlock: Default item | Upgrade: Tier 2 at Level 18 for $3,000', 'Electronic flashlight; ghost can detect it during hunts.'],
			['Duration: 60 s before dimming | Charge time: 10 s | Cost: $35 | Unlock: Level 18 | Upgrade: Tier 3 at Level 46 for $2,000', 'Glowstick is not electronic. Shake it after it dims to restore some light; prints stay visible after charging, so you can photograph them without holding UV.'],
			['Charge time: 1.5 s | Beam: Wide spotlight | Cost: $35 | Unlock: Level 46 | Upgrade: Fully upgraded', 'Electronic flashlight with a much wider beam and fastest print charging.']
		],
		'Freezing Temperatures': [
			['Accuracy: Low | Sample speed: 0.33°C/s | Cost: $30 | Unlock: Default item | Upgrade: Tier 2 at Level 27 for $3,000', 'Passive reading; non-electronic and will not attract the ghost during a hunt. Reading can vary by up to 3°C.'],
			['Accuracy: Medium | Scan interval: 2.5 s | Cost: $30 | Unlock: Level 27 | Upgrade: Tier 3 at Level 65 for $3,000', 'Hold Use to scan the room. Electronic; reading can vary by up to 3°C.'],
			['Accuracy: High | Scan interval: 1.5 s | Cost: $30 | Unlock: Level 65 | Upgrade: Fully upgraded', 'Hold Use to scan the room. Electronic; reading can vary by up to 2°C.']
		],
		'Ghost Orb': [
			['Image quality: Low | Interference resistance: Low | Cost: $50 | Unlock: Default item | Upgrade: Tier 2 at Level 27 for $3,000', 'Vintage camcorder with night vision.'],
			['Image quality: Medium | Interference resistance: Medium | Cost: $50 | Unlock: Level 27 | Upgrade: Tier 3 at Level 49 for $3,000', 'Improved screen, night vision, and resistance to paranormal interference.'],
			['Image quality: High | Interference resistance: High | Cost: $50 | Unlock: Level 49 | Upgrade: Fully upgraded', 'Cinema camera with night vision; shoulder-mounted and heavy.']
		],
		'Ghost Writing': [
			['Range: 3 m | Interaction rate: Low | Writing chance: 51% | Cost: $40 | Unlock: Default item | Upgrade: Tier 2 at Level 23 for $3,000', 'Paper notepad; ghost attempts to write every 45–90 seconds.'],
			['Range: 4 m | Interaction rate: Medium | Writing chance: 67% | Cost: $40 | Unlock: Level 23 | Upgrade: Tier 3 at Level 55 for $3,000', 'Parchment book gives a larger interaction range.'],
			['Range: 5 m | Interaction rate: High | Writing chance: 76% | Cost: $40 | Unlock: Level 55 | Upgrade: Fully upgraded', 'Grimoire has the highest writing chance and largest range.']
		],
		'Spirit Box': [
			['Range: 3 m | Audio quality: Low | Response rate: Low | Cost: $50 | Unlock: Default item | Upgrade: Tier 2 at Level 23 for $3,000', 'Red light means the question was heard; white light means a reply.'],
			['Range: 4 m | Audio quality: Medium | Response rate: Medium | Cost: $50 | Unlock: Level 23 | Upgrade: Tier 3 at Level 46 for $3,000', 'Display shows an X when there is no reply and a ghost icon for a response.'],
			['Range: 5 m | Audio quality: High | Response rate: High | Cost: $50 | Unlock: Level 46 | Upgrade: Fully upgraded', 'Scans two channels at once and filters static; red response LEDs mean no reply, white LEDs accompany a response.']
		]
	};
	function evidenceDetailMarkup(name) {
		const detail = evidenceDetails[name];
		if (!detail) return '';
		const tierStats = evidenceTierStats[name] || [];
		const tiers = [1, 2, 3].map((tier, index) => {
			const description = detail.tiers[index].replace(/^T[1-3]\s*\|\s*[^:]+:\s*/, '');
			const stats = tierStats[index] || [];
			const basicInfo = (stats[0] || '').split(' | ').map(info => `<li>${escapeHTML(info)}</li>`).join('');
			return `<article class="evidence-tier-card"><h4>Tier ${tier}</h4><div class="evidence-tier-overview"><img src="assets/equipment/${detail.image}${tier}.png" alt="${escapeHTML(detail.item)} Tier ${tier}"><ul class="evidence-tier-basic-info">${basicInfo}</ul></div><div class="evidence-tier-specific"><p>${escapeHTML(description)}</p>${stats[1] ? `<p>${escapeHTML(stats[1])}</p>` : ''}</div></article>`;
		}).join('');
		const notes = detail.note.split(/\n\n+/).map(note => `<p>${escapeHTML(note)}</p>`).join('');
		const media = (detail.media || []).map(item => `<p>${escapeHTML(item)}</p>`).join('');
		return `<h2>${escapeHTML(name)}</h2><section class="ghost-info-section"><h3>How to find it</h3><p>${escapeHTML(detail.how)}</p></section><section class="ghost-info-section"><div class="evidence-tier-gallery">${tiers}</div></section><section class="ghost-info-section"><h3>Interactions &amp; tips</h3>${notes}</section>${media ? `<section class="ghost-info-section"><h3>Media captures</h3>${media}</section>` : ''}`;
	}
	const optionalEquipmentDetails = {
		'Crucifix': { price: 30, max: 2, images: ['CrucifixT1.png', 'CrucifixT2.png', 'CrucifixT3.png'], tiers: [
			{ unlock: 'Level 7', upgrade: 'Tier 2 at Level 34 for $4,000', specs: ['Range: 3 m', 'Uses: 1'], detail: 'Blocks one regular hunt attempt when the ghost is within range.' },
			{ unlock: 'Level 34', upgrade: 'Tier 3 at Level 80 for $20,000', specs: ['Range: 4 m', 'Uses: 2'], detail: 'Blocks two hunt attempts. It burns one charge for each prevented hunt.' },
			{ unlock: 'Level 80', upgrade: 'Max tier', specs: ['Range: 5 m', 'Uses: 2'], detail: 'An unused Tier 3 Crucifix can block a cursed hunt, consuming both charges. Demons gain 50% extra range at every tier.' }
		] },
		'Dowsing Rods': { price: 60, max: 2, images: ['DowsingRodsT1.png', 'DowsingRodsT2.png', 'DowsingRodsT3.png'], tiers: [
			{ unlock: 'Level 45', upgrade: 'Tier 2 at Level 60 for $5,000', specs: ['Range: 17.5 m', 'Accuracy: Low'], detail: 'Points toward the Bone from nearby. Stand still while using it; it gives a rough direction.' },
			{ unlock: 'Level 60', upgrade: 'Tier 3 at Level 75 for $5,000', specs: ['Range: 33 m', 'Accuracy: Medium', 'Floor guidance'], detail: 'Tilts up or down when the Bone is on another floor. Stand still while using it.' },
			{ unlock: 'Level 75', upgrade: 'Max tier', specs: ['Range: 60 m', 'Accuracy: High', 'Can be used while walking'], detail: 'More precisely points toward the Bone and can be used while walking.' }
		] },
		'Firelight': { price: 15, max: 4, images: ['FirelightT1.png', 'FirelightT2.png', 'FirelightT3.png'], tiers: [
			{ unlock: 'Level 12', upgrade: 'Tier 2 at Level 37 for $3,000', specs: ['Range: 2 m', 'Duration: 5 min', 'Sanity drain reduction: 33%'], detail: 'A handheld candle. It is extinguished if thrown, put away, or left outside in heavy rain.' },
			{ unlock: 'Level 37', upgrade: 'Tier 3 at Level 75 for $10,000', specs: ['Range: 2 m', 'Duration: 10 min', 'Sanity drain reduction: 50%'], detail: 'Three candles provide brighter light. It can be placed, and nearby players get its sanity benefit without holding it.' },
			{ unlock: 'Level 75', upgrade: 'Max tier', specs: ['Range: 2 m', 'Sanity drain reduction: 66%', 'Waterproof'], detail: 'A fuel lantern that lasts for the contract and works in rain. All tiers are non-electronic; ghosts can still blow them out.' }
		] },
		'Head Gear': { price: 60, max: 4, images: ['HeadgearT1.png', 'HeadgearT2.png', 'HeadgearT3.png'], tiers: [
			{ unlock: 'Level 13', upgrade: 'Tier 2 at Level 42 for $10,000', specs: ['Function: Head-mounted camera', 'Image quality: Medium', 'Electronic'], detail: 'Streams the wearer’s view to the truck. Teammates can use its night-vision feed to look for Ghost Orbs. Toggle with the Special key.' },
			{ unlock: 'Level 42', upgrade: 'Tier 3 at Level 80 for $10,000', specs: ['Function: LED headlamp', 'Intensity: Medium', 'Electronic'], detail: 'Provides a weak, narrow light without using a hand or inventory slot. Toggle with the Special key.' },
			{ unlock: 'Level 80', upgrade: 'Max tier', specs: ['Function: Night-vision goggles', 'Interference: High', 'Electronic'], detail: 'Brightens the wearer’s view with a green filter, grain, and distortion near ghosts. This is not a camera feed, so it cannot show Ghost Orbs.' }
		] },
		'Igniter': { price: 10, max: 4, images: ['IgniterTq.png', 'IgniterT2.png', 'IgniterT3.png'], tiers: [
			{ unlock: 'Level 12', upgrade: 'Tier 2 at Level 37 for $500', specs: ['Fuel: 10 matches', 'Burn time: 10 s per match', 'Consumable'], detail: 'Lights Incense and Firelights; it can also light campfires on Maple Lodge Campsite and Camp Woodwind.' },
			{ unlock: 'Level 37', upgrade: 'Tier 3 at Level 52 for $750', specs: ['Fuel: 5 min', 'Reusable until fuel runs out'], detail: 'A lighter with more continuous use than matches. Tier 1 and Tier 2 igniters go out in heavy rain when exposed outside.' },
			{ unlock: 'Level 52', upgrade: 'Max tier', specs: ['Fuel: 10 min', 'Waterproof'], detail: 'Works in rain. An Igniter uses its own equipment slot, leaving three other inventory slots available.' }
		] },
		'Incense': { price: 15, max: 4, images: ['IncenseT.png', 'IncenseT2.png', 'IncenseT3.png'], tiers: [
			{ unlock: 'Level 14', upgrade: 'Tier 2 at Level 37 for $3,500', specs: ['Range: 3 m', 'Burn time: 5 s', 'Consumable'], detail: 'When it reaches the ghost, prevents regular hunts for 90 seconds, 180 seconds for a Spirit, or 60 seconds for a Demon. During a hunt it blinds for about 5 seconds.' },
			{ unlock: 'Level 37', upgrade: 'Tier 3 at Level 80 for $15,000', specs: ['Range: 4 m', 'Burn time: 6 s', 'Consumable'], detail: 'Blinds during hunts and additionally slows the ghost to half speed for about 5 seconds.' },
			{ unlock: 'Level 80', upgrade: 'Max tier', specs: ['Range: 5 m', 'Burn time: 7 s', 'Consumable'], detail: 'Blinds during hunts and halts the ghost in place for about 5 seconds. Incense cannot prevent a cursed hunt or end a hunt already underway.' }
		] },
		'Motion Sensor': { price: 100, max: 4, images: ['MotionSensorT1.png', 'MotionSensorT2.png', 'MotionSensorT3.png'], tiers: [
			{ unlock: 'Level 3', upgrade: 'Tier 2 at Level 42 for $2,500', specs: ['Shape: Line beam', 'Placeable', 'Electronic'], detail: 'Mount on a wall or floor. Anything crossing the beam triggers a light and a green mark on the truck map.' },
			{ unlock: 'Level 42', upgrade: 'Tier 3 at Level 70 for $8,000', specs: ['Shapes: Line or cone', 'Light and audio indicators', 'Electronic'], detail: 'Interact after placing it to switch its beam to a cone. A directional light pattern helps show which way something crossed.' },
			{ unlock: 'Level 70', upgrade: 'Max tier', specs: ['Range: 1.5 m sphere', 'Floor placement only', 'Electronic'], detail: 'Only ghosts trigger it. It turns toward the detected ghost and marks the sphere on the truck map.' }
		] },
		'Parabolic Microphone': { price: 50, max: 2, images: ['ParabolicT1.png', 'ParabolicT2.png', 'ParabolicT3.png'], tiers: [
			{ unlock: 'Level 5', upgrade: 'Tier 2 at Level 32 for $3,000', specs: ['Range: 20 m forward', 'Wide sensor', 'Electronic'], detail: 'Amplifies sounds in front of you, including paranormal sounds and many interactions. The Tier 1 model signals detections with a red light.' },
			{ unlock: 'Level 32', upgrade: 'Tier 3 at Level 70 for $5,000', specs: ['Range: 30 m forward', 'Display screen', 'Electronic'], detail: 'Adds a screen with sound level readings. Tier 1 and Tier 2 only hear sounds on the same floor.' },
			{ unlock: 'Level 70', upgrade: 'Max tier', specs: ['Range: 30 m forward', 'Distance and direction indicators', 'Electronic'], detail: 'Sonar display shows the position and volume of individual sounds and can detect one floor above or below you.' }
		] },
		'Photo Camera': { price: 40, max: 3, images: ['PhotoCameraT1.png', 'PhotoCameraT2.png', 'PhotoCameraT3.png'], tiers: [
			{ unlock: 'Level 2', upgrade: 'Tier 2 at Level 23 for $3,000', specs: ['Time between photos: 3 s'], detail: 'Takes photos for journal media, objectives, and rewards. It has no preview screen.' },
			{ unlock: 'Level 23', upgrade: 'Tier 3 at Level 55 for $5,000', specs: ['Time between photos: 2 s', 'Preview display', 'Electronic'], detail: 'Displays a photo preview and is moderately resistant to paranormal interference.' },
			{ unlock: 'Level 55', upgrade: 'Max tier', specs: ['Time between photos: 1 s', 'Preview display', 'High interference resistance'], detail: 'Fastest photo cooldown and highest resistance to interference. Only the first five labeled photos count for contract rewards.' }
		] },
		'Salt': { price: 15, max: 3, images: ['SaltT1.png', 'SaltT2.png', 'SaltT3.png'], tiers: [
			{ unlock: 'Level 8', upgrade: 'Tier 2 at Level 39 for $2,500', specs: ['Uses: 2 piles', 'Small white pile', 'Consumable'], detail: 'A ghost can leave an imprint in the pile. If it has UV evidence, it may leave temporary UV footprints as it walks afterward.' },
			{ unlock: 'Level 39', upgrade: 'Tier 3 at Level 65 for $5,000', specs: ['Uses: 3 piles', 'Long pink pile', 'Consumable'], detail: 'Longer piles are easier for ghosts to step across and help track movement through wider passages.' },
			{ unlock: 'Level 65', upgrade: 'Max tier', specs: ['Uses: 3 piles', 'Long black pile', 'Hunt slow: 50% for 2 s'], detail: 'During a hunt, stepping on it slows the ghost for 2 seconds. Outside a hunt it briefly turns the ghost around. Wraiths and enraged Gallus ignore salt.' }
		] },
		'Sanity Medication': { price: 20, max: 4, images: ['SanityPillsT1.png', 'SanityPillsT2.png', 'SanityPillsT3.png'], tiers: [
			{ unlock: 'Level 14', upgrade: 'Tier 2 at Level 39 for $2,000', specs: ['Restore time: 20 s', 'Consumable'], detail: 'Restores sanity based on difficulty: 40% Amateur, 35% Intermediate, 30% Professional, 25% Nightmare, 20% Insanity. The amount can be set in Custom difficulty.' },
			{ unlock: 'Level 39', upgrade: 'Tier 3 at Level 75 for $5,000', specs: ['Restore time: 10 s', 'Consumable'], detail: 'Restores the same difficulty-based amount as Tier 1, but twice as quickly.' },
			{ unlock: 'Level 75', upgrade: 'Max tier', specs: ['Restore time: 10 s', 'Sprint boost: 10 s', 'Consumable'], detail: 'Also refills sprint stamina and prevents it draining for 10 seconds. Medication cannot be consumed above 95% sanity.' }
		] },
		'Sound Recorder': { price: 30, max: 2, images: ['SoundRecorderT1.png', 'SoundRecorderT2.png', 'SoundRecorderT3.png'], tiers: [
			{ unlock: 'Level 4', upgrade: 'Tier 2 at Level 39 for $3,000', specs: ['Range: 3 m', 'Electronic'], detail: 'Scans for ghost sounds. Move close to a source, then hold Use to record when its signal is strong enough.' },
			{ unlock: 'Level 39', upgrade: 'Tier 3 at Level 60 for $5,000', specs: ['Range: 5 m', 'Display screen', 'Electronic'], detail: 'Adds a screen and clearer signal strength to help track a sound before recording it.' },
			{ unlock: 'Level 60', upgrade: 'Max tier', specs: ['Range: 5 m', 'Distance and direction indicators', 'Electronic'], detail: 'Directional indicators help locate sounds. Up to three clips can be saved in the Journal per contract; ghost writing, Spirit Box replies, EMF 5, and paranormal sounds can be recorded.' }
		] },
		'Sound Sensor': { price: 80, max: 4, images: ['SoundSensorT1.png', 'SoundSensorT2.png', 'SoundSensorT3.png'], tiers: [
			{ unlock: 'Level 10', upgrade: 'Tier 2 at Level 32 for $3,000', specs: ['Ranges: 5 m or 10 m', 'Placeable', 'Electronic'], detail: 'Place on a flat surface. The truck map shows its coverage and the Sound Monitor reports detected sound levels.' },
			{ unlock: 'Level 32', upgrade: 'Tier 3 at Level 52 for $1,500', specs: ['Ranges: 5 m, 10 m, or 15 m', 'Placeable', 'Electronic'], detail: 'Adds a third coverage size, selected on the Sound Sensor screen in the truck.' },
			{ unlock: 'Level 52', upgrade: 'Max tier', specs: ['Ranges: 5 m, 10 m, or 15 m', 'Forward, sides, or sphere', 'Electronic'], detail: 'Rotate the sensors to change their shape: forward cone, outward-facing sides, or inward-facing sphere. Audio is relayed to the truck.' }
		] },
		'Tripod': { price: 25, max: 4, images: ['TripodT1.png', 'TripodT2.png', 'TripodT3.png'], tiers: [
			{ unlock: 'Level 9', upgrade: 'Tier 2 at Level 34 for $5,000', specs: ['Stability: Low', 'Placeable'], detail: 'Mount a Video Camera on top to set it at a useful height or where there is no table or shelf. Ghosts can knock over low-stability tripods more often.' },
			{ unlock: 'Level 34', upgrade: 'Tier 3 at Level 60 for $3,000', specs: ['Stability: Medium', 'Motorized rotation'], detail: 'More stable and can rotate the mounted camera left or right from the truck computer.' },
			{ unlock: 'Level 60', upgrade: 'Max tier', specs: ['Stability: High', 'Motorized rotation'], detail: 'Highest resistance to being knocked over. Like Tier 2, its camera can be rotated remotely from the truck.' }
		] }
	};
	function tierPriceFromUpgrade(upgrade) {
		const match = upgrade.match(/for (\$[\d,]+)/);
		return match ? match[1] : '';
	}
	function optionalEquipmentDetailMarkup(name, notesHTML) {
		const item = optionalEquipmentDetails[name];
		if (!item) return notesHTML;
		const tiers = item.tiers.map((tier, index) => {
			const image = item.images[index] ? `<img src="assets/equipment/${item.images[index]}" alt="${escapeHTML(name)} Tier ${index + 1}">` : '';
			const price = index === 0 ? `$${item.price}` : tierPriceFromUpgrade(item.tiers[index - 1].upgrade);
			const priceLabel = price ? (index === 0 ? `Unlock price: ${price}` : `Upgrade price: ${price}`) : '';
			const specs = [priceLabel, `Unlock: ${tier.unlock}`, ...tier.specs].filter(Boolean).map(line => `<li>${escapeHTML(line)}</li>`).join('');
			return `<article class="evidence-tier-card"><h4>Tier ${index + 1}</h4><div class="evidence-tier-overview${image ? '' : ' no-equipment-photo'}">${image}<ul class="evidence-tier-basic-info">${specs}</ul></div><div class="evidence-tier-specific"><p>${escapeHTML(tier.detail)}</p></div></article>`;
		}).join('');
		return `${notesHTML ? `<section class="ghost-info-section">${notesHTML}</section>` : ''}<div class="evidence-tier-gallery">${tiers}</div>`;
	}
	const ghostEvidenceByName = {
		Aswang: ['D.O.T.S. Projector', 'Freezing Temperatures', 'Ghost Writing'],
		Banshee: ['D.O.T.S. Projector', 'Ghost Orb', 'Ultraviolet'],
		Dayan: ['EMF Level 5', 'Ghost Orb', 'Spirit Box'],
		Deildegast: ['EMF Level 5', 'Ghost Writing', 'D.O.T.S. Projector'],
		Demon: ['Freezing Temperatures', 'Ultraviolet', 'Ghost Writing'],
		Deogen: ['D.O.T.S. Projector', 'Ghost Writing', 'Spirit Box'],
		Gallu: ['EMF Level 5', 'Ultraviolet', 'Spirit Box'],
		Goryo: ['D.O.T.S. Projector', 'Ultraviolet', 'EMF Level 5'],
		Hantu: ['Ultraviolet', 'Ghost Orb', 'Freezing Temperatures'],
		Jinn: ['EMF Level 5', 'Ultraviolet', 'Freezing Temperatures'],
		Kormos: ['Ghost Orb', 'Spirit Box', 'Ultraviolet'],
		Mare: ['Spirit Box', 'Ghost Orb', 'Ghost Writing'],
		Moroi: ['Spirit Box', 'Ghost Writing', 'Freezing Temperatures'],
		Myling: ['EMF Level 5', 'Ultraviolet', 'Ghost Writing'],
		Obake: ['EMF Level 5', 'Ultraviolet', 'Ghost Orb'],
		Obambo: ['Ghost Writing', 'Ultraviolet', 'D.O.T.S. Projector'],
		Oni: ['EMF Level 5', 'Freezing Temperatures', 'D.O.T.S. Projector'],
		Onryo: ['Spirit Box', 'Ghost Orb', 'Freezing Temperatures'],
		Phantom: ['D.O.T.S. Projector', 'Spirit Box', 'Ultraviolet'],
		Poltergeist: ['Spirit Box', 'Ultraviolet', 'Ghost Writing'],
		Raiju: ['EMF Level 5', 'Ghost Orb', 'D.O.T.S. Projector'],
		Revenant: ['Ghost Orb', 'Ghost Writing', 'Freezing Temperatures'],
		Shade: ['EMF Level 5', 'Ghost Writing', 'Freezing Temperatures'],
		Spirit: ['EMF Level 5', 'Spirit Box', 'Ghost Writing'],
		Thaye: ['Ghost Orb', 'Ghost Writing', 'D.O.T.S. Projector'],
		'The Mimic': ['Spirit Box', 'Ultraviolet', 'Freezing Temperatures'],
		'The Twins': ['EMF Level 5', 'Spirit Box', 'Freezing Temperatures'],
		Wraith: ['EMF Level 5', 'Spirit Box', 'D.O.T.S. Projector'],
		Yokai: ['Spirit Box', 'Ghost Orb', 'D.O.T.S. Projector'],
		Yurei: ['Ghost Orb', 'Freezing Temperatures', 'D.O.T.S. Projector']
	};

	function escapeHTML(value) {
		return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
	}

	function evidenceFor(ghost) {
		const evidence = ghostEvidenceByName[ghost.name] || ghost.evidence || [];
		return ghost.name === 'The Mimic' ? [...evidence, 'Ghost Orb'] : evidence;
	}

	function ghostConflicts(ghost) {
		const evidence = evidenceFor(ghost);
		return Object.entries(evidenceState).some(([name, state]) => (state === 1 && !evidence.includes(name)) || (state === -1 && evidence.includes(name)));
	}

	function researchFor(ghost) {
		return researchData.find(item => item.name === ghost.name);
	}

	function researchList(items) { return (Array.isArray(items) ? items : items ? [items] : []).filter(item => item && item.text); }
	function fieldNote(text) { return String(text).replace(/^During a hunt, /i, 'Hunt test: ').replace(/^If /i, 'Test: ').replace(/^Will /i, 'Watch for: ').replace(/^Can /i, 'Ability: ').replace(/^Has /i, 'Trait: '); }
	function noteLines(items, prefix) { return researchList(items).map(item => `${prefix}: ${item.text}`); }
	function ghostPageEntry(ghost) {
		return [...document.querySelectorAll('.ghost-name[data-ghost]')].find(entry => entry.dataset.ghost === ghost.name && entry.dataset.description !== undefined);
	}
	function storedNoteLines(entry, attribute, fallback, prefix) {
		if (!entry || entry.dataset[attribute] === undefined) return noteLines(fallback, prefix);
		try {
			return JSON.parse(entry.dataset[attribute]).map(text => `${prefix}: ${text}`);
		} catch {
			return noteLines(fallback, prefix);
		}
	}
	function huntProfile(research) {
		if (!research) return '';
		const speeds = [research.minSpeed, research.maxSpeed, research.altSpeed].filter(value => value !== null && value !== undefined).map(value => `${Number(value).toFixed(2)} m/s`);
		const speed = research.speedIsRange && speeds.length > 1 ? `Speed: ${speeds[0]}–${speeds[1]}` : `Speed: ${speeds.join(' / ')}`;
		return [speed, `Hunt sanity: ${research.huntSanity}`, research.hasLos ? 'Line-of-sight acceleration' : 'No line-of-sight acceleration'].filter(Boolean).join('  |  ');
	}
	const ghostTips = { Aswang: 'Break sight quickly: it reaches full chase speed unusually fast, but may end a hunt after finding someone in a proper hiding spot.', Banshee: 'In a group, watch who it follows. A unique scream on the parabolic microphone is the strongest confirmation.', Dayan: 'Its speed shifts with nearby player movement: stay still to slow it, or walk nearby to make it faster.', Deildegast: 'Move lots of loose items before a hunt. Its next hunt gets slower as more items have been handled.', Demon: 'It can start a hunt at any sanity. A hunt far sooner than normal after incense is a major clue.', Deogen: 'You cannot hide from it. Let it approach, then loop it once it slows to a crawl at close range.', Gallu: 'Its state changes alter speed and hunt threshold. Watch for odd salt behavior and changing pace.', Goryo: 'Check D.O.T.S. through a video camera from outside the room; it stays close to its original room.', Hantu: 'Turn off the breaker. In the cold it is faster, cannot accelerate from sight, and shows freezing breath.', Jinn: 'With the breaker on, it surges at range when it sees you, then slows once it gets close.', Kormos: 'Stay quiet, still, and keep electronics off. It relies heavily on movement, sound, and equipment to find you.', Mare: 'Keep lights on when possible. It favors darkness and may immediately switch a light back off.', Moroi: 'Its hunt speed rises as team sanity falls. Incense keeps it away longer than usual.', Myling: 'During a hunt, its footsteps become audible only when it is already very close.', Obake: 'Check UV quickly after interactions. A six-finger print or a brief hunt-model change gives it away.', Obambo: 'Its pace changes between hunts. Compare its speed in multiple chases rather than judging one pass.', Oni: 'Expect frequent, physical ghost events. It stays visibly solid for longer during a hunt.', Onryo: 'Treat flames as protection. Repeatedly extinguished flames can lead to an early hunt.', Phantom: 'A photo can make it vanish briefly; it also stays invisible longer between hunt blinks.', Poltergeist: 'Build a pile of objects. A burst that throws several items together is its defining tell.', Raiju: 'Active electronics make it faster and can let it hunt earlier. Move away from powered equipment to test it.', Revenant: 'It crawls while unaware, then instantly races once it detects a player. Break detection to survive.', Shade: 'It is quiet around players and will not start a hunt from the same room as someone.', Spirit: 'After incense, time the next hunt. It has the longest standard delay before it can try again.', Thaye: 'It begins fast and active, then ages into a slow, quiet ghost when players spend time nearby.', 'The Mimic': 'Always check for Ghost Orbs; its behavior can change because it copies other ghost types.', 'The Twins': 'Look for distant or paired interactions. Different hunt origins can also produce two distinct base speeds.', Wraith: 'Salt is definitive: it can pass through without leaving a footprint. A surprise EMF near a player also helps.', Yokai: 'Talking nearby can trigger an early hunt, but it has a very short range for hearing voices during one.', Yurei: 'Watch doors closely. A complete door close and its room-locking response to incense are the useful tells.' };
	function quickTip(ghost) { return ghostTips[ghost.name] || 'Use the hunt profile and evidence together before making a call.'; }
	function evidenceException(ghost) {
		if (ghost.name === 'The Mimic') return 'Special evidence: Ghost Orbs are always visible, even on 0-evidence runs.';
		const forced = { Goryo: 'D.O.T.S. Projector', Deogen: 'Spirit Box', Moroi: 'Spirit Box', Hantu: 'Freezing Temperatures', Obake: 'Ultraviolet' }[ghost.name];
		return forced ? `Always available on 1–2 evidence runs: ${forced}.` : '';
	}
	function evidenceIcons(ghost) {
		const confirmedEvidenceCount = Object.values(evidenceState).filter(state => state === 1).length;
		const isMimic = ghost.name === 'The Mimic';
		const evidenceTotal = isMimic ? 4 : 3;
		if (confirmedEvidenceCount < 2 || confirmedEvidenceCount >= evidenceTotal || ghostConflicts(ghost)) return '';
		return evidenceFor(ghost)
			.filter(name => evidenceState[name] === 0)
			.map(name => `<img class="evidence-icon" src="assets/${evidenceIconFiles[name]}" title="${escapeHTML(name)}${ghost.name === 'The Mimic' && name === 'Ghost Orb' ? '  |  false evidence' : ''}" alt="${escapeHTML(name)}${ghost.name === 'The Mimic' && name === 'Ghost Orb' ? ' (false evidence)' : ''}">`)
			.join('');
	}
	function ghostSpeed(research, ghost) {
		research = huntResearchByName[ghost.name] || research;
		if (!research) return '';
		const speeds = [...new Set([research.minSpeed, research.maxSpeed, research.altSpeed]
			.filter(value => value !== null && value !== undefined && value !== '')
			.map(Number)
			.filter(Number.isFinite))].sort((a, b) => a - b);
		const isVariable = ghost.name === 'The Mimic';
		if (!isVariable && (!speeds.length || speeds.every(speed => Math.abs(speed - 1.7) < 0.001))) return '';
		const formatSpeed = speed => Number(speed.toFixed(2)).toString();
		const speedColor = isVariable ? 'Yellow' : speeds.some(speed => speed < 1.7) && speeds.some(speed => speed >= 1.7)
			? 'Yellow'
			: speeds.length && speeds.every(speed => speed < 1.7)
				? 'Green'
				: speeds.some(speed => speed > 1.7) ? 'Red' : '';
		const speed = isVariable
			? '?'
			: speeds.length > 1
				? `${formatSpeed(speeds[0])}–${formatSpeed(speeds[speeds.length - 1])} m/s`
				: `${formatSpeed(speeds[0])} m/s`;
		const speedIcon = speedColor ? `Speed${speedColor}.png` : 'speed.png';
		return `<span class="ghost-speed-line"><img${speedColor ? ' class="category-icon"' : ''} src="assets/${speedIcon}" alt="Speed"><span>${speed}</span>${research.hasLos ? `<img class="los-icon" src="assets/LoS.png" alt="Line-of-sight buildup" title="Line-of-sight buildup">${ghost.name === 'The Mimic' ? '<span class="los-uncertainty" title="The Mimic can copy ghosts with different line-of-sight behavior" aria-label="Variable line-of-sight behavior">?</span>' : ''}` : ''}</span>`;
	}
	const nonstandardHuntSanity = {
		Banshee: '12–87%', Dayan: '45–65%', Demon: '70–100%', Gallu: '40–60%',
		Kormos: '50–70%', Mare: '40–60%', Obambo: '10–65%', Onryo: '40–100%',
		Raiju: '50–65%', Shade: '35%', Thaye: '15–75%', 'The Mimic': 'Variable', Yokai: '50–80%'
	};
	function ghostSanity(ghost, research) {
		const level = ghost.name === 'The Mimic' ? '?' : nonstandardHuntSanity[ghost.name] || (research?.huntSanity !== '50%' ? research?.huntSanity : '');
		if (!level) return '';
		const thresholds = [...String(level).matchAll(/\d+(?:\.\d+)?/g)].map(match => Number(match[0]));
		const below50 = thresholds.some(value => value < 50);
		const above50 = thresholds.some(value => value > 50);
		const sanityColor = level === 'Variable' || level === '?' || (below50 && above50)
			? 'Yellow'
			: below50 ? 'Green' : above50 ? 'Red' : '';
		const sanityIcon = sanityColor ? `Sanity${sanityColor}.png` : 'sanity.png';
		return `<span class="ghost-sanity-line"><img${sanityColor ? ' class="category-icon"' : ''} src="assets/${sanityIcon}" alt="Sanity"><span>${escapeHTML(level)}</span></span>`;
	}
	function officialGhostInfo(ghost) {
		const actualEvidence = ghostEvidenceByName[ghost.name] || ghost.evidence || [];
		const pageEntry = ghostPageEntry(ghost);
		const description = String(pageEntry?.dataset.description ?? ghost.description ?? '').trim() || 'No description recorded.';
		const strength = String(pageEntry?.dataset.strength ?? ghost.strength ?? '').trim() || 'No special strength recorded.';
		const weakness = String(pageEntry?.dataset.weakness ?? ghost.weakness ?? '').trim() || 'No special weakness recorded.';
		return [`Description: ${description}`, `Strength: ${strength}`, `Weakness: ${weakness}`, `Evidence: ${actualEvidence.join(', ')}`].filter(Boolean).join('\n');
	}
	function abilityBehaviourInfo(ghost) {
		const research = researchFor(ghost);
		const pageEntry = ghostPageEntry(ghost);
		const ability = pageEntry?.dataset.ability ?? ghost.ability;
		const mechanics = pageEntry?.dataset.mechanics ?? ghost.info;
		const lines = [
			ability && `Ability: ${ability}`,
			mechanics && `Mechanics: ${mechanics}`,
			...storedNoteLines(pageEntry, 'researchAbilities', research?.abilities, 'Ability'),
			...storedNoteLines(pageEntry, 'researchBehaviors', research?.behaviors, 'Behaviour'),
			...storedNoteLines(pageEntry, 'fieldTells', research?.tells, 'Field tell')
		].filter(Boolean);
		return lines.join('\n') || 'No additional behaviour mechanics recorded.';
	}
	function huntInfo(ghost) {
		const research = huntResearchByName[ghost.name];
		const lines = [
			huntProfile(research),
			...noteLines(research?.huntSanityNotes, 'Sanity'),
			...noteLines(research?.huntSpeedNotes, 'Hunt')
		].filter(Boolean);
		return lines.join('\n') || 'Standard hunt behaviour; confirm it with evidence and observed speed.';
	}
	function rightSideGhostCards(ghost) {
		const officialLines = officialGhostInfo(ghost).split('\n');
		const abilityLines = abilityBehaviourInfo(ghost).split('\n');
		const field = (lines, prefix, fallback) => lines.find(line => line.startsWith(`${prefix}:`))?.slice(prefix.length + 1).trim() || fallback;
		const grouped = (lines, prefixes, fallback, stripLabels = false) => {
			const matches = lines.filter(line => prefixes.some(prefix => line.startsWith(`${prefix}:`)));
			return matches.length
				? matches.map(line => stripLabels ? line.replace(/^[^:]+:\s*/, '') : line).join('\n')
				: fallback;
		};
		const profile = [
			`Description:\n${field(officialLines, 'Description', 'No description recorded.')}`,
			`Strength:\n${field(officialLines, 'Strength', 'No special strength recorded.')}`,
			`Weakness:\n${field(officialLines, 'Weakness', 'No special weakness recorded.')}`,
			`Evidence:\n${grouped(officialLines, ['Evidence', 'Special evidence', 'Forced on'], 'Evidence: No evidence recorded.').replace(/^Evidence:\s*/, '')}`,
			evidenceException(ghost) && `${ghost.name === 'The Mimic' ? 'Special evidence' : 'Forced evidence'}:\n${evidenceException(ghost)}`
		].join('\n\n');
		const abilities = grouped(abilityLines, ['Ability', 'Mechanics'], 'No additional ability recorded.', true);
		const behaviour = grouped(abilityLines, ['Behaviour', 'Field tell'], 'No unique behaviour recorded.', true);
		const uniqueInfo = [`Ability:\n${abilities}`, `Behaviour:\n${behaviour}`, `Hunt Info:\n${huntInfo(ghost)}`].join('\n\n');
		return [
			['', profile],
			['', uniqueInfo]
		];
	}
	function highlightText(value, query) {
		const text = escapeHTML(value), term = query.trim();
		if (!term) return text;
		const escaped = escapeHTML(term).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
		return text.replace(new RegExp(`(${escaped})`, 'giu'), '<mark class="search-highlight">$1</mark>');
	}

	function addEvidenceParticles(host, evidenceName) {
		if (evidenceName !== 'D.O.T.S. Projector' && evidenceName !== 'Ghost Orb') return;
		const isOrb = evidenceName === 'Ghost Orb';
		const count = isOrb ? 5 : 16;
		for (let i = 0; i < count; i++) {
			const particle = document.createElement('i');
			particle.className = `evidence-particle ${isOrb ? 'orb-particle' : 'dots-particle'}`;
			const randomizePath = () => {
				particle.style.setProperty('--sx', `${4 + Math.random() * 92}%`);
				particle.style.setProperty('--sy', `${20 + Math.random() * 60}%`);
				particle.style.setProperty('--alpha', `${.55 + Math.random() * .45}`);
				if (isOrb) particle.style.setProperty('--wave', `${3 + Math.random() * 4}px`);
				else {
					const angle = Math.random() * Math.PI * 2;
					const distance = 12 + Math.random() * 34;
					particle.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
					particle.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
					particle.style.setProperty('--size', `${1.5 + Math.random() * 2.5}px`);
				}
			};
			randomizePath();
			particle.addEventListener('animationiteration', randomizePath);
			const duration = isOrb ? 2.8 + Math.random() * 1.6 : 2 + Math.random() * 1.4;
			particle.style.setProperty('--duration', `${duration}s`);
			particle.style.setProperty('--delay', `${-(Math.random() * duration)}s`);
			host.append(particle);
		}
	}

	function renderEvidenceState() {
		const activeGhost = hoverGhost;
		const activeGhostData = ghostData.find(ghost => ghost.name === activeGhost);
		document.querySelectorAll('.evidence-option').forEach(row => {
			const state = evidenceState[row.dataset.evidence] || 0;
			row.classList.toggle('confirmed', state === 1);
			row.classList.toggle('ruled', state === -1);
			row.classList.toggle('evidence-highlight', Boolean(activeGhostData && evidenceFor(activeGhostData).includes(row.dataset.evidence)));
			const evidenceName = row.dataset.evidence;
			const name = row.querySelector('strong');
			if (name && !name.querySelector('.evidence-label')) {
				const label = document.createElement('span');
				label.className = 'evidence-label';
				const labelText = name.childNodes[0]?.textContent || evidenceName;
				if (evidenceName === 'Ghost Writing') {
					Array.from(labelText).forEach((character, index) => {
						const letter = document.createElement('span');
						letter.className = 'ghost-writing-letter';
						letter.textContent = character;
						letter.style.setProperty('--letter-index', index);
						label.append(letter);
					});
				} else label.textContent = labelText;
				addEvidenceParticles(label, evidenceName);
				if (name.childNodes[0]?.nodeType === Node.TEXT_NODE) name.childNodes[0].replaceWith(label);
				else name.prepend(label);
			}
			let icon = row.querySelector('.evidence-option-icon');
			if (showEvidenceIcons && name && evidenceIconFiles[evidenceName]) {
				if (!icon) {
					icon = document.createElement('img');
					icon.className = 'evidence-option-icon';
					name.append(icon);
				}
				icon.src = `assets/${evidenceIconFiles[evidenceName]}`;
				icon.alt = '';
				icon.setAttribute('aria-hidden', 'true');
			} else icon?.remove();
		});
		document.querySelectorAll('#show-evidence-icons').forEach(toggle => { toggle.checked = showEvidenceIcons; });
		document.querySelectorAll('#show-ghost-speed').forEach(toggle => { toggle.checked = showGhostSpeed; });
		document.querySelectorAll('#show-sanity-level').forEach(toggle => { toggle.checked = showSanityLevel; });
		updateDisplayLegends();
	}

	function updateDisplayLegends() {
		document.querySelectorAll('.speed-display-legend').forEach(legend => { legend.hidden = !showGhostSpeed; });
		document.querySelectorAll('.sanity-display-legend').forEach(legend => { legend.hidden = !showSanityLevel; });
		document.querySelectorAll('.display-legends').forEach(legendGroup => {
			const hasLegend = showGhostSpeed || showSanityLevel;
			legendGroup.hidden = !hasLegend;
			legendGroup.closest('.evidence-settings')?.classList.toggle('has-legends', hasLegend);
		});
	}

	function decorateEvidenceMentions(root) {
		const pattern = /\b(EMF Level 5|EMF 5 Reading|EMF Reading|Obake Fingerprints?|Fingerprints?|Footprints?|D\.O\.T\.S\.(?:\s+Projector)?|DOTS(?:\s+Projector)?|Freezing Temperatures|Ghost Orbs?|Ghost Writing|Spirit Box|Ultraviolet|UV)(?!\w)/giu;
		const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
		const textNodes = [];
		while (walker.nextNode()) {
			const node = walker.currentNode;
			const parent = node.parentElement;
			if (!parent || parent.closest('.evidence-option, .evidence-label, .evidence-mention, script, style, textarea, input')) continue;
			if (pattern.test(node.nodeValue)) {
				pattern.lastIndex = 0;
				textNodes.push(node);
			}
		}
		textNodes.forEach(node => {
			const text = node.nodeValue;
			const fragment = document.createDocumentFragment();
			let cursor = 0;
			pattern.lastIndex = 0;
			for (const match of text.matchAll(pattern)) {
				fragment.append(document.createTextNode(text.slice(cursor, match.index)));
				const mention = document.createElement('span');
				const found = match[0];
				const evidenceName = /EMF/i.test(found) ? 'EMF Level 5'
					: /D\.?O\.?T\.?S/i.test(found) ? 'D.O.T.S. Projector'
					: /Freezing/i.test(found) ? 'Freezing Temperatures'
					: /Ghost Orb/i.test(found) ? 'Ghost Orb'
					: /Ghost Writing/i.test(found) ? 'Ghost Writing'
					: /Spirit Box/i.test(found) ? 'Spirit Box'
					: 'Ultraviolet';
				mention.className = 'evidence-mention';
				mention.dataset.evidence = evidenceName;
				if (evidenceName === 'Ghost Writing') {
					Array.from(found).forEach((character, index) => {
						const letter = document.createElement('span');
						letter.className = 'ghost-writing-letter';
						letter.textContent = character;
						letter.style.setProperty('--letter-index', index);
						mention.append(letter);
					});
				} else mention.textContent = found;
				addEvidenceParticles(mention, evidenceName);
				fragment.append(mention);
				cursor = match.index + found.length;
			}
			fragment.append(document.createTextNode(text.slice(cursor)));
			node.replaceWith(fragment);
		});
	}

	function ghostNameMarkup(ghost, research, showIndicators = true) {
		const sanity = showIndicators && showSanityLevel ? ghostSanity(ghost, research) : '';
		const icons = showIndicators && showEvidenceIcons ? `<span class="ghost-evidence-icons">${evidenceIcons(ghost)}</span>` : '';
		const speed = showIndicators && showGhostSpeed ? ghostSpeed(research, ghost) : '';
		return `${sanity}<span class="ghost-name-main"><span class="ghost-label">${escapeHTML(ghost.name)}</span>${icons}</span>${speed}`;
	}

	function renderGhostList(showIndicators = spread === 12) {
		const query = searchTerm.trim().toLowerCase();
		document.querySelectorAll('.ghost-search').forEach(input => { input.value = searchTerm; });
		document.querySelectorAll('.ghost-name[data-ghost]').forEach(button => {
			const name = button.dataset.ghost;
			const ghost = ghostData.find(item => item.name === name);
			if (!ghost) return;
			const evidence = evidenceFor(ghost);
			const research = researchFor(ghost);
			const sheetText = rightSideGhostCards(ghost).flat().join(' ');
			const searchable = `${JSON.stringify(ghost)} ${JSON.stringify(research || {})} ${evidence.join(' ')} ${huntProfile(research)} ${quickTip(ghost)} ${sheetText}`.toLowerCase();
			const terms = query.split(/\s+/).filter(Boolean);
			const match = terms.length > 0 && terms.every(term => searchable.includes(term));
			const marked = ghostState[name] || 0;
			const evidenceMismatch = ghostConflicts(ghost);
			const hoveredEvidenceState = hoverEvidence ? evidenceState[hoverEvidence] || 0 : 0;
			const hoverMismatch = hoverEvidence && (hoveredEvidenceState === -1
				? evidence.includes(hoverEvidence)
				: !evidence.includes(hoverEvidence));
			button.classList.toggle('possible', marked === 1);
			button.classList.toggle('impossible', marked === -1);
			button.hidden = false;
			button.classList.toggle('evidence-conflict', evidenceMismatch || Boolean(hoverMismatch));
			button.classList.toggle('search-match', Boolean(query && match));
			button.setAttribute('aria-pressed', String(marked === 1));
			button.innerHTML = ghostNameMarkup(ghost, research, showIndicators);
		});
	}

	function speedSummary(research) {
		if (!research) return '';
		const speeds = [research.minSpeed, research.maxSpeed, research.altSpeed].filter(Number.isFinite).map(speed => `${speed.toFixed(2)} m/s`);
		const range = research.speedIsRange && speeds.length > 1 ? `${speeds[0]}–${speeds[1]}` : speeds[0] || 'Unknown';
		return `Speed ${range}${research.huntSanity ? `  |  Hunt ${research.huntSanity}` : ''}`;
	}

	function updateGhostScrollbar() {
		const maxScroll = ghostInfo.scrollHeight - ghostInfo.clientHeight;
		if (maxScroll <= 0) {
			ghostScrollbar.classList.remove('is-scrollable');
			ghostScrollbar.style.setProperty('--scroll-head-position', '32px');
			return;
		}
		const progress = Math.max(0, Math.min(1, ghostInfo.scrollTop / maxScroll));
		const headHeight = ghostScrollHead.offsetHeight;
		const overshootTop = 4;
		const overshootBottom = 14;
		const travel = Math.max(0, ghostScrollbar.clientHeight - headHeight + overshootTop + overshootBottom);
		const position = headHeight / 2 - overshootTop + progress * travel;
		ghostScrollbar.classList.add('is-scrollable');
		ghostScrollbar.style.setProperty('--scroll-head-position', `${position}px`);
	}

	function renderGhostInfo(name) {
		const renderKey = activeEvidenceDetail
			? `evidence:${activeEvidenceDetail}`
			: activeExtraContent
				? `extra:${activeExtraContent.title}:${activeExtraContent.html}`
				: `ghost:${name}:${searchTerm}`;
		if (ghostInfoRenderKey === renderKey && !ghostInfo.hidden) return;
		ghostInfoRenderKey = renderKey;
		if (activeEvidenceDetail) {
			delete ghostInfo.dataset.ghostName;
			ghostInfo.innerHTML = evidenceDetailMarkup(activeEvidenceDetail);
			ghostInfo.hidden = false;
			requestAnimationFrame(updateGhostScrollbar);
			return;
		}
		if (activeExtraContent) {
			delete ghostInfo.dataset.ghostName;
			ghostInfo.innerHTML = `<h2>${activeExtraContent.title}</h2>${activeExtraContent.optionalEquipment ? activeExtraContent.html : `<section class="ghost-info-section ouija-question-panel">${activeExtraContent.html}</section>`}`;
			ghostInfo.hidden = false;
			requestAnimationFrame(updateGhostScrollbar);
			return;
		}
		const ghost = ghostData.find(item => item.name === name) || ghostData.find(item => item.name === 'Spirit') || ghostData[0];
		if (!ghost) return;
		ghostInfo.dataset.ghostName = ghost.name;
		const highlight = value => {
			let safe = escapeHTML(value).replace(/\b(line of sight|LOS|hunt|hunts|hunting)\b/giu, '<span class="journal-danger-term">$1</span>');
			if (!searchTerm.trim()) return safe;
			const escaped = searchTerm.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
			return safe.replace(new RegExp(`(${escaped})`, 'giu'), '<mark class="search-highlight">$1</mark>');
		};
		const details = rightSideGhostCards(ghost);
		const formatDetailValue = value => {
			const parts = [];
			let lines = [];
			let bullets = [];
			const flush = () => {
				if (lines.length) parts.push(`<p>${highlight(lines.join('\n'))}</p>`);
				if (bullets.length) parts.push(`<ul>${bullets.map(item => `<li>${highlight(item)}</li>`).join('')}</ul>`);
				lines = [];
				bullets = [];
			};
			for (const line of value.split('\n')) {
				if (line.startsWith('- ')) {
					if (lines.length) flush();
					bullets.push(line.slice(2));
				} else {
					if (bullets.length) flush();
					lines.push(line);
				}
			}
			flush();
			return parts.join('');
		};
		const renderDetails = text => text.split(/\n\n+/).map(block => {
			const separator = block.indexOf('\n');
			if (separator < 0) return `<p>${highlight(block)}</p>`;
			const label = block.slice(0, separator).replace(/:\s*$/, '');
			const value = block.slice(separator + 1);
			const tone = label.toLowerCase() === 'strength' ? ' ghost-info-strength' : label.toLowerCase() === 'weakness' ? ' ghost-info-weakness' : '';
			return `<div class="ghost-info-detail${tone}"><strong>${highlight(label)}</strong>${formatDetailValue(value)}</div>`;
		}).join('');
		ghostInfo.innerHTML = `<h2>${highlight(ghost.name)}</h2>${details.map(([heading, text]) => `<section class="ghost-info-section">${heading ? `<h3>${highlight(heading)}</h3>` : ''}${renderDetails(text)}</section>`).join('')}`;
		ghostInfo.hidden = false;
		requestAnimationFrame(updateGhostScrollbar);
	}

	function updateGhostInfo() {
		const evidencePageHover = spread === 12 && !turning ? hoverGhost : null;
		const ghostListHover = spread === 13 && ghostStep === 0 && !turning ? hoverGhost : null;
		const circledGhost = notedGhost || ghostData.find(ghost => ghostState[ghost.name] === 1)?.name;
		renderGhostInfo(ghostListHover || evidencePageHover || circledGhost || lastHoveredGhost || 'Spirit');
	}

	function clearGhostListPreview() {
		if (!ghostListPreviewState) return;
		hoverGhost = null;
		activeExtraContent = ghostListPreviewState.extra;
		activeEvidenceDetail = ghostListPreviewState.evidence;
		ghostListPreviewState = null;
	}

	function initializeSoundControls() {
		document.querySelectorAll('#left-content .sound-entry, #right-content .sound-entry').forEach(entry => {
			if (entry.dataset.soundReady) return;
			const audio = entry.querySelector('.sound-audio');
			const button = entry.querySelector('.sound-play');
			const icon = button?.querySelector('span');
			const playhead = entry.querySelector('.sound-playhead');
			if (!audio || !button || !icon || !playhead) return;
			entry.dataset.soundReady = 'true';
			let playheadFrame = 0;
			const updatePlayhead = () => {
				const progress = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.currentTime / audio.duration : 0;
				playhead.style.left = `${Math.max(0, Math.min(1, progress)) * 100}%`;
			};
			const animatePlayhead = () => {
				updatePlayhead();
				if (!audio.paused && !audio.ended) playheadFrame = requestAnimationFrame(animatePlayhead);
			};
			audio.load();
			button.addEventListener('click', event => {
				event.stopPropagation();
				if (audio.paused) {
					audio.play().catch(error => {
						button.title = `Audio could not play: ${error.message}`;
					});
				} else audio.pause();
			});
			audio.addEventListener('play', () => {
				icon.textContent = '❚❚';
				button.setAttribute('aria-label', 'Pause Paranormal Talking');
				cancelAnimationFrame(playheadFrame);
				playheadFrame = requestAnimationFrame(animatePlayhead);
			});
			audio.addEventListener('pause', () => {
				icon.textContent = '▶';
				button.setAttribute('aria-label', 'Play Paranormal Talking');
				cancelAnimationFrame(playheadFrame);
				updatePlayhead();
			});
			audio.addEventListener('timeupdate', updatePlayhead);
			audio.addEventListener('loadedmetadata', updatePlayhead);
			audio.addEventListener('durationchange', updatePlayhead);
			audio.addEventListener('ended', () => {
				cancelAnimationFrame(playheadFrame);
				icon.textContent = '▶';
				button.setAttribute('aria-label', 'Play Paranormal Talking');
				updatePlayhead();
			});
			audio.addEventListener('seeked', updatePlayhead);
		});
	}

	function saveLastView() {
		const view = spread === 13
			? { mode: 'ghost', ghostStep }
			: { mode: 'spread', spread };
		try { localStorage.setItem('journalPlusLastView', JSON.stringify(view)); }
		catch { /* The journal still works if storage is unavailable. */ }
	}

	function renderSpread() {
		if (window.matchMedia('(max-width: 650px) and (orientation: portrait)').matches) {
			journal.scrollLeft = 0;
			journal.scrollTop = 0;
		}
		if (spread === 13) {
			renderGhostSpread();
			return;
		}
		clearGhostListPreview();
		leftContent.innerHTML = syncSettingsMarkup(pages.get(spread * 2 - 1).innerHTML);
		rightContent.innerHTML = syncSettingsMarkup(pages.get(spread * 2).innerHTML);
		const settingInputs = {
			'page-flipping-animation': pageFlipAnimation,
			'page-flipping-sound': pageFlipSound,
			'dark-mode': darkMode,
			'turn-off-evidence-effects': evidenceEffectsOff
		};
		Object.entries(settingInputs).forEach(([id, checked]) => {
			const input = document.getElementById(id);
			if (input) input.checked = checked;
		});
		initializeSoundControls();
		previous.disabled = spread === 1;
		next.disabled = spread === 29;
		const sectionButtons = [...sectionTabs.querySelectorAll('.section-tab[data-target-page]')];
		const reachedTabs = sectionButtons
			.filter(tab => Number(tab.dataset.targetPage) <= spread * 2);
		const activeTab = requestedTabPage === null
			? reachedTabs[reachedTabs.length - 1]
			: sectionButtons.find(tab => Number(tab.dataset.targetPage) === requestedTabPage);
		sectionButtons.forEach(tab => {
			const isActive = tab === activeTab;
			tab.classList.toggle('active', isActive);
			if (isActive) tab.setAttribute('aria-current', 'page');
			else tab.removeAttribute('aria-current');
		});
		if (spread === 12) {
			renderEvidenceState();
			renderGhostList();
		} else {
			hoverGhost = null;
			hoverEvidence = null;
		}
		updateGhostInfo();
		saveLastView();
		updateMobilePagePosition();
	}

	function renderGhostSpread() {
		if (ghostStep !== 0) clearGhostListPreview();
		if (window.matchMedia('(max-width: 650px) and (orientation: portrait)').matches) {
			journal.scrollLeft = 0;
			journal.scrollTop = 0;
		}
		// Page 57 begins the About section; never pair it with a ghost list.
		if (26 + ghostStep >= 57) {
			spread = 29;
			renderSpread();
			return;
		}
		leftContent.innerHTML = ghostPageMarkup(25, 25 + ghostStep);
		rightContent.innerHTML = ghostPageMarkup(26 + ghostStep, 26 + ghostStep);
		renderGhostList(false);
		previous.disabled = spread === 1;
		next.disabled = false;
		sectionTabs.querySelectorAll('.section-tab[data-target-page]').forEach(tab => {
			const active = Number(tab.dataset.targetPage) === 25;
			tab.classList.toggle('active', active);
			if (active) tab.setAttribute('aria-current', 'page'); else tab.removeAttribute('aria-current');
		});
		// Keep the extra page populated from the current ghost selection or preview.
		updateGhostInfo();
		saveLastView();
		updateMobilePagePosition();
	}

	function updateMobilePagePosition() {
		if (!mobilePageLabel || !mobilePageRange) return;
		const mobile = window.matchMedia('(max-width: 650px) and (orientation: portrait)').matches;
		const onRightPage = mobile && journal.scrollLeft >= leftPage.offsetWidth / 2;
		const firstPage = spread === 13 ? 25 + ghostStep : spread * 2 - 1;
		const pageNumber = Math.max(1, Math.min(58, firstPage + (onRightPage ? 1 : 0)));
		mobilePageLabel.textContent = `Page ${pageNumber} of 58`;
		mobilePageRange.value = String(pageNumber);
	}

	function scrollToPageSide(pageNumber) {
		if (!window.matchMedia('(max-width: 650px) and (orientation: portrait)').matches) return;
		journal.scrollTo({ left: pageNumber % 2 === 0 ? leftPage.offsetWidth : 0, behavior: 'smooth' });
	}

	function ghostPageMarkup(templatePage, displayedPage) {
		const wrapper = document.createElement('div');
		wrapper.innerHTML = pages.get(templatePage)?.innerHTML || '';
		const footer = wrapper.querySelector('.page-footer-number');
		if (footer) footer.textContent = String(displayedPage);
		return wrapper.innerHTML;
	}

	function ghostSpreadMarkup(step) {
		return [ghostPageMarkup(25, 25 + step), ghostPageMarkup(26 + step, 26 + step)];
	}

	function prepareIncomingEvidencePage(markup) {
		const wrapper = document.createElement('div');
		wrapper.innerHTML = markup;
		const toggles = {
			'show-evidence-icons': showEvidenceIcons,
			'show-ghost-speed': showGhostSpeed,
			'show-sanity-level': showSanityLevel
		};
		Object.entries(toggles).forEach(([id, checked]) => {
			const input = wrapper.querySelector(`#${id}`);
			if (!input) return;
			input.checked = checked;
			if (checked) input.setAttribute('checked', '');
			else input.removeAttribute('checked');
		});
		wrapper.querySelectorAll('.ghost-name[data-ghost]').forEach(button => {
			const ghost = ghostData.find(item => item.name === button.dataset.ghost);
			if (!ghost) return;
			const research = researchFor(ghost);
			button.innerHTML = ghostNameMarkup(ghost, research);
		});
		return wrapper.innerHTML;
	}

	function withoutGhostIndicators(markup) {
		const wrapper = document.createElement('div');
		wrapper.innerHTML = markup;
		wrapper.querySelectorAll('.ghost-evidence-icons, .ghost-speed-line, .ghost-sanity-line').forEach(node => node.remove());
		return wrapper.innerHTML;
	}

	function startGhostFlip(direction, targetStep, onComplete = null, fast = false, destinationMode = 'ghost') {
		if (destinationMode === 'ghost' && 26 + targetStep >= 57) destinationMode = 'about';
		playPageFlipSound();
		const isLeavingGhosts = destinationMode === 'previous';
		const isAboutPage = destinationMode === 'about';
		const page = direction < 0 ? leftPage : rightPage;
		const rect = page.getBoundingClientRect();
		const journalRect = journal.getBoundingClientRect();
		const sheet = document.createElement('div');
		sheet.className = `turn-sheet ${direction < 0 ? 'turn-to-right' : 'turn-to-left'}`;
		sheet.style.left = `${rect.left - journalRect.left}px`;
		sheet.style.top = `${rect.top - journalRect.top}px`;
		sheet.style.width = `${rect.width}px`;
		sheet.style.height = `${rect.height}px`;
		sheet.style.setProperty('--flip-duration', fast ? '180ms' : '500ms');
		activeSheet = sheet;
		const [targetLeft, targetRight] = isLeavingGhosts
			? [pages.get(23).innerHTML, pages.get(24).innerHTML]
			: isAboutPage
				? [pages.get(57).innerHTML, pages.get(58).innerHTML]
				: ghostSpreadMarkup(targetStep);
		if (!pageFlipAnimationEnabled()) {
			leftContent.innerHTML = targetLeft;
			rightContent.innerHTML = targetRight;
			if (isLeavingGhosts) spread = 12;
			else if (isAboutPage) spread = 29;
			else { spread = 13; ghostStep = targetStep; }
			renderSpread();
			onComplete?.();
			return;
		}
		turning = true;
		const front = document.createElement('div');
		front.className = `sheet-face sheet-front${direction > 0 ? ' sheet-front-right' : ''}`;
		front.innerHTML = syncSettingsMarkup(direction > 0 ? rightContent.innerHTML : leftContent.innerHTML);
		const back = document.createElement('div');
		back.className = `sheet-face sheet-back${direction > 0 ? ' sheet-back-left' : ''}`;
		const incomingEvidenceLeft = isLeavingGhosts ? prepareIncomingEvidencePage(targetLeft) : null;
		const incomingEvidenceRight = isLeavingGhosts ? prepareIncomingEvidencePage(targetRight) : null;
		back.innerHTML = syncSettingsMarkup(direction > 0 ? targetLeft : incomingEvidenceRight || targetRight);
		sheet.append(front, back);
		journal.append(sheet);
		if (isLeavingGhosts) {
			leftContent.innerHTML = incomingEvidenceLeft;
		}
		// Match regular page turns: update only the page that sits underneath
		// the turning sheet. Keep the stationary page unchanged until completion.
		if (direction > 0) rightContent.innerHTML = targetRight;
		else if (!isLeavingGhosts) leftContent.innerHTML = targetLeft;
		requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('flipped')));
		let completed = false;
		const completeFlip = () => {
			if (completed || activeSheet !== sheet) return;
			completed = true;
			if (isLeavingGhosts) spread = 12;
			else if (isAboutPage) spread = 29;
			else { spread = 13; ghostStep = targetStep; }
			// Put the destination spread underneath the sheet first, then remove
			// the sheet in this same task so neither direction flashes stale pages.
			renderSpread();
			sheet.remove();
			turning = false;
			activeSheet = null;
			onComplete?.();
		};
		sheet.addEventListener('transitionend', event => {
			if (event.propertyName !== 'transform') return;
			completeFlip();
		});
		setTimeout(completeFlip, fast ? 300 : 700);
	}

	function navigateToGhost(targetStep) {
		if (turning || spread !== 13 || targetStep === ghostStep) return;
		if (!pageFlipAnimationEnabled()) { ghostStep = targetStep; renderGhostSpread(); return; }
		const direction = targetStep > ghostStep ? 1 : -1;
		startGhostFlip(direction, targetStep);
	}

	function positionTabs() {
		const journalRect = journal.getBoundingClientRect();
		const leftRect = leftPage.getBoundingClientRect();
		const rightRect = rightPage.getBoundingClientRect();
		const tabsRect = sectionTabs.getBoundingClientRect();
		sectionTabs.querySelectorAll('.section-tab').forEach(tab => {
			const tabRect = tab.getBoundingClientRect();
			tab.style.setProperty('--tab-width', `${tabRect.width}px`);
			tab.style.setProperty('--tab-height', `${tabRect.height}px`);
		});
		sectionTabs.style.left = `${leftRect.left - journalRect.left}px`;
		sectionTabs.style.top = `${leftRect.top - journalRect.top - tabsRect.height + 10}px`;
		sectionTabs.style.width = `${rightRect.right - leftRect.left}px`;
		previous.style.left = `${leftRect.left - journalRect.left - 24}px`;
		previous.style.top = `${leftRect.top - journalRect.top + leftRect.height / 2}px`;
		next.style.left = `${rightRect.right - journalRect.left - 12}px`;
		next.style.top = `${rightRect.top - journalRect.top + rightRect.height / 2}px`;
	}

	function flip(direction) {
		if (spread === 13) {
			if (turning) return;
			if (direction > 0 && ghostStep < ghostData.length) startGhostFlip(1, ghostStep + 1);
			else if (direction > 0 && ghostStep === ghostData.length) startGhostFlip(1, 0, null, false, 'about');
			else if (direction < 0 && ghostStep > 0) startGhostFlip(-1, ghostStep - 1);
			else if (direction < 0) { requestedTabPage = null; startGhostFlip(-1, 0, null, false, 'previous'); }
			else return;
			return;
		}
		const now = performance.now();
		if (turning) {
			fastUntil = now + 800;
			const sheetToSpeedUp = activeSheet;
			if (sheetToSpeedUp) {
				requestAnimationFrame(() => requestAnimationFrame(() => {
					if (activeSheet !== sheetToSpeedUp) return;
					sheetToSpeedUp.getAnimations().forEach(animation => animation.updatePlaybackRate(4));
				}));
			}
			return;
		}
		if ((direction < 0 && spread === 1) || (direction > 0 && spread === 13)) return;
		const fast = now < fastUntil;
		fastUntil = fast ? now + 800 : 0;
		startFlip(direction, fast);
	}

	function jumpToPage(pageNumber) {
		const targetSpread = Math.ceil(pageNumber / 2);
		if (!pages.has(pageNumber) || targetSpread < 1 || targetSpread > 29) return;
		if (window.matchMedia('(max-width: 650px) and (orientation: portrait)').matches) journal.scrollTop = 0;
		requestedTabPage = pageNumber;
		const tab = sectionTabs.querySelector(`.section-tab[data-target-page="${pageNumber}"]`);
		if (tab) {
			sectionTabs.querySelectorAll('.section-tab[data-target-page]').forEach(item => {
				const isActive = item === tab;
				item.classList.toggle('active', isActive);
				if (isActive) item.setAttribute('aria-current', 'page');
				else item.removeAttribute('aria-current');
			});
		}
		if (turning) {
			activeSheet?.remove();
			activeSheet = null;
			turning = false;
			renderSpread();
		}
		const spreadDistance = Math.abs(targetSpread - spread);
		if (spreadDistance === 0) {
			scrollToPageSide(pageNumber);
			return;
		}
		if (!pageFlipAnimationEnabled()) {
			if (targetSpread === 13) ghostStep = 0;
			spread = targetSpread;
			renderSpread();
			scrollToPageSide(pageNumber);
			return;
		}
		fastUntil = 0;
		const direction = targetSpread > spread ? 1 : -1;
		startFlip(direction, true, targetSpread);
	}

	function startFlip(direction, fast, destinationSpread = spread + direction, onComplete = null) {
		// Entering the ghost section from another spread always starts at its
		// opening blank detail page, regardless of the last viewed ghost.
		if (destinationSpread === 13 && spread !== 13) ghostStep = 0;
		playPageFlipSound();
		if (!pageFlipAnimationEnabled()) {
			spread = destinationSpread;
			renderSpread();
			onComplete?.();
			return;
		}
		if (destinationSpread === 12) {
			// Pre-render setting effects in the incoming evidence page before
			// the turn sheet captures its destination face.
			renderGhostList(true);
			renderEvidenceState();
		}
		turning = true;
		const page = direction < 0 ? leftPage : rightPage;
		const rect = page.getBoundingClientRect();
		const journalRect = journal.getBoundingClientRect();
		const sheet = document.createElement('div');
		sheet.className = `turn-sheet ${direction < 0 ? 'turn-to-right' : 'turn-to-left'}`;
		sheet.style.left = `${rect.left - journalRect.left}px`;
		sheet.style.top = `${rect.top - journalRect.top}px`;
		sheet.style.width = `${rect.width}px`;
		sheet.style.height = `${rect.height}px`;
		sheet.style.setProperty('--flip-duration', fast ? '180ms' : '500ms');
		activeSheet = sheet;

		const front = document.createElement('div');
		front.className = `sheet-face sheet-front${direction > 0 ? ' sheet-front-right' : ''}`;
		const frontPageNumber = direction < 0 ? spread * 2 - 1 : spread * 2;
		front.innerHTML = syncSettingsMarkup(pages.get(frontPageNumber).innerHTML);
		const back = document.createElement('div');
		back.className = `sheet-face sheet-back${direction > 0 ? ' sheet-back-left' : ''}`;
		const backPageNumber = direction < 0 ? destinationSpread * 2 : destinationSpread * 2 - 1;
		const backMarkup = syncSettingsMarkup(pages.get(backPageNumber).innerHTML);
		back.innerHTML = destinationSpread === 13 && direction > 0
			? withoutGhostIndicators(backMarkup)
			: backMarkup;
		sheet.append(front, back);
		journal.append(sheet);
		// Update the page underneath the turning sheet before it becomes visible.
		// The sheet's reverse face supplies the other page number during the turn.
		if (direction > 0) {
			rightContent.innerHTML = syncSettingsMarkup(pages.get(destinationSpread * 2).innerHTML);
		} else {
			leftContent.innerHTML = syncSettingsMarkup(pages.get(destinationSpread * 2 - 1).innerHTML);
		}
		requestAnimationFrame(() => requestAnimationFrame(() => sheet.classList.add('flipped')));
		let completed = false;
		const completeFlip = () => {
			if (completed || activeSheet !== sheet) return;
			completed = true;
			sheet.remove();
			spread = destinationSpread;
			renderSpread();
			turning = false;
			activeSheet = null;
			onComplete?.();
		};
		sheet.addEventListener('transitionend', event => {
			if (event.propertyName !== 'transform') return;
			completeFlip();
		});
		setTimeout(completeFlip, fast ? 350 : 700);
	}

	previous.addEventListener('click', () => {
		requestedTabPage = null;
		flip(-1);
	});
	next.addEventListener('click', () => { requestedTabPage = null; flip(1); });
	document.addEventListener('dragstart', event => {
		if (event.target.closest('img')) event.preventDefault();
	});
	document.addEventListener('keydown', event => {
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		if (event.target.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]')) return;
		if (event.key === 'ArrowLeft') {
			event.preventDefault();
			requestedTabPage = null;
			flip(-1);
		} else if (event.key === 'ArrowRight') {
			event.preventDefault();
			requestedTabPage = null;
			flip(1);
		}
	});
	journal.addEventListener('scroll', updateMobilePagePosition, { passive: true });
	mobilePageRange.addEventListener('input', () => {
		mobilePageLabel.textContent = `Page ${mobilePageRange.value} of 58`;
	});
	mobilePageRange.addEventListener('change', () => jumpToPage(Number(mobilePageRange.value)));
	sectionTabs.addEventListener('click', event => {
		const tab = event.target.closest('.section-tab[data-target-page]');
		if (!tab) return;
		jumpToPage(Number(tab.dataset.targetPage));
	});
	document.addEventListener('click', event => {
		const link = event.target.closest('.toc-link[data-jump-page]');
		if (!link) return;
		jumpToPage(Number(link.dataset.jumpPage));
	});
	leftContent.addEventListener('pointerover', event => {
		if (turning || spread !== 13 || ghostStep !== 0) return;
		const button = event.target.closest('.ghost-name[data-ghost]');
		if (!button || !leftContent.contains(button) || button.contains(event.relatedTarget)) return;
		if (!ghostListPreviewState) {
			ghostListPreviewState = { extra: activeExtraContent, evidence: activeEvidenceDetail };
			activeExtraContent = null;
			activeEvidenceDetail = null;
		}
		hoverGhost = button.dataset.ghost;
		updateGhostInfo();
	});
	leftContent.addEventListener('pointerout', event => {
		if (turning || spread !== 13 || ghostStep !== 0) return;
		const nextButton = event.relatedTarget?.closest?.('.ghost-name[data-ghost]');
		if (nextButton && leftContent.contains(nextButton)) return;
		if (!ghostListPreviewState) return;
		clearGhostListPreview();
		updateGhostInfo();
	});
	leftContent.addEventListener('click', event => {
		if (spread !== 13) return;
		const button = event.target.closest('.ghost-name[data-ghost]');
		if (!button) return;
		const index = ghostData.findIndex(ghost => ghost.name === button.dataset.ghost);
		if (index < 0) return;
		ghostListPreviewState = null;
		hoverGhost = null;
		activeExtraContent = null;
		activeEvidenceDetail = null;
		lastHoveredGhost = null;
		updateGhostInfo();
		navigateToGhost(index + 1);
	});
	leftPage.addEventListener('click', event => {
		if (event.target !== leftPage || spread !== 29 || turning) return;
		startGhostFlip(-1, ghostData.length, null, false, 'ghost');
	});
	rightPage.addEventListener('click', () => {
		if (spread === 13 && ghostStep === ghostData.length && !turning) {
			startGhostFlip(1, 0, null, false, 'about');
		}
	});
	ghostInfo.addEventListener('scroll', updateGhostScrollbar, { passive: true });
	const ghostScrollHead = ghostScrollbar.querySelector('.ghost-scroll-head');
	let scrollHeadPointerOffset = 0;
	function scrollGhostInfoToPointer(pointerY) {
		const bounds = ghostScrollbar.getBoundingClientRect();
		const maxScroll = ghostInfo.scrollHeight - ghostInfo.clientHeight;
		const overshootTop = 4;
		const overshootBottom = 14;
		const travel = bounds.height - ghostScrollHead.offsetHeight + overshootTop + overshootBottom;
		if (maxScroll <= 0 || travel <= 0) return;
		const start = ghostScrollHead.offsetHeight / 2 - overshootTop;
		const progress = Math.max(0, Math.min(1, (pointerY - bounds.top - start) / travel));
		ghostInfo.scrollTop = progress * maxScroll;
		updateGhostScrollbar();
	}
	ghostScrollHead.addEventListener('pointerdown', event => {
		if (ghostInfo.scrollHeight <= ghostInfo.clientHeight) return;
		event.preventDefault();
		const headBounds = ghostScrollHead.getBoundingClientRect();
		scrollHeadPointerOffset = event.clientY - (headBounds.top + headBounds.height / 2);
		ghostScrollHead.setPointerCapture(event.pointerId);
		scrollGhostInfoToPointer(event.clientY - scrollHeadPointerOffset);
	});
	ghostScrollHead.addEventListener('pointermove', event => {
		if (ghostScrollHead.hasPointerCapture(event.pointerId)) scrollGhostInfoToPointer(event.clientY - scrollHeadPointerOffset);
	});
	document.addEventListener('input', event => {
		if (!event.target.matches('.ghost-search')) return;
		searchTerm = event.target.value;
		renderGhostList();
		updateGhostInfo();
	});
	document.addEventListener('change', event => {
		if (event.target.id === 'show-evidence-icons') { showEvidenceIcons = event.target.checked; saveDisplaySettings(); renderEvidenceState(); }
		else if (event.target.id === 'show-ghost-speed') { showGhostSpeed = event.target.checked; saveDisplaySettings(); updateDisplayLegends(); }
		else if (event.target.id === 'show-sanity-level') { showSanityLevel = event.target.checked; saveDisplaySettings(); updateDisplayLegends(); }
		else if (event.target.id === 'page-flipping-animation') { pageFlipAnimation = event.target.checked; saveDisplaySettings(); }
		else if (event.target.id === 'page-flipping-sound') { pageFlipSound = event.target.checked; saveDisplaySettings(); }
		else if (event.target.id === 'dark-mode') { darkMode = event.target.checked; applyDarkMode(); saveDisplaySettings(); }
		else if (event.target.id === 'turn-off-evidence-effects') { evidenceEffectsOff = event.target.checked; applyEvidenceEffectsSetting(); saveDisplaySettings(); }
		else return;
		renderGhostList();
	});
	document.addEventListener('pointerover', event => {
		if (turning || spread !== 12) return;
		const evidenceRow = event.target.closest('.evidence-option[data-evidence]');
		if (evidenceRow && !evidenceRow.contains(event.relatedTarget)) {
			hoverEvidence = evidenceRow.dataset.evidence;
			renderGhostList();
		}
		const ghostButton = event.target.closest('[data-ghost]');
		if (ghostButton && !ghostButton.contains(event.relatedTarget)) {
			activeExtraContent = null;
			activeEvidenceDetail = null;
			hoverGhost = ghostButton.dataset.ghost;
			lastHoveredGhost = hoverGhost;
			renderEvidenceState();
			updateGhostInfo();
		}
	});
	document.addEventListener('pointerout', event => {
		if (turning || spread !== 12) return;
		const evidenceRow = event.target.closest('.evidence-option[data-evidence]');
		if (evidenceRow && !evidenceRow.contains(event.relatedTarget)) {
			hoverEvidence = null;
			renderGhostList();
		}
		const ghostButton = event.target.closest('[data-ghost]');
		if (ghostButton && !ghostButton.contains(event.relatedTarget)) {
			hoverGhost = null;
			renderEvidenceState();
			updateGhostInfo();
		}
	});
	document.addEventListener('click', event => {
		const objectivesDetailsButton = event.target.closest('.optional-objectives-details');
		if (objectivesDetailsButton) {
			activeEvidenceDetail = null;
			activeExtraContent = { title: 'Optional Objectives', optionalEquipment: false, html: optionalObjectivesMarkup() };
			updateGhostInfo();
			return;
		}
		const mediaDetailsButton = event.target.closest('.media-show-details');
		if (mediaDetailsButton) {
			activeEvidenceDetail = null;
			const details = mediaRewardData[mediaDetailsButton.dataset.mediaDetails];
			if (!details) return;
			activeExtraContent = { title: details.title, optionalEquipment: false, html: mediaRewardMarkup(mediaDetailsButton.dataset.mediaDetails) };
			updateGhostInfo();
			return;
		}
		const evidenceDetailsButton = event.target.closest('.evidence-show-details');
		if (evidenceDetailsButton) {
			activeExtraContent = null;
			activeEvidenceDetail = evidenceDetailsButton.dataset.evidenceDetail;
			updateGhostInfo();
			return;
		}
		const extraContentButton = event.target.closest('.journal-show-details');
		if (extraContentButton) {
			activeEvidenceDetail = null;
			const template = document.getElementById(extraContentButton.dataset.extraContent);
			const title = extraContentButton.dataset.extraTitle || 'Details';
			activeExtraContent = {
				title,
				optionalEquipment: extraContentButton.classList.contains('optional-show-details'),
				html: extraContentButton.classList.contains('optional-show-details')
					? optionalEquipmentDetailMarkup(title, template?.innerHTML || '')
					: template?.innerHTML || ''
			};
			updateGhostInfo();
			return;
		}
		if (spread !== 12) return;
		if (event.target.closest('.reset-evidence-filters')) {
			searchTerm = '';
			Object.keys(evidenceState).forEach(name => { evidenceState[name] = 0; });
			Object.keys(ghostState).forEach(name => { ghostState[name] = 0; });
			hoverEvidence = null;
			hoverGhost = null;
			notedGhost = null;
			lastHoveredGhost = null;
			renderEvidenceState();
			renderGhostList();
			updateGhostInfo();
			return;
		}
		const evidenceRow = event.target.closest('.evidence-option[data-evidence]');
		if (evidenceRow) {
			activeEvidenceDetail = null;
			const name = evidenceRow.dataset.evidence;
			evidenceState[name] = evidenceState[name] === 0 ? 1 : evidenceState[name] === 1 ? -1 : 0;
			renderEvidenceState();
			renderGhostList();
			updateGhostInfo();
			return;
		}
		const ghostButton = event.target.closest('[data-ghost]');
		if (ghostButton) {
			const name = ghostButton.dataset.ghost;
			const sameGhostPage = ghostInfo.dataset.ghostName === name && !activeExtraContent && !activeEvidenceDetail;
			activeExtraContent = null;
			activeEvidenceDetail = null;
			const nextState = ghostState[name] === 0 ? 1 : ghostState[name] === 1 ? -1 : 0;
			if (nextState === 1) Object.keys(ghostState).forEach(key => { if (key !== name && ghostState[key] === 1) ghostState[key] = 0; });
			ghostState[name] = nextState;
			lastHoveredGhost = name;
			if (nextState === 1) notedGhost = name;
			else if (notedGhost === name) notedGhost = null;
			renderEvidenceState();
			renderGhostList();
			if (!sameGhostPage) updateGhostInfo();
		}
	});
	document.addEventListener('contextmenu', event => {
		if (spread !== 12) return;
		const evidenceRow = event.target.closest('.evidence-option[data-evidence]');
		if (evidenceRow) {
			event.preventDefault();
			const name = evidenceRow.dataset.evidence;
			evidenceState[name] = evidenceState[name] === 0 ? -1 : evidenceState[name] === -1 ? 1 : 0;
			renderEvidenceState();
			renderGhostList();
			return;
		}
		const ghostButton = event.target.closest('[data-ghost]');
		if (ghostButton) {
			event.preventDefault();
			const name = ghostButton.dataset.ghost;
			const sameGhostPage = ghostInfo.dataset.ghostName === name && !activeExtraContent && !activeEvidenceDetail;
			activeExtraContent = null;
			activeEvidenceDetail = null;
			const nextState = ghostState[name] === 0 ? -1 : ghostState[name] === -1 ? 1 : 0;
			if (nextState === 1) Object.keys(ghostState).forEach(key => { if (key !== name && ghostState[key] === 1) ghostState[key] = 0; });
			ghostState[name] = nextState;
			lastHoveredGhost = name;
			if (nextState === 1) notedGhost = name;
			else if (notedGhost === name) notedGhost = null;
			renderEvidenceState();
			renderGhostList();
			if (!sameGhostPage) updateGhostInfo();
		}
	});
	initializeCasePage();
	renderSpread();
	decorateEvidenceMentions(document.body);
	new MutationObserver(() => decorateEvidenceMentions(document.body)).observe(document.body, { childList: true, subtree: true });
	positionTabs();
	window.addEventListener('resize', positionTabs);
})();
