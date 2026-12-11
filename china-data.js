/* China Nationwide 7-Region · 28 Iconic Destinations · Multi-Origin & Pure Nationwide Mode */
window.__CHINA_DEPARTURE_HUBS__ = {
  none: { label: '🌐 不限出发地（纯全国版图）', none: true },
  '北京': { label: '🚄 北京出发', lat: 39.9042, lng: 116.4074, name: '北京总枢纽' },
  '上海': { label: '🚄 上海出发', lat: 31.2304, lng: 121.4737, name: '上海总枢纽' },
  '广州': { label: '🚄 广州出发', lat: 23.1291, lng: 113.2644, name: '广州总枢纽' },
  '深圳': { label: '🚄 深圳出发', lat: 22.5431, lng: 114.0579, name: '深圳总枢纽' },
  '成都': { label: '🚄 成都出发', lat: 30.5723, lng: 104.0665, name: '成都总枢纽' },
  '重庆': { label: '🚄 重庆出发', lat: 29.5630, lng: 106.5516, name: '重庆总枢纽' },
  '杭州': { label: '🚄 杭州出发', lat: 30.2741, lng: 120.1551, name: '杭州总枢纽' },
  '南京': { label: '🚄 南京出发', lat: 32.0603, lng: 118.7969, name: '南京总枢纽' },
  '武汉': { label: '🚄 武汉出发', lat: 30.5931, lng: 114.3054, name: '武汉总枢纽' },
  '西安': { label: '🚄 西安出发', lat: 34.3416, lng: 108.9398, name: '西安总枢纽' },
  '长沙': { label: '🚄 长沙出发', lat: 28.2282, lng: 112.9388, name: '长沙总枢纽' },
  '合肥': { label: '🚄 合肥出发', lat: 31.8206, lng: 117.2272, name: '合肥总枢纽' },
  '郑州': { label: '🚄 郑州出发', lat: 34.7466, lng: 113.6253, name: '郑州总枢纽' },
  '厦门': { label: '🚄 厦门出发', lat: 24.4798, lng: 118.0894, name: '厦门总枢纽' },
  '青岛': { label: '🚄 青岛出发', lat: 36.0671, lng: 120.3826, name: '青岛总枢纽' },
  '昆明': { label: '🚄 昆明出发', lat: 25.0389, lng: 102.7183, name: '昆明总枢纽' }
};

window.__BUILD_CHINA_MASTER_ATLAS__ = function (originKey) {
  function arc(lat1, lng1, lat2, lng2, bend, steps) {
    const dx = lng2 - lng1, dy = lat2 - lat1, d = Math.hypot(dx, dy) || 1e-6;
    const mx = (lng1 + lng2) / 2 - (dy / d) * d * (bend || 0.11);
    const my = (lat1 + lat2) / 2 + (dx / d) * d * (bend || 0.11);
    const pts = [], n = steps || 24;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      pts.push([
        Number(((1 - t) * (1 - t) * lat1 + 2 * (1 - t) * t * my + t * t * lat2).toFixed(5)),
        Number(((1 - t) * (1 - t) * lng1 + 2 * (1 - t) * t * mx + t * t * lng2).toFixed(5))
      ]);
    }
    return pts;
  }

  const resolvedCity = (window.__RESOLVE_CHINA_CITY__) ? window.__RESOLVE_CHINA_CITY__(originKey) : null;
  const hubs = window.__CHINA_DEPARTURE_HUBS__;
  const cleanKey = String(originKey || 'none').replace(/市$/, '').trim() || 'none';
  const legacyHub = (cleanKey !== 'none' && hubs[cleanKey]) ? hubs[cleanKey] : null;
  const activeHub = resolvedCity
    ? {
        lat: resolvedCity.lat,
        lng: resolvedCity.lng,
        name: resolvedCity.hubTitle,
        short: resolvedCity.name,
        prov: resolvedCity.prov,
        paramKey: resolvedCity.paramKey,
        isDirect: resolvedCity.isDirect
      }
    : (legacyHub ? {
        lat: legacyHub.lat,
        lng: legacyHub.lng,
        name: legacyHub.name,
        short: cleanKey,
        prov: cleanKey,
        paramKey: cleanKey,
        isDirect: true
      } : null);
  const activeHubKey = activeHub ? activeHub.paramKey : 'none';
  const activeHubShort = activeHub ? activeHub.short : '';

  // Regions (mapped to `day` 1..7 for instant region filtering!)
  const REGIONS = [
    { id: 1, name: '江南华东', color: '#2563EB' },
    { id: 2, name: '京津华北', color: '#DC2626' },
    { id: 3, name: '西北丝路新疆', color: '#EA580C' },
    { id: 4, name: '西南云贵川藏', color: '#059669' },
    { id: 5, name: '华中湘楚赣皖', color: '#7C3AED' },
    { id: 6, name: '岭南桂琼海岛', color: '#0284C7' },
    { id: 7, name: '东北林海冰雪', color: '#0D9488' }
  ];
  const RCOL = {};
  REGIONS.forEach(r => { RCOL[r.id] = r.color; });

  // 27 Iconic Nationwide Destinations (+ Hefei Hub = 28 coordinates covering all major provinces!)
  const SPOTS = [
    // 1. 江南华东
    { r: 1, name: '杭州西湖灵隐', area: '浙江·杭州', lat: 30.2428, lng: 120.1487, price: '免票', free: true, dashed: false,
      meta: '🚄 合肥高铁1.9h·¥193｜春秋最佳', food: '西湖醋鱼·龙井虾仁·片儿川 ¥75/人',
      hl: '西湖十景环湖漫步、灵隐飞来峰祈福、西溪湿地摇橹船与龙井茶山徒步，江南山水美学天花板。', dur: '2~3天', tk: '西湖免票·灵隐¥75' },
    { r: 1, name: '苏州园林周庄', area: '江苏·苏州', lat: 31.3249, lng: 120.6295, price: '¥80', free: false, dashed: false,
      meta: '🚄 合肥高铁2.1h·¥186｜3~5月/9~11月', food: '松鼠桂鱼·蟹黄面·哑巴生煎 ¥80/人',
      hl: '拙政园留园一步一景、平江路评弹摇橹船、金鸡湖落日与周庄同里水乡夜色。', dur: '2~3天', tk: '拙政园¥80' },
    { r: 1, name: '南京钟山秦淮', area: '江苏·南京', lat: 32.0617, lng: 118.8482, price: '免票', free: true, dashed: false,
      meta: '🚄 合肥高铁52m·¥74｜四季皆宜/秋梧桐', food: '盐水鸭·鸭血粉丝汤·李记锅贴 ¥55/人',
      hl: '1小时周末直达六朝古都：中山陵明孝陵梧桐大道、南京博物院、夫子庙秦淮画舫夜游。', dur: '2天', tk: '中山陵/南博免票需预约' },
    { r: 1, name: '黄山宏村徽州', area: '安徽·黄山', lat: 30.1332, lng: 118.1656, price: '¥190', free: false, dashed: false,
      meta: '🚄 合肥高铁1.5h·¥140｜四季云海奇松', food: '臭鳜鱼·毛豆腐·黄山烧饼 ¥68/人',
      hl: '五岳归来不看山，迎客松光明顶奇松怪石云海日出，山脚宏村西递水墨白墙黛瓦。', dur: '2~3天', tk: '黄山¥190·宏村¥94' },
    { r: 1, name: '上海外滩迪士尼', area: '上海', lat: 31.2397, lng: 121.4908, price: '免票', free: true, dashed: false,
      meta: '🚄 合肥高铁2.2h·¥217｜四季亲子都市', food: '本帮红烧肉·小杨生煎·排骨年糕 ¥95/人',
      hl: '外滩万国建筑群与陆家嘴天际线夜景、武康路梧桐漫步、上海迪士尼乐园童话烟花。', dur: '2~3天', tk: '外滩免票·迪士尼¥475起' },
    { r: 1, name: '厦门鼓浪屿环岛', area: '福建·厦门', lat: 24.4478, lng: 118.0672, price: '船票¥35', free: false, dashed: false,
      meta: '🚄 高铁6.2h或直飞1.8h｜10月~次年5月', food: '沙茶面·姜母鸭·土笋冻海鲜 ¥85/人',
      hl: '鼓浪屿万国琴岛漫游、环岛路椰风骑行、曾厝垵沙坡尾文艺街区与南普陀厦大。', dur: '3~4天', tk: '鼓浪屿往返船票¥35' },

    // 2. 京津华北
    { r: 2, name: '北京故宫长城', area: '北京', lat: 39.9163, lng: 116.3972, price: '¥60', free: false, dashed: false,
      meta: '🚄 合肥高铁3.6h·¥473｜4~5月/9~11月冬雪', food: '四季民福烤鸭·铜锅涮肉·炸酱面 ¥110/人',
      hl: '故宫皇城中轴线、天坛祈年殿、颐和园昆明湖、国家博物馆与八达岭/慕田峪长城全刷齐。', dur: '3~5天', tk: '故宫旺季¥60/淡季¥40' },
    { r: 2, name: '大同云冈平遥', area: '山西·晋北晋中', lat: 40.1116, lng: 113.1325, price: '¥120', free: false, dashed: true,
      meta: '✈️ 直飞太原1.8h转高铁｜5~10月古建巡礼', food: '刀削面·平遥牛肉·过油肉栲栳栳 ¥60/人',
      hl: '地上文物看山西：云冈石窟千年大佛、浑源悬空寺应县木塔、晋祠与平遥古城晋商大院。', dur: '4~5天', tk: '云冈¥120·平遥通票¥125' },
    { r: 2, name: '青岛崂山威海', area: '山东·胶东半岛', lat: 36.0611, lng: 120.3189, price: '免票', free: true, dashed: false,
      meta: '🚄 合肥高铁4.2h·¥368｜5~10月看海哈啤酒', food: '青岛扎啤辣炒蛤蜊·鲅鱼水饺 ¥85/人',
      hl: '栈桥八大关红瓦绿树碧海蓝天、小麦岛日落、崂山仰口海岸公路与威海刘公岛火炬八街。', dur: '3~4天', tk: '海滨免票·崂山¥90' },

    // 3. 西北丝路新疆
    { r: 3, name: '西安兵马俑大唐', area: '陕西·西安', lat: 34.2658, lng: 108.9541, price: '¥120', free: false, dashed: false,
      meta: '🚄 合肥高铁4.3h·¥399｜四季碳水古都', food: '羊肉泡馍·肉夹馍凉皮·葫芦鸡 ¥68/人',
      hl: '秦始皇兵马俑世界第八大奇迹、陕西历史博物馆、明城墙骑行与大唐不夜城盛唐灯火。', dur: '3~4天', tk: '兵马俑¥120·城墙¥54' },
    { r: 3, name: '青海湖茶卡张掖', area: '青海·甘肃环线', lat: 36.8856, lng: 100.2114, price: '¥90', free: false, dashed: true,
      meta: '✈️ 直飞西宁2.5h起环线｜6~9月油菜花盐湖', food: '手抓羊肉·炕锅羊排·老酸奶 ¥75/人',
      hl: '青甘大环线前半程：青海湖湛蓝水天、茶卡盐湖天空之镜、翡翠湖与张掖七彩丹霞地貌。', dur: '6~8天环线', tk: '茶卡¥60·丹霞¥93' },
    { r: 3, name: '敦煌莫高窟鸣沙山', area: '甘肃·敦煌', lat: 40.0885, lng: 94.6811, price: '¥238', free: false, dashed: true,
      meta: '✈️ 西宁动车/飞兰州转｜5~10月丝路大漠', food: '驴肉黄面·胡羊焖饼·杏皮水 ¥72/人',
      hl: '莫高窟千年飞天壁画艺术殿堂、鸣沙山骑骆驼看月牙泉星空演唱会、阳关玉门关大漠孤烟。', dur: '2~3天(连青甘)', tk: '莫高窟¥238需提前抢票' },
    { r: 3, name: '北疆喀纳斯禾木', area: '新疆·阿勒泰', lat: 48.7062, lng: 87.0435, price: '¥230', free: false, dashed: true,
      meta: '✈️ 飞乌鲁木齐4.5h转阿勒泰｜9~10月秋色/冬滑雪', food: '大盘鸡·红柳烤肉·冷水狗鱼 ¥85/人',
      hl: '中国秋色天花板：喀纳斯三湾翡翠湖水、禾木村晨雾小木屋图瓦村落与白哈巴雪山彩林。', dur: '7~9天', tk: '喀纳斯区间车通票¥230' },
    { r: 3, name: '伊犁赛里木湖那拉提', area: '新疆·伊犁', lat: 44.5986, lng: 81.1815, price: '¥145', free: false, dashed: true,
      meta: '✈️ 飞乌市/伊宁｜5~8月立体雪山草原独库', food: '烤包子·手抓饭·伊犁马肠冰淇淋 ¥78/人',
      hl: '大西洋最后一滴眼泪赛里木湖自驾、那拉提空中草原、喀拉峻琼库什台与独库公路一日四季。', dur: '6~8天', tk: '赛里木湖自驾¥145' },

    // 4. 西南云贵川藏
    { r: 4, name: '成都熊猫九寨沟', area: '四川·成都阿坝', lat: 30.6586, lng: 104.0648, price: '¥55', free: false, dashed: false,
      meta: '🚄 合肥高铁6.3h或直飞2.4h｜四季巴适/秋九寨', food: '牛油老火锅·串串冒菜·夫妻肺片 ¥88/人',
      hl: '成都大熊猫基地看花花、三星堆青铜神树、都江堰青城山，高铁2h直达九寨沟黄龙人间瑶池。', dur: '4~6天', tk: '熊猫¥55·九寨沟¥280' },
    { r: 4, name: '重庆洪崖洞武隆', area: '重庆', lat: 29.5628, lng: 106.5789, price: '免票', free: true, dashed: false,
      meta: '🚄 合肥高铁5.8h或直飞2.1h｜四季8D魔幻山城', food: '九宫格火锅·重庆小面·江湖菜 ¥78/人',
      hl: '洪崖洞千厮门大桥璀璨夜景、李子坝穿楼轻轨、长江索道与武隆天生三桥仙女山地质奇观。', dur: '3~4天', tk: '市区免票·天生三桥¥125' },
    { r: 4, name: '稻城亚丁川西环线', area: '四川·甘孜', lat: 28.4589, lng: 100.3514, price: '¥266', free: false, dashed: true,
      meta: '✈️ 成都自驾G318川西小环线｜5~10月雪山草甸', food: '牦牛肉汤锅·酥油茶青稞饼 ¥75/人',
      hl: '蓝色星球最后一片净土：康定折多山、新都桥摄影走廊、四姑娘山双桥沟与稻城亚丁牛奶海三神山。', dur: '5~7天', tk: '亚丁含观光车¥266' },
    { r: 4, name: '大理洱海丽江玉龙', area: '云南·滇西环线', lat: 25.6946, lng: 100.1659, price: '免票', free: true, dashed: true,
      meta: '✈️ 直飞昆明/丽江2.8h｜四季如春暖冬首选', food: '野生菌火锅·过桥米线·喜洲粑粑 ¥78/人',
      hl: '昆明滇池海鸥、大理洱海生态廊道骑行、丽江古城大研花巷、玉龙雪山蓝月谷日照金山与香格里拉。', dur: '5~7天', tk: '洱海古城免票·玉龙¥100' },
    { r: 4, name: '贵州黄果树苗寨', area: '贵州·安顺黔东南', lat: 25.9918, lng: 105.6672, price: '¥160', free: false, dashed: true,
      meta: '🚄 直飞贵阳2.1h或高铁｜5~10月23℃清凉避暑', food: '凯里酸汤鱼·丝娃娃·牛肉粉 ¥65/人',
      hl: '亚洲第一大瀑布黄果树水帘洞、荔波小七孔绿宝石水面、西江千户苗寨万家灯火与梵净山云端金顶。', dur: '4~5天', tk: '黄果树¥160·小七孔¥170' },
    { r: 4, name: '拉萨布达拉宫林芝', area: '西藏·拉萨林芝', lat: 29.6555, lng: 91.1172, price: '¥200', free: false, dashed: true,
      meta: '✈️ 飞林芝/拉萨或青藏列车｜3~4月桃花/5~10月', food: '藏式牦牛铜锅·甜茶藏面·石锅鸡 ¥82/人',
      hl: '布达拉宫大昭寺八廓街信仰朝圣、羊卓雍措圣湖蓝冰、纳木措与林芝鲁朗南迦巴瓦日照金山。', dur: '6~8天', tk: '布达拉宫¥200需预约' },

    // 5. 华中湘楚赣皖
    { r: 5, name: '武汉黄鹤楼东湖', area: '湖北·武汉', lat: 30.5448, lng: 114.3025, price: '¥70', free: false, dashed: false,
      meta: '🚄 合肥高铁1.7h·¥135｜3~4月樱花/周末逛吃', food: '热干面豆皮·油焖小龙虾·排骨藕汤 ¥68/人',
      hl: '登黄鹤楼望长江大桥万里江天、湖北省博越王勾践剑、东湖绿道骑行赏樱与粮道街过早烟火。', dur: '2天', tk: '黄鹤楼¥70·省博东湖免票' },
    { r: 5, name: '长沙张家界凤凰', area: '湖南·长沙湘西', lat: 29.3249, lng: 110.4342, price: '¥227', free: false, dashed: false,
      meta: '🚄 合肥高铁3.4h达长沙转张家界｜春秋云海', food: '辣椒炒肉·臭豆腐茶颜悦色·三下锅 ¥72/人',
      hl: '长沙橘子洲岳麓山五一广场夜生活，联动张家界武陵源阿凡达奇峰天门山与凤凰古城沱江夜色。', dur: '3~5天', tk: '张家界4日通票¥227' },
    { r: 5, name: '景德镇婺源庐山', area: '江西·赣北环线', lat: 29.2688, lng: 117.1784, price: '¥95', free: false, dashed: false,
      meta: '🚄 合肥高铁2.2h·¥158｜3月油菜花/11月晒秋', food: '江西小炒瓦罐汤·冷粉碱水粑 ¥58/人',
      hl: '景德镇中国陶瓷博物馆御窑厂淘瓷、婺源篁岭梯田花海晒秋古村，顺游庐山云雾瀑布避暑。', dur: '2~4天', tk: '篁岭含索道¥145' },

    // 6. 岭南桂琼海岛
    { r: 6, name: '桂林漓江阳朔竹筏', area: '广西·桂林阳朔', lat: 24.7785, lng: 110.4966, price: '竹筏¥160', free: false, dashed: true,
      meta: '🚄 直飞桂林2h或高铁｜4~11月甲天下山水', food: '桂林米粉·阳朔啤酒鱼·荔浦芋扣肉 ¥68/人',
      hl: '20元人民币背景兴坪漓江画舫、遇龙河双人人工竹筏漂流、十里画廊电瓶车与龙脊梯田。', dur: '3~4天', tk: '遇龙河竹筏约¥160/人' },
    { r: 6, name: '广州顺德潮汕寻味', area: '广东·大湾区潮汕', lat: 23.1065, lng: 113.3245, price: '免票', free: true, dashed: true,
      meta: '✈️ 直飞广州2.1h或高铁｜秋冬暖阳美食之都', food: '广式早茶烧鹅·顺德双皮奶·潮汕牛肉火锅 ¥95/人',
      hl: '广州塔珠江夜游沙面骑楼、顺德清晖园世界美食之都寻味，高铁延伸潮州牌坊街南澳岛环海。', dur: '3~5天', tk: '市区老街多免票' },
    { r: 6, name: '三亚蜈支洲万宁', area: '海南·琼南海岸', lat: 18.3132, lng: 109.7647, price: '船票¥144', free: false, dashed: true,
      meta: '✈️ 合肥直飞2.8h·约¥590起｜11月~次年4月避寒', food: '椰子鸡火锅·糟粕醋海鲜·清补凉 ¥98/人',
      hl: '亚龙湾细腻白沙滩、蜈支洲岛玻璃海潜水、南山海上观音与万宁日月湾棕榈公路冲浪度假。', dur: '4~5天', tk: '蜈支洲门船票¥144' },

    // 7. 东北林海冰雪
    { r: 7, name: '哈尔滨冰雪雪乡', area: '黑龙江·哈尔滨', lat: 45.7792, lng: 126.5553, price: '¥328', free: false, dashed: true,
      meta: '✈️ 合肥直飞3h·约¥680｜12月~2月冰雪巅峰', food: '老厨家锅包肉·铁锅炖大鹅·马迭尔冰棍 ¥72/人',
      hl: '冰雪大世界巨型冰雕夜幕奇观、圣索菲亚教堂中央大街俄式风情与亚布力滑雪中国雪乡童话蘑菇屋。', dur: '4~5天', tk: '冰雪大世界¥328' },
    { r: 7, name: '长白山天池延吉', area: '吉林·延边长白山', lat: 42.0062, lng: 128.0571, price: '¥225', free: false, dashed: true,
      meta: '✈️ 飞长春/延吉转高铁｜冬雾凇温泉/夏22℃天池', food: '延吉烤肉冷面·参鸡汤·打糕米酒 ¥78/人',
      hl: '长白山北坡西坡主峰俯瞰蔚蓝天池、魔界雾凇漂流火山温泉，搭配延吉民俗园网红弹幕墙逛吃。', dur: '4~5天', tk: '长白山含环保车¥225' }
  ];

  const markers = [];
  const legs = [];
  if (activeHub) {
    const provHint = (!activeHub.isDirect && activeHub.prov) ? (activeHub.prov + '·' + activeHubShort) : activeHubShort;
    markers.push({
      badge: '发', tag: '🚄' + activeHubShort + '出发', name: activeHub.name, lat: activeHub.lat, lng: activeHub.lng,
      color: '#6D28D9', day: 0, is_hotel: true, price: '出发地',
      meta: '🚄 ' + provHint + '高铁/航线辐射全国七大旅行分区（距离与时长已实时测算）',
      food: '点击顶部出发城市按钮可搜索切换全国 34 省 3,173 个城/县，或切回纯全国版图'
    });
  }

  const byRegion = {};
  SPOTS.forEach((s, i) => {
    const seq = i + 1;
    const col = RCOL[s.r] || '#2563EB';
    const regObj = REGIONS.find(r => r.id === s.r);
    const sepIdx = s.meta.indexOf('｜');
    const seasonTail = sepIdx >= 0 ? s.meta.slice(sepIdx) : '';
    let dynMeta = (s.dashed ? '✈️ 热门航线/大环线' : '🚄 热门高铁畅行圈') + seasonTail;
    let useDashed = s.dashed;
    if (activeHub && window.__HAVERSINE_KM__) {
      const km = Math.round(window.__HAVERSINE_KM__(activeHub.lat, activeHub.lng, s.lat, s.lng));
      if (km < 55) {
        dynMeta = '📍 本城核心打卡地' + seasonTail;
        useDashed = false;
      } else if (km <= 1100 && !s.name.includes('拉萨') && !s.name.includes('三亚') && !s.name.includes('新疆') && !s.name.includes('喀纳斯') && !s.name.includes('伊犁')) {
        const hrs = Math.max(0.5, (km * 1.18) / 250 + 0.25).toFixed(1);
        dynMeta = '🚄 距' + activeHubShort + '约' + km.toLocaleString() + 'km·高铁约' + hrs + 'h' + seasonTail;
        useDashed = false;
      } else {
        const hrs = Math.max(1.2, km / 760 + 0.65).toFixed(1);
        dynMeta = '✈️ 距' + activeHubShort + '约' + km.toLocaleString() + 'km·飞约' + hrs + 'h' + seasonTail;
        useDashed = true;
      }
    }
    const mObj = {
      badge: String(seq),
      tag: (useDashed ? '✈️' : '🚄') + (regObj ? regObj.name.slice(0, 2) : '') + '·' + seq,
      name: s.name,
      lat: s.lat,
      lng: s.lng,
      color: col,
      day: s.r,
      is_hotel: false,
      price: s.price,
      is_free: Boolean(s.free),
      meta: dynMeta,
      food: s.food
    };
    markers.push(mObj);
    if (!byRegion[s.r]) byRegion[s.r] = [];
    byRegion[s.r].push(mObj);

    if (activeHub) {
      const dist = Math.hypot(s.lng - activeHub.lng, s.lat - activeHub.lat);
      if (dist > 0.35) {
        legs.push({
          pts: arc(activeHub.lat, activeHub.lng, s.lat, s.lng, (i % 2 === 0 ? 0.10 : -0.10), 22),
          color: col,
          day: s.r,
          dashed: useDashed
        });
      }
    }
  });

  if (!activeHub) {
    Object.keys(byRegion).forEach(rk => {
      const arr = byRegion[rk];
      for (let k = 1; k < arr.length; k++) {
        const a = arr[k - 1], b = arr[k];
        legs.push({
          pts: arc(a.lat, a.lng, b.lat, b.lng, (k % 2 === 0 ? 0.10 : -0.10), 18),
          color: a.color,
          day: Number(rk),
          dashed: false
        });
      }
    });
  }

  const attractions = SPOTS.map(s => ({
    name: s.name,
    area: s.area,
    highlight: s.hl,
    duration: s.dur,
    ticket: s.tk
  }));

  const itinerary = [
    {
      day: 1,
      theme: '中国 1~12 月四季黄金旅行月历（按月份选最美目的地）',
      slots: [
        { time: '3~5月 春', place: '江南烟雨 · 林芝桃花 · 婺源徽州 · 洛阳牡丹', desc: '3月林芝雪山桃花/婺源油菜花/武汉樱花；4~5月杭州西湖、苏州园林、扬州桂林春水如画。' },
        { time: '6~8月 夏', place: '伊犁草原 · 青甘环线 · 贵州23℃ · 青岛威海', desc: '6~7月伊犁赛里木湖那拉提与独库公路封神；7~8月青甘盐湖丹霞、贵州瀑布苗寨与胶东看海避暑。' },
        { time: '9~11月 秋', place: '北疆喀纳斯 · 九寨沟川西 · 北京故宫 · 额济纳', desc: '9月底喀纳斯禾木金秋彩林；10月中下九寨沟稻城亚丁斑斓雪山；11月北京银杏红墙与南京栖霞梧桐。' },
        { time: '12~2月 冬', place: '哈尔滨长白山冰雪 · 三亚海岛避寒 · 云南暖冬', desc: '一北一南冰火两重天：哈尔滨冰雪大世界+雪乡长白山滑雪温泉；或飞三亚万宁大海、大理丽江晒暖阳。' }
      ]
    },
    {
      day: 2,
      theme: '2~4 天周末/小长假 · 高铁直达精品线（说走就走）',
      slots: [
        { time: '1~2h圈', place: '南京钟山秦淮 / 黄山宏村 / 武汉江城 / 杭州西湖', desc: '周五晚或周六早高铁出发，2天1夜人均 ¥600~1300 即可刷齐核心名胜与地道老字号。' },
        { time: '2~3.5h圈', place: '苏州上海都市水乡 / 景德镇婺源 / 长沙湘江美食', desc: '适合3天2夜小长假，逛博物院、古镇夜游与夜市烟火一步到位，人均 ¥1100~1800。' },
        { time: '3.5~4.5h圈', place: '北京皇城中轴4日 / 西安盛唐碳水3日 / 青岛威海看海', desc: '清明五一端午3~4天黄金半径，早班高铁中午前即达景区，人均 ¥1600~2600。' }
      ]
    },
    {
      day: 3,
      theme: '5~9 天年假/国庆寒暑假 · 中国六大史诗级大环线',
      slots: [
        { time: '西北双王', place: '① 青甘大环线 7日  ② 北疆喀纳斯+伊犁 8~10日', desc: '青甘串联青海湖-茶卡-翡翠湖-敦煌-嘉峪关-张掖丹霞；新疆饱览赛里木湖草原与阿勒泰童话秋林。' },
        { time: '西南三绝', place: '③ 昆明大理丽江香格里拉 6日  ④ 川西九寨318进藏 7日', desc: '滇西苍山洱海玉龙雪山四季零差评；川西至拉萨林芝尽览日照金山、冰川海子与藏地人文。' },
        { time: '山海冰雪', place: '⑤ 哈尔滨-亚布力-雪乡-长白山-延吉 6日  ⑥ 桂林阳朔/三亚环岛 5日', desc: '冬季最热门一北一南王牌度假环线，兼顾亲子、情侣与带父母舒适漫游。' }
      ]
    }
  ];

  return {
    title: (activeHub ? (activeHubShort + '出发 · ') : '') + '中国全域七大分区 · 28大顶流旅游地图 & 四季全案攻略',
    partyLabel: activeHub ? (((!activeHub.isDirect && activeHub.prov) ? (activeHub.prov + '·') : '') + activeHubShort + '出发全国网络') : '全国7大分区 · 28大顶流纯享版图',
    dateSpan: '四季月历 + 6大史诗环线',
    budgetSummary: '支持自选中国34省3,173城县 · 2~5m超清卫星/街道 + 360°街景与景区慢直播',
    scaleMode: 'nationwide',
    isChinaMaster: true,
    activeHubKey: activeHubKey,
    activeHubShort: activeHubShort,
    activeHubProv: activeHub ? activeHub.prov : '',
    regions: REGIONS,
    origin: activeHub ? activeHubShort : '',
    dest: '全国',
    macro: { markers: markers, legs: legs },
    scenic: null,
    originArc: null,
    attractions: attractions,
    itinerary: itinerary,
    lodging: {
      primary_area: '城市高铁游：首选双地铁交汇核心商圈（如北京崇文门/杭州龙翔桥/西安钟楼/成都春熙路）',
      primary_price: '¥300~480/间/晚',
      primary_reason: '下高铁 30 分钟内直达酒店放行李，去各大 5A 景区不折返，夜晚步行即可逛吃百年老字号夜市。',
      alt_area: '山海大环线游：首尾省会枢纽酒店 + 核心景区观景民宿（洱海海景/禾木木屋/阳朔遇龙河/亚龙湾）',
      alt_price: '¥320~680/间/晚',
      alt_reason: '首晚在昆明/西宁/乌鲁木齐/拉萨休整适应气候，中段住进风景C位推窗见雪山大海。',
      room_tip: '在微信中直接向小蓝发送任意省份、城市或景区（如「云南5天攻略」「一家三口去北京3天攻略」「西湖十景攻略」），即可一键生成精确到当日 12306 车次与 20m 步行动线的专属活地图！'
    },
    budget: {
      nPeople: 2,
      groupTot: 4600,
      ppTot: 2300,
      railTot: 1300,
      railPp: 650,
      hotelTot: 1400,
      hotelPp: 700,
      foodTot: 1100,
      foodPp: 550,
      miscTot: 800,
      miscPp: 400
    },
    tips: [
      '分档人均预算速查：① 周末高铁短途（2~3天）人均 ¥800~1600；② 跨省名城/海岛游（4~5天）人均 ¥2200~3800；③ 新疆/西藏/青甘大环线（7~9天）人均 ¥4200~6500。',
      '故宫、国博、陕历博、莫高窟、三星堆、布达拉宫、南京博物院等顶流场馆务必提前 5~7 天在官方小程序实名预约。',
      '本活地图支持无极缩放至 2~5 米级屋顶/步道超清视角；点任意景点或右下角「📹 实景天眼」还可一键调起景区 24h 公开慢直播摄像头与 360° 地面全景街景！'
    ]
  };
};
window.__CHINA_MASTER_ATLAS__ = window.__BUILD_CHINA_MASTER_ATLAS__('none');
