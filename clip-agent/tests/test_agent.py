"""python3 -m unittest discover -s clip-agent/tests"""
import json, sys, unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))
import moments, prep, render, scout, state

NOW = datetime(2026, 12, 25, 12, tzinfo=timezone.utc)
W = lambda w, s, e, seg=0: {"w": w, "s": s, "e": e, "seg": seg}


class Bild(unittest.TestCase):
    def test_nur_dunkle_szenen_werden_aufgehellt(self):
        self.assertEqual(render.brighten({}), "")
        self.assertIn("gamma=1.4", render.brighten({"hell": 1.4}))
        self.assertIn("gamma=1.8", render.brighten({"hell": 9}))


    def test_ausschnitt_zeigt_nur_den_kasten(self):
        f = render.layout({"layout": "blur", "ausschnitt": [0, 0, 0.3, 0.3]}, 0, 1920, 1080)
        self.assertTrue(f.startswith("[v0]" + render.box([0, 0, 0.3, 0.3]) + ",split"))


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
        self.assertEqual(moments.rate([(i % 2, "x") for i in range(25)], 25), 25)
        self.assertEqual(moments.rate([(0, "x")] * 5, 25), 1)

    def test_clipped_by_viewers_beats_chat_alone(self):
        vod = {"url": "u", "id": "1", "live": False, "plattform": "twitch"}
        near = [{"titel": "a", "views": 700, "vod_sekunde": 90, "id": str(i)} for i in range(3)]
        self.assertGreater(moments.moment(vod, 100, 4, near, 1, 0, [])["wert"], moments.moment(vod, 100, 8, [], 1, 0, [])["wert"])

    def test_newest_vod_skips_blocked_and_old(self):
        now = datetime(2026, 12, 25, 12, tzinfo=timezone.utc)
        vod = lambda day, cat, n: {"start": f"2026-12-{day}T10:00:00Z", "dauer": n, "kategorien": [cat], "live": False}
        got = moments.newest({"vods": [vod(24, "Slots & Casino", 9000), vod(23, "IRL", 9000), vod(24, "IRL", 60), vod(10, "IRL", 9000)]}, ["Slots & Casino"], now)
        self.assertEqual(got["start"][:10], "2026-12-23")

    def test_peak_found_and_spaced(self):
        pts = [(t, 2.0, 0.0) for t in range(0, 1000, 10)]
        pts[50], pts[52] = (500, 20.0, 0.5), (520, 18.0, 0.5)
        got = [p[1] for p in moments.find_peaks(pts, 2)]
        self.assertEqual(got[0], 500)
        self.assertGreaterEqual(abs(got[1] - 500), 75)


    def test_posted_spot_is_not_offered_again(self):
        posts = [{"quelle_id": "vod_77_8163"}, {"quelle_id": "twitch_abc"}]
        m = lambda vod, t, clips=(): {"vod_id": vod, "sekunde": t, "clips": [{"id": c} for c in clips]}
        self.assertEqual([moments.already_used(x, posts) for x in (m("77", 8190), m("77", 9000), m("78", 8190), m("78", 5, ["twitch_abc"]))], [True, False, False, True])


class LiveTalk(unittest.TestCase):
    def test_music_is_rejected_and_talk_accepted(self):
        import live
        self.assertFalse(live.talk(6, 25))
        self.assertTrue(live.talk(55, 25))


class Facecam(unittest.TestCase):
    def test_hook_stays_off_the_face(self):
        cam = [{"von": 0, "bis": 9, "layout": "split", "hoehe_oben": 0.35, "facecam": True}]
        self.assertGreater(render.hook_top(cam), 0.35 * render.H)
        self.assertEqual(render.hook_top([{"von": 0, "bis": 9, "layout": "crop"}]), 0)

    def test_aktuelles_schlaegt_altes(self):
        self.assertGreater(moments.freshness(5), moments.freshness(20))
        self.assertGreater(moments.freshness(30), moments.freshness(70))
        self.assertEqual(moments.freshness(None), 0)

    def test_event_bekommt_zuschlag(self):
        ev = {"bonus": 3, "worte": ["awards"]}
        m = {"wert": 5.0, "clips": [{"titel": "Speed at the Streamer AWARDS"}]}
        self.assertEqual(moments.event_bonus(m, None, ev)["wert"], 8.0)
        self.assertEqual(moments.event_bonus({"wert": 5.0, "clips": []}, "just chatting", ev)["wert"], 5.0)
        ev = {**ev, "star_bonus": 6, "stars": ["lebron", "sza"]}
        self.assertEqual(moments.event_bonus({"wert": 5.0, "clips": []}, "KAI X LEBRON JAMES", ev)["wert"], 11.0)
        self.assertIsNone(moments.star_name("at the plaza szabo", ev))

    def test_laenge_kurz_oder_lang(self):
        cfg = json.loads((Path(__file__).parent.parent / "config.json").read_text())
        for sec, ok in ((14, False), (15, True), (20, True), (40, False), (61, True), (72, True), (80, False)):
            self.assertEqual(render.length_ok(sec, cfg), ok, sec)

    def test_chat_oben_abschneiden(self):
        self.assertIn("crop=1920:1080:0:0", render.layout({}, 0, 1920, 1080))
        self.assertIn("crop=1920:702:0:378", render.layout({"oben_weg": 0.35}, 0, 1920, 1080))

    def test_immer_mit_rand(self):
        segs = [{"von": 0, "bis": 5, "layout": "crop"}, {"von": 5, "bis": 9}, {"von": 9, "bis": 12, "layout": "split"}]
        self.assertEqual(render.missing_border(segs, 1920, 1080), [0])
        self.assertEqual(render.missing_border(segs, 1080, 1920), [])


class Classics(unittest.TestCase):
    def test_groups_clips_of_one_spot_and_drops_weak_ones(self):
        c = lambda i, v, t, n: {"id": i, "titel": i, "views": n, "vod_sekunde": t, "vod_id": v}
        got = moments.group_classics([c("a", "1", 100, 4000), c("b", "1", 130, 900), c("c", "2", 110, 5000), c("d", "1", 900, 50)], 3000)
        self.assertEqual([(m["vod_id"], m["sekunde"], len(m["clips"])) for m in got], [("2", 130, 1), ("1", 120, 2)])


class Comments(unittest.TestCase):
    def test_only_harmless_replies_pass(self):
        import comments
        ok = [comments.problem(t) is None for t in ("nah he folded instantly 😭", "", "x" * 151, "check www.foo.bar", "go to kick.com", "@n3on look")]
        self.assertEqual(ok, [True, False, False, False, False, False])


class Prep(unittest.TestCase):
    def test_only_needed_segments(self):
        pl = '#EXTM3U\n#EXT-X-MAP:URI="i.mp4"\n' + "".join(f"#EXTINF:10.0,\n{n}.mp4\n" for n in range(9))
        init, parts, first = prep.pick_segments(pl, "https://h/a/x.m3u8", 25, 41)
        self.assertEqual((init, [p[-5] for p in parts], first), ("https://h/a/i.mp4", ["2", "3", "4"], 20.0))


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


class Youtube(unittest.TestCase):
    def test_zeitstempel_werden_zusammengelegt(self):
        import youtube
        c = [{"text": "1:08:00 Bro rizzing", "like_count": 68}, {"text": "1:08:10 lol\n55:30 meets them", "like_count": 1}]
        s = youtube.spots(c)
        self.assertEqual([(x["sekunde"], x["nennungen"]) for x in s], [(3330, 1), (4080, 2)])
        self.assertEqual(s[1]["text"], "Bro rizzing")


class State(unittest.TestCase):
    P = {"quelle_id": "x", "streamer": "N3on", "hook": "h", "caption": "c", "buffer_id": "b", "geplant": "2026-12-20T19:00:00+01:00"}

    def test_never_twice(self):
        posts = state.add([], self.P)
        with self.assertRaises(SystemExit):
            state.add(posts, self.P)

    def test_abgleich_findet_beitrag_und_meldet_fehlende(self):
        a, b = {**self.P, "caption": "He really asked Biggie \U0001f62d Who wins? #x", "zahlen": {}}, {**self.P, "caption": "Something else entirely", "zahlen": {}}
        fehlt = state.match([a, b], [{"title": "He really asked Biggie \U0001f62d Who wins? #x ...", "view_count": 9}], NOW)
        self.assertEqual((a["zahlen"]["aufrufe"], fehlt), (9, [b]))

    def test_gewichte_lernen_vorsichtig(self):
        alt = (NOW - timedelta(days=2)).isoformat()
        post = lambda s, v: {"streamer": s, "geplant": alt, "zahlen": {"aufrufe": v}}
        w = state.weights([post("A", 300)] * 5 + [post("B", 30000)] + [post("C", 3)] * 4, NOW)["streamer"]
        self.assertEqual((w["A"]["gewicht"], w["B"]["gewicht"], w["C"]["gewicht"]), (1.0, 1.8, 0.6))
        self.assertGreater(moments.learned({"streamer": "B", "wert": 5}, w)["wert"], 5)
        self.assertEqual(moments.learned({"streamer": "neu", "wert": 5}, w)["wert"], 5)

    def test_report_ignores_posts_under_a_day(self):
        posts = state.numbers(state.add([], self.P), {"buffer_id": "b", "aufrufe": 500})
        goal = {"follower": 10000, "aufrufe_30_tage": 100000}
        self.assertIn("500 von 100000", state.report(posts, NOW, goal))
        posts[0]["geplant"] = NOW.isoformat()
        self.assertIn("Noch keine", state.report(posts, NOW, goal))


if __name__ == "__main__":
    unittest.main()
