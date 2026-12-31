import unittest
from pathlib import Path
from unittest.mock import Mock

import server


ROOT = Path(__file__).resolve().parents[1]


class RoomAndQueueRegressionTests(unittest.TestCase):
    def setUp(self):
        self.room = server.new_room("regression-room", server._hash_password("246810"))
        self.room["host_token_hash"] = "host-hash"
        self.room["host_expires_at"] = server.time.time() + 600
        self.room["host_seen"] = server.time.time()
        self.room["now"] = {
            "id": "current-1", "videoId": "abcdefghijk", "title": "เพลงปัจจุบัน",
            "author": "ศิลปิน", "thumb": "https://img.youtube.com/vi/abcdefghijk/hqdefault.jpg",
            "duration": 240, "by": "guest-a",
        }
        self.room["playing"] = True
        self.room["pos"] = 42
        self.room["at"] = server.time.time()
        self.room["queue"] = [{
            "id": "queued-1", "videoId": "lmnopqrstuv", "title": "เพลงถัดไป",
            "author": "ศิลปินสอง", "thumb": "https://img.youtube.com/vi/lmnopqrstuv/hqdefault.jpg",
            "duration": 180, "by": "guest-a",
        }]

    def test_room_pin_hash_accepts_correct_pin_and_rejects_wrong_pin(self):
        self.assertTrue(server._verify_password("246810", self.room["password"]))
        self.assertFalse(server._verify_password("000000", self.room["password"]))

    def test_public_state_contains_current_track_queue_and_playback(self):
        guest = {"id": "guest-a", "nickname": "ผู้ฟัง"}
        state = server.public_state(self.room, guest)
        self.assertEqual(state["room"], "regression-room")
        self.assertEqual(state["now"]["id"], "current-1")
        self.assertEqual([item["id"] for item in state["queue"]], ["queued-1"])
        self.assertTrue(state["queue"][0]["mine"])
        self.assertTrue(state["playback"]["playing"])
        self.assertEqual(state["playback"]["pos"], 42)
        self.assertNotIn("host_token_hash", state)

    def test_room_state_rejects_unauthenticated_viewer(self):
        handler = object.__new__(server.Handler)
        handler._guest = Mock(return_value=None)
        handler._is_admin = Mock(return_value=False)
        handler._is_host = Mock(return_value=False)
        handler._json = Mock()
        with self.assertRaises(server.GuestJoinRequired):
            server.Handler._room_state(handler, self.room, None)

    def test_room_state_allows_authenticated_guest_read(self):
        handler = object.__new__(server.Handler)
        guest = {"id": "guest-a", "nickname": "ผู้ฟัง"}
        handler._guest = Mock(return_value=guest)
        handler._is_admin = Mock(return_value=False)
        handler._is_host = Mock(return_value=False)
        handler._json = Mock(side_effect=lambda status, payload, cookies=(): (status, payload, cookies))
        status, payload, _ = server.Handler._room_state(handler, self.room, None)
        self.assertEqual(status, 200)
        self.assertEqual(payload["room"], "regression-room")
        self.assertEqual(payload["queue"][0]["title"], "เพลงถัดไป")

    def test_qr_endpoint_generates_svg(self):
        svg = server.Handler._qr_svg("https://example.test/r/regression-room")
        self.assertIn(b"<svg", svg)
        self.assertIn(b"</svg>", svg)

    def test_room_names_reject_url_path_injection(self):
        self.assertTrue(server.valid_name("regression-room"))
        self.assertFalse(server.valid_name("../other-room"))
        self.assertFalse(server.valid_name("room?admin=1"))


class RealSongRatingRegressionTests(unittest.TestCase):
    def test_rating_requires_completed_track_and_unique_guest_vote(self):
        source = (ROOT / "server.py").read_text(encoding="utf-8")
        self.assertIn('if path == "/wm/rate":', source)
        self.assertIn('type(rating) is not int or not 1 <= rating <= 5', source)
        self.assertIn('guest["id"] in votes', source)
        self.assertIn('room.setdefault("completed_tracks", [])', source)
        self.assertIn('"ratingPrompt": _rating_prompt(room, viewer)', source)

    def test_guest_prompt_posts_real_rating_to_server(self):
        script = (ROOT / "public" / "guest.js").read_text(encoding="utf-8")
        self.assertIn('const item = S?.ratingPrompt;', script)
        self.assertIn('api("/wm/rate"', script)
        self.assertIn('ให้คะแนนเพลงที่เล่นจบ', script)

class MinimalModeRegressionTests(unittest.TestCase):
    def test_minimal_mode_keeps_exit_control_visible_below_full_height_stage(self):
        css = (ROOT / "public" / "style.css").read_text(encoding="utf-8")
        host = (ROOT / "public" / "host.html").read_text(encoding="utf-8")
        script = (ROOT / "public" / "host.js").read_text(encoding="utf-8")
        self.assertIn('id="cMinimal"', host)
        self.assertIn('enabled ? "ออกจาก Minimal" : "Minimal Mode"', script)
        self.assertIn('grid-template-rows: minmax(0, 1fr) auto', css)
        self.assertIn('max-height: min(38dvh, 300px)', css)
        self.assertIn('overflow-y: auto', css)


class SecondScreenRegressionTests(unittest.TestCase):
    def test_second_screen_is_guest_authenticated_and_uses_guest_sse(self):
        source = (ROOT / "server.py").read_text(encoding="utf-8")
        self.assertIn('if path.startswith("/screen/"):', source)
        self.assertIn('if not self._guest(room):', source)
        self.assertIn('return self._static("screen.html")', source)
        self.assertIn('if role == "guest":', source)

    def test_second_screen_has_no_second_player_or_mutation_controls(self):
        page = (ROOT / "public" / "screen.html").read_text(encoding="utf-8")
        script = (ROOT / "public" / "screen.js").read_text(encoding="utf-8")
        self.assertNotIn('id="player"', page)
        self.assertNotIn("new YT.Player", script)
        self.assertNotIn("iframe", script.lower())
        self.assertIn('new EventSource("/wm/events?role=guest&room="', script)
        self.assertIn('fetch("/wm/room?room="', script)
        self.assertNotIn('method: "POST"', script)
        self.assertNotIn('"/wm/host/', script)

    def test_second_screen_uses_text_nodes_for_room_content(self):
        script = (ROOT / "public" / "screen.js").read_text(encoding="utf-8")
        self.assertIn('title.textContent = item.title', script)
        self.assertIn('$("title").textContent = now ? now.title', script)


if __name__ == "__main__":
    unittest.main()
