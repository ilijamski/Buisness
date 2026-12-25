"""python3 -m unittest discover -s clip-agent/tests"""
import sys, unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
import moments, render, scout, state

NOW = datetime(2026, 12, 25, 12, tzinfo=timezone.utc)
W = lambda w, s, e, seg=0: {"w": w, "s": s, "e": e, "seg": seg}


class Scout(unittest.TestCase):
    def test_missing_source_is_no_advantage(self):
        full = {"name": "voll", "roh": {"tiktok": 1e6, "youtube": 1e6, "clips": 1e4, "vod": 1e4}}
        gap = {"name": "luecke", "roh": {"youtube": 1e6, "clips": 1e4, "vod": 1e4}}
        self.assertEqual([r["name"] for r in scout.score_streamers([gap, full], {})], ["voll", "luecke"])

    def test_trend_against_last_run(self):
        self.assertIsNone(scout.score_streamers([{"name": "a", "roh": {"clips": 5}}], {})[0]["trend"])
        self.assertIsNotNone(scout.score_streamers([{"name": "a", "roh": {"clips": 5}}], {"a": 10})[0]["trend"])

    def test_fresh_outlier_beats_old_average(self):
        c = lambda v, h: {"views": v, "dauer": 60, "erstellt": (NOW - timedelta(hours=h)).isoformat()}
        self.assertGreater(scout.score_clip(c(400, 6), 50, 2000, 80, NOW), scout.score_clip(c(60, 150), 50, 2000, 80, NOW))


class Moments(unittest.TestCase):
    def test_full_page_uses_real_time_span(self):
        msgs = [{"created_at": "2026-12-25T02:40:0%dZ" % (i % 2)} for i in range(25)]
        self.assertEqual(moments.rate(msgs), 25)

    def test_peak_found_and_spaced(self):
        pts = [(t, 2.0, 0.0) for t in range(0, 1000, 10)]
        pts[50], pts[52] = (500, 20.0, 0.5), (520, 18.0, 0.5)
        got = [p[1] for p in moments.find_peaks(pts, 2)]
        self.assertEqual(got[0], 500)
        self.assertGreaterEqual(abs(got[1] - 500), 75)


class Render(unittest.TestCase):
    def test_remap_follows_reordered_cuts(self):
        out, total = render.remap([W("eins", 1, 1.4), W("zwei", 50, 50.4)], [{"von": 49, "bis": 52}, {"von": 0, "bis": 10}], {})
        self.assertEqual([(w["w"], round(w["s"], 2)) for w in out], [("zwei", 1), ("eins", 4)])
        self.assertEqual(total, 13)

    def test_captions_never_overlap(self):
        words = [W("a", 1, 1), W("b", 1, 1.2), W("c", 1.02, 1.5), W("d", 1.4, 1.6), W("e", 3, 3.2)]
        spec = {"segments": [{"von": 0, "bis": 5}]}
        lines = [l.split(",")[1:3] for l in render.subtitles(spec, words, 5).splitlines() if l.startswith("Dialogue: 2")]
        self.assertTrue(lines)
        self.assertTrue(all(a[1] <= b[0] for a, b in zip(lines, lines[1:])), lines)

    def test_hook_stays_unless_limited(self):
        end = lambda spec: next(l for l in render.subtitles(spec, [], 5).splitlines() if ",Hook,," in l).split(",")[2]
        spec = {"hook": "X", "segments": [{"von": 0, "bis": 5}]}
        self.assertEqual((end(spec), end({**spec, "hook_sekunden": 2})), ("0:00:05.00", "0:00:02.00"))

    def test_bitrate_fits_upload_limit(self):
        for sec in (61, 70, 80):
            self.assertLess((render.bitrate(sec) + 256) * sec / 8000, 100)

    def test_slurs_and_swears_masked(self):
        self.assertEqual(render.mask("Shit,"), "S***,")
        self.assertTrue(render.SLURS.match("retarded"))
        for ok in ("class", "spicy", "nigeria", "Nigeria", "chinks" [:4], "assist"):
            self.assertEqual(render.mask(ok), ok)

    def test_split_puts_captions_on_seam(self):
        segs = [{"von": 0, "bis": 5}, {"von": 5, "bis": 9, "layout": "split", "hoehe_oben": 0.5}]
        self.assertEqual((render.seam(segs, 1), render.seam(segs, 6)), (0, 910))


class State(unittest.TestCase):
    P = {"quelle_id": "x", "streamer": "N3on", "hook": "h", "caption": "c", "buffer_id": "b", "geplant": "2026-12-20T19:00:00+01:00"}

    def test_never_twice(self):
        posts = state.add([], self.P)
        with self.assertRaises(SystemExit):
            state.add(posts, self.P)

    def test_report_ignores_posts_under_a_day(self):
        posts = state.numbers(state.add([], self.P), {"buffer_id": "b", "aufrufe": 500})
        goal = {"follower": 10000, "aufrufe_30_tage": 100000}
        self.assertIn("500 von 100000", state.report(posts, NOW, goal))
        posts[0]["geplant"] = NOW.isoformat()
        self.assertIn("Noch keine", state.report(posts, NOW, goal))


if __name__ == "__main__":
    unittest.main()
