Deliverable: game
Anchor: none
FRAME: HTML accessible game, desktop 1120px max; 320/390 mobile. Decorative scene 280×96 internal pixels, integer 1–3 scale; staff SVG 360×190 (grand staff 360×272). Minimum note head 12px rendered at 320px.
OPENING VIEW: quiet teal library, owl librarian, one independent middle-C card, seven reachable answer buttons. No staff sequence, music, audio or score export.
INPUT: user's five-stage silent reading brief; music theory sources for notation facts only. No third-party graphics.
PLANES: far wall L45–65 42%; shelf L30–55 20%; desk/play L20–70 25%; foreground books L20–45 13%. Darkest dark in owl face; lightest light on paper.
SHAPES: wall [0,0,1,.74], window [.06,.10,.27,.44], shelf [.42,.10,.50,.37], desk [0,.72,1,.28], owl [.57,.35,.21,.49], book [.29,.70,.24,.14], lamp [.09,.42,.16,.36]. Clear owl silhouette, no cat. Scenery never behind notation.
FORMS: wall plane; shelf boxes front/top/side; cylindrical lamp; round owl head/body; folded book planes. Integer-pixel forms and held motion.
MATERIALS: matte teal wall, warm timber shelves with long 2px grain; paper cream with folded top faces; owl muted cream/plum with feather clusters >=2px. Native Canvas procedural art; compute illumination per face rather than image textures. No heavy WebGL engine needed for a small decorative banner; no claim of engine debug-view checks.
LIGHT: shared upper-left key azimuth135 elevation55, near fill .45; local warm lamp lands on desk/book. Contact shadow under feet/books, no bloom circles. 24-color quantized material ramps.
MOTION: owl blink 2 held frames every6sec, body two-pixel breathing 6sec; lamp/book shadow fixed; page corner moves2px every6sec. Reduced-motion and hidden document freeze animation. No unnecessary motion on staff.
PALETTE: ink #263c42; teal #305f62 #4d8380 #8fb7a8; paper #dfd6b3 #f7eed3 #fff9e7; plum #51415e #85738f #bdadc6; wood #71544a #ab8060 #d7af7d; gold #b68940 #e3bd6b. Max48 tones including mixed light ramps.
FORMAT: silent HTML/CSS/JS/SVG, own Canvas banner; no network dependencies. Budget90min. BANNED: composed sequences, MIDI/audio, copyrighted score/art, professional certification claims, other pending pages. QA: owl silhouette, book/lamp materials, staff symbol legibility, 320/390 overflow, answer focus/press/disabled states, all levels/scoring/save/clear/timer.

Music correctness references (facts paraphrased; no score/media copied):
- https://www.musictheory.net/lessons/10 — staff, clefs, ledger lines.
- https://www.musictheory.net/lessons/11 — relative note durations.
- https://github.com/openmusictheory/openmusictheory.github.io/blob/master/triads.md — triad and seventh-chord qualities.
The advanced game uses independent simultaneous cards, not a continuous piece. Authorized score import and physical MIDI input remain future options, not implemented controls.
