// Expands existing aftermath beats. New performance text, not played canon.
// Called AFTER the main edition is built so existing combat block IDs stay stable.
export function addCompanionAftermath(m: any, h: any) {
  const {read,note,alert,say,stop,card,jump,choices,option,makeScene,prefix} = h;
  const get = (key: string) => m.scenes.find((s: any) => s.id === `${prefix}:${key}`);
  const when = 'AFTER IMMEDIATE DANGER. Use only surviving, conscious participants at their actual locations. If someone needs emergency care, resolve it first. On completion/retreat, stage this at the first safe pause, not beside active enemies. No loyalty rerolls, compulsory romance, resource refill or forced PC actions.';

  const bjorn = makeScene('bjorn', '09A — Bjorn: help me take her home', 'The promise after Mable’s death; his changed body and the people still beside him.', [
    alert(when),
    note('Begin with the nearby PC. If Mila is beside Bjorn, use the hands beat; otherwise he asks for that PC’s company and goes to her only when actual movement permits. Ismara is currently fronting; do not automatically call her Davinia or switch the PC’s driver.'),
    read('Bjorn sets his borrowed weapon down within reach. He opens his hands and looks at the palms. Then he looks toward the stairs.'),
    say('BJORN', 'Will you come with me? I need to go back up to Mable.'),
    stop('Give the PC the answer. Let them ask about him, offer company, collect the others or explain an immediate danger. Do not move the party upstairs yet.'),
    choices('How the PC takes it', [
      option('They agree to go with him / help with Mable', [say('BJORN', 'Thank you. We’ll need Balthazar.'), note('Account for the group and actual wounded before moving. At the upper den, run the preserved-remains beat below. This is following through on the promise, not another vote on whether he stays.')]),
      option('Someone still needs rescuing or the exit is unsafe', [say('BJORN', 'All right. Who needs carrying?'), stop('Let the player name the actual need. Use his available actions and strength normally. His agreement to help does not erase Mable or grant instant extraction.'), note('Return to his request once the rescue is safe. He is not abandoning the company or demanding that a wounded person be left behind.')]),
      option('They ask about fighting again / his younger body', [read('Bjorn turns one hand over. His fingers close, then open again.'), say('BJORN', 'I remembered how to do all of it.'), stop('Let the PC answer. He is talking about fighting, not confirming a Dragonborn identity. If asked what he wants now, use the next line.'), say('BJORN', 'I want to drive the cart again.'), note('Hear reassurance or a practical offer. Do not explain his rejuvenation, disclose his wife’s identity or turn this into a new refusal to protect the company.')]),
      option('They offer another vague promise / want to hurry past him', [say('BJORN', 'Before we leave. Please help me get her ready.'), stop('Ask for the practical arrangement: who accompanies him, who preserves the remains and who gets Balthazar? Do not make this another persuasion roll or silently resolve it off-screen.')])
    ]),
    card('When Mila is beside him — aim the question at a PC', [
      'Existing beat: Bjorn takes Mila’s hands and turns them over to examine her fingers. If they are still burned he asks the nearby PC for help; if already healed, acknowledge that care instead of recreating wounds.',
      'Use the separate Mila page for her response and the player’s participation. Do not perform a long Bjorn–Mila conversation to yourself.'
    ]),
    choices('When they actually reach the upper den', [
      option('Mable’s remains are still in the preserved container', [read('Mable’s name shows through the ice around her remains. Bjorn kneels beside the container and rests his hand against it.'), say('BJORN', 'Will it hold for the journey?'), stop('Address the player who made or is maintaining the preservation. Let them inspect it and answer. No decay surprise, new preservation cost or magical expiry is added here.'), note('They choose who carries/loads the actual container and leads Balthazar. Do not automatically narrate a PC doing it. Record the burial commitment and chosen route; the funeral itself belongs at the place they reach.')]),
      option('The party has already moved or reworked the container', [note('Describe its actual location and condition, then use Bjorn’s question there. Do not duplicate the remains or recreate an old container. If they have provided different effective preservation, honor it.')])
    ]),
    jump('Mila — the hands and her first fire spell', 'mila'), jump('Return to the company', 'aftermath')
  ], 'conversation');

  const mila = makeScene('mila', '09B — Mila: did you see?', 'Recognize what she did; let a player offer care and the next lesson.', [
    alert(when),
    note('She is physically/adolescence-aged by the mountain, with limited education and experience. Do not restore the obsolete eight-year-old/1HP template, baby-talk her, or erase her successful fire spell. Stage with Alfonso, the actual current Ismara/Davinia driver, or another PC who is present.'),
    read('Mila holds her hands out, palms upward. She bends her fingers, then looks up at you.'),
    say('MILA', 'Did you see? I made fire.'),
    stop('Give the addressed player the next words. Let them recognize her success, ask what she did, inspect her hands or offer help. She is not required to earn her place by being useful.'),
    choices('Use her actual condition', [
      option('Her fingers still have the burns from the cast', [read('The skin across her fingers is reddened where the flame caught her.'), say('MILA', 'Can you show me how to keep it off my hands?'), note('If Bjorn is already with her, he turns her hands over and asks the PC, “Can you look at these?” Then stop for the player; no NPC-only treatment scene.'), stop('Let the PC decide how to help. Use an actual healing ability, potion or practical treatment with its real cost. No automatic HP loss for superficial marks and no automatic heal because someone says something kind.')]),
      option('Her hands were already treated / the marks have healed', [say('MILA', 'Can you show me how to keep it off my hands next time?'), note('Name the actual prior treatment if known. Do not inflict the burn again or require another potion to let the conversation proceed.')])
    ]),
    choices('How she takes the player’s response', [
      option('They praise her / offer to teach', [read('Mila spreads her fingers and holds them the way she did for the spell.'), say('MILA', 'Like this?'), stop('Let the player demonstrate or explain. This is a lesson they conduct, not a conclusion the GM puts in their mouth.'), say('MILA', 'Will you practice with me when we get outside?'), note('Record the actual offer and mentor. This short exchange awards no automatic spell, rank, FP or completed downtime session. Existing recorded mentorship remains; do not reset it.')]),
      option('They are frightened for her / ask her to stop casting for now', [read('Mila lowers her hands.'), say('MILA', 'When can we try again?'), stop('Let the player offer a safer place, supervision or another task. She can be disappointed and still listen. A safety boundary does not mean they rejected her accomplishment.')]),
      option('They dismiss her or immediately turn away', [read('Mila closes her hands and looks down at them.'), say('MILA', 'Can you look later?'), note('Leave the offer available. No forced guilt, threatened expulsion, automatic departure or punishment damage. If they return later, she still has the same question.')])
    ]),
    note('If she asks about the proposed new world while Gaelen is still genuinely available, her existing questions are “Do we remember?” and “Who takes care of us?” Address the nearby PC first and hear their answer. Do not replay an already-answered question or invent a promise from Gaelen; he cannot guarantee separate selves or memories.'),
    jump('Bjorn and the promise to Mable', 'bjorn'), jump('Return to the company', 'aftermath')
  ], 'conversation');

  const ylva = makeScene('ylva', '09C — Ylva: company after the fight', 'Her acceptance of Alfonso continues through practical help and a real conversation.', [
    alert(when),
    note('Use Alfonso’s actual form. Her dakhma conversation and acceptance already happened; this is the follow-through. Her tension with Saijah remains. Do not force reconciliation, romance, a new loyalty test or the later Hircine/Alpha reckoning.'),
    choices('Their actual bodies — read one opening', [
      option('Ylva can speak normally; Alfonso is assembled', [read('Ylva comes over to Alfonso. She looks him up and down, then holds out a hand.'), say('YLVA', 'Come sit with me.'), stop('Alfonso decides whether he takes her hand or joins her. Do not narrate his movement or affection.')]),
      option('Ylva can speak normally; Alfonso is still scattered', [read('Ylva comes to the scattered obsidian and crouches beside it.'), say('YLVA', 'Do you need a hand?'), stop('Alfonso chooses how to answer or reform. Reform is his existing Minor Action if initiative still matters. Gathering pieces does not automatically heal him or perform his action.')]),
      option('She is still a wolf and speech in that form is not established', [read('The red-and-gold wolf comes to Alfonso and lowers her head beside him. She settles onto the stone and looks up at him.'), stop('Give Alfonso the next action. Use gestures and her response to his approach; do not grant a new speaking ability. The spoken branches below wait until she actually returns to a form in which she can talk. She need not transform just to complete a checklist.')])
    ]),
    choices('Once they can talk — follow what Alfonso actually brings up', [
      option('He joins her / accepts the help', [read('Ylva shifts over and pats the stone beside her.'), say('YLVA', 'There. Stay a minute.'), stop('Let Alfonso choose the topic. She wants his company. No compulsory kiss or assumption that accepting a seat is agreeing to sex.')]),
      option('He asks why she stayed / brings up Gaelen’s offer', [say('YLVA', 'I like you as you are.'), stop('Let Alfonso answer. Her acceptance is genuine. Do not cap it with a lecture on what the player should have learned.'), note('If he asks about Jorrvaskr, she can honestly say she was cast out for enjoying the beast blood; the Companions still exist. If he asks about the dakhma, use what the player remembers and her existing wolf/meat and rot/bone kinship, rather than replaying their whole reconciliation.')]),
      option('He asks about Saijah / Hircine', [say('YLVA', 'He came to speak to her. After all these years.'), stop('Give Alfonso room. She can describe the doorway encounter she witnessed, but knows neither Saijah’s unspoken thoughts nor a private divine conversation beyond what was disclosed.'), note('Hear what he offers without turning the scene into an automatic apology to Saijah. No new divine offer, blood rite, loss of wolf form or completed crisis of faith happens here.')]),
      option('He wants space / needs to help someone else', [say('YLVA', 'All right. Come find me after.'), note('She lets him go. Her acceptance remains. Use any later meeting he initiates; do not seize his body, follow him through every conversation or punish the refusal.')])
    ]), jump('Return to the company', 'aftermath')
  ], 'conversation');

  const reveal = makeScene('varon-reveal', '09D — Varon: the first change', 'Show the new freedom of form before deciding whether he stays. Cure already complete.', [
    alert(when),
    note('Use with Saijah or Alfonso present. If dead/incapacitated, postpone; no resurrection or automatic demonstration. The missed movement benefit is announced in the address/pickup: on his next legal turn use THREE TOTAL Minors, modified by actual conditions/Tempo. No new attack, teleport or automatic rescue is granted to demonstrate it.'),
    read('Varon passes a finger along the skin behind his ear. He follows it up to the rounded tip and holds it there. Then he looks toward you.'),
    say('VARON', 'Will you watch for a moment? Tell me if you see it move.'),
    stop('Give the addressed PC the floor. They may inspect, ask what he is trying, offer help, decline or ask him to wait. This is his first experiment, not the cure repeated.'),
    choices('What they do', [
      option('They watch / he makes the first attempt', [
        card('FIRST PRACTICE — execute here', [
          'Stage 0 practice: ONE Standard Magic roll against Varon’s OWN current Magic score, only after fighting. One qualifying study session per in-fiction day. Check whether today’s session has already happened before recording another.',
          'Below score: success. Equal: success with complication. Natural1: critical success, still only one practice credit, not instant mastery. Above score: failed practice, no lost prior credit or pain return. Natural20: harmless temporary cosmetic mismatch, no injury.',
          'Three successful daily sessions earn Stage1 local control. This experiment is at most the first success. It does not grant full disguises, voice copying, racial abilities, new stats, healing, extra limbs or a new body-size envelope.'
        ]),
        choices('Read only the rolled result', [
          option('Success / natural1', [read('The tip of Varon’s ear rises beneath his finger. The rounded edge stretches into a point. He takes his hand away. The point holds.', 'He touches it again. The edge draws back into the rounded shape.'), say('VARON', 'Did you see that?'), stop('Let the player inspect or react. They saw physical tissue change, not a disguise being peeled away.'), say('VARON', 'I want to try it again tomorrow.'), note('Record one successful daily practice at most. Critical success makes the movement steadier; it does not skip the learning track.')]),
          option('Equal score — success with complication', [read('The tip of Varon’s ear stretches into a point. He touches it again and the point rounds off. A narrow streak of hair above it has changed color.'), say('VARON', 'Did my hair do that too?'), stop('Let the PC respond. The extra hair streak is a harmless visible complication, not a new injury or permanent curse.'), note('Record the one practice success. The incidental color change fades before the next rest; no mechanical bonus, penalty or second practice credit.')]),
          option('Failure', [read('Varon keeps his finger against his ear. He lowers his hand, then feels along the edge again.'), say('VARON', 'I can’t make it do it yet.'), stop('Let the player offer study or company. He can explain Gaelen’s promise of learning to change, but do not claim this failed attempt demonstrated mastered shapeshifting.'), say('VARON', 'Will you try this with me again tomorrow?'), note('Today’s attempt is spent. Preserve all earlier successes and the permanent cure. No repeated rolls to force tonight’s reveal.')]),
          option('Natural20 — harmless mismatch', [read('A small patch of hair above Varon’s ear turns pale. He touches the patch, then looks at his fingers.'), say('VARON', 'That was supposed to be my ear.'), stop('Give the player the reaction. Play his surprise plainly, not as a slapstick transformation or a renewed agony scene.'), note('No success credit. The cosmetic mismatch fades before the next rest. The cure and three-Minor benefit remain; no injury, racial shift or loss of control over his whole body.')])
        ])
      ]),
      option('They ask what Gaelen changed / fear a hidden price', [say('VARON', 'He said I could learn to change it myself. I want to find out how.'), stop('Let the player ask, examine or propose work. Do not automatically perform an experiment for them.'), note('Give the actual terms in GM language if needed: his current Breton body is coherent anatomy; the old surgery damage is gone; learning to alter it does not change his memories, identity or allegiance. No upkeep ties the cure to Gaelen. Ordinary injury still needs ordinary treatment. No free racial package or HP/FP refill.')]),
      option('They ask to wait / cannot spare the attention now', [say('VARON', 'All right. When we stop, then?'), note('Record the concrete invitation or leave it open. No resentment score, failed cure or automatic departure for postponing a safe experiment. If he practices alone later, record only what actually happens.')])
    ]),
    jump('Varon — what he wants to do next', 'varon'), jump('Return to the company', 'aftermath')
  ], 'conversation');

  // Add links after generating the old sheet, preserving every existing runtime ID.
  get('aftermath').blocks.splice(3,0,
    alert('COMPANION SCENES: settled loyalty does not mean these beats are spent. Give the players the visible openings below; no correct-question gate. Follow their responses rather than reading all scenes as NPC-only cutscenes.'),
    say('MILA','Did you see? I made fire.'),
    note('If she is present and able to speak, direct that opening to her actual teacher/nearby PC now; continue on 09B without repeating it. Other openings are below and on their own pages. Immediate danger always comes first.'),
    jump('Bjorn — the promise to Mable and his changed body','bjorn'),
    jump('Mila — recognize her fire spell and help with her hands','mila'),
    jump('Ylva — practical help and company with Alfonso','ylva'),
    jump('Varon — first freedom-of-form experiment','varon-reveal'));
  get('varon').blocks.splice(3,0,jump('First, if they have time: show his first small change','varon-reveal'));
  get('combat').blocks.push(note('VARON’S MISSED BENEFIT: three total Minors per ordinary turn, only when his actual conditions/Tempo permit. Use those legal actions normally on his controller’s turn. His first voluntary shaping experiment is after danger, on 09D.'),jump('After danger: Varon’s visible ability reveal','varon-reveal'));
  const at=m.scenes.findIndex((s:any)=>s.id===`${prefix}:varon`);
  m.scenes.splice(at,0,bjorn,mila,ylva,reveal);
}
