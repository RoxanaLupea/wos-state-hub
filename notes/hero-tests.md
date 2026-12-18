# Hero skill tests: plan

What still has to be tested, so the picker can rank joiners and leaders. Results go into the database with how each
conclusion was reached; her earlier results are in the Claude Sheet "WOS rally tests" (Facility tests tab).

## How every run is set up

- Small accounts with T1 troops, so nothing random from troops or research plays a part; no pets.
- Same troops every run; a base run (no hero skills) for each number of joiners.
- Each hero's exact skill level is written down with the result.
- Joiners: only the first expedition skill counts. A hero's other skills only work when that hero leads, and then all
  three of its skills work together.

## Tests

1. Reina alone as joiner (S1, Normal Attack Damage Up 30%): base, then Reina. With T1 troops and no skills every hit
   is a normal attack, so ×1.30 means the label does what it says.
2. Jessie and Wayne, add or multiply (Jessie S1 Damage Up 25%; Wayne S1, an extra attack every 4 turns, also labelled
   Damage Up): base, Jessie alone, Wayne alone, Jessie + Wayne, all as joiners. Gains multiplied: different groups;
   added: same group. Turn counting is not needed for this.
3. Wu Ming S3 (Skill Damage Up): only works when he leads, together with his S1 and S2 (Damage Up 20%). Needs a skill
   hit that is not random, e.g. Wayne S1 as joiner. Runs with and without Wu Ming leading, his S2's ×1.20 taken out.
4. Mia S1 alone as joiner (Bad Luck Streak, a 50% chance the target takes 10-50% more damage): a chance skill, so one
   run is not enough; several runs to see the range.
5. Mia leading (S1, S2 Lucky Charm, S3 all chance skills): open, depends on whether Skill Details in the report shows
   how many times each skill triggered. S2's game text says Attack, its label says Damage Up.
6. Turns and attacks: Wayne S1 (every 4 turns) and Renee S1 (every 2 turns), to learn how many turns a battle has.
7. Still untested from her summary: Patrick alone, Walis Bokan alone, Patrick + Bokan; Gwen alone, Hendrik alone,
   Gwen + Hendrik; Norah alone, Norah + Jasser, Norah + Patrick; Jasser + Sonya, Jasser + Norah; base check with an
   FC joiner.

## Open, no clean test yet

- Chance skills in general (Natalia, Molly, Philly S3 and others): when the chance is rolled.
- Skill Damage Up on T12 troop skills: troop skills are random, so not with single runs.
- Sonya S3: the game text still says stun; whether it still stuns after the January 2026 rework.
