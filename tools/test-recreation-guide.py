"""Offline checks for the recreation instructions and the read-only media auditor."""
import copy
from pathlib import Path
import re
import runpy
import unittest

ROOT = Path(__file__).resolve().parents[1]
GUIDE = ROOT / "skills" / "vigilio-recrear-audio"
AUDIT = runpy.run_path(str(GUIDE / "scripts" / "arreglo.py"))


class GuideTests(unittest.TestCase):
    def test_local_references(self):
        for path in GUIDE.rglob("*.md"):
            body = path.read_text("utf-8")
            for link in re.findall(r"\]\(([^)]+)\)", body):
                filename, _, anchor = link.partition("#")
                if "://" in filename:
                    continue
                target = (path.parent / filename).resolve() if filename else path
                self.assertTrue(target.is_file(), str(target))
                if anchor:
                    headings = re.findall(r"^#+ (.+)$", target.read_text("utf-8"), re.M)
                    slugs = [re.sub(r"[^\w -]", "", h.lower()).replace(" ", "-") for h in headings]
                    self.assertIn(anchor, slugs, link)

    def test_media_links(self):
        # Multiple roles and aliases can reference the same bytes.
        project = {
            "tracks": [{"id": "synth", "frozenAssetIds": [{"assetId": "a"}]},
                       {"id": "kit"}, {"id": "keys", "pluginParams": {"zones": [{"assetId": "a"}]}}],
            "clips": [{"kind": "audio", "track": 0, "assetId": "a", "takes": [{"assetId": "b"}]}],
            "drumRacks": {"kit": [{"wavAssetId": "b", "layers": [{"wavAssetId": "a"}]}]},
            "serumStates": {"synth": {"patch": {"AwtId": "a", "NsmpId": "a",
                                              "lab": {"Czones": [{"assetId": "b"}]}}}}
        }
        before = copy.deepcopy(project)
        manifest = {"assets": {"a": {"path": "1.wav"}, "b": {"path": "2.wav"}}}
        hashes = {"1.wav": "same", "2.wav": "same"}
        inventory = AUDIT["media_inventory"](project, manifest, hashes)
        self.assertEqual(set(inventory), {"same"})
        self.assertEqual(project, before)
        self.assertEqual(inventory["same"], {
            ("synth", role): 1 for role in ("clip", "toma", "Freeze", "A · wtId", "N · smpId", "C · Multi")
        } | {("kit", "pad"): 1, ("kit", "capa de pad"): 1, ("keys", "zona"): 1})
        for source in (project["clips"][0]["takes"][0], project["tracks"][0]["frozenAssetIds"][0],
                       project["serumStates"]["synth"]["patch"]["lab"]["Czones"][0]):
            previous = source["assetId"]
            source["assetId"] = "missing"
            with self.assertRaisesRegex(ValueError, "Medio sin declarar"):
                AUDIT["media_inventory"](project, manifest, hashes)
            source["assetId"] = previous


if __name__ == "__main__":
    unittest.main()
