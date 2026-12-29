#!/usr/bin/env bash
# Google setup for teachers. Runs in Google Cloud Shell, in the teacher's own account:
#   1. Creates a Google Cloud project, or uses the one from an earlier run
#   2. Turns on the Google Drive API
#   3. Creates an API key that works with Google Drive only
#   4. Makes up LINK_SECRET and TEACHER_PIN
# It prints the three values on this screen. It does not save them or send them to anyone.
# Everything is inside main, so a download that stops halfway runs nothing.

set -euo pipefail

KEY_NAME='ielts-library-setup'
LOG=''

fail() {
  printf '\nCHƯA XONG: %s\n' "$1" >&2
  if [ -s "$LOG" ]; then
    printf '\nChi tiết lỗi từ Google:\n' >&2
    tail -n 5 "$LOG" >&2
  fi
  printf '\nBạn có thể chạy lại lệnh này. Nếu vẫn lỗi, hãy làm bằng tay theo Phần 3 của hướng dẫn.\n' >&2
  exit 1
}

# A new project can need a few seconds before Google accepts the next command.
try() {
  local n
  for n in 1 2 3 4; do
    if "$@" 2>"$LOG"; then return 0; fi
    [ "$n" = 4 ] || sleep 5
  done
  return 1
}

find_key() {
  gcloud services api-keys list --project="$1" --filter="displayName=$KEY_NAME" --format='value(name)' --limit=1
}

# Drive answers 404 for a made-up file when it accepts the key, and 400 or 403 when it does not.
key_works() {
  local n status
  for n in 1 2 3 4 5 6; do
    status=$(printf 'header = "X-Goog-Api-Key: %s"\n' "$1" |
      curl -s -m 10 -o /dev/null -w '%{http_code}' -K - 'https://www.googleapis.com/drive/v3/files/made-up-file-id') || true
    [ "$status" = 404 ] && return 0
    [ "$n" = 6 ] || sleep 10
  done
  return 1
}

main() {
  command -v gcloud >/dev/null || fail 'Hãy chạy lệnh này trong Google Cloud Shell: https://shell.cloud.google.com'
  export CLOUDSDK_CORE_DISABLE_PROMPTS=1
  LOG=$(mktemp)
  trap 'rm -f "$LOG"' EXIT

  cat <<'TEXT'

Cài đặt Google cho Thư viện lớp IELTS

Lệnh này sẽ làm trong tài khoản Google của bạn:
  - Tạo một dự án Google Cloud
  - Bật Google Drive API
  - Tạo một key chỉ dùng được với Google Drive
  - Tạo LINK_SECRET và TEACHER_PIN ngẫu nhiên

Lệnh này không cần thẻ ngân hàng, và không gửi các giá trị này cho ai.
Nếu Google hỏi quyền, hãy bấm Authorize.

TEXT
  read -rp 'Bấm Enter để bắt đầu, hoặc Ctrl+C để dừng. ' _

  local project key again=''

  printf '\n1/4 Đang chuẩn bị dự án...\n'
  project=$(try gcloud projects list --filter='projectId:ielts-library-* AND lifecycleState:ACTIVE' \
    --format='value(projectId)' --limit=1) ||
    fail 'Chưa vào được Google Cloud. Hãy mở https://console.cloud.google.com, đồng ý điều khoản, rồi chạy lại.'
  if [ -z "$project" ]; then
    project="ielts-library-$(openssl rand -hex 4)"
    gcloud projects create "$project" --name='ielts-library' >/dev/null 2>"$LOG" ||
      fail 'Chưa tạo được dự án. Hãy mở https://console.cloud.google.com, đồng ý điều khoản, rồi chạy lại.'
  fi
  printf '    Dự án: %s\n' "$project"

  printf '2/4 Đang bật Google Drive API. Có thể mất một phút...\n'
  try gcloud services enable drive.googleapis.com apikeys.googleapis.com --project="$project" >/dev/null ||
    fail 'Chưa bật được Google Drive API.'

  printf '3/4 Đang tạo key...\n'
  key=$(try find_key "$project") || fail 'Chưa đọc được danh sách key.'
  if [ -n "$key" ]; then
    again=1
  else
    gcloud services api-keys create --project="$project" --display-name="$KEY_NAME" \
      --api-target=service=drive.googleapis.com >/dev/null 2>"$LOG" || fail 'Chưa tạo được key.'
    key=$(try find_key "$project") || fail 'Chưa đọc được key vừa tạo.'
    [ -n "$key" ] || fail 'Chưa thấy key vừa tạo. Hãy đợi một phút.'
  fi
  key=$(try gcloud services api-keys get-key-string "$key" --format='value(keyString)') || fail 'Chưa đọc được key.'
  [ -n "$key" ] || fail 'Chưa đọc được key.'

  printf '4/4 Đang thử key với Google Drive. Có thể mất một phút...\n'
  if key_works "$key"; then
    printf '    Key dùng được.\n'
  else
    printf '    Google chưa nhận key. Key mới có thể cần vài phút. Bạn cứ làm tiếp.\n'
  fi

  # Letters and digits only: Other characters can break when pasted.
  printf '\nXONG. Hãy lưu ba giá trị này vào chỗ an toàn:\n'
  printf '\nGOOGLE_API_KEY\n%s\n' "$key"
  printf '\nLINK_SECRET\n%s\n' "$(openssl rand -hex 32)"
  printf '\nTEACHER_PIN\n%s\n' "$(openssl rand -hex 8)"
  printf '\nLINK_SECRET và TEACHER_PIN chỉ hiện một lần. Google không lưu lại. Hãy chép trước khi đóng cửa sổ.\n'
  printf 'Không gửi ba giá trị này cho ai và không dán vào khung chat AI.\n'
  if [ -n "$again" ]; then
    printf '\nCHÚ Ý: Bạn đã chạy lệnh này trước đây. GOOGLE_API_KEY vẫn như cũ, hai giá trị kia là mới.\n'
    printf 'Nếu trang web đang chạy, đừng thay LINK_SECRET. Thay nó sẽ làm hỏng mọi link đã gửi.\n'
  fi
}

main "$@"
