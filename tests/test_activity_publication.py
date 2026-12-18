"""Daily activity refresh must not consume a CS slot or require a new CS topic."""
import copy
import io
import json
import os
import unittest
from datetime import timedelta
from contextlib import redirect_stdout, redirect_stderr
from unittest.mock import patch

from scripts import activity, cli, core, maintenance, notion
import test_publisher as fixture


class ActivityPublicationTests(unittest.TestCase):
    setUp = fixture.PublisherTests.setUp
    tearDown = fixture.PublisherTests.tearDown
    write_catalog = fixture.PublisherTests.write_catalog
    publish = fixture.PublisherTests.publish
    state = fixture.PublisherTests.state

    def run_publish(self, fetch):
        core.write_json(self.root/'config/publication_policy.json', {'allowed_topic_ids':[t['topic_id'] for t in self.topics]})
        def at_fixture_date(*args, **kwargs):
            return core.prepare(*args, now=self.now, **kwargs)
        stdout, stderr = io.StringIO(), io.StringIO()
        with patch.dict(os.environ, {'NOTION_API_KEY':'test','NOTION_PARENT_PAGE_ID':'test','CONTENT_REPO_TOKEN':'test','GITHUB_OUTPUT':''}), \
             patch.object(cli, 'git', return_value=''), patch.object(cli, 'commit') as commit, \
             patch.object(cli, 'prepare', side_effect=at_fixture_date), \
             patch.object(notion, 'preflight', return_value={'checked':'test fixture'}), \
             patch.object(activity, 'snapshot', side_effect=fetch), \
             redirect_stdout(stdout), redirect_stderr(stderr):
            code = cli.main(['prepare','--root',str(self.root),'--private',str(self.private),'--mode','publish','--commit'])
        self.assertEqual(code, 0, stderr.getvalue())
        return json.loads(stdout.getvalue().splitlines()[-1]), commit

    def test_new_topic_is_selected_before_calendar_changes(self):
        def fetch(*args, **kwargs):
            self.assertEqual(set(self.state()['topics']), {'test-001'})
            return {'source':'github-public-profile','through':'2026-10-27','total':3}
        result, commit = self.run_publish(fetch)
        self.assertEqual((result['action'], result['topic_id']), ('new','test-001'))
        self.assertEqual(result['activity'], 'updated')
        self.assertTrue(result['needs_blog'])
        self.assertEqual(len(self.state()['topics']), 1)
        commit.assert_called_once()

    def test_same_day_calendar_update_deploys_without_second_topic(self):
        self.publish()
        state = self.state()
        state['topics']['test-001'].update(notion_status='complete', blog_status='complete')
        core.write_json(self.root/'.publisher/state.json', state)
        core.write_json(self.root/maintenance.SITE_FILE, {'deployed_digest':maintenance.site_digest(self.root)})
        before = copy.deepcopy(state)
        result, commit = self.run_publish(lambda *a, **k: {'source':'github-public-profile','through':'2026-10-27','total':3})
        self.assertEqual(result['action'], 'daily-limit')
        self.assertIsNone(result['topic_id'])
        self.assertTrue(result['needs_blog'])
        self.assertFalse(result['needs_notion'])
        self.assertEqual(self.state(), before)
        self.assertTrue(maintenance.site_pending(self.root))
        commit.assert_called_once()

    def test_calendar_outage_does_not_block_new_cs_publication(self):
        path = self.root/'blog/_data/activity.json'
        core.write_json(path, {'through':'2026-10-26','total':2})
        before = path.read_bytes()
        def offline(*a, **k):
            raise OSError('offline')
        result, commit = self.run_publish(offline)
        self.assertEqual((result['action'],result['activity']), ('new','unavailable'))
        self.assertEqual(path.read_bytes(), before)
        self.assertEqual(set(self.state()['topics']), {'test-001'})
        commit.assert_called_once()

    def test_calendar_refresh_continues_after_all_cs_topics_are_published(self):
        state = self.state()
        state['topics'] = {t['topic_id']:dict(topic_id=t['topic_id'],
            published_date=(self.now.date()-timedelta(days=i+1)).isoformat(),content_hash=core.digest(t['topic_id']),
            github_status='complete',notion_status='complete',blog_status='complete') for i,t in enumerate(self.topics)}
        core.write_json(self.root/'.publisher/state.json', state)
        result, commit = self.run_publish(lambda *a, **k: {'source':'github-public-profile','through':'2026-10-27','total':3})
        self.assertEqual(result['action'], 'exhausted')
        self.assertIsNone(result['topic_id'])
        self.assertTrue(result['needs_blog'])
        self.assertFalse(result['needs_notion'])
        self.assertEqual(self.state(), state)
        commit.assert_called_once()

    def test_dry_run_has_no_calendar_fetch_or_mutation(self):
        with patch.object(activity, 'snapshot') as fetch, redirect_stdout(io.StringIO()):
            code = cli.main(['prepare','--root',str(self.root),'--private',str(self.private)])
        self.assertEqual(code, 0)
        fetch.assert_not_called()
        self.assertFalse((self.root/'blog/_data/activity.json').exists())
        self.assertEqual(self.state()['topics'], {})
