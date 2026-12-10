// Runnable aftermath expansion. Future preparation, not a record of play.
// Called after the established finale is built; existing combat IDs stay stable.
import { addNextThreeFires } from './build_next_three_fires';
export function completeAftermath(m:any, api:any) {
  const { makeScene, prefix } = api;
  let sequence = 0;
  const b = (kind:string, data:any) => ({id:`${prefix}:after${++sequence}`,kind,...data});
  const read = (...paragraphs:string[]) => b('readAloud',{paragraphs});
  const say = (speaker:string,line:string) => b('spoken',{speaker,line});
  const note = (text:string) => b('gmNote',{text});
  const alert = (text:string) => b('gmAlert',{text});
  const stop = (text:string) => b('stop',{text});
  const card = (title:string,items:string[],open=false) => b('card',{title,items,open});
  const jump = (description:string,key:string) => b('exit',{description,targetSceneId:`${prefix}:${key}`});
  const option = (label:string,blocks:any[]) => ({id:`${prefix}:after-o${++sequence}`,label,blocks});
  const choices = (prompt:string,options:any[]) => b('choices',{prompt,options});
  const scene = (key:string) => m.scenes.find((s:any)=>s.id===`${prefix}:${key}`);
  const beforeExits = (s:any,blocks:any[]) => {
    const index=s.blocks.findIndex((x:any)=>x.kind==='exit');
    s.blocks.splice(index<0?s.blocks.length:index,0,...blocks);
  };

  const care=scene('aftermath');
  const careLogistics=care.blocks.find((x:any)=>x.kind==='card');
  care.subtitle='The danger has actually ended. Give the result room, then let players choose their next action.';
  care.blocks=[
    alert('Use only after hostilities and immediate rescue are settled. Gaelen/Jasper are gone only if play put them there. If the array is still active, its remaining pulses still resolve. Never mark a fight finished because the villains left while the working continues.'),
    note('Default route when players ask what comes next: immediate care and the relevant root reward here; Esbern at the bronze doors on the way out; through the vault to Mable and Balthazar in the den; the monastery if they choose it; departure arrangements before descending. Varon/Nora/GEAR use whichever safe pause the players choose. This is a route through the actual spaces, not a compulsory NPC conversation circuit.'),
    choices('READ THE ACTUAL RESULT — one opening',[
      option('The array was stopped',[
        read('The note beneath the floor has fallen away. Broken obsidian lies across the channels. The sap has drawn back into the root, leaving black lines in the stone.', 'Footsteps and breathing carry across the chamber. The stair to the bronze doors is clear.'),
        note('Use the final sentence only once the exit really is clear. Retain any actual obstruction or combatant; do not create a new one. Temporal combat weather from this array has ended. Aging, injuries, skooma and existing unrelated conditions remain.')
      ]),
      option('The ritual completed',[
        read('Red light runs through the split root. Dust rises from a channel, falls, and follows the same trail upward again. Five black fragments catch the light along the array.', 'The stair leads back toward the bronze doors.'),
        note('Time is corrupted across Tamriel. The repeated dust is the local evidence now; the characters do not receive an omniscient report of every province. No new blast, unavoidable injury, aging roll or collapse accompanies this scene. The known exit remains usable unless actual play changed it.')
      ])
    ]),
    stop('Hold the silence long enough for a player to speak. Then ask aloud: “What does everyone do?” Name visible wounds from the actual sheets. Let them gather people, treat someone, inspect the root, talk or leave. Do not start the companion conversations on top of their first reaction.'),
    b('list',{title:'TELL THE PLAYERS THEIR AP AWARD',items:['The troll awards 1 AP per player in either outcome. Stopping the ritual awards 1 additional AP per player. Total: 1 AP on failure, 2 AP on success. Count each award once; if the troll AP is already recorded, add only the outstanding ritual AP.']}),
    choices('A playable opening if they need one — use only the present need',[
      option('They are quiet and someone needs help',[
        note('Choose the living companion who actually needs aid and is able to speak. Acknowledge the wounds already established; invent none to manufacture this opening.'),
        say('WOUNDED COMPANION','Can someone help me to the stairs?'),
        stop('Ask who responds and how. A willing lift or escort is not a persuasion check. Preserve actual movement or carrying limits if danger remains. Use only the healing/potions the party actually has; no authored cure, automatic rest or refill is granted here.')
      ]),
      option('They are ready to move, but have not accounted for Mable',[
        say('BJORN','We need to go back for Mable. Balthazar’s still up there.'),
        stop('Address a player with Bjorn. Let them agree, ask about the route or make another plan. This is a reminder of an existing obligation, not a new test of whether Bjorn stays.'),
        jump('On the way back: Esbern at the bronze doors','esbern-reunion')
      ]),
      option('Alfonso seeks Ylva after the danger',[
        note('If she is still a werewolf without established speech, use the physical greeting only. Any transformation or action remains hers under the actual rules.'),
        read('Ylva comes alongside Alfonso. She rests her forearm against his.'),
        stop('Alfonso has the next words or gesture. Her acceptance of herself and allegiance are settled.'),
        say('YLVA — only in a speaking form','Come with me? I want to see that hall again.'),
        note('She means the vault of the first Companions they already explored. If they stop there, let Alfonso choose what to revisit. No new treasure, theological conversion, Hircine reckoning or duplicate reward is added.')
      ])
    ]),
    careLogistics,
    note('Pacing: choose conversations from what the players do. If they head out immediately, Esbern is at the bronze doors before the upper den. Varon and Nora can speak at the first safe pause; do not teleport anyone or charge an emotional scene a combat round after initiative has ended.'),
    jump('Varon: relief, first practice, and his own future','varon'),
    jump('Nora: company and the first useful research','nora'),
    jump('GEAR: the recording and the False Dragonborn route','gear-reward'),
    jump('Shutdown only: Saijah’s offered dedication','altar'),
    jump('Completion only: recover and explain the Tempo shards','fractured-time'),
    jump('At the bronze doors: the first reunion with Esbern','esbern-reunion'),
    jump('Shutdown only: the masters arrive by the inner stair','greybeards'),
    jump('Completion only, if they visit: High Hrothgar’s resistance','greybeards-completion'),
    jump('At the upper den: Mable and Balthazar','den-return'),
    jump('Everyone accounted for: prepare to descend','close')
  ];

  const varon=scene('varon');
  const formCard=varon.blocks.find((x:any)=>x.kind==='card'&&x.title.startsWith('Free Form'));
  const leave=varon.blocks.find((x:any)=>x.kind==='choices').options.find((x:any)=>x.label==='He chooses Valenwood').blocks;
  varon.subtitle='The permanent cure is already real. Let a player share the relief and his next choice.';
  varon.blocks=[
    read('Varon opens his hand and turns it over. His thumb moves behind his ear, then follows the line of his jaw. He repeats the movement.'),
    say('VARON','It still doesn’t hurt.'),
    stop('Address Saijah or Alfonso, whichever is actually beside him. Let their response set the scene. If he has ordinary new battle wounds, distinguish them openly: the old nerve pain is gone; those injuries still need treatment.'),
    choices('How he takes their response',[
      option('They are glad for him / ask how it feels',[
        read('Varon bends his wrist farther, watching the skin move over it.'),
        say('VARON','I keep waiting for it to start again.'),
        stop('Let the player answer. An offered touch or examination is their action; do not place their hand on him for them. Let this remain relief rather than using it as the opening of a lecture.')
      ]),
      option('They still want to examine whether the cure is dangerous',[
        say('VARON','You can look. Ask me before you change anything.'),
        note('A physical examination finds coherent living tissue where the old scarred seams were. No illusion hides the same damage underneath. No curse, allegiance, secret debt or Gaelen-dependent upkeep is present. Give that finding on the examination; a roll does not decide whether the cure was genuine.'),
        stop('Let the player state what they actually inspect. An invasive test or spell still needs his consent and its normal procedure. Do not reopen the parental channel as a comparison.')
      ]),
      option('They condemn him for accepting / demand he reject Gaelen',[
        say('VARON','I was hurting. He offered help. I wanted it.'),
        stop('Let the addressed player answer. Respect for his bodily choice matters. Disagreement about the ritual does not itself drive him away; coercion and treating his relief as betrayal can. No hidden loyalty roll decides the conversation.')
      ])
    ]),
    choices('First practice — only with time, safety, and his participation',[
      option('He has a safe pause and chooses to try',[
        say('VARON','He said I could learn to change it. Will you stay while I try?'),
        stop('Give the player a response. Use one Standard Magic roll against Varon’s current own Magic. This is the day’s one qualifying practice session, not a Minor-action disguise. Do not charge a new FP price or let repeated rolls farm progress.'),
        choices('The actual practice result',[
          option('Success',[
            read('One ear tip lengthens beneath Varon’s fingers. He follows its edge, draws a breath, and guides it back.'),
            say('VARON','Did you see that?'),
            stop('Let the player respond. Record one study success. Stage1 requires three successful daily sessions; this is a first glimpse, not mastered local control or a full disguise.')
          ]),
          option('Failure, other than natural20',[
            read('Varon presses two fingers to his ear, then lowers his hand.'),
            say('VARON','I’ll try again tomorrow.'),
            note('The practice session is spent. Retain prior successes and the permanent cure. The next qualifying session is another in-fiction day, not another immediate roll.')
          ]),
          option('Natural20 — harmless cosmetic mismatch',[
            read('Both ear tips sharpen to different lengths. Varon feels one, then the other.'),
            say('VARON','I meant to change one.'),
            note('Temporary harmless mismatch only. No damage, pain relapse, racial package, disguise mastery or permanence. Record the failed day’s session; let the harmless change settle without another roll tax.')
          ])
        ])
      ]),
      option('Unsafe, rushed, or he wants to wait',[
        say('VARON','Later. I want somewhere I can sit.'),
        note('Keep the practice available for the first real safe pause. Three total Minor Actions already apply and never depend on this roll succeeding.')
      ])
    ]),
    formCard,
    choices('His future — decide from the actual conversation, not a mandatory departure',[
      option('He stays with the company',[
        say('VARON','I want to stay with you.'),
        stop('Give the addressed PC time to answer. Ask what practical support they actually offer: time to learn, treatment of new wounds, company or help with obligations.'),
        say('VARON','Help me learn what I can do with this.'),
        note('Record the offered help and his decision. If asked to condemn Gaelen, he can answer: “He helped me. I’m going to remember that.” He can remain an ally with a different view; no renunciation buys retention.')
      ]),
      option('He chooses Valenwood',leave),
      option('He has not decided / rescue takes priority',[
        say('VARON','Let’s get everyone out first.'),
        note('Record OPEN. No unseen defection while the party carries wounded. Return to his decision during an actual pause; do not withhold the cure or movement benefit until he answers.')
      ])
    ]),
    jump('Return to the company','aftermath')
  ];

  const nora=scene('nora');
  const noraTruth=nora.blocks.find((x:any)=>x.kind==='card'&&x.title.startsWith('GM truth'));
  const noraWorking=nora.blocks.find((x:any)=>x.kind==='handout');
  noraWorking.text=noraWorking.text.replace(', described in PROCEDURE.', '. Maintaining it requires continued touch. Releasing the gem, losing consciousness, or using a Major for something else closes the added channel. No additional FP upkeep is charged.');
  const noraResearch=nora.blocks.find((x:any)=>x.kind==='card'&&x.title==='Concrete research tonight');
  nora.blocks=[
    read('Nora holds one of the stones at her throat between her finger and thumb. She lets it rest against her chest and turns toward Saijah.'),
    say('NORA','Could we look at what he wrote?'),
    stop('Saijah chooses whether to take out the sheet she actually holds. If she is elsewhere or unable to respond, Nora asks the present player to help her reach Saijah; do not transfer the sheet offscreen. Orion and Alfonso may join if present.'),
    choices('What she needs from the player now',[
      option('They sit with her / ask how she is',[
        say('NORA','They kept trying to hold my hand.'),
        read('She opens her palm above the stone.'),
        stop('Let the player speak, stay quiet, or offer contact. Nora does not produce an elegant conclusion about grief or demand a reply from her parents. If they ask whether she wants to try again: “I want to understand what happened first.”')
      ]),
      option('They need to move or cannot study yet',[
        say('NORA','Please keep it safe. Will you look at it with me when we stop?'),
        stop('Hear the actual promise and record it. Do not turn an urgent evacuation into abandonment, force a new contact, or require a trip to Winterhold before notes can be kept.')
      ]),
      option('They tell her to forget it or stop caring about Gaelen’s help',[
        say('NORA','I’m keeping what he gave me. I want to understand it.'),
        stop('Give the player the floor. Nora can accept help from both Gaelen and her friends without joining him or agreeing to his ritual. Do not resolve her whole grief arc in this reply.')
      ])
    ]),
    b('readAloud',{tag:'GM REMINDER — give when the working enters the conversation',paragraphs:['You have contacted the Augur through a crystal. His mind remained in the College’s stone when the crystal was removed. You still have that possible source of help.']}),
    say('NORA','Could we ask him about this?'),
    choices('The useful next step',[
      option('They contact the Augur with an available crystal',[
        note('Use the actual crystal and remaining availability. Do not restore a spent use or treat the crystal as his soul-vessel. Settle an unknown resource openly before expenditure.'),
        say('AUGUR','Let me see the working. Tell me what happened when she spoke to them.'),
        stop('The players give their account: attempted handclasp, repeated sound, deterioration and closure. Do not replay an image above Nora’s hands to illustrate their description.'),
        say('AUGUR','Show me where he closed the connection.'),
        stop('Let a player identify or ask about the fifth operation. The complete working below gives them the actual material to discuss. If nobody can parse the mark, he can point to the closure figure on the sheet; there is no correct-question gate.'),
        say('AUGUR','That is the part to keep separate from her protection. Study it before you open anything again.'),
        note('This supplies a concrete analysis task, not a castable new spell. His assistance does not replace Nora’s work or require the parents to answer again.')
      ]),
      option('The crystal is unavailable / they begin with their own notes',[
        say('NORA','Tell me what you saw. I want to write it beside his drawings.'),
        stop('Let each participating player contribute an observed detail or a question. Record what they actually say. Use the five-operation card below as the worksheet; this is real evidence preservation, not an invented daily progress currency.')
      ])
    ]),
    noraWorking,
    b('handout',{title:'Notes beside the working — begin without reopening it',text:'IDENTITY: record which two stones were used and their existing attachment to Nora.\n\nOBSERVATION: describe the attempted gestures and sounds as seen. Keep gaps and repetitions; do not fill them with guessed words.\n\nTRANSLATION: mark where a gesture became a visible outline, where it appeared out of place, and where parts faded. These are errors to preserve in the record.\n\nCLOSURE: identify the added communication channel and the existing protection separately. The design must close the added channel when the response weakens or caster control is lost.\n\nNEXT QUESTION FOR THE AUGUR: how can the translated manifestation be bounded and closed without disturbing the existing bond? This asks for understanding and safer control; it does not assume that spent souls can be restored.'}),
    choices('If they examine the bond / ask the Augur about his own survival',[
      option('An available examination establishes the relationship',[
        b('readAloud',{tag:'GM FINDING — disclose on examination, no roll or extra contact required',paragraphs:['The protection attached to Nora and the attempted replies draw on the same finite remainder. Closing the added communication leaves the protection intact. Each attempted answer spends a remainder that does not replenish. What has already been spent cannot be restored.']}),
        note('This is a present finding, not something every PC secretly knew before the reveal. No invented battery percentage, remaining revival count or diagnostic test that consumes her parents.')
      ]),
      option('They ask the contacted Augur why he is different',[
        say('AUGUR','My soul remained here. What they have spent is gone.'),
        stop('Let the players and Nora respond. He can explain that his mind continues through the College’s stone and the crystal lets them speak to him. Her parents left that cycle. No soul rescue, hidden backup, transfer to a new vessel or complete parental goodbye is possible.'),
        say('NORA','Then help me understand what’s left.'),
        note('A request for help now, not final acceptance or a completed conjuration arc. Her next research can happen with the living.')
      ])
    ]),
    noraResearch,noraTruth,
    stop('End on the actual offer of company or next work. Record who keeps the sheet, what they observed, the question they chose, and whether the Augur was contacted. No mastery, original-spell unlock, healing refill or parental response occurs merely by finishing this page.'),
    jump('Return to the company','aftermath')
  ];

  const gear=scene('gear-reward');
  const ritual=gear.blocks.find((x:any)=>x.kind==='handout');
  const dissonance=gear.blocks.find((x:any)=>x.kind==='card'&&x.title.startsWith('Soul Dissonance'));
  gear.blocks=[
    alert('BOTH OUTCOMES: the Augur recorded and scanned the working. GEAR’s loyalty is already settled. No two-scan/sample gate, retroactive FP charge or new recruitment roll.'),
    read('GEAR turns his lenses toward the company.'),
    say('GEAR','The Augur recorded the working. We have the data. With more study, the Augur and I can use it to make a ritual for the soul.'),
    b('readAloud',{tag:'GM — give the practical meaning now',paragraphs:['The False Dragonborn route is now open. GEAR and the Augur have the foundational recording. They need a little more data and synthesis to make a working procedure; Mehrunes’ Razor and the other requirements are still needed. The Mysterium Xarxes offers another route to obtaining the ritual.']}),
    stop('Let the players respond. Neither path is chosen for them. Studying a recorded procedure does not require leaving the active array intact, and no failure outcome deletes the recording.'),
    choices('Their next practical question',[
      option('Can we do it now? / what do we still need?',[
        say('GEAR','The recording is a beginning. We still have to make the procedure work.'),
        note('Give the full requirements and costs from the handout below now. The particular extra data/synthesis sequence remains future design, not an invented fetch list. They may commit to research tonight; they cannot perform an unspecified, uncosted transformation tonight.')
      ]),
      option('They want to pursue it with him',[
        stop('Ask which actual evidence or material they entrust to him and who will join the next study with the Augur. Record that decision. He does not demand another loyalty payment, permanent ownership of the Razor, or an extra offscreen artifact.')
      ]),
      option('They decline or postpone the transformation',[
        note('The route remains open and the records remain. GEAR’s agreement with Davinia was already made; declining to transform is not abandoning the promise to help investigate his makers. Keep those distinct.')
      ])
    ]),ritual,dissonance,
    jump('Return to the company','aftermath')
  ];

  // Make the success-only relic choice informed, not a hidden-benefit lottery.
  const altar=scene('altar');
  const dedication=altar.blocks.findIndex((x:any)=>x.kind==='choices');
  altar.blocks.splice(dedication,0,b('list',{title:'EXPLAIN THE TWO OFFERED EFFECTS BEFORE SAIJAH CHOOSES',items:[
    'Talon — The Raptor’s Stoop: Spirit of the Hawk’s bonus movement can end on an enemy as an attack, once per own turn. Roll your own Agility; base6 physical damage before applicable bonuses and DR. Your normal Major and Minor remain. No FP beyond that movement’s usual cost. This is not a bonus to the next bowshot.',
    'Feather — Kyne’s Vantage: use Spirit of the Hawk to reposition to high ground; your next attack has Advantage. Existing Advantage does not add more dice.',
    'Dedicate one relic for one effect. You may decline and retain both blank relics. This offer requires actual shutdown, an ended fight, and no Talon trade to Hircine.'
  ]}));

  const masters=scene('greybeards');
  const responses=masters.blocks.find((x:any)=>x.kind==='choices');
  responses.options.find((x:any)=>x.label.startsWith('Tell them')).blocks.push(
    read('Arngeir turns toward you.'),
    say('ARNGEIR','What did you find?'),
    stop('Let them choose the extent of disclosure. He learns only what they tell or show him. Their archaeological finds are not confiscated; his inner-stair arrival did not reveal the secret door.')
  );
  responses.options.find((x:any)=>x.label.startsWith('They decline')).blocks.unshift(say('ARNGEIR','You may return.'));
  responses.options.find((x:any)=>x.label.startsWith('Challenge')).blocks.push(
    stop('Hear the particular accusation before answering. Do not treat their anger as an insult check or rescind earned access.'),
    say('ARNGEIR','Our Voices held the summit. We could not leave it.'),
    note('The original Gate3 design establishes their ongoing defense by Voice. He is explaining the division of effort, not claiming they secretly fought beside the party or appointing himself their judge. Keep his doctrine and their disagreement intact.')
  );
  responses.options.find((x:any)=>x.label.startsWith('Accept')).blocks.push(
    say('ARNGEIR','Bring the wounded up when you are ready.'),
    note('Sanctuary and scholarship remain ongoing access, not a free rest that already happened. Use actual rest rules only if they stay. Word Wall knowledge is a research resource, not instant Shouts, Dragonborn detection or the summit reveal.')
  );
  beforeExits(masters,[jump('If they have not yet met him on the way out: Esbern at the bronze doors','esbern-reunion'),jump('Collect the casket and mare before leaving','den-return')]);

  const resistant=scene('greybeards-completion');
  beforeExits(resistant,[
    choices('If they press the implication of the Voice',[
      option('Why can you resist this when others cannot?',[
        say('ARNGEIR','The Voice shapes the world. We are holding it to its shape here.'),
        stop('Let them observe the measured turns of speech and settling dust already described. This is reality manipulation, not a ward that merely keeps debris off the roof. Local resistance does not undo the global consequence.')
      ]),
      option('Can you do the same for the rest of Tamriel?',[
        say('ARNGEIR','We are holding this mountain. The disturbance reaches beyond us.'),
        note('No newly guaranteed cure, global dome or mobile protection is promised. They remain the people equipped to resist a Tower’s fall. The party can bring observations and ask for study without receiving an instant solution.')
      ]),
      option('The party blames them or asks them to come down and fight',[
        say('ARNGEIR','If we go, our work here stops.'),
        stop('Hear the player’s answer. No doctrinal scolding, punishment roll, forced apology or evacuation follows. He remains at High Hrothgar.')
      ])
    ]),jump('Collect the casket and mare','den-return'),jump('Ready for the descent','close')
  ]);

  m.scenes.push(makeScene('esbern-reunion','09B — At the bronze doors: Esbern','First physical reunion on the way out; hear the report before planning the road.',[
    note('Use once when the party actually reaches him at the bronze doors, before returning through the vault to the den. If play moved him, stage this at his real position. He did not witness the fight. Skip already-played questions instead of repeating them at departure.'),
    read('Esbern straightens beside the bronze doors. His notes are open in one hand. He looks past the first person through, counting the others.'),
    say('ESBERN','Who needs help?'),
    stop('Name actual missing, wounded or carried people. Let the players answer and use their available help. He can offer an arm or help carry notes and ordinary gear; he has no newly granted healing power or supply stock.'),
    choices('The ritual result he actually encounters',[
      option('They reached him before the active ritual finished',[
        say('ESBERN','The note’s still going. Is anyone down there?'),
        stop('Let them account for anyone left behind. Keep the existing remaining pulses, real turns, pursuit and rescues. Reaching the doors does not stop the working or grant a rest. If an ally is still attacking the array, resolve their actual last action before the pulse.'),
        note('When the final pulse comes, use the outside-the-undercroft completion description. Do not delay this first reunion until after completion or give Esbern his prepared post-pulse hour before the pulse has happened.'),
        jump('Keep the live clock at its actual remainder','combat')
      ]),
      option('The array was stopped',[
        say('ESBERN','The note stopped. Was that you?'),
        stop('Let them tell him what they did and what happened to Gaelen and Jasper. Do not have him congratulate a death or capture he has not heard about.'),
        say('ESBERN','Tell me while we get them up the stairs.'),
        note('Use his last line only if the party is moving. If they choose to sit, he stays with the report. Conversation does not move a PC or grant a completed rescue.')
      ]),
      option('The ritual completed',[
        say('ESBERN','How long were you in there?'),
        stop('Let the party answer before his interval. Compare their actual experience with his; do not tell a player their account is false.'),
        say('ESBERN','An hour passed here after that last note. I thought I heard you on the stairs.'),
        note('One hour is the prepared interval AFTER the final pulse, in addition to his earlier wait. If the party actually spent that long, do not force this into a discrepancy. Nobody passed the doors before this reunion; he reports an uncertain sound, not proof of duplicates or a new enemy. His experienced time grants no party rest, healing, aging roll or resource reset.'),
        say('ESBERN','What happened below?'),
        stop('Give them room to report the loss, compare time, show a shard, disagree or remain quiet. He cannot already diagnose all Tamriel from his notes.')
      ])
    ]),
    choices('How he takes their account',[
      option('They describe Varon’s cure and Nora’s contact',[
        say('ESBERN','Were you able to keep his notes?'),
        stop('They choose what to show. Saijah holds Nora’s sheet unless play changed that; the Augur/GEAR recording is separate. Esbern is a scholar who can preserve an account, not a substitute Augur who solves the parents or invents spell creation.')
      ]),
      option('They report the completed ritual and ask what it means',[
        say('ESBERN','We need to compare what happened here with what people experienced below.'),
        note('A concrete investigation direction, not an offscreen survey or certainty about distant casualties. The later Ivarstead discrepancies can supply that comparison if encountered.')
      ]),
      option('They cannot discuss it yet',[
        say('ESBERN','All right. We can talk when you’re ready.'),
        note('No immediate mission lecture or compulsory debrief. Offer practical help and let grief, treatment or silence take priority.')
      ])
    ]),
    jump('Through the vault and up to Mable and Balthazar','den-return'),
    jump('A safe pause with the company','aftermath'),jump('Their next destination, when ready','close')
  ],'conversation'));

  m.scenes.push(makeScene('den-return','09C — The upper den: Mable and Balthazar','Recover the people and belongings they promised to bring home.',[
    note('Run on actual return to the den. The known route is the bronze doors, the vault stairs and the opened threshold beneath this den. Do not make the exit require a fresh password or forget a companion because they were elsewhere on a previous page. If a live danger remains, resolve that before this safe-pause version.'),
    read('Wind blows across the cave mouth. Balthazar lifts her head as you reach the den. Beside her is the ice casket. Mable’s name and the hoofprint are worked into its lid; the wool blanket shows beneath the ice.'),
    note('This is the established preserved casket, not a surprise rot or melting trap. If actual play changed its condition or location, describe that real state. No new elapsed-time roll destroys Mable’s remains offscreen.'),
    read('Bjorn goes to the casket and lays his palm against the lid.'),
    say('BJORN','Will it hold for the way down?'),
    stop('Address Ismara’s player if she is present; otherwise the player actually checking the preservation. Give them the established condition and let them decide what to do. No new retroactive maintenance FP or invented duration is charged for the casket. Any chosen fresh spell uses its actual rule.'),
    choices('What the company offers',[
      option('They check, secure or help carry the casket',[
        say('BJORN','Thank you. Take that side, if you can.'),
        stop('The players choose who takes the weight and how they secure it with the existing transport. Accessible, unopposed recovery is not a compulsory Might roll. If they propose an impossible load, explain the physical limit before calling a roll or spending resources.'),
        say('MILA','I can take the rope.'),
        note('She means Balthazar’s lead, which she handled before. Accepting her help does not appoint her an unaccompanied scout or guard. Let a player choose how the party travels together.')
      ]),
      option('They ask Bjorn where he wants to take her',[
        say('BJORN','Home. To the marsh. We said we’d take her home.'),
        stop('Let the party work out how Morthal fits their real journey. He can accept a concrete safe plan and help; no new ultimatum or threat to abandon Mila is imposed. Do not complete the burial here unless they actually choose a new place with him.')
      ]),
      option('They need to postpone the long journey to Morthal',[
        say('BJORN','Tell me where we’re taking her first.'),
        stop('Hear a practical destination and preservation/transport plan. Keep the burial owed and the remains with the company unless they deliberately arrange something else. Another vague “eventually” is a reason to keep talking, not an automatic failed loyalty check.')
      ]),
      option('They want to leave the remains behind',[
        read('Bjorn keeps his hand on the lid.'),
        say('BJORN','I’m taking her with me.'),
        stop('Resolve their actual practical choices. Do not erase the remains, teleport him to Morthal, or declare a forced split without hearing them. This restates the promise they already made.')
      ])
    ]),
    choices('If Mila seeks a player while they prepare',[
      option('She asks Alfonso about staying together',[
        say('MILA','We’re all going down together?'),
        stop('Alfonso’s player answers. She has a16-year-old body and the limited life experience already established; do not revert her to an unarmored infant or resolve her fear of skooma with a narration of instant forgiveness.')
      ]),
      option('Saijah apologizes or tries to reconnect',[
        read('Mila looks at Saijah’s face, then at her satchel.'),
        say('MILA','Are you going to drink it again?'),
        stop('Let Saijah answer. Mila hears a concrete answer without being forced to trust it immediately. If Saijah offers space, Mila can accept it; if she offers company, ask what Mila agrees to. No hug or reconciliation is scripted for either character.')
      ])
    ]),
    stop('Account for everyone physically present, the casket, Balthazar, the papers and any collected rewards. Ask who needs an escort and who is leading. Their actual arrangement carries into the descent.'),
    jump('Optional first safe pause: Varon’s practice','varon'),jump('Optional first safe pause: Nora’s notes','nora'),
    jump('Success: meet the masters if that has not happened','greybeards'),
    jump('Completion, if they choose the monastery: active resistance','greybeards-completion'),
    jump('Ready to leave the mountain’s upper approach','close')
  ],'conversation'));

  const close=scene('close');
  const context=close.blocks.filter((x:any)=>x.kind==='card');
  const save=close.blocks.find((x:any)=>x.kind==='list');
  close.title='16 — Before the descent: what they are carrying forward';
  close.subtitle='Their next destination and present arrangements. The session does not end here automatically.';
  close.blocks=[
    note('Run when the company actually prepares to leave the upper mountain, after their chosen care and collection. If they stay at High Hrothgar, hear that decision instead. Esbern’s first reunion belongs at the bronze doors (09B); do not replay its report or elapsed hour here.'),
    read('Esbern gathers his notes and tightens the strap around them.'),
    say('ESBERN','Where are we going when we reach the foot of the mountain?'),
    stop('The players answer. They can prioritize burial, rest, urgent obligations, research or the Dragonstone. This page establishes their intention; it does not walk them to Ivarstead or end the session.'),
    say('ESBERN','I still need the Dragonstone. Without that map, I’m guessing at graves.'),
    choices('Their answer to the continuing objective',[
      option('They intend to go to Bleak Falls',[
        say('ESBERN','Bring back the stone. I’ll work from that.'),
        note('Record their intention, not an adventure already completed. No invented deadline or loss of the Dragonstone is attached. Supplies, burial and care remain practical matters for their route.')
      ]),
      option('They have another urgent destination first',[
        say('ESBERN','All right. Keep the stone in mind.'),
        stop('Let them name the urgency and make the plan. The Dragonstone remains a story objective. Do not introduce an unresearched new courier or force a second choice gate on this page.')
      ]),
      option('They are not ready to decide',[
        say('ESBERN','Then let’s get everyone somewhere they can rest.'),
        note('They choose where. This is an invitation to a practical next step, not an automatic long rest or compulsory inn stay.')
      ])
    ]),
    ...context,
    b('list',{title:'BEFORE THE DESCENT — ASK AND RECORD',items:[
      'Who travels beside whom? Who leads Balthazar, carries or secures Mable’s casket, and helps anyone injured? Use their actual chosen arrangement.',
      'Who holds Nora’s working and the observations? Who carries each collected Tempo shard on completion? Was Saijah’s dedication actually chosen on success?',
      'Varon’s cure and3 total Minors persist. Record Stage0/practice and stay/leave/open. Keep an unresolved farewell for an actual safe pause; do not remove him invisibly.',
      'Restore the exact resources and outstanding conditions as they are, with troll1 AP plus shutdown1 AP counted once. An end to initiative is not a rest.'
    ]}),
    save,
    alert('PREPARATION HANDOFF, NOT AN IN-FICTION ENDING: the descent and individual introspection moments are the next writing pass. The GM specifically permits narrated PC feelings for that descent sequence only. No character’s feelings, actions or conclusion are prescribed by this aftermath. Do not read this production note to the players.'),
    jump('Return to a companion or practical need','aftermath'),jump('Recover the casket and mare if still outstanding','den-return'),
    b('exit',{description:'Continue into the descent when its next prepared sequence is ready. If play stops here voluntarily, save the actual state without granting a rest.'})
  ];

  // Each existing physical outcome points into a complete aftermath, never an
  // automatic departure. Remove stale reunion text from the reward branch.
  const completion=scene('completion');
  const rootOpening=completion.blocks.find((x:any)=>x.kind==='readAloud');
  completion.blocks[completion.blocks.indexOf(rootOpening)]=choices('Read from the party’s actual location at the final pulse',[
    option('They can still see the array', [rootOpening]),
    option('They withdrew and are outside the undercroft', [
      read('The note from below climbs and holds. Dust rises from the stair, falls, and rises along the same path again.'),
      note('The Tower is corrupted just as on the inside branch. Do not show unseen events at the root or give Gaelen a protected departure across a room the party has already left. His actual fate still stands.')
    ])
  ]);
  const rootAfter=completion.blocks.find((x:any)=>x.kind==='readAloud'&&x.paragraphs?.[0]?.startsWith('The white light'));
  completion.blocks[completion.blocks.indexOf(rootAfter)]=choices('If the root remains in sight',[
    option('They are still in the chamber',[rootAfter]),
    option('They are elsewhere',[note('Omit the unseen root detail. Use the repeated dust and their real surroundings. Proceed with the same completed outcome and actual extraction.')])
  ]);
  const fracture=scene('fractured-time');
  const travel=fracture.blocks.find((x:any)=>x.kind==='choices'&&x.prompt==='What the party actually does');
  travel.options[0].blocks=[jump('First reunion at the bronze doors','esbern-reunion')];
  travel.options[1].blocks=[jump('Mable and Balthazar in the upper den','den-return')];
  beforeExits(scene('shutdown'),[jump('At the bronze doors, when they actually leave','esbern-reunion')]);
  beforeExits(scene('completion'),[jump('At the bronze doors, when they actually leave','esbern-reunion')]);
  const order=['address','pickup','combat','jasper','needles','rules','gaelen','bjorn-turn','mila-turn','ylva-turn','shutdown','completion','fractured-time','withdrawal','aftermath','varon','nora','hircine','altar','gear-reward','esbern-reunion','den-return','greybeards','greybeards-completion','close'];
  m.scenes.sort((a:any,c:any)=>order.indexOf(a.id.slice(prefix.length+1))-order.indexOf(c.id.slice(prefix.length+1)));
  addNextThreeFires(m,{makeScene,prefix});
}
