# SPDX-License-Identifier: Apache-2.0
"""Compute the next calendar version (CalVer) of the explorer.

Releases are versioned YY.M.MICRO, for example 26.12.0:

  YY     two-digit UTC year (26 for 2026)
  M      UTC month, 1-12, without a leading zero
  MICRO  release counter within that month, starting at 0

The format is valid SemVer, which npm (package.json) and Helm (Chart.yaml) both
require: neither accepts a leading zero, so the month is never zero-padded.
Versions only increase over time, so they also sort correctly after the
v24.x-v26.x tags made before the switch to CalVer.

Usage:
  calver.py next [--date YYYY-MM-DD] [--ref REF]

Prints the next version, without the "v" prefix, for REF (default HEAD).
"""

import argparse
import datetime
import re
import subprocess
import sys

RELEASE_TAG = re.compile(r"^v?(\d+)\.(\d+)\.(\d+)$")


class CalVerError(Exception):
  pass


def parse_release_tags(tags):
  """Return the (major, minor, patch) tuples of the plain release tags.

  Pre-release and other non-release tags are ignored.
  """
  versions = []
  for tag in tags:
    match = RELEASE_TAG.match(tag.strip())
    if match:
      versions.append(tuple(int(part) for part in match.groups()))
  return versions


def next_version(tags, today):
  """Return the next YY.M.MICRO version string for the given date."""
  year = today.year % 100
  month = today.month
  versions = parse_release_tags(tags)

  this_month = [micro for (y, m, micro) in versions if (y, m) == (year, month)]
  micro = max(this_month) + 1 if this_month else 0
  candidate = (year, month, micro)

  # A tag above the candidate means the clock is behind the newest release or a
  # tag outside the CalVer scheme was pushed. Releasing anyway would publish a
  # version that sorts below an existing one.
  newest = max(versions, default=None)
  if newest is not None and newest > candidate:
    raise CalVerError(
      "Existing tag v%d.%d.%d is newer than the computed version v%d.%d.%d."
      % (newest + candidate)
    )

  return "%d.%d.%d" % candidate


def git_lines(*args):
  result = subprocess.run(
    ["git", *args], check=True, capture_output=True, text=True
  )
  return [line for line in result.stdout.splitlines() if line.strip()]


def main(argv=None):
  parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
  subcommands = parser.add_subparsers(dest="command", required=True)
  next_parser = subcommands.add_parser("next", help="print the next version")
  next_parser.add_argument(
    "--date",
    type=datetime.date.fromisoformat,
    help="release date (YYYY-MM-DD); defaults to today in UTC",
  )
  next_parser.add_argument(
    "--ref", default="HEAD", help="commit to release (default: HEAD)"
  )
  args = parser.parse_args(argv)

  today = args.date or datetime.datetime.now(datetime.timezone.utc).date()

  released = parse_release_tags(git_lines("tag", "--points-at", args.ref))
  if released:
    raise CalVerError(
      "%s is already released as v%d.%d.%d." % ((args.ref,) + max(released))
    )

  print(next_version(git_lines("tag", "--list"), today))


if __name__ == "__main__":
  try:
    main()
  except CalVerError as error:
    print("error: %s" % error, file=sys.stderr)
    sys.exit(1)
