/* Xiaolan Live Atlas v11 — Modular Engine:
 * 1) Lazy-loader for hls.min.js (404KB) & live-cams.js on demand
 * 2) Live 12306 / Flight URL injector (`lt=...`)
 * 3) Custom booked hotel & custom spot geocoder + cross-day move & intra-day reorder
 * 4) Multi-city relay (`via=City:Days,...`) + classic combos
 * 5) Rainy-day 1-click indoor Plan B curated alternatives
 * 6) Saved trips bookmarks + Service Worker PWA offline status + Print-to-PDF sheet
 * 7) Field companion: Live GPS blue dot + stop check-in + 3-map nav picker + bilingual taxi card
 */
(function () {
  const EDITS_LS_KEY = 'xiaolan_v11_edits_v1';
  const SAVED_LS_KEY = 'xiaolan_v11_saved_trips_v1';
  const CHECKIN_LS_KEY = 'xiaolan_v11_checkins_v1';
  const PREP_LS_KEY = 'xiaolan_trip_prep_v1';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function loadJson(key, fb) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fb;
    } catch (_) { return fb; }
  }
  function saveJson(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (_) {}
  }

  // ==================== 1. LAZY SCRIPT LOADER (hls.min.js / live-cams.js) ====================
  const _scriptPromises = {};
  function loadScriptOnce(src) {
    if (_scriptPromises[src]) return _scriptPromises[src];
    _scriptPromises[src] = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing && existing.dataset.loaded === '1') { resolve(true); return; }
      const sc = document.createElement('script');
      sc.src = src;
      sc.async = true;
      sc.onload = () => { sc.dataset.loaded = '1'; resolve(true); };
      sc.onerror = (err) => { delete _scriptPromises[src]; reject(err); };
      document.head.appendChild(sc);
    });
    return _scriptPromises[src];
  }

  function ensureHls() {
    if (window.Hls) return Promise.resolve(window.Hls);
    return loadScriptOnce('./hls.min.js').then(() => window.Hls).catch(() => null);
  }

  function ensureLiveCams() {
    if (window.__LIVE_CAMS__) return Promise.resolve(window.__LIVE_CAMS__);
    return loadScriptOnce('./live-cams.js').then(() => window.__LIVE_CAMS__).catch(() => null);
  }

  // ==================== 2. LIVE 12306 / FLIGHT URL PARAM (`lt=`) ====================
  // Format: h|G266|08:05|11:58|3h53m|合肥南|北京南|436;G265|16:40|20:32|3h52m|北京南|合肥南|436
  function parseLiveTransportParam(ltRaw, origHint, destHint) {
    const s = String(ltRaw || '').trim();
    if (!s) return null;
    const parts = s.split(';');
    const first = parts[0].split('|');
    if (first.length < 7) return null;
    const modeChar = first[0].toLowerCase();
    const mode = (modeChar === 'f' || modeChar === 'flight') ? 'flight' : 'hsr';
    const parseLeg = (arr, isFirst) => {
      const off = isFirst ? 1 : 0;
      const code = (arr[off] || '').trim();
      const dep = (arr[off + 1] || '').trim();
      const arrT = (arr[off + 2] || '').trim();
      const dur = (arr[off + 3] || '').trim();
      const from = (arr[off + 4] || '').trim();
      const to = (arr[off + 5] || '').trim();
      const pNum = Number(String(arr[off + 6] || '').replace(/[^\d.]/g, '')) || 0;
      if (!code || !dep || !arrT) return null;
      if (mode === 'flight') {
        return {
          code, airline: '实时航班', dep, arr: arrT, dur: dur || '直飞',
          from: from || origHint || '出发机场', to: to || destHint || '到达机场',
          econ: pNum ? `¥${Math.round(pNum)}` : '实价', priceNum: pNum, isLive: true
        };
      }
      const p1Num = pNum ? Math.round(pNum * 1.6) : 0;
      return {
        code, dep, arr: arrT, dur: dur || '直达',
        from: from || origHint || '出发站', to: to || destHint || '到达站',
        p2: pNum ? `¥${Math.round(pNum)}` : '实价',
        p1: p1Num ? `¥${p1Num}` : '',
        priceNum: pNum, isLive: true
      };
    };
    const outLeg = parseLeg(first, true);
    const retLeg = parts[1] ? parseLeg(parts[1].split('|'), false) : null;
    if (!outLeg && !retLeg) return null;
    return { mode, orig: origHint || '', dest: destHint || '', out: outLeg, ret: retLeg };
  }

  // ==================== 3. COORDINATE HELPERS & 3-MAP NAV PICKER ====================
  const X_PI = Math.PI * 3000.0 / 180.0;
  function gcj02ToBd09(lat, lng) {
    const z = Math.sqrt(lng * lng + lat * lat) + 0.00002 * Math.sin(lat * X_PI);
    const theta = Math.atan2(lat, lng) + 0.000003 * Math.cos(lng * X_PI);
    return [z * Math.sin(theta) + 0.006, z * Math.cos(theta) + 0.0065];
  }

  function ensureModalRoot() {
    let bd = document.getElementById('v11-modal-backdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'v11-modal-backdrop';
      bd.className = 'v11-backdrop';
      bd.addEventListener('click', (e) => { if (e.target === bd) closeV11Modal(); });
      document.body.appendChild(bd);
    }
    return bd;
  }

  function openV11Modal(innerHtml) {
    const bd = ensureModalRoot();
    bd.innerHTML = innerHtml;
    bd.classList.add('open');
  }

  function closeV11Modal() {
    const bd = document.getElementById('v11-modal-backdrop');
    if (bd) { bd.classList.remove('open'); bd.innerHTML = ''; }
  }

  function openNavPicker(st, prevSt, isOverseas, cityTitle, isDriveMode) {
    if (!st) return;
    const isF = Boolean(isOverseas || st.wgs);
    const isWalk = Boolean(!isDriveMode && st.hopFromPrev && st.hopFromPrev.isWalk);
    const hasPrev = Boolean(prevSt && prevSt.pinKey !== st.pinKey);
    const nm = st.name || st.shortNm || '目的地';
    const qName = `${cityTitle || ''} ${nm}`.trim();

    const cards = [];
    if (!isF) {
      // 1. 高德地图 (GCJ-02)
      const amapMode = isDriveMode ? 'car' : (isWalk ? 'walk' : 'bus');
      const amapSub = isDriveMode ? '驾车精准路线导航（避堵）' : (hasPrev ? (isWalk ? '上一站 → 步行精准导航' : '上一站 → 公交/地铁导航') : '精准定位与打车');
      const amapUrl = hasPrev
        ? `https://uri.amap.com/navigation?from=${prevSt.lng.toFixed(6)},${prevSt.lat.toFixed(6)},${encodeURIComponent(prevSt.shortNm || prevSt.name)}&to=${st.lng.toFixed(6)},${st.lat.toFixed(6)},${encodeURIComponent(nm)}&mode=${amapMode}&coordinate=gaode&callnative=1`
        : `https://uri.amap.com/marker?position=${st.lng.toFixed(6)},${st.lat.toFixed(6)}&name=${encodeURIComponent(nm)}&coordinate=gaode&callnative=1`;
      cards.push({ ico: '🗺️', nm: '高德地图', sub: amapSub, url: amapUrl });

      // 2. 百度地图 (BD-09)
      const bdDest = gcj02ToBd09(st.lat, st.lng);
      const bdMode = isDriveMode ? 'driving' : (isWalk ? 'walking' : 'transit');
      let bdUrl = `https://api.map.baidu.com/marker?location=${bdDest[0].toFixed(6)},${bdDest[1].toFixed(6)}&title=${encodeURIComponent(nm)}&content=${encodeURIComponent(qName)}&output=html&coord_type=bd09ll`;
      if (hasPrev) {
        const bdOrig = gcj02ToBd09(prevSt.lat, prevSt.lng);
        bdUrl = `https://api.map.baidu.com/direction?origin=latlng:${bdOrig[0].toFixed(6)},${bdOrig[1].toFixed(6)}|name:${encodeURIComponent(prevSt.shortNm || prevSt.name)}&destination=latlng:${bdDest[0].toFixed(6)},${bdDest[1].toFixed(6)}|name:${encodeURIComponent(nm)}&mode=${bdMode}&region=${encodeURIComponent(cityTitle || '')}&output=html&coord_type=bd09ll`;
      }
      cards.push({ ico: '🐻', nm: '百度地图', sub: isDriveMode ? '驾车导航（已换算 BD-09）' : '已自动换算 BD-09 坐标', url: bdUrl });

      // 3. 苹果地图
      const appleDir = isDriveMode ? 'd' : (isWalk ? 'w' : 'r');
      const appleUrl = hasPrev
        ? `https://maps.apple.com/?saddr=${prevSt.lat.toFixed(6)},${prevSt.lng.toFixed(6)}&daddr=${st.lat.toFixed(6)},${st.lng.toFixed(6)}&dirflg=${appleDir}`
        : `https://maps.apple.com/?q=${encodeURIComponent(nm)}&ll=${st.lat.toFixed(6)},${st.lng.toFixed(6)}`;
      cards.push({ ico: '🍎', nm: '苹果地图 (iOS)', sub: isDriveMode ? 'CarPlay / iPhone 驾车导航' : 'iPhone 锁屏/手表顺手导航', url: appleUrl });

      // 4. 自驾模式专属：附近停车场一键检索！
      if (isDriveMode) {
        const parkUrl = `https://uri.amap.com/search?keyword=${encodeURIComponent(`${cityTitle || ''} ${st.shortNm || nm} 停车场`)}&center=${st.lng.toFixed(6)},${st.lat.toFixed(6)}&callnative=1`;
        cards.push({ ico: '🅿️', nm: '查附近停车场', sub: '高德直搜该景点周边车位与收费', url: parkUrl });
      } else {
        cards.push({ ico: '🚕', nm: '大字打车问路卡', sub: '亮屏给司机/路人看，一键复制地址', action: 'taxi' });
      }
    } else {
      const gUrl = hasPrev
        ? `https://www.google.com/maps/dir/?api=1&origin=${prevSt.lat.toFixed(5)},${prevSt.lng.toFixed(5)}&destination=${st.lat.toFixed(5)},${st.lng.toFixed(5)}&travelmode=${isWalk ? 'walking' : 'transit'}`
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(qName)}`;
      cards.push({ ico: '🌍', nm: 'Google Maps', sub: '海外公交/步行精准实况导航', url: gUrl });
      const appleUrl = hasPrev
        ? `https://maps.apple.com/?saddr=${prevSt.lat.toFixed(5)},${prevSt.lng.toFixed(5)}&daddr=${st.lat.toFixed(5)},${st.lng.toFixed(5)}&dirflg=${isWalk ? 'w' : 'r'}`
        : `https://maps.apple.com/?q=${encodeURIComponent(nm)}&ll=${st.lat.toFixed(5)},${st.lng.toFixed(5)}`;
      cards.push({ ico: '🍎', nm: '苹果地图', sub: 'iPhone 海外免翻直连导航', url: appleUrl });
      cards.push({ ico: '🗺️', nm: '高德海外地图', sub: '中文界面搜索与路线', url: `https://uri.amap.com/search?keyword=${encodeURIComponent(qName)}` });
      cards.push({ ico: '🚕', nm: '双语大字打车卡', sub: '当地语言+英文大屏亮给司机看', action: 'taxi' });
    }

    const cardsHtml = cards.map(c => c.action === 'taxi'
      ? `<button class="v11-nav-card" style="text-align:left;font-family:inherit" onclick="window.ATLAS_V11.openTaxiCard(${JSON.stringify(nm).replace(/"/g, '&quot;')}, ${JSON.stringify(cityTitle || '').replace(/"/g, '&quot;')}, ${JSON.stringify(st.meta || '').replace(/"/g, '&quot;')}, ${Boolean(isF)})"><span class="v11-nav-ico">${c.ico}</span><div><div class="v11-nav-nm">${esc(c.nm)}</div><div class="v11-nav-sub">${esc(c.sub)}</div></div></button>`
      : `<a class="v11-nav-card" href="${c.url}" target="_blank" rel="noopener" onclick="window.ATLAS_V11.closeModal()"><span class="v11-nav-ico">${c.ico}</span><div><div class="v11-nav-nm">${esc(c.nm)}</div><div class="v11-nav-sub">${esc(c.sub)}</div></div></a>`
    ).join('');

    openV11Modal(`
      <div class="v11-modal">
        <div class="v11-modal-hd">
          <div>
            <div class="v11-modal-tt">🧭 选择导航 App · ${esc(st.shortNm || nm)}</div>
            <div class="v11-modal-sub">${hasPrev ? `从「${esc(prevSt.shortNm || prevSt.name)}」出发 → 直达本站` : `直达定位：${esc(qName)}`}</div>
          </div>
          <button class="v11-modal-x" onclick="window.ATLAS_V11.closeModal()">✕</button>
        </div>
        <div class="v11-modal-body">
          <div class="v11-nav-grid">${cardsHtml}</div>
        </div>
      </div>`);
  }

  // ==================== 4. FULLSCREEN BILINGUAL TAXI WAYFINDING CARD ====================
  const OVERSEAS_TAXI_DICT = {
    '东京': { say: '運転手さん、こちらへお願いします / Please take me here', localCity: '東京都 (Tokyo)', map: { '浅草寺': '浅草寺 (Sensoji Temple, Asakusa)', '明治神宫': '明治神宮 (Meiji Jingu)', '涩谷': '渋谷スクランブルスクエア (Shibuya)', '东京塔': '東京タワー (Tokyo Tower)', '新宿': '新宿駅 (Shinjuku)', '银座': '銀座 (Ginza)', '秋叶原': '秋葉原 (Akihabara)', '上野': '上野公園 (Ueno Park)', '迪士尼': '東京ディズニーリゾート (Tokyo Disney Resort)', '成田': '成田国際空港 (Narita Airport)', '羽田': '羽田空港 (Haneda Airport)' } },
    '大阪': { say: '運転手さん、こちらへお願いします / Please take me here', localCity: '大阪市・京都市 (Osaka / Kyoto)', map: { '心斋桥': '心斎橋 (Shinsaibashi)', '道顿堀': '道頓堀 (Dotonbori)', '梅田': '梅田・大阪駅 (Umeda)', '环球影城': 'ユニバーサル・スタジオ・ジャパン (USJ)', '大阪城': '大阪城公園 (Osaka Castle)', '清水寺': '清水寺 (Kiyomizu-dera, Kyoto)', '伏见稻荷': '伏見稲荷大社 (Fushimi Inari)', '祇园': '祇園・花見小路 (Gion)', '关西': '関西国際空港 (Kansai Airport KIX)' } },
    '首尔': { say: '기사님, 여기로 가주세요 / Please take me here', localCity: '서울특별시 (Seoul)', map: { '明洞': '명동 (Myeongdong)', '景福宫': '경복궁 (Gyeongbokgung)', '弘大': '홍대입구 (Hongdae)', '南山': 'N서울타워 (N Seoul Tower)', '圣水': '성수동 (Seongsu-dong)', '仁川': '인천국제공항 (Incheon Airport)' } },
    '巴黎': { say: "Bonjour, emmenez-moi ici s'il vous plaît / Please take me here", localCity: 'Paris, France', map: { '卢浮宫': 'Musée du Louvre', '埃菲尔铁塔': 'Tour Eiffel', '凯旋门': 'Arc de Triomphe', '巴黎圣母院': 'Cathédrale Notre-Dame de Paris', '奥赛': "Musée d'Orsay", '夏乐宫': 'Place du Trocadéro', '戴高乐': 'Aéroport Paris-Charles de Gaulle (CDG)' } },
    '曼谷': { say: 'กรุณาพาฉันไปที่นี่ / Please take me to this address', localCity: 'Bangkok, Thailand (กรุงเทพฯ)', map: { '大皇宫': 'พระบรมมหาราชวัง (The Grand Palace)', '郑王庙': 'วัดอรุณ (Wat Arun)', '暹罗': 'สยามพารากอน (Siam Paragon)', '素万那普': 'สนามบินสุวรรณภูมิ (Suvarnabhumi Airport)' } },
    '新加坡': { say: 'Hello uncle, please take me here', localCity: 'Singapore', map: { '鱼尾狮': 'Merlion Park', '滨海湾花园': 'Gardens by the Bay', '金沙': 'Marina Bay Sands', '圣淘沙': 'Sentosa / Resorts World Sentosa', '老巴刹': 'Lau Pa Sat', '牛车水': 'Chinatown', '樟宜': 'Changi Airport' } },
    '伦敦': { say: 'Hello, please take me to this address', localCity: 'London, UK', map: { '大英博物馆': 'The British Museum', '大本钟': 'Big Ben / Westminster', '伦敦眼': 'London Eye', '白金汉宫': 'Buckingham Palace', '伦敦塔桥': 'Tower Bridge', '希思罗': 'London Heathrow Airport' } }
  };

  function openTaxiCard(placeName, cityTitle, metaHint, isOverseas) {
    const rawCity = String(cityTitle || '');
    const dictKey = Object.keys(OVERSEAS_TAXI_DICT).find(k => rawCity.includes(k));
    const cleanCity = dictKey || rawCity.replace(/市$/, '').split(/[·\s]/).pop();
    const cleanPlace = String(placeName || '').replace(/^晚餐\s*·\s*|^午餐\s*·\s*|^早餐\s*·\s*|^返回\s*|^入住\s*/, '').trim();
    let sayTxt = '🚕 师傅您好，请带我去这里';
    let localLine = '';
    if (isOverseas) {
      const d = OVERSEAS_TAXI_DICT[dictKey || cleanCity];
      sayTxt = d ? d.say : '🚕 Please take me to this address';
      if (d && d.map) {
        const hitK = Object.keys(d.map).find(k => cleanPlace.includes(k));
        localLine = hitK ? `${d.map[hitK]} · ${d.localCity}` : `${cleanPlace} · ${d.localCity}`;
      } else {
        localLine = `${cleanPlace}, ${cleanCity}`;
      }
    }
    const copyStr = localLine ? `${cleanPlace}\n${localLine}` : `${cityTitle || ''} ${cleanPlace}`.trim();
    openV11Modal(`
      <div class="v11-taxi-modal">
        <div class="v11-taxi-top">
          <span class="v11-taxi-say">${esc(sayTxt)}</span>
          <button class="v11-modal-x" onclick="window.ATLAS_V11.closeModal()">✕</button>
        </div>
        <div class="v11-taxi-main">
          <div class="v11-taxi-big">${esc(cleanPlace)}</div>
          ${localLine ? `<div class="v11-taxi-local">${esc(localLine)}</div>` : ''}
          <div class="v11-taxi-addr">📍 ${esc(cityTitle || '')}${metaHint ? ' · ' + esc(String(metaHint).slice(0, 60)) : ''}</div>
        </div>
        <div class="v11-taxi-ft">
          <button class="v11-mini-btn indigo" onclick="window.__tsCopyText(${JSON.stringify(copyStr).replace(/"/g, '&quot;')}, this)">📋 一键复制打车地址</button>
          <button class="v11-mini-btn" onclick="window.ATLAS_V11.closeModal()">关闭大字卡</button>
        </div>
      </div>`);
  }

  // ==================== 5. RAINY DAY INDOOR PLAN B DATABASE ====================
  const RAIN_INDOOR_DB = {
    '北京': [
      { name: '中国国家博物馆（全室内）', lat: 39.9055, lng: 116.4014, price: '免票预约', free: true, dur: '2.5h', metro: '🚇 1号线天安门东C口直入地下通道', food: '王府井四季民福/前门烤鸭 ¥95', hl: '☔ 顶级雨天首选！全室内恒温看后母戊鼎、四羊方尊与古代中国珍宝。' },
      { name: '首都博物馆（室内恒温）', lat: 39.9064, lng: 116.3422, price: '免票预约', free: true, dur: '2h', metro: '🚇 1号线木樨地站步行5m', food: '金融街老北京涮肉 ¥110', hl: '☔ 躲雨绝佳！全景呈现老北京燕京建都史与胡同民俗展。' },
      { name: '前门坊/王府井和平菓局（室内复古街）', lat: 39.9122, lng: 116.4108, price: '免票', free: true, dur: '1.5h', metro: '🚇 1/8号线王府井站直连地下', food: '和平菓局老北京小吃+门钉肉饼 ¥55', hl: '☔ 藏在百货地下2层的1:1老北京四合院沉浸式室内街区，完全淋不到雨！' }
    ],
    '杭州': [
      { name: '浙江省博物馆之江馆（全室内）', lat: 30.1462, lng: 120.0894, price: '免票预约', free: true, dur: '2.5h', metro: '🚇 6号线枫桦西路站直达', food: '之江文化中心简餐/杭帮菜 ¥75', hl: '☔ 杭州雨天顶配！全室内看《富春山居图》剩山图、万工轿与越王勾践剑！' },
      { name: '南宋德寿宫遗址博物馆', lat: 30.2421, lng: 120.1743, price: '免票预约', free: true, dur: '1.5h', metro: '🚇 5/7号线江城路站步行4m', food: '大马弄/河坊街定胜糕片儿川 ¥45', hl: '☔ 室内原址复原南宋皇宫重华殿与红墙竹影，雨天逛红墙更有江南韵味！' },
      { name: '中国丝绸博物馆·河坊街骑楼茶舍', lat: 30.2244, lng: 120.1518, price: '免票', free: true, dur: '1.5h', metro: '🚇 4号线水澄桥/打车10m', food: '室内品西湖龙井+知味观小笼 ¥60', hl: '☔ 网红室内螺旋楼梯拍照超出片，避雨喝茶两不误！' }
    ],
    '黄山': [
      { name: '安徽中国徽州文化博物馆（全室内）', lat: 29.7136, lng: 118.3082, price: '免票', free: true, dur: '2h', metro: '🚕 屯溪市区打车10m', food: '老街第一楼臭鳜鱼+毛豆腐 ¥85', hl: '☔ 山上大暴雨避险首选！系统读懂徽商传奇、徽派三雕与新安画派。' },
      { name: '屯溪老街·黎阳in巷廊檐避雨慢游', lat: 29.7141, lng: 118.3168, price: '免票', free: true, dur: '2h', metro: '🚶 屯溪核心连片深檐古建', food: '徽州烧饼+黄山毛峰老茶馆 ¥45', hl: '☔ 徽派深屋檐与滨江咖啡茶室躲雨听雨，等雨停次日再上山看震撼雨后云海！' }
    ],
    '上海': [
      { name: '上海博物馆东馆（全室内国宝）', lat: 31.2249, lng: 121.5458, price: '免票预约', free: true, dur: '2.5h', metro: '🚇 2号线上海科技馆站步行6m', food: '世纪汇/陆家嘴本帮菜 ¥110', hl: '☔ 魔都雨天天花板！全新超大室内青铜器/书画/玉器馆，空调超舒服！' },
      { name: '上海自然博物馆（室内网红馆）', lat: 31.2367, lng: 121.4622, price: '¥30', free: false, dur: '2h', metro: '🚇 13号线自然博物馆站直达', food: '南京西路生煎小笼 ¥55', hl: '☔ 巨型恐龙骨架与海底世界室内展陈，亲子/情侣避雨必逛！' },
      { name: '浦东美术馆（看雨中外滩江景）', lat: 31.2387, lng: 121.4979, price: '¥100', free: false, dur: '2h', metro: '🚇 2/14号线陆家嘴站步行8m', food: '国金中心IFC地下美食广场 ¥95', hl: '☔ 透过2层巨型镜厅落地玻璃，在室内温暖地看细雨朦胧的外滩万国建筑群！' }
    ],
    '西安': [
      { name: '陕西历史博物馆 / 秦汉馆（全室内）', lat: 34.2241, lng: 108.9547, price: '免票预约', free: true, dur: '2.5h', metro: '🚇 2/3号线小寨站直达', food: '赛格国际室内长安大牌档 ¥80', hl: '☔ 躲雨首选！全室内沉浸式赏大唐何家村金银器与壁画珍宝。' },
      { name: '长安十二时辰主题街区（全室内）', lat: 34.2098, lng: 108.9658, price: '¥68', free: false, dur: '2.5h', metro: '🚇 3/4号线大雁塔站直达', food: '室内唐风胡饼水盆羊肉 ¥55', hl: '☔ 100%全室内恒温大唐长安市井！刮风下雨照样全天看盛唐演艺拍汉服！' }
    ],
    '成都': [
      { name: '成都博物馆（天府广场全室内）', lat: 30.6581, lng: 104.0628, price: '免票预约', free: true, dur: '2h', metro: '🚇 1/2号线天府广场西1口直达', food: '地下直通太古里/春熙路火锅 ¥95', hl: '☔ 全室内看石犀、说唱俑与巴蜀皮影木偶，完全不淋雨！' },
      { name: '成都自然博物馆 / 室内盖碗老茶馆', lat: 30.6746, lng: 104.1422, price: '免票预约', free: true, dur: '2h', metro: '🚇 8号线十里店站B口即达', food: '室内掏耳朵喝竹叶青+钟水饺 ¥45', hl: '☔ 下雨天正适合在室内看亚洲最大马门溪龙化石，再去老茶馆听川剧变脸！' }
    ],
    '南京': [
      { name: '南京博物院（中国三大博·全室内）', lat: 32.0408, lng: 118.8249, price: '免票预约', free: true, dur: '3h', metro: '🚇 2号线明故宫站1号口步行5m', food: '地下民国馆老邮局+南京大牌档 ¥75', hl: '☔ 雨天最佳去处！一票畅游六大室内馆，地下1层民国风情街拍照超绝！' },
      { name: '科举博物馆·德基广场美术馆', lat: 32.0419, lng: 118.7844, price: '¥50/免', false: false, dur: '2h', metro: '🚇 1/2号线新街口站地下直连', food: '德基广场金陵烤鸭/鸭血粉丝 ¥85', hl: '☔ 新街口地下四通八达全遮雨，顺打卡网红千万级艺术卫生间与金陵图数字展！' }
    ],
    '苏州': [
      { name: '苏州博物馆本馆/西馆（贝聿铭室内）', lat: 31.3230, lng: 120.6279, price: '免票预约', free: true, dur: '2h', metro: '🚇 6号线拙政园苏博站直达', food: '观前街松鼠桂鱼+苏式汤面 ¥95', hl: '☔ 烟雨江南看贝聿铭水墨几何建筑反而更美！全室内恒温赏秘色瓷莲花碗。' },
      { name: '平江路临河评弹茶馆（听雨品茗）', lat: 31.3186, lng: 120.6335, price: '¥58听曲', free: false, dur: '1.5h', metro: '🚇 1号线相门站步行6m', food: '碧螺春+苏式船点+蟹黄面 ¥75', hl: '☔ 坐进百年老宅临窗喝碧螺春听吴侬软语《声声慢》评弹，窗外烟雨小桥太绝！' }
    ],
    '重庆': [
      { name: '重庆中国三峡博物馆（全室内）', lat: 29.5618, lng: 106.5504, price: '免票预约', free: true, dur: '2h', metro: '🚇 2/10号线曾家岩站步行6m', food: '室内防空洞老火锅 ¥95', hl: '☔ 避雨看巴渝千年历史与壮美三峡巨幅环幕！' },
      { name: '来福士探索舱室内商城·建川防空洞博物馆', lat: 29.5649, lng: 106.5876, price: '商城免/洞¥40', free: true, dur: '2.5h', metro: '🚇 1/6号线小什字站地下直通', food: '来福士江景餐厅+重庆小面 ¥80', hl: '☔ 山城雨雾配防空洞奇观与来福士全室内玻璃连廊，魔幻体验翻倍！' }
    ],
    '武汉': [
      { name: '湖北省博物馆（曾侯乙编钟·全室内）', lat: 30.5615, lng: 114.3654, price: '免票预约', free: true, dur: '2.5h', metro: '🚇 8号线省博湖北日报站A口直达', food: '楚河汉街莲藕排骨汤+热干面 ¥75', hl: '☔ 武汉雨天No.1！全室内看越王勾践剑、曾侯乙编钟与每天多场编钟古乐演奏！' },
      { name: '黎黄陂路老洋房咖啡馆·武汉美术馆', lat: 30.5887, lng: 114.3016, price: '免票', free: true, dur: '2h', metro: '🚇 1/6号线大智路站步行8m', food: '江汉路室内三鲜豆皮+糊汤粉 ¥45', hl: '☔ 百年俄法老建筑室内喝咖啡看展，避开大雨悠哉逛汉口！' }
    ],
    '长沙': [
      { name: '湖南博物院（马王堆汉墓·全室内）', lat: 28.2116, lng: 112.9935, price: '免票预约', free: true, dur: '2.5h', metro: '🚇 6号线湘雅医院站步行8m', food: '五一广场室内费大厨辣椒炒肉 ¥85', hl: '☔ 必看辛追夫人与素纱单衣！全室内恒温不怕长沙阵雨！' },
      { name: '超级文和友（全室内复古80年代老街）', lat: 28.1899, lng: 112.9746, price: '免票', free: true, dur: '2h', metro: '🚇 2号线湘江中路站步行6m', food: '室内口味虾+茶颜悦色+糖油粑粑 ¥95', hl: '☔ 6层楼全室内赛博复古老长沙街区，避雨打卡吃小龙虾一站全搞定！' }
    ],
    '厦门': [
      { name: '厦门园林植物园雨林室内馆 / 鼓浪屿管风琴博物馆', lat: 24.4486, lng: 118.0710, price: '¥20~30', free: false, dur: '2h', metro: '🚕 市区打车/轮渡直达', food: '八市避雨吃沙茶面+姜母鸭 ¥75', hl: '☔ 下雨听百年管风琴演奏或窝进沙坡尾复古咖啡书店看雨中海港！' },
      { name: '故宫鼓浪屿外国文物馆·曾厝垵避雨茶馆', lat: 24.4513, lng: 118.0663, price: '¥50', free: false, dur: '1.5h', metro: '🚶 三丘田码头旁5分钟遮雨可达', food: '林氏鱼丸+花生汤 ¥35', hl: '☔ 珍藏百件故宫珍贵西洋钟表与器物，全室内恒温极舒适！' }
    ],
    '青岛': [
      { name: '青岛啤酒博物馆（全室内·赠原浆）', lat: 36.0825, lng: 120.3435, price: '¥60含2杯原浆', free: false, dur: '2h', metro: '🚇 2号线利津路站步行8m', food: '登州路室内海鲜锅贴+鲜酿原浆 ¥85', hl: '☔ 青岛雨天最嗨室内景点！逛百年德国老厂房免费喝最新鲜未过滤原浆啤酒！' },
      { name: '青岛海底世界 / 海信探索中心（全室内）', lat: 36.0567, lng: 120.3304, price: '¥120', free: false, dur: '2h', metro: '🚇 3号线汇泉广场站步行8m', food: '海肠捞饭+鲅鱼饺子 ¥85', hl: '☔ 下雨天钻进浪漫海底隧道看美人鱼与水母墙，遛娃情侣皆宜！' }
    ],
    '东京': [
      { name: 'teamLab Borderless 麻布台数字艺术馆', lat: 35.6606, lng: 139.7405, price: '约¥200预约', free: false, dur: '2h', metro: '🚇 日比谷线神谷町站地下直通', food: '麻布台之丘室内拉面/和牛 ¥120', hl: '☔ 东京雨天封神！100%全室内地下直通，沉浸式光影花海震撼出片！', wgs: true },
      { name: '银座 GINZA SIX & 东京国立博物馆', lat: 35.6696, lng: 139.7641, price: '免/展¥50', free: true, dur: '2.5h', metro: '🚇 银座线地下通道全程免打伞', food: '银座地下百货甜点+寿喜烧 ¥150', hl: '☔ 东京地铁银座地下网四通八达，全程免打伞逛百货、茑屋书店与顶奢美食！', wgs: true }
    ],
    '大阪': [
      { name: '大阪海游馆（世界级室内巨型水槽）', lat: 34.6545, lng: 135.4290, price: '约¥130', free: false, dur: '2.5h', metro: '🚇 中央线大阪港站步行5m', food: '天保山室内浪花美食横丁 ¥85', hl: '☔ 全室内看巨型鲸鲨游弋太平洋水槽，雨天绝不踩雷！', wgs: true },
      { name: '心斋桥有顶棚商业街 & 黑门市场', lat: 34.6716, lng: 135.5015, price: '免票', free: true, dur: '2.5h', metro: '🚇 御堂筋线心斋桥站直通顶棚', food: '黑门市场现烤和牛+大阪烧 ¥110', hl: '☔ 数公里全玻璃顶棚遮雨步行街，下暴雨也能尽情逛药妆吃章鱼烧！', wgs: true }
    ],
    '新加坡': [
      { name: '滨海湾花园双冷室（云雾林+花穹）', lat: 1.2839, lng: 103.8654, price: '约¥195', free: false, dur: '2.5h', metro: '🚇 海湾舫站地下连廊直通', food: '金沙商城室内松发肉骨茶 ¥95', hl: '☔ 热带阵雨救星！23°C巨型玻璃室看35米室内瀑布，彻底避雨避暑！', wgs: true },
      { name: '星耀樟宜 Jewel 室内雨漩涡森林', lat: 1.3602, lng: 103.9897, price: '免票', free: true, dur: '2h', metro: '🚇 东西线樟宜机场站室内直达', food: '珍宝海鲜辣椒螃蟹/亚坤吐司 ¥130', hl: '☔ 40米高全球最高室内瀑布与5层热带森林商城，雨天逛一整天都超爽！', wgs: true }
    ],
    '巴黎': [
      { name: '卢浮宫 / 奥赛博物馆（艺术避雨天堂）', lat: 48.8606, lng: 2.3376, price: '€16~22', free: false, dur: '3h', metro: '🚇 1号线 Palais Royal 地下直入', food: '卢浮宫地下Carrousel咖啡甜点 ¥110', hl: '☔ 巴黎雨天最优雅的选择！直通地下入口免排队淋雨，沉浸世界艺术巅峰。', wgs: true },
      { name: '老佛爷穹顶百货 & 巴黎全景拱廊街', lat: 48.8738, lng: 2.3320, price: '免票', free: true, dur: '2h', metro: '🚇 7/9号线 Chaussée d’Antin 直达', food: '法式热可颂+左岸洋葱汤 ¥130', hl: '☔ 百年玻璃彩绘穹顶与19世纪有顶复古拱廊街，听雨逛街氛围感拉满！', wgs: true }
    ]
  };

  function getRainIndoorSpots(cityKey, cityTitle, center, isOverseas) {
    const clean = String(cityKey || cityTitle || '').replace(/市$/, '').replace(/宏村$/, '');
    const curated = RAIN_INDOOR_DB[clean] || RAIN_INDOOR_DB[cityKey];
    if (curated && curated.length) {
      return curated.map((sp, i) => Object.assign({
        seq: 8801 + i, badge: `雨${i + 1}`, zone: '防雨室内Plan B', color: '#0284C7',
        isRainAlt: true, wgs: Boolean(sp.wgs || isOverseas)
      }, sp));
    }
    const cLat = Number((center && center[0]) || 30.25);
    const cLng = Number((center && center[1]) || 120.15);
    return [
      {
        seq: 8801, badge: '雨1', zone: '防雨室内Plan B', color: '#0284C7', isRainAlt: true,
        name: `${cityTitle}博物馆（全室内首选）`, lat: cLat + 0.008, lng: cLng - 0.006, wgs: Boolean(isOverseas),
        price: '免票预约', free: true, dur: '2h', metro: '🚕 市区打车直达馆口下车不淋雨',
        food: `${cityTitle}核心商圈室内地道菜 ¥75`, hl: `☔ 雨天自动切换室内备选！先逛本地博物馆读懂${cityTitle}千年文脉，全程恒温不淋雨。`
      },
      {
        seq: 8802, badge: '雨2', zone: '防雨室内Plan B', color: '#0284C7', isRainAlt: true,
        name: `${cityTitle}非遗老字号茶馆 / 核心商业综合体`, lat: cLat - 0.006, lng: cLng + 0.008, wgs: Boolean(isOverseas),
        price: '免票自点', free: true, dur: '2h', metro: '🚇 市中心地铁直连室内通道',
        food: `${cityTitle}招牌特色热汤/茶点 ¥65`, hl: `☔ 下雨慢节奏备选：室内喝茶尝当地特色美食、顺手买伴手礼，等天晴再拍户外大片！`
      }
    ];
  }

  // ==================== 6. PERSISTENT EDITS, CUSTOM HOTELS/SPOTS, CHECK-IN & SAVED TRIPS ====================
  const editsState = loadJson(EDITS_LS_KEY, {
    customHotels: {},     // { [cityKey]: [ { name, short, lat, lng, price, roomRate, metro, hubTime, desc, isCustom:true } ] }
    customSpots: {},      // { [cityKey]: [ { seq, day, name, lat, lng, price, dur, metro, hl, color, badge, isCustom:true } ] }
    spotDayMap: {},       // { [cityKey]: { [seq]: targetOrigDay } }
    spotOrderMap: {},     // { [cityKey]: { [origDay]: [seq1, seq2, ...] } }
    rainDays: {}          // { [cityKey]: { [dayIdx]: true } }
  });
  function persistEdits() { saveJson(EDITS_LS_KEY, editsState); }

  const checkinsState = loadJson(CHECKIN_LS_KEY, {}); // { [tripKey]: { [pinKey]: true } }
  function persistCheckins() { saveJson(CHECKIN_LS_KEY, checkinsState); }

  function getCheckinKey(cityKey, dayNum) {
    return `${cityKey || 'x'}:d${dayNum || 1}`;
  }
  function isStopChecked(cityKey, dayNum, pinKey) {
    const bucket = checkinsState[getCheckinKey(cityKey, dayNum)];
    return Boolean(bucket && bucket[pinKey]);
  }
  function toggleStopChecked(cityKey, dayNum, pinKey) {
    const k = getCheckinKey(cityKey, dayNum);
    if (!checkinsState[k]) checkinsState[k] = {};
    checkinsState[k][pinKey] = !checkinsState[k][pinKey];
    if (!checkinsState[k][pinKey]) delete checkinsState[k][pinKey];
    persistCheckins();
    return Boolean(checkinsState[k][pinKey]);
  }
  function getDayCheckinCount(cityKey, dayNum, items) {
    const bucket = checkinsState[getCheckinKey(cityKey, dayNum)] || {};
    const spots = (items || []).filter(it => it.kind === 'spot');
    const done = spots.filter(it => bucket[it.pinKey]).length;
    return { done, total: spots.length };
  }

  function getCustomHotels(cityKey) {
    return (editsState.customHotels && editsState.customHotels[cityKey]) || [];
  }
  function addCustomHotel(cityKey, hotelObj) {
    if (!editsState.customHotels) editsState.customHotels = {};
    if (!editsState.customHotels[cityKey]) editsState.customHotels[cityKey] = [];
    editsState.customHotels[cityKey].push(Object.assign({ isCustom: true }, hotelObj));
    persistEdits();
    return editsState.customHotels[cityKey].length - 1;
  }
  function removeCustomHotel(cityKey, customIdx) {
    if (!editsState.customHotels || !editsState.customHotels[cityKey]) return;
    editsState.customHotels[cityKey].splice(customIdx, 1);
    persistEdits();
  }

  function getCustomSpots(cityKey) {
    return (editsState.customSpots && editsState.customSpots[cityKey]) || [];
  }
  function addCustomSpot(cityKey, spotObj) {
    if (!editsState.customSpots) editsState.customSpots = {};
    if (!editsState.customSpots[cityKey]) editsState.customSpots[cityKey] = [];
    const seq = 9000 + Date.now() % 90000 + editsState.customSpots[cityKey].length;
    const item = Object.assign({
      seq, badge: '★', zone: '自定地点', color: '#DB2777', isCustom: true,
      price: '自定', free: false, dur: '1.5h', metro: '🚕 高德/百度直达导航', food: '', hl: '用户自定义加入的打卡地点/餐厅'
    }, spotObj);
    editsState.customSpots[cityKey].push(item);
    persistEdits();
    return item;
  }
  function removeCustomSpot(cityKey, seq) {
    if (!editsState.customSpots || !editsState.customSpots[cityKey]) return;
    editsState.customSpots[cityKey] = editsState.customSpots[cityKey].filter(s => Number(s.seq) !== Number(seq));
    persistEdits();
  }

  function getEffectiveSpotsForDay(g, origDay) {
    if (!g) return [];
    const k = g.key;
    const dayMap = (editsState.spotDayMap && editsState.spotDayMap[k]) || {};
    const allBase = (g.spots || []).concat(getCustomSpots(k));
    const list = allBase.filter(sp => {
      const assigned = (String(sp.seq) in dayMap) ? Number(dayMap[String(sp.seq)]) : Number(sp.day);
      return assigned === Number(origDay);
    });
    const ord = editsState.spotOrderMap && editsState.spotOrderMap[k] && editsState.spotOrderMap[k][String(origDay)];
    if (Array.isArray(ord) && ord.length) {
      const pos = {};
      ord.forEach((sq, i) => { pos[Number(sq)] = i; });
      list.sort((a, b) => {
        const pa = (Number(a.seq) in pos) ? pos[Number(a.seq)] : 9999;
        const pb = (Number(b.seq) in pos) ? pos[Number(b.seq)] : 9999;
        return pa - pb;
      });
    }
    return list;
  }

  function moveSpotToDay(cityKey, seq, targetOrigDay) {
    if (!editsState.spotDayMap) editsState.spotDayMap = {};
    if (!editsState.spotDayMap[cityKey]) editsState.spotDayMap[cityKey] = {};
    editsState.spotDayMap[cityKey][String(seq)] = Number(targetOrigDay);
    persistEdits();
  }

  function reorderSpotInDay(cityKey, origDay, currentSeqList, seq, delta) {
    const arr = currentSeqList.map(Number);
    const idx = arr.indexOf(Number(seq));
    const nIdx = idx + delta;
    if (idx < 0 || nIdx < 0 || nIdx >= arr.length) return false;
    const tmp = arr[idx]; arr[idx] = arr[nIdx]; arr[nIdx] = tmp;
    if (!editsState.spotOrderMap) editsState.spotOrderMap = {};
    if (!editsState.spotOrderMap[cityKey]) editsState.spotOrderMap[cityKey] = {};
    editsState.spotOrderMap[cityKey][String(origDay)] = arr;
    persistEdits();
    return true;
  }

  function isRainModeOn(cityKey, dayIdx) {
    return Boolean(editsState.rainDays && editsState.rainDays[cityKey] && editsState.rainDays[cityKey][String(dayIdx)]);
  }
  function setRainMode(cityKey, dayIdx, on) {
    if (!editsState.rainDays) editsState.rainDays = {};
    if (!editsState.rainDays[cityKey]) editsState.rainDays[cityKey] = {};
    if (on) editsState.rainDays[cityKey][String(dayIdx)] = true;
    else delete editsState.rainDays[cityKey][String(dayIdx)];
    persistEdits();
    return Boolean(on);
  }
  function toggleRainMode(cityKey, dayIdx) {
    const cur = isRainModeOn(cityKey, dayIdx);
    return setRainMode(cityKey, dayIdx, !cur);
  }
  function isHotelLocked(cityKey, nightKey) {
    return Boolean(editsState.hotelLocked && editsState.hotelLocked[cityKey] && editsState.hotelLocked[cityKey][String(nightKey || 'all')]);
  }
  function setHotelLocked(cityKey, nightKey, locked) {
    if (!editsState.hotelLocked) editsState.hotelLocked = {};
    if (!editsState.hotelLocked[cityKey]) editsState.hotelLocked[cityKey] = {};
    if (locked) editsState.hotelLocked[cityKey][String(nightKey || 'all')] = true;
    else delete editsState.hotelLocked[cityKey][String(nightKey || 'all')];
    persistEdits();
    return Boolean(locked);
  }
  function getActualBudget(tripKey) {
    return (editsState.actualBudget && editsState.actualBudget[tripKey]) || {};
  }
  function setActualBudgetItem(tripKey, fieldKey, val) {
    if (!editsState.actualBudget) editsState.actualBudget = {};
    if (!editsState.actualBudget[tripKey]) editsState.actualBudget[tripKey] = {};
    if (val === '' || val === null || val === undefined || isNaN(Number(val))) {
      delete editsState.actualBudget[tripKey][fieldKey];
    } else {
      editsState.actualBudget[tripKey][fieldKey] = Math.max(0, Math.round(Number(val)));
    }
    persistEdits();
    return editsState.actualBudget[tripKey];
  }
  function clearActualBudget(tripKey) {
    if (editsState.actualBudget) delete editsState.actualBudget[tripKey];
    persistEdits();
  }
  function resetDayEdits(cityKey, origDay, dayIdx) {
    const k = String(cityKey || '');
    const od = Number(origDay || 1);
    const di = String(dayIdx);
    if (editsState.customSpots && Array.isArray(editsState.customSpots[k])) {
      editsState.customSpots[k] = editsState.customSpots[k].filter(s => Number(s.day) !== od);
    }
    if (editsState.spotDayMap && editsState.spotDayMap[k]) {
      Object.keys(editsState.spotDayMap[k]).forEach(sq => {
        if (Number(editsState.spotDayMap[k][sq]) === od) delete editsState.spotDayMap[k][sq];
      });
    }
    if (editsState.spotOrderMap && editsState.spotOrderMap[k]) {
      delete editsState.spotOrderMap[k][String(od)];
    }
    if (editsState.rainDays && editsState.rainDays[k]) {
      delete editsState.rainDays[k][di];
    }
    if (editsState.dayMicro && editsState.dayMicro[k]) {
      delete editsState.dayMicro[k][di];
    }
    persistEdits();
  }

  function hasDayCustomEdits(cityKey, origDay, dayIdx) {
    const k = String(cityKey || '');
    const od = Number(origDay || 1);
    const di = String(dayIdx);
    const hasCustom = Boolean(editsState.customSpots && Array.isArray(editsState.customSpots[k]) && editsState.customSpots[k].some(s => Number(s.day) === od));
    const hasOrder = Boolean(editsState.spotOrderMap && editsState.spotOrderMap[k] && Array.isArray(editsState.spotOrderMap[k][String(od)]) && editsState.spotOrderMap[k][String(od)].length);
    const hasMove = Boolean(editsState.spotDayMap && editsState.spotDayMap[k] && Object.values(editsState.spotDayMap[k]).some(v => Number(v) === od));
    const hasRain = Boolean(editsState.rainDays && editsState.rainDays[k] && editsState.rainDays[k][di]);
    const hasMicro = Boolean(editsState.dayMicro && editsState.dayMicro[k] && editsState.dayMicro[k][di]);
    return hasCustom || hasOrder || hasMove || hasRain || hasMicro;
  }

  function exportAllUserHistory() {
    return {
      schema: 'xiaolan-atlas-history-v1',
      exportedAt: new Date().toISOString(),
      edits: loadJson(EDITS_LS_KEY, {}),
      savedTrips: loadJson(SAVED_LS_KEY, []),
      checkins: loadJson(CHECKIN_LS_KEY, {}),
      prep: loadJson(PREP_LS_KEY, {})
    };
  }

  function importAllUserHistory(payload) {
    if (!payload || typeof payload !== 'object') return false;
    if (payload.edits && typeof payload.edits === 'object') {
      Object.assign(editsState, payload.edits);
      persistEdits();
    }
    if (Array.isArray(payload.savedTrips)) saveJson(SAVED_LS_KEY, payload.savedTrips.slice(0, 40));
    if (payload.checkins && typeof payload.checkins === 'object') {
      Object.assign(checkinsState, payload.checkins);
      persistCheckins();
    }
    if (payload.prep && typeof payload.prep === 'object') saveJson(PREP_LS_KEY, payload.prep);
    return true;
  }

  function getDayMicroChoice(cityKey, dayIdx) {
    return (editsState.dayMicro && editsState.dayMicro[cityKey] && editsState.dayMicro[cityKey][String(dayIdx)]) || null;
  }
  function setDayMicroChoice(cityKey, dayIdx, microId) {
    if (!editsState.dayMicro) editsState.dayMicro = {};
    if (!editsState.dayMicro[cityKey]) editsState.dayMicro[cityKey] = {};
    if (microId) editsState.dayMicro[cityKey][String(dayIdx)] = String(microId);
    else delete editsState.dayMicro[cityKey][String(dayIdx)];
    persistEdits();
    return microId || null;
  }

  // Geocode helper (OpenStreetMap Nominatim with graceful fallback to city center offset)
  async function geocodePlaceInCity(query, cityTitle, fallbackCenter, isOverseas) {
    const q = `${cityTitle || ''} ${query || ''}`.trim();
    const fbLat = Number((fallbackCenter && fallbackCenter[0]) || 39.9042);
    const fbLng = Number((fallbackCenter && fallbackCenter[1]) || 116.4074);
    try {
      const ctrl = new AbortController();
      const tm = setTimeout(() => ctrl.abort(), 4500);
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=3&accept-language=zh-CN&q=${encodeURIComponent(q)}`;
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(tm);
      if (res.ok) {
        const arr = await res.json();
        if (Array.isArray(arr) && arr.length) {
          const hit = arr[0];
          const wLat = Number(hit.lat), wLng = Number(hit.lon);
          if (Number.isFinite(wLat) && Number.isFinite(wLng)) {
            if (!isOverseas && typeof window.__WGS_TO_GCJ__ === 'function') {
              const gPt = window.__WGS_TO_GCJ__(wLat, wLng);
              return { lat: gPt[0], lng: gPt[1], resolved: true, display: hit.display_name || q };
            }
            return { lat: wLat, lng: wLng, resolved: true, display: hit.display_name || q };
          }
        }
      }
    } catch (_) {}
    // Offline or not found: place neatly near city center so user is never blocked
    const jitter = ((query.length % 7) - 3) * 0.0032;
    return { lat: fbLat + jitter, lng: fbLng - jitter, resolved: false, display: q };
  }

  // ==================== 7. SAVED TRIPS BOOKMARKS ====================
  function listSavedTrips() {
    const arr = loadJson(SAVED_LS_KEY, []);
    return Array.isArray(arr) ? arr : [];
  }
  function saveCurrentTripBookmark(meta) {
    const arr = listSavedTrips();
    const id = 't_' + Date.now();
    const entry = Object.assign({ id, savedAt: new Date().toLocaleString('zh-CN', { hour12: false }) }, meta);
    const dedup = arr.filter(x => x.hash !== entry.hash);
    dedup.unshift(entry);
    saveJson(SAVED_LS_KEY, dedup.slice(0, 24));
    return entry;
  }
  function deleteSavedTrip(id) {
    const arr = listSavedTrips().filter(x => x.id !== id);
    saveJson(SAVED_LS_KEY, arr);
    return arr;
  }

  function openSavedTripsModal(currentMeta, onLoadHash) {
    const renderBody = () => {
      const list = listSavedTrips();
      const rowsHtml = list.length ? list.map(it => `
        <div class="v11-saved-row">
          <div style="min-width:0;flex:1">
            <div style="font-size:13.4px;font-weight:900;color:#0F172A;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.title)}</div>
            <div style="font-size:11px;color:#64748B;font-weight:700;margin-top:2px">${esc(it.sub || '')} · 存自 ${esc(it.savedAt || '')}</div>
          </div>
          <div style="display:flex;gap:5px;flex-shrink:0">
            <button class="v11-mini-btn indigo" onclick="window.ATLAS_V11._loadSaved(${JSON.stringify(it.hash).replace(/"/g, '&quot;')})">打开</button>
            <button class="v11-mini-btn rose" onclick="window.ATLAS_V11._delSaved('${esc(it.id)}')">删</button>
          </div>
        </div>`).join('')
        : `<div style="text-align:center;padding:24px 12px;color:#64748B;font-size:12.6px;font-weight:700">还没有收藏行程～点击上方按钮即可将当前定案离线存进本机，没信号也能随时打开！</div>`;

      openV11Modal(`
        <div class="v11-modal">
          <div class="v11-modal-hd">
            <div>
              <div class="v11-modal-tt">⭐ 我的离线行程收藏夹（${list.length} 份）</div>
              <div class="v11-modal-sub">保存在本机浏览器，上山/过隧道/出国没网也能秒开切换</div>
            </div>
            <button class="v11-modal-x" onclick="window.ATLAS_V11.closeModal()">✕</button>
          </div>
          <div class="v11-modal-body">
            ${currentMeta ? `<button class="v11-mini-btn indigo" style="width:100%;justify-content:center;padding:9px 14px;font-size:13px" onclick="window.ATLAS_V11._saveCur()">⭐ 立即收藏当前行程：${esc(currentMeta.title)}</button>` : ''}
            ${rowsHtml}
            <div class="v16-sync-box">
              <div class="v16-sync-hd">
                <span>💾 个人历史数据备份与迁移</span>
                <span style="font-size:10.8px;font-weight:700;color:#64748B">含收藏 · 打卡 · 实际账本</span>
              </div>
              <div class="v16-sync-row">
                <button class="v11-mini-btn" style="flex:1;justify-content:center" onclick="window.ATLAS_V11._exportJson()">📤 导出备份文件 (.json)</button>
                <button class="v11-mini-btn emerald" style="flex:1;justify-content:center" onclick="document.getElementById('v16-imp-file').click()">📥 导入恢复记录</button>
                <input type="file" id="v16-imp-file" accept=".json,application/json" style="display:none" onchange="window.ATLAS_V11._importJsonFile(this)" />
              </div>
            </div>
          </div>
        </div>`);
    };
    window.ATLAS_V11._saveCur = () => {
      if (currentMeta) saveCurrentTripBookmark(currentMeta);
      renderBody();
      if (window.__showTsToast) window.__showTsToast('⭐ 已收藏到我的离线行程夹！');
    };
    window.ATLAS_V11._delSaved = (id) => { deleteSavedTrip(id); renderBody(); };
    window.ATLAS_V11._loadSaved = (hash) => { closeV11Modal(); if (onLoadHash) onLoadHash(hash); };
    window.ATLAS_V11._exportJson = () => {
      const data = exportAllUserHistory();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      const dt = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      a.download = `xiaolan-atlas-backup-${dt}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
      if (window.__showTsToast) window.__showTsToast('📤 已导出历史备份文件，发微信文件传输助手即可跨设备恢复！');
    };
    window.ATLAS_V11._importJsonFile = (inp) => {
      const f = inp && inp.files && inp.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const obj = JSON.parse(String(rd.result || '{}'));
          if (importAllUserHistory(obj)) {
            if (window.__showTsToast) window.__showTsToast('✅ 历史记录已恢复，正在刷新同步...');
            setTimeout(() => location.reload(), 600);
          }
        } catch (_) {
          if (window.__showTsToast) window.__showTsToast('备份文件格式不正确，请确认选择 .json 备份文件');
        }
      };
      rd.readAsText(f);
    };
    renderBody();
  }

  // ==================== 8. MULTI-CITY RELAY (`via=苏州:2,上海:2`) ====================
  const MULTI_CITY_PRESETS = [
    { name: '江南经典三城（杭苏沪 6天）', scope: 'china', legs: [{ city: '杭州', days: 2 }, { city: '苏州', days: 2 }, { city: '上海', days: 2 }], tip: '高铁全程30~80分钟串联，江南园林+西湖+魔都一网打尽' },
    { name: '彩云之南双城（大理+丽江 5天）', scope: 'china', legs: [{ city: '大理', days: 3 }, { city: '丽江', days: 2 }], tip: '洱海环湖+玉龙雪山古城，动车1h55m无缝接驳' },
    { name: '巴蜀双城美食（成都+重庆 5天）', scope: 'china', legs: [{ city: '成都', days: 3 }, { city: '重庆', days: 2 }], tip: '看花花+8D山城洪崖洞，复兴号仅1小时互通' },
    { name: '徽杭山水线（黄山+杭州 5天）', scope: 'china', legs: [{ city: '黄山', days: 3 }, { city: '杭州', days: 2 }], tip: '登完黄山看云海，高铁1.5h到西湖慢游解乏' },
    { name: '古都双雄（北京+西安 6天）', scope: 'china', legs: [{ city: '北京', days: 3 }, { city: '西安', days: 3 }], tip: '明清故宫+大唐长安，高铁4h11m贯穿中华文明' },
    { name: '日本关东关西（东京+大阪京都 7天）', scope: 'world', legs: [{ city: '东京', days: 4 }, { city: '大阪', days: 3 }], tip: '新干线2.5h纵贯富士山，东京塔+京都古寺+大阪美食', isWgs: true }
  ];

  function parseViaParam(viaStr) {
    const s = String(viaStr || '').trim();
    if (!s) return [];
    return s.split(',').map(seg => {
      const [c, d] = seg.split(':');
      const city = (c || '').trim();
      const days = Math.max(1, Math.min(10, Number(d) || 2));
      return city ? { city, days } : null;
    }).filter(Boolean);
  }
  function encodeViaParam(extraLegs) {
    if (!Array.isArray(extraLegs) || !extraLegs.length) return '';
    return extraLegs.map(l => `${l.city}:${l.days}`).join(',');
  }

  function openMultiCityModal(curCity, curDays, extraLegs, onApply) {
    const popularCities = ['杭州', '苏州', '上海', '南京', '北京', '西安', '成都', '重庆', '黄山', '厦门', '大理', '丽江', '桂林', '青岛', '武汉', '长沙', '广州', '三亚', '拉萨', '哈尔滨', '东京', '大阪', '新加坡', '曼谷', '首尔', '巴黎', '伦敦'];
    const presetsHtml = MULTI_CITY_PRESETS.map((p, idx) => `
      <button class="v11-preset-card" onclick="window.ATLAS_V11._applyMultiPreset(${idx})">
        <div style="font-size:12.6px;font-weight:900;color:#1E3A8A">${esc(p.name)}</div>
        <div style="font-size:10.8px;color:#64748B;font-weight:700;margin-top:2px">${esc(p.tip)}</div>
      </button>`).join('');
    const cityOpts = popularCities.filter(c => c !== curCity).map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    openV11Modal(`
      <div class="v11-modal">
        <div class="v11-modal-hd">
          <div>
            <div class="v11-modal-tt">🚄 多城串游规划（A → B → C 联程一图搞定）</div>
            <div class="v11-modal-sub">当前首城：${esc(curCity)}（${curDays}天） · 可叠加最多 3 座联游城市</div>
          </div>
          <button class="v11-modal-x" onclick="window.ATLAS_V11.closeModal()">✕</button>
        </div>
        <div class="v11-modal-body">
          <div style="font-size:12.2px;font-weight:900;color:#475569">➕ 手动追加下一城</div>
          <div class="v11-ch-row">
            <select id="v11-mc-city" class="v11-input">${cityOpts}</select>
            <input id="v11-mc-custom" class="v11-input" placeholder="或手动输入任意城市名..." />
            <input id="v11-mc-days" class="v11-input sm" type="number" min="1" max="10" value="2" />
            <button class="v11-mini-btn indigo" onclick="window.ATLAS_V11._addMultiCity()">加入联游</button>
          </div>
          <div style="font-size:12.2px;font-weight:900;color:#475569;margin-top:4px">✨ 一键套用经典多城联游路线</div>
          <div class="v11-preset-grid">${presetsHtml}</div>
        </div>
      </div>`);

    window.ATLAS_V11._addMultiCity = () => {
      const typed = (document.getElementById('v11-mc-custom').value || '').trim();
      const picked = typed || (document.getElementById('v11-mc-city').value || '').trim();
      const d = Math.max(1, Math.min(10, Number(document.getElementById('v11-mc-days').value) || 2));
      if (!picked) return;
      const next = (extraLegs || []).slice();
      if (!next.some(x => x.city === picked) && picked !== curCity) next.push({ city: picked, days: d });
      closeV11Modal();
      if (onApply) onApply(null, next);
    };
    window.ATLAS_V11._applyMultiPreset = (idx) => {
      const p = MULTI_CITY_PRESETS[idx];
      if (!p) return;
      closeV11Modal();
      if (onApply) onApply(p, null);
    };
  }

  // ==================== 9. CUSTOM SPOT ADDER MODAL ====================
  function openAddSpotModal(cityTitle, dayNum, center, isOverseas, onAdd) {
    openV11Modal(`
      <div class="v11-modal">
        <div class="v11-modal-hd">
          <div>
            <div class="v11-modal-tt">➕ 往 Day ${dayNum} 添加自定义景点 / 宝藏美食</div>
            <div class="v11-modal-sub">自动地理定位并重算当日路线、地铁/步行耗时与完整时间轴</div>
          </div>
          <button class="v11-modal-x" onclick="window.ATLAS_V11.closeModal()">✕</button>
        </div>
        <div class="v11-modal-body">
          <div class="v11-ch-row">
            <input id="v11-sp-nm" class="v11-input" placeholder="输入地点/餐厅名（如：四季民福烤鸭、小众咖啡馆）" />
          </div>
          <div class="v11-ch-row">
            <input id="v11-sp-dur" class="v11-input sm" value="1.5h" placeholder="游玩时长" />
            <input id="v11-sp-pr" class="v11-input sm" value="自定" placeholder="门票/人均" />
            <input id="v11-sp-hl" class="v11-input" placeholder="备注（如：提前排号 / 必拍机位）" />
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px">
            <button class="v11-mini-btn" onclick="window.ATLAS_V11.closeModal()">取消</button>
            <button id="v11-sp-go" class="v11-mini-btn indigo" onclick="window.ATLAS_V11._submitCustomSpot()">定位并加入 Day ${dayNum}</button>
          </div>
        </div>
      </div>`);
    setTimeout(() => { const el = document.getElementById('v11-sp-nm'); if (el) el.focus(); }, 60);
    window.ATLAS_V11._submitCustomSpot = async () => {
      const nm = (document.getElementById('v11-sp-nm').value || '').trim();
      if (!nm) return;
      const btn = document.getElementById('v11-sp-go');
      if (btn) { btn.disabled = true; btn.textContent = '定位中...'; }
      const dur = (document.getElementById('v11-sp-dur').value || '1.5h').trim();
      const price = (document.getElementById('v11-sp-pr').value || '自定').trim();
      const hl = (document.getElementById('v11-sp-hl').value || '自定义加入的必打卡地点').trim();
      const geo = await geocodePlaceInCity(nm, cityTitle, center, isOverseas);
      closeV11Modal();
      if (onAdd) onAdd({ name: nm, dur, price, hl, lat: geo.lat, lng: geo.lng, wgs: Boolean(isOverseas), metro: geo.resolved ? '📍 已自动精准定位' : '📍 市区参考定位（点击导航自动搜名）' });
    };
  }

  // ==================== 10. FULL-TRIP PRINTABLE PDF GENERATOR ====================
  function printTripPdf(ctx) {
    if (!ctx || !ctx.guide) return;
    let sheet = document.getElementById('v11-print-sheet');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.id = 'v11-print-sheet';
      document.body.appendChild(sheet);
    }
    const { guide, originName, startDate, endDate, days, nights, people, rooms, budget, selLegs, staySum, bookings, dayBlocks, packing } = ctx;
    const trLine = selLegs && selLegs.outLeg
      ? `去程 ${selLegs.outLeg.code} (${selLegs.outLeg.dep} ${selLegs.outLeg.from} → ${selLegs.outLeg.arr} ${selLegs.outLeg.to})${selLegs.retLeg ? ` ｜ 返程 ${selLegs.retLeg.code} (${selLegs.retLeg.dep} → ${selLegs.retLeg.arr})` : ''}`
      : '跨城大交通待选';
    const stayLines = (staySum && staySum.nightList && staySum.nightList.length)
      ? staySum.nightList.map(x => `<div class="vp-li">• 第 ${x.night} 晚：<b>${esc(x.hotel ? x.hotel.name : '')}</b>（${rooms}间 ¥${x.cost}）</div>`).join('')
      : '<div class="vp-li">• 当日往返免住宿</div>';
    const bkLines = (bookings && bookings.length)
      ? bookings.map(b => `<div class="vp-li">☐ <b>${esc(b.name)}</b>：${esc(b.rule)}（${esc(b.platform)}搜「${esc(b.channel)}」）</div>`).join('')
      : '<div class="vp-li">• 常规景区现场购票或公众号提前预约即可</div>';

    const daysHtml = (dayBlocks || []).map(db => `
      <div class="vp-day">
        <div class="vp-day-hd">
          <span class="vp-day-tt">Day ${db.day} · ${esc(db.theme)}</span>
          <span class="vp-day-sub">${esc(db.dateLabel)} ${esc(db.wxLabel || '')}</span>
        </div>
        ${(db.items || []).map(it => `
          <div class="vp-row">
            <span class="vp-tm">${esc(it.time || '')}${it.endTime ? '~' + esc(it.endTime) : ''}</span>
            <div>
              <span class="vp-nm">${esc(it.name)}</span>
              ${it.price ? ` <span class="vp-note">[${esc(it.price)}]</span>` : ''}
              <div class="vp-note">${esc(it.descShort || it.hl || '')}${it.gateTip ? ` ｜ 进：${esc(it.gateTip.entry)}` : ''}</div>
            </div>
          </div>`).join('')}
      </div>`).join('');

    sheet.innerHTML = `
      <div class="vp-hdr">
        <div class="vp-tt">${originName ? esc(originName) + ' → ' : ''}${esc(guide.title)} · ${days}天${nights}夜定制旅行行程单</div>
        <div class="vp-meta">📅 ${esc(startDate)} ~ ${esc(endDate)} ｜ 👥 ${people}人 · ${rooms}间房 ｜ 💰 全程总预算约 ¥${(budget.groupTot || 0).toLocaleString()}（人均 ¥${(budget.ppTot || 0).toLocaleString()}）</div>
        <div class="vp-meta">🚄/✈️ ${esc(trLine)}</div>
      </div>
      <div class="vp-grid2">
        <div class="vp-box"><div class="vp-box-t">🏨 住宿大本营与分晚安排</div>${stayLines}</div>
        <div class="vp-box"><div class="vp-box-t">🎫 实名预约抢票备忘</div>${bkLines}</div>
      </div>
      ${daysHtml}
      ${packing ? `<div class="vp-box"><div class="vp-box-t">🧥 穿衣建议与打包清单</div><div class="vp-li">${esc(packing.dressTip)}</div><div class="vp-li">${esc(packing.items.join(' ｜ '))}</div></div>` : ''}
    `;
    setTimeout(() => { window.print(); }, 80);
  }

  // ==================== 11. LIVE GPS FIELD TRACKER ON MINI-MAP ====================
  let gpsWatchId = null;
  let gpsMarker = null;
  let gpsActiveMap = null;

  function stopLiveGps() {
    if (gpsWatchId !== null && navigator.geolocation) {
      try { navigator.geolocation.clearWatch(gpsWatchId); } catch (_) {}
    }
    gpsWatchId = null;
    if (gpsMarker && gpsActiveMap) {
      try { gpsActiveMap.removeLayer(gpsMarker); } catch (_) {}
    }
    gpsMarker = null;
    gpsActiveMap = null;
    const b = document.getElementById('v11-gps-banner');
    if (b) b.classList.remove('show');
    const btn = document.getElementById('v11-gps-btn');
    if (btn) btn.classList.remove('active');
  }

  function toggleLiveGps(miniMap, isUsingWgs, items, cityKey, dayNum) {
    if (gpsWatchId !== null) {
      stopLiveGps();
      if (window.__showTsToast) window.__showTsToast('已关闭实时定位');
      return;
    }
    if (!navigator.geolocation) {
      if (window.__showTsToast) window.__showTsToast('当前浏览器不支持 GPS 定位');
      return;
    }
    gpsActiveMap = miniMap;
    const btn = document.getElementById('v11-gps-btn');
    if (btn) btn.classList.add('active');
    const banner = document.getElementById('v11-gps-banner');
    if (banner) { banner.textContent = '📡 正在获取手机实时定位...'; banner.classList.add('show'); }

    gpsWatchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (!gpsActiveMap || gpsActiveMap !== miniMap) { stopLiveGps(); return; }
        const wLat = pos.coords.latitude, wLng = pos.coords.longitude;
        let dispPt = [wLat, wLng];
        if (!isUsingWgs && typeof window.__WGS_TO_GCJ__ === 'function') {
          dispPt = window.__WGS_TO_GCJ__(wLat, wLng);
        }
        if (!gpsMarker) {
          gpsMarker = L.marker(dispPt, {
            zIndexOffset: 980,
            icon: L.divIcon({ className: '', iconSize: [18, 18], iconAnchor: [9, 9], html: '<div class="v11-gps-dot"></div>' })
          }).addTo(miniMap);
          miniMap.flyTo(dispPt, Math.max(miniMap.getZoom(), 14.5), { duration: 0.6 });
        } else {
          gpsMarker.setLatLng(dispPt);
        }
        // Compute distance to next unvisited spot
        const nextUnvisited = (items || []).find(it => it.kind === 'spot' && !isStopChecked(cityKey, dayNum, it.pinKey)) || (items || [])[0];
        if (nextUnvisited && banner) {
          const km = window.__HAVERSINE_KM__
            ? window.__HAVERSINE_KM__(dispPt[0], dispPt[1], nextUnvisited.lat, nextUnvisited.lng)
            : 0;
          const distStr = km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)}km`;
          const walkMin = Math.max(2, Math.round(km * 13));
          banner.innerHTML = `<span>📍 距下一站「<b>${esc(nextUnvisited.shortNm || nextUnvisited.name)}</b>」${distStr}${km <= 2.5 ? `（步行约${walkMin}分）` : ''}</span>`;
          banner.classList.add('show');
        }
      },
      (err) => {
        stopLiveGps();
        if (window.__showTsToast) window.__showTsToast('无法获取定位（请允许位置权限或用 HTTPS 打开）');
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 12000 }
    );
  }

  // ==================== 12. PWA SERVICE WORKER & ONLINE/OFFLINE WATCHER ====================
  function initOfflineSupport() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
    const syncNet = () => {
      document.querySelectorAll('[data-v11-net]').forEach(el => {
        if (navigator.onLine) {
          el.className = 'v11-net-pill online';
          el.textContent = '📡 离线可用';
        } else {
          el.className = 'v11-net-pill offline';
          el.textContent = '✈️ 当前离线 · 本地缓存运行中';
        }
      });
    };
    window.addEventListener('online', syncNet);
    window.addEventListener('offline', syncNet);
  }
  initOfflineSupport();

  window.ATLAS_V11 = {
    ensureHls,
    ensureLiveCams,
    parseLiveTransportParam,
    gcj02ToBd09,
    openNavPicker,
    openTaxiCard,
    openModal: openV11Modal,
    closeModal: closeV11Modal,
    getRainIndoorSpots,
    isRainModeOn,
    setRainMode,
    toggleRainMode,
    getDayMicroChoice,
    setDayMicroChoice,
    resetDayEdits,
    hasDayCustomEdits,
    exportAllUserHistory,
    importAllUserHistory,
    isHotelLocked,
    setHotelLocked,
    getActualBudget,
    setActualBudgetItem,
    clearActualBudget,
    getCustomHotels,
    addCustomHotel,
    removeCustomHotel,
    getCustomSpots,
    addCustomSpot,
    removeCustomSpot,
    getEffectiveSpotsForDay,
    moveSpotToDay,
    reorderSpotInDay,
    geocodePlaceInCity,
    isStopChecked,
    toggleStopChecked,
    getDayCheckinCount,
    listSavedTrips,
    saveCurrentTripBookmark,
    openSavedTripsModal,
    parseViaParam,
    encodeViaParam,
    openMultiCityModal,
    openAddSpotModal,
    printTripPdf,
    toggleLiveGps,
    stopLiveGps
  };
})();
