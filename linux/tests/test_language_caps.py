import os, unittest
sys_path = os.path.dirname(os.path.dirname(__file__))
if sys_path not in __import__('sys').path:
    __import__('sys').path.insert(0, sys_path)

from cicada.core.language_caps import can_recognize, can_speak, can_translate, exposed_source_codes, get, is_rtl


class LanguageCaps(unittest.TestCase):
    def test_target_languages_present(self):
        for code in ["ar", "en", "fr", "it", "zh"]:
            self.assertIsNotNone(get(code))

    def test_arabic_is_rtl_and_not_exposed_for_stt_tts(self):
        ar = get("ar")
        self.assertTrue(ar.rtl)
        self.assertFalse(ar.speech_recognition)
        self.assertFalse(ar.speech_synthesis)
        self.assertTrue(is_rtl("ar"))

    def test_bidirectional_translation_matrix_for_supported_flags(self):
        for source in ["ar", "en", "fr", "it", "zh"]:
            for target in ["ar", "en", "fr", "it", "zh"]:
                self.assertTrue(can_translate(source, target))

    def test_exposed_sources_are_validated_only(self):
        self.assertEqual(["en", "fr", "zh"], exposed_source_codes())
        self.assertTrue(can_recognize("en"))
        self.assertFalse(can_recognize("ar"))
        self.assertFalse(can_recognize("it"))

    def test_speech_requires_supported_tts(self):
        self.assertTrue(can_speak("en"))
        self.assertFalse(can_speak("ar"))
        self.assertFalse(can_speak("it"))


if __name__ == "__main__":
    unittest.main()
