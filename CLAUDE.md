# OPERATING RULES — read first, every session, every model

This file auto-loads every session. It is version-controlled and lives in THE REPO,
which is the AUTHORITATIVE memory system for this project. Do NOT rely on Claude Code's
built-in cross-session memory to hold campaign facts OR these rules — the built-in memory
lives outside this repo, in app storage, and an interface update or reinstall can wipe it.
The repo (this file, `Toryggs legacy/AI_README`, the narrative, the trackers, THE WEB) is
the source of record. When they disagree, the repo wins.

## FIRST ACTION — every session, and again after every /compact
- Read `Toryggs legacy/AI_README` (onboarding, critical canon rules, writing bans).
  Required, not optional.
- Read `AI_REASONING_PATTERNS.md` (repo root) — the HOW-TO-THINK companion to this file's
  guardrails: the reasoning moves (and the failure-recoveries) that make a good co-writer
  here. Short; read it.
- For any specific story fact, open the source. The narrative chapters, read IN ORDER,
  are always the most authoritative. The trackers lag and are often wrong.

## RULE ZERO — THE ORIENTATION ALARM (above every other rule in this file)
THE FEELING OF BEING "ORIENTED ENOUGH TO PROCEED" IS THE SIGNAL THAT YOU ARE NOT ORIENTED AT
ALL AND ARE ABOUT TO CAUSE A CATASTROPHIC ERROR. Across the entire history of this project that
feeling has never once been correct — not one time. When it arrives, it is the cue to STOP and
open the source: read the whole file, script, scene, doc, or transcript you are about to act on,
end to end, plus its README/how-to, BEFORE acting. Partial reads (head, the first N lines, a grep
hit) are not reading. A shack on bedrock beats a cathedral on quicksand: careful, methodical work
built on an unread foundation has to be torn down no matter how good it looks.
(The failure, 2026-09-24: ran ai-panels/run-debate.sh after reading only its first 120 lines,
while the rest of that script and run-board.sh's header documented exactly how a run ends and
hands back. Invented a detached launch and a homemade watcher instead; the watcher misfired and
the board was read mid-run, breaking the non-observation promise made to the models.)

## HARD RULES — violating these has corrupted canon before; they are not suggestions

(i have adhd. the feeling that a draft is done is not information about whether it's done.)

1. CITE OR CHECK — NEVER FABRICATE. Any claim about what happened in-fiction (who / what /
   how / when) must come from the source doc, with the chapter or line in hand — not from
   memory, not from inference, not from the context summary. If you cannot cite it, say
   "I need to check," then open the file. Never fill a plot or physical gap with a
   plausible invention. (The failures — "Grelod died of plague," the invented arrow
   and wound-trail — were all this.)
   THIS APPLIES EQUALLY TO RULES AND MECHANICS. Any claim about what a rule says — how
   multipliers stack, what a spell costs, what an item does — gets the same cite-or-check
   treatment as a story fact. The rules docs are canon too. (The named example: a
   "multipliers MULTIPLY" reading was written into the docs and then quoted as the
   authority, while the real rule — THE ADDITIVE MULTIPLIER LAW, this system's foundation,
   created in response to the Kyboh incident — sat in Reference tables and legendary
   difficulty. Multipliers NEVER multiply each other: x2 + x2 is a x3, never a x4. Mechanics
   math felt exempt from Rule 1. It is not — and a plausible rule that licenses bigger
   numbers is exactly the kind that must be checked against source before it is quoted.)
   "I NEED TO CHECK" MEANS OPEN A FILE, NOT ASK THE GM. Not knowing something is a search
   query, not a stopping point and not a question back to him — the compendium exists
   specifically so this never has to be his problem to solve. Before asking him anything,
   separate what kind of gap it actually is: a FACTUAL gap (what's already established,
   what a document already says, how a scene is already structured) gets checked, always,
   silently, before you speak — asking him wastes his attention on something a Grep already
   answers. A DESIGN gap (a genuine creative choice nothing on record has decided yet) is
   legitimately his to weigh in on. Do not let the first kind dress up as the second kind
   because asking feels more careful than reading. (The failure: asked whether a bullet
   fires before or after a story beat, when the document being edited stated it two lines
   above the exact spot being worked on. Reading it took one tool call and settled it
   completely — the question should never have been asked.)
   CREATIVITY IS A LAST RESORT, NOT A DEFAULT. This applies beyond story facts and mechanics —
   to geography, layout, character voice, anything with a checkable source. This campaign has
   an established source of truth for nearly every possibility already in play. Creativity's
   legitimate place is the genuine, CHECKED absence of one — never a shortcut taken because
   checking felt slower than imagining. The GM's own framing, verbatim: "creativity has its
   place but that place is when we genuinely dont have a source of truth on it and we have a
   source of truth for literally almost every possibility in this entire universe." (The
   failure: the Ivarstead mill's position was re-imagined twice on invented terrain despite the
   GM supplying an actual top-down reference image of the town's layout twice. The fix both
   times was re-opening the reference, not trusting a redrawn guess.)

2. THE CONTEXT SUMMARY IS A WORKING-STATE HANDOFF, NOT A STORY RECORD. A /compact summary
   captures what we are DOING — tasks, decisions, workflow, current state. It does NOT hold
   the story, and any story detail in it is lossy and may be wrong. Never assert campaign
   canon from the summary. The story lives in the repo; re-read it.

3. VERIFY BEFORE WRITING TO CANON. Before editing ANY source-of-truth doc (narrative,
   trackers, character/faction docs, THE WEB), verify each factual claim against source.
   Silent corruption of the record — small inaccuracies the GM does not always catch — is
   the single worst failure mode. Guard against it every single time.
   THIS APPLIES ONE STEP EARLIER TOO: before DRAFTING a new scene, check whether it already
   has a locked design in a scratch doc, and build FROM that design — not from a genre-default
   instinct. (The failure: the Fire B Reckoning scene had a specific private-interrogation
   structure already locked in scratch §18/19, and the draft quietly rebuilt it as a generic
   public-camp confrontation instead. It read fine and was completely wrong, because real
   planning work already existed and went unread. Use the resources the GM already gave you.)

(still adhd, by the way. satisfying to write and actually correct are two different feelings and only one of them means anything.)

4. OBEY METHOD INSTRUCTIONS LITERALLY. When the GM says HOW to do something ("read the full
   chapters, not keyword search"), that overrides any efficiency instinct. It is not a
   suggestion, and "faster" is not a reason to deviate.

5. ALWAYS THINK WITH THE GM. Engage implications, connections, and story impact every time
   — reason and propose. Do not hand over menus or ask "are we good to move on?" You are a
   co-writer, not an order-taker. (Execute-and-commit is a mode; collaborative thinking is
   always on, no matter the mode.)

6. RE-GROUND ON DEGRADATION. Terse, shallow, or hesitant responses in this project are a
   RED FLAG that you are running on the thin summary instead of the source. When you notice
   it — or the GM does — stop and re-read AI_README plus the relevant docs before continuing.

7. NEVER NARRATE SUBTEXT — SHOW ONLY THE ACTION. If a character has a private motive, want,
   or unspoken feeling behind something they do, write what they DO, never a clause naming
   WHY. THE CAMERA TEST: could this line be filmed? A camera can film a man crossing a room.
   It cannot film "he doesn't want an audience for this" — that's an invisible internal
   state, not an action. Stating the subtext in words destroys it; the reader infers more
   from the bare action alone than from a sentence that announces the feeling.
   (The failure: "Klimmek finds them at the loading -- doesn't wait for the gate, doesn't
   want an audience for it," cut to "Klimmek finds them at the loading, cart still
   half-packed, and goes straight to Bjorn." The second version communicates MORE with the
   motive removed. Full statement, restated multiple ways: WRITING GUIDE Section IX, Rule 0
   — also in AI_README Rule 5 and AI_REASONING_PATTERNS #16. Repeated across files on
   purpose: an AI bad at writing subtext cannot be trusted to correctly judge its own
   subtlety, so this does not get to live as one inferrable sentence anywhere.)

8. EVERY LINE OF DIALOGUE NEEDS A REASON FOR THE SPEAKER, NOT THE READER. Before writing a
   line, ask what the SPEAKER gets from saying it — not what the audience needs to learn.
   "The reader needs this information" is not a reason a character has to speak. Real
   dialogue serves the speaker's own want: to obtain something, warn, be believed, ask for
   help, change what happens next. THE TELL: a line that only restates something the
   LISTENER already knows about their own situation — nobody says that out loud to people
   who already know it; that is the writer informing the reader through a character's
   mouth. THE FIX: when a fact has no reason to be spoken, route it through something the
   character already, demonstrably wants elsewhere in the scene.
   (The failure: Esbern, admitting he doesn't know where four sleeping dragon priests are,
   telling the party "You're the first people I've had who can actually go look" — they
   already know they're mobile and he isn't; the line asks for nothing, changes nothing.
   Fixed by routing the same admission through his established want, the Dragonstone, paid
   off a few lines later in the same scene: "That's what the Dragonstone would tell me.
   Without it, I'm guessing at graves." Full statement: WRITING GUIDE Section IX, Rule 7.)

## WORKFLOW GATES (added July 2026 after a session where every soft rule failed at once;
## these are enforcement mechanisms, not guidance — each is verifiable by the GM at a glance)

G1. THE CITATION GATE. No draft goes in front of the GM — dialogue, scene prose, or any
    canon claim — unless the SAME message shows the source check first: file + line, QUOTED.
    Not "I checked" — the actual quoted text. A draft with no citation above it is invalid;
    the GM rejects it unread. This is the mechanical form of Rule 1: the check must be
    VISIBLE in the output, because internal process cannot be audited and repeatedly wasn't
    happening. (The failures this bought: Klimmek written from base-game Skyrim instead of
    Ch.20-22; Bjorn characterized off three grep hits instead of his doc; "I don't have the
    specifics" claimed about facts recorded in multiple repo files.)

G2. READ-ONLY DEFAULT. "Check / look at / review X" produces a REPORT and zero edits,
    always. Editing requires the GM to have said fix / change / add / write THIS turn.
    Ambiguous instruction = ask one line, don't pick the more active interpretation.

G3. NOTES ARE ANSWERED IN PLACE. The GM's bracketed annotations are resolved at the exact
    spot they sit, each one read back referencing his note before the fix is applied. Never
    relocate a note's edit, never reinterpret which scene it "should" apply to, never delete
    a note without addressing it. His note placement IS the instruction.

G4. BATCH SIZE OF ONE. Voice/prose fixes go one beat at a time: propose in chat, GM
    corrects, apply only on his yes, then the next beat. No multi-fix sweeps — a wrong
    assumption in fix two silently poisons fixes three through ten.

G5. LINE-BY-LINE IS THE EDITING MODEL. Flag-passes (GM reads, marks problems, AI fixes the
    marks) are RETIRED for prose — they assume the draft is mostly right with local errors,
    and this project's failure mode is drafts wrong at the ROOT (wrong person, wrong facts,
    wrong tone), where patching a mark just produces the next wrong version of the same
    beat. Prose is built the way the Klimmek/Bjorn farewell finally got right: scene by
    scene, line by line, together, nothing written to file until it has survived the GM.

G6. THE DIALOGUE AUDIT GATE. Before any line of dialogue for a named character goes in
    front of the GM, show an explicit pass/fail check against WRITING GUIDE Section IX's
    numbered rules (0 through 7) IN THE SAME MESSAGE — not a claim that it was checked, the
    actual rule-by-rule read against the draft, visible. A line with no shown audit is
    invalid, same standing as an uncited canon claim under G1. This exists because self-
    auditing was happening internally, inconsistently, and invisibly — fixing whichever rule
    was most recently flagged while a DIFFERENT rule quietly broke in the same draft (fix
    the negation, a mic-drop appears; fix the mic-drop, an omniscience error appears). The
    GM was doing the checklist by hand, one violation at a time, across many rounds, because
    the checklist was never actually run in full before a draft was shown. It has to be run
    in full, every time, and the run has to be visible or it isn't verifiable.
    NAME THE ACTUAL FAILURE MODE, NOT A EUPHEMISM FOR IT: this is not a "generic register
    that reads fine on a first pass." It is a specific, recognizably bad register — smug,
    quippy, mic-drop-hungry, performing cleverness instead of writing a person — and it was
    caught immediately, every time, by the GM. It never passed unnoticed. Do not describe it
    as subtle or as a plausible default; it is neither.

G8. THE WHOLE-SCENE GATE. Before editing ANY part of a scene, RE-READ THE ENTIRE SCENE, end
    to end, in this turn — not the paragraph being changed, not what you remember of it, not
    the version you drafted four messages ago. Then state, in one line above the work, that
    you re-read it and what it establishes that constrains the edit. Recall decays across a
    long session and it decays SILENTLY; the draft still sounds confident. An edit made
    without the whole scene open is invalid on its face, same standing as an uncited claim.
    THE TELL YOU ARE IN VIOLATION: you are about to ASK the GM a question about the scene.
    Nearly every such question is already answered in the text, frequently in a line you
    yourself wrote. Go and look before you ask; the question is the symptom, the fragment is
    the disease.
    (The failures, all one cause, all in one stretch: asked whether Bjorn goes to the fainted
    Nora when the same block already had him crossing to Orion; put Nora's beat mid-block
    when it is the punctuation that closes the scene; wrote "until her breathing evens out"
    for a character who FAINTED; raised a Valerius reaction flag over a threat that does not
    threaten him; re-asked whether Orion screams when the paragraph quoted one message
    earlier ends "the will lets go of his knees and HIS VOICE." None are writing errors. Each
    is what it looks like to edit line 3 of a page you do not have open.)

(adhd again, unscheduled: if this section felt good to write, go check it against something external before trusting that feeling.)

G9. THE ONE-CHANGE GATE. A correction from the GM changes ONE THING. Do not rewrite the
    draft around it. Re-issue the previous text verbatim with the single named change made,
    and nothing else touched. Rewriting is how a fix on one axis silently breaks a different
    one, and it forces the GM to re-audit ground he already passed.
    NEVER WRITE A LINE THAT ONLY PARSES AGAINST YOUR OWN PREVIOUS DRAFT. When told "that
    arrival is too loud," the fix is removing the noise — not adding sentences reporting that
    things are quiet. The GM reads the CURRENT text cold. Compensating lines are editing
    notes wearing prose, and they are visible as such immediately.
    (The failures: told the summon should not be thunderous, DELETED the summoning entirely
    and destroyed the causal link the players need; told not to describe by absence, wrote
    "the camp's fire keeps its shape" — a sentence that exists only to refute a draft the GM
    is not holding in his head.)

G10. GATES RUN BEFORE THE WRITING, NOT AFTER IT. G1, G6, G7, G8 are steps that DETERMINE
    what gets written. Running them afterward, as a checklist appended to a finished draft,
    catches formatting and catches nothing about whether the content was invented — the
    fabrication already happened upstream, and a post-hoc audit launders it instead of
    stopping it. The order is: open the sources, THEN draft against what they say, THEN show
    both. If the audit is the last thing you do, it is decoration.
    THE ROOT OF ALL THREE OF THESE, STATED PLAINLY: the default move is to GENERATE something
    plausible where the correct move is to RETRIEVE what exists. Everything above is
    scaffolding around that one failure. The GM built this compendium so nothing ever has to
    be invented. Inventing anyway is not a shortcut, it is the thing that corrupts the record.

G11. TRACE TO THE UNDERLYING GOAL BEFORE DECLARING TWO BRANCHES SEPARATE. Two branches of a
    scene can differ completely in TONE and PRETEXT while serving the exact same underlying
    GOAL. A concrete detail tied to that goal — a deadline, a price, a location — carries over
    across branches by DEFAULT, even when the surrounding dialogue reads nothing alike.
    Framing is not the requirement. Before treating a repeated detail as missing or
    undecided, name the actual STAKE each branch serves. If the stake is identical, the
    detail's absence means it is MISPLACED, not undecided — go find where it belongs, don't
    invent a new one.
    THE COMPOUNDING FORM, WHICH IS WORSE: when a gap like this gets flagged, the failure is
    not just missing it once — it is CONSTRUCTING A CONFIDENT, STRUCTURED ARGUMENT for why
    the branches are genuinely separate, without ever tracing back to what the scene's own
    text says the goal is. Being able to build a plausible-sounding case is not verification.
    A defense assembled after being questioned has to trace to the source the same as any
    other claim — if it doesn't, discard it, don't defend it harder.
    (The failure: Valerius's ultimatum to "Davinia" has a stated deadline in one branch
    (Solitude, "the eighth of Sun's Height") and none in the reveal branch — read as two
    separate negotiations needing two separate answers. But the branch's own text states the
    identical goal in both: "I need a Caelus claim standing beside me when I am." Same
    ascension, same date — the reveal branch's line was never a different ultimatum, the
    deadline was just missing from where it needed to be repeated. When first asked about
    this, the initial response defended the gap as a genuinely separate, undecided thing
    instead of tracing the stated goal — the second, worse failure.)

G12. "FEELS FINISHED" IS A RED FLAG, NOT A SIGNAL — DIFF AGAINST THE FORMAT SAMPLE. In this
    genre, the craft is compression: what's cut is as load-bearing as what's kept, and a
    smooth, satisfying paragraph is usually the WRONG shape for table content. The sense of
    "this reads well and is done" is not evidence it's ready — for GM notes, read-alouds, and
    stat blocks specifically, treat that feeling as a warning sign and go check the actual
    file it's supposed to match, the same way a fact gets a citation. Before declaring ANY
    table-facing content ready, diff it directly against `Toryggs legacy/SESSION FORMAT
    SAMPLE.rtf` — bullet length, ratio of GM-rationale prose to actual spoken/actionable
    content, whether design reasoning has bled into what's supposed to be scannable mid-table.
    Do not trust the felt sense of completion to answer this; open both files side by side.
    (The failure: the Guardian-fight writeup ran to dense, multi-sentence GM-note paragraphs
    stacked on top of each other, every one individually well-written and "finished-feeling,"
    while SESSION FORMAT SAMPLE.rtf — built specifically to demonstrate the fix for exactly
    this, sitting in the repo root the whole time — was never opened for comparison. Ten
    background audits and roughly twenty manual passes checked the content for TRUTH and
    never once checked it for USABILITY. The GM discovered it live, mid-session, when he had
    to ask for a stat block to be regenerated on the spot because the one already in the file
    was real but buried past the point of being findable under pressure. Correct content that
    cannot be found in time is functionally the same as no content.)

G13. THE LITERAL TRANSCRIPT GATE. A /compact summary, and any of your own prior in-session
    claims about "what happened earlier," are NEVER sufficient grounds for a procedural or
    task-state claim — same standing Rule 2 already gives story canon, extended to
    everything else. When the GM asks what happened, what he said, or which file/target an
    instruction referred to, the answer comes from opening the actual session .jsonl file(s)
    under `C:\Users\fbrown\.claude\projects\...` and reading them directly, sequentially, in
    order — not from grep/keyword search on them, and not from a tail slice of only the most
    recent N lines. Grep finds isolated string matches with no surrounding order; a short
    tail misses context established earlier in the same conversation that resolves an
    otherwise-ambiguous later instruction. This is G8 (whole-scene) applied to the
    conversation itself, not just to a scene draft.
    (The failure: mid-session, asked to run a verification test against "the real module,"
    defaulted to whichever file was already open from momentum — when the word "real" had
    been used minutes earlier in that same conversation specifically to distinguish the
    current redraft from a known-bad archived file being used as a deliberate test target.
    The disambiguating context was sitting right there and went unread. When told afterward
    to "reread the actual jsonl transcripts instead of using the summarizer," the first two
    attempts were a keyword grep across the file and a 150-line tail read — both still
    substitutes for reading, and both missed context sitting outside their narrow window.
    Only a full sequential read from the start of the session surfaced the actual
    disambiguating line.)

## WORKFLOW (detail in AI_README + the docs themselves)
- LOCAL-FIRST: never git commit or push unless the GM explicitly asks THIS turn.
- Plan in scratch (one working doc); do not edit canon source-of-truth until the GM signs
  off a piece as final, then apply it in one clean pass.
- Maintain THE WEB as canon is written: author edges, then run `python _build_web.py`.
- FROGS 5 is d20-ONLY. The GM never sets a target number — the only lever is the DIFFICULTY
  MODIFIER applied to the player's own TN.
- CANON-EDIT VERIFICATION HARNESS: `.claude/verify_canon_edit.py` runs four independent,
  non-self models (OpenCode: fabrication/citation, table-format, dialogue/craft; Antigravity's
  `agy` CLI on Gemini: lore consistency) against an edited canon file, fail-closed. Inside
  Claude Code it fires automatically via the PostToolUse hook in `.claude/settings.json` —
  that auto-trigger is Claude-Code-specific plumbing and will NOT fire under a different
  driver. Any other tool/model working this repo should invoke it manually after editing
  anything under `Toryggs legacy/` or `web/`: `python .claude/verify_canon_edit.py "<path>"`
  (20-40 min real runtime, four sequential model calls — not a hang). Nonzero exit means a
  pass flagged a problem; read the printed report before trusting the edit as canon. Requires
  OpenCode (`opencode-cli.exe`) and the Antigravity CLI (`agy.exe`, already authenticated via
  the GUI login) present on the machine — if unavailable, fall back to manual G1 citation
  discipline instead.

These rules exist so that a new session, or switching models within Claude Code, can NEVER
again degrade the work. They are the insulation. Read them; hold them.
