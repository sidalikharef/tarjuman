import os, tempfile, wave, array

from cicada.core.model_manager import ModelSpec, _model_ready, model_status, DownloadState
from cicada.core.translator import Translator


class FakeLing:
    usable = False

    def chat(self, *a, **k):
        raise AssertionError('network called')


class FakeLocal:
    stt_ready = True
    translation_ready = True

    def can_translate(self, source, target):
        return True

    def transcribe(self, path, language=None):
        class R:
            lang = 'en'
            text = 'hello world'
            segments = []
        return R()

    def translate(self, text, source, target):
        return f'{text}->{target}'


def _wav_bytes():
    path = tempfile.mktemp(suffix='.wav')
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(16000)
        w.writeframes(array.array('h', [0] * 1600).tobytes())
    b = open(path, 'rb').read()
    os.unlink(path)
    return b


def test_model_ready_ct2_layout():
    d = tempfile.mkdtemp()
    for name, data in [('config.json', '{}'), ('model.bin', 'x'), ('shared_vocabulary.json', '{}'), ('source.spm', 'x'), ('target.spm', 'x')]:
        open(os.path.join(d, name), 'wb').write(data.encode() if isinstance(data, str) else data)
    s = ModelSpec('x-en', 'translate', 'x', '1', ('x', 'en'))
    s = ModelSpec('x-en', 'translate', 'x', '1', ('x', 'en'), repo='', files=(), license='', notes='')
    # override path by subclass-like trick
    class S:
        kind = 'translate'
        path = d
    assert _model_ready(S())


def test_model_ready_marian_layout():
    d = tempfile.mkdtemp()
    for name in ['config.json', 'pytorch_model.bin', 'source.spm', 'target.spm']:
        open(os.path.join(d, name), 'wb').write(b'x')
    class S:
        kind = 'translate'
        path = d
    assert _model_ready(S())


def test_model_not_ready_partial():
    d = tempfile.mkdtemp()
    open(os.path.join(d, 'config.json'), 'wb').write(b'x')
    open(os.path.join(d, 'source.spm'), 'wb').write(b'x')
    class S:
        kind = 'translate'
        path = d
    assert not _model_ready(S())


def test_local_only_hear_does_not_call_cloud():
    t = Translator(FakeLing())
    t.local = FakeLocal()
    t.local_only = True
    t.google_off = True
    h = t.hear(_wav_bytes(), 'fr', 'en')
    assert h is not None
    assert h.original == 'hello world'
    assert h.translation == 'hello world->fr'


def test_local_only_translate_blocks_google():
    t = Translator(FakeLing())
    t.local = FakeLocal()
    t.local_only = True
    t.google_off = True
    t._google = lambda *a, **k: (_ for _ in ()).throw(AssertionError('google called'))
    out = t.translate('hello', 'en', 'fr', t.SENTENCE)
    assert out == 'hello->fr'
