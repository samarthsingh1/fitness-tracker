"""Write web/src/data/activities.json from the Strava snapshot read on 2026-12-09.

Rows are typed from Strava's list_activities answers. Names and places are
left out on purpose. RECENT rows came back in meters and are converted here
(1 mi = 1609.344 m, 1 yd = 0.9144 m); OLDER rows came back in miles.
Columns: local start, sport, moving seconds, elapsed seconds, distance.
"""
import json, pathlib

RECENT_METERS = """
2026-12-08T20:39:19 Swim 1196 3604 1760.2
2026-12-07T19:23:52 TrailRun 1877 2619 4991.6
2026-12-04T19:33:50 Swim 1554 2203 960.1
2026-12-03T19:16:02 TrailRun 2736 3175 6495.4
2026-11-16T20:53:46 Swim 1594 2576 1097.3
2026-11-14T19:36:11 TrailRun 2324 2487 5027.5
2026-11-10T19:08:54 TrailRun 2572 3074 6305.9
2026-11-06T19:46:09 TrailRun 2725 3172 6287.6
2026-11-05T18:51:07 WeightTraining 2461 2461 0
2026-11-03T19:26:48 TrailRun 2874 3607 6260.2
2026-11-01T16:05:00 Walk 5694 5865 7125.4
2026-10-31T12:09:35 TrailRun 1812 2473 4335.9
2026-10-28T17:17:20 WeightTraining 1937 1937 0
2026-10-25T19:19:37 TrailRun 2970 3528 6603
2026-10-22T16:29:45 WeightTraining 2865 2865 0
2026-10-21T20:03:23 TrailRun 753 1293 1463.3
2026-10-20T19:15:22 TrailRun 2834 3203 6467.4
2026-10-17T14:33:13 TrailRun 1985 3203 3372.9
2026-10-15T19:24:59 TrailRun 1958 3806 4634.4
2026-10-14T19:54:44 WeightTraining 2543 2543 0
2026-10-13T18:57:58 WeightTraining 3041 3041 0
2026-10-08T19:00:37 TrailRun 1326 1645 3096.9
2026-10-07T17:16:28 WeightTraining 2653 2653 0
2026-10-05T17:37:33 WeightTraining 3559 3559 0
2026-10-03T14:52:14 TrailRun 2716 3199 3257.5
2026-10-02T15:23:16 WeightTraining 3802 3802 0
2026-10-01T18:58:57 TrailRun 1936 2129 4402.3
2026-09-30T19:33:09 WeightTraining 2069 2069 0
2026-09-29T19:17:26 TrailRun 1784 1921 4061.1
2026-09-28T16:56:36 WeightTraining 3415 3415 0
2026-09-27T18:04:22 TrailRun 2104 2683 5206.1
"""

OLDER_MILES = """
2026-08-30T19:16:28 TrailRun 2133 2848 3.08
2026-08-13T18:43:41 TrailRun 2410 3115 3.61
2026-07-27T20:17:08 TrailRun 2997 3310 4.24
2026-07-23T20:50:43 TrailRun 1118 1549 1.65
2026-07-16T21:00:49 TrailRun 1064 1285 1.65
2026-07-12T18:47:51 TrailRun 1114 2005 1.61
2026-07-06T19:37:45 TrailRun 1802 3187 2.75
2026-06-29T20:05:50 TrailRun 2105 2232 2.2
2026-06-23T19:03:21 TrailRun 1527 1770 2.15
2026-06-21T10:24:52 TrailRun 1431 1537 2.01
2026-06-18T18:39:17 TrailRun 2512 2998 3.24
2026-06-13T10:54:54 TrailRun 1605 1765 2.32
2026-06-08T08:43:37 Run 1343 1422 2.04
2026-06-03T13:07:21 TrailRun 2100 2594 2.88
2026-05-31T11:37:59 TrailRun 1940 2247 2.68
2026-05-25T11:11:06 TrailRun 988 1084 1.32
2026-05-20T10:55:45 TrailRun 801 935 1.14
2026-05-09T15:31:12 Run 2374 2990 3.19
2026-04-26T15:43:18 TrailRun 2295 2513 3.16
2026-04-18T15:39:08 TrailRun 2730 3136 3.7
2026-04-15T17:47:09 TrailRun 1559 1864 2.19
2026-03-31T17:33:00 TrailRun 2533 2602 3.19
2026-03-21T08:37:24 TrailRun 12471 12608 13.34
2026-03-14T11:36:36 TrailRun 2523 2816 3.51
2026-02-20T15:53:10 TrailRun 2354 2689 3.44
2026-02-12T20:22:57 Run 87 1862 0.26
2026-02-09T18:12:01 TrailRun 1161 1816 1.77
2026-02-07T17:19:52 TrailRun 2622 3485 3.76
2026-01-31T14:23:46 Run 1824 2981 2.61
2026-01-18T13:31:07 TrailRun 2232 2768 3.18
2026-01-11T11:04:05 TrailRun 2140 2142 3
2025-11-25T13:05:37 TrailRun 749 797 1.22
2025-11-16T10:32:38 TrailRun 1190 1542 1.7
2025-10-26T15:20:59 TrailRun 2670 2761 3.42
2025-10-09T14:52:13 TrailRun 1218 1221 1.69
2025-10-02T15:23:27 TrailRun 2473 2482 3.04
2025-09-21T08:04:07 TrailRun 4850 4945 6.32
2025-09-18T17:36:26 TrailRun 1378 1464 1.71
2025-09-01T11:34:51 TrailRun 3825 5170 4.11
2025-08-21T14:52:55 TrailRun 1274 1291 1.72
2025-08-08T16:28:02 TrailRun 1554 1592 1.9
2025-08-03T07:55:08 Run 1360 1403 1.73
2025-08-01T17:20:48 TrailRun 3112 3147 3.75
2025-07-20T10:35:55 TrailRun 1368 1495 1.83
2025-07-19T09:32:58 TrailRun 1871 2089 2.61
2025-07-14T19:01:47 Walk 1015 1226 1.21
2025-06-28T14:08:18 TrailRun 2037 2230 2.58
2025-06-20T16:02:34 TrailRun 570 595 0.95
2025-06-08T17:51:48 TrailRun 622 1716 1.39
2025-05-31T20:00:49 Walk 4574 10988 4.7
2025-05-30T16:37:21 TrailRun 1460 1565 2.05
2025-05-28T11:15:53 Walk 2572 3347 2.14
2025-05-23T19:25:13 TrailRun 1046 1091 1.51
2025-05-18T15:26:22 TrailRun 1616 1734 2.07
2025-05-16T16:37:45 Walk 6611 43582 5.23
2025-05-14T20:30:40 Run 41 352 0.07
2025-05-12T14:52:49 TrailRun 1626 1737 2.03
2025-05-10T18:06:57 TrailRun 1685 1825 2.23
2025-05-10T18:03:47 Walk 179 179 0.14
2025-05-10T17:34:45 TrailRun 1635 1725 1.67
2025-05-04T13:34:54 Walk 2478 2600 2.21
2025-05-03T15:35:55 TrailRun 3141 3621 3.93
2025-04-26T16:06:48 Run 340 1130 0.66
"""

def rows(text, meters):
    out = []
    for line in text.strip().splitlines():
        start, sport, moving, elapsed, dist = line.split()
        dist = float(dist)
        mi = round(dist / 1609.344, 2) if meters else dist
        yd = None
        if sport == "Swim":
            yd = int(round((dist if meters else dist * 1609.344) / 0.9144 / 25) * 25)
        out.append({"start": start, "sport": sport, "moving_s": int(moving),
                    "elapsed_s": int(elapsed), "mi": mi, "swim_yd": yd})
    return out

acts = rows(RECENT_METERS, True) + rows(OLDER_MILES, False)
assert len(acts) == 94, len(acts)
assert len({a["start"] for a in acts}) == 94
out = pathlib.Path(__file__).resolve().parent.parent / "web" / "src" / "data" / "activities.json"
out.write_text(json.dumps({
    "as_of": "2026-12-09",
    "source": "Strava list_activities, read 2026-12-09; names and places left out",
    "activities": acts}, indent=0))
from collections import Counter
print(len(acts), Counter(a["sport"] for a in acts), [a for a in acts if a["sport"] == "Swim"])
