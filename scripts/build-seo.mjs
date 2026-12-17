import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import base from '../base.json' with { type: 'json' }
import landmarks from '../landmarks.json' with { type: 'json' }
import { titles, info } from '../content.js'
import { hikes } from '../hallasan.js'
import { languages, strings } from '../locales.js'
import { articles } from '../articles.js'

const DOMAIN = 'https://oulai.com'
const EMAIL = 'macy@dotmail.com'
const OG_IMAGE = `${DOMAIN}/og-cover.jpg`
const TODAY = new Date().toISOString().slice(0, 10)

const LANGS = [
  { i: 0, code: 'zh-CN', short: 'zh', og: 'zh_CN', prefix: '', name: languages[0] },
  { i: 1, code: 'en', short: 'en', og: 'en_US', prefix: '/en', name: languages[1] },
  { i: 2, code: 'ko', short: 'ko', og: 'ko_KR', prefix: '/ko', name: languages[2] },
  { i: 3, code: 'ja', short: 'ja', og: 'ja_JP', prefix: '/ja', name: languages[3] },
  { i: 4, code: 'ms', short: 'ms', og: 'ms_MY', prefix: '/ms', name: languages[4] },
]

const SEO = {
  homeTitle: [
    '济州偶来小路 27 条路线与汉拿山手绘地图 · 定位打卡｜Oulai',
    'Jeju Olle Trail & Hallasan Illustrated Map & GPS Tracker | Oulai',
    '제주올레길 27코스·한라산 일러스트 지도 및 GPS 체크인 | Oulai',
    '済州オルレ全27コース・漢拏山イラスト地図＆GPS記録｜Oulai',
    'Peta Ilustrasi Jeju Olle Trail & Hallasan · Daftar Masuk GPS | Oulai',
  ],
  homeDesc: [
    'Oulai 提供济州偶来小路 27 条路线（约 437 公里）与汉拿山 7 条步道手绘水彩地图，支持中文/英/韩/日/马来五语浏览、离线访问与前台 GPS 定位打卡。',
    'Explore all 27 Jeju Olle Trail courses (~437 km) and 7 Hallasan mountain trails on an interactive watercolor map with offline mode and privacy-first GPS check-ins.',
    '제주올레길 27개 코스(약 437km)와 한라산 7개 탐방로를 수채화 일러스트 지도로 탐색하고 오프라인 모드 및 GPS 위치 체크인으로 완주 기록을 남겨보세요.',
    '済州オルレ全27コース（約437km）と漢拏山7登山道を手描き水彩マップで探索。5言語・オフライン対応・GPSチェックインで歩いた記録を残せます。',
    'Terokai 27 laluan Jeju Olle (~437 km) dan 7 denai Hallasan pada peta cat air interaktif dengan mod luar talian serta daftar masuk GPS peribadi.',
  ],
  mapAlt: [
    '济州岛偶来小路 27 条徒步路线手绘水彩地图',
    'Hand-drawn watercolor map of all 27 Jeju Olle Trail hiking courses around Jeju Island',
    '제주도 올레길 27개 도보 여행 코스 수채화 일러스트 지도',
    '済州島オルレ全27トレッキングコースの手描き水彩イラスト地図',
    'Peta cat air ilustrasi 27 laluan kembara Jeju Olle di Pulau Jeju',
  ],
  hallaAlt: [
    '济州岛汉拿山 7 条登山步道手绘水彩地形图',
    'Hand-drawn watercolor map of the 7 Hallasan National Park hiking trails in Jeju',
    '제주 한라산 7개 탐방로 수채화 일러스트 지도',
    '済州・漢拏山7登山ルートの手描き水彩マップ',
    'Peta cat air ilustrasi 7 denai pendakian Gunung Hallasan di Jeju',
  ],
  guideTitle: [
    '济州偶来小路 27 条路线与汉拿山徒步全攻略｜Oulai',
    'Jeju Olle Trail & Hallasan Complete Trail Guide (36 Routes) | Oulai',
    '제주올레길 27코스·한라산 7코스 완전 가이드 | Oulai',
    '済州オルレ全27コース＆漢拏山7ルート完全ガイド｜Oulai',
    'Panduan Lengkap 27 Laluan Jeju Olle & 7 Denai Hallasan | Oulai',
  ],
  guideDesc: [
    '完整收录济州偶来小路 1–21 号线（含牛岛、加波岛、楸子岛及 A/B 分支）与汉拿山 7 条步道的里程、用时、难度、地标坐标与打卡规则。',
    'Compare every Jeju Olle Trail course (1–21 including Udo, Gapado, Chuja and A/B variants) and 7 Hallasan trails with distances, hiking times, difficulty and GPS checkpoints.',
    '제주올레 1~21코스(우도·가파도·추자도 및 A/B 분기 포함)와 한라산 7개 탐방로의 거리, 소요시간, 난이도, 경유지 좌표와 체크인 규칙을 한눈에 확인하세요.',
    '済州オルレ1〜21コース（牛島・加波島・楸子島・A/B分岐含む）と漢拏山7ルートの距離・所要時間・難易度・経由地座標を網羅したガイド。',
    'Bandingkan semua laluan Jeju Olle (1–21 termasuk Udo, Gapado, Chuja & laluan A/B) serta 7 denai Hallasan dengan jarak, masa, tahap kesukaran dan titik GPS.',
  ],
  hallaTitle: [
    '汉拿山 7 条登山步道攻略：城板岳、观音寺预约与路线对比｜Oulai',
    'Hallasan Hiking Trails Guide: 7 Routes, Crater Reservations & Maps | Oulai',
    '한라산 7개 탐방로 가이드: 성판악·관음사 예약 및 코스 비교 | Oulai',
    '漢拏山7登山ルート攻略：城板岳・観音寺の予約とコース比較｜Oulai',
    'Panduan 7 Denai Gunung Hallasan: Tempahan Puncak & Peta | Oulai',
  ],
  hallaDesc: [
    '对比济州汉拿山城板岳、观音寺（登顶白鹿潭需预约）、御里牧、灵室、顿乃克、御乘生岳与石窟庵 7 条步道的里程、单程时长、避难所坐标与打卡点。',
    'Compare all 7 Hallasan trails in Jeju: Seongpanak and Gwaneumsa (Baengnokdam summit with reservations), Eorimok, Yeongsil, Donnaeko, Eoseungsaengak and Seokguram.',
    '성판악·관음사(백록담 정상 예약 필수), 어리목, 영실, 돈내코, 어승생악, 석굴암 등 한라산 7개 탐방로의 거리, 편도 시간, 대피소 좌표와 난이도를 비교해 보세요.',
    '白鹿潭へ登頂できる城板岳・観音寺（要予約）をはじめ、御里牧・霊室・頓乃克・御乗生岳・石窟庵の漢拏山全7コースを比較解説します。',
    'Bandingkan 7 denai Hallasan di Jeju termasuk Seongpanak & Gwaneumsa ke kawah Baengnokdam (perlu tempahan), Eorimok, Yeongsil, Donnaeko, Eoseungsaengak dan Seokguram.',
  ],
  openMap: [
    '在手绘地图中打开',
    'Open interactive map',
    '일러스트 지도 열기',
    'イラスト地図を開く',
    'Buka peta interaktif',
  ],
  openRouteMap: [
    '在手绘地图中打开并定位打卡',
    'Open on map & GPS check-in',
    '지도에서 열고 GPS 체크인',
    '地図で開いてGPSチェックイン',
    'Buka pada peta & daftar masuk GPS',
  ],
  guideNav: ['路线全攻略', 'Trail Guide', '전체 가이드', 'コース攻略', 'Panduan Laluan'],
  hallaNav: ['汉拿山专题', 'Hallasan Guide', '한라산 가이드', '漢拏山ガイド', 'Panduan Hallasan'],
  newsNav: ['公告与文章', 'News & Articles', '공지·아티클', 'お知らせ・記事', 'Berita & Artikel'],
  homeNav: ['手绘地图', 'Interactive Map', '지도 홈', '地図ホーム', 'Peta Utama'],
  newsTitle: [
    '济州偶来小路公告与徒步文章｜最新路线动态与指南｜Oulai',
    'Jeju Olle Trail News, Notices & Hiking Articles | Oulai',
    '제주올레길 공지사항 및 도보 여행 아티클 | Oulai',
    '済州オルレのお知らせ・最新トレッキング記事｜Oulai',
    'Berita, Notis & Artikel Kembara Jeju Olle Trail | Oulai',
  ],
  newsDesc: [
    '查看 Oulai 整理的济州偶来小路最新公告、新手选线攻略、汉拿山登顶预约提醒与离线定位打卡指南，支持中英韩日马来五种语言。',
    'Read the latest Jeju Olle Trail notices, beginner route guides, Hallasan crater reservation tips and offline GPS check-in updates in five languages.',
    '제주올레길 최신 공지, 초보자 코스 추천 가이드, 한라산 백록담 예약 팁과 오프라인 GPS 체크인 안내를 5개 언어로 확인하세요.',
    '済州オルレの最新お知らせ、初心者向けコース選び、漢拏山予約のポイント、オフラインGPSチェックイン案内を5言語でお届けします。',
    'Baca notis terkini Jeju Olle Trail, panduan laluan pemula, tip tempahan puncak Hallasan dan kemas kini daftar masuk GPS luar talian dalam lima bahasa.',
  ],
  latestNewsHeading: ['最新公告与文章', 'Latest Notices & Articles', '최신 공지 및 아티클', '最新のお知らせ・記事', 'Notis & Artikel Terkini'],
  relatedTrailsHeading: ['文章提及的相关路线', 'Trails Featured in This Article', '관련 추천 코스', 'この記事で紹介したコース', 'Laluan Berkaitan dalam Artikel Ini'],
  prevArticle: ['上一篇', 'Previous article', '이전 글', '前の記事', 'Artikel sebelum'],
  nextArticle: ['下一篇', 'Next article', '다음 글', '次の記事', 'Artikel seterusnya'],
  allOlleHeading: [
    '济州偶来小路 27 条路线（含 A/B 分支共 29 段）',
    'All 27 Jeju Olle Trail Courses (29 Route Entries with A/B Variants)',
    '제주올레길 27개 코스 (A/B 분기 포함 29개 구간)',
    '済州オルレ全27コース（A/B分岐を含む全29区間）',
    '27 Laluan Jeju Olle (29 Entri Termasuk Cabang A/B)',
  ],
  allHallaHeading: [
    '汉拿山 7 条登山步道（H1 – H7）',
    '7 Hallasan Mountain Trails (H1 – H7)',
    '한라산 7개 탐방로 (H1 – H7)',
    '漢拏山7登山コース（H1 – H7）',
    '7 Denai Gunung Hallasan (H1 – H7)',
  ],
  distanceLabel: ['里程', 'Distance', '거리', '距離', 'Jarak'],
  timeLabel: ['预计用时', 'Duration', '소요 시간', '所要時間', 'Tempoh'],
  diffLabel: ['难度', 'Difficulty', '난이도', '難易度', 'Kesukaran'],
  stopsHeading: [
    '起终点与途中参考打卡点（GPS 坐标）',
    'Checkpoints & GPS Coordinates (Start, Waypoint, Finish)',
    '출발·경유·도착 체크인 지점 (GPS 좌표)',
    '起点・経由地・終点のチェックイン地点（GPS座標）',
    'Titik Daftar Masuk & Koordinat GPS',
  ],
  viewOnGmaps: ['在 Google 地图查看', 'Open in Google Maps', 'Google 지도에서 보기', 'Googleマップで見る', 'Buka di Google Maps'],
  prevTrail: ['上一条路线', 'Previous trail', '이전 코스', '前のコース', 'Laluan sebelum'],
  nextTrail: ['下一条路线', 'Next trail', '다음 코스', '次のコース', 'Laluan seterusnya'],
  otherVariant: ['同编号另一分支', 'Alternate A/B branch', '같은 번호 A/B 분기', '同番号の別分岐', 'Cabang A/B lain'],
  faqHeading: ['常见问题', 'Frequently Asked Questions', '자주 묻는 질문', 'よくある質問', 'Soalan Lazim'],
  contactLabel: ['联系邮箱', 'Contact', '문의 이메일', 'お問い合わせ', 'E-mel hubungan'],
  skip: ['跳到正文', 'Skip to content', '본문으로 이동', '本文へスキップ', 'Langkau ke kandungan'],
  overviewHeading: ['路线导览与风景看点', 'Trail Overview & Highlights', '코스 소개 및 볼거리', 'コース概要と見どころ', 'Gambaran & Tarikan Laluan'],
  checkinRuleHeading: ['GPS 前台定位打卡规则', 'GPS Check-in Rules', 'GPS 위치 체크인 규칙', 'GPSチェックインのルール', 'Peraturan Daftar Masuk GPS'],
  summitOnly: ['可登顶白鹿潭 · 需提前预约', 'Reaches Baengnokdam Summit · Reservation Required', '백록담 정상 코스 · 사전 예약 필수', '白鹿潭へ登頂可・要事前予約', 'Ke Puncak Baengnokdam · Tempahan Diperlukan'],
  notFoundTitle: ['页面未找到 · Oulai', 'Page Not Found | Oulai'],
  sitemapLabel: ['网站地图', 'Sitemap', '사이트맵', 'サイトマップ', 'Peta Laman'],
}

const FAQ_DATA = [
  [
    [
      '济州偶来小路一共有多少条路线、全长多少公里？',
      '济州偶来小路官方共有 27 条路线（编号 1 至 21 号线，含牛岛 1-1、7-1、加波岛 10-1、14-1、楸子岛 18-1/18-2，以及第 3、15 号线的 A/B 两种分支，共 29 个可打卡条目），环绕济州岛海岸、村庄与火山丘，全长约 437 公里。',
    ],
    [
      'Oulai 的 GPS 前台定位打卡范围和误差要求是多少？',
      '在浏览器前台开启定位打卡后，起点与终点的有效打卡半径为 1000 米，途中参考地标为 1500 米；系统仅接受定位精度误差不超过 500 米的样本，且位置核验完全在本机完成，不收集连续 GPS 轨迹。',
    ],
    [
      '汉拿山哪几条路线可以登顶白鹿潭？需要预约吗？',
      '汉拿山 7 条步道中，只有 H1 城板岳（9.6 km）与 H2 观音寺（8.7 km）两条线可登顶白鹿潭，必须提前在汉拿山官方探访系统预约并留意天气与封路公告；御里牧、灵室、顿乃克、御乘生岳和石窟庵无需登顶预约。',
    ],
    [
      '不注册账号或徒步途中没有网络可以用 Oulai 打卡吗？',
      '可以。浏览地图与游客打卡无需注册，记录保存在当前浏览器；首次联网加载完成离线缓存后，山野或海边断网时依然可以打开手绘地图、查阅指南并完成本地打卡。',
    ],
    [
      'Oulai 的打卡记录可以代替济州偶来官方护照盖章吗？',
      '不能。Oulai 是独立公益徒步记录工具，与济州偶来基金会及汉拿山管理机构无隶属关系。手绘地图与地标仅用于个人足迹纪念，出发前请以官方路线与现场标识为准。',
    ],
  ],
  [
    [
      'How many courses are on the Jeju Olle Trail and how long is it?',
      'The Jeju Olle Trail has 27 official courses (numbered 1 to 21 plus island and branch routes 1-1 Udo, 7-1, 10-1 Gapado, 14-1, 18-1/18-2 Chuja, and A/B variants on Routes 3 and 15 — 29 selectable segments in total) spanning roughly 437 km around Jeju Island.',
    ],
    [
      'What are the GPS check-in radius and accuracy limits on Oulai?',
      'Keep the page open in the foreground while checking in: start and finish endpoints use a 1000 m radius, optional midpoint waypoints use a 1500 m radius, and GPS fixes must have an accuracy of 500 m or better. Coordinates are checked locally on your device without storing raw tracks.',
    ],
    [
      'Which Hallasan trails reach the Baengnokdam crater and require reservations?',
      'Among the 7 Hallasan trails, only H1 Seongpanak (9.6 km) and H2 Gwaneumsa (8.7 km) reach the Baengnokdam crater rim and require advance booking via the official Hallasan reservation system. Eorimok, Yeongsil, Donnaeko, Eoseungsaengak and Seokguram do not go to the summit.',
    ],
    [
      'Can I use Oulai offline or without creating an account?',
      'Yes. Guest check-ins require no account and stay in your browser. Once loaded online and cached, the illustrated map, trail guide and local check-ins work offline when mobile signal drops on the trail.',
    ],
    [
      'Does Oulai replace the official Jeju Olle passport or trail navigation?',
      'No. Oulai is an independent nonprofit walking journal unaffiliated with the Jeju Olle Foundation or Hallasan authorities. Its hand-drawn map and stops are for personal records; always verify official detours and follow signs on the trail.',
    ],
  ],
  [
    [
      '제주올레길은 총 몇 개 코스이고 전체 거리는 얼마인가요?',
      '제주올레길은 1~21코스(우도 1-1, 7-1, 가파도 10-1, 14-1, 추자도 18-1·18-2 및 3·15코스 A/B 분기 포함 총 29개 구간)로 구성된 27개 정규 코스이며, 총 길이는 약 437km입니다.',
    ],
    [
      'Oulai GPS 체크인 반경과 위치 오차 기준은 어떻게 되나요?',
      '화면을 열어 둔 상태에서 시작점과 종점은 반경 1000m, 경유지는 반경 1500m 이내이고 위치 오차가 500m 이하일 때 체크인됩니다. 위치 확인은 기기 내에서만 처리되며 이동 경로는 저장하지 않습니다.',
    ],
    [
      '한라산 백록담 정상에 오를 수 있는 코스와 예약 여부는?',
      '한라산 7개 탐방로 중 H1 성판악(9.6km)과 H2 관음사(8.7km) 코스만 백록담 정상에 오를 수 있으며 사전 예약이 필수입니다. 어리목·영실·돈내코·어승생악·석굴암은 일반 탐방로입니다.',
    ],
    [
      '회원가입 없이 또는 오프라인에서도 이용할 수 있나요?',
      '네. 가입 없이 게스트 모드로 브라우저에 기록을 남길 수 있으며, 온라인에서 한 번 불러와 캐시된 후에는 통신이 약한 구간에서도 지도와 가이드 열람 및 체크인이 가능합니다.',
    ],
    [
      'Oulai 기록이 제주올레 공식 패스포트 스탬프를 대신하나요?',
      '아니요. Oulai는 제주올레 및 한라산 관리기관과 무관한 독립 비영리 프로젝트입니다. 일러스트 지도와 체크인은 개인 기록용이며, 출발 전 공식 우회 및 통제 공지를 확인하세요.',
    ],
  ],
  [
    [
      '済州オルレは全部で何コース、総距離はどれくらいですか？',
      '済州オルレは全27コース（1〜21コースに加え、牛島1-1、7-1、加波島10-1、14-1、楸子島18-1・18-2、および3・15コースのA/B分岐を含む全29区間）、総延長は約437kmです。',
    ],
    [
      'OulaiのGPSチェックイン範囲と測位誤差の条件は？',
      '画面を開いた状態で、起点・終点は半径1000m以内、経由地は半径1500m以内、かつ測位誤差500m以下のときに自動記録されます。位置判定は端末内のみで行われ、移動軌跡は保存しません。',
    ],
    [
      '漢拏山で白鹿潭山頂へ行けるコースと予約は必要ですか？',
      '全7ルートのうち、H1城板岳（9.6km）とH2観音寺（8.7km）のみ白鹿潭へ登頂でき、公式サイトでの事前予約が必要です。御里牧・霊室・頓乃克・御乗生岳・石窟庵は一般コースです。',
    ],
    [
      'アカウント登録なしやオフラインでも使えますか？',
      'はい。登録不要でブラウザ内に記録でき、一度オンラインでキャッシュを完了すれば電波の届かない区間でも地図・ガイド閲覧やローカル記録が利用できます。',
    ],
    [
      'Oulaiの記録は済州オルレ公式パスポートの代わりになりますか？',
      'いいえ。Oulaiは済州オルレ財団や漢拏山管理機関とは独立した非営利プロジェクトです。地図と記録は個人用であり、出発前に公式の迂回・入山規制情報をご確認ください。',
    ],
  ],
  [
    [
      'Berapakah jumlah laluan Jeju Olle Trail dan panjang keseluruhannya?',
      'Jeju Olle Trail mempunyai 27 laluan rasmi (Laluan 1 hingga 21 termasuk pulau Udo 1-1, 7-1, Gapado 10-1, 14-1, Chuja 18-1/18-2 serta cabang A/B pada Laluan 3 dan 15 — 29 segmen semuanya) sepanjang kira-kira 437 km.',
    ],
    [
      'Apakah jejari dan had ketepatan GPS untuk daftar masuk Oulai?',
      'Pastikan halaman dibuka di latar depan: titik mula dan tamat menggunakan jejari 1000 m, persinggahan 1500 m, dengan ralat GPS tidak melebihi 500 m. Semakan lokasi dibuat pada peranti tanpa menyimpan jejak GPS.',
    ],
    [
      'Denai Hallasan manakah yang sampai ke kawah Baengnokdam dan perlukan tempahan?',
      'Daripada 7 denai Hallasan, hanya H1 Seongpanak (9.6 km) dan H2 Gwaneumsa (8.7 km) menuju ke kawah Baengnokdam dan memerlukan tempahan awal di sistem rasmi Hallasan.',
    ],
    [
      'Bolehkah Oulai digunakan tanpa akaun atau di luar talian?',
      'Ya. Rekod tetamu tidak memerlukan pendaftaran dan disimpan dalam pelayar. Setelah dimuatkan secara dalam talian, peta ilustrasi, panduan dan daftar masuk tempatan boleh digunakan di luar talian.',
    ],
    [
      'Adakah rekod Oulai menggantikan pasport rasmi Jeju Olle?',
      'Tidak. Oulai ialah projek bukan untung bebas tanpa hubungan rasmi dengan Yayasan Jeju Olle atau pihak Hallasan. Sila rujuk pengumuman rasmi dan papan tanda di laluan sebelum memulakan perjalanan.',
    ],
  ],
]

const levels = ['all', 'easy', 'medium', 'hard']
const olleRoutes = base.map((r, k) => ({
  ...r,
  kind: 'olle',
  slug: r.id.toLowerCase(),
  name: titles[k],
  text: info[k],
  mid: landmarks[k].slice(2),
  points: [r.start, landmarks[k].slice(0, 2), r.end],
}))
const hallaRoutes = hikes.map((r) => ({
  ...r,
  kind: 'hallasan',
  slug: r.id.toLowerCase(),
}))
const allRoutes = [...olleRoutes, ...hallaRoutes]

const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')

const writeOut = (relPath, content) => {
  const full = 'dist/' + relPath.replace(/^\/+/, '')
  mkdirSync(dirname(full), { recursive: true })
  writeFileSync(full, content, 'utf8')
}

const langUrl = (langIdx, subPath = '/') => {
  const prefix = LANGS[langIdx].prefix
  const clean = subPath.startsWith('/') ? subPath : '/' + subPath
  if (clean === '/') return prefix ? `${prefix}/` : '/'
  return `${prefix}${clean}`
}

const absUrl = (langIdx, subPath = '/') => DOMAIN + langUrl(langIdx, subPath)

const durationText = (r, langIdx) => {
  const t = (k) => strings[k][langIdx]
  if (r.minutes) {
    const h = r.minutes >= 60 ? `${Math.floor(r.minutes / 60)} ${t('hour')}` : ''
    const m = r.minutes % 60 ? `${r.minutes % 60}${[' 分', ' min', '분', '分', ' min'][langIdx]}` : ''
    return `${t('oneway')} ${[h, m].filter(Boolean).join(' ')}`.trim()
  }
  return `${r.hours}–${r.hours + 1} ${t('hour')}`
}

const hreflangLinks = (subPath) =>
  LANGS.map((l) => `    <link rel="alternate" hreflang="${l.code}" href="${absUrl(l.i, subPath)}" />`).join('\n') +
  `\n    <link rel="alternate" hreflang="x-default" href="${absUrl(0, subPath)}" />`

const altLocalesMeta = (langIdx) =>
  LANGS.filter((l) => l.i !== langIdx)
    .map((l) => `    <meta property="og:locale:alternate" content="${l.og}" />`)
    .join('\n')

const trailTitle = (r, langIdx) => {
  const name = r.name[langIdx]
  if (r.kind === 'olle') {
    return [
      `济州偶来小路 ${r.id} 号线（${name}）徒步攻略、里程与打卡点｜Oulai`,
      `Jeju Olle Trail Route ${r.id} (${name}): Distance, Map & GPS Stops | Oulai`,
      `제주올레길 ${r.id}코스 (${name}) 거리·난이도·체크인 가이드 | Oulai`,
      `済州オルレ ${r.id}コース（${name}）距離・難易度・ガイド｜Oulai`,
      `Jeju Olle Laluan ${r.id} (${name}): Jarak, Peta & Titik GPS | Oulai`,
    ][langIdx]
  }
  return [
    `汉拿山 ${r.id} ${name}步道攻略：${r.km} km 里程、用时与打卡坐标｜Oulai`,
    `Hallasan ${r.id} ${name} Trail Guide: ${r.km} km, Time & GPS Stops | Oulai`,
    `한라산 ${r.id} ${name} 탐방로 가이드: ${r.km}km 거리·소요시간·좌표 | Oulai`,
    `漢拏山 ${r.id} ${name}コース攻略：${r.km}km・所要時間・座標｜Oulai`,
    `Denai Hallasan ${r.id} ${name}: ${r.km} km, Tempoh & Koordinat | Oulai`,
  ][langIdx]
}

const trailDesc = (r, langIdx) => {
  const dur = durationText(r, langIdx)
  const lvl = strings[levels[r.level]][langIdx]
  const story = r.text[langIdx]
  if (r.kind === 'olle') {
    return [
      `济州偶来小路 ${r.id} 号线（${r.name[0]}），全长 ${r.km} km，预计 ${dur}，难度${lvl}。${story}`,
      `Jeju Olle Trail Route ${r.id} (${r.name[1]}): ${r.km} km, ${dur}, ${lvl}. ${story}`,
      `제주올레길 ${r.id}코스 (${r.name[2]}): ${r.km}km, ${dur}, 난이도 ${lvl}. ${story}`,
      `済州オルレ${r.id}コース（${r.name[3]}）：${r.km}km、${dur}、難易度${lvl}。${story}`,
      `Laluan Jeju Olle ${r.id} (${r.name[4]}): ${r.km} km, ${dur}, ${lvl}. ${story}`,
    ][langIdx]
  }
  const summitNote =
    r.id === 'H1' || r.id === 'H2'
      ? [
          '可登顶白鹿潭（需提前预约）。',
          'Reaches Baengnokdam summit (reservation required). ',
          '백록담 정상 코스(사전 예약 필수). ',
          '白鹿潭登頂可（要予約）。',
          'Ke puncak Baengnokdam (tempahan diperlukan). ',
        ][langIdx]
      : ''
  return [
    `汉拿山 ${r.id} ${r.name[0]}步道，单程 ${r.km} km，${dur}，难度${lvl}。${summitNote}${story}`,
    `Hallasan ${r.id} ${r.name[1]} trail: ${r.km} km, ${dur}, ${lvl}. ${summitNote}${story}`,
    `한라산 ${r.id} ${r.name[2]} 탐방로: ${r.km}km, ${dur}, 난이도 ${lvl}. ${summitNote}${story}`,
    `漢拏山${r.id} ${r.name[3]}コース：${r.km}km、${dur}、難易度${lvl}。${summitNote}${story}`,
    `Denai Hallasan ${r.id} ${r.name[4]}: ${r.km} km, ${dur}, ${lvl}. ${summitNote}${story}`,
  ][langIdx]
}

const jsonLdTag = (obj) =>
  `    <script type="application/ld+json">${JSON.stringify(obj).replaceAll('</script', '<\\/script')}</script>`

const orgNode = {
  '@type': 'Organization',
  '@id': `${DOMAIN}/#org`,
  name: 'Oulai',
  url: `${DOMAIN}/`,
  logo: `${DOMAIN}/orange.svg`,
  email: `mailto:${EMAIL}`,
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: EMAIL,
    availableLanguage: ['zh-CN', 'en', 'ko', 'ja', 'ms'],
  },
}

function renderStaticLayout({ langIdx, subPath, title, desc, ogAlt, jsonLd, bodyHtml }) {
  const L = LANGS[langIdx]
  const t = (k) => strings[k][langIdx]
  const canonical = absUrl(langIdx, subPath)
  const guideHref = langUrl(langIdx, '/guide/')
  const hallaHref = langUrl(langIdx, '/hallasan/')
  const newsHref = langUrl(langIdx, '/news/')
  const homeHref = langUrl(langIdx, '/')
  return `<!doctype html>
<html lang="${L.code}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#fffdf6" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <link rel="canonical" href="${canonical}" />
${hreflangLinks(subPath)}
    <link rel="icon" href="/orange.svg" type="image/svg+xml" />
    <link rel="manifest" href="${langUrl(langIdx, '/manifest.webmanifest')}" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Oulai" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(ogAlt)}" />
    <meta property="og:locale" content="${L.og}" />
${altLocalesMeta(langIdx)}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(desc)}" />
    <meta name="twitter:image" content="${OG_IMAGE}" />
    <meta name="twitter:image:alt" content="${esc(ogAlt)}" />
    <link rel="stylesheet" href="/seo.css" />
${jsonLdTag(jsonLd)}
  </head>
  <body>
    <a class="skip" href="#main">${esc(SEO.skip[langIdx])}</a>
    <header class="topbar">
      <div class="wrap topbar-in">
        <a class="brand" href="${homeHref}"><img src="/orange.svg" alt="" width="26" height="26" />Oulai</a>
        <nav class="nav" aria-label="Primary">
          <a href="${homeHref}">${esc(SEO.homeNav[langIdx])}</a>
          <a href="${guideHref}"${subPath === '/guide/' ? ' aria-current="page"' : ''}>${esc(SEO.guideNav[langIdx])}</a>
          <a href="${hallaHref}"${subPath === '/hallasan/' ? ' aria-current="page"' : ''}>${esc(SEO.hallaNav[langIdx])}</a>
          <a href="${newsHref}"${subPath === '/news/' || subPath.startsWith('/news/') ? ' aria-current="page"' : ''}>${esc(SEO.newsNav[langIdx])}</a>
        </nav>
        <nav class="langs" aria-label="Language">
          ${LANGS.map((o) => `<a href="${langUrl(o.i, subPath)}" hreflang="${o.code}" lang="${o.code}" onclick="document.cookie='oulai_lang=${o.short};Path=/;Max-Age=15552000;SameSite=Lax'+(location.protocol==='https:'?';Secure':'')"${o.i === langIdx ? ' aria-current="page"' : ''}>${esc(o.name)}</a>`).join('')}
        </nav>
      </div>
    </header>
    <main id="main" class="wrap">
${bodyHtml}
    </main>
    <footer class="foot">
      <div class="wrap">
        <div class="foot-row">
          <div><strong>Oulai</strong> · ${esc(t('title'))} · ${esc(t('hTitle'))}</div>
          <div class="foot-links">
            <a href="${homeHref}">${esc(SEO.homeNav[langIdx])}</a>
            <a href="${guideHref}">${esc(SEO.guideNav[langIdx])}</a>
            <a href="${hallaHref}">${esc(SEO.hallaNav[langIdx])}</a>
            <a href="${newsHref}">${esc(SEO.newsNav[langIdx])}</a>
            <a href="/sitemap.xml">${esc(SEO.sitemapLabel[langIdx])}</a>
            <a href="/llms.txt">llms.txt</a>
            <a href="mailto:${EMAIL}">${esc(SEO.contactLabel[langIdx])}: ${EMAIL}</a>
          </div>
        </div>
        <p style="margin:12px 0 0">${esc(t('termsBody'))}</p>
        <p style="margin:6px 0 0">© 2026 Oulai (oulai.com) · Data: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a> (ODbL 1.0) · <a href="/landmarks.json">Olle JSON</a> · <a href="/mountain-stops.json">Hallasan JSON</a></p>
      </div>
    </footer>
  </body>
</html>`
}

function buildInteractiveHomes() {
  const template = readFileSync('dist/index.html', 'utf8')
  for (const L of LANGS) {
    const i = L.i
    const t = (k) => strings[k][i]
    const canonical = absUrl(i, '/')
    const title = SEO.homeTitle[i]
    const desc = SEO.homeDesc[i]
    const guideHref = langUrl(i, '/guide/')
    const hallaHref = langUrl(i, '/hallasan/')
    const newsHref = langUrl(i, '/news/')
    const ld = {
      '@context': 'https://schema.org',
      '@graph': [
        orgNode,
        {
          '@type': 'WebSite',
          '@id': `${DOMAIN}/#site`,
          url: `${DOMAIN}/`,
          name: 'Oulai',
          inLanguage: LANGS.map((l) => l.code),
          publisher: { '@id': `${DOMAIN}/#org` },
        },
        {
          '@type': 'WebApplication',
          '@id': `${canonical}#app`,
          name: `Oulai — ${t('title')}`,
          url: canonical,
          applicationCategory: 'TravelApplication',
          operatingSystem: 'Any (Web PWA)',
          inLanguage: L.code,
          isAccessibleForFree: true,
          image: OG_IMAGE,
          description: desc,
          publisher: { '@id': `${DOMAIN}/#org` },
        },
        {
          '@type': 'TouristAttraction',
          name: t('title'),
          description: t('intro'),
          url: canonical,
          image: `${DOMAIN}/jeju.webp`,
          isAccessibleForFree: true,
          geo: { '@type': 'GeoCoordinates', latitude: 33.3617, longitude: 126.5292 },
        },
      ],
    }

    const headBlock = `    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="theme-color" content="#fffdf6" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <link rel="canonical" href="${canonical}" />
${hreflangLinks('/')}
    <link rel="icon" href="/orange.svg" type="image/svg+xml" />
    <link rel="manifest" href="${langUrl(i, '/manifest.webmanifest')}" />
    <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="Oulai" />
    <meta name="mobile-web-app-capable" content="yes" />
    <link rel="preload" href="/jeju.webp" as="image" type="image/webp" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Oulai" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(SEO.mapAlt[i])}" />
    <meta property="og:locale" content="${L.og}" />
${altLocalesMeta(i)}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(desc)}" />
    <meta name="twitter:image" content="${OG_IMAGE}" />
    <meta name="twitter:image:alt" content="${esc(SEO.mapAlt[i])}" />
${jsonLdTag(ld)}`

    // Pre-render H1 & primary static guide links so crawlers see rich headings and links before JS runs
    const preHeading = `<section id="heading"><h1>${esc(t('title'))}</h1><div class="script">${esc(t('tag'))}</div><div class="facts"><a class="facts-link" href="${guideHref}">27 ${esc(t('routes'))}</a><i></i>${esc(t('length'))}<i></i><a class="facts-link" href="${hallaHref}">${esc(t('halla'))}</a><i></i><a class="facts-link" href="${newsHref}">${esc(SEO.newsNav[i])}</a></div></section>`
    const noscript = `<noscript><div style="padding:20px;max-width:900px;margin:0 auto;font-family:sans-serif"><p>${esc(desc)}</p><p><a href="${guideHref}">${esc(SEO.guideNav[i])}</a> · <a href="${hallaHref}">${esc(SEO.hallaNav[i])}</a> · <a href="${newsHref}">${esc(SEO.newsNav[i])}</a> · ${LANGS.map((o) => `<a href="${langUrl(o.i, '/')}">${esc(o.name)}</a>`).join(' · ')}</p></div></noscript>`

    let out = template
      .replace(/<html lang="[^"]*"/, `<html lang="${L.code}"`)
      .replace(/<head>[\s\S]*?<style>/, `<head>\n${headBlock}\n    <style>`)
      .replace(
        /<img[^>]*class="art-olle"[^>]*\/?>/,
        `<img class="art-olle" draggable="false" alt="${esc(SEO.mapAlt[i])}" src="/jeju.webp" width="1536" height="1024" />`,
      )
      .replace(
        /<img[^>]*class="art-halla"[^>]*\/?>/,
        `<img class="art-halla" draggable="false" alt="${esc(SEO.hallaAlt[i])}" src="/hallasan.webp" width="1774" height="887" loading="lazy" decoding="async" />`,
      )
      .replace(/<section id="heading">[\s\S]*?<\/section>/, preHeading)
      .replace('</main>', `${noscript}\n    </main>`)

    writeOut(i === 0 ? 'index.html' : `${L.prefix.slice(1)}/index.html`, out)
  }
}

function routeCard(r, langIdx) {
  const sub = r.kind === 'olle' ? `/olle/${r.slug}/` : `/hallasan/${r.slug}/`
  const href = langUrl(langIdx, sub)
  const lvl = strings[levels[r.level]][langIdx]
  const dur = durationText(r, langIdx)
  return `        <a class="card" href="${href}">
          <div class="card-top">
            <span class="badge${r.kind === 'hallasan' ? ' halla' : ''}">${esc(r.id)}</span>
            <span class="lvl">${esc(lvl)}</span>
          </div>
          <h3>${esc(r.name[langIdx])}</h3>
          <p>${esc(r.text[langIdx])}</p>
          <div class="meta"><span>${r.km} km</span><span>${esc(dur)}</span><span>${esc(r.mid[langIdx])}</span></div>
        </a>`
}

function buildGuides() {
  for (const L of LANGS) {
    const i = L.i
    const t = (k) => strings[k][i]
    const subPath = '/guide/'
    const canonical = absUrl(i, subPath)
    const faqList = FAQ_DATA[i]
    const ld = {
      '@context': 'https://schema.org',
      '@graph': [
        orgNode,
        {
          '@type': 'CollectionPage',
          '@id': canonical,
          url: canonical,
          name: SEO.guideTitle[i],
          description: SEO.guideDesc[i],
          inLanguage: L.code,
          isPartOf: { '@id': `${DOMAIN}/#site` },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: SEO.homeNav[i], item: absUrl(i, '/') },
            { '@type': 'ListItem', position: 2, name: SEO.guideNav[i], item: canonical },
          ],
        },
        {
          '@type': 'ItemList',
          name: SEO.allOlleHeading[i],
          numberOfItems: allRoutes.length,
          itemListElement: allRoutes.map((r, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: `${r.id} ${r.name[i]}`,
            url: absUrl(i, r.kind === 'olle' ? `/olle/${r.slug}/` : `/hallasan/${r.slug}/`),
          })),
        },
        {
          '@type': 'FAQPage',
          mainEntity: faqList.map(([q, a]) => ({
            '@type': 'Question',
            name: q,
            acceptedAnswer: { '@type': 'Answer', text: a },
          })),
        },
      ],
    }

    const bodyHtml = `      <nav class="crumb" aria-label="Breadcrumb">
        <a href="${langUrl(i, '/')}">${esc(SEO.homeNav[i])}</a><span aria-hidden="true">›</span><span>${esc(SEO.guideNav[i])}</span>
      </nav>
      <section class="hero">
        <div class="hero-art"><img src="/jeju.webp" alt="${esc(SEO.mapAlt[i])}" width="1536" height="1024" /></div>
        <div class="hero-body">
          <span class="eyebrow">Oulai · ${esc(t('title'))}</span>
          <h1>${esc(SEO.guideTitle[i].split(/[｜|]/)[0].trim())}</h1>
          <p class="lead">${esc(t('intro'))} ${esc(SEO.guideDesc[i])}</p>
          <div class="actions">
            <a class="btn btn-primary" href="${langUrl(i, '/')}">${esc(SEO.openMap[i])}</a>
            <a class="btn btn-line" href="${langUrl(i, '/hallasan/')}">${esc(SEO.hallaNav[i])}</a>
          </div>
        </div>
      </section>
      <dl class="stats">
        <div class="stat"><dt>${esc(t('olle'))}</dt><dd>27 ${esc(t('routes'))}</dd></div>
        <div class="stat"><dt>${esc(SEO.distanceLabel[i])}</dt><dd>${esc(t('length'))}</dd></div>
        <div class="stat"><dt>${esc(t('halla'))}</dt><dd>7 ${esc(t('routes'))}</dd></div>
        <div class="stat"><dt>${esc(t('check'))}</dt><dd>1000m / 1500m</dd></div>
      </dl>
      <div class="notice info"><strong>${esc(SEO.checkinRuleHeading[i])}：</strong>${esc(t('range'))} ${esc(t('math'))}</div>
      <section class="section">
        <h2>${esc(SEO.allOlleHeading[i])}</h2>
        <div class="grid">
${olleRoutes.map((r) => routeCard(r, i)).join('\n')}
        </div>
      </section>
      <section class="section">
        <h2>${esc(SEO.allHallaHeading[i])}</h2>
        <div class="notice">${esc(t('mountainGuide'))} <a href="https://visithalla.jeju.go.kr/main/main.do" target="_blank" rel="noopener noreferrer">${esc(t('park'))} ↗</a></div>
        <div class="grid">
${hallaRoutes.map((r) => routeCard(r, i)).join('\n')}
        </div>
      </section>
      <section class="section">
        <h2>${esc(SEO.latestNewsHeading[i])}</h2>
        <div class="grid">
${articles.slice(0, 3).map((a) => articleCard(a, i)).join('\n')}
        </div>
        <div class="actions">
          <a class="btn btn-line" href="${langUrl(i, '/news/')}">${esc(strings.newsAll[i])} →</a>
        </div>
      </section>
      <section class="section faq">
        <h2>${esc(SEO.faqHeading[i])}</h2>
${faqList.map(([q, a], idx) => `        <details${idx === 0 ? ' open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
      </section>`

    const html = renderStaticLayout({
      langIdx: i,
      subPath,
      title: SEO.guideTitle[i],
      desc: SEO.guideDesc[i],
      ogAlt: SEO.mapAlt[i],
      jsonLd: ld,
      bodyHtml,
    })
    writeOut(langUrl(i, subPath) + 'index.html', html)
  }
}

function buildHallasanHubs() {
  for (const L of LANGS) {
    const i = L.i
    const t = (k) => strings[k][i]
    const subPath = '/hallasan/'
    const canonical = absUrl(i, subPath)
    const faqList = [FAQ_DATA[i][2], FAQ_DATA[i][1], FAQ_DATA[i][3], FAQ_DATA[i][4]]
    const ld = {
      '@context': 'https://schema.org',
      '@graph': [
        orgNode,
        {
          '@type': 'CollectionPage',
          '@id': canonical,
          url: canonical,
          name: SEO.hallaTitle[i],
          description: SEO.hallaDesc[i],
          inLanguage: L.code,
          isPartOf: { '@id': `${DOMAIN}/#site` },
        },
        {
          '@type': 'TouristAttraction',
          name: t('hTitle'),
          description: SEO.hallaDesc[i],
          url: canonical,
          image: `${DOMAIN}/hallasan.webp`,
          isAccessibleForFree: true,
          geo: { '@type': 'GeoCoordinates', latitude: 33.3617, longitude: 126.5292 },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: SEO.homeNav[i], item: absUrl(i, '/') },
            { '@type': 'ListItem', position: 2, name: SEO.hallaNav[i], item: canonical },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: faqList.map(([q, a]) => ({
            '@type': 'Question',
            name: q,
            acceptedAnswer: { '@type': 'Answer', text: a },
          })),
        },
      ],
    }

    const bodyHtml = `      <nav class="crumb" aria-label="Breadcrumb">
        <a href="${langUrl(i, '/')}">${esc(SEO.homeNav[i])}</a><span aria-hidden="true">›</span><span>${esc(SEO.hallaNav[i])}</span>
      </nav>
      <section class="hero">
        <div class="hero-art"><img src="/hallasan.webp" alt="${esc(SEO.hallaAlt[i])}" width="1774" height="887" /></div>
        <div class="hero-body">
          <span class="eyebrow halla">Oulai · ${esc(t('hTitle'))}</span>
          <h1>${esc(SEO.hallaTitle[i].split(/[｜|]/)[0].trim())}</h1>
          <p class="lead">${esc(SEO.hallaDesc[i])}</p>
          <div class="actions">
            <a class="btn btn-primary" href="${langUrl(i, '/')}?layer=halla">${esc(SEO.openMap[i])} (${esc(t('halla'))})</a>
            <a class="btn btn-line" href="https://visithalla.jeju.go.kr/main/main.do" target="_blank" rel="noopener noreferrer">${esc(t('park'))} ↗</a>
          </div>
        </div>
      </section>
      <div class="notice">${esc(t('mountainGuide'))}</div>
      <section class="section">
        <h2>${esc(SEO.allHallaHeading[i])}</h2>
        <div class="grid">
${hallaRoutes.map((r) => routeCard(r, i)).join('\n')}
        </div>
      </section>
      <section class="section">
        <h2>${esc(SEO.latestNewsHeading[i])}</h2>
        <div class="grid">
${articles.slice(0, 3).map((a) => articleCard(a, i)).join('\n')}
        </div>
        <div class="actions">
          <a class="btn btn-line" href="${langUrl(i, '/news/')}">${esc(strings.newsAll[i])} →</a>
        </div>
      </section>
      <section class="section faq">
        <h2>${esc(SEO.faqHeading[i])}</h2>
${faqList.map(([q, a], idx) => `        <details${idx === 0 ? ' open' : ''}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
      </section>`

    const html = renderStaticLayout({
      langIdx: i,
      subPath,
      title: SEO.hallaTitle[i],
      desc: SEO.hallaDesc[i],
      ogAlt: SEO.hallaAlt[i],
      jsonLd: ld,
      bodyHtml,
    })
    writeOut(langUrl(i, subPath) + 'index.html', html)
  }
}

function buildTrailPages() {
  for (const list of [olleRoutes, hallaRoutes]) {
    for (let idx = 0; idx < list.length; idx++) {
      const r = list[idx]
      const prev = list[(idx - 1 + list.length) % list.length]
      const next = list[(idx + 1) % list.length]
      const subPath = r.kind === 'olle' ? `/olle/${r.slug}/` : `/hallasan/${r.slug}/`
      const variantMatch = r.id.match(/^(\d+)-([AB])$/)
      const sibling = variantMatch
        ? olleRoutes.find((o) => o.id === `${variantMatch[1]}-${variantMatch[2] === 'A' ? 'B' : 'A'}`)
        : null

      for (const L of LANGS) {
        const i = L.i
        const t = (k) => strings[k][i]
        const canonical = absUrl(i, subPath)
        const title = trailTitle(r, i)
        const desc = trailDesc(r, i)
        const dur = durationText(r, i)
        const lvl = strings[levels[r.level]][i]
        const parentSub = r.kind === 'olle' ? '/guide/' : '/hallasan/'
        const parentName = r.kind === 'olle' ? SEO.guideNav[i] : SEO.hallaNav[i]
        const mapOpenHref =
          r.kind === 'hallasan'
            ? `${langUrl(i, '/')}?layer=halla&route=${encodeURIComponent(r.id)}`
            : `${langUrl(i, '/')}?route=${encodeURIComponent(r.id)}`
        const officialUrl =
          r.url || `https://www.jejuolle.org/${i === 2 ? 'trail' : 'trail_en'}#/road/${r.key}`
        const isSummit = r.id === 'H1' || r.id === 'H2'

        const stopNames = [
          r.kind === 'hallasan' ? `${t('start')} · ${r.name[i]}` : t('start'),
          `${t('mid')} · ${r.mid[i]} (${t('optional')})`,
          r.finish ? `${t('end')} · ${r.finish[i]}` : t('end'),
        ]

        const ld = {
          '@context': 'https://schema.org',
          '@graph': [
            orgNode,
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: SEO.homeNav[i], item: absUrl(i, '/') },
                { '@type': 'ListItem', position: 2, name: parentName, item: absUrl(i, parentSub) },
                { '@type': 'ListItem', position: 3, name: `${r.id} ${r.name[i]}`, item: canonical },
              ],
            },
            {
              '@type': 'TouristTrip',
              '@id': canonical,
              name: `${r.kind === 'olle' ? t('title') : t('hTitle')} ${r.id} — ${r.name[i]}`,
              description: desc,
              url: canonical,
              inLanguage: L.code,
              touristType: 'Hiking',
              itinerary: {
                '@type': 'ItemList',
                itemListElement: r.points.map(([lat, lon], pIdx) => ({
                  '@type': 'ListItem',
                  position: pIdx + 1,
                  item: {
                    '@type': 'Place',
                    name: stopNames[pIdx],
                    geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lon },
                  },
                })),
              },
            },
          ],
        }

        const bodyHtml = `      <nav class="crumb" aria-label="Breadcrumb">
        <a href="${langUrl(i, '/')}">${esc(SEO.homeNav[i])}</a><span aria-hidden="true">›</span><a href="${langUrl(i, parentSub)}">${esc(parentName)}</a><span aria-hidden="true">›</span><span>${esc(r.id)} · ${esc(r.name[i])}</span>
      </nav>
      <section class="hero">
        <div class="hero-art"><img src="${r.kind === 'hallasan' ? '/hallasan.webp' : '/jeju.webp'}" alt="${esc(r.name[i])} — ${esc(r.kind === 'hallasan' ? SEO.hallaAlt[i] : SEO.mapAlt[i])}" width="${r.kind === 'hallasan' ? 1774 : 1536}" height="${r.kind === 'hallasan' ? 887 : 1024}" /></div>
        <div class="hero-body">
          <span class="eyebrow${r.kind === 'hallasan' ? ' halla' : ''}">${esc(r.kind === 'hallasan' ? t('hTitle') : t('title'))} · ${esc(r.id)}${isSummit ? ' · ' + esc(SEO.summitOnly[i]) : ''}</span>
          <h1>${esc(r.id)} ${esc(r.name[i])}</h1>
          <p class="lead">${esc(r.text[i])}</p>
          <div class="actions">
            <a class="btn btn-orange" href="${mapOpenHref}">${esc(SEO.openRouteMap[i])}</a>
            <a class="btn btn-line" href="${officialUrl}" target="_blank" rel="noopener noreferrer">${esc(t('official'))} ↗</a>
            ${sibling ? `<a class="btn btn-line" href="${langUrl(i, `/olle/${sibling.slug}/`)}">${esc(SEO.otherVariant[i])}: ${esc(sibling.id)}</a>` : ''}
          </div>
        </div>
      </section>
      <dl class="stats">
        <div class="stat"><dt>${esc(SEO.distanceLabel[i])}</dt><dd>${r.km} km</dd></div>
        <div class="stat"><dt>${esc(SEO.timeLabel[i])}</dt><dd>${esc(dur)}</dd></div>
        <div class="stat"><dt>${esc(SEO.diffLabel[i])}</dt><dd>${esc(lvl)}</dd></div>
        <div class="stat"><dt>${esc(t('mid'))}</dt><dd>${esc(r.mid[i])}</dd></div>
      </dl>
      ${r.kind === 'hallasan' ? `<div class="notice">${esc(t('mountainGuide'))} <a href="https://visithalla.jeju.go.kr/main/main.do" target="_blank" rel="noopener noreferrer">${esc(t('park'))} ↗</a></div>` : ''}
      <section class="section">
        <h2>${esc(SEO.stopsHeading[i])}</h2>
        <ol class="stops">
${r.points
  .map(([lat, lon], pIdx) => {
    const coord = `${lat.toFixed(4)}, ${lon.toFixed(4)}`
    const gmaps = `https://www.google.com/maps/search/?api=1&query=${lat},${lon}`
    const rad = pIdx === 1 ? '1500 m' : '1000 m'
    return `          <li class="stop">
            <span class="tag">${esc(t(['start', 'mid', 'end'][pIdx]))} · ${rad}</span>
            <strong>${esc(stopNames[pIdx])}</strong>
            <code>${coord}</code><br />
            <a href="${gmaps}" target="_blank" rel="noopener noreferrer">${esc(SEO.viewOnGmaps[i])} ↗</a>
          </li>`
  })
  .join('\n')}
        </ol>
        <div class="notice info" style="margin-top:16px"><strong>${esc(SEO.checkinRuleHeading[i])}：</strong>${esc(t('rule'))} ${esc(t('range'))} ${esc(t('note'))}</div>
      </section>
      <nav class="pager" aria-label="Adjacent trails">
        <a href="${langUrl(i, r.kind === 'olle' ? `/olle/${prev.slug}/` : `/hallasan/${prev.slug}/`)}">
          <small>← ${esc(SEO.prevTrail[i])}</small>
          <strong>${esc(prev.id)} · ${esc(prev.name[i])}</strong>
        </a>
        <a href="${langUrl(i, parentSub)}">
          <small>${esc(parentName)}</small>
          <strong>${esc(SEO.guideNav[i])}</strong>
        </a>
        <a href="${langUrl(i, r.kind === 'olle' ? `/olle/${next.slug}/` : `/hallasan/${next.slug}/`)}">
          <small>${esc(SEO.nextTrail[i])} →</small>
          <strong>${esc(next.id)} · ${esc(next.name[i])}</strong>
        </a>
      </nav>`

        const html = renderStaticLayout({
          langIdx: i,
          subPath,
          title,
          desc,
          ogAlt: `${r.id} ${r.name[i]} — Oulai`,
          jsonLd: ld,
          bodyHtml,
        })
        writeOut(langUrl(i, subPath) + 'index.html', html)
      }
    }
  }
}

function articleCard(a, langIdx) {
  const href = langUrl(langIdx, `/news/${a.slug}/`)
  const typeLabel = strings[a.type === 'notice' ? 'newsNotice' : 'newsArticle'][langIdx]
  return `        <a class="card" href="${href}">
          <div class="card-top">
            <span class="badge${a.type === 'notice' ? ' notice' : ''}">${esc(typeLabel)}</span>
            <span class="lvl">${esc(a.date)}</span>
          </div>
          <h3>${esc(a.title[langIdx])}</h3>
          <p>${esc(a.summary[langIdx])}</p>
        </a>`
}

function buildNewsPages() {
  for (const L of LANGS) {
    const i = L.i
    const subPath = '/news/'
    const canonical = absUrl(i, subPath)
    const ld = {
      '@context': 'https://schema.org',
      '@graph': [
        orgNode,
        {
          '@type': 'Blog',
          '@id': canonical,
          url: canonical,
          name: SEO.newsTitle[i],
          description: SEO.newsDesc[i],
          inLanguage: L.code,
          publisher: { '@id': `${DOMAIN}/#org` },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: SEO.homeNav[i], item: absUrl(i, '/') },
            { '@type': 'ListItem', position: 2, name: SEO.newsNav[i], item: canonical },
          ],
        },
        {
          '@type': 'ItemList',
          numberOfItems: articles.length,
          itemListElement: articles.map((a, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            name: a.title[i],
            url: absUrl(i, `/news/${a.slug}/`),
          })),
        },
      ],
    }

    const bodyHtml = `      <nav class="crumb" aria-label="Breadcrumb">
        <a href="${langUrl(i, '/')}">${esc(SEO.homeNav[i])}</a><span aria-hidden="true">›</span><span>${esc(SEO.newsNav[i])}</span>
      </nav>
      <section class="hero">
        <div class="hero-art"><img src="/jeju.webp" alt="${esc(SEO.mapAlt[i])}" width="1536" height="1024" /></div>
        <div class="hero-body">
          <span class="eyebrow">Oulai · ${esc(SEO.newsNav[i])}</span>
          <h1>${esc(SEO.latestNewsHeading[i])}</h1>
          <p class="lead">${esc(SEO.newsDesc[i])}</p>
          <div class="actions">
            <a class="btn btn-primary" href="${langUrl(i, '/')}">${esc(SEO.openMap[i])}</a>
            <a class="btn btn-line" href="${langUrl(i, '/guide/')}">${esc(SEO.guideNav[i])}</a>
          </div>
        </div>
      </section>
      <section class="section">
        <h2>${esc(SEO.latestNewsHeading[i])}</h2>
        <div class="grid">
${articles.map((a) => articleCard(a, i)).join('\n')}
        </div>
      </section>`

    writeOut(
      langUrl(i, subPath) + 'index.html',
      renderStaticLayout({
        langIdx: i,
        subPath,
        title: SEO.newsTitle[i],
        desc: SEO.newsDesc[i],
        ogAlt: SEO.mapAlt[i],
        jsonLd: ld,
        bodyHtml,
      }),
    )
  }

  for (let idx = 0; idx < articles.length; idx++) {
    const a = articles[idx]
    const prev = articles[(idx - 1 + articles.length) % articles.length]
    const next = articles[(idx + 1) % articles.length]
    const subPath = `/news/${a.slug}/`
    const relRoutes = (a.related || [])
      .map((id) => allRoutes.find((r) => r.id === id))
      .filter(Boolean)

    for (const L of LANGS) {
      const i = L.i
      const canonical = absUrl(i, subPath)
      const typeLabel = strings[a.type === 'notice' ? 'newsNotice' : 'newsArticle'][i]
      const pageTitle = `${a.title[i]}｜Oulai`
      const pageDesc = a.summary[i]
      const isHallaCover = a.cover === '/hallasan.webp'
      const ld = {
        '@context': 'https://schema.org',
        '@graph': [
          orgNode,
          {
            '@type': a.type === 'notice' ? 'NewsArticle' : 'Article',
            '@id': canonical,
            url: canonical,
            headline: a.title[i],
            description: pageDesc,
            datePublished: a.date,
            dateModified: a.date,
            inLanguage: L.code,
            image: `${DOMAIN}${a.cover}`,
            author: { '@id': `${DOMAIN}/#org` },
            publisher: { '@id': `${DOMAIN}/#org` },
            mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: SEO.homeNav[i], item: absUrl(i, '/') },
              { '@type': 'ListItem', position: 2, name: SEO.newsNav[i], item: absUrl(i, '/news/') },
              { '@type': 'ListItem', position: 3, name: a.title[i], item: canonical },
            ],
          },
        ],
      }

      const bodyHtml = `      <nav class="crumb" aria-label="Breadcrumb">
        <a href="${langUrl(i, '/')}">${esc(SEO.homeNav[i])}</a><span aria-hidden="true">›</span><a href="${langUrl(i, '/news/')}">${esc(SEO.newsNav[i])}</a><span aria-hidden="true">›</span><span>${esc(typeLabel)}</span>
      </nav>
      <article>
        <section class="hero">
          <div class="hero-art"><img src="${a.cover}" alt="${esc(a.title[i])}" width="${isHallaCover ? 1774 : 1536}" height="${isHallaCover ? 887 : 1024}" /></div>
          <div class="hero-body">
            <div class="art-meta">
              <span class="badge${a.type === 'notice' ? ' notice' : ''}">${esc(typeLabel)}</span>
              <time datetime="${esc(a.date)}">${esc(a.date)}</time>
            </div>
            <h1>${esc(a.title[i])}</h1>
            <p class="lead">${esc(a.summary[i])}</p>
            <div class="actions">
              <a class="btn btn-orange" href="${langUrl(i, '/')}${isHallaCover ? '?layer=halla' : ''}">${esc(SEO.openMap[i])}</a>
              <a class="btn btn-line" href="${langUrl(i, '/guide/')}">${esc(SEO.guideNav[i])}</a>
            </div>
          </div>
        </section>
        <div class="prose">
${a.body[i].map((para) => (para.startsWith('## ') ? `          <h2>${esc(para.slice(3))}</h2>` : `          <p>${esc(para)}</p>`)).join('\n')}
        </div>
${
  relRoutes.length
    ? `        <section class="section">
          <h2>${esc(SEO.relatedTrailsHeading[i])}</h2>
          <div class="grid">
${relRoutes.map((r) => routeCard(r, i)).join('\n')}
          </div>
        </section>`
    : ''
}
      </article>
      <nav class="pager" aria-label="Adjacent articles">
        <a href="${langUrl(i, `/news/${prev.slug}/`)}">
          <small>← ${esc(SEO.prevArticle[i])}</small>
          <strong>${esc(prev.title[i])}</strong>
        </a>
        <a href="${langUrl(i, '/news/')}">
          <small>${esc(SEO.newsNav[i])}</small>
          <strong>${esc(strings.newsAll[i])}</strong>
        </a>
        <a href="${langUrl(i, `/news/${next.slug}/`)}">
          <small>${esc(SEO.nextArticle[i])} →</small>
          <strong>${esc(next.title[i])}</strong>
        </a>
      </nav>`

      writeOut(
        langUrl(i, subPath) + 'index.html',
        renderStaticLayout({
          langIdx: i,
          subPath,
          title: pageTitle,
          desc: pageDesc,
          ogAlt: a.title[i],
          jsonLd: ld,
          bodyHtml,
        }),
      )
    }
  }
}

function buildCrawlFiles() {
  writeOut(
    'robots.txt',
    `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${DOMAIN}/sitemap.xml\n`,
  )

  const subPaths = [
    '/',
    '/guide/',
    '/hallasan/',
    '/news/',
    ...articles.map((a) => `/news/${a.slug}/`),
    ...olleRoutes.map((r) => `/olle/${r.slug}/`),
    ...hallaRoutes.map((r) => `/hallasan/${r.slug}/`),
  ]
  const urls = []
  for (const sub of subPaths) {
    const pri = sub === '/' ? '1.0' : sub === '/guide/' || sub === '/hallasan/' || sub === '/news/' ? '0.9' : '0.8'
    const alts =
      LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l.code}" href="${absUrl(l.i, sub)}"/>`).join('\n') +
      `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${absUrl(0, sub)}"/>`
    for (const L of LANGS) {
      urls.push(
        `  <url>\n    <loc>${absUrl(L.i, sub)}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <priority>${pri}</priority>\n${alts}\n  </url>`,
      )
    }
  }
  writeOut(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
  )

  const llms = [
    '# Oulai (oulai.com) — Jeju Olle Trail & Hallasan Illustrated Map and Walking Journal',
    '',
    '> Oulai (https://oulai.com/) is an independent, free, 5-language (Simplified Chinese, English, Korean, Japanese, Bahasa Melayu) illustrated watercolor trail map and privacy-first GPS check-in journal covering all 27 Jeju Olle Trail courses (~437 km) and 7 Hallasan National Park trails in Jeju, South Korea.',
    '',
    '## Key Features',
    '- Interactive zoomable watercolor maps for Jeju Island (27 Olle courses, 29 route segments including A/B branches) and Hallasan (7 mountain trails H1–H7).',
    '- Foreground GPS check-ins verified strictly on-device: 1000 m radius at start/finish endpoints, 1500 m radius at optional midpoint landmarks, requiring GPS accuracy <= 500 m. Raw GPS coordinates and continuous tracks are never stored or uploaded.',
    '- Offline PWA support after initial load; guest walks work without registration; optional account sync stores only route ID, stop index, status and Jeju calendar day.',
    '- Independent nonprofit project unaffiliated with the Jeju Olle Foundation or Hallasan authorities. Illustrated maps and check-ins are personal journals, not official passport stamps or field navigation.',
    '',
    '## Language Hubs',
    ...LANGS.map((l) => `- ${l.name} (${l.code}): ${absUrl(l.i, '/')} | Guide: ${absUrl(l.i, '/guide/')} | Hallasan: ${absUrl(l.i, '/hallasan/')} | News: ${absUrl(l.i, '/news/')}`),
    '',
    '## Latest Notices & Articles',
    ...articles.map((a) => `- [${a.date}] ${a.title[0]} / ${a.title[1]} — ${absUrl(0, `/news/${a.slug}/`)} | ${absUrl(1, `/news/${a.slug}/`)}`),
    '',
    '## Jeju Olle Trail Courses (27 Official Courses / 29 Segments)',
    ...olleRoutes.map(
      (r) =>
        `- Route ${r.id}: ${r.name[0]} / ${r.name[1]} / ${r.name[2]} (${r.km} km, ~${r.hours}-${r.hours + 1}h, waypoint: ${r.mid[0]} / ${r.mid[1]}) — ${absUrl(0, `/olle/${r.slug}/`)} | ${absUrl(1, `/olle/${r.slug}/`)}`,
    ),
    '',
    '## Hallasan Hiking Trails (7 Trails, H1–H7)',
    '- Only H1 Seongpanak and H2 Gwaneumsa reach the Baengnokdam crater rim and require advance official reservations (https://visithalla.jeju.go.kr/main/main.do).',
    ...hallaRoutes.map(
      (r) =>
        `- ${r.id}: ${r.name[0]} / ${r.name[1]} / ${r.name[2]} (${r.km} km, ~${r.minutes} min one-way, finish: ${r.finish[0]} / ${r.finish[1]}) — ${absUrl(0, `/hallasan/${r.slug}/`)} | ${absUrl(1, `/hallasan/${r.slug}/`)}`,
    ),
    '',
    '## Contact & Open Data',
    `- Contact email: ${EMAIL}`,
    `- Olle waypoints (ODbL 1.0, OpenStreetMap contributors): ${DOMAIN}/landmarks.json`,
    `- Hallasan checkpoints (ODbL 1.0, OpenStreetMap contributors): ${DOMAIN}/mountain-stops.json`,
    `- Sitemap: ${DOMAIN}/sitemap.xml`,
    '',
  ].join('\n')
  writeOut('llms.txt', llms)

  writeOut(
    '404.html',
    `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, follow" />
    <title>页面未找到 · Page Not Found | Oulai</title>
    <link rel="icon" href="/orange.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="/seo.css" />
  </head>
  <body>
    <main class="wrap" style="padding:72px 0;text-align:center">
      <p class="eyebrow">404 · Oulai</p>
      <h1>页面未找到 · Page Not Found</h1>
      <p class="lead" style="margin:0 auto">你访问的页面可能已移动。请返回手绘地图或路线全攻略继续探索济州偶来小路与汉拿山。</p>
      <div class="actions" style="justify-content:center">
        <a class="btn btn-primary" href="/">返回中文首页</a>
        <a class="btn btn-line" href="/guide/">查看 27 条路线攻略</a>
        <a class="btn btn-line" href="/en/">English Home</a>
      </div>
    </main>
  </body>
</html>`,
  )

  console.log(`SEO build complete: ${urls.length} pages + robots.txt + sitemap.xml + llms.txt + 404.html`)
}

function buildManifests() {
  const appNames = [
    'Oulai · 济州偶来小路与汉拿山地图',
    'Oulai — Jeju Olle & Hallasan Map',
    'Oulai · 제주올레길·한라산 지도',
    'Oulai · 済州オルレ＆漢拏山マップ',
    'Oulai — Peta Jeju Olle & Hallasan',
  ]
  for (const L of LANGS) {
    const startUrl = langUrl(L.i, '/') + '?source=pwa'
    const manifest = {
      id: langUrl(L.i, '/'),
      name: appNames[L.i],
      short_name: 'Oulai',
      description: SEO.homeDesc[L.i],
      lang: L.code,
      start_url: startUrl,
      scope: '/',
      display: 'standalone',
      orientation: 'any',
      background_color: '#fffdf6',
      theme_color: '#fffdf6',
      categories: ['travel', 'navigation', 'lifestyle'],
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    }
    writeOut(langUrl(L.i, '/manifest.webmanifest'), JSON.stringify(manifest, null, 2) + '\n')
  }
}

export function buildSeo() {
  buildManifests()
  buildInteractiveHomes()
  buildGuides()
  buildHallasanHubs()
  buildTrailPages()
  buildNewsPages()
  buildCrawlFiles()
}

if (import.meta.url === `file:///${process.argv[1].replaceAll('\\', '/')}`) buildSeo()
