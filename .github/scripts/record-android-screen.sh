#!/bin/bash

# Records the screen of the connected Android device or emulator while a command runs, then pulls the recording
# into <output-dir>. It is used by the E2E workflows to keep a video of the Maestro run as a workflow artifact.
# The recording stays on the runner: nothing is sent to an external service.
#
# `adb shell screenrecord` stops after 180 seconds, so the run is recorded in segments of up to 170 seconds
# (e2e-recording-001.mp4, e2e-recording-002.mp4, ...). A recording problem never changes the result: the script
# always exits with the status of the command.
#
# Usage: record-android-screen.sh <output-dir> <command> [args...]

set -uo pipefail

if [[ $# -lt 2 ]]; then
  echo "Usage: $0 <output-dir> <command> [args...]" >&2
  exit 2
fi

OUTPUT_DIR="$1"
shift

DEVICE_DIR=/sdcard/e2e-recording
SEGMENT_SECONDS=170
STOP_FILE="$(mktemp -u)"

mkdir -p "$OUTPUT_DIR"
adb shell "rm -rf $DEVICE_DIR && mkdir -p $DEVICE_DIR"

record_segments() {
  local segment=0 file
  while [[ ! -e "$STOP_FILE" ]]; do
    segment=$((segment + 1))
    file="$DEVICE_DIR/e2e-recording-$(printf '%03d' "$segment").mp4"
    # 720x1280 keeps the files small and the encoding cheap for the emulator.
    if ! adb shell screenrecord --size 720x1280 --bit-rate 4000000 --time-limit "$SEGMENT_SECONDS" "$file" \
      && [[ ! -e "$STOP_FILE" ]]; then
      echo "screenrecord failed, the rest of the run is not recorded" >&2
      return
    fi
    # Move each finished segment off the emulator so a long run does not fill its storage and break the app under
    # test. A segment that could not be pulled stays on the device and is pulled again at the end.
    adb pull "$file" "$OUTPUT_DIR/" && adb shell rm -f "$file"
  done
}

record_segments > "$OUTPUT_DIR/screenrecord.log" 2>&1 &
RECORDER_PID=$!

"$@"
STATUS=$?

# screenrecord only finishes the current file when it is interrupted, so stop it with SIGINT instead of killing adb.
# The signal is repeated in case a new segment was starting when the command finished.
touch "$STOP_FILE"
for _ in $(seq 1 30); do
  kill -0 "$RECORDER_PID" 2> /dev/null || break
  adb shell pkill -INT screenrecord > /dev/null 2>&1
  sleep 1
done
# If the recorder is still running, stop its adb child too: killing only the subshell would leave it running.
if kill -0 "$RECORDER_PID" 2> /dev/null; then
  pkill -P "$RECORDER_PID" 2> /dev/null
  kill "$RECORDER_PID" 2> /dev/null
fi
wait "$RECORDER_PID" 2> /dev/null
rm -f "$STOP_FILE"

for file in $(adb shell ls "$DEVICE_DIR" | tr -d '\r'); do
  adb pull "$DEVICE_DIR/$file" "$OUTPUT_DIR/" || echo "Could not pull $file from the device" >&2
done

exit "$STATUS"
