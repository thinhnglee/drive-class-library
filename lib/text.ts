// Every word the student sees, in Vietnamese and English. config.json picks the language.

import { config, DEFAULTS } from './config.ts';
import type { DriveErrorKind } from './drive.ts';
import type { Kind } from './parse.ts';

// 'Kỹ năng' suits the four IELTS skills only.
const ownCategories = JSON.stringify(config.categories) !== JSON.stringify(DEFAULTS.categories);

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
  not_found: 'Không tìm thấy thư mục của lớp. Hãy kiểm tra lại link hoặc báo giảng viên.',
  forbidden: 'Chưa mở được thư mục của lớp. Hãy báo giảng viên.',
  rate_limited: 'Đang có nhiều người truy cập. Hãy đợi một phút rồi thử lại.',
  bad_request: 'Link lớp học không đúng. Hãy mở lại link giảng viên đã gửi.',
  other: 'Hãy kiểm tra kết nối mạng rồi thử lại.',
};

const vi = {
  appName: config.name || 'Thư viện lớp IELTS',
  homeTitle: 'Mở lớp của bạn',
  homeHelp: 'Hãy mở link lớp học giảng viên đã gửi trong nhóm Zalo.',

  other: 'Tài liệu khác',
  kind,
  decimal: ',',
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
  skillLabel: ownCategories ? 'Danh mục' : 'Kỹ năng',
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
  notFoundHelp: 'Link không đúng hoặc đã thay đổi. Hãy mở lại link giảng viên đã gửi trong nhóm Zalo.',

  // Footer, shown only when config.json fills it in
  teacher: (name: string) => `Giảng viên: ${name}`,
  phone: (number: string) => `Điện thoại: ${number}`,
  zalo: 'Nhắn tin qua Zalo',
  website: 'Trang web',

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
    shortPin: 'Chưa tạo được link vì TEACHER_PIN quá ngắn. Hãy đổi TEACHER_PIN thành ít nhất 12 ký tự ngẫu nhiên trên Vercel, rồi chọn Redeploy.',
    wrongPin: 'Mã PIN không đúng.',
    notConfigured: 'Ứng dụng chưa được cài đặt xong. Hãy kiểm tra GOOGLE_API_KEY và LINK_SECRET (ít nhất 32 ký tự).',
    linkLabel: 'Link gửi cho học viên',
    copy: 'Sao chép link',
    copied: 'Đã sao chép link.',
    copyFailed: 'Chưa sao chép được. Link đã được chọn sẵn. Hãy sao chép bằng tay.',
    keepLinkTitle: 'Hãy lưu lại link này',
    keepLink: [
      'Ví dụ, ghim link trong nhóm Zalo.',
      'Nếu mất link, hãy mở lại trang /new và tạo lại.',
      'Cùng một thư mục luôn cho cùng một link.',
      'Nếu LINK_SECRET bị đổi, mọi link sẽ ngừng hoạt động.',
    ],
    classProblem: {
      bad_link: 'Link thư mục lớp không đúng. Hãy mở thư mục trên Google Drive rồi sao chép lại link.',
      not_shared: 'Chưa đọc được thư mục lớp. Trên Google Drive, hãy chia sẻ thư mục này. Chọn "Bất kỳ ai có đường liên kết" và "Người xem", rồi thử lại.',
      failed: 'Chưa kiểm tra được thư mục lớp. Hãy đợi một phút rồi thử lại.',
    },
    root: {
      public: 'Thư mục gốc đang công khai. Hãy đổi về "Bị hạn chế".',
      locked: 'Thư mục gốc đã được khóa đúng.',
      bad_link: 'Link thư mục gốc không đúng. Hãy sao chép lại link trên Google Drive.',
      same_as_class: 'Link thư mục gốc trùng với link thư mục lớp. Hãy dán link của thư mục chứa các lớp.',
      failed: 'Chưa kiểm tra được thư mục gốc. Hãy đợi một phút rồi thử lại.',
    },
  },
};

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const enKindCount: Record<Kind, [string, string?]> = {
  doc: ['note'],
  audio: ['audio file'],
  pdf: ['PDF'],
  image: ['image'],
  other: ['other file'],
};

const en: typeof vi = {
  appName: config.name || 'IELTS Class Library',
  homeTitle: 'Open your class',
  homeHelp: 'Open the class link your teacher sent in the Zalo group.',

  other: 'Other materials',
  kind: { doc: 'Note', audio: 'Audio', pdf: 'PDF', image: 'Image', other: 'Other' },
  decimal: '.',
  weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  session: (dayMonth) => `Session ${dayMonth}`,
  month: (monthYear) => `Month ${monthYear}`,
  monthShort: (month) => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][Number(month) - 1],
  fileCount: (n) => count(n, 'file'),
  kindCount: (n, k) => count(n, ...enKindCount[k]),

  latest: 'Latest session',
  openSession: 'Open session',
  allSessions: 'All sessions',
  backToClass: 'Back to class',
  notes: 'Session notes',

  filters: 'Find materials',
  searchLabel: 'Search by file name',
  filterButton: (active) => (active ? `Filter (${active})` : 'Filter'),
  skillLabel: ownCategories ? 'Category' : 'Skill',
  typeLabel: 'File type',
  all: 'All',
  clearFilters: 'Clear filters',
  found: (files, sessions) => `Found ${count(files, 'file')} in ${count(sessions, 'session')}`,
  noMatch: 'No matching files.',

  listen: 'Listen',
  view: 'View',
  download: 'Download',
  actionLabel: (action, name) => `${action} ${name}, opens in a new tab`,

  loading: 'Loading materials…',
  errorTitle: 'Could not load the materials',
  errorHelp: {
    not_found: 'The class folder was not found. Check the link or tell your teacher.',
    forbidden: 'The class folder could not be opened. Tell your teacher.',
    rate_limited: 'Many people are using the app. Wait a minute, then try again.',
    bad_request: 'The class link is not correct. Open the link your teacher sent again.',
    other: 'Check your internet connection, then try again.',
  },
  retry: 'Try again',
  emptyTitle: 'No materials yet',
  emptyHelp: 'Materials will appear here after your teacher uploads them.',
  noSessionTitle: 'No materials for this session',
  noSessionHelp: 'Choose another session on the class page.',

  notFoundTitle: 'Page not found',
  notFoundHelp: 'The link is wrong or has changed. Open the link your teacher sent in the Zalo group again.',

  teacher: (name) => `Teacher: ${name}`,
  phone: (number) => `Phone: ${number}`,
  zalo: 'Message on Zalo',
  website: 'Website',

  maker: {
    title: 'Create a class link',
    help: 'Paste the class folder link from Google Drive to create a link for students.',
    classLabel: 'Class folder link',
    rootLabel: 'Root folder link (optional)',
    rootHelp: 'Used to check that the root folder is locked.',
    pinLabel: 'Teacher PIN',
    submit: 'Check and create link',
    checking: 'Checking…',
    shortPin: 'You cannot create links yet because TEACHER_PIN is too short. Change TEACHER_PIN to at least 12 random characters on Vercel, then choose Redeploy.',
    wrongPin: 'The PIN is not correct.',
    notConfigured: 'The app is not fully set up. Check GOOGLE_API_KEY and LINK_SECRET (at least 32 characters).',
    linkLabel: 'Link for students',
    copy: 'Copy link',
    copied: 'Link copied.',
    copyFailed: 'Could not copy. The link is selected. Copy it by hand.',
    keepLinkTitle: 'Save this link',
    keepLink: [
      'For example, pin it in the Zalo group.',
      'If you lose it, open /new and create it again.',
      'The same folder always gives the same link.',
      'If LINK_SECRET changes, all links stop working.',
    ],
    classProblem: {
      bad_link: 'The class folder link is not correct. Open the folder in Google Drive and copy the link again.',
      not_shared: 'The class folder could not be read. Share it in Google Drive. Choose "Anyone with the link" and "Viewer", then try again.',
      failed: 'The class folder could not be checked. Wait a minute, then try again.',
    },
    root: {
      public: 'The root folder is public. Change it to "Restricted".',
      locked: 'The root folder is locked correctly.',
      bad_link: 'The root folder link is not correct. Copy the link from Google Drive again.',
      same_as_class: 'The root folder link is the same as the class folder link. Paste the link of the folder that holds your classes.',
      failed: 'The root folder could not be checked. Wait a minute, then try again.',
    },
  },
};

export const languages = { vi, en };
export const text = languages[config.language];
