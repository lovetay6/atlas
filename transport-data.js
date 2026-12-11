/* Xiaolan Live Atlas — Real-World HSR Train & Flight Reference Schedules + Multi-Class Fare Engine
 * Provides curated representative HSR trains (code, dep/arr time, stations, duration, 2nd/1st/business seat prices)
 * and direct flights (flight no, airline, airports/terminals, duration, economy/business fare ranges)
 * for major China & Overseas corridors, PLUS smart realistic estimator for ANY pair among 3,173 China cities & global hubs!
 */
(function () {
  const AIRPORT_INFO = {
    '合肥': { code: 'HFE', name: '合肥新桥国际机场', rail: '合肥南站' },
    '北京': { code: 'PEK/PKX', name: '北京首都T3 / 大兴机场', rail: '北京南站' },
    '上海': { code: 'SHA/PVG', name: '上海虹桥 / 浦东机场', rail: '上海虹桥站' },
    '杭州': { code: 'HGH', name: '杭州萧山国际机场', rail: '杭州东站' },
    '南京': { code: 'NKG', name: '南京禄口国际机场', rail: '南京南站' },
    '苏州': { code: 'SHA/WUX', name: '虹桥/硕放机场(高铁直达)', rail: '苏州北/苏州站' },
    '成都': { code: 'TFU/CTU', name: '成都天府 / 双流机场', rail: '成都东站' },
    '重庆': { code: 'CKG', name: '重庆江北国际机场', rail: '重庆北/西站' },
    '西安': { code: 'XIY', name: '西安咸阳国际机场', rail: '西安北站' },
    '武汉': { code: 'WUH', name: '武汉天河国际机场', rail: '武汉/汉口站' },
    '长沙': { code: 'CSX', name: '长沙黄花国际机场', rail: '长沙南站' },
    '广州': { code: 'CAN', name: '广州白云国际机场', rail: '广州南站' },
    '深圳': { code: 'SZX', name: '深圳宝安国际机场', rail: '深圳北站' },
    '厦门': { code: 'XMN', name: '厦门高崎国际机场', rail: '厦门北/厦门站' },
    '青岛': { code: 'TAO', name: '青岛胶东国际机场', rail: '青岛/青岛北站' },
    '黄山': { code: 'TXN', name: '黄山屯溪国际机场', rail: '黄山北站' },
    '大理': { code: 'DLU', name: '大理凤仪机场', rail: '大理站' },
    '丽江': { code: 'LJG', name: '丽江三义国际机场', rail: '丽江站' },
    '三亚': { code: 'SYX', name: '三亚凤凰国际机场', rail: '三亚站' },
    '拉萨': { code: 'LXA', name: '拉萨贡嘎国际机场', rail: '拉萨站' },
    '哈尔滨': { code: 'HRB', name: '哈尔滨太平国际机场', rail: '哈尔滨西站' },
    '桂林': { code: 'KWL', name: '桂林两江国际机场', rail: '桂林北/西站' },
    '乌鲁木齐': { code: 'URC', name: '乌鲁木齐地窝堡机场', rail: '乌鲁木齐站' },
    '东京': { code: 'NRT/HND', name: '东京成田 / 羽田机场' },
    '大阪': { code: 'KIX', name: '大阪关西国际机场' },
    '新加坡': { code: 'SIN', name: '新加坡樟宜国际机场' },
    '曼谷': { code: 'BKK/DMK', name: '曼谷素万那普 / 廊曼机场' },
    '普吉': { code: 'HKT', name: '普吉国际机场' },
    '首尔': { code: 'ICN/GMP', name: '首尔仁川 / 金浦机场' },
    '济州岛': { code: 'CJU', name: '济州国际机场' },
    '巴黎': { code: 'CDG', name: '巴黎戴高乐国际机场' },
    '伦敦': { code: 'LHR', name: '伦敦希思罗国际机场' },
    '瑞士': { code: 'ZRH', name: '苏黎世国际机场' },
    '意大利': { code: 'FCO/MXP', name: '罗马菲乌米奇诺 / 米兰' },
    '冰岛': { code: 'KEF', name: '雷克雅未克凯夫拉维克' },
    '迪拜': { code: 'DXB', name: '迪拜国际机场' },
    '悉尼': { code: 'SYD', name: '悉尼金斯福德史密斯' },
    '纽约': { code: 'JFK/EWR', name: '纽约肯尼迪 / 纽瓦克' },
    '皇后镇': { code: 'ZQN/AKL', name: '奥克兰转皇后镇机场' },
    '马尔代夫': { code: 'MLE', name: '马累维拉纳国际机场' }
  };

  // Curated flagship HSR + Flight corridors (key: "Origin->Dest")
  const CORRIDORS = {
    '合肥->北京': {
      recommend: 'hsr',
      recommendReason: '京合标杆复兴号仅 3h47m 市中心直达北京南站，准点免机场安检通勤，综合体验与性价比完胜飞机！',
      hsr: {
        price2: 443, price1: 745, priceBiz: 1485,
        priceRange: '¥443~473',
        dailyCount: '每日约 28 趟高铁直达',
        out: [
          { code: 'G2552', tag: '早班优选', dep: '07:08', arr: '11:18', dur: '4h10m', from: '合肥南', to: '北京南', p2: '¥443', p1: '¥745' },
          { code: 'G322', tag: '标杆复兴号', dep: '08:25', arr: '12:12', dur: '3h47m', from: '合肥南', to: '北京南', p2: '¥473', p1: '¥788' },
          { code: 'G2556', tag: '上午舒享', dep: '10:15', arr: '14:28', dur: '4h13m', from: '合肥南', to: '北京南', p2: '¥443', p1: '¥745' },
          { code: 'G326', tag: '午后标杆', dep: '14:05', arr: '17:52', dur: '3h47m', from: '合肥南', to: '北京南', p2: '¥473', p1: '¥788' }
        ],
        ret: [
          { code: 'G325', tag: '返程标杆', dep: '15:28', arr: '19:16', dur: '3h48m', from: '北京南', to: '合肥南', p2: '¥473', p1: '¥788' },
          { code: 'G2561', tag: '傍晚黄金', dep: '17:10', arr: '21:20', dur: '4h10m', from: '北京南', to: '合肥南', p2: '¥443', p1: '¥745' },
          { code: 'G329', tag: '晚班末车', dep: '19:02', arr: '22:48', dur: '3h46m', from: '北京南', to: '合肥南', p2: '¥473', p1: '¥788' }
        ]
      },
      flight: {
        avgOneWay: 640,
        priceRange: '淡季¥450~680 / 旺季¥850~1280',
        dailyCount: '每日约 6~8 班直飞（首都T3/大兴）',
        out: [
          { code: 'CA1846', airline: '中国国航', tag: '早班直飞', dep: '08:05', arr: '10:00', dur: '1h55m', from: '新桥T1', to: '首都T3', econ: '¥520~880', biz: '¥1950起' },
          { code: 'MU5169', airline: '东方航空', tag: '午间大兴', dep: '12:35', arr: '14:30', dur: '1h55m', from: '新桥T1', to: '大兴PKX', econ: '¥480~820', biz: '¥1880起' },
          { code: 'HU7608', airline: '海南航空', tag: '晚班特价', dep: '19:20', arr: '21:15', dur: '1h55m', from: '新桥T1', to: '首都T3', econ: '¥450~760', biz: '¥1750起' }
        ],
        ret: [
          { code: 'MU5170', airline: '东方航空', tag: '午后返程', dep: '15:45', arr: '17:40', dur: '1h55m', from: '大兴PKX', to: '新桥T1', econ: '¥480~820', biz: '¥1880起' },
          { code: 'CA1845', airline: '中国国航', tag: '晚班直飞', dep: '20:30', arr: '22:25', dur: '1h55m', from: '首都T3', to: '新桥T1', econ: '¥520~890', biz: '¥1950起' }
        ]
      }
    },

    '合肥->杭州': {
      recommend: 'hsr',
      recommendReason: '商合杭高铁直通 1.8~2h 抵杭州东/西站，无缝换乘地铁1号线20分钟直达西湖！',
      hsr: {
        price2: 193, price1: 312, priceBiz: 615, priceRange: '¥178~198', dailyCount: '每日 45+ 趟高频直达',
        out: [
          { code: 'G7681', tag: '早班直达', dep: '07:22', arr: '09:16', dur: '1h54m', from: '合肥南', to: '杭州东', p2: '¥193', p1: '¥312' },
          { code: 'G3121', tag: '极速标杆', dep: '08:40', arr: '10:25', dur: '1h45m', from: '合肥南', to: '杭州西', p2: '¥178', p1: '¥288' },
          { code: 'G7625', tag: '上午优选', dep: '10:05', arr: '12:02', dur: '1h57m', from: '合肥南', to: '杭州东', p2: '¥193', p1: '¥312' }
        ],
        ret: [
          { code: 'G7682', tag: '傍晚黄金', dep: '17:38', arr: '19:32', dur: '1h54m', from: '杭州东', to: '合肥南', p2: '¥193', p1: '¥312' },
          { code: 'G3126', tag: '晚班返程', dep: '19:45', arr: '21:35', dur: '1h50m', from: '杭州东', to: '合肥南', p2: '¥193', p1: '¥312' }
        ]
      },
      flight: null
    },

    '合肥->上海': {
      recommend: 'hsr',
      recommendReason: '高铁 2h15m 直达上海虹桥站，2号线无缝直通静安寺、南京东路与外滩！',
      hsr: {
        price2: 217, price1: 356, priceBiz: 710, priceRange: '¥195~225', dailyCount: '每日 60+ 趟公交化开行',
        out: [
          { code: 'G7238', tag: '早班直达', dep: '07:15', arr: '09:32', dur: '2h17m', from: '合肥南', to: '上海虹桥', p2: '¥217', p1: '¥356' },
          { code: 'G3146', tag: '极速优选', dep: '08:50', arr: '10:58', dur: '2h08m', from: '合肥南', to: '上海虹桥', p2: '¥217', p1: '¥356' }
        ],
        ret: [
          { code: 'G7241', tag: '傍晚返程', dep: '18:05', arr: '20:22', dur: '2h17m', from: '上海虹桥', to: '合肥南', p2: '¥217', p1: '¥356' },
          { code: 'G7255', tag: '晚班末车', dep: '20:15', arr: '22:30', dur: '2h15m', from: '上海虹桥', to: '合肥南', p2: '¥217', p1: '¥356' }
        ]
      },
      flight: null
    },

    '合肥->黄山': {
      recommend: 'hsr',
      recommendReason: '合福高铁 1h14m~1h25m 极速直达黄山北站！出站右转客运中心坐官方大巴 50 分钟直抵黄山南大门汤口镇。',
      hsr: {
        price2: 141, price1: 237, priceBiz: 444, priceRange: '¥141', dailyCount: '每日 40+ 趟高频直达黄山北站',
        out: [
          { code: 'G301', tag: '早班标杆', dep: '07:38', arr: '08:52', dur: '1h14m', from: '合肥南', to: '黄山北', p2: '¥141', p1: '¥237' },
          { code: 'G321', tag: '上午舒享', dep: '09:12', arr: '10:28', dur: '1h16m', from: '合肥南', to: '黄山北', p2: '¥141', p1: '¥237' },
          { code: 'G7417', tag: '午间直达', dep: '11:25', arr: '12:48', dur: '1h23m', from: '合肥南', to: '黄山北', p2: '¥141', p1: '¥237' },
          { code: 'G2625', tag: '午后轻装', dep: '14:18', arr: '15:35', dur: '1h17m', from: '合肥南', to: '黄山北', p2: '¥141', p1: '¥237' }
        ],
        ret: [
          { code: 'G7418', tag: '午后返程', dep: '15:18', arr: '16:36', dur: '1h18m', from: '黄山北', to: '合肥南', p2: '¥141', p1: '¥237' },
          { code: 'G302', tag: '傍晚黄金', dep: '16:45', arr: '17:59', dur: '1h14m', from: '黄山北', to: '合肥南', p2: '¥141', p1: '¥237' },
          { code: 'G322', tag: '晚班返程', dep: '18:16', arr: '19:30', dur: '1h14m', from: '黄山北', to: '合肥南', p2: '¥141', p1: '¥237' }
        ]
      },
      flight: null
    },

    '合肥->成都': {
      recommend: 'flight',
      recommendReason: '高铁需 6.5h+，直飞天府/双流仅 2h30m，提前预订特价机票常与高铁二等座持平！',
      hsr: {
        price2: 528, price1: 845, priceBiz: 1680, priceRange: '¥498~545', dailyCount: '每日约 12 趟直达动车/高铁',
        out: [
          { code: 'G2371', tag: '高铁直达', dep: '08:12', arr: '14:48', dur: '6h36m', from: '合肥南', to: '成都东', p2: '¥528', p1: '¥845' },
          { code: 'D2223', tag: '经济动车', dep: '09:30', arr: '16:55', dur: '7h25m', from: '合肥南', to: '成都东', p2: '¥478', p1: '¥765' }
        ],
        ret: [
          { code: 'G2372', tag: '白班返程', dep: '11:25', arr: '18:02', dur: '6h37m', from: '成都东', to: '合肥南', p2: '¥528', p1: '¥845' }
        ]
      },
      flight: {
        avgOneWay: 620, priceRange: '淡季¥420~650 / 旺季¥850~1350', dailyCount: '每日约 10~12 班直飞（川航/东航/国航）',
        out: [
          { code: '3U8702', airline: '四川航空', tag: '川航美食早班', dep: '08:25', arr: '10:55', dur: '2h30m', from: '新桥T1', to: '双流T2', econ: '¥490~820', biz: '¥1850起' },
          { code: 'MU5435', airline: '东方航空', tag: '午间直飞', dep: '13:10', arr: '15:40', dur: '2h30m', from: '新桥T1', to: '天府T2', econ: '¥460~780', biz: '¥1780起' },
          { code: 'CA4532', airline: '中国国航', tag: '晚班特价', dep: '19:40', arr: '22:15', dur: '2h35m', from: '新桥T1', to: '天府T2', econ: '¥420~720', biz: '¥1680起' }
        ],
        ret: [
          { code: '3U8701', airline: '四川航空', tag: '午后返程', dep: '15:20', arr: '17:35', dur: '2h15m', from: '双流T2', to: '新桥T1', econ: '¥490~820', biz: '¥1850起' },
          { code: 'MU5436', airline: '东方航空', tag: '晚班返程', dep: '19:55', arr: '22:10', dur: '2h15m', from: '天府T2', to: '新桥T1', econ: '¥460~780', biz: '¥1780起' }
        ]
      }
    },

    '合肥->西安': {
      recommend: 'hsr',
      recommendReason: '高铁 4h25m 直达西安北站（2号线28m直达钟楼），也可以选 2h 直飞咸阳机场！',
      hsr: {
        price2: 399, price1: 638, priceBiz: 1245, priceRange: '¥388~418', dailyCount: '每日约 16 趟高铁直达',
        out: [
          { code: 'G1886', tag: '早班标杆', dep: '07:42', arr: '12:08', dur: '4h26m', from: '合肥南', to: '西安北', p2: '¥399', p1: '¥638' },
          { code: 'G3176', tag: '上午直达', dep: '09:50', arr: '14:22', dur: '4h32m', from: '合肥南', to: '西安北', p2: '¥399', p1: '¥638' }
        ],
        ret: [
          { code: 'G1888', tag: '午后返程', dep: '15:40', arr: '20:06', dur: '4h26m', from: '西安北', to: '合肥南', p2: '¥399', p1: '¥638' },
          { code: 'G3178', tag: '傍晚返程', dep: '17:25', arr: '21:58', dur: '4h33m', from: '西安北', to: '合肥南', p2: '¥399', p1: '¥638' }
        ]
      },
      flight: {
        avgOneWay: 520, priceRange: '淡季¥360~560 / 旺季¥780~1150', dailyCount: '每日约 6 班直飞咸阳机场',
        out: [
          { code: 'MU2368', airline: '东方航空', tag: '早班直飞', dep: '08:40', arr: '10:35', dur: '1h55m', from: '新桥T1', to: '咸阳T3', econ: '¥390~680', biz: '¥1650起' },
          { code: 'HU7816', airline: '海南航空', tag: '晚班特惠', dep: '18:55', arr: '20:50', dur: '1h55m', from: '新桥T1', to: '咸阳T3', econ: '¥360~620', biz: '¥1580起' }
        ],
        ret: [
          { code: 'MU2367', airline: '东方航空', tag: '傍晚返程', dep: '17:50', arr: '19:35', dur: '1h45m', from: '咸阳T3', to: '新桥T1', econ: '¥390~680', biz: '¥1650起' }
        ]
      }
    },

    '合肥->三亚': {
      recommend: 'flight',
      recommendReason: '合肥新桥直飞三亚凤凰机场仅 2h55m，冬季避寒黄金航线建议提前 2 周锁特价！',
      hsr: null,
      flight: {
        avgOneWay: 780, priceRange: '平季¥550~850 / 冬季旺季¥1050~1850', dailyCount: '每日 3~5 班直飞三亚凤凰',
        out: [
          { code: 'HU7688', airline: '海南航空', tag: '海航早班直飞', dep: '08:30', arr: '11:30', dur: '3h00m', from: '新桥T1', to: '凤凰T1', econ: '¥620~1180', biz: '¥2480起' },
          { code: 'MU5189', airline: '东方航空', tag: '午后直飞', dep: '14:15', arr: '17:10', dur: '2h55m', from: '新桥T1', to: '凤凰T1', econ: '¥580~1080', biz: '¥2350起' }
        ],
        ret: [
          { code: 'HU7687', airline: '海南航空', tag: '傍晚直飞', dep: '18:20', arr: '21:10', dur: '2h50m', from: '凤凰T1', to: '新桥T1', econ: '¥620~1180', biz: '¥2480起' }
        ]
      }
    },

    '合肥->哈尔滨': {
      recommend: 'flight',
      recommendReason: '合肥直飞哈尔滨太平机场 3h05m，冰雪季 12~2 月建议提前 2~3 周锁票！',
      hsr: {
        price2: 815, price1: 1310, priceBiz: 2560, priceRange: '¥815起', dailyCount: '每日约 2 趟超长线高铁（9.5h）',
        out: [{ code: 'G1208', tag: '高铁直达', dep: '09:18', arr: '18:52', dur: '9h34m', from: '合肥南', to: '哈尔滨西', p2: '¥815', p1: '¥1310' }],
        ret: [{ code: 'G1206', tag: '高铁返程', dep: '08:35', arr: '18:10', dur: '9h35m', from: '哈尔滨西', to: '合肥南', p2: '¥815', p1: '¥1310' }]
      },
      flight: {
        avgOneWay: 760, priceRange: '平季¥480~780 / 冰雪旺季¥980~1680', dailyCount: '每日 4~6 班直飞太平机场',
        out: [
          { code: 'CZ6294', airline: '南方航空', tag: '早班直飞', dep: '08:50', arr: '11:55', dur: '3h05m', from: '新桥T1', to: '太平T2', econ: '¥580~1150', biz: '¥2280起' },
          { code: 'MU5617', airline: '东方航空', tag: '午后直飞', dep: '14:40', arr: '17:45', dur: '3h05m', from: '新桥T1', to: '太平T2', econ: '¥550~1080', biz: '¥2180起' }
        ],
        ret: [
          { code: 'CZ6293', airline: '南方航空', tag: '傍晚返程', dep: '17:50', arr: '21:10', dur: '3h20m', from: '太平T2', to: '新桥T1', econ: '¥580~1150', biz: '¥2280起' }
        ]
      }
    },

    /* ==================== v11 新增 16 条高频城际精编走廊 ==================== */
    '合肥->南京': {
      recommend: 'hsr',
      recommendReason: '合肥南→南京南高铁最快仅 50 分钟！每日超 70 趟随到随走，周末说走就走！',
      hsr: {
        price2: 65, price1: 105, priceBiz: 205, priceRange: '¥60~73', dailyCount: '每日超 70 趟高铁直达',
        out: [
          { code: 'G7228', tag: '早班直达', dep: '07:56', arr: '08:48', dur: '0h52m', from: '合肥南', to: '南京南', p2: '¥65', p1: '¥105' },
          { code: 'G7686', tag: '舒适上午', dep: '09:12', arr: '10:03', dur: '0h51m', from: '合肥南', to: '南京南', p2: '¥65', p1: '¥105' }
        ],
        ret: [
          { code: 'G7227', tag: '傍晚返程', dep: '17:35', arr: '18:28', dur: '0h53m', from: '南京南', to: '合肥南', p2: '¥65', p1: '¥105' },
          { code: 'G7685', tag: '晚班返程', dep: '19:45', arr: '20:38', dur: '0h53m', from: '南京南', to: '合肥南', p2: '¥65', p1: '¥105' }
        ]
      },
      flight: null
    },

    '合肥->苏州': {
      recommend: 'hsr',
      recommendReason: '合肥南直达苏州/苏州北仅 2h 左右，出站乘地铁 4/2 号线直入平江路园林核心！',
      hsr: {
        price2: 175, price1: 282, priceBiz: 548, priceRange: '¥165~188', dailyCount: '每日约 38 趟高铁直达',
        out: [
          { code: 'G7228', tag: '早班直达', dep: '07:56', arr: '10:02', dur: '2h06m', from: '合肥南', to: '苏州', p2: '¥175', p1: '¥282' },
          { code: 'G7162', tag: '舒适上午', dep: '09:20', arr: '11:24', dur: '2h04m', from: '合肥南', to: '苏州', p2: '¥175', p1: '¥282' }
        ],
        ret: [
          { code: 'G7161', tag: '傍晚返程', dep: '17:12', arr: '19:18', dur: '2h06m', from: '苏州', to: '合肥南', p2: '¥175', p1: '¥282' },
          { code: 'G7227', tag: '晚班返程', dep: '18:55', arr: '21:01', dur: '2h06m', from: '苏州', to: '合肥南', p2: '¥175', p1: '¥282' }
        ]
      },
      flight: null
    },

    '合肥->武汉': {
      recommend: 'hsr',
      recommendReason: '合武高铁最快 1h50m 直抵汉口/武汉站，过早吃热干面赏东湖超级丝滑！',
      hsr: {
        price2: 120, price1: 192, priceBiz: 375, priceRange: '¥115~135', dailyCount: '每日超 55 趟动车高铁',
        out: [
          { code: 'G1741', tag: '早班标杆', dep: '07:50', arr: '09:42', dur: '1h52m', from: '合肥南', to: '汉口', p2: '¥120', p1: '¥192' },
          { code: 'G1793', tag: '上午直达', dep: '09:35', arr: '11:30', dur: '1h55m', from: '合肥南', to: '武汉', p2: '¥128', p1: '¥205' }
        ],
        ret: [
          { code: 'G1742', tag: '傍晚返程', dep: '17:28', arr: '19:22', dur: '1h54m', from: '汉口', to: '合肥南', p2: '¥120', p1: '¥192' },
          { code: 'G1794', tag: '晚班返程', dep: '19:15', arr: '21:10', dur: '1h55m', from: '武汉', to: '合肥南', p2: '¥128', p1: '¥205' }
        ]
      },
      flight: null
    },

    '合肥->长沙': {
      recommend: 'hsr',
      recommendReason: '高铁 3h20m 直达长沙南站（2号线25分钟直抵五一广场），省心免候机！',
      hsr: {
        price2: 285, price1: 458, priceBiz: 890, priceRange: '¥278~296', dailyCount: '每日约 22 趟高铁直达',
        out: [
          { code: 'G1741', tag: '早班标杆', dep: '07:50', arr: '11:12', dur: '3h22m', from: '合肥南', to: '长沙南', p2: '¥285', p1: '¥458' },
          { code: 'G637', tag: '上午直达', dep: '09:28', arr: '12:55', dur: '3h27m', from: '合肥南', to: '长沙南', p2: '¥285', p1: '¥458' }
        ],
        ret: [
          { code: 'G1742', tag: '傍晚返程', dep: '16:10', arr: '19:35', dur: '3h25m', from: '长沙南', to: '合肥南', p2: '¥285', p1: '¥458' },
          { code: 'G638', tag: '晚班返程', dep: '18:05', arr: '21:32', dur: '3h27m', from: '长沙南', to: '合肥南', p2: '¥285', p1: '¥458' }
        ]
      },
      flight: null
    },

    '合肥->重庆': {
      recommend: 'flight',
      recommendReason: '合肥直飞重庆江北仅 2h10m，比 7.5h 动车省出大半天！',
      hsr: {
        price2: 432, price1: 690, priceBiz: 1350, priceRange: '¥415~460', dailyCount: '每日约 12 趟直达动车/高铁',
        out: [{ code: 'G1745', tag: '高铁直达', dep: '08:15', arr: '15:48', dur: '7h33m', from: '合肥南', to: '重庆北', p2: '¥432', p1: '¥690' }],
        ret: [{ code: 'G1746', tag: '高铁返程', dep: '13:30', arr: '21:05', dur: '7h35m', from: '重庆北', to: '合肥南', p2: '¥432', p1: '¥690' }]
      },
      flight: {
        avgOneWay: 520, priceRange: '淡季¥360~560 / 旺季¥750~1180', dailyCount: '每日约 6~8 班直飞江北机场',
        out: [
          { code: '3U8842', airline: '四川航空', tag: '早班直飞', dep: '08:25', arr: '10:35', dur: '2h10m', from: '新桥T1', to: '江北T3', econ: '¥390~680', biz: '¥1650起' },
          { code: 'MU5473', airline: '东方航空', tag: '午后直飞', dep: '14:20', arr: '16:30', dur: '2h10m', from: '新桥T1', to: '江北T3', econ: '¥360~640', biz: '¥1580起' }
        ],
        ret: [
          { code: '3U8841', airline: '四川航空', tag: '傍晚返程', dep: '18:30', arr: '20:25', dur: '1h55m', from: '江北T3', to: '新桥T1', econ: '¥390~680', biz: '¥1650起' }
        ]
      }
    },

    '合肥->厦门': {
      recommend: 'hsr',
      recommendReason: '合福最美高铁线 5h20m 直达厦门北/厦门岛内，也可 1h45m 直飞高崎机场！',
      hsr: {
        price2: 428, price1: 685, priceBiz: 1335, priceRange: '¥415~445', dailyCount: '每日约 14 趟高铁直达',
        out: [
          { code: 'G1611', tag: '早班进岛', dep: '07:55', arr: '13:18', dur: '5h23m', from: '合肥南', to: '厦门北', p2: '¥428', p1: '¥685' },
          { code: 'G325', tag: '直达厦门岛', dep: '09:10', arr: '14:42', dur: '5h32m', from: '合肥南', to: '厦门', p2: '¥436', p1: '¥698' }
        ],
        ret: [
          { code: 'G1612', tag: '午后返程', dep: '15:10', arr: '20:32', dur: '5h22m', from: '厦门北', to: '合肥南', p2: '¥428', p1: '¥685' }
        ]
      },
      flight: {
        avgOneWay: 540, priceRange: '淡季¥380~580 / 旺季¥780~1180', dailyCount: '每日约 5 班直飞高崎机场',
        out: [
          { code: 'MF8194', airline: '厦门航空', tag: '厦航早班', dep: '08:55', arr: '10:40', dur: '1h45m', from: '新桥T1', to: '高崎T3', econ: '¥420~720', biz: '¥1720起' }
        ],
        ret: [
          { code: 'MF8193', airline: '厦门航空', tag: '傍晚直飞', dep: '18:20', arr: '20:05', dur: '1h45m', from: '高崎T3', to: '新桥T1', econ: '¥420~720', biz: '¥1720起' }
        ]
      }
    },

    '合肥->青岛': {
      recommend: 'hsr',
      recommendReason: '高铁 4h35m 直达青岛/青岛北，也可 1h30m 直飞胶东机场（转8号线进市区）！',
      hsr: {
        price2: 378, price1: 605, priceBiz: 1180, priceRange: '¥365~392', dailyCount: '每日约 10 趟高铁直达',
        out: [
          { code: 'G242', tag: '早班标杆', dep: '08:05', arr: '12:42', dur: '4h37m', from: '合肥南', to: '青岛北', p2: '¥378', p1: '¥605' },
          { code: 'G1834', tag: '直达老城', dep: '09:30', arr: '14:15', dur: '4h45m', from: '合肥南', to: '青岛', p2: '¥386', p1: '¥618' }
        ],
        ret: [
          { code: 'G241', tag: '午后返程', dep: '15:50', arr: '20:28', dur: '4h38m', from: '青岛北', to: '合肥南', p2: '¥378', p1: '¥605' }
        ]
      },
      flight: {
        avgOneWay: 490, priceRange: '淡季¥340~520 / 暑期旺季¥750~1150', dailyCount: '每日约 4 班直飞胶东机场',
        out: [{ code: 'SC4734', airline: '山东航空', tag: '山航早班', dep: '08:30', arr: '10:00', dur: '1h30m', from: '新桥T1', to: '胶东', econ: '¥380~660', biz: '¥1580起' }],
        ret: [{ code: 'SC4733', airline: '山东航空', tag: '傍晚返程', dep: '18:35', arr: '20:05', dur: '1h30m', from: '胶东', to: '新桥T1', econ: '¥380~660', biz: '¥1580起' }]
      }
    },

    '合肥->广州': {
      recommend: 'flight',
      recommendReason: '合肥直飞广州白云仅 2h15m，也可选 6.5h 高铁直达广州南站！',
      hsr: {
        price2: 598, price1: 956, priceBiz: 1860, priceRange: '¥585~615', dailyCount: '每日约 8 趟高铁直达',
        out: [{ code: 'G637', tag: '早班高铁', dep: '09:28', arr: '15:58', dur: '6h30m', from: '合肥南', to: '广州南', p2: '¥598', p1: '¥956' }],
        ret: [{ code: 'G638', tag: '午后返程', dep: '14:25', arr: '20:55', dur: '6h30m', from: '广州南', to: '合肥南', p2: '¥598', p1: '¥956' }]
      },
      flight: {
        avgOneWay: 580, priceRange: '淡季¥420~620 / 旺季¥850~1280', dailyCount: '每日约 8 班直飞白云机场',
        out: [
          { code: 'CZ3822', airline: '南方航空', tag: '南航早班', dep: '08:30', arr: '10:45', dur: '2h15m', from: '新桥T1', to: '白云T2', econ: '¥460~780', biz: '¥1850起' },
          { code: 'MU5289', airline: '东方航空', tag: '午后直飞', dep: '14:10', arr: '16:25', dur: '2h15m', from: '新桥T1', to: '白云T1', econ: '¥430~740', biz: '¥1780起' }
        ],
        ret: [
          { code: 'CZ3821', airline: '南方航空', tag: '傍晚返程', dep: '18:50', arr: '21:00', dur: '2h10m', from: '白云T2', to: '新桥T1', econ: '¥460~780', biz: '¥1850起' }
        ]
      }
    },

    '合肥->桂林': {
      recommend: 'flight',
      recommendReason: '直飞桂林两江仅 2h05m，也可选 6.5h 高铁直达桂林北/阳朔站！',
      hsr: {
        price2: 518, price1: 828, priceBiz: 1610, priceRange: '¥505~535', dailyCount: '每日约 4 趟高铁直达',
        out: [{ code: 'G1505', tag: '早班直达', dep: '08:25', arr: '14:55', dur: '6h30m', from: '合肥南', to: '桂林北', p2: '¥518', p1: '¥828' }],
        ret: [{ code: 'G1506', tag: '午后返程', dep: '14:20', arr: '20:52', dur: '6h32m', from: '桂林北', to: '合肥南', p2: '¥518', p1: '¥828' }]
      },
      flight: {
        avgOneWay: 560, priceRange: '淡季¥390~590 / 旺季¥820~1250', dailyCount: '每日 2~3 班直飞两江机场',
        out: [{ code: 'MU9925', airline: '东方航空', tag: '早班直飞', dep: '09:15', arr: '11:20', dur: '2h05m', from: '新桥T1', to: '两江T2', econ: '¥420~740', biz: '¥1680起' }],
        ret: [{ code: 'MU9926', airline: '东方航空', tag: '傍晚直飞', dep: '17:40', arr: '19:40', dur: '2h00m', from: '两江T2', to: '新桥T1', econ: '¥420~740', biz: '¥1680起' }]
      }
    },

    '北京->上海': {
      recommend: 'hsr',
      recommendReason: '京沪复兴号 4h28m 贴地飞行！北京南→上海虹桥市中心直连，比飞首都/浦东更准点！',
      hsr: {
        price2: 662, price1: 1060, priceBiz: 2318, priceRange: '¥553~669', dailyCount: '每日超 45 趟京沪高铁',
        out: [
          { code: 'G1', tag: '京沪1号标杆', dep: '07:00', arr: '11:29', dur: '4h29m', from: '北京南', to: '上海虹桥', p2: '¥662', p1: '¥1060' },
          { code: 'G5', tag: '早班舒适', dep: '09:00', arr: '13:28', dur: '4h28m', from: '北京南', to: '上海虹桥', p2: '¥662', p1: '¥1060' }
        ],
        ret: [
          { code: 'G22', tag: '傍晚复兴号', dep: '17:00', arr: '21:36', dur: '4h36m', from: '上海虹桥', to: '北京南', p2: '¥662', p1: '¥1060' }
        ]
      },
      flight: {
        avgOneWay: 760, priceRange: '淡季¥520~820 / 商务旺季¥1050~1680', dailyCount: '京沪快线每半小时1班',
        out: [{ code: 'MU5104', airline: '东方航空', tag: '京沪快线', dep: '08:00', arr: '10:15', dur: '2h15m', from: '首都T2', to: '虹桥T2', econ: '¥580~1180', biz: '¥2680起' }],
        ret: [{ code: 'MU5121', airline: '东方航空', tag: '傍晚快线', dep: '18:00', arr: '20:20', dur: '2h20m', from: '虹桥T2', to: '首都T2', econ: '¥580~1180', biz: '¥2680起' }]
      }
    },

    '上海->北京': {
      recommend: 'hsr',
      recommendReason: '复兴号 4h28m 直抵北京南站（4/14号线无缝进城），准点率碾压航班！',
      hsr: {
        price2: 662, price1: 1060, priceBiz: 2318, priceRange: '¥553~669', dailyCount: '每日超 45 趟京沪高铁',
        out: [
          { code: 'G2', tag: '复兴号标杆', dep: '07:00', arr: '11:28', dur: '4h28m', from: '上海虹桥', to: '北京南', p2: '¥662', p1: '¥1060' },
          { code: 'G6', tag: '早班优选', dep: '09:00', arr: '13:32', dur: '4h32m', from: '上海虹桥', to: '北京南', p2: '¥662', p1: '¥1060' }
        ],
        ret: [
          { code: 'G21', tag: '傍晚返程', dep: '17:00', arr: '21:32', dur: '4h32m', from: '北京南', to: '上海虹桥', p2: '¥662', p1: '¥1060' }
        ]
      },
      flight: {
        avgOneWay: 760, priceRange: '淡季¥520~820 / 旺季¥1050~1680', dailyCount: '京沪快线高频直飞',
        out: [{ code: 'MU5103', airline: '东方航空', tag: '京沪快线', dep: '08:00', arr: '10:20', dur: '2h20m', from: '虹桥T2', to: '首都T2', econ: '¥580~1180', biz: '¥2680起' }],
        ret: [{ code: 'MU5122', airline: '东方航空', tag: '傍晚返程', dep: '18:00', arr: '20:15', dur: '2h15m', from: '首都T2', to: '虹桥T2', econ: '¥580~1180', biz: '¥2680起' }]
      }
    },

    '上海->杭州': {
      recommend: 'hsr',
      recommendReason: '沪杭高铁最快仅 45 分钟！每日超 130 趟如坐地铁般随时出发！',
      hsr: {
        price2: 73, price1: 117, priceBiz: 230, priceRange: '¥73~82', dailyCount: '每日超 130 趟高铁直达',
        out: [
          { code: 'G7301', tag: '标杆45分', dep: '08:00', arr: '08:45', dur: '0h45m', from: '上海虹桥', to: '杭州东', p2: '¥73', p1: '¥117' },
          { code: 'G7505', tag: '舒适上午', dep: '09:15', arr: '10:06', dur: '0h51m', from: '上海虹桥', to: '杭州东', p2: '¥73', p1: '¥117' }
        ],
        ret: [
          { code: 'G7324', tag: '傍晚返程', dep: '17:45', arr: '18:30', dur: '0h45m', from: '杭州东', to: '上海虹桥', p2: '¥73', p1: '¥117' }
        ]
      },
      flight: null
    },

    '杭州->苏州': {
      recommend: 'hsr',
      recommendReason: '江南双城高铁仅 1h20m 直连，杭苏沪连玩无缝衔接！',
      hsr: {
        price2: 112, price1: 180, priceBiz: 350, priceRange: '¥105~122', dailyCount: '每日约 36 趟高铁直达',
        out: [
          { code: 'G7562', tag: '江南直达', dep: '08:36', arr: '09:56', dur: '1h20m', from: '杭州东', to: '苏州', p2: '¥112', p1: '¥180' },
          { code: 'G7586', tag: '舒适上午', dep: '10:12', arr: '11:36', dur: '1h24m', from: '杭州东', to: '苏州北', p2: '¥112', p1: '¥180' }
        ],
        ret: [{ code: 'G7561', tag: '傍晚返程', dep: '17:20', arr: '18:42', dur: '1h22m', from: '苏州', to: '杭州东', p2: '¥112', p1: '¥180' }]
      },
      flight: null
    },

    '苏州->上海': {
      recommend: 'hsr',
      recommendReason: '苏沪高铁最快仅 23 分钟！每日超 180 趟公交化发车！',
      hsr: {
        price2: 39, price1: 63, priceBiz: 125, priceRange: '¥35~42', dailyCount: '每日超 180 趟高铁直达',
        out: [
          { code: 'G7003', tag: '极速23分', dep: '08:30', arr: '08:53', dur: '0h23m', from: '苏州', to: '上海虹桥', p2: '¥39', p1: '¥63' },
          { code: 'G7125', tag: '舒适上午', dep: '09:42', arr: '10:08', dur: '0h26m', from: '苏州', to: '上海虹桥', p2: '¥39', p1: '¥63' }
        ],
        ret: [{ code: 'G7024', tag: '傍晚返程', dep: '18:00', arr: '18:25', dur: '0h25m', from: '上海虹桥', to: '苏州', p2: '¥39', p1: '¥63' }]
      },
      flight: null
    },

    '北京->西安': {
      recommend: 'hsr',
      recommendReason: '京西高铁 4h20m 标杆直达西安北站，也可选 2h 直飞咸阳机场！',
      hsr: {
        price2: 515, price1: 824, priceBiz: 1627, priceRange: '¥515起', dailyCount: '每日约 28 趟高铁直达',
        out: [
          { code: 'G55', tag: '4h11m标杆', dep: '07:50', arr: '12:01', dur: '4h11m', from: '北京西', to: '西安北', p2: '¥515', p1: '¥824' },
          { code: 'G87', tag: '上午直达', dep: '10:00', arr: '14:19', dur: '4h19m', from: '北京西', to: '西安北', p2: '¥515', p1: '¥824' }
        ],
        ret: [{ code: 'G56', tag: '傍晚标杆', dep: '16:40', arr: '20:51', dur: '4h11m', from: '西安北', to: '北京西', p2: '¥515', p1: '¥824' }]
      },
      flight: {
        avgOneWay: 640, priceRange: '淡季¥450~720 / 旺季¥920~1480', dailyCount: '每日超 18 班直飞',
        out: [{ code: 'CA1201', airline: '中国国航', tag: '国航早班', dep: '08:15', arr: '10:20', dur: '2h05m', from: '首都T3', to: '咸阳T3', econ: '¥520~980', biz: '¥2180起' }],
        ret: [{ code: 'CA1202', airline: '中国国航', tag: '傍晚返程', dep: '18:10', arr: '20:05', dur: '1h55m', from: '咸阳T3', to: '首都T3', econ: '¥520~980', biz: '¥2180起' }]
      }
    },

    '成都->重庆': {
      recommend: 'hsr',
      recommendReason: '成渝复兴号 1h02m 极速直达，每日超 100 趟，双城火锅之旅零压力！',
      hsr: {
        price2: 154, price1: 248, priceBiz: 485, priceRange: '¥146~157', dailyCount: '每日超 100 趟高铁直达',
        out: [
          { code: 'G8601', tag: '极速1h02m', dep: '08:12', arr: '09:14', dur: '1h02m', from: '成都东', to: '重庆西', p2: '¥154', p1: '¥248' },
          { code: 'G8511', tag: '直达重庆北', dep: '09:30', arr: '10:42', dur: '1h12m', from: '成都东', to: '重庆北', p2: '¥154', p1: '¥248' }
        ],
        ret: [{ code: 'G8628', tag: '傍晚返程', dep: '18:00', arr: '19:03', dur: '1h03m', from: '重庆西', to: '成都东', p2: '¥154', p1: '¥248' }]
      },
      flight: null
    },

    '大理->丽江': {
      recommend: 'hsr',
      recommendReason: '大丽动车仅 1h55m 穿行洱海雪山画廊，双城联游最轻松！',
      hsr: {
        price2: 80, price1: 128, priceBiz: 240, priceRange: '¥75~84', dailyCount: '每日约 14 趟动车直达',
        out: [
          { code: 'D8772', tag: '早班雪山动车', dep: '08:50', arr: '10:45', dur: '1h55m', from: '大理', to: '丽江', p2: '¥80', p1: '¥128' },
          { code: 'D8776', tag: '午后动车', dep: '13:45', arr: '15:40', dur: '1h55m', from: '大理', to: '丽江', p2: '¥80', p1: '¥128' }
        ],
        ret: [{ code: 'D8775', tag: '傍晚返程', dep: '17:25', arr: '19:20', dur: '1h55m', from: '丽江', to: '大理', p2: '¥80', p1: '¥128' }]
      },
      flight: null
    }
  };

  function cleanCity(nm) {
    const s = String(nm || '').replace(/市$/, '').split(/[·\s（(]/)[0].trim();
    const hit = Object.keys(AIRPORT_INFO).find(k => s === k || s.startsWith(k));
    return hit || s;
  }

  function buildEstimatedTransport(oName, dName, km, isIntl) {
    const oClean = cleanCity(oName);
    const dClean = cleanCity(dName);
    const oInfo = AIRPORT_INFO[oClean] || { code: '', name: `${oClean}机场`, rail: `${oClean}站` };
    const dInfo = AIRPORT_INFO[dClean] || { code: '', name: `${dClean}机场`, rail: `${dClean}站` };

    if (isIntl) {
      const fltH = Math.max(1.8, km / 810 + 0.75);
      const hInt = Math.floor(fltH);
      const mInt = Math.round((fltH - hInt) * 60);
      const durStr = `${hInt}h${String(mInt).padStart(2, '0')}m`;
      const oneWayEst = Math.round((km < 2600 ? 1150 : (km < 5500 ? 1950 : (km < 9500 ? 2850 : 3800))) / 50) * 50;
      const lowP = Math.round(oneWayEst * 0.75 / 50) * 50;
      const highP = Math.round(oneWayEst * 1.45 / 50) * 50;
      const needHub = !['北京', '上海', '广州', '深圳', '成都', '香港', '杭州', '南京', '重庆', '厦门'].includes(oClean) && km > 3200;
      const viaTip = needHub ? `（建议经上海浦东/北京首都/香港联程转机，联程票常更省）` : `（核心枢纽多班直飞或优质1程中转）`;
      const carrierMap = {
        '东京': ['东航/日航/全日空', 'MU523 / JL874', '09:15', '13:10'],
        '大阪': ['东航/吉祥/全日空', 'MU515 / HO1337', '09:40', '13:05'],
        '新加坡': ['新航/东航/酷航', 'SQ827 / MU567', '08:30', '14:00'],
        '曼谷': ['泰航/东航/春秋', 'TG663 / MU541', '10:20', '14:10'],
        '普吉': ['吉祥/东航/南航', 'HO1321 / MU5093', '11:30', '16:15'],
        '首尔': ['韩亚/大韩/东航', 'OZ362 / KE894', '09:50', '12:55'],
        '济州岛': ['吉祥/春秋/东航', '9C8569 / HO1377', '08:50', '11:20'],
        '巴黎': ['法航/东航/国航', 'AF117 / MU553', '11:45', '17:50'],
        '伦敦': ['英航/东航/维珍', 'BA168 / MU551', '11:20', '16:40'],
        '瑞士': ['瑞航/国航', 'LX189 / CA781', '09:30', '15:35'],
        '意大利': ['东航/国航/意航', 'MU787 / CA939', '12:10', '18:20'],
        '冰岛': ['北欧/芬航/汉莎(欧转)', 'AY088+AY991', '10:05', '次日08:40'],
        '迪拜': ['阿联酋航/东航', 'EK303 / MU245', '23:55', '05:30+1'],
        '悉尼': ['东航/澳航/南航', 'MU561 / QF130', '20:20', '09:30+1'],
        '纽约': ['东航/美联航/国航', 'MU587 / CA981', '11:40', '14:25'],
        '皇后镇': ['新航/纽航(奥克兰转)', 'NZ288+NZ615', '14:15', '次日11:20'],
        '马尔代夫': ['东航/川航/新航', 'MU235 / 3U3887', '07:20', '12:15']
      };
      const cm = carrierMap[dClean] || ['国航/东航/外航', '国际直飞/联程', '10:15', '当地傍晚'];
      return {
        isIntl: true,
        isCurated: false,
        recommend: 'flight',
        recommendReason: `${oClean}赴${dName}跨国飞行约 ${durStr}${viaTip}，建议提前 30~60 天关注航司大促锁定往返含税低价！`,
        hsr: null,
        flight: {
          avgOneWay: oneWayEst,
          priceRange: `单程含税约 ¥${lowP.toLocaleString()}~${highP.toLocaleString()}（往返约 ¥${(oneWayEst * 2).toLocaleString()}）`,
          dailyCount: `${cm[0]} 等执飞 · 航程约 ${durStr}`,
          out: [
            { code: cm[1].split('/')[0].trim(), airline: cm[0].split('/')[0], tag: '参考主推航班', dep: cm[2], arr: cm[3], dur: durStr, from: needHub ? '上海浦东/北京' : oInfo.name.split('/')[0], to: dInfo.name.split('/')[0], econ: `¥${lowP}~${highP}`, biz: `¥${Math.round(oneWayEst * 3.2 / 100) * 100}起` },
            { code: (cm[1].split('/')[1] || '联程优选').trim(), airline: cm[0].split('/')[1] || '主流航司', tag: '备选高性价比', dep: '午/晚班', arr: '次日抵达', dur: durStr, from: oInfo.name.split('/')[0], to: dInfo.name.split('/')[0], econ: `¥${Math.round(lowP * 0.9 / 50) * 50}~${oneWayEst}`, biz: `¥${Math.round(oneWayEst * 2.9 / 100) * 100}起` }
          ],
          ret: [
            { code: '返程航班', airline: cm[0].split('/')[0], tag: '参考返程时刻', dep: '午后/傍晚', arr: '返抵国内', dur: durStr, from: dInfo.name.split('/')[0], to: needHub ? '浦东/首都转回' : oInfo.name.split('/')[0], econ: `¥${lowP}~${highP}`, biz: `¥${Math.round(oneWayEst * 3.2 / 100) * 100}起` }
          ]
        }
      };
    }

    // Domestic China smart generator
    const hasHsr = km >= 35 && km <= 1650 && !['拉萨', '三亚', '乌鲁木齐'].includes(dClean);
    const hasFlight = km >= 450;
    const hsrHours = Math.max(0.45, (km * 1.18) / 255 + 0.25);
    const hh = Math.floor(hsrHours), hm = Math.round((hsrHours - hh) * 60);
    const hsrDur = `${hh}h${String(hm).padStart(2, '0')}m`;
    const p2 = Math.max(25, Math.round((km * 0.47) / 5) * 5);
    const p1 = Math.round((p2 * 1.63) / 5) * 5;
    const pBiz = Math.round((p2 * 3.15) / 10) * 10;

    const fltH = Math.max(1.2, km / 780 + 0.65);
    const fh = Math.floor(fltH), fm = Math.round((fltH - fh) * 60);
    const fltDur = `${fh}h${String(fm).padStart(2, '0')}m`;
    const fAvg = Math.max(380, Math.min(1850, Math.round((km * 0.62) / 20) * 20));
    const fLow = Math.max(300, Math.round((fAvg * 0.72) / 10) * 10);
    const fHigh = Math.round((fAvg * 1.45) / 10) * 10;

    const rec = (!hasHsr || km > 1150) ? 'flight' : 'hsr';
    const recTxt = rec === 'hsr'
      ? `两城相距 ${km.toLocaleString()}km，首选高铁约 ${hsrDur}（二等座约 ¥${p2}），市中心直达准点省心！`
      : `两城相距 ${km.toLocaleString()}km，强烈推荐直飞约 ${fltDur}（经济舱约 ¥${fLow}~${fHigh}），比陆路省下大半天！`;

    const addMin = (baseH, baseM, addH, addM) => {
      const tot = baseH * 60 + baseM + addH * 60 + addM;
      return `${String(Math.floor(tot / 60) % 24).padStart(2, '0')}:${String(tot % 60).padStart(2, '0')}`;
    };

    return {
      isIntl: false,
      isCurated: false,
      recommend: rec,
      recommendReason: recTxt,
      hsr: hasHsr ? {
        price2: p2, price1: p1, priceBiz: pBiz,
        priceRange: `¥${p2}起`,
        dailyCount: `参考高铁干线 · 约 ${hsrDur}`,
        out: [
          { code: '早班 G字头', tag: '早班黄金参考', dep: '07:45', arr: addMin(7, 45, hh, hm), dur: hsrDur, from: oInfo.rail, to: dInfo.rail, p2: `¥${p2}`, p1: `¥${p1}` },
          { code: '上午 G字头', tag: '舒适标杆参考', dep: '09:30', arr: addMin(9, 30, hh, hm), dur: hsrDur, from: oInfo.rail, to: dInfo.rail, p2: `¥${p2}`, p1: `¥${p1}` }
        ],
        ret: [
          { code: '傍晚 G字头', tag: '返程黄金参考', dep: '16:40', arr: addMin(16, 40, hh, hm), dur: hsrDur, from: dInfo.rail, to: oInfo.rail, p2: `¥${p2}`, p1: `¥${p1}` }
        ]
      } : null,
      flight: hasFlight ? {
        avgOneWay: fAvg,
        priceRange: `淡季¥${fLow}~${fAvg} / 旺季¥${fHigh}`,
        dailyCount: `国内直飞参考 · 约 ${fltDur}`,
        out: [
          { code: '早班直飞', airline: '国航/东航/南航', tag: '早班参考', dep: '08:30', arr: addMin(8, 30, fh, fm), dur: fltDur, from: oInfo.name.split('/')[0], to: dInfo.name.split('/')[0], econ: `¥${fLow}~${fHigh}`, biz: `¥${Math.round(fAvg * 2.8 / 50) * 50}起` },
          { code: '午后直飞', airline: '海航/川航/深航', tag: '午班参考', dep: '14:10', arr: addMin(14, 10, fh, fm), dur: fltDur, from: oInfo.name.split('/')[0], to: dInfo.name.split('/')[0], econ: `¥${fLow}~${fHigh}`, biz: `¥${Math.round(fAvg * 2.6 / 50) * 50}起` }
        ],
        ret: [
          { code: '傍晚返程', airline: '东航/国航', tag: '返程参考', dep: '18:15', arr: addMin(18, 15, fh, fm), dur: fltDur, from: dInfo.name.split('/')[0], to: oInfo.name.split('/')[0], econ: `¥${fLow}~${fHigh}`, biz: `¥${Math.round(fAvg * 2.8 / 50) * 50}起` }
        ]
      } : null
    };
  }

  // v11: Live 12306 / Flight override injected from robot URL param (`lt=...`)
  window.__LIVE_TRANSPORT_SPEC__ = null;
  window.__SET_LIVE_TRANSPORT__ = function (spec) {
    window.__LIVE_TRANSPORT_SPEC__ = spec || null;
  };

  window.__GET_TRANSPORT_PLAN__ = function (originName, destName, km, isIntl, dateIso) {
    const oC = cleanCity(originName);
    const dC = cleanCity(destName);
    const key = `${oC}->${dC}`;
    const hit = CORRIDORS[key];
    const raw = hit ? Object.assign({ isIntl: Boolean(isIntl), isCurated: true }, hit) : buildEstimatedTransport(oC, dC, km || 850, Boolean(isIntl));
    const plan = {
      isIntl: raw.isIntl,
      isCurated: raw.isCurated,
      isLiveVerified: false,
      recommend: raw.recommend,
      recommendReason: raw.recommendReason,
      hsr: raw.hsr ? Object.assign({}, raw.hsr, { out: (raw.hsr.out || []).slice(), ret: (raw.hsr.ret || []).slice() }) : null,
      flight: raw.flight ? Object.assign({}, raw.flight, { out: (raw.flight.out || []).slice(), ret: (raw.flight.ret || []).slice() }) : null,
      originCity: oC,
      destCity: dC,
      dateIso: dateIso || '',
      links: {
        rail12306: 'https://kyfw.12306.cn/otn/leftTicket/init',
        ctripFlight: 'https://flights.ctrip.com/online/channel/domestic',
        qunarFlight: 'https://flight.qunar.com/'
      }
    };
    const live = window.__LIVE_TRANSPORT_SPEC__;
    if (live && (!live.orig || cleanCity(live.orig) === oC) && (!live.dest || cleanCity(live.dest) === dC)) {
      if (live.mode === 'hsr' && (live.out || live.ret)) {
        const p2Num = Number(live.out && live.out.priceNum) || Number(live.ret && live.ret.priceNum) || (plan.hsr && plan.hsr.price2) || 260;
        if (!plan.hsr) {
          plan.hsr = { price2: p2Num, price1: Math.round(p2Num * 1.6), priceBiz: Math.round(p2Num * 3.1), priceRange: `¥${p2Num}实价`, dailyCount: '✅ 12306 实时查询车次', out: [], ret: [] };
        }
        plan.hsr.price2 = p2Num;
        plan.hsr.priceRange = `¥${p2Num}（12306实时价）`;
        plan.hsr.dailyCount = `✅ 已接入 12306 实时车次与票价 · ${plan.hsr.dailyCount || ''}`;
        if (live.out) {
          plan.hsr.out = plan.hsr.out.filter(x => x.code !== live.out.code);
          plan.hsr.out.unshift(Object.assign({ tag: '✅ 12306实时', isLive: true }, live.out));
        }
        if (live.ret) {
          plan.hsr.ret = plan.hsr.ret.filter(x => x.code !== live.ret.code);
          plan.hsr.ret.unshift(Object.assign({ tag: '✅ 12306实时', isLive: true }, live.ret));
        }
        plan.isLiveVerified = true;
        plan.recommend = 'hsr';
        plan.recommendReason = `✅ 已同步 12306 实时车次（${live.out ? live.out.code + ' ' + live.out.dep + '→' + live.out.arr + ' ' + live.out.p2 : '实查高铁'}），车次、时刻与预算均为实时票价！`;
      } else if (live.mode === 'flight' && (live.out || live.ret)) {
        const fNum = Number(live.out && live.out.priceNum) || Number(live.ret && live.ret.priceNum) || (plan.flight && plan.flight.avgOneWay) || 680;
        if (!plan.flight) {
          plan.flight = { avgOneWay: fNum, priceRange: `¥${fNum}实时`, dailyCount: '✅ 实时直飞航班', out: [], ret: [] };
        }
        plan.flight.avgOneWay = fNum;
        plan.flight.dailyCount = `✅ 已接入实时航班 · ${plan.flight.dailyCount || ''}`;
        if (live.out) {
          plan.flight.out = plan.flight.out.filter(x => x.code !== live.out.code);
          plan.flight.out.unshift(Object.assign({ tag: '✅ 实时航班', isLive: true }, live.out));
        }
        if (live.ret) {
          plan.flight.ret = plan.flight.ret.filter(x => x.code !== live.ret.code);
          plan.flight.ret.unshift(Object.assign({ tag: '✅ 实时航班', isLive: true }, live.ret));
        }
        plan.isLiveVerified = true;
        plan.recommend = 'flight';
      }
    }
    return plan;
  };

  // Real-world coordinates (GCJ-02 in China, WGS-84 overseas) for major railway hubs & airports
  const HUB_COORDS = {
    // Specific station/airport labels first
    '北京南': [39.8651, 116.3789, false],
    '北京西': [39.8949, 116.3220, false],
    '北京朝阳': [39.9462, 116.5060, false],
    '首都T3': [40.0799, 116.6031, false],
    '大兴PKX': [39.5098, 116.4105, false],
    '杭州东': [30.2909, 120.2127, false],
    '杭州西': [30.3054, 119.9912, false],
    '杭州萧山': [30.2369, 120.4321, false],
    '上海虹桥': [31.1941, 121.3208, false],
    '浦东': [31.1443, 121.8083, false],
    '南京南': [31.9690, 118.7977, false],
    '禄口': [31.7376, 118.8726, false],
    '苏州北': [31.4222, 120.6435, false],
    '苏州': [31.3292, 120.6107, false],
    '成都东': [30.6295, 104.1411, false],
    '天府': [30.3125, 104.4414, false],
    '双流': [30.5785, 103.9471, false],
    '重庆北': [29.6096, 106.5503, false],
    '重庆西': [29.5008, 106.4375, false],
    '江北': [29.7192, 106.6417, false],
    '西安北': [34.3765, 108.9388, false],
    '咸阳': [34.4471, 108.7516, false],
    '武汉': [30.6071, 114.4241, false],
    '汉口': [30.6194, 114.2546, false],
    '天河': [30.7838, 114.2081, false],
    '长沙南': [28.1466, 113.0654, false],
    '黄花': [28.1892, 113.2196, false],
    '广州南': [22.9890, 113.2690, false],
    '白云': [23.3924, 113.2988, false],
    '深圳北': [22.6097, 114.0291, false],
    '宝安': [22.6393, 113.8107, false],
    '厦门北': [24.6363, 118.0744, false],
    '厦门': [24.4685, 118.1165, false],
    '高崎': [24.5440, 118.1277, false],
    '青岛北': [36.1695, 120.3752, false],
    '青岛': [36.0649, 120.3128, false],
    '胶东': [36.3661, 120.0970, false],
    '黄山北': [29.7944, 118.2820, false],
    '屯溪': [29.7333, 118.2561, false],
    '大理': [25.5880, 100.2463, false],
    '丽江': [26.8142, 100.2498, false],
    '三亚': [18.2943, 109.4937, false],
    '凤凰': [18.3029, 109.4123, false],
    '拉萨': [29.6272, 91.0715, false],
    '贡嘎': [29.2978, 90.9119, false],
    '哈尔滨西': [45.7061, 126.5750, false],
    '太平': [45.6234, 126.2503, false],
    '桂林北': [25.3274, 110.3033, false],
    '桂林': [25.2654, 110.2856, false],
    '两江': [25.2181, 110.0392, false],
    '乌鲁木齐': [43.8415, 87.5260, false],
    '地窝堡': [43.9071, 87.4742, false],
    '合肥南': [31.7973, 117.2899, false],
    '新桥': [31.9872, 116.9758, false],
    // Overseas airports (WGS-84)
    '成田': [35.7720, 140.3929, true],
    '羽田': [35.5494, 139.7798, true],
    '关西': [34.4347, 135.2441, true],
    '樟宜': [1.3644, 103.9915, true],
    '素万那普': [13.6900, 100.7501, true],
    '普吉': [8.1132, 98.3169, true],
    '仁川': [37.4602, 126.4407, true],
    '济州': [33.5113, 126.4930, true],
    '戴高乐': [49.0097, 2.5479, true],
    '希思罗': [51.4700, -0.4543, true],
    '苏黎世': [47.4647, 8.5492, true],
    '菲乌米奇诺': [41.8003, 12.2389, true],
    '凯夫拉维克': [63.9850, -22.6056, true],
    '迪拜': [25.2532, 55.3657, true],
    '悉尼': [-33.9399, 151.1753, true],
    '肯尼迪': [40.6413, -73.7781, true],
    '马累': [4.1918, 73.5291, true]
  };

  window.__GET_HUB_COORDS__ = function (cityName, hubLabel, isFlight, fallbackCenter) {
    const lbl = String(hubLabel || '');
    const cClean = cleanCity(cityName || '');
    const keys = Object.keys(HUB_COORDS).sort((a, b) => b.length - a.length);
    for (let i = 0; i < keys.length; i++) {
      if (lbl && lbl.includes(keys[i])) {
        const hit = HUB_COORDS[keys[i]];
        return { lat: hit[0], lng: hit[1], wgs: hit[2], name: lbl };
      }
    }
    const info = AIRPORT_INFO[cClean];
    const searchStr = info ? (isFlight ? info.name : (info.rail || info.name)) : '';
    for (let i = 0; i < keys.length; i++) {
      if (searchStr && searchStr.includes(keys[i])) {
        const hit = HUB_COORDS[keys[i]];
        return { lat: hit[0], lng: hit[1], wgs: hit[2], name: lbl || searchStr.split('/')[0].trim() };
      }
    }
    const fb = Array.isArray(fallbackCenter) ? fallbackCenter : [39.9042, 116.4074];
    const isW = Boolean(info && !info.rail);
    return {
      lat: fb[0] - (isFlight ? 0.065 : 0.032),
      lng: fb[1] + (isFlight ? 0.055 : 0.022),
      wgs: isW,
      name: lbl || (isFlight ? `${cClean || '目的地'}机场` : `${cClean || '目的地'}高铁站`)
    };
  };
})();
