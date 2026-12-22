# Breathing-stop test: plan, written before any recording was opened

Written December 21, 2026.

Question: can a contactless radar signal alone tell, within seconds, that a person has stopped breathing?

Data: Schellenberger et al. 2020 (doi 10.1038/s41597-020-00629-5). 30 healthy volunteers on a tilt table,
24 GHz continuous-wave radar over the chest. 24 of them did a breath-holding session: one hold after breathing in,
one after breathing out, each as long as they could. They pressed a button while holding. That button is the truth.

Split: subjects 1 to 15 to build and tune. Subjects 16 to 30 are opened once, after the method is frozen.

Method: turn radar I/Q into chest displacement, keep the breathing band, and raise an alarm when movement stays
below a fraction of that person's own recent breathing for a set number of seconds.

Measures, on the test subjects:
1. Share of holds of 20 s or longer that raise an alarm before the hold ends.
2. Seconds from the start of the hold to the alarm (median and worst).
3. False alarms per hour in the 10-minute resting recordings.

What this cannot show: it is another radar (24 GHz, not 60 GHz), awake healthy people, lying still, and holds on
purpose. Slow or blocked breathing under sedation looks different. It is an engineering check, not clinical evidence.

## Frozen 2026-12-21 20:24 before opening subjects 16 to 30

Settings: 12-second window, alarm when movement is under 0.3 of the person's own recent median. A person's starting
baseline comes from their resting recording. Build group result: 18 of 18 holds of 20 s or longer, median 12.2 s, worst 20.3 s.

Added after seeing the build group, before the test group: alarms at rest are checked against the wired chest impedance
signal. An alarm counts as a real pause if impedance movement in the same window is under half that person's median.
Pauses on the wired sensor (under 0.3 of median) that the radar did not flag count as misses.

alarm.py sha256: dea1f85efbd91a770b3a3a613f45dd2ab97977ed1c7b5803ccfb265e654a8637
ref.py sha256: ac43f4a038e9663d5b4e48400569df1aab6779a4764670cb9b1bfddda71dee85
