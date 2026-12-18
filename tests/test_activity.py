from datetime import date
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from scripts import activity, core
from scripts.activity import parse_calendar,snapshot

class ActivityTests(unittest.TestCase):
    def test_dates_and_counts_are_read_from_source_not_synthesized(self):
        html='<td id="a" data-date="2026-01-01" data-level="0"></td><tool-tip for="a">No contributions on January 1st.</tool-tip><td id="b" data-date="2026-01-02" data-level="3"></td><tool-tip for="b">1,234 contributions on January 2nd.</tool-tip>'
        days=parse_calendar(html,'2026-01-01','2026-01-02')
        self.assertEqual([d['count'] for d in days],[0,1234])
        result=snapshot('js05157',2026,html=html,today=date(2026,1,2))
        self.assertEqual(result['total'],1234)
    def test_missing_days_or_changed_tooltips_fail_closed(self):
        with self.assertRaises(ValueError):parse_calendar('','2026-01-01','2026-01-02')
        with self.assertRaises(ValueError):parse_calendar('<td id="x" data-date="2026-01-01" data-level="2"></td>','2026-01-01','2026-01-01')

    def test_refresh_does_not_commit_only_a_new_fetch_timestamp(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            core.write_json(root/'config/publisher.json', {'public_repository':'example/blog'})
            path = root/'blog/_data/activity.json'
            previous = {'source':'github-public-profile','through':'2026-01-02','total':7,'fetched_at':'earlier'}
            core.write_json(path, previous)
            before = path.read_bytes()
            with patch.object(activity, 'snapshot', return_value={**previous, 'fetched_at':'later'}):
                self.assertEqual(activity.refresh(root, today=date(2026,1,2)), 'unchanged')
            self.assertEqual(path.read_bytes(), before)

    def test_failed_fetch_or_changed_markup_preserves_existing_calendar(self):
        for error in (OSError('offline'), ValueError('calendar-incomplete')):
            with self.subTest(error=type(error)), tempfile.TemporaryDirectory() as temp:
                root = Path(temp)
                core.write_json(root/'config/publisher.json', {'public_repository':'example/blog'})
                path = root/'blog/_data/activity.json'
                core.write_json(path, {'through':'2025-12-31','total':9})
                before = path.read_bytes()
                with patch.object(activity, 'snapshot', side_effect=error):
                    self.assertEqual(activity.refresh(root, today=date(2026,1,1)), 'unavailable')
                self.assertEqual(path.read_bytes(), before)

    def test_refresh_uses_current_year_and_real_returned_counts(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            core.write_json(root/'config/publisher.json', {'public_repository':'example/blog'})
            path = root/'blog/_data/activity.json'
            core.write_json(path, {'through':'2025-12-31','total':999})
            current = {'through':'2026-01-01','year':2026,'total':2,'days':[{'date':'2026-01-01','count':2,'level':1}]}
            with patch.object(activity, 'snapshot', return_value=current) as fetch:
                self.assertEqual(activity.refresh(root, today=date(2026,1,1)), 'updated')
            fetch.assert_called_once_with('example', 2026, today=date(2026,1,1))
            self.assertEqual(core.read_json(path), current)
