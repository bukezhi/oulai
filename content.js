// Each row follows the order in base.json. Language order: zh, en, ko, ja, ms.
const names = `始兴 → 广峙其|Siheung → Gwangchigi|시흥 → 광치기|始興 → クァンチギ|Siheung → Gwangchigi
牛岛环线|Udo Island|우도 올레|牛島めぐり|Pulau Udo
广峙其 → 温平|Gwangchigi → Onpyeong|광치기 → 온평|クァンチギ → 温平|Gwangchigi → Onpyeong
温平 → 表善 · 山路|Onpyeong → Pyoseon · Hills|온평 → 표선 · 오름|温平 → 表善・山道|Onpyeong → Pyoseon · Bukit
温平 → 表善 · 海岸|Onpyeong → Pyoseon · Coast|온평 → 표선 · 해안|温平 → 表善・海岸|Onpyeong → Pyoseon · Pesisir
表善 → 南元|Pyoseon → Namwon|표선 → 남원|表善 → 南元|Pyoseon → Namwon
南元 → 牛沼河口|Namwon → Soesokkak|남원 → 쇠소깍|南元 → セソカク|Namwon → Soesokkak
牛沼河口 → 偶来旅行者中心|Soesokkak → Olle Tourist Center|쇠소깍 → 여행자센터|セソカク → オルレ旅行者センター|Soesokkak → Pusat Pelawat Olle
偶来旅行者中心 → 西归浦客运站|Olle Center → Seogwipo Terminal|여행자센터 → 서귀포 버스터미널|オルレ旅行者センター → 西帰浦ターミナル|Pusat Olle → Terminal Seogwipo
西归浦客运站 → 偶来旅行者中心|Seogwipo Terminal → Olle Center|서귀포 버스터미널 → 여행자센터|西帰浦ターミナル → オルレ旅行者センター|Terminal Seogwipo → Pusat Olle
月坪 → 大坪|Wolpyeong → Daepyeong|월평 → 대평|月坪 → 大坪|Wolpyeong → Daepyeong
大坪 → 和顺|Daepyeong → Hwasun|대평 → 화순|大坪 → 和順|Daepyeong → Hwasun
和顺 → 摹瑟浦|Hwasun → Moseulpo|화순 → 모슬포|和順 → モスルポ|Hwasun → Moseulpo
加波岛漫步|Gapado Island|가파도 올레|加波島めぐり|Pulau Gapado
摹瑟浦 → 武陵|Moseulpo → Mureung|모슬포 → 무릉|モスルポ → 武陵|Moseulpo → Mureung
武陵 → 龙水|Mureung → Yongsu|무릉 → 용수|武陵 → 龍水|Mureung → Yongsu
龙水 → 楮旨|Yongsu → Jeoji|용수 → 저지|龍水 → 楮旨|Yongsu → Jeoji
楮旨 → 翰林|Jeoji → Hallim|저지 → 한림|楮旨 → 翰林|Jeoji → Hallim
楮旨 → 西广|Jeoji → Seogwang|저지 → 서광|楮旨 → 西広|Jeoji → Seogwang
翰林 → 高内 · 林间|Hallim → Gonae · Forest|한림 → 고내 · 숲길|翰林 → 高内・森|Hallim → Gonae · Hutan
翰林 → 高内 · 海岸|Hallim → Gonae · Coast|한림 → 고내 · 해안|翰林 → 高内・海岸|Hallim → Gonae · Pesisir
高内 → 光令|Gonae → Gwangnyeong|고내 → 광령|高内 → 光令|Gonae → Gwangnyeong
光令 → 金万德纪念馆|Gwangnyeong → Kim Man-deok Hall|광령 → 김만덕기념관|光令 → 金万徳記念館|Gwangnyeong → Dewan Kim Man-deok
金万德纪念馆 → 朝天|Kim Man-deok Hall → Jocheon|김만덕기념관 → 조천|金万徳記念館 → 朝天|Dewan Kim Man-deok → Jocheon
上楸子岛|Upper Chuja|상추자 올레|上楸子島|Chuja Atas
下楸子岛|Lower Chuja|하추자 올레|下楸子島|Chuja Bawah
朝天 → 金宁|Jocheon → Gimnyeong|조천 → 김녕|朝天 → 金寧|Jocheon → Gimnyeong
金宁 → 下道|Gimnyeong → Hado|김녕 → 하도|金寧 → 下道|Gimnyeong → Hado
下道 → 终达|Hado → Jongdal|하도 → 종달|下道 → 終達|Hado → Jongdal`
const stories = `翻过两座火山丘，石墙围起的田野一直延伸到海边。下坡时，城山日出峰就在前方。|Climb two volcanic hills above a patchwork of stone-walled fields. Seongsan rises ahead on the descent to the sea.|두 오름을 넘으면 돌담으로 나뉜 들판이 바다까지 펼쳐져요. 내리막 너머로 성산일출봉이 보여요.|二つのオルムを越えると、石垣で区切られた畑の向こうに城山日出峰が見えます。|Daki dua bukit gunung berapi di atas petak ladang berpagar batu. Puncak Seongsan kelihatan ketika menuruni bukit ke pantai.
乘船去牛岛，沿黑色熔岩海岸走到下古水洞的浅蓝海湾。|Take a ferry to Udo and follow the dark lava shore to the pale blue bay at Hagosudong.|배를 타고 우도에 들어가 검은 용암 해안을 따라 하고수동의 푸른 바다까지 걸어요.|船で牛島へ。黒い溶岩の海岸をたどり、ハゴスドンの青い入り江へ向かいます。|Naiki feri ke Udo dan ikuti pesisir lava hitam hingga ke teluk biru muda Hagosudong.
从潮间带走向静谧的村落，在婚姻池听济州的建岛传说。|Leave the tidal flats for village lanes and the island’s founding legends at Honinji Pond.|갯벌에서 마을 골목으로 들어가 혼인지에 깃든 제주의 건국 신화를 만나요.|干潟を離れて集落を抜け、済州の建国神話が伝わる婚姻池へ。|Dari dataran pasang surut, susuri lorong kampung dan kenali legenda asal usul Jeju di Kolam Honinji.
登上通岳与独子峰。起伏的山径穿过农田，再回到表善海边。|Climb Tong Oreum and Dokjabong, then cross farmland on the way back to Pyoseon Beach.|통오름과 독자봉을 넘어 밭길을 걷다가 표선 바다로 돌아와요.|トンオルムと独子峰を越え、畑の道を抜けて表善の海へ戻ります。|Daki Tong Oreum dan Dokjabong, kemudian lintasi ladang sebelum kembali ke Pantai Pyoseon.
沿防御石墙和渔港向南，海风一路相随，在牧场附近与山路会合。|Follow the old coastal wall and fishing ports south to meet the inland trail near the pastures.|환해장성과 포구를 따라 남쪽으로 걸으면 바다목장 근처에서 A코스와 만나요.|昔の防壁と漁港をたどり、海辺の牧場付近で山道と合流します。|Ikuti tembok lama dan pelabuhan nelayan ke selatan hingga bertemu laluan pedalaman berhampiran padang ragut.
从表善的白沙出发，沿海女走过的小路穿过一个个小渔村。|Start on the white sands of Pyoseon and follow paths once used by women divers between fishing villages.|표선 백사장에서 출발해 해녀들이 다니던 길로 작은 어촌을 이어요.|表善の白い砂浜から、海女が歩いた小道をたどって漁村を巡ります。|Bermula di pasir putih Pyoseon, ikuti jalan penyelam wanita yang menghubungkan kampung nelayan.
南元的海崖下水色碧绿，沿着渔港走到淡水与海水相遇的牛沼河口。|From the cliffs of Keuneong, pass fishing boats on the way to the river mouth at Soesokkak.|큰엉 절벽과 위미항을 지나 민물과 바다가 만나는 쇠소깍까지 걸어요.|南元の崖と漁港を過ぎ、川と海が出会うセソカクへ。|Dari tebing Keuneong, lalui perahu nelayan menuju ke muara Soesokkak.
沿西归浦海岸走过正房瀑布，再转进市区的小巷和市场。|Trace the Seogwipo shore past Jeongbang Falls before turning into the city’s market streets.|정방폭포 근처 해안길을 지나 서귀포 시내 골목과 시장으로 들어가요.|正房瀑布のそばを通り、西帰浦の路地と市場へ入ります。|Susuri pantai Seogwipo melepasi Air Terjun Jeongbang sebelum membelok ke arah pasar di bandar.
绕过独立岩，沿海蚀崖走向法还浦，近海的几座小岛时隐时现。|Walk past Oedolgae sea stack toward Beophwan Port, with small islands framed by the cliffs.|외돌개에서 법환포구로 가는 절벽길 사이로 작은 섬들이 보였다 사라져요.|ウェドルゲから法還浦へ。断崖の間に小島が見え隠れします。|Dari batu tunggul Oedolgae ke Pelabuhan Beophwan, pulau kecil kelihatan di celah tebing.
从车站往山里走，登孤根山回望西归浦，再穿过柑橘园回到城里。|Head uphill from the terminal to Gogeunsan for a view over Seogwipo, then return through citrus groves.|터미널에서 고근산에 올라 서귀포를 내려다보고 감귤밭을 지나 시내로 돌아와요.|ターミナルから孤根山へ登り、西帰浦を見渡してみかん畑の中を戻ります。|Daki Gogeunsan dari terminal untuk melihat Seogwipo, kemudian kembali melalui kebun limau.
中文海岸的玄武岩柱一根根立在海边，后半程穿过猊来生态公园。|Basalt columns line the Jungmun shore before the trail turns into Yerae Ecological Park.|중문 해안의 주상절리를 보고 예래생태공원의 물길을 따라 걸어요.|中文海岸の柱状節理を眺め、猊来生態公園の水辺を歩きます。|Tiang basalt memenuhi pesisir Jungmun sebelum laluan memasuki Taman Ekologi Yerae.
从大坪港爬上军山岳，再下到安德溪谷。短短一程，山海交替。|Climb from Daepyeong Port to Gunsan Oreum and descend toward Andeok Valley.|대평포구에서 군산오름으로 올라 안덕계곡으로 내려가는 오르내림이 많은 길이에요.|大坪港から軍山オルムへ登り、安徳渓谷へ下る起伏の多い道です。|Daki dari Pelabuhan Daepyeong ke Gunsan Oreum dan turun ke Lembah Andeok.
山房山守着沙溪海岸。绕松岳山走，晴天能远眺加波岛。|Sanbangsan towers over Sagye Beach. Look for Gapado from the slopes of Songaksan.|산방산 아래 사계해안을 지나 송악산에서 가파도를 바라봐요.|山房山のふもとの沙渓海岸を通り、松岳山から加波島を眺めます。|Sanbangsan menjulang di atas Pantai Sagye. Cari Pulau Gapado dari lereng Songaksan.
乘船登上平坦的加波岛，春天沿石墙走进随风起伏的青麦田。|A short ferry ride leads to low, level Gapado, where green barley ripples over stone walls in spring.|배로 건너가는 평탄한 섬이에요. 봄이면 돌담 너머로 청보리가 일렁여요.|船で平らな加波島へ。春には石垣の向こうで青麦が波打ちます。|Naiki feri ke Gapado yang landai. Pada musim bunga, barli hijau beralun di sebalik tembok batu.
从港口转向内陆，穿过芒草摇曳的摹瑟峰和一片幽静的熔岩林。|Turn inland from the port through the silver grass of Moseulbong and a shaded lava forest.|포구를 뒤로하고 모슬봉 억새밭을 지나 고요한 곶자왈로 들어가요.|港を出てモスル峰のススキ原を通り、静かな溶岩の森へ。|Tinggalkan pelabuhan dan lintasi padang rumput perak Moseulbong serta hutan lava yang redup.
水月峰下，海浪在火山灰层上刻出一道道纹路。|Look for bands of volcanic ash exposed by the sea below Suwolbong.|수월봉 아래 바닷길에서는 파도가 깎아 놓은 화산재 지층을 볼 수 있어요.|水月峰のふもとでは、波に削られた火山灰の層を間近に見られます。|Perhatikan lapisan abu gunung berapi yang terdedah akibat hakisan ombak di kaki Suwolbong.
告别海岸，沿水库与田埂去乐天里，最后登上楮旨岳。|Leave the coast for reservoir paths, Nakcheon village and a final climb up Jeoji Oreum.|용수저수지와 낙천리 마을을 지나 저지오름에 올라요.|貯水池から楽泉里の畦道を経て、楮旨オルムへ登ります。|Tinggalkan pesisir, lalui takungan air dan Kampung Nakcheon sebelum mendaki Jeoji Oreum.
穿出林间小径，月令里的仙人掌和挟才的白沙滩就在前方。|Woodland paths open onto wild cacti at Wollyeong and white sand at Hyeopjae.|숲길 끝에서 월령리 선인장 군락과 협재의 흰 모래사장을 만나요.|森を抜けると月令里のサボテンと挟才の白い砂浜が待っています。|Denai hutan membawa anda ke kawasan kaktus liar Wollyeong dan pasir putih Hyeopjae.
从文道支岳望向茶园，脚下是树根和火山石交织的森林小路。|From Mundoji Oreum look toward tea fields, then walk among tangled roots and lava rock.|문도지오름에서 차밭을 바라보고 나무뿌리와 돌이 얽힌 곶자왈을 걸어요.|ムンドジオルムから茶畑を望み、木の根と溶岩が絡む森を歩きます。|Dari Mundoji Oreum, pandang ke kebun teh sebelum menyusuri denai berbatu lava di celah akar pokok.
从翰林港转向内陆，金山公园的常绿树林遮住了午后的阳光。|Turn inland from Hallim Port for an afternoon in the evergreen shade of Geumsan Park.|한림항에서 중산간으로 올라 금산공원의 상록수 그늘 아래를 걸어요.|翰林港から内陸に入り、金山公園の常緑樹の下を歩きます。|Dari Pelabuhan Hallim, menuju ke pedalaman untuk berjalan di bawah teduhan pokok malar hijau Taman Geumsan.
沿郭支沙滩和汉潭海岸走，黑色礁石间藏着一座座小海湾。|Follow Gwakji Beach and the Handam coast past coves tucked between lava rocks.|곽지해수욕장과 한담 해안길을 따라 검은 바위 사이 작은 만을 찾아봐요.|郭支の砂浜とハンダム海岸を歩き、黒い岩の間の入り江を巡ります。|Ikuti Pantai Gwakji dan pesisir Handam melalui teluk kecil di celah batu lava.
沿涯月海边的盐田遗迹走进小村，再沿溪谷向内陆前进。|Pass the old salt pans on the Aewol coast before following a stream inland.|애월 해안의 소금빌레를 지나 계곡을 따라 마을 안으로 걸어요.|涯月海岸の塩田跡を過ぎ、谷川に沿って集落へ入ります。|Lalui bekas kolam garam di pesisir Aewol sebelum menyusuri anak sungai ke pedalaman.
沿无愁川回到北岸，登道头峰看飞机降落，再走入济州旧城。|Follow Musucheon to the north coast and watch planes land from Dodubong before entering old Jeju.|무수천을 따라 북쪽 바다로 나가 도두봉에서 비행기를 보고 제주 원도심으로 향해요.|川沿いに北岸へ。道頭峰で着陸する飛行機を眺め、済州の旧市街へ向かいます。|Susuri Musucheon ke pantai utara dan lihat pesawat mendarat dari Dodubong sebelum memasuki bandar lama Jeju.
登上纱罗峰回望港口，继续向东走到三阳的黑沙滩。|Look back at the harbor from Sarabong before heading east to Samyang’s black sand.|사라봉에서 항구를 내려다보고 동쪽 삼양 검은모래해변까지 걸어요.|沙羅峰から港を見下ろし、東の三陽の黒い砂浜へ向かいます。|Nikmati pemandangan pelabuhan dari Sarabong sebelum menuju ke timur, ke pasir hitam Samyang.
乘船抵达楸子群岛，沿灯塔山脊与跨海桥走向新阳港。|Arrive by ferry and cross the lighthouse ridge and island bridge toward Sinyang Port.|배로 추자도에 들어가 등대 능선과 추자교를 넘어 신양항으로 가요.|船で楸子群島へ。灯台の尾根と橋を渡って新陽港へ向かいます。|Tiba dengan feri dan lintasi rabung rumah api serta jambatan antara pulau ke Pelabuhan Sinyang.
从新阳港出发，沿卵石海滩和大王山的小径绕回上楸子岛。|From Sinyang, follow the pebble beach and Daewangsan paths back to Upper Chuja.|신양항에서 몽돌해변과 대왕산 황금길을 지나 상추자로 돌아와요.|新陽港から小石の浜と大王山の小道を通り、上楸子島へ戻ります。|Dari Sinyang, ikuti pantai berbatu kecil dan denai Daewangsan kembali ke Chuja Atas.
从咸德的浅海登上犀牛峰，再穿过村庄和林地走向金宁。|Climb Seoubong above the shallows of Hamdeok, then cross villages and woods to Gimnyeong.|함덕의 얕은 바다를 뒤로하고 서우봉에 올라 마을과 숲을 지나 김녕으로 걸어요.|咸徳の浅瀬からソウボンへ登り、村と森を抜けて金寧へ歩きます。|Daki Seoubong di atas perairan cetek Hamdeok, kemudian lintasi kampung dan hutan ke Gimnyeong.
风车沿海岸排开，经过月汀里的白沙和海女生活的渔村。|Wind turbines mark the way along Woljeongri’s pale sand and through villages of women divers.|풍차를 따라 월정리 백사장과 해녀 마을을 지나가요.|風車を目印に月汀里の砂浜と海女の村を巡ります。|Ikuti deretan turbin angin di pantai berpasir putih Woljeongri dan lalui kampung penyelam wanita.
从海女博物馆走向地尾峰。山顶能同时看见牛岛和城山日出峰。|From the Haenyeo Museum climb Jimibong for a view of both Udo and Seongsan Sunrise Peak.|해녀박물관에서 지미봉에 올라 우도와 성산일출봉을 한눈에 담아요.|海女博物館から地尾峰に登ると、牛島と城山日出峰を一望できます。|Dari Muzium Haenyeo, daki Jimibong untuk melihat Pulau Udo dan Puncak Matahari Terbit Seongsan.`
export const split = (s) => s.split('\n').map((row) => row.split('|'))
export const titles = split(names),
  info = split(stories)
