"""Run with: python3 -m unittest discover -s tests"""

import os
import shutil
import subprocess
import tempfile
import time
import unittest
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent


class Case(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.home = Path(folder.name)
        self.env = {k: v for k, v in os.environ.items() if not k.startswith(("RIG_", "GIT_"))}
        self.env |= {"HOME": str(self.home), "RIG_RUN_MIN_FREE_GB": "0", "RIG_RUN_SLOTS": "1"}

    def call(self, *args, **options):
        return subprocess.run(
            [str(arg) for arg in args], env=self.env, capture_output=True, text=True, timeout=30, **options
        )


class RigRun(Case):
    run_ = REPO / "bin/rig-run"

    def test_passes_the_exit_status_on(self):
        self.assertEqual(self.call(self.run_, "--", "sh", "-c", "exit 7").returncode, 7)

    def test_second_command_waits_for_the_first(self):
        log = self.home / "log"
        first = subprocess.Popen(
            [self.run_, "--", "sh", "-c", f"echo a >>{log}; sleep 2; echo b >>{log}"], env=self.env
        )
        while not log.exists():
            time.sleep(0.05)
        second = self.call(self.run_, "--", "sh", "-c", f"echo c >>{log}")
        first.wait()
        self.assertEqual(log.read_text().split(), ["a", "b", "c"])
        self.assertIn("waiting", second.stderr)

    def test_nested_command_does_not_deadlock(self):
        self.assertEqual(self.call(self.run_, "--", self.run_, "--", "true").returncode, 0)

    def test_status_shows_the_program_and_not_its_arguments(self):
        self.assertEqual(self.call(self.run_, "--status").stdout, "slot 1: free\n")
        result = self.call(self.run_, "--", "sh", "-c", f"{self.run_} --status # hidden-argument")
        self.assertIn("slot 1: sh (pid", result.stdout)
        self.assertNotIn("hidden-argument", result.stdout)

    def test_rejects_bad_settings(self):
        self.env["RIG_RUN_SLOTS"] = "0"
        self.assertEqual(self.call(self.run_, "--", "true").returncode, 2)


class SyncSkills(Case):
    def setUp(self):
        super().setUp()
        self.repo = self.home / "repo"
        (self.repo / "bin").mkdir(parents=True)
        shutil.copy(REPO / "bin/rig-sync-skills", self.repo / "bin")
        (self.repo / "corefiles").mkdir()
        (self.repo / "corefiles/AGENTS.md").write_text("rules\n")
        for name in ("one", "two"):
            (self.repo / "skills" / name).mkdir(parents=True)
            (self.repo / "skills" / name / "SKILL.md").write_text(name)
        self.skills = self.home / ".claude/skills"

    def sync(self, *args):
        return self.call(self.repo / "bin/rig-sync-skills", *args)

    def test_installs_everywhere_and_then_has_nothing_to_do(self):
        self.assertEqual(self.sync("--check").returncode, 1)
        self.assertFalse(self.skills.exists())
        self.assertEqual(self.sync().returncode, 0)
        self.assertEqual((self.home / ".codex/skills/two/SKILL.md").read_text(), "two")
        self.assertEqual((self.home / ".claude/CLAUDE.md").read_text(), "rules\n")
        self.assertEqual(self.sync("--check").returncode, 0)

    def test_removes_its_own_skills_only(self):
        self.sync()
        (self.skills / "mine").mkdir()
        shutil.rmtree(self.repo / "skills/two")
        self.assertEqual(self.sync().returncode, 0)
        self.assertFalse((self.skills / "two").exists())
        self.assertTrue((self.skills / "mine").exists())
        backups = self.home / ".local/state/rig-sync-skills/backup"
        self.assertTrue(list(backups.glob("*/.claude/skills/two/SKILL.md")))

    def test_leaves_a_foreign_file_alone_until_adopted(self):
        mine = self.home / ".claude/CLAUDE.md"
        mine.parent.mkdir(parents=True)
        mine.write_text("mine\n")
        self.assertEqual(self.sync().returncode, 1)
        self.assertEqual(mine.read_text(), "mine\n")
        self.assertFalse(self.skills.exists())
        self.assertEqual(self.sync("--adopt").returncode, 0)
        self.assertEqual(mine.read_text(), "rules\n")

    def test_missing_agents_file_keeps_the_installed_one(self):
        self.sync()
        (self.repo / "corefiles/AGENTS.md").unlink()
        self.assertEqual(self.sync().returncode, 0)
        self.assertTrue((self.home / ".claude/CLAUDE.md").exists())


class PublicCheck(Case):
    def setUp(self):
        super().setUp()
        self.repo = self.home / "repo"
        self.git("init", "-q", str(self.repo), where=self.home)
        self.commit("a.txt", "hello, listen on 127.0.0.1\n")

    def git(self, *args, where=None):
        identity = ["-c", "user.name=x", "-c", "user.email=x@users.noreply.github.com"]
        self.assertEqual(self.call("git", "-C", where or self.repo, *identity, *args).returncode, 0)

    def commit(self, name, text):
        (self.repo / name).write_text(text)
        self.git("add", "-A")
        self.git("commit", "-qm", "change")

    def check_repo(self, *args):
        return self.call(REPO / "bin/rig-public-check", *args, self.repo)

    def test_clean_repository_passes(self):
        result = self.check_repo()
        self.assertEqual(result.returncode, 0, result.stdout)

    def test_finds_private_details_that_were_deleted_again(self):
        # Built from parts, so that this file does not trip the check itself.
        address, token = ".".join(["10", "1", "2", "3"]), "ghp" + "_" + "a" * 36
        self.commit("b.txt", f"{address}\n{token}\n")
        self.commit("b.txt", "gone\n")
        result = self.check_repo()
        self.assertEqual(result.returncode, 1)
        self.assertIn("b.txt:1: IPv4 address", result.stdout)
        self.assertIn("b.txt:2: token", result.stdout)
        self.assertNotIn(token, result.stdout)

    def test_uses_the_denylist(self):
        deny = self.home / "deny.txt"
        deny.write_text("Hello\n")
        result = self.check_repo("--deny", deny)
        self.assertEqual(result.returncode, 1)
        self.assertIn("denylist line 1", result.stdout)


if __name__ == "__main__":
    unittest.main()
