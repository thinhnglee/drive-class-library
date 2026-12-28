// Every word the student sees. Vietnamese, with skill names in English.

import type { DriveErrorKind } from './drive.ts';
import type { Kind, Skill } from './parse.ts';

const skill: Record<Skill, string> = {
  Listening: 'Listening',
  Reading: 'Reading',
  Writing: 'Writing',
  Speaking: 'Speaking',
  General: 'Tài liệu khác',
};

const kind: Record<Kind, string> = {
  doc: 'Ghi chú',
  audio: 'Bài nghe',
  pdf: 'PDF',
  image: 'Hình ảnh',
  other: 'Loại khác',
};

const errorHelp: Record<DriveErrorKind, string> = {
  not_found: 'Không tìm thấy thư mục của lớp. Hãy kiểm tra lại đường link hoặc báo giảng viên.',
  forbidden: 'Thư mục của lớp chưa mở được. Hãy báo giảng viên.',
  rate_limited: 'Đang có nhiều người truy cập. Hãy đợi một phút rồi thử lại.',
  bad_request: 'Đường link lớp học không đúng. Hãy mở lại link giảng viên đã gửi.',
  other: 'Hãy kiểm tra kết nối mạng rồi thử lại.',
};

export const text = {
  appName: 'Thư viện lớp IELTS',
  homeHelp: 'Hãy mở đường link lớp học mà giảng viên đã gửi trong nhóm Zalo.',

  skill,
  kind,
  weekdays: ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'],
  session: (dayMonth: string) => `Buổi ${dayMonth}`,
  month: (monthYear: string) => `Tháng ${monthYear}`,
  fileCount: (n: number) => `${n} tài liệu`,

  latest: 'Buổi mới nhất',
  openSession: 'Mở buổi học',
  allSessions: 'Tất cả buổi học',
  backToClass: 'Về trang lớp',
  notes: 'Ghi chú buổi học',

  filters: 'Tìm tài liệu',
  searchLabel: 'Tên tài liệu',
  skillLabel: 'Kỹ năng',
  typeLabel: 'Loại tài liệu',
  all: 'Tất cả',
  clearFilters: 'Xóa bộ lọc',
  found: (files: number, sessions: number) => `Tìm thấy ${files} tài liệu trong ${sessions} buổi`,
  noMatch: 'Không có tài liệu phù hợp.',

  listen: 'Nghe',
  view: 'Xem',
  download: 'Tải về',
  actionLabel: (action: string, name: string) => `${action} ${name}, mở trong tab mới`,

  loading: 'Đang tải tài liệu…',
  errorTitle: 'Chưa tải được tài liệu',
  errorHelp,
  retry: 'Thử lại',
  emptyTitle: 'Lớp chưa có tài liệu',
  emptyHelp: 'Tài liệu sẽ hiện ở đây sau khi giảng viên tải lên.',
  noSessionTitle: 'Không có tài liệu cho buổi này',
  noSessionHelp: 'Hãy chọn một buổi khác ở trang lớp.',
};
