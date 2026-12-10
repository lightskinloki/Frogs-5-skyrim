// Forward preparation: delivery of the Rising Tides gate, not played history.
// Delivery details are new; destinations and stakes come from the campaign roadmap.
export function addNextThreeFires(m:any, api:any) {
  const {makeScene,prefix}=api;
  let sequence=0;
  const b=(kind:string,data:any)=>({id:`${prefix}:gate${++sequence}`,kind,...data});
  const read=(...paragraphs:string[])=>b('readAloud',{paragraphs});
  const say=(speaker:string,line:string)=>b('spoken',{speaker,line});
  const note=(text:string)=>b('gmNote',{text});
  const stop=(text:string)=>b('stop',{text});
  const card=(title:string,items:string[])=>b('card',{title,items,open:false});
  const jump=(description:string,key:string)=>b('exit',{description,targetSceneId:`${prefix}:${key}`});
  const option=(label:string,blocks:any[])=>({id:`${prefix}:gate-o${++sequence}`,label,blocks});
  const choices=(prompt:string,options:any[])=>b('choices',{prompt,options});
  const handout=(title:string,text:string)=>b('handout',{title,text});

  const close=m.scenes.find((s:any)=>s.id===`${prefix}:close`);
  const unlinked=close.blocks.find((x:any)=>x.kind==='exit'&&!x.targetSceneId);
  if(unlinked){
    unlinked.targetSceneId=`${prefix}:three-fires`;
    unlinked.description='After playing the descent: the next Three Fires at the first road stop';
  }
  const stale=close.blocks.find((x:any)=>x.kind==='gmAlert'&&x.text.startsWith('PREPARATION HANDOFF'));
  if(stale) stale.text='DESCENT HANDOFF: individual introspection remains a separate writing pass. The GM permits narrated PC feelings for that descent sequence only. Scene17 supplies the choice gate AFTER the party actually descends; its link does not narrate the journey, grant a rest, or require arriving at an intact inn. If tonight stops before that, preserve their actual position.';

  m.scenes.push(makeScene('three-fires','17 — At the foot: three messages','Deliver every essential hook openly before asking for a destination.',[
    note('WHEN: after the actual descent, at the first road stop near Ivarstead. The party left their crystal cart in the stable; let them deal with its actual condition and the surviving townspeople before a road decision. Chapter26 leaves the inn barricaded and its residents endangered, not a functioning safe tavern. Do not restore the town, revive residents, or pronounce unseen deaths to stage this scene. If they bypass the village, meet the courier at their next real road stop. If they remain at High Hrothgar, defer delivery until actual contact with a messenger.'),
    note('NEW DELIVERY PREP: one ordinary travelling courier, Nord, carries two circulated appeals and a sealed letter for Davinia. The appeals are road-post notices meant to reach armed help and mages, not letters whose senders somehow knew the party was in a secret vault. The personal letter was routed toward the Lanterns’ last reported road, Ivarstead. The courier has stayed below the mountain and knows nothing of the ritual, its outcome, or the vault. Play the meeting as a road encounter, not three messengers materializing together.'),
    read('A courier lowers a leather satchel onto the ground and pulls out a bundle of folded papers. Two sheets have been copied in several hands. A third is sealed, with Davinia’s name across the front.'),
    say('COURIER — Nord','Are you the Obsidian Lanterns? I have a letter for Davinia. And these are going to anyone who can help.'),
    stop('Let a player answer and choose whether to take the papers. No delivery fee, recognition roll, arrest, or forced disclosure of Esbern. If they conceal their identity, the public appeals are still offered; the personal letter can be delivered privately after the addressee identifies herself. Do not open or confiscate a PC’s letter for them.'),
    read('The courier opens the first copied sheet.'),
    say('COURIER — Nord','Markarth is asking for fighters. An army of dead men is coming against the city. The gate watch says they need help holding the approach.'),
    handout('READ ALOUD — circulated appeal from Markarth’s gate watch','To those who can carry arms: Markarth needs help. Armed dead are advancing against the city. Bring fighters, healers, and supplies to the gates. Ask for the watch officer and report what you have seen on the roads. The gates were held when this dispatch left us.'),
    stop('Pause for the players’ first reaction. The concrete job is to reach Markarth and help defend the city. The report establishes an active siege threat, not a city already lost. No check is required to receive the location, danger, or request.'),
    read('The second sheet has the College of Winterhold written across its heading.'),
    say('COURIER — Nord','This one asks for mages. The College is restricting entry. They’re having disturbances around the Eye of Magnus, and someone inside is asking for outside help.'),
    handout('READ ALOUD — an apprentice’s copied appeal','To mages who can reach Winterhold: please come to the College. Entry is being restricted. Ancano is interfering, and the disturbances around the Eye of Magnus are getting worse. We need someone from outside to find what is happening. Come to the College bridge and ask to speak with the mages inside. Send help before the restrictions become a complete closure. — An apprentice of the College of Winterhold'),
    stop('Give Nora’s companions and the players room to respond. This is evidence of a crisis to investigate. The apprentice does not know Sildonia’s identity, her Seed, or the hidden plan; do not read those secrets aloud. Ancano’s interference and the Dawn infiltration are distinct, not a newly invented alliance.'),
    choices('The personal letter — preserve the recipient’s control',[
      option('Davinia / her current controller accepts and opens it',[
        read('The letter is signed Valerius Caelus.'),
        handout('FOR DAVINIA’S PLAYER — Valerius’s summons','Davinia,\n\nYou will be at the Blue Palace, in Solitude, by the eighth of Sun’s Height. Bring Orion. We have matters to settle before my coronation.\n\nValerius Caelus'),
        stop('Give this text privately if the player wants privacy. She chooses what to share and how to answer. This repeats the existing preparation’s date; it does not establish how many days remain or claim that every prior audience line was spoken at the table. Do not tell the rest of the party the letter’s contents against her decision.')
      ]),
      option('They refuse it / the recipient keeps it sealed',[
        say('COURIER — Nord','It’s from Valerius Caelus. For Davinia, at the Blue Palace in Solitude.'),
        stop('That spoken delivery instruction supplies the destination and sender without forcing the seal or revealing private terms. The unopened letter remains available. Refusal neither accepts his terms nor triggers instant punishment. If they decline possession altogether, record that rather than putting it in a satchel invisibly.')
      ])
    ]),
    note('Say this plainly if the private letter remains private: “The third lead is Valerius calling Davinia to Solitude. Its terms are hers to disclose.” All three destinations are now available to the table without forcing private information into public speech.'),
    choices('If they question the courier',[
      option('How did you find us? / did you climb?',[
        say('COURIER — Nord','I was sent toward Ivarstead. I’ve stayed below the mountain.'),
        note('A normal route inquiry, not supernatural tracking. No knowledge of the secret door, exact party positions, private conversations, or current ritual result.')
      ]),
      option('How fresh is this? / who is responsible?',[
        say('COURIER — Nord','I carried the papers. I haven’t seen either place myself.'),
        note('Distinguish dispatch from eyewitness. No invented casualty figures, exact army strength, travel-day deadline, or hidden villain’s name. The date on Valerius’s letter is the established eighth of Sun’s Height; compare it to the actual campaign calendar, not today’s real date. If time broke, dates and transit intervals warrant verification; they do not make the threats disappear.')
      ]),
      option('Can you carry a reply?',[
        say('COURIER — Nord','Write the name and where it needs to go.'),
        stop('Let them compose the actual reply and choose its recipient. Carrying a letter grants no guaranteed immediate arrival, audience, truce, reinforcements or resolution of a distant crisis. Record what is sent; no invented fee gates tonight’s decision.')
      ])
    ]),
    card('GM TRUTH — what is behind these reports, not information the courier possesses',[
      'MARKARTH: Otar the Mad’s draugr siege; the Namira coven gives Alfonso a separate personal lead in the Reach. The dispatch neither identifies Otar nor exposes the coven. Discover those through the selected adventure.',
      'WINTERHOLD: Sildonia the Chanter is a covert visiting researcher, targeting the Eye with the Seed of Unraveling. Ancano’s separate Thalmor interference supplies cover. Do not announce her identity, give the Eye to the party, or assert the College is already in the Deadlands.',
      'SOLITUDE: Valerius wants the Caelus claim and political control, with the Jagged Crown part of his ambitions. He does not learn the Crown’s Namira nature through this letter. His actual prior audience and what Ismara disclosed remain whatever play established. No new enthrallment of Elisif or completed coronation is declared here.',
      'These arrivals activate the next planned Rising Tides gate; they are authored future preparation, not proof the events happened before the current fight. Mountain success/failure does not silently resolve these independent threats.'
    ]),
    jump('All three messages delivered: the fourth road and the choice','next-road')
  ],'conversation'));

  m.scenes.push(makeScene('next-road','18 — Three Fires, and the Dragonstone','Let them make an informed next-road choice. Save their answer, not an unplayed adventure.',[
    note('Run after the three reports, once immediate shelter, wounds, residents and transport have been addressed. Do not bury the decision under unrelated NPC scenes. All three hooks were delivered in17; repeat their gist freely if distracted play interrupted them. If Esbern is still concealed, deliver his line privately to a present PC rather than making him expose himself to the courier.'),
    read('The two appeals lie beside the map. Markarth is west. Winterhold is on the northern coast. Solitude lies farther to the northwest.'),
    say('ESBERN','I still need the Dragonstone from Bleak Falls Barrow. Bring it back, and I can start mapping the dragon graves.'),
    b('readAloud',{tag:'GM — state the available choice plainly',paragraphs:[
      'You have three new calls for help: the siege at Markarth, the trouble at the College, and Valerius’s summons to Solitude. Bleak Falls Barrow is still available as a fourth road, to recover the Dragonstone for Esbern.',
      'You can also answer a letter, make arrangements for Mable, seek shelter, or propose another plan. What do you want to do next?'
    ]}),
    stop('Hear each player. Their current resources, wounds, Mable’s burial, Varon’s actual decision, and promises to Nora remain part of the plan. Esbern’s commission is continuing, not a new expiry timer. Do not force a four-button vote or settle a divided group for them.'),
    choices('The road they actually choose',[
      option('Markarth — The Siege of the Reach',[
        b('readAloud',{tag:'GM — confirm the practical objective',paragraphs:['Your next destination is Markarth. The appeal asks you to reach the gates, contact the watch officer, and help hold the city against the dead.']}),
        stop('Ask who prepares the route, what reply they send, and how they handle supplies, the casket and their companions. Record MARKARTH. End tonight on that real commitment; this gate does not contain the siege adventure or narrate an automatic safe arrival.')
      ]),
      option('Winterhold — The Silent Academy',[
        b('readAloud',{tag:'GM — confirm the practical objective',paragraphs:['Your next destination is the College of Winterhold. The appeal asks you to reach the bridge, make contact, and investigate what is happening around the Eye of Magnus.']}),
        stop('Let them choose whom to contact, whether to use the Augur if available, and what evidence or preparations to bring. Nora may participate; neither her mastery nor accepting the appeal solves the crisis. Record WINTERHOLD, and any actual remote contact separately. No forced seizure of the Eye or revelation of the infiltrator.')
      ]),
      option('Solitude — The Blood of a Prince',[
        b('readAloud',{tag:'GM — confirm the practical objective',paragraphs:['Your next destination is Solitude. The summons points to the Blue Palace. You decide whether you are answering it, investigating it, or approaching on your own terms.']}),
        stop('Ask Davinia’s current controller and Orion what they disclose and intend. Record SOLITUDE and their plan. Agreement to travel is not consent to enthrallment, marriage, surrender of a Crown, or a Vampire Lord transformation. Check the eighth of Sun’s Height against the actual calendar; invent no replacement ultimatum or instant punishment.')
      ]),
      option('Bleak Falls — the continuing Dragonstone commission',[
        say('ESBERN','Bring me the stone. Keep it whole.'),
        stop('Record BLEAK FALLS and the route toward Riverwood/barrow. Preserve Esbern’s actual escort or staying arrangement. There is no new automatic theft, expiry, despair/death, or main-quest cancellation for taking another road first. The new crises remain live; choosing the stone is not secretly choosing to lose it.')
      ]),
      option('Rest, burial, replies, split plans, or another destination',[
        stop('Ask for the actual first destination and practical arrangements. Record the choice in their words. The appeals remain known. A pause to care for someone is not an automatic ignored-fire catastrophe; a split party is not teleported between cities. Prepare the actual journeys and any allies they contact.'),
        note('If they ask whether Krusp can help: a real message/request can be sent. Do not grant instant acceptance or invent a new report about Danica’s condition. Their existing contact, location and injuries must be preserved. The GM’s offscreen assignment is separate from information the Lanterns receive.')
      ])
    ]),
    card('GM ONLY — consequence handoff',[
      'This is the next triage gate: party chooses; Krusp’s actual available team can take another; an unattended crisis can escalate. Record assignments before advancing them. Do not read the hidden matrix or promise the players every city survives until they get there.',
      'Roadmap outcomes to prepare, not already-played news: unattended Markarth can fall and its silver mines be seized; the College infiltration can corrupt the Eye and advance the Unmaking; Valerius can consolidate control of Solitude. No casualty, enthrallment, injury or city fall is applied just for selecting a button.',
      'Krusp’s roadmap intervention costs are source planning, not a completed event: Reach defense breaks his sword; College intervention blinds Celestine; the Solitude investigation reveals the vampire court and repels him. Reconcile his actual roster and prior attrition before using any cost. Never retroactively move the True Wardens out of an established job.',
      'If Bleak Falls is chosen as the fourth road, do not pretend it extinguishes one of the three new fires. Record which new crisis receives available outside aid and which remain unattended, then prepare their escalation deliberately. Do not fabricate a fresh precise deadline tonight.',
      'Real-world weeks do not advance fictional weeks. If the Tower ritual completed, time is uneven: use actual observed/report intervals and keep each faction’s goals distinct. A letter’s uncertainty invites verification, not a retroactive automatic loss.'
    ]),
    b('list',{title:'SAVE BEFORE ENDING',items:[
      'Chosen destination, first practical stop, route and who travels together. The decision earns no new AP or automatic rest.',
      'Which reports were delivered; who holds each paper; whether Davinia opened/shared the private letter; actual replies sent and recipients.',
      'Actual ritual outcome and persistent injuries/resources; Mable’s casket and Balthazar; the crystal cart’s actual recovery; Nora’s notes and Varon’s decision.',
      'Unchosen threats remain preparation until their actual offscreen developments are resolved. Next session opens on the road/scene the players really chose.'
    ]}),
    jump('Reread a message / answer questions','three-fires'),
    b('exit',{description:'End after the actual decision and saves. Prepare the chosen adventure; no forced departure cutscene.'})
  ],'resolution'));
}
