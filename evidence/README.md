# First test: can a radar tell when someone stops breathing?

We wrote a small alarm and ran it on public recordings of healthy volunteers. It is a check of our software. No Keldo unit exists yet, and no patients were involved.

## Recordings

Schellenberger et al., "A dataset of clinically recorded radar vital signs with synchronised reference sensor signals," Scientific Data 7, 291 (2020), https://doi.org/10.1038/s41597-020-00629-5. Data: https://doi.org/10.6084/m9.figshare.12186516

Thirty healthy adults lay on a tilt table under a 24 GHz radar while hospital staff recorded them. Twenty-four also did a breath-holding session, usually two holds each, and used a button to mark the start and end. The raw recordings are not copied here.

## Method

`alarm.py` turns the radar signal into chest movement. Twice a second it looks at the last 12 seconds. If movement is under 0.3 of that person's own recent median, it raises an alarm. It never uses later samples. A person's starting baseline comes from their resting recording.

We tuned it on subjects 1 to 15 and tested it on subjects 16 to 30. The plan, the settings and the file hashes are in `PLAN.md`.

## Results on the test group

| | |
|---|---|
| Holds of 20 s or longer | 22, in 13 people |
| Caught before the hold ended | 22 (95% interval 85% to 100%) |
| Time from the button to the alarm | median 12 s, fastest 10.5 s, slowest 36 s |
| Holds under 20 s | 4, all caught |
| Resting recordings | 2.7 hours, 15 people |
| Alarms at rest | 23, of which 21 came from three people |
| Wired chest sensor during those alarms | under half its usual movement in all 23, under 0.3 in 19 |
| Pauses on the wired sensor | 29. The radar alarm missed 10 |

A random stretch of the resting recordings passes the "under half" test about 25% of the time, so agreement in all 23 is well above chance.

## Limits

- Healthy people, lying still, holding their breath on purpose. Sedated patients breathe differently, and a blocked airway can leave the chest moving.
- A different radar from the 60 GHz part we plan to use.
- The alarm often clears before a long hold ends, so a real product has to keep a call open until a person closes it.
- We added the wired-sensor check after seeing the build group and before opening the test group. The freeze is our own record. Nobody outside the project witnessed it.
- This says nothing about diagnosing apnea or about patient outcomes.

## Run it

Python with numpy and scipy. Put these files in a `code` folder next to empty `data` and `small` folders, then:

```
python zindex.py > ../index.txt
python fetch.py Apnea
python fetch.py Resting
python cache.py 1 30
python test.py 16 30
```
