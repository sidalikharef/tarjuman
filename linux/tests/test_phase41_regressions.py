from __future__ import annotations

import os
import shutil
import sys
import tempfile
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

from cicada.core import strings  # noqa: E402
from cicada.core.support import Paths  # noqa: E402


class StringsFallbackTests(unittest.TestCase):
    def test_missing_translation_falls_back_to_english_not_chinese_key(self):
        # simulate: English has the key, French does not
        root = tempfile.mkdtemp()
        try:
            en = os.path.join(root, "en.lproj")
            fr = os.path.join(root, "fr.lproj")
            os.makedirs(en)
            os.makedirs(fr)
            with open(os.path.join(en, "Linux.strings"), "w", encoding="utf-8") as f:
                f.write('"新建会议" = "New meeting";\n')
            # fr file intentionally missing the key
            with open(os.path.join(fr, "Linux.strings"), "w", encoding="utf-8") as f:
                f.write('"别的" = "Autre";\n')
            strings.load("fr", [root])
            self.assertEqual("New meeting", strings.L("新建会议"))
        finally:
            shutil.rmtree(root, ignore_errors=True)

    def test_chinese_ui_keeps_chinese_key(self):
        root = tempfile.mkdtemp()
        try:
            zh = os.path.join(root, "zh-Hans.lproj")
            os.makedirs(zh)
            with open(os.path.join(zh, "Linux.strings"), "w", encoding="utf-8") as f:
                f.write('"你好" = "你好";\n')
            strings.load("zh-Hans", [root])
            self.assertEqual("你好", strings.L("你好"))
            self.assertEqual("缺失", strings.L("缺失"))
        finally:
            shutil.rmtree(root, ignore_errors=True)


class ModelManagerPathTests(unittest.TestCase):
    def test_hf_token_uses_config_path(self):
        home = tempfile.mkdtemp()
        old = Paths.home_override
        Paths.home_override = home
        try:
            from cicada.core import model_manager
            self.assertIsNone(model_manager._hf_token())
            model_manager.save_hf_token("abc123")
            self.assertEqual("abc123", model_manager._hf_token())
            model_manager.save_hf_token("")
            self.assertIsNone(model_manager._hf_token())
        finally:
            Paths.home_override = old
            shutil.rmtree(home, ignore_errors=True)


if __name__ == "__main__":
    unittest.main()
