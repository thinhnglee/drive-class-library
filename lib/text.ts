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

// In a count, as in '2 bài nghe · 1 PDF'
const kindCount: Record<Kind, string> = {
  doc: 'ghi chú',
  audio: 'bài nghe',
  pdf: 'PDF',
  image: 'ảnh',
  other: 'tài liệu khác',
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
  homeTitle: 'Mở lớp của bạn',
  homeHelp: 'Hãy mở đường link lớp học mà giảng viên đã gửi trong nhóm Zalo.',

  skill,
  kind,
  weekdays: ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'],
  session: (dayMonth: string) => `Buổi ${dayMonth}`,
  month: (monthYear: string) => `Tháng ${monthYear}`,
  monthShort: (month: string) => `Th ${month}`,
  fileCount: (n: number) => `${n} tài liệu`,
  kindCount: (n: number, k: Kind) => `${n} ${kindCount[k]}`,

  latest: 'Buổi mới nhất',
  openSession: 'Mở buổi học',
  allSessions: 'Tất cả buổi học',
  backToClass: 'Về trang lớp',
  notes: 'Ghi chú buổi học',

  filters: 'Tìm tài liệu',
  searchLabel: 'Tìm theo tên tài liệu',
  filterButton: (active: number) => (active ? `Lọc (${active})` : 'Lọc'),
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

  notFoundTitle: 'Không tìm thấy trang',
  notFoundHelp: 'Đường link không đúng hoặc đã thay đổi. Hãy mở lại link giảng viên đã gửi trong nhóm Zalo.',

  // Link maker, for the teacher
  maker: {
    title: 'Tạo link cho lớp',
    help: 'Dán link thư mục lớp trên Google Drive để tạo link gửi cho học viên.',
    classLabel: 'Link thư mục lớp',
    rootLabel: 'Link thư mục gốc (không bắt buộc)',
    rootHelp: 'Dùng để kiểm tra thư mục gốc đã khóa chưa.',
    pinLabel: 'Mã PIN giảng viên',
    submit: 'Kiểm tra và tạo link',
    checking: 'Đang kiểm tra…',
    wrongPin: 'Mã PIN không đúng.',
    notConfigured: 'Ứng dụng chưa được cài đặt xong: thiếu GOOGLE_API_KEY, hoặc LINK_SECRET thiếu hay ngắn hơn 32 ký tự.',
    linkLabel: 'Link gửi cho học viên',
    copy: 'Sao chép link',
    copied: 'Đã sao chép link.',
    copyFailed: 'Chưa sao chép được. Link đã được chọn sẵn, hãy sao chép bằng tay.',
    classProblem: {
      bad_link: 'Link thư mục lớp không đúng. Hãy mở thư mục trên Google Drive rồi sao chép lại link.',
      not_shared: 'Chưa đọc được thư mục lớp. Trên Google Drive, hãy chia sẻ thư mục này ở chế độ "Bất kỳ ai có đường liên kết", quyền "Người xem", rồi thử lại.',
      failed: 'Chưa kiểm tra được thư mục lớp. Hãy đợi một phút rồi thử lại.',
    },
    root: {
      public: 'Thư mục gốc đang công khai, hãy đổi về "Bị hạn chế".',
      locked: 'Thư mục gốc đã được khóa đúng.',
      bad_link: 'Link thư mục gốc không đúng nên chưa kiểm tra được.',
      same_as_class: 'Link thư mục gốc trùng với link thư mục lớp. Hãy dán link của thư mục chứa các lớp.',
      failed: 'Chưa kiểm tra được thư mục gốc. Hãy đợi một phút rồi thử lại.',
    },
  },
};
