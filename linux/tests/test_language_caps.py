import os, unittest
sys_path = os.path.dirname(os.path.dirname(__file__))
if sys_path not in __import__('sys').path:
    __import__('sys').path.insert(0, sys_path)

from cicada.core.language_caps import (
    can_recognize, can_speak, can_translate, exposed_source_codes, exposed_target_codes,
    get, is_rtl, provider_notes, PRIORITY_CODES,
)


class LanguageCaps(unittest.TestCase):
    def test_target_languages_present(self):
        for code in ["ar", "en", "fr", "it", "zh"]:
            self.assertIsNotNone(get(code))

    def test_priority_languages_cover_requested_set(self):
        self.assertEqual(("ar", "en", "fr", "it", "zh"), PRIORITY_CODES)

    def test_arabic_is_rtl(self):
        ar = get("ar")
        self.assertTrue(ar.rtl)
        self.assertTrue(is_rtl("ar"))
        self.assertTrue(is_rtl("ar-DZ"))

    def test_darija_is_experimental(self):
        dz = get("ar-DZ")
        self.assertIsNotNone(dz)
        self.assertTrue(dz.experimental)
        self.assertTrue(dz.rtl)
        self.assertIn("Experimental", provider_notes("ar-DZ", "local"))

    def test_bidirectional_translation_matrix_for_priority_languages(self):
        for source in ["ar", "en", "fr", "it", "zh"]:
            for target in ["ar", "en", "fr", "it", "zh"]:
                self.assertTrue(can_translate(source, target))

    def test_exposed_sources_include_priority_languages_and_auto(self):
        codes = exposed_source_codes()
        self.assertEqual("auto", codes[0])
        for code in ["ar", "en", "fr", "it", "zh"]:
            self.assertIn(code, codes)
        self.assertIn("ar-DZ", codes)

    def test_exposed_targets_include_priority_languages(self):
        codes = exposed_target_codes()
        for code in ["ar", "en", "fr", "it", "zh"]:
            self.assertIn(code, codes)

    def test_recognition_capability_is_explicit(self):
        self.assertTrue(can_recognize("auto"))
        self.assertTrue(can_recognize("en"))
        self.assertTrue(can_recognize("ar"))
        self.assertTrue(can_recognize("it"))

    def test_speech_capability_is_honest(self):
        self.assertTrue(can_speak("en"))
        self.assertFalse(can_speak("ar"))
        self.assertFalse(can_speak("it"))


if __name__ == "__main__":
    unittest.main()
