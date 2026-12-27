export const languages = ['简体中文', 'English', '한국어', '日本語', 'Bahasa Melayu']
export const strings = Object.fromEntries(
  `map|探索地图|Explore|지도 탐색|地図|Peta
list|线路完成度与指南|Progress & Guide|완주율·코스 안내|達成率とガイド|Kemajuan & Panduan
listNav|进度&指南|Progress & Guide|진행·가이드|進捗&ガイド|Kemajuan & Panduan
log|我的足迹|My walks|나의 기록|歩行記録|Jejak saya
about|关于偶来|About Olle|올레 소개|オルレとは|Tentang Olle
title|济州偶来小路|Jeju Olle Trail|제주올레길|済州オルレ|Jeju Olle Trail
tag|Jeju Olle Trail|Walking around Jeju|Jeju Olle Trail|Jeju Olle Trail|Jelajah Pulau Jeju
progress|徒步进度|My progress|완주 현황|踏破状況|Kemajuan
routes|条路线|routes|개 코스|コース|laluan
length|约 437 公里|~437 km|약 437 km|約 437 km|Kira-kira 437 km
done|已完成|Completed|완주|完歩|Selesai
locationPrefs|定位打卡设置|Check-in settings|위치 체크인 설정|チェックイン設定|Tetapan daftar masuk
precise|GPS 优先|Prefer GPS|GPS 우선|GPS 優先|Utamakan GPS
standard|网络定位（省电）|Network (low power)|네트워크 (절전)|ネットワーク（省電力）|Rangkaian (jimat kuasa)
methodHelp|浏览器决定实际定位来源。点击「定位打卡」时仅获取一次当前位置，核验写入后自动停止。误差超过 500 米时不打卡。偏好仅保存在此设备。|The browser selects the source. Tapping check-in requests your location once and stops immediately after verifying. Accuracy must be within 500 m. Saved on this device only.|위치 출처는 브라우저가 결정합니다. 체크인 버튼을 누를 때 현재 위치를 한 번만 확인하고 기록 후 즉시 종료합니다. 오차 500m 이내에서만 기록하며 설정은 기기에만 저장됩니다.|測位方法はブラウザが決定します。チェックイン時に現在地を1回だけ取得し、記録後は自動終了します。誤差500m以内でのみ記録し、設定は端末内に保存します。|Pelayar memilih sumber lokasi. Ketik daftar masuk untuk menyemak lokasi sekali sahaja dan berhenti serta-merta selepas disimpan. Ralat mesti dalam 500 m. Tetapan disimpan pada peranti ini sahaja.
guestMode|无需注册即可打卡，游客足迹只保存在此浏览器。|No account needed. Guest walks stay in this browser.|가입 없이 체크인할 수 있습니다. 게스트 기록은 이 브라우저에만 저장됩니다.|登録なしで利用できます。ゲスト記録はこのブラウザにのみ保存されます。|Tidak perlu mendaftar. Rekod tetamu disimpan dalam pelayar ini sahaja.
methodPaused|定位方式已更改，下次点击定位打卡生效。|Mode updated for your next check-in.|방식이 변경되었습니다. 다음 체크인부터 적용됩니다.|設定を変更しました。次回のチェックインから反映されます。|Mod dikemas kini untuk daftar masuk seterusnya.
located|定位|Location|위치|位置|Lokasi
gps|定位打卡|Check in|위치 체크인|位置チェックイン|Daftar masuk
stop|取消定位|Cancel|취소|キャンセル|Batal
on|正在获取定位…|Getting your location…|위치 확인 중…|現在地を取得中…|Mendapatkan lokasi…
denied|未获定位权限，请在浏览器中允许访问位置。|Allow location access in your browser to check in.|브라우저에서 위치 접근을 허용해 주세요.|ブラウザで位置情報の使用を許可してください。|Benarkan akses lokasi dalam pelayar untuk daftar masuk.
noGPS|定位不可用，请检查设备和网络后重试。|Location unavailable. Check your device and connection.|기기와 네트워크를 확인한 후 다시 시도하세요.|位置を取得できません。端末と接続を確認してください。|Lokasi tidak tersedia. Periksa peranti dan sambungan anda.
poor|本次定位误差超过 500 米，请到空旷处重新点击定位打卡。|Location accuracy exceeded 500 m. Move to an open area and try again.|위치 오차가 500m를 초과했습니다. 탁 트인 곳에서 다시 시도해 주세요.|測位誤差が500mを超えました。開けた場所で再度お試しください。|Ralat lokasi melebihi 500 m. Cuba lagi di kawasan terbuka.
next|最近打卡点|Nearest stop|가까운 지점|最寄りの地点|Titik terdekat
gpsOk|打卡已写入|Check-in saved|체크인 완료|記録しました|Daftar masuk disimpan
alreadyChecked|该打卡点已记录|Already checked in here|이미 체크인한 지점입니다|この地点は記録済みです|Titik ini sudah direkod
outOfRange|当前位置不在打卡范围内|Outside check-in range|체크인 범위 밖에 있습니다|チェックイン範囲外です|Di luar jarak daftar masuk
unstarted|未开始|Not started|미시작|未開始|Belum mula
checkinPick|选择要打卡的路线|Choose trail to check in|체크인할 코스 선택|チェックインするコースを選択|Pilih laluan daftar masuk
checkinPickSub|你正位于多条路线交汇处。可点右侧直接打卡单条，或勾选多条一次写入。|You are at a trail junction. Tap Check in for one route, or tick multiple to save together.|여러 코스가 만나는 지점입니다. 한 코스를 바로 체크인하거나 여러 코스를 선택해 한 번에 기록할 수 있습니다.|複数のコースが交差する地点です。1コースずつすぐ記録するか、複数選んでまとめて記録できます。|Anda berada di persimpangan laluan. Ketik Rekod untuk satu laluan, atau tanda beberapa untuk simpan serentak.
checkinConfirmSingle|交汇处防误触确认：确认要为这条路线打卡吗？|Junction safety check: confirm check-in for this route?|교차 지점 오작동 방지 확인: 이 코스에 체크인할까요?|交差地点での誤記録防止：このコースを記録しますか？|Semakan persimpangan: sahkan daftar masuk untuk laluan ini?
recommended|推荐|Recommended|추천|おすすめ|Disyorkan
checkInNow|打卡|Check in|체크인|記録|Rekod
checkInSelected|批量确认打卡|Confirm selected|선택한 코스 체크인|選択したコースを記録|Sahkan pilihan
otherLayerTitle|检测到另一类步道打卡点|Nearby stop in other category|다른 탐방로 체크인 지점 감지|別カテゴリーの地点を検出|Titik kategori lain dikesan
otherLayerSub|当前位置不在本页路线内，但正好在另一类步道的打卡点附近：|Not on this layer, but right near a stop in the other category:|현재 지도 분류에는 없지만 다른 탐방로 체크인 지점 근처입니다:|現在の地図分類ではなく、別カテゴリーの地点付近にいます:|Tiada pada kategori semasa, tetapi berhampiran titik kategori lain:
switchAndCheckIn|切换并打卡|Switch & check in|전환 후 체크인|切替えて記録|Tukar & rekod
nearbyTitle|当前位置不在打卡范围内|Outside check-in range|체크인 범위 밖입니다|チェックイン範囲外です|Di luar jarak daftar masuk
nearbySub|起点与终点 1000 米内、途中地标 1500 米内可打卡。离你最近的打卡点：|Check in within 1000 m of ends or 1500 m of waypoints. Closest stops:|양끝 1000m, 경유지 1500m 이내에서 체크인할 수 있어요. 가장 가까운 지점:|両端1000m・経由地1500m以内で記録できます。最寄りの地点:|Daftar masuk dalam 1000 m di hujung atau 1500 m di persinggahan. Titik terdekat:
farTitle|当前不在济州岛附近|Not near Jeju Island|현재 제주도 인근이 아닙니다|現在は済州島周辺にいません|Tidak berhampiran Pulau Jeju
farSub|抵达济州偶来小路或汉拿山打卡点附近（两端 1000 米 / 途中 1500 米内）再点击定位打卡即可记录足迹。|Once you reach a Jeju Olle or Hallasan stop (within 1000 m at ends or 1500 m at waypoints), tap Check in to log your walk.|제주올레길이나 한라산 체크인 지점(양끝 1000m·경유지 1500m 이내)에 도착한 뒤 체크인하면 기록이 저장됩니다.|済州オルレや漢拏山のチェックイン地点（両端1000m・経由地1500m以内）に到着してから記録できます。|Apabila tiba berhampiran titik Jeju Olle atau Hallasan (1000 m di hujung / 1500 m di persinggahan), ketik Daftar masuk untuk merekod.
farDistance|距最近济州打卡点约|Approx. distance to Jeju|가장 가까운 제주 지점까지 약|最寄りの済州地点まで約|Jarak ke titik Jeju terdekat kira-kira
viewRoute|查看路线|View trail|코스 보기|コースを見る|Lihat laluan
navigate|复制坐标|Copy coords|좌표 복사|座標をコピー|Salin koordinat
copiedCoord|已复制坐标|Coordinates copied|좌표가 복사되었습니다|座標をコピーしました|Koordinat disalin
retryGps|重新定位打卡|Retry check-in|다시 위치 확인|もう一度測位|Cuba lagi
browseGuide|浏览进度&指南|Browse Progress & Guide|진행·가이드 보기|進捗&ガイドを見る|Lihat Kemajuan & Panduan
exploreMap|返回地图逛一逛|Explore the map|지도로 돌아가기|地図を見る|Terokai peta
manual|手动标记走完|Mark as walked|직접 완주 기록|手動で完歩を記録|Tandakan selesai
undo|撤销手动记录|Undo manual entry|수동 기록 취소|手動記録を取り消す|Batalkan catatan manual
reset|清除本条打卡|Remove check-ins|체크인 삭제|記録を削除|Padam rekod
sure|确定删除这条路线的打卡记录？|Remove all check-ins for this route?|이 코스의 기록을 지울까요?|このコースの記録を削除しますか？|Padam semua rekod laluan ini?
trail|偶来路线|Olle trail|올레길|オルレ道|Laluan Olle
partial|进行中|In progress|걷는 중|歩行中|Sedang berjalan
all|全部|All|전체|すべて|Semua
easy|轻松|Easy|하|初級|Mudah
medium|适中|Moderate|중|中級|Sederhana
hard|挑战|Hard|상|上級|Mencabar
search|搜索路线编号或地名|Find a number, town or landmark|번호, 지명, 명소 검색|番号・地名・名所で検索|Cari nombor, tempat atau tarikan
nothing|没有符合条件的路线|No matching trails|검색 결과 없음|該当コースなし|Tiada laluan yang sepadan
start|起点|Start|시작점|起点|Mula
mid|途中|Waypoint|경유지|経由地|Persinggahan
end|终点|Finish|종점|終点|Tamat
check|自动打卡点|GPS stops|자동 체크인 지점|自動チェックイン地点|Titik daftar masuk
official|官方路线图|Official map|공식 코스 지도|公式マップ|Peta rasmi
mine|我的|Account|내 정보|マイページ|Akaun
login|登录|Sign in|로그인|ログイン|Log masuk
register|注册|Register|회원가입|新規登録|Daftar
logout|退出登录|Sign out|로그아웃|ログアウト|Log keluar
email|邮箱|Email|이메일|メールアドレス|E-mel
password|密码（至少 8 位）|Password (8+ characters)|비밀번호 (8자 이상)|パスワード（8文字以上）|Kata laluan (8 aksara atau lebih)
nickname|名称|Display name|이름|表示名|Nama paparan
region|城市或国家（选填）|City or country (optional)|도시 또는 국가 (선택)|都市または国（任意）|Bandar atau negara (pilihan)
privacy|定位仅在本机核验。账号只同步打卡点、状态与济州日期。请勿填写地址或坐标。|Location checks run on this device. Only stops, status and Jeju dates sync for walks. Do not enter addresses or coordinates.|위치 정보는 기기에서 확인합니다. 지점·상태·제주 날짜만 동기화합니다. 주소나 좌표를 입력하지 마세요.|位置判定は端末内で行い、地点・状態・済州の日付のみ同期します。住所や座標は入力しないでください。|Lokasi disemak pada peranti. Hanya titik, status dan tarikh Jeju disegerakkan. Jangan masukkan alamat atau koordinat.
save|保存资料|Save profile|정보 저장|プロフィールを保存|Simpan profil
saved|资料已保存|Profile saved|저장 완료|保存しました|Profil disimpan
edit|修改完成进度|Edit progress|진행률 수정|進捗を編集|Ubah kemajuan
apply|保存进度|Save progress|진행률 저장|進捗を保存|Simpan kemajuan
allDone|全部选中|Select all|전체 선택|全選択|Pilih semua
none|全部取消|Clear selection|선택 해제|全解除|Kosongkan pilihan
synced|已同步到账号|Synced to account|동기화 완료|同期済み|Akaun disegerakkan
pending|待同步，联网后自动重试|Sync pending. Retries when online.|연결 후 자동 동기화|オンライン時に再同期します|Penyegerakan akan disambung apabila dalam talian.
importWalks|合并本机游客足迹|Merge guest walks|게스트 기록 합치기|ゲスト記録を統合|Gabungkan rekod tetamu
guest|登录后可跨设备保存足迹，常用设备保持登录 180 天。|Sign in to sync your walks across devices. Stay signed in for 180 days.|로그인하면 기기 간 기록이 동기화되며 180일 동안 로그인 상태가 유지됩니다.|ログインすると端末間で記録を同期し、180日間ログインを維持します。|Log masuk untuk menyegerakkan rekod antara peranti. Sesi kekal aktif selama 180 hari.
invalid|请检查邮箱和密码或个人资料。|Check your email, password or profile.|입력 정보를 확인해 주세요.|入力内容をご確認ください。|Semak e-mel, kata laluan atau butiran profil.
wrong|邮箱或密码错误|Incorrect email or password|이메일 또는 비밀번호 오류|メールアドレスまたはパスワードが違います|E-mel atau kata laluan salah
exists|邮箱已注册，请登录。|Email already registered. Please sign in.|이미 가입한 이메일입니다.|登録済みのメールアドレスです。|E-mel sudah didaftarkan. Sila log masuk.
slow|操作频繁，请稍后重试。|Please try again later.|잠시 후 다시 시도하세요.|しばらくしてからお試しください。|Terlalu banyak percubaan. Cuba lagi sebentar nanti.
network|无法连接账号服务，请联网重试。|Cannot reach account service. Try again online.|계정 서비스에 연결할 수 없습니다.|アカウントに接続できません。|Perkhidmatan akaun tidak dapat dihubungi. Cuba lagi apabila dalam talian.
standalone|单文件版仅支持本地记录。请在网站中注册或登录。|Open the website to sign in. This file stores walks locally.|계정은 웹사이트에서 이용하세요. 파일은 로컬 저장만 가능해요.|ログインはサイトで行ってください。ファイル版は端末にのみ保存します。|Buka laman web untuk log masuk. Fail ini hanya menyimpan rekod pada peranti anda.
local|游客足迹只保存在此浏览器，可选择合并到账号。|Guest walks stay in this browser unless you merge them.|게스트 기록은 직접 합치기 전까지 이 브라우저에만 저장됩니다.|ゲスト記録は統合するまでこのブラウザだけに保存されます。|Rekod tetamu disimpan dalam pelayar ini sehingga anda menggabungkannya.
fail|浏览器存储不可用，关闭页面会丢失进度。|Storage unavailable. Progress will be lost when you leave.|저장할 수 없어 페이지를 닫으면 기록이 사라져요.|保存できません。閉じると記録が消えます。|Storan tidak tersedia. Rekod akan hilang apabila anda meninggalkan halaman ini.
intro|在济州方言里，“偶来”是从家门通往大路的窄巷。如今，这些小路串起海岸、村庄、火山丘和离岛。|In Jeju dialect, an olle is the lane between a home and the main road. Today these paths link villages, volcanic hills, coasts and islands.|올레는 집에서 큰길로 이어지는 좁은 골목을 뜻하는 제주어예요. 지금은 마을과 바다, 오름과 섬을 잇는 길이 되었어요.|オルレは済州の言葉で家から大通りへ続く路地のこと。今では村や海岸、オルムや離島を結んでいます。|Dalam dialek Jeju, olle ialah lorong kecil dari rumah ke jalan utama. Hari ini, laluan ini menghubungkan kampung, bukit gunung berapi, pesisir dan pulau kecil.
how|进度怎么算？|How progress works|진행률 계산|進捗の計算|Cara kemajuan dikira
olle|偶来小路|Olle|올레길|オルレ|Olle
halla|汉拿山|Hallasan|한라산|漢拏山|Hallasan
hTitle|汉拿山步道|Hallasan Trails|한라산 탐방로|漢拏山の登山道|Denai Hallasan
mountainGuide|仅城板岳、观音寺两条线通往白鹿潭，需提前预约。请先查看官方开放情况。|Only Seongpanak and Gwaneumsa reach the crater. Reserve in advance and check trail closures.|백록담은 성판악·관음사 코스로만 갈 수 있어요. 사전 예약과 통제 여부를 확인하세요.|白鹿潭へは城板岳・観音寺の2コースのみ。事前予約と規制の確認が必要です。|Hanya laluan Seongpanak dan Gwaneumsa menuju ke kawah Baengnokdam. Tempah awal dan semak penutupan denai sebelum mendaki.
park|查看汉拿山预约攻略|Hallasan reservation guide|한라산 예약 가이드 보기|漢拏山予約ガイドを見る|Lihat panduan tempahan Hallasan
summit|登顶线|Summit|정상 코스|登頂|Ke puncak
other|非登顶线|Scenic trail|일반 코스|散策|Denai panorama
oneway|单程|One way|편도|片道|Sehala
optional|选打|optional|선택|任意|pilihan
paused|已切换路线类别，请重新开启定位。|Category changed. Restart GPS to track here.|코스 분류 변경 후 위치 추적을 다시 켜세요.|コース切替後は位置情報を再開してください。|Kategori bertukar. Hidupkan semula GPS untuk merekod.
choose|附近有多条路线，请选择|Several trails nearby · choose one|가까운 코스를 선택하세요|付近のコースを選択|Pilih laluan berdekatan
selectGPS|定位打卡 · 仅本路线|Check in on this trail|이 코스만 체크인|このコースのみ記録|Lokasi untuk laluan ini
hDone|汉拿山 7 条步道已全部完成！|All 7 Hallasan trails complete!|한라산 7개 코스 완주!|漢拏山の全7コースを完歩！|Tahniah, semua 7 denai Hallasan selesai!
needsGps|定位打卡后可修改进度|Check in with location to edit|GPS 체크인 후 수정 가능|GPS記録後に編集できます|Daftar masuk melalui GPS untuk mengubah rekod
locked|只能取消或恢复定位打过卡的点。未打卡的点和旧版未核验记录已锁定。|Only location check-ins can be removed or restored. Unvisited and unverified older stops are locked.|GPS로 기록한 지점만 취소하거나 복원할 수 있어요. 미방문 지점과 미확인 이전 기록은 잠겨 있어요.|GPS記録のある地点のみ取消・復元できます。未訪問・未確認の旧記録はロックされています。|Hanya titik yang direkod dengan GPS boleh dibatalkan atau dipulihkan. Titik belum dilawati dan rekod lama yang belum disahkan dikunci.
consent|将游客打卡点、状态和日期合并到账号？本机游客副本会保留。|Merge guest stops, status and dates into your account? The guest copy will remain.|게스트 지점·상태·날짜를 계정에 합칠까요? 기기 사본은 유지됩니다.|ゲストの地点・状態・日付を統合しますか？端末のゲスト記録も残ります。|Gabungkan titik, status dan tarikh tetamu ke akaun? Salinan tetamu akan kekal.
rule|起点与终点均打卡完成度 100%；仅打起点、终点或途中任一点完成度 50%；未打卡为 0%。|Both start & finish = 100%; start, finish, or waypoint = 50%; none = 0%.|시작점·종점 모두 체크인 시 100%, 한 지점(시작·경유·종점)만 기록 시 50%, 미기록 시 0%예요.|起点・終点の両方で100%、起点・経由地・終点のいずれかのみ50%、未記録は0%です。|Mula & tamat = 100%; mula, tamat atau persinggahan sahaja = 50%; tiada rekod = 0%.
range|点击定位打卡时单次获取当前位置，写入后即停，不持续后台定位。有效范围为两端 1000 米、途中 1500 米，误差需在 500 米以内。|Each tap checks your location once and stops immediately—no continuous tracking. Radius is 1000 m at either end and 1500 m at waypoints, within 500 m accuracy.|체크인 버튼을 누를 때 한 번만 위치를 확인하고 기록 후 즉시 종료합니다. 양끝 1000m, 경유지 1500m, 위치 오차 500m 이내에서 기록합니다.|ボタンを押した時だけ1回測位し、記録後は自動終了します（常時追跡なし）。両端1000m・経由地1500m・誤差500m以内で記録します。|Setiap ketikan menyemak lokasi sekali sahaja dan berhenti serta-merta tanpa penjejakan berterusan. Jejari 1000 m di hujung, 1500 m di persinggahan, ralat dalam 500 m.
math|没有打卡为 0%；有起点、终点或途中任一位置打卡为 50%；起点和终点均打卡为 100%。偶来 27 条与汉拿山 7 条分别计算，偶来第 3、15 条 A/B 分支取进度较高的一条。|No check-ins = 0%; start, finish or any midpoint check-in = 50%; both start and finish = 100%. The 27 Olle and 7 Hallasan trails are scored separately, taking the better A/B branch on Olle 3 and 15.|미체크인 0%, 시작·종점·경유지 중 한 곳 이상 체크인 50%, 시작점과 종점 모두 체크인 시 100%입니다. 올레 27개와 한라산 7개를 따로 계산하며 올레 3·15코스는 A/B 중 높은 쪽을 반영합니다.|未記録0%、起点・終点・経由地のいずれか記録で50%、起点と終点の両方で100%です。オルレ27本と漢拏山7本は別集計、オルレ3・15はA/Bの高い方を反映します。|Tiada rekod = 0%; mula, tamat atau mana-mana persinggahan = 50%; mula dan tamat = 100%. 27 laluan Olle dan 7 denai Hallasan dikira berasingan, dengan cabang A/B tertinggi bagi Olle 3 dan 15.
note|手绘地图仅供示意。本站地标用于个人记录，不能代替官方护照或导航。出发前请查看官方改道公告。|Illustrated overview only. Our landmarks are for personal records, not navigation or official stamps. Check official detours before walking.|그림 지도와 경유지는 개인 기록용이에요. 공식 인증이나 길안내에 쓸 수 없어요. 출발 전 우회 공지를 확인하세요.|地図は概略図です。経由地は個人の記録用で、公式スタンプやナビには使えません。出発前に迂回情報をご確認ください。|Peta ilustrasi ini untuk rujukan sahaja. Rekod peribadi tidak menggantikan pasport rasmi atau navigasi. Semak perubahan laluan sebelum bertolak.
news|公告与文章|News & articles|공지·아티클|お知らせ・記事|Berita & artikel
newsNotice|公告|Notice|공지|お知らせ|Notis
newsArticle|攻略|Article|가이드|記事|Artikel
newsAll|查看全部公告与文章|View all notices & articles|모든 공지·아티클 보기|すべてのお知らせ・記事を見る|Lihat semua berita & artikel
empty|还没有足迹。选一条路线，开始第一段旅程吧。|Choose a route to start your first walk.|첫 걸음을 기록할 코스를 골라 보세요.|コースを選んで最初の一歩を記録しましょう。|Belum ada rekod. Pilih laluan untuk bermula.
back|返回|Back|뒤로|戻る|Kembali
close|关闭|Close|닫기|閉じる|Tutup
zoomIn|放大|Zoom in|확대|拡大|Zum masuk
zoomOut|缩小|Zoom out|축소|縮小|Zum keluar
fit|全岛视图|Fit island|전체 지도|全体を表示|Papar seluruh peta
win|恭喜走完全部 27 条路线！|All 27 routes complete!|27개 코스 완주를 축하해요!|全27コース完歩、おめでとう！|Tahniah, semua 27 laluan selesai!
route|路线|Route|코스|コース|Laluan
hour|小时|h|시간|時間|jam
archive|查看足迹|View walks|기록 보기|記録を見る|Lihat rekod
manualTag|手动|Manual|수동|手動|Manual
maphere|在地图查看|Show on map|지도에서 보기|地図で見る|Lihat pada peta
policy|隐私政策|Privacy policy|개인정보 처리방침|プライバシーポリシー|Dasar privasi
terms|服务条款与免责声明|Terms and disclaimer|이용약관 및 면책 안내|利用規約と免責事項|Terma dan penafian
gpsTerms|定位与打卡说明|Location and check-ins|위치정보 이용 안내|位置情報とチェックイン|Lokasi dan daftar masuk
policyBody|Oulai 本地测试版。浏览地图无需账号或定位。账号服务保存邮箱、密码的加盐哈希、昵称及选填地区，用于登录和资料管理。登录 Cookie 有效期 180 天，使用时续期。为限制滥用，服务器短期在内存中处理 IP 和邮箱。|Oulai local preview. Maps work without an account or GPS. Sign-in and profiles use your email, salted password hash, nickname and optional region. The 180-day login cookie renews with use. IP and email are temporarily processed in memory to limit abuse.|Oulai 로컬 테스트 버전입니다. 지도는 가입이나 위치 권한 없이 볼 수 있습니다. 로그인과 프로필 관리에 이메일, 솔트를 적용한 비밀번호 해시, 닉네임, 선택 지역을 저장합니다. 로그인 쿠키는 180일간 유효하며 사용 시 갱신됩니다. 남용 방지를 위해 IP와 이메일을 메모리에서 일시 처리합니다.|Oulai ローカルテスト版。地図の閲覧に登録や測位は不要です。ログインとプロフィール管理のため、メールアドレス、ソルト付きパスワードハッシュ、ニックネーム、任意の地域を保存します。ログインCookieは180日間有効で利用時に更新されます。不正利用防止のためIPとメールをメモリ内で一時処理します。|Pratonton tempatan Oulai. Peta boleh dilihat tanpa akaun atau GPS. Log masuk dan profil menyimpan e-mel, cincangan kata laluan berserta garam, nama panggilan dan kawasan pilihan. Kuki sesi 180 hari diperbaharui apabila digunakan. IP dan e-mel diproses sementara dalam memori untuk mencegah penyalahgunaan.
retention|足迹可反映行踪，默认仅供本人查看，保存至主动删除。浏览器会缓存资料、足迹和待同步结果。可在「我的」修改资料、删除足迹或注销账号。请在其他设备联网刷新或清除站点数据，离线副本无法远程擦除。|Walks can reveal places visited. They are private by default and kept until deleted. The browser caches profiles, walks and pending results. In My account, edit your profile, erase walks or delete your account. Reconnect other devices or clear site data. Offline copies cannot be wiped remotely.|기록은 방문지를 나타낼 수 있으며 기본적으로 비공개이고 삭제할 때까지 보관됩니다. 브라우저는 프로필·기록·동기화 대기 결과를 저장합니다. 내 정보에서 수정, 기록 삭제 또는 탈퇴할 수 있습니다. 다른 기기는 온라인에서 새로 고치거나 사이트 데이터를 지우세요. 오프라인 사본은 원격 삭제할 수 없습니다.|訪問先が分かる記録は原則非公開で削除まで保存します。端末にはプロフィール、記録、同期待ちの結果を保存します。マイページで編集、記録削除、退会ができます。他端末は再接続して更新するかサイトデータを消去してください。オフラインのコピーは遠隔削除できません。|Rekod boleh mendedahkan tempat yang dilawati. Ia peribadi secara lalai dan disimpan sehingga dipadam. Pelayar menyimpan profil, rekod dan hasil menunggu penyegerakan. Edit profil atau padam rekod atau akaun dalam Akaun. Sambungkan semula peranti lain atau kosongkan data laman. Salinan luar talian tidak boleh dipadam dari jauh.
external|将本站地标坐标复制到第三方地图应用导航时，适用该应用的隐私政策。|If you paste trail coordinates into a third-party map app for navigation, that app’s privacy policy applies.|본 사이트의 좌표를 외부 지도 앱에 붙여 넣어 길안내에 이용할 경우 해당 앱의 개인정보 처리방침이 적용됩니다.|当サイトの座標を外部地図アプリに貼り付けて利用する場合は、各アプリのプライバシーポリシーが適用されます.|Jika anda menampal koordinat ke aplikasi peta pihak ketiga untuk navigasi, dasar privasi aplikasi tersebut terpakai.
gpsBody|点击「定位打卡」时，浏览器仅单次获取当前坐标、精度与时间并在本机核验是否到达打卡范围，写入后即自动停止，不持续追踪或保存连续轨迹。可在浏览器设置中随时撤销权限。登录后仅同步路线、打卡点、状态和济州日期，离线结果联网后重试。取消打卡仍保留原日期供恢复，彻底删除请用「删除账号足迹」。|When you tap Check in, the browser reads your location once to verify coordinates, accuracy and time locally, then stops immediately without continuous tracking or storing raw tracks. You can revoke access anytime in browser settings. Signed-in walks sync only route, stop, status and Jeju date, retrying offline changes on reconnect. Unchecking retains the date for restoration; erase walks to remove it.|체크인을 누를 때 브라우저가 현재 좌표·정확도·시간을 한 번만 확인해 기기에서 판정한 뒤 즉시 종료하며, 지속 추적이나 이동 경로 저장을 하지 않습니다. 권한은 브라우저 설정에서 언제든 취소할 수 있습니다. 로그인 시 코스·지점·상태·제주 날짜만 동기화하며 재연결 시 재시도합니다. 체크 해제 시 복원용 날짜가 남으며 완전히 지우려면 기록을 삭제하세요.|チェックイン時に現在地・精度・時刻を1回だけ取得して端末内で判定し、書き込み後は自動で終了します。継続的な測位や軌跡保存は行いません。許可はブラウザ設定からいつでも取り消せます。ログイン時はコース・地点・状態・済州の日付のみ同期し、再接続時に再試行します。チェックを外しても復元用の日付は残るため、完全削除は記録削除をご利用ください。|Apabila anda mengetik Daftar masuk, pelayar menyemak lokasi anda sekali sahaja secara tempatan lalu berhenti serta-merta tanpa penjejakan berterusan atau menyimpan jejak GPS. Izin boleh dibatalkan bila-bila masa dalam tetapan pelayar. Selepas log masuk, hanya laluan, titik, status dan tarikh Jeju disegerakkan. Tarikh disimpan untuk pemulihan apabila tanda dibuang; padam rekod untuk membuangnya.
startConsent|是否获取一次当前位置用于核验打卡？写入后自动结束，不持续定位。请勿为打卡进入危险或封闭区域。|Check your current location once to save a check-in? Locating stops right after checking—no continuous tracking. Never enter closed or unsafe areas.|체크인을 위해 현재 위치를 한 번만 확인할까요? 기록 후 즉시 종료되며 계속 추적하지 않습니다. 위험·통제 구역에 들어가지 마세요.|チェックインのため現在地を1回だけ取得しますか？記録後に自動で終了し、常時測位は行いません。危険・立入禁止区域に入らないでください。|Semak lokasi semasa anda sekali untuk daftar masuk? Ia berhenti serta-merta tanpa penjejakan berterusan. Jangan masuk kawasan berbahaya atau ditutup.
termsBody|Oulai 是独立公益项目，与济州偶来基金会、济州观光公社及汉拿山管理机构无隶属关系。打卡仅作个人纪念，不是官方认证。地图、距离、开放情况可能有误或过期。出发前请核对官方预约、天气与封路公告，现场以管理人员及标识为准。切勿为打卡冒险。依法不能免除的责任不受影响。|Oulai is an independent nonprofit project unaffiliated with Jeju Olle Foundation, Jeju Tourism Organization or Hallasan authorities. Check-ins are personal records without official certification. Maps, distances and access information may be outdated or inaccurate. Check official reservations, weather and closures. Follow staff and signs. Never risk injury to check in. Mandatory legal rights remain unaffected.|Oulai는 제주올레·제주관광공사·한라산 관리기관과 무관한 독립 비영리 프로젝트입니다. 기록은 개인용이며 공식 인증이 아닙니다. 지도·거리·개방 정보는 틀리거나 바뀔 수 있습니다. 공식 예약·날씨·통제 공지를 확인하고 현장 안내를 따르세요. 기록을 위해 위험을 감수하지 마세요. 법상 면제할 수 없는 책임은 유지됩니다.|Oulaiは済州オルレ財団、済州観光公社、漢拏山管理機関とは独立した非営利活動です。記録は個人用で公式認定ではありません。地図・距離・通行情報に誤りや変更があり得ます。公式の予約・天候・規制を確認し、現場の指示に従ってください。記録のために危険を冒さないでください。法定の責任は免除されません。|Oulai ialah projek bukan untung bebas tanpa hubungan rasmi dengan Yayasan Jeju Olle, Organisasi Pelancongan Jeju atau pihak Hallasan. Rekod peribadi ini bukan pengesahan rasmi. Peta, jarak dan akses mungkin berubah atau silap. Semak tempahan rasmi, cuaca dan penutupan. Patuhi arahan petugas dan papan tanda. Jangan ambil risiko untuk merekod. Tanggungjawab wajib di sisi undang-undang kekal.
agree|我已满 14 周岁，已阅读隐私政策并同意服务条款|I am 14 or older, have read the privacy policy and agree to the terms.|만 14세 이상이며 개인정보 처리방침을 읽고 약관에 동의합니다.|14歳以上で、プライバシーポリシーを読み、利用規約に同意します。|Saya berumur sekurang-kurangnya 14 tahun, telah membaca dasar privasi dan bersetuju dengan terma.
manage|数据管理|Manage data|데이터 관리|データ管理|Urus data
eraseGuest|删除本机游客足迹|Erase guest walks on this device|이 기기의 게스트 기록 삭제|端末のゲスト記録を削除|Padam rekod tetamu peranti ini
erase|删除账号足迹|Erase account walks|계정 걷기 기록 삭제|アカウントの記録を削除|Padam rekod akaun
closeAccount|注销账号|Delete account|회원 탈퇴|アカウント削除|Padam akaun
eraseGuestWarn|删除此浏览器的全部游客打卡和进度？无法恢复，不影响账号。|Permanently erase all guest walks in this browser? Accounts are unaffected.|이 브라우저의 게스트 기록을 모두 영구 삭제할까요? 계정에는 영향이 없습니다.|このブラウザのゲスト記録を完全に削除しますか？アカウントには影響しません。|Padam kekal semua rekod tetamu pelayar ini? Akaun tidak terjejas.
eraseWarn|永久删除账号内偶来和汉拿山的全部打卡、进度及本机待同步记录。保留账号及独立游客副本。|Permanently erase all Olle and Hallasan check-ins, progress and pending records here. Keep the account and separate guest copies.|올레·한라산 기록, 진행률 및 이 기기의 대기 기록을 영구 삭제합니다. 계정과 별도 게스트 사본은 유지됩니다.|オルレと漢拏山の全記録・進捗・この端末の同期待ち記録を完全に削除します。アカウントとゲスト記録は残ります。|Padam kekal semua rekod Olle dan Hallasan, kemajuan dan rekod tertunda di sini. Akaun dan salinan tetamu dikekalkan.
closeAccountWarn|永久删除账号、邮箱、资料和全部账号足迹，所有登录会话失效。独立游客足迹需另行删除。无法恢复。|Permanently delete your account, email, profile and all account walks. Sign out all sessions. Erase guest walks separately. This cannot be undone.|계정, 이메일, 프로필, 모든 계정 기록을 영구 삭제하고 모든 세션을 종료합니다. 게스트 기록은 별도로 삭제하세요. 복구할 수 없습니다.|アカウント、メール、プロフィール、全記録を完全に削除し全端末でログアウトします。ゲスト記録は別途削除してください。元に戻せません。|Padam akaun, e-mel, profil dan semua rekod akaun secara kekal serta tamatkan semua sesi. Padam rekod tetamu secara berasingan. Tidak boleh dipulihkan.
deleted|已删除|Deleted|삭제 완료|削除しました|Dipadam
confirmDelete|确认永久删除|Confirm permanent deletion|영구 삭제 확인|完全に削除する|Sahkan pemadaman kekal
stale|账号足迹已在其他设备清空，旧记录不会重新上传。|Walks were erased elsewhere. Old records will not be uploaded again.|다른 기기에서 기록을 삭제하여 이전 기록은 다시 전송되지 않습니다.|他の端末で記録が削除されたため古い記録は再送しません。|Rekod dipadam pada peranti lain. Rekod lama tidak akan dimuat naik semula.
fullGuide|完整攻略页|Full trail guide|상세 가이드|ガイドページ|Panduan penuh
contact|联系邮箱|Contact|문의|お問い合わせ|Hubungi
install|安装到桌面|Install app|홈 화면에 추가|ホームに追加|Pasang aplikasi
installSub|把 Oulai 图标放到手机或电脑桌面，全屏离线打开手绘地图与打卡。|Add Oulai to your home screen or desktop for full-screen offline map access.|Oulai 아이콘을 홈 화면이나 바탕화면에 추가해 오프라인으로 바로 열어보세요.|Oulaiのアイコンをホーム画面やデスクトップに追加し、オフラインですぐ開けます。|Tambah ikon Oulai ke skrin utama atau desktop untuk akses peta luar talian.
installIos|在 Safari 底部点击「分享」按钮，然后选择「添加到主屏幕」即可将 Oulai 图标放到桌面。|In Safari, tap the Share button at the bottom, then choose “Add to Home Screen”.|Safari 하단의 ‘공유’ 버튼을 누른 뒤 ‘홈 화면에 추가’를 선택하세요.|Safari下部の「共有」ボタンをタップし、「ホーム画面に追加」を選んでください。|Dalam Safari, ketik butang Kongsi di bawah, kemudian pilih “Tambah ke Skrin Utama”.
installDone|已安装到桌面|App installed|홈 화면에 추가됨|インストール完了|Aplikasi dipasang
installHint|请在浏览器地址栏或菜单中选择「安装应用 / 添加到主屏幕」。|Use your browser’s address bar or menu to choose “Install app” or “Add to Home Screen”.|브라우저 주소창이나 메뉴에서 ‘앱 설치’ 또는 ‘홈 화면에 추가’를 선택하세요.|ブラウザのアドレスバーまたはメニューから「アプリをインストール」を選択できます。|Gunakan bar alamat atau menu pelayar untuk memilih “Pasang aplikasi”.`
    .split('\n')
    .map((line) => {
      const [key, ...v] = line.split('|')
      return [key, v]
    }),
)
