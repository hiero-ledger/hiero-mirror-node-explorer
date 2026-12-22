# SPDX-License-Identifier: Apache-2.0
import datetime
import unittest

from calver import CalVerError, next_version, parse_release_tags

LEGACY_TAGS = ["v24.15.0", "v25.1.1", "v26.1.1", "v26.2.0"]


def on(year, month, day=15):
  return datetime.date(year, month, day)


class NextVersionTest(unittest.TestCase):

  def test_first_release_after_a_gap_of_several_months(self):
    # v26.2.0 was cut in July 2026: a single SemVer bump could only reach 26.3.0.
    self.assertEqual("26.12.0", next_version(LEGACY_TAGS, on(2026, 12)))

  def test_second_release_in_the_same_month(self):
    tags = LEGACY_TAGS + ["v26.12.0"]
    self.assertEqual("26.12.1", next_version(tags, on(2026, 12, 31)))

  def test_micro_uses_the_highest_tag_of_the_month(self):
    tags = LEGACY_TAGS + ["v26.12.0", "v26.12.9", "v26.12.10", "v26.12.2"]
    self.assertEqual("26.12.11", next_version(tags, on(2026, 12)))

  def test_new_month_resets_micro(self):
    tags = LEGACY_TAGS + ["v26.11.0", "v26.11.1"]
    self.assertEqual("26.12.0", next_version(tags, on(2026, 12, 1)))

  def test_year_rollover(self):
    tags = LEGACY_TAGS + ["v26.12.0", "v26.12.1"]
    self.assertEqual("27.1.0", next_version(tags, on(2027, 1, 1)))

  def test_month_has_no_leading_zero(self):
    self.assertEqual("27.3.0", next_version(LEGACY_TAGS, on(2027, 3)))

  def test_no_tags(self):
    self.assertEqual("26.12.0", next_version([], on(2026, 12)))

  def test_ignores_non_release_tags(self):
    tags = LEGACY_TAGS + ["v26.12.0-rc.1", "v99.0.0-alpha.1", "latest", "v1.2"]
    self.assertEqual("26.12.0", next_version(tags, on(2026, 12)))

  def test_accepts_tags_without_v_prefix(self):
    self.assertEqual("26.12.1", next_version(["26.12.0"], on(2026, 12)))

  def test_refuses_when_a_newer_tag_exists(self):
    tags = LEGACY_TAGS + ["v27.0.0"]
    with self.assertRaisesRegex(CalVerError, "v27.0.0 is newer than"):
      next_version(tags, on(2026, 12))

  def test_refuses_when_the_clock_is_behind_the_newest_release(self):
    tags = LEGACY_TAGS + ["v26.12.0"]
    with self.assertRaises(CalVerError):
      next_version(tags, on(2026, 11, 30))


class ParseReleaseTagsTest(unittest.TestCase):

  def test_parses_numerically(self):
    self.assertEqual([(26, 12, 10)], parse_release_tags(["v26.12.10\n"]))


if __name__ == "__main__":
  unittest.main()
