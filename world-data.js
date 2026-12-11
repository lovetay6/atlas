/* Global World Map · 6 Grand Regions · 30 Iconic World Destinations · Multi-Origin & Pure World Mode */
window.__WORLD_DEPARTURE_HUBS__ = {
  none: { label: '🌐 不限出发地（纯世界版图）', none: true },
  '上海': { label: '✈️ 上海出发（浦东/虹桥）', lat: 31.2304, lng: 121.4737, name: '上海国际航空枢纽（浦东/虹桥）' },
  '北京': { label: '✈️ 北京出发（首都/大兴）', lat: 39.9042, lng: 116.4074, name: '北京国际航空枢纽（首都/大兴）' },
  '广州': { label: '✈️ 广州出发（白云国际）', lat: 23.1291, lng: 113.2644, name: '广州白云国际航空枢纽' },
  '深圳': { label: '✈️ 深圳出发（宝安/香港联程）', lat: 22.5431, lng: 114.0579, name: '深圳宝安国际航空枢纽' },
  '香港': { label: '✈️ 香港出发（香港国际机场）', lat: 22.3080, lng: 113.9185, name: '香港国际机场全球枢纽' },
  '成都': { label: '✈️ 成都出发（天府/双流）', lat: 30.5723, lng: 104.0665, name: '成都天府国际航空枢纽' },
  '重庆': { label: '✈️ 重庆出发（江北国际）', lat: 29.5630, lng: 106.5516, name: '重庆江北国际航空枢纽' },
  '杭州': { label: '✈️ 杭州出发（萧山国际）', lat: 30.2741, lng: 120.1551, name: '杭州萧山国际航空枢纽' },
  '南京': { label: '✈️ 南京出发（禄口国际）', lat: 32.0603, lng: 118.7969, name: '南京禄口国际航空枢纽' },
  '武汉': { label: '✈️ 武汉出发（天河国际）', lat: 30.5931, lng: 114.3054, name: '武汉天河国际航空枢纽' },
  '西安': { label: '✈️ 西安出发（咸阳国际）', lat: 34.3416, lng: 108.9398, name: '西安咸阳国际航空枢纽' },
  '昆明': { label: '✈️ 昆明出发（长水国际）', lat: 25.0389, lng: 102.7183, name: '昆明长水东南亚国际门户' },
  '厦门': { label: '✈️ 厦门出发（高崎国际）', lat: 24.4798, lng: 118.0894, name: '厦门高崎国际航空枢纽' },
  '青岛': { label: '✈️ 青岛出发（胶东国际）', lat: 36.0671, lng: 120.3826, name: '青岛胶东国际航空枢纽' },
  '长沙': { label: '✈️ 长沙出发（黄花国际）', lat: 28.2282, lng: 112.9388, name: '长沙黄花国际航空枢纽' },
  '郑州': { label: '✈️ 郑州出发（新郑国际）', lat: 34.7466, lng: 113.6253, name: '郑州新郑国际航空枢纽' },
  '天津': { label: '✈️ 天津出发（滨海国际）', lat: 39.1256, lng: 117.1902, name: '天津滨海国际航空枢纽' },
  '合肥': { label: '✈️ 合肥出发（新桥/沪宁联程）', lat: 31.8206, lng: 117.2272, name: '合肥新桥国际枢纽' }
};

window.__BUILD_WORLD_MASTER_ATLAS__ = function (originKey) {
  function arc(lat1, lng1, lat2, lng2, bend, steps) {
    const dx = lng2 - lng1, dy = lat2 - lat1, d = Math.hypot(dx, dy) || 1e-6;
    const mx = (lng1 + lng2) / 2 - (dy / d) * d * (bend || 0.12);
    const my = (lat1 + lat2) / 2 + (dx / d) * d * (bend || 0.12);
    const pts = [], n = steps || 28;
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
  const hubs = window.__WORLD_DEPARTURE_HUBS__;
  const cleanKey = String(originKey || 'none').replace(/市$/, '').trim() || 'none';
  const legacyHub = (cleanKey !== 'none' && hubs[cleanKey]) ? hubs[cleanKey] : null;
  const activeHub = resolvedCity
    ? {
        lat: resolvedCity.wgsLat,
        lng: resolvedCity.wgsLng,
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

  const REGIONS = [
    { id: 1, name: '日韩东亚近邻', color: '#2563EB' },
    { id: 2, name: '东南亚免签海岛', color: '#059669' },
    { id: 3, name: '中东印度洋免签', color: '#0284C7' },
    { id: 4, name: '欧洲雪山古迹', color: '#7C3AED' },
    { id: 5, name: '美洲都市奇观', color: '#EA580C' },
    { id: 6, name: '澳新非洲极地', color: '#DC2626' }
  ];
  const RCOL = {};
  REGIONS.forEach(r => { RCOL[r.id] = r.color; });

  // All 30 World Destinations in true WGS-84 coordinates
  const SPOTS = [
    // 1. 日韩东亚近邻 (2~4h)
    { r: 1, name: '日本·东京富士山镰仓', area: '东亚·日本关东', lat: 35.6586, lng: 139.7454, price: '电子签', free: false,
      meta: '✈️ 直飞3h｜3~4月樱花/11月红叶/冬看富士', food: '银座寿司·一兰拉面·和牛烧肉 ¥180/人',
      hl: '东京塔与涩谷Sky城市天际线、浅草寺上野公园、镰仓高校前海岸电车与河口湖富士山倒影。', dur: '5~6天', tk: '单次电子签·交通西瓜卡' },
    { r: 1, name: '日本·京都大阪奈良', area: '东亚·日本关西', lat: 34.9949, lng: 135.7850, price: '电子签', free: false,
      meta: '✈️ 直飞2.8h｜春秋古寺枫叶樱花天花板', food: '京都怀石豆腐·道顿堀章鱼烧神户牛 ¥165/人',
      hl: '清水寺三年坂和服漫步、伏见稻荷千本鸟居、岚山竹林小火车、奈良喂小鹿与大阪环球影城。', dur: '5~7天', tk: '清水寺约¥25·USJ约¥460' },
    { r: 1, name: '日本·北海道札幌小樽', area: '东亚·日本北海道', lat: 43.0618, lng: 141.3545, price: '电子签', free: false,
      meta: '✈️ 飞札幌4h｜12~2月粉雪温泉/7月薰衣草', food: '帝王蟹海鲜丼·汤咖喱·白色恋人冰淇淋 ¥200/人',
      hl: '《情书》小樽运河雪灯、登别洞爷湖雪见露天温泉、二世古粉雪滑雪与夏季富良野彩虹花田。', dur: '5~6天', tk: '四季浪漫度假首选' },
    { r: 1, name: '韩国·济州岛首尔', area: '东亚·韩国', lat: 33.4996, lng: 126.5312, price: '济州免签', free: true,
      meta: '✈️ 直飞2h说走就走｜春秋海风咖啡海岸', food: '黑猪肉烤肉·参鸡汤·酱蟹炸鸡 ¥130/人',
      hl: '济州岛白沙果冻海免签直飞：城山日出峰、牛岛环海骑行、涯月邑海景咖啡街；联程首尔景福宫明洞逛吃。', dur: '3~5天', tk: '济州岛持护照免签入境' },

    // 2. 东南亚免签海岛 (3~6h)
    { r: 2, name: '泰国·曼谷普吉清迈', area: '东南亚·泰国', lat: 13.7563, lng: 100.5018, price: '永久免签', free: true,
      meta: '✈️ 直飞3.8h｜11月~次年4月凉季海岛巅峰', food: '冬阴功妈妈面·咖喱蟹·芒果糯米饭 ¥85/人',
      hl: '中泰互免签证说走就走：曼谷大皇宫郑王庙湄南河夜游、普吉皮皮岛斯米兰玻璃海浮潜、清迈古城周末夜市。', dur: '5~7天', tk: '持护照免签停留30天' },
    { r: 2, name: '新加坡·滨海湾圣淘沙', area: '东南亚·新加坡', lat: 1.2834, lng: 103.8607, price: '免签', free: true,
      meta: '✈️ 直飞5h｜全年皆宜·全球治安亲子天花板', food: '珍宝辣椒螃蟹·天天海南鸡饭·肉骨茶 ¥140/人',
      hl: '免签花园城市：星耀樟宜室内瀑布、滨海湾花园超级树灯光秀、金沙无边泳池与圣淘沙环球影城海洋馆。', dur: '4~5天', tk: '免签(提前填SG电子入境卡)' },
    { r: 2, name: '马来西亚·吉隆坡仙本那', area: '东南亚·马来西亚', lat: 3.1579, lng: 101.7116, price: '免签', free: true,
      meta: '✈️ 直飞4.8h｜四季潜水与南洋华人美食宝库', food: '猫山王榴莲·娘惹菜·新峰肉骨茶海鲜 ¥95/人',
      hl: '吉隆坡双子塔夜景、槟城乔治市壁画美食老街、马六甲海峡落日，飞沙巴亚庇看红树林萤火虫与仙本那水屋浮潜。', dur: '5~7天', tk: '免签(填MDAC电子卡)' },
    { r: 2, name: '越南·河内下龙湾岘港', area: '东南亚·越南', lat: 21.0285, lng: 105.8542, price: '电子签/富国免签', free: false,
      meta: '✈️ 直飞2.8h或广西高铁出境｜10月~4月清爽', food: '河内火车街滴漏咖啡·越南河粉法棍海鲜 ¥65/人',
      hl: '河内三十六古街与还剑湖法式风情、世界遗产海上桂林下龙湾豪华游船、岘港巴拿山佛手金桥与会安灯笼古镇。', dur: '4~6天', tk: '富国岛直飞免签·全境电子签' },
    { r: 2, name: '印尼·巴厘岛乌布佩尼达', area: '东南亚·印度尼西亚', lat: -8.4095, lng: 115.1889, price: '落地签', free: false,
      meta: '✈️ 飞登巴萨6h｜4~10月旱季一流海岛悬崖', food: '金巴兰日落海鲜烧烤·脏鸭餐猪肋排 ¥110/人',
      hl: '乌布德格拉朗梯田丛林秋千、乌鲁瓦图情人崖悬崖海景下午茶、佩尼达岛精灵坠崖果冻浪与顶奢悬崖泳池酒店。', dur: '5~7天', tk: '电子落地签e-VOA秒出' },

    // 3. 中东印度洋免签 (6~9h)
    { r: 3, name: '马尔代夫·一岛一酒店', area: '印度洋·马尔代夫', lat: 4.1755, lng: 73.5093, price: '免签', free: true,
      meta: '✈️ 直飞马累7.5h｜11月~4月旱季玻璃海蜜月王', food: '水屋漂浮早餐·海底餐厅烛光海鲜一价全包',
      hl: '全球海岛度假终极梦想：水飞俯瞰印度洋珍珠环礁、水屋直通珊瑚礁浮潜看海龟魔鬼鱼、绝美拖尾白沙滩日落。', dur: '5~7天(4晚岛上)', tk: '免签·按预算选六星/五星岛' },
    { r: 3, name: '阿联酋·迪拜阿布扎比', area: '中东·阿联酋', lat: 25.1972, lng: 55.2744, price: '免签', free: true,
      meta: '✈️ 直飞8.5h｜11月~3月25℃黄金暖冬奢华游', food: '阿拉伯烤肉拼盘·帆船酒店下午茶海鲜 ¥220/人',
      hl: '白本护照说走就走：世界第一高哈利法塔音乐喷泉、棕榈岛高空跳伞、红沙漠冲沙与阿布扎比纯白谢赫扎耶德大清真寺卢浮宫。', dur: '5~6天', tk: '持护照直接免签入境' },
    { r: 3, name: '土耳其·伊斯坦布尔热气球', area: '欧亚交界·土耳其', lat: 41.0086, lng: 28.9802, price: '电子签秒出', free: false,
      meta: '✈️ 直飞10h｜4~10月浪漫热气球与蓝色海岸', food: '土耳其旋转烤肉·瓦罐牛肉·开心果巴克拉瓦 ¥120/人',
      hl: '横跨欧亚大陆的蓝色圣索菲亚与博斯普鲁斯海峡游船、卡帕多奇亚百颗热气球日出奇景、棉花堡与D400最美地中海公路滑翔伞。', dur: '8~10天', tk: '官网电子签5分钟出签' },
    { r: 3, name: '埃及·开罗金字塔尼罗河', area: '北非中东·埃及', lat: 29.9792, lng: 31.1342, price: '落地签', free: false,
      meta: '✈️ 直飞开罗10.5h｜10月~4月探秘七千年古文明', food: '尼罗河烤鸽子·烤羊排海鲜餐 ¥90/人',
      hl: '人类文明震撼巅峰：吉萨胡夫金字塔与狮身人面像、全新大埃及博物馆图坦卡蒙黄金面具、卢克索神庙热气球与红海赫尔格达潜水。', dur: '8~10天', tk: '机场25美元贴纸落地签' },

    // 4. 欧洲雪山古迹 (10~12h)
    { r: 4, name: '法国·巴黎卢浮宫南法', area: '西欧·法国', lat: 48.8584, lng: 2.2945, price: '申根签', free: false,
      meta: '✈️ 直飞11h｜4~10月塞纳河左岸与薰衣草蔚蓝海岸', food: '法式油封鸭鹅肝·塞纳河游船晚宴·马卡龙 ¥260/人',
      hl: '埃菲尔铁塔战神广场夜景、卢浮宫三大镇馆之宝、奥赛印象派与凡尔赛宫镜厅，高铁南下尼斯摩纳哥地中海蔚蓝海岸。', dur: '4~7天(连法意瑞)', tk: '卢浮宫€22需提前预约' },
    { r: 4, name: '瑞士·少女峰卢塞恩采尔马特', area: '中欧·瑞士', lat: 46.5475, lng: 7.9826, price: '申根签', free: false,
      meta: '✈️ 飞苏黎世/日内瓦11h｜5~10月绿野雪山/冬滑雪', food: '芝士火锅·卢塞恩湖畔牛排·瑞士手工巧克力 ¥290/人',
      hl: '人间童话阿尔卑斯：格林德瓦梦幻山坡、齿轮火车登欧洲屋脊少女峰、金色山口全景列车、因特拉肯滑翔伞与马特洪峰日照金山。', dur: '5~7天', tk: '推荐Swiss Travel Pass通票' },
    { r: 4, name: '意大利·罗马佛罗伦萨威尼斯', area: '南欧·意大利', lat: 41.8902, lng: 12.4922, price: '申根签', free: false,
      meta: '✈️ 直飞罗马/米兰11.5h｜春秋文艺复兴与海岸阳光', food: 'T骨牛排·手工意面披萨·Gelato冰淇淋 ¥190/人',
      hl: '古罗马斗兽场许愿池梵蒂冈圣彼得大教堂、佛罗伦萨圣母百花大教堂乌菲兹美术馆、威尼斯贡多拉水城与五渔村阿马尔菲海岸。', dur: '7~10天', tk: '世界文化遗产数量全球第一' },
    { r: 4, name: '英国·伦敦爱丁堡剑桥', area: '西欧·英国', lat: 51.5007, lng: 0.1246, price: '英签', free: false,
      meta: '✈️ 直飞伦敦11.5h｜5~9月日照超长城堡花园季', food: '英式皇家下午茶·炸鱼薯条·惠灵顿牛排 ¥240/人',
      hl: '大笨钟伦敦眼泰晤士河巡航、免费逛大英博物馆与国家美术馆、剑桥康河撑篙、乘火车北上哈利波特魔法之城爱丁堡与苏格兰高地。', dur: '7~9天', tk: '大英博物馆免票需预约' },
    { r: 4, name: '西班牙·巴塞罗那马德里', area: '南欧·西班牙', lat: 41.4036, lng: 2.1744, price: '申根签', free: false,
      meta: '✈️ 直飞12h｜四季阳光明媚高迪艺术与热情海岸', food: '伊比利亚火腿·海鲜饭Paella·Tapas桑格利亚酒 ¥185/人',
      hl: '巴塞罗那圣家堂百年魔幻光影、巴特罗之家与奎尔公园高迪建筑奇迹、马德里皇宫普拉多美术馆与塞维利亚弗拉门戈格拉纳达阿尔罕布拉宫。', dur: '7~9天', tk: '圣家堂门票务必提前2周订' },
    { r: 4, name: '冰岛·极光蓝湖冰河湖环岛', area: '北欧·冰岛', lat: 64.1466, lng: -21.9426, price: '申根签', free: false,
      meta: '✈️ 欧转飞雷克雅未克｜9~3月追极光蓝冰洞/6~8月午夜阳光', food: '冰岛小龙虾汤·烤羊排·地热温泉面包 ¥280/人',
      hl: '外星球般的极致地貌：蓝湖地热硅泥温泉、黄金圈间歇泉大瀑布、维克黑沙滩、杰古沙龙钻石冰沙滩瓦特纳蓝冰洞与漫天舞动北极光。', dur: '7~10天', tk: '终生难忘的地球尽头奇景' },
    { r: 4, name: '希腊·圣托里尼雅典爱琴海', area: '南欧·希腊', lat: 36.4618, lng: 25.3753, price: '申根签', free: false,
      meta: '✈️ 直飞雅典11h｜4~10月爱琴海纯白蓝顶最美日落', food: '爱琴海烤章鱼海鲜·希腊烤肉Pita酸奶 ¥175/人',
      hl: '雅典卫城帕特农神庙千年西方文明起点，乘船或短飞圣托里尼伊亚小镇住悬崖洞穴泳池酒店，看全世界最浪漫的爱琴海蓝顶教堂落日。', dur: '6~8天', tk: '蜜月与海景摄影圣地' },

    // 5. 美洲都市奇观 (太平洋视角跨洋直飞: lng + 360 置于太平洋东岸，实现六大洲同屏无折返)
    { r: 5, short: '美国·纽约', name: '美国·纽约自由女神大都会', area: '北美·美东海岸', lat: 40.6892, lng: 285.9555, price: '十年美签', free: false,
      meta: '✈️ 直飞14h｜春秋中央公园金秋与都市艺术巡礼', food: '纽约干式熟成牛排·贝果龙虾卷·百老汇餐吧 ¥260/人',
      hl: '自由女神像游船与曼哈顿摩天大楼天际线、大都会艺术博物馆MoMA、中央公园漫步、时代广场百老汇音乐剧，高铁联游华盛顿波士顿。', dur: '6~8天', tk: '世界顶级博物馆与都会景观' },
    { r: 5, short: '美国·加州峡谷', name: '美国·加州一号公路大峡谷', area: '北美·美西自驾', lat: 37.8199, lng: 237.5217, price: '十年美签', free: false,
      meta: '✈️ 直飞旧金山/洛杉矶12h｜4~10月全球最经典公路自驾', food: 'In-N-Out汉堡·旧金山渔人码头酸面包蛤蜊浓汤 ¥220/人',
      hl: '旧金山金门大桥九曲花街、自驾太平洋悬崖一号公路大苏尔至洛杉矶好莱坞环球影城，内陆延伸拉斯维加斯科罗拉多大峡谷羚羊谷马蹄湾。', dur: '9~12天', tk: '国家公园年卡$80/车超划算' },
    { r: 5, short: '加拿大·班夫', name: '加拿大·班夫露易丝湖温哥华', area: '北美·加拿大落基山', lat: 51.4254, lng: 243.8227, price: '加签', free: false,
      meta: '✈️ 直飞温哥华10.5h｜6~9月翡翠冰川湖/10月金秋雪山', food: '艾伯塔AAA级牛排·太平洋野生三文鱼枫糖美食 ¥230/人',
      hl: '落基山脉皇冠明珠：露易丝湖与梦莲湖不可思议的蒂芙尼蓝冰川湖水、冰原大道哥伦比亚大冰原雪车与宜居海湾城市温哥华维多利亚。', dur: '7~9天', tk: '自然风光纯净度满分' },
    { r: 5, short: '秘鲁·马丘比丘', name: '秘鲁/巴西·马丘比丘伊瓜苏', area: '南美·印加与雨林', lat: -13.1631, lng: 287.4550, price: '有美签免签秘鲁', free: false,
      meta: '✈️ 经欧/美转机｜5~9月旱季探秘印加天空之城', food: '秘鲁国菜柠檬腌生鱼Ceviche·巴西烤肉 ¥150/人',
      hl: '持有效美签/申根可免签秘鲁：云端上的印加失落之城马丘比丘、库斯科古城彩虹山；联程巴西里约基督山科帕卡巴纳海滩与伊瓜苏魔鬼咽喉巨瀑。', dur: '10~13天', tk: '马丘比丘门票需提前数月锁定' },

    // 6. 澳新非洲极地 (反季纯净自驾)
    { r: 6, name: '澳大利亚·悉尼大洋路大堡礁', area: '大洋洲·澳大利亚', lat: -33.8568, lng: 151.2153, price: '电子签', free: false,
      meta: '✈️ 直飞悉尼/墨尔本10h｜10月~4月南半球反季暖阳海岸', food: '悉尼鱼市场现开生蚝澳龙·墨尔本精品咖啡和牛 ¥220/人',
      hl: '时差仅2~3小时无痛长线：悉尼歌剧院海港大桥帆船日落、墨尔本大洋路十二门徒海岸奇岩自驾、凯恩斯直升机俯瞰心形大堡礁浮潜抱考拉。', dur: '8~10天', tk: '全程网申电子签无贴纸' },
    { r: 6, name: '新西兰·皇后镇峡湾库克山', area: '大洋洲·新西兰南岛', lat: -45.0312, lng: 168.6626, price: '电子签', free: false,
      meta: '✈️ 直飞奥克兰11.5h转南岛｜11~12月鲁冰花/4~5月金秋', food: '皇后镇大汉堡Fergburger·高山三文鱼黑金鲍羊排 ¥230/人',
      hl: '中土世界自驾天花板：特卡波湖牧羊人教堂银河星空与紫色鲁冰花海、库克山冰川徒步、瓦纳卡孤独的树、极限运动之都皇后镇与米尔福德峡湾。', dur: '8~11天', tk: '中国驾照+NZTA认证翻译件可自驾' },
    { r: 6, name: '肯尼亚/坦桑·动物大迁徙猎游', area: '东非·野生动物王国', lat: -1.4061, lng: 35.0117, price: '电子授权eTA', free: false,
      meta: '✈️ 飞内罗毕11.5h｜7~9月马拉河天国之渡动物大迁徙', food: '草原野奢营地烤肉自助与日落Sundowner香槟',
      hl: '一生必看一次的生命史诗：乘敞篷越野车与热气球在马赛马拉、塞伦盖蒂大草原追逐百万角马斑马过河与非洲五霸（狮豹象犀牛水牛），远眺乞力马扎罗雪山。', dur: '8~10天', tk: '肯尼亚免签改电子旅行授权eTA' },
    { r: 6, name: '摩洛哥·舍夫沙万撒哈拉沙漠', area: '北非·摩洛哥', lat: 31.6295, lng: -7.9811, price: '免签', free: true,
      meta: '✈️ 飞卡萨布兰卡13h｜3~5月/9~11月免签一千零一夜异域', food: '摩洛哥塔吉锅炖羊肉·薄荷茶库斯库斯 ¥120/人',
      hl: '对中国护照完全免签的北非彩色童话：卡萨布兰卡海上清真寺、马拉喀什不眠广场YSL花园、梦幻蓝色山城舍夫沙万与梅尔祖卡撒哈拉沙漠骑骆驼住星空帐篷。', dur: '8~10天', tk: '白本护照免签入境停留90天' }
  ];

  const markers = [];
  const legs = [];
  if (activeHub) {
    const provHint = (!activeHub.isDirect && activeHub.prov) ? (activeHub.prov + '·' + activeHubShort) : activeHubShort;
    markers.push({
      badge: '发', tag: '✈️' + activeHubShort + '出发', shortName: activeHubShort + '出发', name: activeHub.name,
      lat: activeHub.lat, lng: activeHub.lng,
      wgs: true, color: '#6D28D9', day: 0, is_hotel: true, price: '出发地',
      meta: '✈️ ' + provHint + '出发畅飞全球六大洲 30 国（各目的地距离与航程已按当前城市实时测算）',
      food: '点击顶部出发城市按钮可随时搜索切换中国 34 省 3,173 个任意城/县，或切回纯世界版图'
    });
  }

  const byRegion = {};
  SPOTS.forEach((s, i) => {
    const seq = i + 1;
    const col = RCOL[s.r] || '#2563EB';
    const regObj = REGIONS.find(r => r.id === s.r);
    const parts = s.name.split('·');
    const autoShort = s.short || (parts[0].split('/')[0] + '·' + (parts[1] || '').slice(0, 2));
    let dynMeta = s.meta;
    if (activeHub && window.__HAVERSINE_KM__) {
      const km = Math.round(window.__HAVERSINE_KM__(activeHub.lat, activeHub.lng, s.lat, s.lng));
      const hrs = Math.max(1.2, km / 800 + 0.65).toFixed(1);
      const sepIdx = s.meta.indexOf('｜');
      const tail = sepIdx >= 0 ? s.meta.slice(sepIdx) : '';
      dynMeta = '✈️ 距' + activeHubShort + '约' + km.toLocaleString() + 'km·飞约' + hrs + 'h' + tail;
    }
    const mObj = {
      badge: String(seq),
      tag: '✈️' + (regObj ? regObj.name.slice(0, 2) : '') + '·' + seq,
      shortName: autoShort,
      name: s.name,
      lat: s.lat,
      lng: s.lng,
      wgs: true,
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
      legs.push({
        pts: arc(activeHub.lat, activeHub.lng, s.lat, s.lng, (i % 2 === 0 ? 0.13 : -0.13), 28),
        wgs: true,
        color: col,
        day: s.r,
        dashed: true
      });
    }
  });

  // In pure World Map mode (no single departure city), link classic regional cross-country loops cleanly!
  if (!activeHub) {
    Object.keys(byRegion).forEach(rk => {
      const arr = byRegion[rk];
      for (let k = 1; k < arr.length; k++) {
        const a = arr[k - 1], b = arr[k];
        const dist = Math.hypot(b.lng - a.lng, b.lat - a.lat);
        if (dist <= 52) {
          legs.push({
            pts: arc(a.lat, a.lng, b.lat, b.lng, (k % 2 === 0 ? 0.12 : -0.12), 20),
            wgs: true,
            color: a.color,
            day: Number(rk),
            dashed: true
          });
        }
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
      theme: '说走就走 · 中国护照热门免签 & 落地签白本直飞清单',
      slots: [
        { time: '互免直飞', place: '新加坡 · 泰国 · 马来西亚 · 马尔代夫 · 阿联酋迪拜 · 摩洛哥 · 济州岛', desc: '持有效期6个月以上中国护照买张机票即可直接出境（新马提前网填免费电子入境卡），最适合3~7天假期随时出发！' },
        { time: '秒出电子/落地', place: '土耳其(5分钟电子签) · 埃及(25刀落地签) · 巴厘岛(电子落地签) · 肯尼亚eTA', desc: '无需寄护照跑签证中心，出发前手机填表缴费即出，轻松解锁热气球、金字塔与火山海岛。' },
        { time: '简化电子签', place: '日本单次电子签 · 澳大利亚/新西兰全程网申无贴纸签', desc: '全程线上提交电子材料，无需跑领馆贴签，出签后打印电子准签信即可登机。' }
      ]
    },
    {
      day: 2,
      theme: '全球 1~12 月四季最佳出境旅行月历（跟着好天气环游世界）',
      slots: [
        { time: '3~5月 春', place: '日本关东关西樱花 · 荷兰法国春景 · 摩洛哥撒哈拉 · 土耳其热气球', desc: '3月底~4月中旬东京京都樱花满开；4~5月地中海与北非气温22℃不晒且游客适中。' },
        { time: '6~8月 夏', place: '瑞士阿尔卑斯 · 英国爱丁堡 · 加拿大班夫落基山 · 肯尼亚动物大迁徙 · 巴厘岛', desc: '北半球高山湖泊最翠绿清爽；7~8月东非马拉河天国之渡巅峰，巴厘岛正值旱季不闷热。' },
        { time: '9~11月 秋', place: '意大利南法金秋 · 美西一号公路国家公园 · 日本红叶 · 埃及古文明', desc: '避开暑期高价机票，欧洲庄园丰收、京都红叶似火，10月起中东埃及进入凉爽黄金季。' },
        { time: '12~2月 冬', place: '新西兰澳大利亚反季盛夏 · 泰国新马马代迪拜暖冬 · 北海道冰岛极光冰雪', desc: '怕冷直飞南半球澳新25℃海岸或普吉马代迪拜；爱雪直奔北海道粉雪温泉或冰岛追北极光蓝冰洞。' }
      ]
    },
    {
      day: 3,
      theme: '全球四大殿堂级跨国经典环线（首次出境照抄不踩雷）',
      slots: [
        { time: '亚洲双王', place: '① 日本东京+富士山+京都+大阪 新干线本州7日  ② 新加坡+马来西亚双国亲子6日', desc: '高铁/短飞衔接极顺、汉字与中文友好度高、治安极佳，第一次出国自由行零压力首选。' },
        { time: '欧洲王牌', place: '③ 法国巴黎 + 瑞士少女峰卢塞恩 + 意大利罗马佛罗伦萨威尼斯 10~12日', desc: '欧铁串联浪漫艺术之都、阿尔卑斯雪山湖泊与古罗马文艺复兴奇迹，一次看遍欧洲精华。' },
        { time: '奇观猎奇', place: '④ 土耳其热气球D400海岸9日  ⑤ 新西兰南岛皇后镇冰川星空自驾9日', desc: '自然地貌与人文风情反差拉满，随手一拍即国家地理大片。' }
      ]
    }
  ];

  return {
    title: (activeHub ? (activeHubShort + '出发 · ') : '') + '世界全域六大分区 · 30国顶流旅行地图 & 免签/四季全案',
    partyLabel: activeHub ? (((!activeHub.isDirect && activeHub.prov) ? (activeHub.prov + '·') : '') + activeHubShort + '出发全球航线') : '全球6大分区 · 30国纯享版图',
    dateSpan: '免签清单 + 全球四季月历',
    budgetSummary: '支持自选中国34省3,173城县 · 实景卫星可放大至2~5m并直连全球公开实景摄像头',
    scaleMode: 'world',
    isWorldMaster: true,
    activeHubKey: activeHubKey,
    activeHubShort: activeHubShort,
    activeHubProv: activeHub ? activeHub.prov : '',
    regions: REGIONS,
    origin: activeHub ? activeHubShort : '',
    dest: '世界',
    macro: { markers: markers, legs: legs },
    scenic: null,
    originArc: null,
    attractions: attractions,
    itinerary: itinerary,
    lodging: {
      primary_area: '国际都市游：首选地铁枢纽安全核心区（东京新宿银座/巴黎歌剧院玛黑区/伦敦南肯辛顿/曼谷暹罗Asok）',
      primary_price: '亚洲 ¥450~950/晚 · 欧美澳 ¥1100~2000/晚',
      primary_reason: '出境游安全与轨交便利第一，住核心圈夜晚散步安全、机场快线直达不拖箱折腾。',
      alt_area: '海岛/雪山度假游：一岛一酒店或景观小镇木屋（马尔代夫水屋/瑞士格林德瓦/圣托里尼伊亚/皇后镇湖景）',
      alt_price: '¥1200~4500/晚（丰俭由人）',
      alt_reason: '把预算留给推窗见阿尔卑斯雪山或印度洋玻璃海的核心1~2晚，体验胜过走马观花。',
      room_tip: '海外酒店普遍按「人头」严控入住人数（尤其日本/欧洲带娃需如实填儿童年龄），预订时认准可免费取消房型。'
    },
    budget: {
      nPeople: 2,
      groupTot: 19600,
      ppTot: 9800,
      railTot: 6800,
      railPp: 3400,
      hotelTot: 6000,
      hotelPp: 3000,
      foodTot: 4000,
      foodPp: 2000,
      miscTot: 2800,
      miscPp: 1400
    },
    tips: [
      '三档出境人均总预算（含往返机票）：① 东南亚/济州岛（5~6天）人均 ¥4000~7500；② 日本/迪拜/埃及/土耳其（6~9天）人均 ¥7500~14000；③ 欧洲申根/澳新/美加/马代/冰岛（9~12天）人均 ¥18000~32000。',
      '必备行前四件套：① 护照有效期剩余 >6 个月；② 支付宝/微信搜「境外流量包」或买当地 eSIM + 离线下载 Google Maps/翻译；③ Visa/Master 芯片卡 + 少量当地零钱；④ 万能转换插头与境外医疗延误险。',
      '点击左侧任意国家或切右上角「🛰️ 实景卫星」，可一路无极放大到 2~5 米级超清俯瞰埃菲尔铁塔、金字塔、悉尼歌剧院与珊瑚礁；点弹窗或右下角「📹」即可直连全球 7 万+ 公开实景摄像头与 360° 地面街景！'
    ]
  };
};
window.__WORLD_MASTER_ATLAS__ = window.__BUILD_WORLD_MASTER_ATLAS__('none');
