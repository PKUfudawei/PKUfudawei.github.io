import importlib.util
import json
import unittest
from unittest.mock import patch

spec = importlib.util.spec_from_file_location('updater', 'scripts/update_dashboards.py')
updater = importlib.util.module_from_spec(spec)
spec.loader.exec_module(updater)


class UpdaterTests(unittest.TestCase):
    def test_aa_missing_slug_does_not_abort_snapshot(self):
        payload = '0:' + json.dumps({'initialModels': [
            {'name': 'New model', 'intelligenceIndex': 62.4, 'modelCreatorName': 'Lab'},
            {'name': 'Linked model', 'slug': 'linked', 'intelligenceIndex': 60},
        ]})
        html = '<script>self.__next_f.push(' + json.dumps([1, payload]) + ')</script>'
        with patch.object(updater, 'fetch', return_value=html):
            result = updater.artificial_analysis()
        self.assertEqual(len(result['items']), 2)
        self.assertEqual(result['items'][0]['url'], result['url'])
        self.assertTrue(result['items'][1]['url'].endswith('/models/linked'))

    def test_livebench_release_variable_and_weights(self):
        responses = iter([
            '<script src="./static/js/main.example.js"></script>',
            'arbitraryName=["20261014","20261106"];',
            '{"A":["a1","a2"],"B":["b"],"_overall_weights":{"B":2}}',
            'model,a1,a2,b\none,20,40,90\ntwo,60,60,60\n',
        ])
        with patch.object(updater, 'fetch', side_effect=lambda _: next(responses)):
            result = updater.livebench()
        self.assertEqual(result['source_date'], '2026-11-06')
        self.assertEqual(result['items'][0]['name'], 'one')
        self.assertEqual(result['items'][0]['score'], 70)

    def test_livebench_missing_categories_follow_official_available_mean(self):
        self.assertEqual(updater.livebench_score({'a':'40','b':'-'}, {'A':['a'],'B':['b']}, {'A':2}), 40)
        self.assertIsNone(updater.livebench_score({'a':'NaN'}, {'A':['a']}, {}))

    def test_arena_denied_access_is_not_a_success(self):
        with patch.object(updater, 'fetch', return_value='Warning: Target URL returned error 403: Forbidden'):
            with self.assertRaisesRegex(ValueError, 'denied automated access'):
                updater.arena()

    def test_failed_source_keeps_last_success_and_records_attempt(self):
        import tempfile
        from pathlib import Path
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / 'data.json'
            old = {'updated_at': '2026-10-22T00:00:00Z', 'items': [{'name':'Old model'}]}
            output.write_text(json.dumps({'arena': old}))
            with patch.object(updater, 'OUTPUT', output), patch.object(updater, 'conferences', return_value={'items': []}), patch.object(updater, 'artificial_analysis', return_value={'items': []}), patch.object(updater, 'livebench', return_value={'items': []}), patch.object(updater, 'arena', side_effect=ValueError('HTTP 403')):
                updater.main()
            result = json.loads(output.read_text())
            self.assertEqual(result['arena'], old)
            self.assertEqual(result['refresh']['arena']['status'], 'error')
            self.assertEqual(result['refresh']['arena']['attempted_at'], updater.stamp())


if __name__ == '__main__':
    unittest.main()
