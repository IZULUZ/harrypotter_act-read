/* ==========================================================================
   호그와트 연말 연극 준비반 · 메인 애플리케이션 (js/app.js)
   - 초등 5학년 2학기 국어 '6. 이야기를 감상해요' 단원 연계
   - Firebase + localStorage 이중 안전 저장 (모든 네트워크 호출 try-catch 보호)
   - 스타듀밸리풍 16비트 픽셀 아트 엔진 + 120문항 8단계 시험 + 비밀파티 + 극본 무대
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. 설정 및 기본 상수 (SHARED_FIREBASE_CONFIG 분리 · 선생님 확장 구조)
     ------------------------------------------------------------------------ */
  const SHARED_FIREBASE_CONFIG = {
    apiKey: 'AIzaSyBBAcX5Zj6KKA55lE-gnporGe0mUYhXmQU',
    authDomain: 'hotstreak-73347.firebaseapp.com',
    databaseURL: 'https://hotstreak-73347-default-rtdb.firebaseio.com',
    projectId: 'hotstreak-73347',
    storageBucket: 'hotstreak-73347.firebasestorage.app',
    messagingSenderId: '881567043256',
    appId: '1:881567043256:web:acc4502c9773bb0b1b6e4d',
    measurementId: 'G-48P9440E3T'
  };

  const TEACHER_CODE = 'chchch';
  const STORAGE_KEY_STATE = 'hw_play_rpg_student_v2';
  const STORAGE_KEY_SHARED = 'hw_play_rpg_shared_v2';

  const HOUSES = {
    '그리핀도르': {
      id: 'gryffindor',
      name: '그리핀도르',
      animal: '사자',
      primary: '#9B2323',
      secondary: '#E7B13C',
      wallBg: '#4A1D1D',
      floorBg: '#7A4228',
      crestText: '용기'
    },
    '래번클로': {
      id: 'ravenclaw',
      name: '래번클로',
      animal: '독수리',
      primary: '#23498C',
      secondary: '#C79B58',
      wallBg: '#1D2C4D',
      floorBg: '#5C4A3A',
      crestText: '지혜'
    },
    '후플푸프': {
      id: 'hufflepuff',
      name: '후플푸프',
      animal: '오소리',
      primary: '#C9971A',
      secondary: '#2B241E',
      wallBg: '#4A3D1C',
      floorBg: '#7D5C38',
      crestText: '성실'
    },
    '슬리데린': {
      id: 'slytherin',
      name: '슬리데린',
      animal: '뱀',
      primary: '#236B43',
      secondary: '#B8C4C8',
      wallBg: '#193627',
      floorBg: '#48524C',
      crestText: '야망'
    }
  };

  function getHouseAnimalLabel(houseName) {
    const h = HOUSES[houseName] || HOUSES['그리핀도르'];
    return h.name + ' · ' + h.animal;
  }

  const SKIN_TONES = ['#FFE0C4', '#F4C89E', '#E3AE7E', '#B87D52', '#7C4F32'];
  const HAIR_STYLES = [
    { id: 'layeredBob', label: '층단발' },
    { id: 'softDandy', label: '소프트 댄디' },
    { id: 'longStraight', label: '긴 생머리' },
    { id: 'spikyShort', label: '삐죽 숏컷' },
    { id: 'wavePonytail', label: '웨이브 포니테일' },
    { id: 'fluffyCurl', label: '긴 물결 파마' },
    { id: 'twinTails', label: '양갈래' },
    { id: 'halfUp', label: '반묶음' },
    { id: 'spikyFlip', label: '삐침 머리' }
  ];
  const HAIR_COLORS = [
    '#221A18', '#4E2F1E', '#8A4824', '#D69E3B',
    '#B53628', '#D9CFC1', '#385C9E', '#4F7A4D'
  ];
  const EYE_SHAPES = [
    { id: 'basic', label: '기본' },
    { id: 'big', label: '큰 눈' },
    { id: 'smile', label: '웃는 눈' }
  ];
  const EYE_COLORS = ['#1E1918', '#3F5D37', '#2D588A', '#724626', '#6A387C'];
  const BLUSH_LEVELS = [
    { id: 'none', label: '없음' },
    { id: 'soft', label: '은은하게' },
    { id: 'vivid', label: '발그레' }
  ];
  const OUTFIT_STYLES = [
    { id: 'robe', label: '기본 교복 망토', unlockType: 'free' },
    { id: 'vest', label: '기숙사 니트 조끼', unlockType: 'exam', examId: 3 },
    { id: 'quidditch', label: '퀴디치 비행 망토', unlockType: 'exam', examId: 7 },
    { id: 'yuleGala', label: '연말 연극 예복', unlockType: 'exam', examId: 8 }
  ];
  const CHAR_EFFECTS = [
    { id: 'none', label: '없음', unlockType: 'free' },
    { id: 'book', label: '마법 책', unlockType: 'free' },
    { id: 'wand', label: '마법 지팡이', unlockType: 'exam', examId: 1 },
    { id: 'sparkles', label: '별빛 반짝이', unlockType: 'streak', streakDays: 3 },
    { id: 'wandSparkles', label: '지팡이 + 별빛', unlockType: 'streak', streakDays: 5 },
    { id: 'bookSparkles', label: '책 + 별빛', unlockType: 'exam', examId: 6 }
  ];
  const PAINT_PALETTE = [
    '#24150B', '#FFFFFF', '#FFE0C4', '#8C5223',
    '#E7B13C', '#FBE082', '#C62828', '#FF758F',
    '#2E7D52', '#62D488', '#23498C', '#5BB4FF',
    '#7B3FE4', '#FF8E3C', '#8C8C9E', '#393B47'
  ];
  const ACCESSORIES = [
    { id: 'none', label: '없음', unlockType: 'free' },
    { id: 'roundGlasses', label: '둥근 안경', unlockType: 'free' },
    { id: 'hornGlasses', label: '뿔테 안경', unlockType: 'free' },
    { id: 'hairpin', label: '헤어핀', unlockType: 'free' },
    { id: 'wizardScarf', label: '마법사 목도리', unlockType: 'exam', examId: 2 },
    { id: 'catEars', label: '고양이 귀', unlockType: 'exam', examId: 4 },
    { id: 'dogEars', label: '강아지 귀', unlockType: 'exam', examId: 5 },
    { id: 'wizardHat', label: '마법사 모자', unlockType: 'exam', examId: 6 },
    { id: 'rudolph', label: '루돌프 뿔', unlockType: 'exam', examId: 8 }
  ];
  // 《해리 포터와 마법사의 돌》 1권 명장면 20종 랜덤 포즈 후보
  const READING_POSES_20 = [
    { id: 'cart934', text: '9와 3/4 승강장 카트를 미는 {name}' },
    { id: 'hedwigArm', text: '헤드위그와 인사하는 {name}' },
    { id: 'chocoFrog', text: '개구리 초콜릿을 든 {name}' },
    { id: 'sortingHat', text: '기숙사 배정 모자를 쓴 {name}' },
    { id: 'firstBroom', text: '첫 빗자루 비행을 연습하는 {name}' },
    { id: 'leviosaFeather', text: '깃털 공중부양 주문을 외우는 {name}' },
    { id: 'cauldronStir', text: '마법약 솥을 젓고 있는 {name}' },
    { id: 'invisCloak', text: '투명망토를 살짝 두른 {name}' },
    { id: 'erisedMirror', text: '에리제드 거울을 바라보는 {name}' },
    { id: 'catchSnitch', text: '황금 스니치를 잡아 올린 {name}' },
    { id: 'gringottsKey', text: '그린고트 금고 열쇠를 쥔 {name}' },
    { id: 'ollivanderWand', text: '운명의 마법 지팡이를 고른 {name}' },
    { id: 'pumpkinJuice', text: '대연회장 호박 주스를 드는 {name}' },
    { id: 'trollLumos', text: '루모스 빛으로 어둠을 밝히는 {name}' },
    { id: 'fluffyFlute', text: '플러피 앞에서 플루트를 부는 {name}' },
    { id: 'wingedKeys', text: '날아다니는 열쇠를 쫓는 {name}' },
    { id: 'wizardChess', text: '마법사 체스 말을 지휘하는 {name}' },
    { id: 'devilsSnare', text: '악마의 덫 앞에서 주문을 외우는 {name}' },
    { id: 'hogwartsLetter', text: '호그와트 입학 편지를 읽는 {name}' },
    { id: 'flamelBook', text: '니콜라스 플라멜 책을 찾은 {name}' }
  ];

  // 호그와트 및 《마법사의 돌》 속 20개 장소 배경
  const RECEIPT_SCENES_20 = [
    { id: 'forbiddenForest', label: '금지된 숲' },
    { id: 'quidditchPitch', label: '퀴디치 경기장' },
    { id: 'potionDungeon', label: '마법약 지하 교실' },
    { id: 'dungeonCorridor', label: '지하 감옥 복도' },
    { id: 'greatHall', label: '대연회장' },
    { id: 'platform934', label: '9와 3/4 승강장' },
    { id: 'diagonAlley', label: '다이애건 앨리' },
    { id: 'ollivanders', label: '올리밴더 지팡이 가게' },
    { id: 'library', label: '호그와트 도서관' },
    { id: 'gryffindorCommon', label: '그리핀도르 휴게실' },
    { id: 'astronomyTower', label: '천문대 탑' },
    { id: 'hagridsHut', label: '해그리드의 오두막' },
    { id: 'blackLake', label: '검은 호수 보트 선착장' },
    { id: 'movingStairs', label: '움직이는 계단 홀' },
    { id: 'herbologyGreenhouse', label: '온실 약초학 교실' },
    { id: 'trophyRoom', label: '트로피룸' },
    { id: 'erisedChamber', label: '에리제드 거울의 방' },
    { id: 'chessChamber', label: '거대 마법 체스판' },
    { id: 'owlery', label: '부엉이 사육탑' },
    { id: 'headmasterEntrance', label: '교장실 입구' }
  ];

  const EXCLUSIVE_ACCESSORIES = [
    { id: 'prefectSash', label: '기숙사 반장 어깨띠' },
    { id: 'goldStarCrown', label: '황금별왕관' },
    { id: 'angelSet', label: '천사 날개+고리세트' }
  ];

  // 선생님 모드에서 켜고 끄거나 확장할 수 있는 구조 (TEACHER_UPGRADES)
  const DEFAULT_TEACHER_UPGRADES = [
    { id: 'upg_snitch', name: '황금 스니치 장식', type: 'partyProp', sprite: 'snitch', color: '#F5C43D', w: 12, h: 10, scale: 1.5, enabled: true },
    { id: 'upg_express', name: '호그와트 급행 모형', type: 'partyProp', sprite: 'express', color: '#A82626', w: 28, h: 14, scale: 1.8, enabled: true },
    { id: 'upg_floatcandle', name: '떠다니는 마법 촛불', type: 'partyProp', sprite: 'candle', color: '#FFF0A5', w: 10, h: 14, scale: 1.4, enabled: false }
  ];

  const BASE_SHOP_ITEMS = [
    { id: 'fireplace', name: '따뜻한 벽난로', category: '가구', sprite: 'fireplace', color: '#C85A32', w: 24, h: 24, scale: 2.3 },
    { id: 'bookshelf', name: '마법 책장', category: '가구', sprite: 'bookshelf', color: '#7D4B24', w: 20, h: 26, scale: 2.2 },
    { id: 'sofa', name: '벨벳 소파', category: '가구', sprite: 'sofa', color: '#9E2A2B', w: 32, h: 16, scale: 2.4 },
    { id: 'table', name: '호박 주스 탁자', category: '가구', sprite: 'table', color: '#D48A3B', w: 24, h: 15, scale: 2.1 },
    { id: 'tree', name: '연말 크리스마스 트리', category: '가구', sprite: 'tree', color: '#2B6E3E', w: 22, h: 28, scale: 2.3 },
    { id: 'hedwig', name: '흰 올빼미 헤드위그', category: '펫', sprite: 'owl', color: '#F7F4EA', w: 11, h: 12, scale: 1.8 },
    { id: 'cat', name: '검은 마법 고양이', category: '펫', sprite: 'cat', color: '#2F2C38', w: 11, h: 11, scale: 1.8 },
    { id: 'toad', name: '트레버 두꺼비', category: '펫', sprite: 'toad', color: '#4B8B48', w: 10, h: 9, scale: 1.8 },
    { id: 'nimbus', name: '님부스 2000 빗자루', category: '소품', sprite: 'broom', color: '#9A5B25', w: 20, h: 10, scale: 2.0 },
    { id: 'sortingHat', name: '기숙사 배정 모자', category: '소품', sprite: 'hat', color: '#614126', w: 12, h: 12, scale: 1.8 },
    { id: 'cauldron', name: '보글보글 마법 솥', category: '소품', sprite: 'cauldron', color: '#393B47', w: 14, h: 14, scale: 2.0 },
    { id: 'banner', name: '호그와트 깃발', category: '소품', sprite: 'banner', color: '#C49328', w: 14, h: 20, scale: 2.0 }
  ];

  /* ------------------------------------------------------------------------
     2. 시험 데이터: 1~7시험 각 15문항 + 8시험 극본 분류 15문항 = 총 120문항
     ------------------------------------------------------------------------ */
  const EXAMS_DATA = [
    {
      id: 1,
      badge: '제1시험',
      title: '제1시험 [1~2장]: 프리벳 가와 파충류관',
      subtitle: '프리벳 가 4번지 더즐리 가족의 일상, 두들리의 생일, 동물원 보아뱀 사건을 떠올려 보세요.',
      type: 'quiz',
      questions: [
        { q: '더즐리 부부가 살고 있는 집의 정확한 주소는 어디인가요?', c: ['프리벳 가 4번지', '프리벳 가 12번지', '리틀 윙잉 7번지', '다이애건 앨리 1번지'], a: 0 },
        { q: '버넌 더즐리 이모부가 사장으로 일하는 그루닝스 회사는 무엇을 만드는 곳인가요?', c: ['자동차 부품', '드릴', '마법 지팡이', '가죽 가방'], a: 1 },
        { q: '프리벳 가에 마법사들이 축배를 든 다음 날, 페투니아 이모네 집 문 앞 바구니에 해리를 데려다 놓은 사람들에 포함되지 않은 인물은?', c: ['알버스 덤블도어', '미네르바 맥고나걸', '루베우스 해그리드', '세베루스 스네이프'], a: 3 },
        { q: '아기 해리를 이모네 집에 맡길 때 덤블도어가 시리우스 블랙에게 빌렸다고 해그리드가 말한 탈것은 무엇인가요?', c: ['날아다니는 빗자루', '날아다니는 오토바이', '마법 마차', '호그와트 급행열차'], a: 1 },
        { q: '해리가 11살이 되기 전까지 프리벳 가 4번지에서 잠을 자며 지낸 공간은 어디인가요?', c: ['다락방', '계단 밑 벽장', '지하실 창고', '뒷마당 온실'], a: 1 },
        { q: '더즐리 부부가 해리 부모님의 죽음을 해리에게 어떻게 거짓으로 알려 주었나요?', c: ['비행기 추락 사고', '교통사고', '배 침몰 사고', '화재 사고'], a: 1 },
        { q: '더들리가 생일 아침에 받은 선물을 세어 보고 처음에 실망하며 투정을 부린 이유는 무엇인가요?', c: ['자전거 색깔이 마음에 안 들어서', '작년보다 선물 개수가 1개 적어서', '해리도 선물을 받아서', '케이크가 너무 작아서'], a: 1 },
        { q: '생일 선물 개수를 세던 두들리에게 페투니아 이모가 밖에서 몇 개를 더 사 주겠다고 달랬나요?', c: ['1개', '2개', '5개', '10개'], a: 1 },
        { q: '두들리의 생일날, 해리를 돌봐주던 피그 할머니가 못 오게 된 까닭은 무엇인가요?', c: ['해외 여행을 가서', '고양이에 걸려 넘어져 다리가 부러져서', '감기에 걸려서', '이사 준비를 하느라'], a: 1 },
        { q: '두들리의 생일 기념 동물원 나들이에 함께 따라간 두들리의 단짝 친구 이름은 무엇인가요?', c: ['피어스 폴키스', '드레이코 말포이', '빈센트 크레이브', '그레고리 고일'], a: 0 },
        { q: '동물원 파충류관에서 해리가 대화를 나눈 거대한 보아뱀의 고향으로 표지판에 적혀 있던 나라는 어디인가요?', c: ['인도', '브라질', '이집트', '호주'], a: 1 },
        { q: '보아뱀 우리 앞에서 두들리가 해리를 밀치고 유리창에 바짝 붙었을 때 일어난 기이한 일은 무엇인가요?', c: ['유리창이 산산조각 났다', '유리창이 감쪽같이 사라졌다', '뱀이 날개를 펴고 날았다', '물이 쏟아져 나왔다'], a: 1 },
        { q: '우리에서 풀려난 보아뱀이 두들리와 피어스 옆을 지나가며 해리에게 쉬익 하고 남긴 말의 뜻은 무엇이었나요?', c: ['안녕, 친구야!', '고맙다, 아미고!', '조심해라!', '다시 만나자!'], a: 1 },
        { q: '어린 시절 해리에게 일어났던 설명할 수 없는 이상한 일 중, 페투니아 이모가 머리카락을 바짝 깎아버렸을 때 다음 날 생긴 일은 무엇인가요?', c: ['머리카락이 파란색으로 변했다', '하룻밤 사이에 원래대로 자라나 있었다', '모자가 머리에 붙어버렸다', '수염이 자랐다'], a: 1 },
        { q: '어느 날 두들리 패거리에게 쫓기던 해리가 자신도 모르게 올라가 있었던 장소는 어디인가요?', c: ['학교 부엌 굴뚝 위', '도서관 지붕', '거대한 떡갈나무 꼭대기', '기차역 시계탑'], a: 0 }
      ]
    },
    {
      id: 2,
      badge: '제2시험',
      title: '제2시험 [3~4장]: 입학 편지와 바위섬의 거인',
      subtitle: '초록 잉크 편지 소동과 바위섬 오두막에 나타난 해그리드의 이야기를 기억해 보세요.',
      type: 'quiz',
      questions: [
        { q: '해리 앞으로 날아온 첫 번째 호그와트 입학 통지서 봉투의 글씨는 무슨 색 잉크로 쓰여 있었나요?', c: ['진한 보라색', '에메랄드빛 초록색', '반짝이는 금색', '새빨간색'], a: 1 },
        { q: '첫 번째 입학 편지 봉투에 적혀 있던 해리의 구체적인 위치는 어디였나요?', c: ['다락방 창가 침대', '계단 밑 벽장', '거실 소파 옆', '2층 작은 방'], a: 1 },
        { q: '두 번째 편지를 피하려던 버넌 이모부는 해리의 방을 어디로 옮겨 주었나요?', c: ['두들리의 두 번째 침실(장난감 방)', '정원 창고', '지하실', '안방'], a: 0 },
        { q: '입학 편지가 집 안으로 계속 들어오는 것을 막기 위해 버넌 이모부가 못질로 막은 곳은?', c: ['현관 우편함 구멍과 문 틈', '부엌 냉장고 문', '지하실 계단', '대문 초인종'], a: 0 },
        { q: '버넌 이모부가 우편물을 피해 가족과 해리를 데리고 처음 하룻밤을 묵은 곳은 어디인가요?', c: ['레일뷰 호텔', '리키 콜드런', '호그스헤드 여관', '스멜팅스 기숙사'], a: 0 },
        { q: '일요일에 수십 통의 편지가 날아든 곳은 현관문, 우유병 틈, 그리고 어디였나요?', c: ['벽난로 굴뚝', '세탁기 안', '자동차 트렁크', '정원 분수대'], a: 0 },
        { q: '폭풍우 치는 밤, 버넌 이모부가 편지를 피해 마지막으로 데려간 장소는 어디인가요?', c: ['깊은 숲속 통나무집', '바다 한가운데 거대한 바위 위 낡은 오두막', '눈 덮인 산꼭대기', '버려진 등대 지하실'], a: 1 },
        { q: '바위섬 오두막에 들어가며 버넌 이모부가 두들리에게 주기 위해 들고 간 물건이 아닌 것은?', c: ['라이플 소총이 담긴 긴 꾸러미', '포테이토칩 한 봉지', '바나나 네 개', '호박 파이 한 상자'], a: 3 },
        { q: '해리가 먼지 쌓인 오두막 바닥에 손가락으로 시계를 그리며 기다린 것은 무엇이었나요?', c: ['자신의 11번째 생일 자정', '아침 해가 뜨는 시간', '기차가 도착하는 시각', '편지가 멈추는 날'], a: 0 },
        { q: '자정이 되자 "쿵! 쾅!" 하며 오두막 문을 부수고 들어온 인물은 누구인가요?', c: ['알버스 덤블도어', '루베우스 해그리드', '아구스 필치', '시리우스 블랙'], a: 1 },
        { q: '해그리드가 구겨진 코트 안주머니에서 꺼내 해리에게 건넨 11번째 생일 선물은 무엇인가요?', c: ['새 빗자루', '초록색 글씨로 생일 축하가 적힌 찌그러진 초콜릿 케이크', '올빼미 새장', '은색 회중시계'], a: 1 },
        { q: '해그리드가 주전자에 소시지를 구우며 화를 내다가 분홍 우산으로 두들리에게 건 마법은 무엇인가요?', c: ['코가 길어지게 함', '엉덩이에 꼬불꼬불한 돼지 꼬리가 나게 함', '머리색이 초록색으로 변함', '개구리로 변하게 함'], a: 1 },
        { q: '해그리드의 호그와트 입학 편지에 서명한 교감 선생님의 이름은 무엇인가요?', c: ['미네르바 맥고나걸', '포모나 스프라우트', '필리우스 플리트윅', '호레이스 슬러그혼'], a: 0 },
        { q: '해리가 부모님을 죽이고 자신에게 번개 모양 흉터를 남긴 어둠의 마법사의 이름을 듣게 되는데, 그 이름은 무엇인가요?', c: ['그린델왈드', '볼드모트', '말포이', '벨라트릭스'], a: 1 },
        { q: '오두막에서 잠든 해그리드를 위해 아침 일찍 밖 창문을 두드리며 신문을 배달하고 돈을 받아간 동물은 무엇인가요?', c: ['까마귀', '올빼미', '갈매기', '박쥐'], a: 1 }
      ]
    },
    {
      id: 3,
      badge: '제3시험',
      title: '제3시험 [5~6장]: 다이애건 앨리와 9와 4분의 3 승강장',
      subtitle: '그린고트 은행 금화, 올리밴더 지팡이 가게, 호그와트 급행열차의 만남을 떠올려 보세요.',
      type: 'quiz',
      questions: [
        { q: '해그리드와 해리가 런던의 허름한 선술집인 이곳의 뒷마당을 통해 다이애건 앨리로 들어갔습니다. 선술집 이름은?', c: ['리키 콜드런', '스리 브룸스틱스', '호그스헤드', '마담 푸디풋'], a: 0 },
        { q: '리키 콜드런 뒷마당 벽돌 벽을 열어 다이애건 앨리로 들어가기 위해 해그리드가 두드린 벽돌의 위치는?', c: ['쓰레기통 위 벽돌에서 위로 세 칸, 가로로 두 칸', '문 손잡이 왼쪽 첫 번째 벽돌', '바닥에서 다섯 번째 검은 벽돌', '지붕 아래 가장 큰 붉은 벽돌'], a: 0 },
        { q: '마법사 세계의 돈 계산법 중, 금화 1갈레온은 은화 몇 시클과 같나요?', c: ['10시클', '17시클', '29시클', '50시클'], a: 1 },
        { q: '은화 1시클은 동전(청동화) 몇 크넛과 같나요?', c: ['12크넛', '17크넛', '29크넛', '31크넛'], a: 2 },
        { q: '그린고트 은행에서 해그리드가 덤블도어의 지시로 조그만 더러운 꾸러미를 꺼내온 비밀 금고 번호는?', c: ['687번 금고', '713번 금고', '394번 금고', '998번 금고'], a: 1 },
        { q: '마담 말킨의 교복 가게에서 해리가 처음 만나 불쾌한 대화를 나눈 창백한 얼굴의 소년은 누구인가요?', c: ['네빌 롱바텀', '드레이코 말포이', '시무스 피니간', '딘 토마스'], a: 1 },
        { q: '해그리드가 해리에게 생일 선물로 사준 눈처럼 하얀 올빼미의 이름은 무엇인가요?', c: ['에롤', '헤드위그', '피그위존', '스캐버스'], a: 1 },
        { q: '올리밴더 지팡이 가게에서 마침내 해리를 선택한 지팡이의 나무와 심(재료)은 무엇인가요?', c: ['버드나무와 유니콘 털', '호랑가시나무와 불사조 깃털', '서양물푸레나무와 용의 심장', '떡갈나무와 요정 날개'], a: 1 },
        { q: '해리의 지팡이에 들어간 불사조 깃털은 단 두 개뿐인 깃털 중 하나였습니다. 나머지 하나를 가진 지팡이의 주인은 누구인가요?', c: ['알버스 덤블도어', '볼드모트', '제임스 포터', '미네르바 맥고나걸'], a: 1 },
        { q: '킹스 크로스 역에서 9와 4분의 3 승강장으로 들어가기 위해 위즐리 부인이 해리에게 알려 준 방법은?', c: ['9번과 10번 승강장 사이 벽을 향해 똑바로 달려가기', '역무원에게 암호 말하기', '화장실 거울 속으로 들어가기', '지하 계단 94개를 뛰어오르기'], a: 0 },
        { q: '호그와트 급행열차에서 론 위즐리가 해리에게 자기 형들이 놀린다고 속상해하며 보여준 낡은 애완동물은?', c: ['두꺼비 트레버', '앞니가 빠진 쥐 스캐버스', '검은 고양이 크룩생크', '아기 용 노버트'], a: 1 },
        { q: '기차 안에서 해리가 산 개구리 초콜릿 카드에 처음 나온 위대한 마법사는 누구인가요?', c: ['고드릭 그리핀도르', '알버스 덤블도어', '니콜라스 플라멜', '멀린'], a: 1 },
        { q: '론의 쥐 스캐버스를 노랗게 만드는 마법이 실패한 뒤, 잃어버린 두꺼비를 찾으러 기차 칸에 처음 들어온 소녀는?', c: ['지니 위즐리', '헤르미온느 그레인저', '라벤더 브라운', '초 챙'], a: 1 },
        { q: '기차에서 말포이가 해리에게 친구가 되자며 손을 내밀었을 때 해리가 거절하며 한 말은?', c: ['너는 너무 시끄러워서 싫어', '나는 내가 사귈 친구를 스스로 고를 수 있어', '해그리드가 너를 조심하랬어', '그리핀도르만 친구로 삼을 거야'], a: 1 },
        { q: '호그스미드 역에 내린 1학년 신입생들이 호그와트 성을 향해 갈 때 해그리드의 안내를 받아 탄 것은?', c: ['마법 마차', '검은 호수를 건너는 작은 배들', '날아다니는 양탄자', '움직이는 계단'], a: 1 }
      ]
    },
    {
      id: 4,
      badge: '제4시험',
      title: '제4시험 [7장]: 기숙사 배정 모자와 연회',
      subtitle: '마법 천장이 있는 대연회장과 기숙사 배정 의식의 순간을 떠올려 보세요.',
      type: 'quiz',
      questions: [
        { q: '1학년 신입생들이 연회장에 들어가기 전 대기하던 작은 방에 불쑥 나타나 모두를 놀라게 한 존재들은?', c: ['호그와트 유령들', '거대한 산악 트롤들', '집요정들', '켄타우로스들'], a: 0 },
        { q: '대연회장에 들어섰을 때, 헤르미온느가 《호그와트: 그 역사》에서 읽었다며 설명해 준 천장의 비밀은?', c: ['금과 다이아몬드로 덮여 있다', '바깥 하늘의 날씨를 그대로 비추는 마법이 걸려 있다', '거대한 용 그림이 움직인다', '별자리를 쏘면 점수가 올라간다'], a: 1 },
        { q: '기숙사 배정 모자가 쓰이기 직전, 네 발 달린 의자 위에 놓인 낡은 마법사 모자가 갑자기 무엇을 했나요?', c: ['불을 뿜었다', '찢어진 테두리 입을 벌려 노래를 불렀다', '사라졌다가 다시 나타났다', '학생들의 이름을 외쳤다'], a: 1 },
        { q: '배정 모자가 노래한 그리핀도르 기숙사의 대표적인 덕목은 무엇이었나요?', c: ['재치와 학식', '용기와 대담함, 기사도', '인내와 충성심', '교활함과 야망'], a: 1 },
        { q: '배정 모자가 1학년 중 머리에 닿자마자 1초도 안 되어 곧바로 기숙사를 외친 학생은 누구인가요?', c: ['해리 포터', '드레이코 말포이', '론 위즐리', '네빌 롱바텀'], a: 1 },
        { q: '헤르미온느 그레인저와 네빌 롱바텀이 모두 배정된 기숙사는 어디인가요?', c: ['래번클로', '그리핀도르', '후플푸프', '슬리데린'], a: 1 },
        { q: '해리가 배정 모자를 썼을 때, 모자가 해리에게 처음 제안하며 망설였던 기숙사는 어디인가요?', c: ['래번클로', '슬리데린', '후플푸프', '그리핀도르'], a: 1 },
        { q: '해리가 모자의 제안을 듣고 속으로 간절히 되뇌인 생각은 무엇이었나요?', c: ['"제발 래번클로로 보내 주세요"', '"슬리데린만은 안 돼, 슬리데린만은 안 돼"', '"친구 론과 같은 곳이면 좋겠어요"', '"아무 데나 괜찮아요"'], a: 1 },
        { q: '배정 모자가 해리의 결심을 듣고 큰 소리로 외친 최종 기숙사는?', c: ['그리핀도르!', '후플푸프!', '래번클로!', '슬리데린!'], a: 0 },
        { q: '그리핀도르 기숙사의 상주 유령으로, 목이 거의 잘려 대롱대롱 매달려 있는 유령의 별명은?', c: ['피투성이 남작', '목이 달랑달랑한 닉', '뚱뚱한 수도사', '회색 숙녀'], a: 1 },
        { q: '해리가 식사 중에 교사 테이블을 바라보다가, 터번을 쓴 퀴럴 교수 옆에 있던 검은 머리 교수를 보고 느낀 증상은?', c: ['갑자기 잠이 쏟아졌다', '이마의 번개 흉터가 타는 듯이 날카롭게 욱신거렸다', '목소리가 나오지 않았다', '손가락이 차가워졌다'], a: 1 },
        { q: '덤블도어 교장이 연회를 시작하기 전 학생들에게 던진 유쾌하고 엉뚱한 네 단어의 인사는?', c: ['"사랑! 우정! 용기! 마법!"', '"바보! 엉뚱이! 찌꺼기! 꼬집기!"', '"아침! 점심! 저녁! 야식!"', '"호그와트! 최고! 만세! 출발!"'], a: 1 },
        { q: '연회가 끝난 뒤 덤블도어 교장이 끔찍한 죽음을 맞고 싶지 않다면 절대 들어가지 말라고 특별히 경고한 장소는?', c: ['지하 감옥 약품 창고', '3층 오른쪽 복도', '도서관 2층 난간', '천문대 지붕'], a: 1 },
        { q: '덤블도어 교장이 1학년 학생들에게 교내에서 사용을 금지한다고 안내한 것 중 옳은 것은?', c: ['프레드와 조지가 안내한 필치의 금지 마법 장난감 목록', '호박 주스 마시기', '개구리 초콜릿 모으기', '일기 쓰기'], a: 0 },
        { q: '그리핀도르 기숙사 휴게실로 들어가기 위해 뚱뚱한 여인의 초상화 앞에서 말해야 했던 첫 번째 암호는?', c: ['용의 발톱', '카푸트 드라코니스', '레몬 셔벗', '알로호모라'], a: 1 }
      ]
    },
    {
      id: 5,
      badge: '제5시험',
      title: '제5시험 [8~9장]: 스네이프의 수업과 한밤의 결투',
      subtitle: '마법약 지하 감옥, 첫 비행 수업, 트로피룸 결투와 3층 복도의 비밀을 확인하세요.',
      type: 'quiz',
      questions: [
        { q: '스네이프 교수가 첫 마법약 시간에 해리에게 던진 세 가지 질문 중 첫 번째 질문은 "수선화 뿌리 가루를 무엇에 넣으면 생사약이 되는가?"였나요?', c: ['쑥을 우려낸 물', '민들레 즙', '용의 피', '개구리 알'], a: 0 },
        { q: '스네이프 교수의 두 번째 질문에서, 대부분의 독을 해독해 주는 "위석"은 어디에서 나오는 돌인가요?', c: ['용의 심장', '염소의 위', '유니콘의 뿔', '바다거북의 등딱지'], a: 1 },
        { q: '스네이프의 질문에 정답을 알면서도 손을 번쩍 들고 일어나려 했던 학생은 누구인가요?', c: ['론 위즐리', '헤르미온느 그레인저', '네빌 롱바텀', '딘 토마스'], a: 1 },
        { q: '해리가 첫 주 금요일 오후 해그리드의 오두막에 놀러 갔을 때, 《예언자 일보》 신문에서 본 충격적인 기사는?', c: ['퀴디치 월드컵 결과', '해리가 해그리드와 다녀온 날 그린고트 713번 금고가 털렸다', '호그와트 교장이 바뀐다', '새 지팡이가 발명되었다'], a: 1 },
        { q: '후치 부인의 첫 비행 수업에서, 할머니가 네빌에게 물건을 자꾸 잊어버린다고 보내 준 마법 구슬은?', c: ['예언 구슬', '기억 구슬', '투명 구슬', '불꽃 구슬'], a: 1 },
        { q: '비행 수업 중 말포이가 네빌의 기억 구슬을 빼앗아 하늘로 던졌을 때, 해리가 50피트 공중에서 해낸 일은?', c: ['지팡이로 폭파시켰다', '급강하해 맥고나걸 교수 창문 바로 앞에서 잡아냈다', '헤드위그를 불러 물어오게 했다', '바닥 매트 위로 떨어뜨렸다'], a: 1 },
        { q: '해리의 놀라운 비행 실력을 본 맥고나걸 교수가 해리를 데려가 소개한 그리핀도르 퀴디치 팀 주장은?', c: ['올리버 우드', '찰리 위즐리', '안젤리나 존슨', '케이티 벨'], a: 0 },
        { q: '올리버 우드가 해리를 그리핀도르 팀의 어떤 포지션 선수로 반갑게 맞이했나요?', c: ['몰이꾼', '수색꾼', '파수꾼', '추격꾼'], a: 1 },
        { q: '말포이가 해리에게 자정에 마법사 결투를 하자고 약속한 장소는 어디인가요?', c: ['기숙사 휴게실', '트로피 룸(우승컵 진열실)', '온실 3호', '대연회장 뒤뜰'], a: 1 },
        { q: '결투하러 나가는 해리와 론을 막아서다 결국 함께 기숙사 밖으로 쫓아 나오게 된 두 친구는?', c: ['헤르미온느와 네빌', '프레드와 조지', '시무스와 딘', '크레이브와 고일'], a: 0 },
        { q: '트로피 룸에 말포이 대신 나타난 필치와 미세스 노리스를 피해 도망치던 아이들을 괴롭힌 장난꾸러기 유령은?', c: ['피브스', '목이 달랑달랑한 닉', '피투성이 남작', '모우닝 머틀'], a: 0 },
        { q: '필치를 피해 도망친 아이들이 헤르미온느의 어떤 주문으로 잠긴 문을 열고 3층 금지된 복도로 들어갔나요?', c: ['아브라카다브라', '알로호모라', '루모스', '엑스펠리아르무스'], a: 1 },
        { q: '3층 금지된 복도 문 안에서 아이들이 마주친 거대한 괴물의 모습은?', c: ['머리 셋 달린 거대한 개', '날개 달린 사자', '외눈박이 거인', '거대한 거미'], a: 0 },
        { q: '그 거대한 개가 네 발로 꾹 누르고 서 있던 것은 무엇이었나요?', c: ['황금 보물 상자', '바닥에 있는 다락문(비밀 문)', '거대한 은열쇠', '검은 망토'], a: 1 },
        { q: '위기에서 겨우 탈출해 기숙사로 돌아온 뒤, 헤르미온느가 3층 복도의 개 밑에 무엇이 있었는지 깨닫고 해준 말은?', c: ['개가 목걸이를 찾고 있었다', '그 개는 뭔가 중요한 것을 지키고 서 있었어', '그 개는 필치의 애완동물이다', '개가 우리를 따라올 것이다'], a: 1 }
      ]
    },
    {
      id: 6,
      badge: '제6시험',
      title: '제6시험 [10~12장]: 할로윈 트롤, 퀴디치, 에리제드 거울',
      subtitle: '물건을 띄우는 마법, 첫 퀴디치 경기, 크리스마스 투명망토와 소망의 거울을 기억해 보세요.',
      type: 'quiz',
      questions: [
        { q: '어느 날 아침 부엉이 우편으로 해리에게 배달된 최고급 빗자루의 이름은 무엇인가요?', c: ['코멧 260', '님부스 2000', '파이어볼트', '클린스윕 7'], a: 1 },
        { q: '플리트윅 교수의 마법 수업에서 깃털을 공중에 띄우기 위해 연습한 주문과 올바른 발음 강조는?', c: ['윙가르디움 레비오우사 (레비오~사)', '루모스 막시마', '스투페파이', '아씨오'], a: 0 },
        { q: '할로윈 연회 도중 "지하 감옥에 트롤이 나타났습니다!"라고 외치며 쓰러진 교수는 누구인가요?', c: ['퀴럴 교수', '스네이프 교수', '플리트윅 교수', '빈스 교수'], a: 0 },
        { q: '해리와 론이 할로윈 트롤과 싸워야 했던 장소는 어디였나요?', c: ['여자 화장실', '부엌', '트로피 룸', '온실'], a: 0 },
        { q: '론이 거대한 산악 트롤을 물리치기 위해 결정적으로 사용한 마법과 결과는?', c: ['윙가르디움 레비오우사로 트롤의 몽둥이를 들어 올려 트롤 머리 위로 떨어뜨렸다', '불꽃 마법으로 바지를 태웠다', '물 마법으로 미끄러뜨렸다', '투명망토로 씌웠다'], a: 0 },
        { q: '트롤 사건 이후 해리, 론, 헤르미온느의 관계는 어떻게 변했나요?', c: ['더 어색해졌다', '서로의 비밀을 지켜 주며 진정한 단짝 친구가 되었다', '감점 때문에 다투었다', '서로 말을 섞지 않았다'], a: 1 },
        { q: '해리의 첫 퀴디치 경기(그리핀도르 vs 슬리데린)에서 해리의 빗자루가 갑자기 날뛰며 해리를 떨어뜨리려 하자, 헤르미온느는 누구를 범인으로 의심했나요?', c: ['스네이프 교수', '후치 부인', '말포이', '필치'], a: 0 },
        { q: '헤르미온느가 스네이프 교수의 주의를 돌리기 위해 교사석 아래에서 한 행동은?', c: ['파란 불꽃 마법으로 스네이프 망토 자락에 불을 붙였다', '물을 끼얹었다', '비명을 질렀다', '새를 날려 보냈다'], a: 0 },
        { q: '첫 퀴디치 경기에서 해리는 황금 스니치를 결국 어떻게 잡았나요?', c: ['입으로 삼킬 뻔하며 뱉어내어 잡았다', '모자로 덮어 잡았다', '발로 밟아 잡았다', '론이 패스해 주어 잡았다'], a: 0 },
        { q: '해그리드가 말실수로 아이들에게 3층 복도 개 이름과 연결해서 언급한 사람 이름은 무엇인가요?', c: ['니콜라스 플라멜', '고드릭 그리핀도르', '코넬리우스 퍼지', '알래스터 무디'], a: 0 },
        { q: '크리스마스 아침, 해리가 익명의 보낸 이에게 받은 가장 신비로운 선물은 무엇인가요?', c: ['은빛 액체처럼 매끄러운 투명망토', '날아다니는 열쇠', '마법 체스판', '황금 알'], a: 0 },
        { q: '투명망토와 함께 들어 있던 쪽지에는 "네 아버지가 내게 맡겨 두셨다. 요긴하게 쓰거라."라고 적혀 있었는데, 나중에 밝혀진 보낸 이는?', c: ['덤블도어 교장', '해그리드', '론의 아버지', '맥고나걸 교수'], a: 0 },
        { q: '위즐리 부인이 해리에게 크리스마스 선물로 직접 짜서 보내 준 스웨터의 색깔은?', c: ['에메랄드 초록색', '진한 파란색', '노란색', '보라색'], a: 0 },
        { q: '한밤중 금지 구역 도서관에서 도망치다 들어간 빈 교실에서 해리가 발견한 거울의 이름은?', c: ['에리제드(소망)의 거울', '진실의 거울', '시간의 거울', '기억의 거울'], a: 0 },
        { q: '해리가 에리제드 거울 속에서 본 모습은 무엇이었고, 론이 본 모습은 무엇이었나요?', c: ['해리는 부모님과 친척들, 론은 반장이 되어 퀴디치 우승컵을 든 자신', '해리는 금화 산더미, 론은 용', '해리는 볼드모트, 론은 스캐버스', '둘 다 똑같은 모습을 보았다'], a: 0 }
      ]
    },
    {
      id: 7,
      badge: '제7시험',
      title: '제7시험 [13~17장]: 니콜라스 플라멜과 마법사의 돌',
      subtitle: '마법사의 돌의 정체와 7가지 관문, 퀴럴과의 마지막 대결을 떠올려 보세요.',
      type: 'quiz',
      questions: [
        { q: '도서관에서 아무리 찾아도 안 나오던 "니콜라스 플라멜"의 정체를 아이들이 마침내 찾아낸 곳은?', c: ['네빌이 해리에게 준 개구리 초콜릿 덤블도어 카드 뒷면', '스네이프의 책상 서랍', '화장실 거울 뒤', '기차표 뒷면'], a: 0 },
        { q: '니콜라스 플라멜이 만든 "마법사의 돌"이 가진 두 가지 놀라운 능력은 무엇인가요?', c: ['어떤 금속도 순금으로 바꾸고, 영원히 살게 하는 불사약을 만든다', '시간을 되돌리고 날씨를 바꾼다', '동물을 사람으로 바꾼다', '모든 주문을 막아낸다'], a: 0 },
        { q: '해그리드가 오두막에서 몰래 부화시켜 키우다가 찰리 위즐리의 친구들에게 보낸 아기 용의 이름은?', c: ['노버트 (노르웨이 리지백)', '벅빅', '아라고그', '퍽스'], a: 0 },
        { q: '금지된 숲에서 벌칙을 받던 해리가 검은 망토를 쓴 인물이 무엇의 피를 마시고 있는 끔찍한 장면을 보았나요?', c: ['유니콘', '켄타우로스', '사슴', '늑대'], a: 0 },
        { q: '금지된 숲에서 해리를 구해 등에 태워 안전한 곳으로 데려다준 켄타우로스의 이름은?', c: ['피렌체', '로난', '베인', '그롭'], a: 0 },
        { q: '3층 복도의 머리 셋 달린 개 플루피를 잠재우기 위해 해리가 불었던 악기는?', c: ['해그리드가 준 나무 피리', '은색 하프', '바이올린', '작은 북'], a: 0 },
        { q: '다락문 아래로 떨어졌을 때 아이들의 몸을 휘감아 조였던 식물(스프라우트 교수 관문)의 이름과 약점은?', c: ['악마의 덫 · 빛과 불을 싫어함', '만드레이크 · 물이 약점', '버드나무 · 어둠을 좋아함', '아크로맨투라 · 음악에 약함'], a: 0 },
        { q: '플리트윅 교수가 걸어놓은 마법의 방에서 잠긴 문을 열기 위해 해리가 빗자루를 타고 잡아야 했던 것은?', c: ['날개가 한쪽 구겨진 커다란 낡은 은열쇠', '황금 반지', '빛나는 다이아몬드', '작은 개구리'], a: 0 },
        { q: '맥고나걸 교수가 만든 거대한 마법 체스판에서 해리, 헤르미온느가 통과할 수 있도록 스스로를 희생한 친구는?', c: ['백색 나이트 말을 탄 론 위즐리', '네빌 롱바텀', '해그리드', '목이 달랑달랑한 닉'], a: 0 },
        { q: '스네이프 교수가 준비한 마지막 관문(불길 속 통과)에서 헤르미온느가 지팡이가 아닌 무엇으로 풀었나요?', c: ['논리적 추론으로 7개의 물약 병 수수께끼를 풀어냄', '고함 주문', '개구리 초콜릿', '투명망토'], a: 0 },
        { q: '마지막 방의 에리제드 거울 앞에 서 있던 사람은 스네이프가 아니라 누구였나요?', c: ['퀴럴 교수', '말포이', '필치', '후치 부인'], a: 0 },
        { q: '퀴럴 교수가 터번을 풀자 머리 뒤쪽에 붙어 있던 무서운 얼굴은 누구였나요?', c: ['볼드모트', '피터 페티그루', '바티 크라우치', '고블린'], a: 0 },
        { q: '덤블도어가 걸어놓은 마법 때문에, 해리가 거울을 들여다보자 마법사의 돌을 얻게 된 조건은 무엇이었나요?', c: ['돌을 찾고 싶지만 사용(이용)하려는 마음은 없는 사람만 꺼낼 수 있었다', '가장 먼저 주문을 외운 사람만 꺼낼 수 있었다', '금화 100개를 넣어야 나왔다', '볼드모트의 이름을 외쳐야 나왔다'], a: 0 },
        { q: '해리가 퀴럴을 맨손으로 잡았을 때 퀴럴이 고통스러워하며 불탄 까닭을 덤블도어는 무엇이라고 설명했나요?', c: ['해리의 어머니 릴리가 남긴 사랑의 보호 마법', '스네이프의 물약', '덤블도어의 지팡이', '기숙사 배정 모자'], a: 0 },
        { q: '학년말 연회에서 마지막에 네빌 롱바텀에게 10점이 추가되며 역전 우승해 기숙사 우승컵을 차지한 기숙사는?', c: ['그리핀도르', '슬리데린', '래번클로', '후플푸프'], a: 0 }
      ]
    },
    {
      id: 8,
      badge: '제8시험',
      title: '제8시험 [국어 실전]: 해리 포터 극본 구성요소 분류',
      subtitle: '대본의 각 구절을 읽고 [해설], [대사], [지문] 중 알맞은 구성요소를 골라 보세요.',
      type: 'scriptSort',
      questions: [
        { q: '다음 극본의 밑줄 친 부분이 해당하는 구성요소를 고르세요.', excerpt: '[때와 곳] 깊은 밤, 바닷바람이 몰아치는 바위섬의 낡은 오두막 안.', c: ['해설', '대사', '지문'], a: 0 },
        { q: '다음 극본의 구절이 해당하는 구성요소를 고르세요.', excerpt: '해그리드: 해리, 너는 마법사란다.', c: ['해설', '대사', '지문'], a: 1 },
        { q: '다음 극본의 괄호 안 내용이 해당하는 구성요소를 고르세요.', excerpt: '(눈이 동그래지며 한 걸음 뒤로 물러난다.)', c: ['해설', '대사', '지문'], a: 2 },
        { q: '다음 극본의 구절이 해당하는 구성요소를 고르세요.', excerpt: '무대 왼쪽에 거대한 벽돌 벽이 서 있고, 조명이 천천히 밝아진다.', c: ['해설', '대사', '지문'], a: 0 },
        { q: '다음 극본의 구절이 해당하는 구성요소를 고르세요.', excerpt: '론: 어? 혹시 너 진짜 해리 포터야? 이마에 그 흉터 있어?', c: ['해설', '대사', '지문'], a: 1 },
        { q: '다음 극본의 괄호 안 내용이 해당하는 구성요소를 고르세요.', excerpt: '(개구리 초콜릿 상자를 흔들며 신이 난 목소리로)', c: ['해설', '대사', '지문'], a: 2 },
        { q: '다음 극본의 구절이 해당하는 구성요소를 고르세요.', excerpt: '등장인물: 해리, 론, 헤르미온느, 해그리드, 맥고나걸 교수, 배정 모자', c: ['해설', '대사', '지문'], a: 0 },
        { q: '다음 극본의 괄호 안 내용이 해당하는 구성요소를 고르세요.', excerpt: '(고개를 갸웃거리다가 낡은 모자 끝을 만지며 작은 소리로 중얼거린다.)', c: ['해설', '대사', '지문'], a: 2 },
        { q: '다음 극본의 구절이 해당하는 구성요소를 고르세요.', excerpt: '헤르미온느: 윙가르디움 레비오우사가 아니라 레비오~사야! 발음을 정확히 해야지!', c: ['해설', '대사', '지문'], a: 1 },
        { q: '다음 극본의 구절이 해당하는 구성요소를 고르세요.', excerpt: '제2막. 킹스 크로스 역 9와 4분의 3 승강장, 증기 기관차의 기적 소리가 들린다.', c: ['해설', '대사', '지문'], a: 0 },
        { q: '다음 극본의 괄호 안 내용이 해당하는 구성요소를 고르세요.', excerpt: '(깃털 펜을 손에서 내려놓고 두 주먹을 불끈 쥐며)', c: ['해설', '대사', '지문'], a: 2 },
        { q: '다음 극본의 구절이 해당하는 구성요소를 고르세요.', excerpt: '맥고나걸: 조용히 하세요. 호그와트에서는 여러분의 기숙사가 곧 가족이 됩니다.', c: ['해설', '대사', '지문'], a: 1 },
        { q: '다음 극본의 괄호 안 내용이 해당하는 구성요소를 고르세요.', excerpt: '(무대 중앙 체스판 앞에서 망설이는 친구들을 바라보며 결심한 듯 미소 짓는다.)', c: ['해설', '대사', '지문'], a: 2 },
        { q: '다음 극본의 구절이 해당하는 구성요소를 고르세요.', excerpt: '막이 내려오고, 멀리서 호그와트 대연회장의 박수 소리가 크게 울려 퍼진다.', c: ['해설', '대사', '지문'], a: 0 },
        { q: '다음 극본의 구절이 해당하는 구성요소를 고르세요.', excerpt: '덤블도어: 진정한 용기란 적에게 맞서는 것뿐만 아니라 친구에게 맞서는 용기도 뜻한단다.', c: ['해설', '대사', '지문'], a: 1 }
      ]
    }
  ];

  /* ------------------------------------------------------------------------
     3. 상태 관리 (학생 개인 + 공동 공간)
     ------------------------------------------------------------------------ */
  function createDefaultStudent(num) {
    const n = Number(num) || 1;
    return {
      studentId: 'st_num_' + n,
      number: n,
      name: '신입생',
      house: '그리핀도르',
      galleons: 1,
      secretRoomUnlocked: false,
      receiptSubmittedAt: '',
      char: {
        skin: SKIN_TONES[0],
        hairStyle: 'softDandy',
        hairColor: '#221A18',
        eyeShape: 'basic',
        eyeColor: '#1E1918',
        blush: 'soft',
        outfit: 'robe',
        accessory: 'roundGlasses',
        effect: 'none',
        teacherAccessory: ''
      },
      journals: [],
      passedExams: {},
      readingStreak: { current: 0, max: 0 },
      unlockedCosmetics: {},
      inventory: []
    };
  }

  function createDefaultShared() {
    const emptyStage = () => ({
      cast: [
        { role: '해설', actor: '모둠원 1' },
        { role: '해리 포터', actor: '모둠원 2' },
        { role: '론 위즐리', actor: '모둠원 3' },
        { role: '헤르미온느', actor: '모둠원 4' }
      ],
      parts: {
        part1: { label: '제1막 · 도입', topic: '', author: '', body: '', blocks: [], uploaded: false, updatedAt: '' },
        part2: { label: '제2막 · 전개', topic: '', author: '', body: '', blocks: [], uploaded: false, updatedAt: '' },
        part3: { label: '제3막 · 절정', topic: '', author: '', body: '', blocks: [], uploaded: false, updatedAt: '' },
        part4: { label: '제4막 · 결말', topic: '', author: '', body: '', blocks: [], uploaded: false, updatedAt: '' }
      }
    });

    return {
      classSize: 25,
      roster: {}, // key: "번호" 또는 "번호_이름" -> houseName
      studentUnlocks: {}, // key: "번호" -> { prefectSash, goldStarCrown, angelSet, ... }
      submittedReceipts: {}, // key: "번호" -> 최신 제출 영수증
      receiptHistory: {}, // key: "번호_날짜" -> 누적 일자별 제출 영수증
      teacherUpgrades: JSON.parse(JSON.stringify(DEFAULT_TEACHER_UPGRADES)),
      partyRooms: {
        lobby: [],
        '그리핀도르': [],
        '래번클로': [],
        '후플푸프': [],
        '슬리데린': []
      },
      partyChats: {
        lobby: [],
        '그리핀도르': [],
        '래번클로': [],
        '후플푸프': [],
        '슬리데린': []
      },
      partyVisitors: {},
      stages: {
        '그리핀도르': emptyStage(),
        '래번클로': emptyStage(),
        '후플푸프': emptyStage(),
        '슬리데린': emptyStage()
      }
    };
  }

  const appState = {
    loggedIn: false,
    student: createDefaultStudent(1),
    allStudents: {}, // key: "num_{번호}" -> 전체 학생 실시간 캐시 (교사 모드 실시간 반영용)
    shared: createDefaultShared(),
    currentScreen: 'title',
    currentJournalIndex: -1,
    currentJournalId: '',
    partyZone: 'lobby',
    decorateMode: false,
    pendingShopItem: null,
    movingPlacedIndex: null,
    currentStageHouse: '그리핀도르',
    scriptView: 'write',
    activeBlockType: '해설',
    customizeWalk: true,
    examReactionMode: 'idle',
    titleWalk: { x: 0.5, targetX: 0.5, dir: 1 },
    hubWalk: { x: 0.5, targetX: 0.72, dir: 1, pauseUntil: 0 },
    animTick: 0,
    firebaseReady: false,
    firebaseConnected: false,
    dbRef: null,
    dbRoot: null,
    studentListenerNum: null,
    studentListenerRef: null,
    studentListenerCb: null,
    pendingStudentPatches: {},
    lastKnownDateISO: '',
    lastLiveSyncAt: '',
    isDownloading9Up: false,
    teacherUnlocked: false,
    teacherPrintMode: 'date',
    teacherRosterBrush: '그리핀도르',
    paint: {
      pixels: new Array(256).fill(null),
      color: '#FFD166',
      tool: 'pen',
      showGrid: true,
      drawing: false
    }
  };

  /* ------------------------------------------------------------------------
     4. 안전한 로컬/Firebase 저장 및 동기화 (부분 병합 · 재연결 복구 · 초안 보호)
     ------------------------------------------------------------------------ */
  const STORAGE_KEY_PENDING_PATCHES = 'hw_play_rpg_pending_patches_v2';

  function getStudentSlotKey(num) {
    return STORAGE_KEY_STATE + '_num_' + (Number(num) || 1);
  }

  function getJournalDraftKey(num) {
    return STORAGE_KEY_STATE + '_journal_draft_num_' + (Number(num) || 1);
  }

  function loadPendingPatchesLocal() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PENDING_PATCHES);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : {};
    } catch (err) {
      return {};
    }
  }

  function savePendingPatchesLocal() {
    try {
      const keys = Object.keys(appState.pendingStudentPatches || {});
      if (keys.length === 0) {
        localStorage.removeItem(STORAGE_KEY_PENDING_PATCHES);
      } else {
        localStorage.setItem(STORAGE_KEY_PENDING_PATCHES, JSON.stringify(appState.pendingStudentPatches));
      }
    } catch (err) {
      // ignore
    }
  }

  function queuePendingStudentPatch(numKey, patchObj) {
    if (!numKey || !patchObj || typeof patchObj !== 'object') return;
    if (!appState.pendingStudentPatches) appState.pendingStudentPatches = {};
    appState.pendingStudentPatches[numKey] = Object.assign(
      {},
      appState.pendingStudentPatches[numKey] || {},
      patchObj
    );
    savePendingPatchesLocal();
  }

  function flushPendingStudentPatches() {
    if (!appState.firebaseReady || !appState.firebaseConnected || !appState.dbRef) return;
    const pending = appState.pendingStudentPatches || {};
    const keys = Object.keys(pending);
    if (keys.length === 0) return;
    keys.forEach((numKey) => {
      const patch = pending[numKey];
      if (!patch || typeof patch !== 'object' || Object.keys(patch).length === 0) {
        delete pending[numKey];
        savePendingPatchesLocal();
        return;
      }
      const patchCopy = Object.assign({}, patch);
      appState.dbRef.child('students/' + numKey).update(patchCopy).then(() => {
        if (appState.pendingStudentPatches[numKey]) {
          // 전송한 키만 정리 (그 사이 새로 쌓인 키는 보존)
          Object.keys(patchCopy).forEach((k) => {
            if (JSON.stringify(appState.pendingStudentPatches[numKey][k]) === JSON.stringify(patchCopy[k])) {
              delete appState.pendingStudentPatches[numKey][k];
            }
          });
          if (Object.keys(appState.pendingStudentPatches[numKey]).length === 0) {
            delete appState.pendingStudentPatches[numKey];
          }
          savePendingPatchesLocal();
        }
      }).catch(() => {
        // 다음 재연결 시 재시도
      });
    });
  }

  function loadJournalDraft(num) {
    try {
      const raw = localStorage.getItem(getJournalDraftKey(num));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return (parsed && typeof parsed === 'object') ? parsed : null;
    } catch (err) {
      return null;
    }
  }

  function hasMeaningfulDraftContent(draft) {
    if (!draft || typeof draft !== 'object') return false;
    return Boolean(
      (draft.chapter && draft.chapter.length) ||
      (draft.pages && draft.pages.length) ||
      (draft.quote && draft.quote.length) ||
      (draft.personality && draft.personality.length) ||
      (draft.scene && draft.scene.length)
    );
  }

  function saveJournalDraft() {
    try {
      const st = appState.student;
      const num = st.number;
      const idx = appState.currentJournalIndex;
      const isEditing = idx >= 0 && st.journals[idx];
      const draft = {
        mode: isEditing ? 'edit' : 'new',
        journalIndex: isEditing ? idx : -1,
        journalId: isEditing ? (st.journals[idx].id || '') : '',
        date: (document.getElementById('journal-date') || {}).value || getTodayISO(),
        chapter: (document.getElementById('journal-chapter') || {}).value || '',
        pages: (document.getElementById('journal-pages') || {}).value || '',
        quote: (document.getElementById('journal-quote') || {}).value || '',
        personality: (document.getElementById('journal-personality') || {}).value || '',
        scene: (document.getElementById('journal-scene') || {}).value || '',
        savedAt: Date.now()
      };

      if (isEditing) {
        const orig = st.journals[idx];
        const isDirty = (
          draft.date !== (orig.date || '') ||
          draft.chapter !== (orig.chapter || '') ||
          draft.pages !== (orig.pages || '') ||
          draft.quote !== (orig.quote || '') ||
          draft.personality !== (orig.personality || '') ||
          draft.scene !== (orig.scene || '')
        );
        if (isDirty) {
          localStorage.setItem(getJournalDraftKey(num), JSON.stringify(draft));
        } else {
          const existing = loadJournalDraft(num);
          if (existing && existing.mode === 'edit' && existing.journalId === draft.journalId) {
            localStorage.removeItem(getJournalDraftKey(num));
          }
        }
        return;
      }

      if (hasMeaningfulDraftContent(draft)) {
        localStorage.setItem(getJournalDraftKey(num), JSON.stringify(draft));
      } else {
        localStorage.removeItem(getJournalDraftKey(num));
      }
    } catch (err) {
      // ignore storage failure
    }
  }

  function clearJournalDraft(num) {
    try {
      localStorage.removeItem(getJournalDraftKey(num !== undefined ? num : appState.student.number));
    } catch (err) {
      // ignore
    }
  }

  function hasActiveJournalInput() {
    const ids = ['journal-chapter', 'journal-pages', 'journal-quote', 'journal-personality', 'journal-scene'];
    return ids.some((id) => {
      const el = document.getElementById(id);
      return Boolean(el && el.value && el.value.length > 0);
    });
  }

  function isJournalFormFocused() {
    const active = document.activeElement;
    if (!active || !active.id) return false;
    return [
      'journal-date', 'journal-chapter', 'journal-pages',
      'journal-quote', 'journal-personality', 'journal-scene',
      'journal-history-select'
    ].includes(active.id);
  }

  function isJournalFormProtected(num) {
    const targetNum = num !== undefined ? num : appState.student.number;
    const draft = loadJournalDraft(targetNum);
    return Boolean(
      isJournalFormFocused() ||
      hasActiveJournalInput() ||
      hasMeaningfulDraftContent(draft)
    );
  }

  function generateJournalId(studentNum, dateStr, existingList) {
    const dt = (dateStr || getTodayISO()).replace(/[^0-9-]/g, '') || getTodayISO();
    const list = Array.isArray(existingList) ? existingList : [];
    const prefix = `num_${Number(studentNum) || 1}_${dt}_`;
    let seq = 1;
    const used = new Set(list.map((j) => j && j.id).filter(Boolean));
    while (used.has(prefix + seq)) seq += 1;
    return prefix + seq;
  }

  function normalizeJournalsList(rawJournals, rawJournalMap, studentNum) {
    const byId = new Map();
    const order = [];
    const contentToId = new Map();

    const makeContentSig = (item) => [
      (item.date || '').trim(),
      (item.chapter || '').trim(),
      (item.pages || '').trim(),
      (item.quote || '').trim(),
      (item.personality || '').trim(),
      (item.scene || '').trim()
    ].join('||');

    const isNewerOrRicher = (candidate, existing) => {
      const cTs = Number(candidate.updatedAt) || 0;
      const eTs = Number(existing.updatedAt) || 0;
      if (cTs !== eTs) return cTs > eTs;
      const cLen = ((candidate.quote || '') + (candidate.personality || '') + (candidate.scene || '')).length;
      const eLen = ((existing.quote || '') + (existing.personality || '') + (existing.scene || '')).length;
      return cLen > eLen;
    };

    const pushItem = (item) => {
      if (!item || typeof item !== 'object') return;
      const copy = Object.assign({}, item);
      const sig = makeContentSig(copy);
      if (!copy.id) {
        if (sig && contentToId.has(sig)) {
          copy.id = contentToId.get(sig);
        } else {
          copy.id = generateJournalId(studentNum, copy.date, Array.from(byId.values()));
        }
      }
      if (sig && !contentToId.has(sig)) {
        contentToId.set(sig, copy.id);
      }
      if (byId.has(copy.id)) {
        const prev = byId.get(copy.id);
        if (isNewerOrRicher(copy, prev)) {
          byId.set(copy.id, Object.assign({}, prev, copy));
        }
        return;
      }
      byId.set(copy.id, copy);
      order.push(copy.id);
    };

    if (Array.isArray(rawJournals)) {
      rawJournals.forEach(pushItem);
    } else if (rawJournals && typeof rawJournals === 'object') {
      Object.keys(rawJournals).sort((a, b) => Number(a) - Number(b)).forEach((k) => pushItem(rawJournals[k]));
    }
    if (rawJournalMap && typeof rawJournalMap === 'object') {
      Object.keys(rawJournalMap).sort().forEach((k) => pushItem(rawJournalMap[k]));
    }
    return order.map((id) => byId.get(id)).filter(Boolean);
  }

  function pickLatestISODate(a, b) {
    const validA = (typeof a === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(a.trim())) ? a.trim() : '';
    const validB = (typeof b === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.trim())) ? b.trim() : '';
    if (!validA) return validB;
    if (!validB) return validA;
    return validA >= validB ? validA : validB;
  }

  function mergeStudentData(localSt, remoteRaw, num) {
    const n = Math.max(1, Number(num) || 1);
    const localHydrated = localSt ? hydrateLoadedStudent(n, localSt) : createDefaultStudent(n);
    if (!remoteRaw || typeof remoteRaw !== 'object') return localHydrated;

    const remoteHydrated = hydrateLoadedStudent(n, remoteRaw);
    const numKey = 'num_' + n;
    const pending = (appState.pendingStudentPatches && appState.pendingStudentPatches[numKey]) || {};
    const hasPendingKey = (k) => Object.prototype.hasOwnProperty.call(pending, k);

    const merged = Object.assign(createDefaultStudent(n), remoteHydrated);
    merged.number = n;
    merged.studentId = 'st_num_' + n;

    // 1. 독서노트 안전 병합 (원격 + 로컬 누락 없이 ID 기준 병합)
    merged.journals = normalizeJournalsList(
      [...remoteHydrated.journals, ...localHydrated.journals],
      remoteRaw.journalMap,
      n
    );

    // 2. 통과한 시험 합집합 병합 (높은 점수/기록 보존)
    const mergedExams = Object.assign({}, localHydrated.passedExams || {});
    Object.keys(remoteHydrated.passedExams || {}).forEach((k) => {
      const rRec = remoteHydrated.passedExams[k];
      const lRec = mergedExams[k];
      if (!lRec || (Number(rRec && rRec.score) || 0) >= (Number(lRec && lRec.score) || 0)) {
        mergedExams[k] = rRec;
      }
    });
    merged.passedExams = mergedExams;

    // 3. 해금 꾸미기 합집합 병합
    merged.unlockedCosmetics = Object.assign(
      {},
      localHydrated.unlockedCosmetics || {},
      remoteHydrated.unlockedCosmetics || {}
    );

    // 4. 갈레온: 오프라인 대기 패치가 있으면 로컬 우선, 없으면 원격 유효값 우선(로컬 기본값 덮어쓰기 방지)
    if (hasPendingKey('galleons')) {
      merged.galleons = Math.max(0, Number(localHydrated.galleons) || 0);
    } else if (remoteRaw.galleons !== undefined && remoteRaw.galleons !== null && !Number.isNaN(Number(remoteRaw.galleons))) {
      merged.galleons = Math.max(0, Number(remoteRaw.galleons));
    } else {
      merged.galleons = Math.max(0, Number(localHydrated.galleons) || 0);
    }

    // 5. 이름 / 캐릭터: 대기 패치 우선, 원격에 실제 설정값이 있으면 원격 우선
    if (hasPendingKey('name')) {
      merged.name = localHydrated.name;
    } else if ((!remoteRaw.name || remoteRaw.name === '신입생') && localHydrated.name && localHydrated.name !== '신입생') {
      merged.name = localHydrated.name;
    }

    if (hasPendingKey('char')) {
      merged.char = Object.assign(createDefaultStudent(n).char, localHydrated.char || {});
    } else {
      merged.char = Object.assign(createDefaultStudent(n).char, localHydrated.char || {}, remoteHydrated.char || {});
    }

    // 6. 연속 독서 스트릭 보존 (최대 기록 유지)
    const computedStreak = getStudentReadingStreak(merged);
    merged.readingStreak = {
      current: computedStreak.current,
      max: Math.max(
        computedStreak.max,
        Number(localHydrated.readingStreak && localHydrated.readingStreak.max) || 0,
        Number(remoteHydrated.readingStreak && remoteHydrated.readingStreak.max) || 0
      )
    };

    // 7. 영수증 최근 제출 날짜(최신 날짜 유지) & 오늘 기준 비밀의 방 개방 여부
    merged.receiptSubmittedAt = pickLatestISODate(localHydrated.receiptSubmittedAt, remoteHydrated.receiptSubmittedAt);
    merged.secretRoomUnlocked = hasSubmittedReceiptToday(merged);
    merged.updatedAt = Math.max(Number(localHydrated.updatedAt) || 0, Number(remoteRaw.updatedAt) || 0);

    reconcileCosmeticUnlocks(merged);
    return merged;
  }

  function parseISODateUTC(isoStr) {
    if (typeof isoStr !== 'string') return null;
    const m = isoStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return null;
    return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }

function isSchoolDayGap(prevMs, curMs) {
    const diffDays = Math.round((curMs - prevMs) / 86400000);
    if (diffDays === 1) return true;
    const prevDay = new Date(prevMs).getUTCDay();
    if (prevDay === 5 && diffDays <= 3) return true;
    if (prevDay === 6 && diffDays <= 2) return true;
    return false;
  }

  function getStudentReadingStreak(st) {
    const journals = (st && Array.isArray(st.journals)) ? st.journals : [];
    const dateSet = new Set();
    journals.forEach((j) => {
      if (j && j.date && parseISODateUTC(j.date) !== null) {
        dateSet.add(j.date.trim());
      }
    });
    const dates = Array.from(dateSet).sort();
    const prevMax = (st && st.readingStreak && Number(st.readingStreak.max)) || 0;
    if (dates.length === 0) {
      return { current: 0, max: prevMax };
    }
    let maxRun = 1;
    let run = 1;
    for (let i = 1; i < dates.length; i++) {
      const prevMs = parseISODateUTC(dates[i - 1]);
      const curMs = parseISODateUTC(dates[i]);
      if (isSchoolDayGap(prevMs, curMs)) {
        run += 1;
        if (run > maxRun) maxRun = run;
      } else {
        run = 1;
      }
    }
    const todayMs = parseISODateUTC(getTodayISO());
    const lastMs = parseISODateUTC(dates[dates.length - 1]);
    const isStillActive = (todayMs !== null && lastMs !== null) &&
      (todayMs === lastMs || isSchoolDayGap(lastMs, todayMs));
    const currentRun = isStillActive ? run : 0;
    return {
      current: currentRun,
      max: Math.max(prevMax, maxRun)
    };
  }

  function isCosmeticUnlocked(st, item) {
    if (!item || !item.unlockType || item.unlockType === 'free') return true;
    const unlocked = (st && st.unlockedCosmetics) || {};
    if (unlocked[item.id]) return true;
    if (item.unlockType === 'exam') {
      return Boolean(st && st.passedExams && st.passedExams[String(item.examId)]);
    }
    if (item.unlockType === 'streak') {
      const streak = getStudentReadingStreak(st);
      return streak.max >= Number(item.streakDays || 0);
    }
    return false;
  }

  function getCosmeticLockLabel(item, currentStreak) {
    if (!item || !item.unlockType || item.unlockType === 'free') return '기본 해금';
    if (item.unlockType === 'exam') {
      return `제${item.examId}시험 통과 시 해금`;
    }
    if (item.unlockType === 'streak') {
      return `독서일지 ${item.streakDays}일 연속 작성 시 해금 (현재 연속 ${currentStreak || 0}일)`;
    }
    return '잠금';
  }

  function enforceUnlockedCosmetics(st) {
    if (!st || !st.char) return;
    const outfitObj = OUTFIT_STYLES.find((o) => o.id === st.char.outfit);
    if (!outfitObj || !isCosmeticUnlocked(st, outfitObj)) {
      st.char.outfit = 'robe';
    }
    const accObj = ACCESSORIES.find((a) => a.id === st.char.accessory);
    if (!accObj || !isCosmeticUnlocked(st, accObj)) {
      st.char.accessory = 'none';
    }
    const effObj = CHAR_EFFECTS.find((e) => e.id === st.char.effect);
    if (!effObj || !isCosmeticUnlocked(st, effObj)) {
      st.char.effect = 'none';
    }
  }

  function reconcileCosmeticUnlocks(st) {
    if (!st) return [];
    if (!st.passedExams || typeof st.passedExams !== 'object') st.passedExams = {};
    if (!st.unlockedCosmetics || typeof st.unlockedCosmetics !== 'object') st.unlockedCosmetics = {};
    st.readingStreak = getStudentReadingStreak(st);

    const newlyUnlocked = [];
    const allItems = [...OUTFIT_STYLES, ...ACCESSORIES, ...CHAR_EFFECTS];
    allItems.forEach((item) => {
      if (!item.unlockType || item.unlockType === 'free') return;
      if (st.unlockedCosmetics[item.id]) return;
      let earned = false;
      if (item.unlockType === 'exam' && st.passedExams[String(item.examId)]) {
        earned = true;
      } else if (item.unlockType === 'streak' && st.readingStreak.max >= Number(item.streakDays || 0)) {
        earned = true;
      }
      if (earned) {
        st.unlockedCosmetics[item.id] = {
          unlockedAt: getTodayISO(),
          label: item.label
        };
        newlyUnlocked.push(item);
      }
    });
    enforceUnlockedCosmetics(st);
    return newlyUnlocked;
  }

  function hydrateLoadedStudent(num, rawObj) {
    const n = Math.max(1, Number(num) || 1);
    const st = Object.assign(createDefaultStudent(n), rawObj || {});
    st.number = n;
    st.studentId = 'st_num_' + n;
    st.char = Object.assign(createDefaultStudent(n).char, (rawObj && rawObj.char) || {});
    st.journals = normalizeJournalsList(st.journals, st.journalMap, n);
    if (!st.passedExams || typeof st.passedExams !== 'object') st.passedExams = {};
    if (!st.readingStreak || typeof st.readingStreak !== 'object') st.readingStreak = { current: 0, max: 0 };
    if (!st.unlockedCosmetics || typeof st.unlockedCosmetics !== 'object') st.unlockedCosmetics = {};
    if (!Array.isArray(st.inventory)) st.inventory = [];
    reconcileCosmeticUnlocks(st);
    return st;
  }

  function loadAllLocalStudentSlots() {
    try {
      const prefix = STORAGE_KEY_STATE + '_num_';
      Object.keys(localStorage).forEach((k) => {
        if (!k.startsWith(prefix)) return;
        const numPart = Number(k.slice(prefix.length));
        if (!numPart || Number.isNaN(numPart)) return;
        try {
          const parsed = JSON.parse(localStorage.getItem(k));
          if (parsed && typeof parsed === 'object') {
            const numKey = 'num_' + numPart;
            if (!appState.allStudents[numKey]) {
              appState.allStudents[numKey] = hydrateLoadedStudent(numPart, parsed);
            }
          }
        } catch (e) {
          // ignore corrupted slot
        }
      });
    } catch (err) {
      // ignore
    }
  }

  function safeLoadLocal() {
    appState.pendingStudentPatches = loadPendingPatchesLocal();

    try {
      const rawSh = localStorage.getItem(STORAGE_KEY_SHARED);
      if (rawSh) {
        const parsedSh = JSON.parse(rawSh);
        const def = createDefaultShared();
        appState.shared = {
          classSize: Number(parsedSh.classSize) || def.classSize,
          roster: parsedSh.roster || def.roster,
          studentUnlocks: parsedSh.studentUnlocks || def.studentUnlocks,
          submittedReceipts: parsedSh.submittedReceipts || def.submittedReceipts,
          receiptHistory: parsedSh.receiptHistory || def.receiptHistory,
          teacherUpgrades: Array.isArray(parsedSh.teacherUpgrades) ? parsedSh.teacherUpgrades : def.teacherUpgrades,
          partyRooms: Object.assign(def.partyRooms, parsedSh.partyRooms || {}),
          partyChats: Object.assign(def.partyChats, parsedSh.partyChats || {}),
          partyVisitors: parsedSh.partyVisitors || {},
          stages: Object.assign(def.stages, parsedSh.stages || {})
        };
      }
    } catch (err) {
      console.warn('로컬 공동 데이터 불러오기 오류:', err);
    }

    try {
      const rawSt = localStorage.getItem(STORAGE_KEY_STATE);
      if (rawSt) {
        const parsed = JSON.parse(rawSt);
        appState.student = hydrateLoadedStudent(parsed.number || 1, parsed);
        appState.allStudents['num_' + appState.student.number] = appState.student;
      }
    } catch (err) {
      console.warn('로컬 학생 데이터 불러오기 오류:', err);
    }

    loadAllLocalStudentSlots();
  }

  function safeSaveStudentLocal() {
    try {
      const st = appState.student;
      const json = JSON.stringify(st);
      localStorage.setItem(STORAGE_KEY_STATE, json);
      localStorage.setItem(getStudentSlotKey(st.number), json);
      appState.allStudents['num_' + st.number] = st;
    } catch (err) {
      console.warn('로컬 학생 저장 실패:', err);
    }
  }

  function preserveCurrentJournalSelectionAfterMerge() {
    const st = appState.student;
    if (appState.currentJournalId && Array.isArray(st.journals)) {
      const foundIdx = st.journals.findIndex((j) => j && j.id === appState.currentJournalId);
      if (foundIdx >= 0) {
        appState.currentJournalIndex = foundIdx;
        return;
      }
    }
    if (appState.currentJournalIndex >= st.journals.length) {
      appState.currentJournalIndex = st.journals.length - 1;
      appState.currentJournalId = (appState.currentJournalIndex >= 0 && st.journals[appState.currentJournalIndex])
        ? (st.journals[appState.currentJournalIndex].id || '')
        : '';
    }
  }

  function applyRemoteStudentSnapshot(n, remote) {
    if (Number(appState.student.number) !== Number(n)) return;
    if (!remote || typeof remote !== 'object') return;
    const prevJournalCount = (appState.student.journals || []).length;
    const merged = mergeStudentData(appState.student, remote, n);
    appState.student = merged;
    appState.allStudents['num_' + n] = merged;
    preserveCurrentJournalSelectionAfterMerge();
    applyRosterHouseLock();
    reconcileCosmeticUnlocks(appState.student);
    safeSaveStudentLocal();
    // 로컬에만 있던 일지가 원격에 누락된 경우 부분 경로로 안전 보강 (전체 덮어쓰기 금지)
    if (appState.firebaseReady && appState.firebaseConnected && appState.dbRef && merged.journals.length > 0) {
      const remoteNorm = normalizeJournalsList(remote.journals, remote.journalMap, n);
      const remoteIds = new Set(remoteNorm.map((j) => j && j.id).filter(Boolean));
      const missingPatch = {};
      merged.journals.forEach((j, idx) => {
        if (j && j.id && !remoteIds.has(j.id)) {
          missingPatch['journals/' + idx] = j;
          missingPatch['journalMap/' + j.id] = j;
        }
      });
      if (Object.keys(missingPatch).length > 0) {
        missingPatch.number = n;
        missingPatch.studentId = 'st_num_' + n;
        missingPatch.readingStreak = merged.readingStreak;
        missingPatch.unlockedCosmetics = merged.unlockedCosmetics;
        appState.dbRef.child('students/num_' + n).update(missingPatch).catch(() => {});
      }
    }
    if (prevJournalCount !== merged.journals.length || appState.currentScreen !== 'records') {
      refreshAllViewsAfterSync({ preserveForm: true });
    } else {
      refreshAllViewsAfterSync({ preserveForm: true });
    }
  }

  function detachStudentRealtimeListener() {
    try {
      if (appState.studentListenerRef && appState.studentListenerCb) {
        appState.studentListenerRef.off('value', appState.studentListenerCb);
      }
    } catch (err) {
      // ignore
    }
    appState.studentListenerRef = null;
    appState.studentListenerCb = null;
    appState.studentListenerNum = null;
  }

  function attachStudentRealtimeListener(num) {
    const n = Math.max(1, Number(num) || 1);
    if (!appState.firebaseReady || !appState.dbRef) return;
    if (appState.studentListenerNum === n && appState.studentListenerRef) return;
    detachStudentRealtimeListener();

    const ref = appState.dbRef.child('students/num_' + n);
    const cb = (snap) => {
      try {
        const remote = snap.val();
        if (remote && typeof remote === 'object') {
          applyRemoteStudentSnapshot(n, remote);
        }
      } catch (err) {
        console.warn('학생 실시간 수신 처리 오류:', err);
      }
    };
    appState.studentListenerNum = n;
    appState.studentListenerRef = ref;
    appState.studentListenerCb = cb;
    ref.on('value', cb);
  }

  function mergeCurrentStudentFromFirebase(num) {
    const n = Math.max(1, Number(num !== undefined ? num : appState.student.number) || 1);
    if (!appState.firebaseReady || !appState.dbRef) return Promise.resolve();
    return appState.dbRef.child('students/num_' + n).once('value').then((snap) => {
      const remote = snap.val();
      if (remote && typeof remote === 'object') {
        applyRemoteStudentSnapshot(n, remote);
      } else if (Number(appState.student.number) === n) {
        // 원격에 아직 해당 번호 기록이 전혀 없는 경우에만 로컬 초기/보유 데이터를 부분 경로로 안전 등록
        const patch = buildSafeStudentUpdatePatch(appState.student);
        appState.dbRef.child('students/num_' + n).update(patch).catch(() => {});
      }
    }).catch(() => {});
  }

  function switchStudentNumber(newNum) {
    const n = Math.max(1, Number(newNum) || 1);
    // 전환 전 현재 학생의 작성 중 초안과 상태를 안전 저장
    if (appState.currentScreen === 'records' || hasActiveJournalInput()) {
      saveJournalDraft();
    }
    safeSaveStudentLocal();
    try {
      const slotRaw = localStorage.getItem(getStudentSlotKey(n));
      if (slotRaw) {
        appState.student = hydrateLoadedStudent(n, JSON.parse(slotRaw));
      } else if (appState.allStudents['num_' + n]) {
        appState.student = hydrateLoadedStudent(n, appState.allStudents['num_' + n]);
      } else {
        appState.student = createDefaultStudent(n);
      }
    } catch (err) {
      appState.student = createDefaultStudent(n);
    }
    appState.currentJournalIndex = -1;
    appState.currentJournalId = '';
    applyRosterHouseLock();
    reconcileCosmeticUnlocks(appState.student);
    safeSaveStudentLocal();
    loadJournalIntoForm(-1, { forceDraftReload: true });

    // Firebase에서 해당 출석 번호 학생 정보 병합(once) 및 실시간 구독(on) 전환
    try {
      if (appState.firebaseReady && appState.dbRef) {
        attachStudentRealtimeListener(n);
        mergeCurrentStudentFromFirebase(n);
      }
    } catch (err) {
      // ignore
    }
  }

  function safeSaveSharedLocal() {
    try {
      localStorage.setItem(STORAGE_KEY_SHARED, JSON.stringify(appState.shared));
    } catch (err) {
      console.warn('로컬 공동 저장 실패:', err);
    }
  }

  function updateSyncBadge(isOnline) {
    const dot = document.getElementById('sync-status-dot');
    if (dot) {
      if (isOnline) {
        dot.textContent = '실시간 연결됨';
        dot.classList.remove('offline');
        dot.classList.add('online');
      } else {
        dot.textContent = '기기 저장 중';
        dot.classList.remove('online');
        dot.classList.add('offline');
      }
    }
    const teacherPill = document.getElementById('teacher-live-sync-pill');
    if (teacherPill) {
      teacherPill.classList.toggle('offline', !isOnline);
      if (isOnline) {
        teacherPill.textContent = appState.lastLiveSyncAt
          ? `실시간 연동 중 · ${appState.lastLiveSyncAt}`
          : '실시간 연동 중';
      } else {
        teacherPill.textContent = '오프라인 · 기기 저장 중';
      }
    }
  }

  function buildSafeStudentUpdatePatch(st) {
    const patch = {
      studentId: st.studentId,
      number: st.number,
      name: st.name,
      house: st.house,
      galleons: Math.max(0, Number(st.galleons) || 0),
      secretRoomUnlocked: Boolean(hasSubmittedReceiptToday(st)),
      receiptSubmittedAt: st.receiptSubmittedAt || '',
      char: st.char,
      readingStreak: st.readingStreak || { current: 0, max: 0 },
      updatedAt: Date.now()
    };
    (st.journals || []).forEach((j, idx) => {
      if (!j) return;
      patch['journals/' + idx] = j;
      if (j.id) patch['journalMap/' + j.id] = j;
    });
    Object.keys(st.passedExams || {}).forEach((examId) => {
      patch['passedExams/' + examId] = st.passedExams[examId];
    });
    Object.keys(st.unlockedCosmetics || {}).forEach((cosId) => {
      patch['unlockedCosmetics/' + cosId] = st.unlockedCosmetics[cosId];
    });
    return patch;
  }

  function syncStudentToFirebase(options) {
    const opts = options || {};
    appState.student.updatedAt = Date.now();
    safeSaveStudentLocal();
    try {
      const numKey = 'num_' + (Number(appState.student.number) || 1);
      if (opts.forceReplace) {
        // 명시적 학생 초기화 버튼에서만 전체 노드 교체 허용
        if (appState.pendingStudentPatches && appState.pendingStudentPatches[numKey]) {
          delete appState.pendingStudentPatches[numKey];
          savePendingPatchesLocal();
        }
        if (appState.firebaseReady && appState.dbRef) {
          appState.dbRef.child('students/' + numKey).set(appState.student).catch(() => {});
        }
        return;
      }
      const patch = buildSafeStudentUpdatePatch(appState.student);
      syncStudentPathsToFirebase(patch);
    } catch (err) {
      console.warn('Firebase 학생 동기화 생략:', err);
    }
  }

  function syncStudentPathsToFirebase(patchObj) {
    appState.student.updatedAt = Date.now();
    safeSaveStudentLocal();
    try {
      if (!patchObj || typeof patchObj !== 'object') return;
      const numKey = 'num_' + (Number(appState.student.number) || 1);
      const enriched = Object.assign({
        number: appState.student.number,
        studentId: appState.student.studentId,
        updatedAt: appState.student.updatedAt
      }, patchObj);

      if (!appState.firebaseReady || !appState.dbRef) {
        queuePendingStudentPatch(numKey, enriched);
        return;
      }
      if (!appState.firebaseConnected) {
        queuePendingStudentPatch(numKey, enriched);
      }
      appState.dbRef.child('students/' + numKey).update(enriched).catch(() => {
        queuePendingStudentPatch(numKey, enriched);
      });
    } catch (err) {
      console.warn('Firebase 학생 부분 동기화 생략:', err);
    }
  }

  function syncSharedKeyToFirebase(subPath, value) {
    safeSaveSharedLocal();
    try {
      if (!appState.firebaseReady || !appState.dbRef) return;
      appState.dbRef.child('shared/' + subPath).set(value).catch(() => {});
    } catch (err) {
      console.warn('Firebase 공동 동기화 생략:', err);
    }
  }

  function syncPartyVisitorPresence() {
    try {
      const st = appState.student;
      const visitor = {
        studentId: st.studentId,
        number: st.number,
        name: st.name,
        house: st.house,
        char: st.char,
        zone: appState.partyZone,
        x: 0.22 + ((st.number % 6) * 0.11),
        y: 0.62 + ((st.number % 3) * 0.1),
        updatedAt: Date.now()
      };
      appState.shared.partyVisitors[st.studentId] = visitor;
      safeSaveSharedLocal();
      if (appState.firebaseReady && appState.dbRef) {
        appState.dbRef.child('shared/partyVisitors/' + st.studentId).set(visitor).catch(() => {});
      }
    } catch (err) {
      console.warn('비밀의 방 방문자 동기화 생략:', err);
    }
  }

  function applySharedSnapshot(val) {
    if (!val || typeof val !== 'object') return;
    const def = createDefaultShared();
    if (val.classSize) appState.shared.classSize = Number(val.classSize) || 25;
    appState.shared.roster = val.roster || {};
    if (val.studentUnlocks) appState.shared.studentUnlocks = val.studentUnlocks;
    appState.shared.submittedReceipts = val.submittedReceipts || {};
    appState.shared.receiptHistory = val.receiptHistory || {};
    if (Array.isArray(val.teacherUpgrades)) appState.shared.teacherUpgrades = val.teacherUpgrades;
    if (val.partyRooms && typeof val.partyRooms === 'object') {
      const normRooms = Object.assign({}, def.partyRooms);
      Object.keys(val.partyRooms).forEach((z) => {
        const rv = val.partyRooms[z];
        normRooms[z] = Array.isArray(rv) ? rv : (rv && typeof rv === 'object' ? Object.values(rv) : []);
      });
      appState.shared.partyRooms = normRooms;
    }
    if (val.partyChats && typeof val.partyChats === 'object') {
      const normChats = Object.assign({}, def.partyChats);
      Object.keys(val.partyChats).forEach((z) => {
        const cv = val.partyChats[z];
        normChats[z] = Array.isArray(cv) ? cv : (cv && typeof cv === 'object' ? Object.values(cv) : []);
      });
      appState.shared.partyChats = normChats;
    }
    if (val.partyVisitors) appState.shared.partyVisitors = val.partyVisitors;
    if (val.stages) {
      Object.keys(def.stages).forEach((h) => {
        if (val.stages[h]) {
          appState.shared.stages[h] = {
            cast: Array.isArray(val.stages[h].cast) ? val.stages[h].cast : def.stages[h].cast,
            parts: Object.assign(def.stages[h].parts, val.stages[h].parts || {})
          };
        }
      });
    }
    appState.lastLiveSyncAt = getNowTimeLabel();
    safeSaveSharedLocal();
    applyRosterHouseLock();
    refreshAllViewsAfterSync({ preserveForm: true });
  }

  function applyAllStudentsSnapshot(val) {
    const nextMap = {};
    if (val && typeof val === 'object') {
      Object.keys(val).forEach((key) => {
        const raw = val[key];
        if (!raw || typeof raw !== 'object') return;
        const m = key.match(/^num_(\d+)$/);
        const num = Number(raw.number) || (m ? Number(m[1]) : 0);
        if (!num) return;
        nextMap['num_' + num] = hydrateLoadedStudent(num, raw);
      });
    }
    // 로컬 슬롯에만 있는 학생 정보도 누락 없이 보존
    Object.keys(appState.allStudents || {}).forEach((k) => {
      if (!nextMap[k] && appState.allStudents[k]) {
        nextMap[k] = appState.allStudents[k];
      }
    });
    appState.allStudents = nextMap;
    appState.lastLiveSyncAt = getNowTimeLabel();
    updateSyncBadge(appState.firebaseConnected);
    if (appState.teacherUnlocked && isTeacherModalOpen()) {
      renderTeacherReceiptsLiveSection();
    }
  }

  function initFirebaseSafely() {
    try {
      if (typeof firebase === 'undefined' || !firebase.initializeApp) {
        updateSyncBadge(false);
        return;
      }
      if (!firebase.apps || firebase.apps.length === 0) {
        firebase.initializeApp(SHARED_FIREBASE_CONFIG);
      }
      const db = firebase.database();
      appState.dbRoot = db;
      appState.dbRef = db.ref('hogwarts_play_2026');
      appState.firebaseReady = true;

      // 1) Firebase 실제 연결 상태 모니터링 및 재연결 시 자동 병합 복구
      db.ref('.info/connected').on('value', (connSnap) => {
        const isConn = Boolean(connSnap.val());
        appState.firebaseConnected = isConn;
        updateSyncBadge(isConn);
        if (isConn) {
          flushPendingStudentPatches();
          // 재연결/초기 연결 시 최신 공동/학생 상태를 once('value')로 안전 병합
          appState.dbRef.child('shared').once('value').then((s) => {
            if (s.val()) applySharedSnapshot(s.val());
          }).catch(() => {});
          mergeCurrentStudentFromFirebase(appState.student.number);
          attachStudentRealtimeListener(appState.student.number);
          appState.dbRef.child('students').once('value').then((s) => {
            if (s.val()) applyAllStudentsSnapshot(s.val());
          }).catch(() => {});
        }
      });

      // 2) 실시간 공동 공간 전체 수신
      appState.dbRef.child('shared').on('value', (snap) => {
        try {
          const val = snap.val();
          if (!val) return;
          applySharedSnapshot(val);
        } catch (innerErr) {
          console.warn('실시간 수신 처리 오류:', innerErr);
        }
      }, () => {
        appState.firebaseConnected = false;
        updateSyncBadge(false);
      });

      // 3) 영수증 최신 제출 & 날짜별 누적 이력 개별 실시간 구독 (교사 모드·학생 상태 즉시 반영)
      appState.dbRef.child('shared/submittedReceipts').on('value', (snap) => {
        try {
          appState.shared.submittedReceipts = snap.val() || {};
          appState.lastLiveSyncAt = getNowTimeLabel();
          safeSaveSharedLocal();
          applyRosterHouseLock();
          if (appState.currentScreen === 'records') updateRecordsUI({ preserveForm: true });
          if (appState.currentScreen === 'hub') updateHubUI();
          if (appState.teacherUnlocked && isTeacherModalOpen()) {
            renderTeacherReceiptsLiveSection();
          }
          updateSyncBadge(appState.firebaseConnected);
        } catch (err) {
          console.warn('영수증 실시간 수신 오류:', err);
        }
      });

      appState.dbRef.child('shared/receiptHistory').on('value', (snap) => {
        try {
          appState.shared.receiptHistory = snap.val() || {};
          appState.lastLiveSyncAt = getNowTimeLabel();
          safeSaveSharedLocal();
          applyRosterHouseLock();
          if (appState.currentScreen === 'records') updateRecordsUI({ preserveForm: true });
          if (appState.currentScreen === 'hub') updateHubUI();
          if (appState.teacherUnlocked && isTeacherModalOpen()) {
            renderTeacherReceiptsLiveSection();
          }
          updateSyncBadge(appState.firebaseConnected);
        } catch (err) {
          console.warn('영수증 이력 실시간 수신 오류:', err);
        }
      });

      // 4) 전체 학생(students) 경로 실시간 구독 -> 학생이 독서 일지를 완료/수정 즉시 교사 모드 갱신
      appState.dbRef.child('students').on('value', (snap) => {
        try {
          applyAllStudentsSnapshot(snap.val() || {});
        } catch (err) {
          console.warn('전체 학생 실시간 수신 오류:', err);
        }
      });

      // 5) 현재 선택 학생 실시간 구독
      attachStudentRealtimeListener(appState.student.number);
    } catch (err) {
      console.warn('Firebase 초기화 실패(오프라인 모드로 전환):', err);
      appState.firebaseReady = false;
      appState.firebaseConnected = false;
      updateSyncBadge(false);
    }
  }

  function applyRosterHouseLock() {
    try {
      const roster = appState.shared.roster || {};
      const numKey = String(appState.student.number);
      const comboKey = appState.student.number + '_' + (appState.student.name || '').trim();
      const assigned = roster[comboKey] || roster[numKey];
      if (assigned && HOUSES[assigned]) {
        appState.student.house = assigned;
      }
      // 비밀의 방 입장 조건은 오늘 날짜(YYYY-MM-DD) 기준 하루 1회 영수증 제출 여부로 일관되게 판정
      appState.student.secretRoomUnlocked = hasSubmittedReceiptToday(appState.student);
    } catch (err) {
      console.warn('출석부 기숙사 적용 오류:', err);
    }
  }

  /* ------------------------------------------------------------------------
     5. 픽셀 아트 아이콘 & 24x32 고밀도 캐릭터 매트릭스 엔진 + 기숙사 동물 엠블럼
     ------------------------------------------------------------------------ */
  const SVG_ICONS = {
    door: '<svg viewBox="0 0 16 16"><rect x="3" y="1" width="10" height="14" fill="#3A2416"/><rect x="4" y="2" width="8" height="12" fill="#8C5223"/><rect x="5" y="3" width="6" height="4" fill="#A66530"/><rect x="5" y="8" width="6" height="5" fill="#703E16"/><rect x="10" y="7" width="1" height="2" fill="#FBE082"/></svg>',
    quill: '<svg viewBox="0 0 16 16"><rect x="11" y="1" width="3" height="2" fill="#FFF7DF"/><rect x="9" y="3" width="4" height="2" fill="#F6EBD3"/><rect x="7" y="5" width="4" height="3" fill="#E6CFA2"/><rect x="5" y="8" width="4" height="3" fill="#B8763E"/><rect x="3" y="11" width="3" height="2" fill="#3A2416"/><rect x="2" y="13" width="2" height="2" fill="#1F2C52"/></svg>',
    galleon: '<svg viewBox="0 0 16 16"><rect x="5" y="2" width="6" height="12" fill="#3A2416"/><rect x="3" y="4" width="10" height="8" fill="#3A2416"/><rect x="5" y="3" width="6" height="10" fill="#E7B13C"/><rect x="4" y="5" width="8" height="6" fill="#E7B13C"/><rect x="6" y="4" width="4" height="8" fill="#FBE082"/><rect x="7" y="5" width="2" height="6" fill="#C98A1A"/></svg>',
    candle: '<svg viewBox="0 0 16 16"><rect x="7" y="1" width="2" height="3" fill="#FFE875"/><rect x="6" y="2" width="1" height="2" fill="#FF9838"/><rect x="6" y="5" width="4" height="7" fill="#FAF0D7"/><rect x="5" y="12" width="6" height="2" fill="#B8763E"/><rect x="4" y="14" width="8" height="1" fill="#3A2416"/></svg>',
    key: '<svg viewBox="0 0 16 16"><rect x="2" y="5" width="5" height="5" fill="#FBE082"/><rect x="3" y="6" width="3" height="3" fill="#3A2416"/><rect x="7" y="7" width="7" height="2" fill="#E7B13C"/><rect x="11" y="9" width="1" height="2" fill="#E7B13C"/><rect x="13" y="9" width="1" height="3" fill="#E7B13C"/></svg>',
    castle: '<svg viewBox="0 0 16 16"><rect x="2" y="4" width="3" height="10" fill="#5D688A"/><rect x="11" y="4" width="3" height="10" fill="#5D688A"/><rect x="5" y="6" width="6" height="8" fill="#465070"/><rect x="6" y="2" width="4" height="4" fill="#6F7DA6"/><rect x="7" y="1" width="2" height="1" fill="#FBE082"/><rect x="7" y="10" width="2" height="4" fill="#2A1C12"/><rect x="3" y="7" width="1" height="2" fill="#FBE082"/><rect x="12" y="7" width="1" height="2" fill="#FBE082"/></svg>',
    dice: '<svg viewBox="0 0 16 16"><rect x="2" y="2" width="12" height="12" fill="#3A2416"/><rect x="3" y="3" width="10" height="10" fill="#FFF9EB"/><rect x="5" y="5" width="2" height="2" fill="#3A2416"/><rect x="9" y="5" width="2" height="2" fill="#3A2416"/><rect x="7" y="7" width="2" height="2" fill="#3A2416"/><rect x="5" y="9" width="2" height="2" fill="#3A2416"/><rect x="9" y="9" width="2" height="2" fill="#3A2416"/></svg>',
    lock: '<svg viewBox="0 0 16 16"><rect x="5" y="2" width="6" height="5" fill="#5B616E"/><rect x="6" y="3" width="4" height="4" fill="#EAD4A6"/><rect x="3" y="7" width="10" height="7" fill="#3A2416"/><rect x="4" y="8" width="8" height="5" fill="#D49A2A"/><rect x="7" y="9" width="2" height="3" fill="#3A2416"/></svg>',
    envelope: '<svg viewBox="0 0 16 16"><rect x="2" y="4" width="12" height="8" fill="#3A2416"/><rect x="3" y="5" width="10" height="6" fill="#FAF0D7"/><rect x="4" y="6" width="2" height="1" fill="#C9A875"/><rect x="10" y="6" width="2" height="1" fill="#C9A875"/><rect x="7" y="7" width="2" height="2" fill="#B52B2B"/></svg>',
    book: '<svg viewBox="0 0 16 16"><rect x="2" y="3" width="12" height="10" fill="#3A2416"/><rect x="3" y="4" width="4" height="8" fill="#FAF0D7"/><rect x="9" y="4" width="4" height="8" fill="#FAF0D7"/><rect x="7" y="4" width="2" height="8" fill="#8C5223"/></svg>'
  };

  function hydratePixelIcons() {
    document.querySelectorAll('.px-icon[data-icon]').forEach((el) => {
      const name = el.getAttribute('data-icon');
      if (SVG_ICONS[name]) el.innerHTML = SVG_ICONS[name];
    });
  }

  function shadeColor(hex, amt) {
    try {
      let col = hex.replace('#', '');
      if (col.length === 3) col = col.split('').map((c) => c + c).join('');
      const num = parseInt(col, 16);
      const r = Math.min(255, Math.max(0, (num >> 16) + amt));
      const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amt));
      const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amt));
      return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    } catch (e) {
      return hex;
    }
  }

  /**
   * 24x32 치비 16비트 픽셀 캐릭터 렌더러
   * - 레퍼런스 스프라이트 시트 감성: 직각 검은 박스 테두리 대신 부드러운 색상 음영, 둥근 턱·어깨선, 무입(입 없음) 조형
   * - 자연스러운 미간(4px 간격) + 앞머리/뒷머리 볼륨 레이어 + 바닥선 접지 그림자
   */
  function drawPixelCharacter(ctx, charCfg, houseName, originX, originY, pxSize, options) {
    const opts = options || {};
    const pose = opts.pose || 'stand';
    const house = HOUSES[houseName] || HOUSES['그리핀도르'];
    const skin = charCfg.skin || SKIN_TONES[0];
    const skinShadow = shadeColor(skin, -24);
    const skinEdge = shadeColor(skin, -42);
    const hair = charCfg.hairColor || '#221A18';
    const hairDark = shadeColor(hair, -30);
    const hairLight = shadeColor(hair, 28);
    const eyeCol = charCfg.eyeColor || '#1E1918';
    const eyeDeep = shadeColor(eyeCol, -28);
    const eyeShine = shadeColor(eyeCol, 34);
    const robeMain = '#282733';
    const robeShade = '#1D1C26';
    const robeDeep = '#14131B';
    const shirt = '#F7F1E1';

    let yOffset = 0;
    if (pose === 'walk1') yOffset = -1;
    if (pose === 'jump' || pose === 'catchSnitch') yOffset = -2;
    if (pose === 'cry') yOffset = 1;

    const p = (x, y, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(originX + x * pxSize), Math.round(originY + (y + yOffset) * pxSize), Math.ceil(pxSize), Math.ceil(pxSize));
    };
    const rect = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(originX + x * pxSize), Math.round(originY + (y + yOffset) * pxSize), Math.ceil(w * pxSize), Math.ceil(h * pxSize));
    };

    // 바닥 그림자 (발바닥 y=30 기준 지면 접지)
    if (!opts.noShadow) {
      ctx.fillStyle = 'rgba(20, 12, 6, 0.28)';
      ctx.fillRect(Math.round(originX + 6 * pxSize), Math.round(originY + 29.6 * pxSize), Math.ceil(12 * pxSize), Math.ceil(2.1 * pxSize));
    }

    // 0. 천사 날개 뒷날개
    if (charCfg.teacherAccessory === 'angelSet') {
      const wingMain = '#FFFFFF';
      const wingEdge = '#CBE4FF';
      rect(1, 16, 4, 6, wingEdge);
      rect(2, 17, 3, 4, wingMain);
      p(1, 17, wingMain);
      rect(19, 16, 4, 6, wingEdge);
      rect(19, 17, 3, 4, wingMain);
      p(22, 17, wingMain);
    }

    // 1. 뒷머리 볼륨 레이어 (스타일별 실루엣 & 길이 구분)
    rect(7, 2, 10, 2, hairDark);
    rect(5, 4, 14, 7, hairDark);
    if (charCfg.hairStyle === 'longStraight') {
      rect(4, 5, 16, 21, hairDark);
      rect(5, 6, 14, 20, hair);
      rect(5, 26, 4, 1, hairDark); rect(15, 26, 4, 1, hairDark);
      rect(7, 25, 10, 1, hairDark);
      p(4, 24, hair); p(19, 24, hair);
    } else if (charCfg.hairStyle === 'layeredBob') {
      rect(4, 5, 16, 9, hairDark);
      rect(5, 6, 14, 8, hair);
      rect(5, 14, 3, 1, hairDark); rect(16, 14, 3, 1, hairDark);
    } else if (charCfg.hairStyle === 'wavePonytail') {
      rect(17, 6, 3, 4, hairDark);
      rect(18, 7, 3, 5, hair);
      rect(19, 10, 3, 5, hairDark);
      rect(18, 12, 3, 5, hair);
      rect(19, 16, 2, 3, hairDark);
      p(20, 19, hair); p(19, 9, hairLight); p(19, 14, hairLight);
    } else if (charCfg.hairStyle === 'fluffyCurl') {
      // 어깨 아래(y=24)까지 부드럽게 흐르는 S자 물결 파마 뒷머리
      rect(4, 5, 16, 4, hairDark);
      rect(3, 9, 18, 4, hairDark);
      rect(4, 13, 16, 3, hairDark);
      rect(2, 16, 20, 4, hairDark);
      rect(4, 20, 16, 2, hairDark);
      rect(3, 22, 18, 2, hairDark);
      rect(4, 9, 16, 4, hair);
      rect(5, 13, 14, 3, hair);
      rect(3, 16, 18, 4, hair);
      rect(5, 20, 14, 2, hair);
      rect(4, 22, 16, 2, hair);
      rect(5, 24, 4, 1, hairDark); rect(15, 24, 4, 1, hairDark);
    } else if (charCfg.hairStyle === 'twinTails') {
      rect(2, 7, 3, 4, hairDark); rect(1, 10, 3, 6, hairDark); rect(2, 16, 3, 4, hairDark);
      rect(2, 8, 2, 3, hair); rect(2, 11, 2, 5, hair); rect(3, 16, 1, 3, hair);
      p(2, 12, hairLight); p(2, 20, hairDark);
      rect(19, 7, 3, 4, hairDark); rect(20, 10, 3, 6, hairDark); rect(19, 16, 3, 4, hairDark);
      rect(20, 8, 2, 3, hair); rect(20, 11, 2, 5, hair); rect(20, 16, 1, 3, hair);
      p(21, 12, hairLight); p(21, 20, hairDark);
    } else if (charCfg.hairStyle === 'halfUp') {
      rect(4, 5, 16, 18, hairDark);
      rect(5, 6, 14, 16, hair);
      rect(5, 22, 3, 2, hairDark); rect(16, 22, 3, 2, hairDark);
      rect(7, 22, 10, 1, hairDark);
    } else if (charCfg.hairStyle === 'spikyFlip') {
      rect(4, 5, 16, 9, hairDark);
      rect(5, 6, 14, 8, hair);
      rect(3, 12, 2, 2, hairDark); p(2, 13, hairDark);
      rect(19, 12, 2, 2, hairDark); p(21, 13, hairDark);
      p(11, 1, hairDark); p(12, 0, hairDark);
    } else if (charCfg.hairStyle === 'spikyShort') {
      p(5, 3, hairDark); p(8, 1, hairDark); p(11, 1, hairDark); p(15, 1, hairDark); p(18, 3, hairDark);
    }

    // 2. 부드럽게 둥근 얼굴 (직각 검은 외곽선 없음 · 턱선 라운딩 · 입 없음)
    rect(6, 6, 12, 7, skin);
    rect(7, 13, 10, 1, skin);
    rect(8, 14, 8, 1, skinShadow);
    // 둥근 볼 & 턱 명암
    p(6, 12, skinShadow); p(17, 12, skinShadow);
    p(7, 13, skinEdge); p(16, 13, skinEdge);
    // 귀
    p(5, 10, skin); p(5, 11, skinShadow);
    p(18, 10, skin); p(18, 11, skinShadow);
    // 은은한 목 연결부
    rect(10, 15, 4, 1, skinShadow);
    rect(11, 15, 2, 1, skin);

    // 3. 자연스러운 미간(4px 간격)과 귀여운 눈 (입 모양 없는 깔끔한 표정 유지)
    if (pose === 'cry') {
      rect(7, 10, 3, 1, skinEdge);
      rect(14, 10, 3, 1, skinEdge);
      rect(8, 11, 1, 2, '#62B6FF');
      rect(15, 11, 1, 2, '#62B6FF');
    } else if (charCfg.eyeShape === 'smile') {
      const smileDark = shadeColor(eyeCol, -28);
      p(7, 11, smileDark); p(8, 10, eyeCol); p(9, 10, eyeCol); p(10, 11, smileDark);
      p(13, 11, smileDark); p(14, 10, eyeCol); p(15, 10, eyeCol); p(16, 11, smileDark);
      p(8, 11, eyeDeep); p(15, 11, eyeDeep);
    } else if (charCfg.eyeShape === 'big') {
      p(7, 10, '#FFFDF7'); p(7, 11, '#FFFDF7');
      rect(8, 9, 2, 3, eyeCol);
      rect(8, 9, 2, 1, eyeDeep);
      p(8, 9, '#FFFFFF');
      p(9, 11, eyeShine);
      p(16, 10, '#FFFDF7'); p(16, 11, '#FFFDF7');
      rect(14, 9, 2, 3, eyeCol);
      rect(14, 9, 2, 1, eyeDeep);
      p(14, 9, '#FFFFFF');
      p(15, 11, eyeShine);
    } else {
      // 기본 눈: 1px 흰 안광(#FFFFFF)이 또렷한 세로형 픽셀 눈
      rect(8, 9, 2, 3, eyeCol);
      rect(8, 9, 2, 1, eyeDeep);
      p(8, 9, '#FFFFFF');
      p(9, 11, eyeShine);
      rect(14, 9, 2, 3, eyeCol);
      rect(14, 9, 2, 1, eyeDeep);
      p(14, 9, '#FFFFFF');
      p(15, 11, eyeShine);
    }

    // 3-B. 볼 홍조 강도 선택 (없음 / 은은하게 / 발그레)
    const blushLevel = charCfg.blush || 'soft';
    if (pose !== 'cry' && blushLevel !== 'none') {
      if (blushLevel === 'vivid') {
        rect(6, 12, 3, 1, '#F07C88');
        rect(15, 12, 3, 1, '#F07C88');
        rect(7, 13, 2, 1, '#F48B96');
        rect(15, 13, 2, 1, '#F48B96');
      } else {
        rect(7, 12, 2, 1, '#F6AFA8');
        rect(15, 12, 2, 1, '#F6AFA8');
        p(7, 13, '#F8C1BB');
        p(16, 13, '#F8C1BB');
      }
    }

    // (입 모양 없음: 깔끔한 표정 규칙 유지)

    // 4. 둥근 어깨와 의상 스타일 (기본 망토 / 기숙사 니트 조끼 / 퀴디치 비행 망토 / 연말 연극 예복)
    const outfitId = charCfg.outfit || 'robe';
    let sleeveMain = robeMain;
    if (outfitId === 'vest') {
      sleeveMain = '#F4EFE0';
      rect(7, 16, 10, 1, house.primary);
      rect(6, 17, 12, 6, house.primary);
      rect(8, 22, 8, 1, house.secondary);
      rect(9, 16, 6, 1, shirt);
      rect(10, 17, 4, 1, shirt);
      rect(11, 17, 2, 4, shadeColor(house.primary, -22));
      p(11, 19, house.secondary);
      rect(6, 23, 12, 4, '#2A2C3A');
      rect(7, 27, 10, 1, '#1D1E28');
    } else if (outfitId === 'quidditch') {
      sleeveMain = house.primary;
      const qShade = shadeColor(house.primary, -22);
      rect(7, 16, 10, 1, house.primary);
      rect(6, 17, 12, 5, house.primary);
      rect(5, 22, 14, 5, house.primary);
      rect(6, 27, 12, 1, qShade);
      rect(8, 22, 8, 5, qShade);
      rect(6, 20, 12, 2, house.secondary);
      rect(10, 16, 4, 3, '#FAF2DF');
      p(11, 17, '#8C5223'); p(12, 18, '#8C5223');
    } else if (outfitId === 'yuleGala') {
      sleeveMain = '#2C223E';
      rect(7, 16, 10, 1, '#2C223E');
      rect(6, 17, 12, 5, '#2C223E');
      rect(5, 22, 14, 5, '#241B34');
      rect(6, 27, 12, 1, '#E7B13C');
      rect(9, 16, 6, 1, '#FFF9EB');
      rect(10, 17, 4, 4, '#FFF9EB');
      rect(10, 17, 4, 1, house.primary);
      p(11, 17, '#FFE082');
      p(11, 19, '#FFD166'); p(11, 21, '#FFD166');
      rect(8, 17, 1, 9, '#E7B13C');
      rect(15, 17, 1, 9, '#E7B13C');
    } else {
      rect(7, 16, 10, 1, robeMain);
      rect(6, 17, 12, 5, robeMain);
      rect(5, 22, 14, 5, robeMain);
      rect(6, 27, 12, 1, robeDeep);
      rect(8, 17, 8, 9, robeShade);
      // 낮춘 V-칼라 & 기숙사 넥타이
      rect(9, 16, 6, 1, shirt);
      rect(10, 17, 4, 1, shirt);
      rect(11, 17, 2, 5, house.primary);
      p(11, 20, house.secondary);
      p(12, 22, house.secondary);
      rect(14, 19, 2, 2, house.primary);
      p(14, 19, house.secondary);
    }

    // 5. 윗머리 & 풍성하고 깔끔한 풀뱅 앞머리 + 스타일별 옆머리/앞머리 결
    const drawFullBangs = () => {
      rect(5, 5, 14, 3, hair);
      rect(6, 8, 12, 1, hair);
      p(6, 8, hairDark); p(17, 8, hairDark);
      p(11, 8, hairDark); p(12, 8, hairDark);
      p(9, 7, hairLight); p(14, 7, hairLight);
    };

    rect(7, 2, 10, 2, hair);
    rect(6, 3, 12, 3, hair);
    rect(8, 4, 8, 1, hairLight);
    drawFullBangs();

    if (charCfg.hairStyle === 'layeredBob') {
      rect(5, 6, 2, 7, hair);
      rect(17, 6, 2, 7, hair);
      p(5, 13, hairDark); p(6, 13, hair); p(17, 13, hair); p(18, 13, hairDark);
      p(6, 14, hairDark); p(17, 14, hairDark);
    } else if (charCfg.hairStyle === 'softDandy') {
      rect(5, 6, 1, 5, hair); p(5, 11, hairDark);
      rect(18, 6, 1, 5, hair); p(18, 11, hairDark);
      p(9, 8, hairLight); p(14, 8, hairLight);
    } else if (charCfg.hairStyle === 'longStraight') {
      // 긴 생머리: 차분한 롱 실루엣 + 얼굴 옆/앞으로 내려오는 앞머리·옆머리 결
      rect(4, 6, 2, 19, hair);
      rect(18, 6, 2, 19, hair);
      rect(6, 12, 1, 4, hair);
      rect(17, 12, 1, 4, hair);
      rect(5, 15, 2, 7, hair);
      rect(17, 15, 2, 7, hair);
      p(5, 11, hairLight); p(5, 17, hairLight); p(6, 22, hairLight);
      p(18, 11, hairLight); p(18, 17, hairLight); p(17, 22, hairLight);
      p(5, 22, hairDark); p(18, 22, hairDark);
      p(4, 25, hairDark); p(19, 25, hairDark);
    } else if (charCfg.hairStyle === 'spikyShort') {
      p(6, 2, hair); p(9, 1, hair); p(13, 1, hair); p(17, 2, hair);
      p(10, 2, hairLight); p(14, 2, hairLight);
      rect(5, 6, 1, 4, hair); rect(18, 6, 1, 4, hair);
      p(5, 10, hairDark); p(18, 10, hairDark);
    } else if (charCfg.hairStyle === 'wavePonytail') {
      rect(5, 6, 1, 6, hair); rect(18, 6, 1, 6, hair);
      p(5, 12, hairDark); p(18, 12, hairDark);
      rect(17, 5, 2, 2, '#E7B13C');
      p(18, 5, '#FFF59D');
    } else if (charCfg.hairStyle === 'fluffyCurl') {
      // 긴 물결 파마: 어깨 아래까지 이어지는 부드러운 S자 웨이브 결
      p(7, 5, hairLight); p(13, 5, hairLight);
      rect(4, 6, 2, 3, hair);
      rect(3, 9, 2, 4, hair); p(3, 10, hairLight);
      rect(4, 13, 2, 3, hair); p(4, 14, hairDark);
      rect(2, 16, 3, 4, hair); p(3, 17, hairLight); p(2, 18, hairDark);
      rect(4, 20, 2, 2, hair); p(4, 21, hairDark);
      rect(3, 22, 3, 2, hair); p(4, 22, hairLight); p(5, 24, hairDark);
      rect(18, 6, 2, 3, hair);
      rect(19, 9, 2, 4, hair); p(20, 10, hairLight);
      rect(18, 13, 2, 3, hair); p(19, 14, hairDark);
      rect(19, 16, 3, 4, hair); p(20, 17, hairLight); p(21, 18, hairDark);
      rect(18, 20, 2, 2, hair); p(19, 21, hairDark);
      rect(18, 22, 3, 2, hair); p(19, 22, hairLight); p(18, 24, hairDark);
    } else if (charCfg.hairStyle === 'twinTails') {
      rect(5, 6, 1, 6, hair); rect(18, 6, 1, 6, hair);
      rect(3, 7, 2, 2, house.primary); p(4, 7, house.secondary);
      rect(19, 7, 2, 2, house.primary); p(19, 7, house.secondary);
    } else if (charCfg.hairStyle === 'halfUp') {
      rect(5, 7, 1, 7, hair); rect(18, 7, 1, 7, hair);
      rect(4, 13, 2, 8, hair); rect(18, 13, 2, 8, hair);
      p(4, 21, hairDark); p(19, 21, hairDark);
      p(5, 16, hairLight); p(18, 16, hairLight);
      rect(9, 2, 6, 1, house.secondary);
      p(8, 2, house.primary); p(15, 2, house.primary);
    } else if (charCfg.hairStyle === 'spikyFlip') {
      p(11, 1, hair); p(12, 1, hairLight); p(13, 0, hair);
      rect(4, 6, 2, 6, hair); p(3, 12, hair); p(2, 12, hairLight);
      rect(18, 6, 2, 6, hair); p(20, 12, hair); p(21, 12, hairLight);
    }

    // 6. 안경 구분 (둥근 안경 vs 뿔테 안경)
    if (charCfg.accessory === 'roundGlasses') {
      const frame = '#6E5A6A';
      rect(7, 8, 3, 1, frame);
      rect(7, 12, 3, 1, frame);
      rect(6, 9, 1, 3, frame);
      rect(10, 9, 1, 3, frame);
      rect(11, 10, 2, 1, '#9A8496');
      rect(14, 8, 3, 1, frame);
      rect(14, 12, 3, 1, frame);
      rect(13, 9, 1, 3, frame);
      rect(17, 9, 1, 3, frame);
      p(5, 9, frame); p(18, 9, frame);
    } else if (charCfg.accessory === 'hornGlasses') {
      const horn = '#221814';
      const hornAccent = '#784A2C';
      // 굵은 상단 뿔테 + 높은 브릿지 + 각진 상단 모서리
      rect(6, 8, 5, 1, horn);
      p(6, 8, hornAccent); p(9, 8, hornAccent);
      rect(6, 9, 1, 3, horn);
      rect(10, 9, 1, 3, horn);
      rect(7, 12, 3, 1, horn);
      rect(11, 9, 2, 1, horn);
      rect(13, 8, 5, 1, horn);
      p(14, 8, hornAccent); p(17, 8, hornAccent);
      rect(13, 9, 1, 3, horn);
      rect(17, 9, 1, 3, horn);
      rect(14, 12, 3, 1, horn);
      rect(5, 8, 1, 2, horn);
      rect(18, 8, 1, 2, horn);
    }

    // 7. 기본 액세서리 (모자, 헤어핀, 루돌프, 고양이 귀, 강아지 귀, 마법사 목도리)
    if (charCfg.accessory === 'wizardHat' || pose === 'sortingHat') {
      const hatMain = pose === 'sortingHat' ? '#6B482B' : '#3E3056';
      const hatDark = pose === 'sortingHat' ? '#4C311B' : '#2A203C';
      rect(4, 3, 16, 1, hatDark);
      rect(7, 1, 10, 2, hatMain);
      rect(8, -1, 8, 2, hatMain);
      rect(10, -3, 5, 2, shadeColor(hatMain, 14));
      rect(7, 2, 10, 1, pose === 'sortingHat' ? '#362313' : house.secondary);
    } else if (charCfg.accessory === 'hairpin') {
      rect(14, 6, 3, 1, '#FF758F');
      p(16, 5, '#FFE082');
    } else if (charCfg.accessory === 'rudolph') {
      p(7, 2, '#7C4B28'); p(6, 1, '#7C4B28'); p(7, 0, '#7C4B28'); p(5, 0, '#7C4B28');
      p(16, 2, '#7C4B28'); p(17, 1, '#7C4B28'); p(16, 0, '#7C4B28'); p(18, 0, '#7C4B28');
      rect(11, 11, 2, 1, '#E53935');
    } else if (charCfg.accessory === 'catEars') {
      rect(5, 1, 3, 3, hairDark);
      p(6, 0, hairDark); p(6, 2, '#F7A1B5');
      rect(16, 1, 3, 3, hairDark);
      p(17, 0, hairDark); p(17, 2, '#F7A1B5');
    } else if (charCfg.accessory === 'dogEars') {
      rect(3, 6, 3, 6, '#84502B');
      rect(4, 7, 2, 4, '#AA7144');
      rect(18, 6, 3, 6, '#84502B');
      rect(18, 7, 2, 4, '#AA7144');
    } else if (charCfg.accessory === 'wizardScarf') {
      rect(7, 15, 10, 3, house.primary);
      rect(9, 15, 2, 3, house.secondary);
      rect(13, 15, 2, 3, house.secondary);
      rect(13, 18, 3, 5, house.primary);
      rect(13, 19, 3, 1, house.secondary);
      rect(13, 21, 3, 1, house.secondary);
      p(13, 23, house.secondary); p(15, 23, house.secondary);
    }

    // 8. 선생님 특별 해금 액세서리
    if (charCfg.teacherAccessory === 'goldStarCrown') {
      rect(8, 1, 8, 2, '#E7B13C');
      p(8, 0, '#FFE875'); rect(11, -1, 2, 2, '#FFF8CC'); p(15, 0, '#FFE875');
      p(11, 1, '#E53935');
    } else if (charCfg.teacherAccessory === 'angelSet') {
      rect(8, -3, 8, 1, '#FFF8CC');
      p(7, -2, '#FFE066'); p(16, -2, '#FFE066');
      rect(8, -1, 8, 1, '#E7B13C');
    } else if (charCfg.teacherAccessory && charCfg.teacherAccessory.startsWith('custom_')) {
      const upg = (appState.shared.teacherUpgrades || []).find((u) => u.id === charCfg.teacherAccessory);
      if (upg && upg.enabled) {
        if (Array.isArray(upg.pixels) && upg.pixels.length === 256) {
          drawPixelMatrix16(ctx, upg.pixels, originX + 4 * pxSize, originY + (-6 + yOffset) * pxSize, pxSize);
        } else {
          rect(8, 1, 8, 2, upg.color || '#FFD166');
        }
      }
    }

    if (charCfg.teacherAccessory === 'prefectSash') {
      for (let i = 0; i < 8; i++) {
        p(7 + i, 16 + i, house.primary);
        p(8 + i, 16 + i, house.secondary);
      }
      rect(14, 23, 2, 2, '#FFE066');
    }

    // 9. 부드러운 팔 & 20종 포즈 연출 (+ 기본 포즈 손 소품)
    const effectId = charCfg.effect || 'none';
    const hasWand = effectId === 'wand' || effectId === 'wandSparkles';
    const hasBook = effectId === 'book' || effectId === 'bookSparkles';
    const hasSparkles = effectId === 'sparkles' || effectId === 'wandSparkles' || effectId === 'bookSparkles';

    if (pose === 'jump' || pose === 'sortingHat' || pose === 'catchSnitch') {
      rect(4, 13, 2, 5, sleeveMain); p(4, 12, skin);
      rect(18, 13, 2, 5, sleeveMain); p(18, 12, skin);
      if (pose === 'catchSnitch') {
        rect(17, 9, 4, 2, '#FFFDF0');
        rect(18, 10, 3, 3, '#FBE082');
      } else if (pose === 'jump' && hasWand) {
        p(19, 11, '#7A4824'); p(20, 10, '#8C5223'); p(21, 9, '#FFF59D');
      }
    } else if (pose === 'hedwigArm') {
      rect(2, 17, 4, 3, sleeveMain); p(2, 17, skin);
      rect(0, 11, 4, 6, '#FAF7EE');
      p(1, 12, '#E7B13C'); p(3, 12, '#E7B13C');
      p(2, 13, '#D9822B');
      rect(18, 17, 2, 5, sleeveMain); p(18, 22, skin);
    } else if (pose === 'cart934') {
      rect(4, 17, 2, 5, sleeveMain); p(4, 22, skin);
      rect(17, 17, 4, 3, sleeveMain); p(20, 17, skin);
      rect(21, 16, 5, 11, '#8C8C9E');
      rect(20, 19, 6, 4, '#6E4223');
      rect(21, 17, 4, 2, '#E7B13C');
      p(21, 27, '#2A221C'); p(25, 27, '#2A221C');
    } else if (pose === 'chocoFrog') {
      rect(4, 17, 2, 5, sleeveMain); p(4, 22, skin);
      rect(17, 16, 4, 4, sleeveMain); p(19, 15, skin);
      rect(18, 12, 5, 4, '#5B2C6F');
      rect(19, 13, 3, 2, '#FBE082');
    } else if (pose === 'firstBroom') {
      rect(4, 17, 2, 5, sleeveMain); p(4, 22, skin);
      rect(18, 17, 2, 5, sleeveMain); p(18, 22, skin);
      rect(1, 10, 2, 17, '#7D4B24');
      rect(0, 24, 4, 5, '#D49E45');
    } else if (pose === 'leviosaFeather' || pose === 'ollivanderWand' || pose === 'trollLumos' || pose === 'devilsSnare') {
      rect(2, 16, 4, 3, sleeveMain); p(2, 16, skin);
      rect(18, 17, 2, 5, sleeveMain); p(18, 22, skin);
      p(1, 15, '#7A4824'); p(0, 14, '#7A4824');
      if (pose === 'leviosaFeather') {
        rect(-1, 8, 4, 2, '#FFFFFF');
        p(2, 7, '#FFF59D'); p(-1, 11, '#81D4FA');
      } else if (pose === 'trollLumos') {
        rect(-2, 12, 4, 4, '#FFFDE7');
        rect(-1, 13, 2, 2, '#FFE875');
      } else if (pose === 'devilsSnare') {
        rect(-2, 12, 3, 3, '#FF7043');
        p(0, 11, '#FFE875');
      } else {
        p(0, 12, '#FFE875'); p(-2, 14, '#81D4FA'); p(-1, 11, '#FFFFFF');
      }
    } else if (pose === 'cauldronStir') {
      rect(4, 17, 2, 5, sleeveMain); p(4, 22, skin);
      rect(18, 17, 4, 3, sleeveMain); p(21, 17, skin);
      rect(19, 19, 6, 7, '#2D303B');
      rect(20, 18, 4, 2, '#57D47A');
      rect(21, 13, 1, 6, '#8C5223');
    } else if (pose === 'invisCloak') {
      rect(4, 17, 2, 5, sleeveMain);
      rect(18, 17, 2, 5, sleeveMain);
      ctx.fillStyle = 'rgba(130, 210, 255, 0.45)';
      ctx.fillRect(Math.round(originX + 4 * pxSize), Math.round(originY + (17 + yOffset) * pxSize), Math.ceil(16 * pxSize), Math.ceil(11 * pxSize));
      p(7, 20, '#FFFFFF'); p(14, 23, '#FFF59D'); p(11, 25, '#81D4FA');
    } else if (pose === 'erisedMirror') {
      rect(4, 17, 2, 5, sleeveMain); p(4, 22, skin);
      rect(18, 17, 2, 5, sleeveMain); p(18, 22, skin);
      rect(20, 9, 6, 18, '#D4AF37');
      rect(21, 11, 4, 14, '#A7D8F5');
      p(22, 14, '#FFFFFF');
    } else if (pose === 'gringottsKey' || pose === 'wingedKeys') {
      rect(3, 16, 3, 4, sleeveMain); p(3, 15, skin);
      rect(18, 17, 2, 5, sleeveMain); p(18, 22, skin);
      if (pose === 'gringottsKey') {
        rect(1, 12, 3, 2, '#FBE082'); p(2, 14, '#FBE082');
      } else {
        rect(0, 7, 4, 2, '#FFFFFF'); rect(1, 8, 2, 3, '#CFD8DC');
      }
    } else if (pose === 'pumpkinJuice') {
      rect(4, 17, 2, 5, sleeveMain); p(4, 22, skin);
      rect(17, 16, 4, 4, sleeveMain); p(19, 15, skin);
      rect(19, 12, 4, 4, '#FF9E38');
      p(20, 11, '#E7B13C');
    } else if (pose === 'fluffyFlute') {
      rect(2, 14, 4, 4, sleeveMain); p(2, 13, skin);
      rect(18, 17, 2, 5, sleeveMain); p(18, 22, skin);
      rect(1, 12, 8, 2, '#A66E38');
      p(2, 8, '#FFF59D'); p(3, 9, '#FFF59D');
    } else if (pose === 'wizardChess') {
      rect(4, 17, 2, 5, sleeveMain); p(4, 22, skin);
      rect(17, 16, 4, 4, sleeveMain); p(20, 16, skin);
      rect(20, 19, 5, 7, '#CFD8DC');
      rect(21, 17, 3, 2, '#ECEFF1');
    } else if (pose === 'hogwartsLetter' || pose === 'flamelBook') {
      rect(5, 18, 14, 4, sleeveMain);
      if (pose === 'hogwartsLetter') {
        rect(7, 18, 10, 6, '#FAF0D7');
        rect(11, 20, 2, 2, '#B52B2B');
      } else {
        rect(6, 18, 12, 6, '#7A231D');
        rect(8, 19, 8, 4, '#FFF8E6');
      }
      p(6, 20, skin); p(17, 20, skin);
    } else {
      // 기본 / 걷기 포즈 + 손 소품(마법 지팡이 / 마법 책)
      if (hasBook) {
        rect(3, 18, 3, 3, sleeveMain); p(5, 20, skin);
        rect(1, 16, 5, 6, '#7A2E26');
        rect(2, 17, 3, 4, '#FAF0D7');
        p(1, 17, '#FFD166'); p(1, 20, '#FFD166');
        p(3, 18, '#B8860B');
      } else {
        rect(4, 17, 2, 6, sleeveMain); p(4, 23, skin);
      }
      if (hasWand) {
        rect(18, 17, 3, 3, sleeveMain); p(20, 18, skin);
        p(21, 17, '#7A4824'); p(22, 16, '#8C5223'); p(23, 15, '#A66E38');
        p(23, 14, '#FFF59D'); p(24, 15, '#FFD54F');
      } else {
        rect(18, 17, 2, 6, sleeveMain); p(18, 23, skin);
      }
    }

    // 10. 다리 & 구두 (y=28..30 바닥선 접지)
    if (pose === 'cry') {
      rect(7, 28, 3, 2, '#221C1A');
      rect(14, 28, 3, 2, '#221C1A');
    } else if (pose === 'walk1') {
      rect(7, 28, 3, 3, '#332218');
      rect(14, 27, 3, 3, '#332218');
    } else if (pose === 'walk2') {
      rect(7, 27, 3, 3, '#332218');
      rect(14, 28, 3, 3, '#332218');
    } else {
      rect(7, 28, 3, 3, '#332218');
      rect(14, 28, 3, 3, '#332218');
    }

    // 11. 별빛 반짝이 분위기 이펙트
    if (hasSparkles) {
      const tw = Math.floor((appState.animTick || 0) / 14) % 2;
      if (tw === 0) {
        p(1, 4, '#FFE066'); p(1, 3, '#FFFDF0'); p(0, 4, '#FFF59D'); p(2, 4, '#FFF59D'); p(1, 5, '#FFFDF0');
        p(22, 6, '#81D4FA');
        p(1, 14, '#FFF59D');
        p(22, 20, '#FFE066'); p(22, 19, '#FFFDF0'); p(21, 20, '#FFF59D'); p(23, 20, '#FFF59D');
      } else {
        p(1, 4, '#81D4FA');
        p(22, 6, '#FFE066'); p(22, 5, '#FFFDF0'); p(21, 6, '#FFF59D'); p(23, 6, '#FFF59D'); p(22, 7, '#FFFDF0');
        p(1, 14, '#81D4FA'); p(2, 14, '#FFFFFF');
        p(22, 20, '#FFF59D');
      }
      p(4, 1, '#FFF8CC');
    }
  }

  /**
   * 픽셀 호그와트 기숙사별 문장 & 상징 동물 엠블럼 렌더러 (16x16 그리드)
   * - 그리핀도르: 사자 / 래번클로: 독수리 / 후플푸프: 오소리 / 슬리데린: 뱀
   */
  function drawHouseEmblem(ctx, houseName, ox, oy, scale) {
    const s = scale || 3;
    const hInfo = HOUSES[houseName] || HOUSES['그리핀도르'];
    const r = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(ox + x * s), Math.round(oy + y * s), Math.ceil(w * s), Math.ceil(h * s));
    };

    // 방패 외곽 & 테두리
    r(2, 1, 12, 12, '#24150B');
    r(4, 13, 8, 2, '#24150B');
    r(6, 15, 4, 1, '#24150B');
    r(3, 2, 10, 10, hInfo.secondary);
    r(5, 12, 6, 2, hInfo.secondary);
    r(4, 3, 8, 9, hInfo.primary);
    r(6, 12, 4, 1, hInfo.primary);

    if (houseName === '그리핀도르') {
      // 황금 사자 (갈기 + 얼굴 + 수염)
      r(5, 4, 6, 5, '#D9822B');
      r(4, 5, 8, 3, '#D9822B');
      r(6, 5, 4, 4, '#FFE074');
      r(6, 6, 1, 1, '#24150B'); r(9, 6, 1, 1, '#24150B');
      r(7, 7, 2, 1, '#7A2316');
      r(6, 9, 4, 3, '#F6C143');
      r(5, 11, 2, 1, '#FFE074'); r(9, 11, 2, 1, '#FFE074');
    } else if (houseName === '래번클로') {
      // 날개 펼친 청동 독수리
      r(4, 5, 8, 2, '#D8B372');
      r(3, 6, 2, 2, '#B68947'); r(11, 6, 2, 2, '#B68947');
      r(7, 4, 2, 5, '#F6EBD3');
      r(8, 4, 2, 1, '#FFE082'); // 부리
      r(7, 4, 1, 1, '#1B2436');
      r(6, 9, 4, 2, '#D8B372');
      r(7, 11, 2, 2, '#B68947');
    } else if (houseName === '후플푸프') {
      // 흑백 줄무늬 오소리
      r(5, 5, 6, 5, '#1D1A18');
      r(6, 4, 1, 2, '#1D1A18'); r(9, 4, 1, 2, '#1D1A18'); // 귀
      r(6, 5, 1, 4, '#FFF8E6'); r(9, 5, 1, 4, '#FFF8E6'); // 흰 줄무늬
      r(6, 7, 1, 1, '#24150B'); r(9, 7, 1, 1, '#24150B');
      r(7, 8, 2, 1, '#FFF8E6');
      r(6, 10, 4, 2, '#352E28');
    } else {
      // 슬리데린 뱀 (S자 뱀 + 눈 + 혀)
      r(6, 4, 4, 2, '#D7E3E8');
      r(5, 4, 1, 1, '#E53935'); // 혀
      r(7, 4, 1, 1, '#1D4D32'); // 눈
      r(6, 6, 2, 2, '#A7BFC7');
      r(6, 7, 4, 2, '#D7E3E8');
      r(8, 9, 2, 2, '#A7BFC7');
      r(5, 10, 4, 2, '#D7E3E8');
    }
  }

  /**
   * 발과 그림자가 floorY에 정확히 닿도록 중앙 배치하는 24x32 헬퍼
   */
  function drawPixelCharacterOnFloor(ctx, charCfg, houseName, centerX, floorY, pxSize, options) {
    const originX = Math.round(centerX - 12 * pxSize);
    const originY = Math.round(floorY - 31 * pxSize);
    drawPixelCharacter(ctx, charCfg, houseName, originX, originY, pxSize, options);
  }

  /**
   * 선생님 그림판 16x16 픽셀 매트릭스 렌더러
   */
  function drawPixelMatrix16(ctx, pixels, x, y, pixelScale) {
    if (!Array.isArray(pixels)) return;
    const s = pixelScale || 2;
    for (let i = 0; i < 256; i++) {
      const col = pixels[i];
      if (!col) continue;
      const px = i % 16;
      const py = Math.floor(i / 16);
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x + px * s), Math.round(y + py * s), Math.ceil(s), Math.ceil(s));
    }
  }

  /* ------------------------------------------------------------------------
     6. 픽셀 가구/소품/펫 & 필요의 방 입구 문 스프라이트 렌더러
     ------------------------------------------------------------------------ */
  function drawPixelDoor(canvas, type) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // 석조 아치 배경
    ctx.fillStyle = '#333645';
    ctx.fillRect(10, 8, w - 20, h - 12);
    ctx.fillStyle = '#4B5066';
    ctx.fillRect(16, 14, w - 32, h - 18);

    // 나무 문짝
    const doorColors = {
      records: { main: '#8C5223', trim: '#E7B13C', crest: '#2E7D52' },
      exams: { main: '#6D3B1A', trim: '#D64545', crest: '#35589A' },
      scripts: { main: '#7B3424', trim: '#FBE082', crest: '#9B2323' },
      party: { main: '#4A2B5E', trim: '#7EF5B2', crest: '#2E7D52' }
    };
    const pal = doorColors[type] || doorColors.records;

    ctx.fillStyle = '#2A180D';
    ctx.fillRect(24, 22, w - 48, h - 26);
    ctx.fillStyle = pal.main;
    ctx.fillRect(28, 26, w - 56, h - 30);

    // 문 장식 프레임
    ctx.fillStyle = shadeColor(pal.main, -25);
    ctx.fillRect(36, 36, w - 72, 34);
    ctx.fillRect(36, 80, w - 72, 44);

    // 문 중앙 엠블럼 & 황금 손잡이
    ctx.fillStyle = pal.crest;
    ctx.fillRect(w / 2 - 10, 44, 20, 18);
    ctx.fillStyle = pal.trim;
    ctx.fillRect(w / 2 - 6, 48, 12, 10);
    ctx.fillRect(w - 40, 88, 6, 10);

    // 비밀의 방 잠금 시 자물쇠 오버레이 (오늘 날짜 기준 영수증 제출 여부로 판정)
    if (type === 'party' && !isSecretRoomUnlockedToday()) {
      ctx.fillStyle = 'rgba(15, 10, 8, 0.55)';
      ctx.fillRect(28, 26, w - 56, h - 30);
      ctx.fillStyle = '#B8B8C8';
      ctx.fillRect(w / 2 - 10, 68, 20, 12);
      ctx.fillStyle = '#2A180D';
      ctx.fillRect(w / 2 - 6, 72, 12, 8);
      ctx.fillStyle = '#E7B13C';
      ctx.fillRect(w / 2 - 14, 80, 28, 22);
      ctx.fillStyle = '#3A2416';
      ctx.fillRect(w / 2 - 2, 87, 4, 9);
    }

    // 양옆 촛불 불빛
    const glow = Math.sin(appState.animTick * 0.12) > 0 ? '#FFE875' : '#FFAD3B';
    ctx.fillStyle = '#4A2B14';
    ctx.fillRect(6, 54, 8, 22);
    ctx.fillRect(w - 14, 54, 8, 22);
    ctx.fillStyle = glow;
    ctx.fillRect(7, 44, 6, 10);
    ctx.fillRect(w - 13, 44, 6, 10);
  }

  function getPropDimensions(item) {
    const base = BASE_SHOP_ITEMS.find((b) => b.id === item.itemId || b.sprite === item.sprite);
    const upg = (appState.shared.teacherUpgrades || []).find((u) => u.id === item.itemId || u.sprite === item.sprite);
    const w = Number(item.w) || (base && base.w) || (upg && upg.w) || 14;
    const h = Number(item.h) || (base && base.h) || (upg && upg.h) || 14;
    const baseScale = (base && base.scale) || (upg && upg.scale) || 2.0;
    const mult = Number(item.scale) || baseScale;
    return { w, h, scale: mult };
  }

  function drawPixelPropSprite(ctx, spriteId, x, y, scale, customColor, customPixels) {
    if (Array.isArray(customPixels) && customPixels.length === 256) {
      drawPixelMatrix16(ctx, customPixels, x, y, scale || 2);
      return;
    }
    const s = scale || 2;
    const r = (px, py, pw, ph, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x + px * s), Math.round(y + py * s), Math.ceil(pw * s), Math.ceil(ph * s));
    };

    switch (spriteId) {
      case 'fireplace':
        // 24x24 웅장한 벽난로
        r(1, 3, 22, 21, '#4C433F');
        r(2, 4, 20, 20, '#6E625D');
        r(0, 1, 24, 3, '#7C4720');
        r(1, 0, 22, 1, '#A46635');
        r(5, 10, 14, 14, '#18110F');
        r(7, 17, 10, 6, '#FF7629');
        r(9, 14, 6, 7, '#FFE26A');
        r(7, 22, 10, 2, '#3D2212');
        break;
      case 'bookshelf':
        // 20x26 높은 마법 책장
        r(1, 0, 18, 26, '#432511');
        r(2, 1, 16, 24, '#7A4823');
        r(2, 8, 16, 1, '#3A2416'); r(2, 16, 16, 1, '#3A2416'); r(2, 24, 16, 2, '#3A2416');
        r(3, 3, 3, 5, '#B53628'); r(6, 2, 3, 6, '#2E7D52'); r(10, 3, 3, 5, '#3B66A8'); r(14, 4, 3, 4, '#D99E32');
        r(3, 10, 4, 6, '#E7B13C'); r(8, 11, 3, 5, '#8A488C'); r(12, 10, 5, 6, '#B84A39');
        r(4, 18, 3, 6, '#396E7A'); r(9, 19, 6, 5, '#C48A3B');
        break;
      case 'sofa':
        // 32x16 넓고 낮은 호그와트 벨벳 소파 (촛불보다 훨씬 큼)
        r(2, 13, 3, 3, '#3A2416'); r(27, 13, 3, 3, '#3A2416');
        r(1, 4, 30, 10, '#3A2416');
        r(2, 5, 28, 8, customColor || '#9E2A2B');
        r(3, 4, 26, 2, shadeColor(customColor || '#9E2A2B', 18));
        r(3, 9, 26, 4, shadeColor(customColor || '#9E2A2B', 24));
        r(11, 9, 1, 4, '#591617'); r(20, 9, 1, 4, '#591617');
        r(1, 6, 3, 8, shadeColor(customColor || '#9E2A2B', -20));
        r(28, 6, 3, 8, shadeColor(customColor || '#9E2A2B', -20));
        r(5, 6, 4, 3, '#E7B13C');
        break;
      case 'table':
        // 24x15 호박 주스 탁자
        r(1, 6, 22, 3, '#8C5223');
        r(2, 5, 20, 1, '#B3703A');
        r(3, 9, 3, 6, '#5C3419'); r(18, 9, 3, 6, '#5C3419');
        r(6, 2, 4, 4, '#FF9E38'); r(13, 2, 4, 4, '#FF9E38');
        r(7, 1, 1, 1, '#4B7A3B'); r(14, 1, 1, 1, '#4B7A3B');
        r(10, 3, 2, 3, '#E7B13C');
        break;
      case 'tree':
        // 22x28 크리스마스 트리
        r(9, 23, 4, 5, '#5C3419');
        r(2, 18, 18, 5, '#1D522D');
        r(4, 13, 14, 6, '#266B3B');
        r(6, 8, 10, 6, '#2F8248');
        r(8, 4, 6, 5, '#389955');
        r(10, 0, 2, 4, '#FFE066'); r(9, 1, 4, 2, '#FFE066');
        r(5, 20, 2, 2, '#E53935'); r(14, 19, 2, 2, '#FFD24C'); r(9, 15, 2, 2, '#5BB4FF'); r(12, 10, 2, 2, '#FF758F');
        break;
      case 'owl':
        // 11x12 작은 올빼미
        r(3, 2, 5, 8, '#FAF7EE');
        r(2, 4, 7, 4, '#ECE6D5');
        r(4, 4, 1, 1, '#E7B13C'); r(6, 4, 1, 1, '#E7B13C');
        r(5, 5, 1, 1, '#D9822B');
        r(3, 10, 5, 2, '#7D4B24');
        break;
      case 'cat':
        // 11x11 작은 고양이
        r(2, 4, 6, 6, '#2C2836');
        r(2, 2, 2, 2, '#2C2836'); r(6, 2, 2, 2, '#2C2836');
        r(3, 5, 1, 1, '#9DF25D'); r(6, 5, 1, 1, '#9DF25D');
        r(8, 5, 2, 4, '#2C2836');
        break;
      case 'toad':
        // 10x9 작은 두꺼비
        r(1, 3, 8, 5, '#3D7A3B');
        r(2, 2, 2, 1, '#F7D24C'); r(6, 2, 2, 1, '#F7D24C');
        r(3, 5, 4, 2, '#72B36E');
        break;
      case 'broom':
        // 20x10 빗자루
        r(1, 6, 13, 2, '#7D4B24');
        r(13, 4, 6, 5, '#D49E45');
        r(14, 5, 2, 3, '#E7B13C');
        break;
      case 'hat':
        // 12x12 마법 모자
        r(1, 9, 10, 2, '#4E331D');
        r(3, 5, 6, 4, '#614126');
        r(4, 2, 4, 3, '#614126');
        r(3, 8, 6, 1, '#2B1B12');
        break;
      case 'cauldron':
        // 14x14 마법 솥
        r(2, 5, 10, 7, '#2D303B');
        r(3, 4, 8, 2, '#4A4F5E');
        r(4, 3, 6, 2, '#57D47A');
        r(3, 12, 2, 2, '#2D303B'); r(9, 12, 2, 2, '#2D303B');
        break;
      case 'banner':
        // 14x20 벽 깃발
        r(2, 1, 10, 17, customColor || '#9B2323');
        r(1, 0, 12, 2, '#E7B13C');
        r(5, 6, 4, 6, '#FBE082');
        break;
      case 'candle':
        // 10x14 작은 떠다니는 마법 촛불
        r(4, 1, 2, 3, (Math.floor(appState.animTick / 8) % 2 === 0) ? '#FFE875' : '#FFAD3B');
        r(4, 4, 2, 6, '#FAF0D7');
        r(3, 10, 4, 2, '#B8763E');
        r(2, 12, 6, 1, '#3A2416');
        break;
      case 'snitch':
        // 12x10 작은 황금 스니치
        r(0, 4, 3, 2, '#FFFDF0');
        r(9, 4, 3, 2, '#FFFDF0');
        r(3, 3, 6, 5, '#E7B13C');
        r(4, 4, 4, 3, '#FBE082');
        break;
      case 'express':
        // 28x14 호그와트 급행 열차 모형
        r(2, 4, 22, 7, customColor || '#A82626');
        r(17, 2, 5, 9, '#24232A');
        r(5, 1, 3, 3, '#393B47');
        r(4, 0, 4, 1, '#EAEFF5');
        r(18, 4, 3, 3, '#FFE875');
        r(4, 11, 4, 3, '#24150B'); r(11, 11, 4, 3, '#24150B'); r(19, 11, 4, 3, '#24150B');
        break;
      default:
        r(2, 2, 10, 10, '#3A2416');
        r(3, 3, 8, 8, customColor || '#FFD166');
        r(5, 5, 4, 4, '#FFF8DF');
        break;
    }
  }

  /* ------------------------------------------------------------------------
     7. 타이틀 화면, 각 방 상태창, 비밀파티 캔버스 애니메이션 루프
     ------------------------------------------------------------------------ */
  function renderTitleScene() {
    const canvas = document.getElementById('title-bg-canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const targetW = Math.max(320, Math.floor(rect.width / 2));
    const targetH = Math.max(240, Math.floor(rect.height / 2));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const t = appState.animTick;

    // 1. 밤하늘 그라데이션
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.65);
    skyGrad.addColorStop(0, '#070D1F');
    skyGrad.addColorStop(0.55, '#132245');
    skyGrad.addColorStop(1, '#1E355E');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // 반짝이는 도트 별
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 97 + 23) % (w - 10)) + 5;
      const sy = ((i * 53 + 11) % Math.floor(h * 0.45)) + 6;
      const blink = ((t + i * 7) % 40) < 28;
      ctx.fillStyle = blink ? '#FFF6CC' : '#7F94C2';
      ctx.fillRect(sx, sy, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
    }

    // 달빛 & 보름달
    const moonX = Math.floor(w * 0.8);
    const moonY = Math.floor(h * 0.2);
    ctx.fillStyle = 'rgba(255, 244, 196, 0.12)';
    ctx.fillRect(moonX - 24, moonY - 24, 48, 48);
    ctx.fillStyle = '#FFF3BF';
    ctx.fillRect(moonX - 13, moonY - 13, 26, 26);
    ctx.fillStyle = '#F2DC8C';
    ctx.fillRect(moonX - 9, moonY - 7, 6, 5);
    ctx.fillRect(moonX + 3, moonY + 4, 5, 5);

    // 먼 산 실루엣
    ctx.fillStyle = '#111C33';
    for (let mx = 0; mx < w; mx += 28) {
      const mh = 18 + ((mx * 13) % 24);
      ctx.fillRect(mx, Math.floor(h * 0.56) - mh, 32, mh + 20);
    }

    // 호그와트 성 실루엣 (중앙 좌측 언덕 위)
    const cx = Math.floor(w * 0.24);
    const cy = Math.floor(h * 0.54);
    ctx.fillStyle = '#151B2E';
    ctx.fillRect(cx - 50, cy - 28, 100, 32); // 성벽
    ctx.fillRect(cx - 46, cy - 58, 20, 62); // 왼쪽 첨탑
    ctx.fillRect(cx - 12, cy - 72, 24, 76); // 중앙 대첨탑
    ctx.fillRect(cx + 22, cy - 52, 20, 56); // 오른쪽 첨탑
    ctx.fillRect(cx - 6, cy - 86, 12, 16); // 지붕 꼭대기
    ctx.fillRect(cx - 42, cy - 70, 12, 12);
    ctx.fillRect(cx + 26, cy - 64, 12, 12);
    // 성 창문 따뜻한 불빛
    const winPositions = [
      [cx - 40, cy - 46], [cx - 34, cy - 36], [cx - 6, cy - 58], [cx + 2, cy - 44],
      [cx - 8, cy - 22], [cx + 4, cy - 22], [cx + 28, cy - 40], [cx + 32, cy - 24]
    ];
    winPositions.forEach(([wx, wy], idx) => {
      ctx.fillStyle = ((t + idx * 11) % 60 < 50) ? '#FFD966' : '#E09F3E';
      ctx.fillRect(wx, wy, 4, 6);
    });

    // 검은 호수 & 달빛/등불 반사
    const lakeY = Math.floor(h * 0.56);
    const lakeH = Math.floor(h * 0.22);
    ctx.fillStyle = '#0F223D';
    ctx.fillRect(0, lakeY, w, lakeH);

    // 호수 위 달빛 일렁임
    for (let ly = 0; ly < lakeH; ly += 4) {
      const sway = Math.round(Math.sin(t * 0.08 + ly) * 4);
      ctx.fillStyle = 'rgba(255, 240, 178, 0.35)';
      ctx.fillRect(moonX - 10 + sway, lakeY + 4 + ly, 20 - Math.floor(ly * 0.15), 2);
    }

    // 호수 위 등불 배 2척
    for (let b = 0; b < 2; b++) {
      const bx = Math.floor(w * (0.36 + b * 0.22) + Math.sin(t * 0.03 + b) * 6);
      const by = lakeY + 14 + b * 10;
      ctx.fillStyle = '#3B2313';
      ctx.fillRect(bx, by, 16, 4);
      ctx.fillStyle = '#FFE47A';
      ctx.fillRect(bx + 12, by - 4, 3, 4);
      ctx.fillStyle = 'rgba(255, 224, 110, 0.32)';
      ctx.fillRect(bx + 10, by + 5, 7, 3);
    }

    // 호그와트 정원 돌길/잔디 앞마당 (배경)
    const groundY = lakeY + lakeH;
    ctx.fillStyle = '#1B3626';
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = '#274A34';
    ctx.fillRect(0, groundY, w, 4);
    ctx.fillStyle = '#3D3B4A';
    ctx.fillRect(0, groundY + 14, w, 24);
  }

  function renderTitleCharStage() {
    // 로그인 게이트 기숙사 동물 엠블럼
    const loginEmb = document.getElementById('login-house-emblem');
    if (loginEmb && !appState.loggedIn) {
      const ectx = loginEmb.getContext('2d');
      ectx.clearRect(0, 0, loginEmb.width, loginEmb.height);
      drawHouseEmblem(ectx, appState.student.house, 4, 2, 3.5);
    }

    // 타이틀 캐릭터 카드 미니 기숙사 동물 엠블럼
    const titleMiniEmb = document.getElementById('title-house-emblem-mini');
    if (titleMiniEmb && appState.loggedIn) {
      const mctx = titleMiniEmb.getContext('2d');
      mctx.clearRect(0, 0, titleMiniEmb.width, titleMiniEmb.height);
      drawHouseEmblem(mctx, appState.student.house, 0, 0, 2);
    }

    // 로그인 후 배경 상자 없이 자유롭게 걸어다니는 캐릭터 (24x32 비율)
    const canvas = document.getElementById('title-char-walk-canvas');
    if (!canvas || !appState.loggedIn) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const tw = appState.titleWalk;
    const dist = tw.targetX - tw.x;
    if (Math.abs(dist) > 0.01) {
      tw.x += Math.sign(dist) * 0.004;
    } else if (appState.animTick % 160 === 80) {
      tw.targetX = 0.22 + Math.random() * 0.56;
    }

    const walking = Math.abs(tw.targetX - tw.x) > 0.01;
    const pose = walking ? ((Math.floor(appState.animTick / 12) % 2 === 0) ? 'walk1' : 'walk2') : 'stand';
    const cx = Math.round(tw.x * canvas.width);
    drawPixelCharacterOnFloor(ctx, appState.student.char, appState.student.house, cx, 198, 4, { pose });
  }

  function drawPixelSpeechBubble(ctx, centerX, bottomY, text, isThinking) {
    const raw = String(text || '').trim();
    if (!raw) return;
    ctx.save();
    ctx.font = 'bold 11px "Noto Sans KR", sans-serif';
    const maxW = 148;
    const lines = [];
    let cur = '';
    for (let i = 0; i < raw.length; i++) {
      const test = cur + raw[i];
      if (ctx.measureText(test).width > maxW && cur.length > 0) {
        lines.push(cur);
        cur = raw[i];
        if (lines.length >= 2) break;
      } else {
        cur = test;
      }
    }
    if (cur && lines.length < 2) lines.push(cur);
    if (lines.length === 2 && lines[1].length < raw.length - lines[0].length) {
      lines[1] = lines[1].slice(0, -1) + '…';
    }

    let boxW = 48;
    lines.forEach((ln) => {
      boxW = Math.max(boxW, Math.ceil(ctx.measureText(ln).width) + 16);
    });
    const lineH = 14;
    const boxH = lines.length * lineH + 10;
    const bx = Math.max(4, Math.min(ctx.canvas.width - boxW - 4, Math.round(centerX - boxW / 2)));
    const by = Math.max(4, Math.round(bottomY - boxH - 6));

    // 픽셀 말풍선 테두리 & 바탕
    ctx.fillStyle = '#24150B';
    ctx.fillRect(bx - 2, by - 2, boxW + 4, boxH + 4);
    ctx.fillStyle = isThinking ? '#FFF6DB' : '#FFFFFF';
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.fillStyle = '#DFC48D';
    ctx.fillRect(bx, by + boxH - 2, boxW, 2);

    // 아래쪽 말풍선 꼬리
    const tailX = Math.max(bx + 6, Math.min(bx + boxW - 10, Math.round(centerX - 3)));
    ctx.fillStyle = '#24150B';
    ctx.fillRect(tailX - 1, by + boxH + 2, 8, 4);
    ctx.fillRect(tailX + 1, by + boxH + 5, 4, 3);
    ctx.fillStyle = isThinking ? '#FFF6DB' : '#FFFFFF';
    ctx.fillRect(tailX, by + boxH, 6, 4);
    ctx.fillRect(tailX + 2, by + boxH + 4, 2, 2);

    ctx.fillStyle = '#24150B';
    ctx.textAlign = 'center';
    lines.forEach((ln, idx) => {
      ctx.fillText(ln, bx + boxW / 2, by + 14 + idx * lineH);
    });
    ctx.restore();
  }

  function renderHubCorridorScene() {
    const canvas = document.getElementById('hub-corridor-canvas');
    if (!canvas || appState.currentScreen !== 'hub') return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const t = appState.animTick;
    const floorY = h - 22;

    // 1. 필요의 방 앞 고성 복도 벽돌 & 아치 기둥
    ctx.fillStyle = '#242032';
    ctx.fillRect(0, 0, w, floorY);
    ctx.fillStyle = '#322D45';
    for (let bx = 0; bx < w; bx += 36) {
      ctx.fillRect(bx + 2, 8, 30, 14);
      ctx.fillRect(bx + 18, 26, 30, 14);
      ctx.fillRect(bx + 4, 44, 30, 14);
    }

    // 기둥 & 흔들리는 횃불
    [66, 220, 374].forEach((px, i) => {
      ctx.fillStyle = '#191624';
      ctx.fillRect(px - 10, 4, 20, floorY - 4);
      ctx.fillStyle = '#3E3952';
      ctx.fillRect(px - 7, 6, 14, floorY - 6);
      const flameColor = ((Math.floor(t / 7) + i) % 2 === 0) ? '#FFE26A' : '#FF8C32';
      ctx.fillStyle = '#5C3419';
      ctx.fillRect(px - 2, 34, 4, 12);
      ctx.fillStyle = flameColor;
      ctx.fillRect(px - 3, 25, 6, 9);
      ctx.fillStyle = 'rgba(255, 220, 110, 0.16)';
      ctx.fillRect(px - 14, 16, 28, 28);
    });

    // 양탄자 & 복도 석재 바닥
    ctx.fillStyle = '#4C475C';
    ctx.fillRect(0, floorY, w, 22);
    ctx.fillStyle = '#6D232A';
    ctx.fillRect(28, floorY + 4, w - 56, 12);
    ctx.fillStyle = '#E7B13C';
    ctx.fillRect(28, floorY + 4, w - 56, 2);
    ctx.fillRect(28, floorY + 14, w - 56, 2);

    // 2. 좌우로 두리번거리며 걸어다니는 내 캐릭터 (GIF 느낌 루프)
    const hw = appState.hubWalk;
    if (t >= hw.pauseUntil) {
      const dist = hw.targetX - hw.x;
      if (Math.abs(dist) > 0.01) {
        hw.x += Math.sign(dist) * 0.0038;
      } else {
        hw.pauseUntil = t + 75;
        hw.targetX = hw.x > 0.5 ? 0.24 : 0.76;
      }
    }
    const isMoving = t >= hw.pauseUntil && Math.abs(hw.targetX - hw.x) > 0.01;
    const pose = isMoving
      ? ((Math.floor(t / 11) % 2 === 0) ? 'walk1' : 'walk2')
      : 'stand';
    const cx = Math.round(hw.x * w);
    drawPixelCharacterOnFloor(ctx, appState.student.char, appState.student.house, cx, floorY + 2, 2, { pose });

    // 3. 머리 위 말풍선: "필요의 방을 찾는 중..."
    const dots = '.'.repeat((Math.floor(t / 18) % 3) + 1);
    drawPixelSpeechBubble(ctx, cx, floorY - 31 * 2 - 2, `필요의 방을 찾는 중${dots}`, true);
  }

  function renderStatusWindow(canvasId, mode) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const t = appState.animTick;
    const house = HOUSES[appState.student.house] || HOUSES['그리핀도르'];
    const floorY = h - 28;

    // 배경 벽 & 기숙사 컬러 포인트
    ctx.fillStyle = house.wallBg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = shadeColor(house.wallBg, 14);
    for (let bx = 0; bx < w; bx += 32) {
      ctx.fillRect(bx, 10, 28, 18);
      ctx.fillRect(bx + 14, 34, 28, 18);
    }
    // 기숙사 깃발 장식
    ctx.fillStyle = house.primary;
    ctx.fillRect(22, 8, 26, 46);
    ctx.fillStyle = house.secondary;
    ctx.fillRect(22, 8, 26, 5);
    ctx.fillRect(31, 22, 8, 14);

    // 바닥
    ctx.fillStyle = house.floorBg;
    ctx.fillRect(0, floorY, w, 28);
    ctx.fillStyle = '#3A2416';
    ctx.fillRect(0, floorY, w, 3);

    if (mode === 'records') {
      drawPixelPropSprite(ctx, 'bookshelf', 58, floorY - 52, 2);
      ctx.fillStyle = '#5C3419';
      ctx.fillRect(190, floorY - 30, 120, 30);
      ctx.fillStyle = '#8C5223';
      ctx.fillRect(184, floorY - 36, 132, 10);
      ctx.fillStyle = '#FAF0D7';
      ctx.fillRect(226, floorY - 42, 34, 10);
      ctx.fillStyle = '#241812';
      ctx.fillRect(268, floorY - 44, 8, 8);
      const quillBob = Math.round(Math.sin(t * 0.18) * 3);
      ctx.fillStyle = '#FFF4D2';
      ctx.fillRect(245 + quillBob, floorY - 56, 3, 14);
      drawPixelPropSprite(ctx, 'candle', 284, floorY - 56, 1.5);
      drawPixelCharacterOnFloor(ctx, appState.student.char, appState.student.house, 180, floorY, 2, { pose: 'stand' });
    } else if (mode === 'exams') {
      // 실제로 시험지 앞에서 고민하고 깃펜으로 답안을 써 내려가는 움직이는 픽셀 애니메이션
      const cycle = t % 140;
      const isThinking = cycle < 50;
      const isWriting = cycle >= 50 && cycle < 112;
      const isNodding = cycle >= 112;

      let pose = 'stand';
      let extraY = 0;
      if (appState.examReactionMode === 'happy') {
        pose = 'jump';
        extraY = -Math.abs(Math.round(Math.sin(t * 0.25) * 14));
        ctx.fillStyle = '#FFE46B';
        ctx.fillRect(160 + (t % 20), 22, 4, 4);
        ctx.fillRect(256 - (t % 20), 26, 4, 4);
      } else if (appState.examReactionMode === 'cry') {
        pose = 'cry';
      } else if (isNodding) {
        extraY = ((Math.floor(t / 7) % 2) === 0) ? 2 : 0;
      } else if (isWriting) {
        extraY = (Math.floor(t / 10) % 2 === 0) ? 1 : 0;
      }

      // 캐릭터가 책상 뒤에서 시험을 치르는 모습
      drawPixelCharacterOnFloor(ctx, appState.student.char, appState.student.house, 220, floorY + extraY, 2, { pose });

      // 나무 시험 책상
      ctx.fillStyle = '#5C3419';
      ctx.fillRect(156, floorY - 22, 128, 22);
      ctx.fillStyle = '#8C5223';
      ctx.fillRect(150, floorY - 28, 140, 8);

      // 양피지 시험지 + 잉크병
      ctx.fillStyle = '#FFF9EB';
      ctx.fillRect(198, floorY - 33, 44, 10);
      ctx.fillStyle = '#2B1F16';
      ctx.fillRect(252, floorY - 36, 8, 8);
      ctx.fillStyle = '#395A96';
      ctx.fillRect(254, floorY - 34, 4, 2);

      // 시험지 위 먹물 필기 선(쓰기 동작에 맞춰 늘어남)
      ctx.fillStyle = '#3B281B';
      const inkLines = isWriting ? Math.min(4, Math.floor((cycle - 50) / 14) + 1) : (isNodding ? 4 : 1);
      for (let li = 0; li < inkLines; li++) {
        ctx.fillRect(202, floorY - 31 + li * 2, 18 + (li % 2) * 8, 1);
      }

      // 깃펜 움직임 (쓰는 중에는 시험지 위를 오가고, 고민 중에는 턱 아래서 살짝 흔들림)
      if (appState.examReactionMode === 'idle') {
        const qx = isWriting ? Math.round(214 + Math.sin(t * 0.45) * 10) : 236;
        const qy = isWriting ? floorY - 46 + (Math.floor(t / 4) % 2) : floorY - 50 + Math.round(Math.sin(t * 0.14) * 2);
        ctx.fillStyle = '#FFF7DF';
        ctx.fillRect(qx, qy, 3, 14);
        ctx.fillStyle = '#E7B13C';
        ctx.fillRect(qx - 1, qy + 12, 3, 3);

        if (isThinking) {
          drawPixelSpeechBubble(ctx, 276, floorY - 50, '음...?', true);
        } else if (isNodding) {
          drawPixelSpeechBubble(ctx, 276, floorY - 50, '맞았어!', true);
        }
      }
    } else if (mode === 'scripts') {
      ctx.fillStyle = '#7D1919';
      ctx.fillRect(0, 0, 56, floorY);
      ctx.fillRect(w - 56, 0, 56, floorY);
      ctx.fillRect(0, 0, w, 18);
      ctx.fillStyle = '#E7B13C';
      ctx.fillRect(0, 18, w, 4);
      ctx.fillStyle = '#A86E3B';
      ctx.fillRect(56, floorY, w - 112, 28);
      ctx.fillStyle = 'rgba(255, 240, 165, 0.14)';
      ctx.fillRect(170, 22, 100, floorY - 22);
      const stepPose = (Math.floor(t / 24) % 2 === 0) ? 'ollivanderWand' : 'hogwartsLetter';
      drawPixelCharacterOnFloor(ctx, appState.student.char, appState.student.house, 220, floorY, 2, { pose: stepPose });
    }
  }

  function renderCustomizeAndSmallCanvases() {
    const t = appState.animTick;

    // 1. HUD 미니 아바타 & 미니 기숙사 동물 엠블럼
    const hudC = document.getElementById('hud-mini-avatar');
    if (hudC) {
      const ctx = hudC.getContext('2d');
      ctx.clearRect(0, 0, hudC.width, hudC.height);
      drawPixelCharacter(ctx, appState.student.char, appState.student.house, 2, 0, 1.2, { pose: 'stand', noShadow: true });
    }
    const hudEmb = document.getElementById('hud-house-emblem');
    if (hudEmb) {
      const hctx = hudEmb.getContext('2d');
      hctx.clearRect(0, 0, hudEmb.width, hudEmb.height);
      drawHouseEmblem(hctx, appState.student.house, 1, 1, 1);
    }

    // 2. 필요의 방 입구 복도 애니메이션 & 4개의 문
    if (appState.currentScreen === 'hub') {
      renderHubCorridorScene();
      document.querySelectorAll('.door-canvas').forEach((dc) => {
        drawPixelDoor(dc, dc.getAttribute('data-door-type'));
      });
    }

    // 3. 커스터마이징 모달 프리뷰 & 배정 기숙사 동물 엠블럼
    const custModal = document.getElementById('modal-customize');
    if (custModal && !custModal.classList.contains('hidden')) {
      const embC = document.getElementById('customize-house-emblem');
      if (embC) {
        const ectx = embC.getContext('2d');
        ectx.clearRect(0, 0, embC.width, embC.height);
        drawHouseEmblem(ectx, appState.student.house, 8, 6, 6);
      }
      const prevC = document.getElementById('customize-preview-canvas');
      if (prevC) {
        const ctx = prevC.getContext('2d');
        ctx.clearRect(0, 0, prevC.width, prevC.height);
        const pose = appState.customizeWalk
          ? ((Math.floor(t / 12) % 2 === 0) ? 'walk1' : 'walk2')
          : 'stand';
        drawPixelCharacterOnFloor(ctx, appState.student.char, appState.student.house, prevC.width / 2, 164, 4, { pose });
      }
    }

    // 4. 성적표 반응 캔버스
    const repModal = document.getElementById('modal-exam-report');
    if (repModal && !repModal.classList.contains('hidden')) {
      const repC = document.getElementById('report-reaction-canvas');
      if (repC) {
        const ctx = repC.getContext('2d');
        ctx.clearRect(0, 0, repC.width, repC.height);
        ctx.fillStyle = '#D5BC8A';
        ctx.fillRect(0, 108, repC.width, 20);
        ctx.fillStyle = '#8C5223';
        ctx.fillRect(0, 108, repC.width, 2);
        const mode = appState.examReactionMode;
        const bounce = mode === 'happy' ? -Math.abs(Math.round(Math.sin(t * 0.25) * 14)) : 0;
        drawPixelCharacterOnFloor(ctx, appState.student.char, appState.student.house, repC.width / 2, 110 + bounce, 3, {
          pose: mode === 'happy' ? 'jump' : (mode === 'cry' ? 'cry' : 'stand')
        });
      }
    }
  }

  function renderPartyScene() {
    if (appState.currentScreen !== 'party') return;
    const canvas = document.getElementById('party-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const zone = appState.partyZone;

    // 방 배경 (로비 vs 기숙사)
    const pal = HOUSES[zone] || { wallBg: '#33243B', floorBg: '#7A5438', primary: '#E7B13C', secondary: '#FAF0D7' };
    ctx.fillStyle = pal.wallBg;
    ctx.fillRect(0, 0, w, 120);
    ctx.fillStyle = shadeColor(pal.wallBg, 12);
    for (let x = 16; x < w; x += 48) {
      ctx.fillRect(x, 16, 36, 86);
    }

    // 바닥 (타일 무늬)
    ctx.fillStyle = pal.floorBg;
    ctx.fillRect(0, 120, w, h - 120);
    ctx.fillStyle = shadeColor(pal.floorBg, -12);
    for (let fy = 120; fy < h; fy += 32) {
      for (let fx = (fy % 64 === 0 ? 0 : 32); fx < w; fx += 64) {
        ctx.fillRect(fx, fy, 32, 32);
      }
    }
    ctx.fillStyle = '#3A2416';
    ctx.fillRect(0, 118, w, 4);

    // 로비일 경우 뒷벽에 4개 기숙사 문 + 각 기숙사별 동물 엠블럼 렌더링
    if (zone === 'lobby') {
      const doorHouses = ['그리핀도르', '래번클로', '후플푸프', '슬리데린'];
      doorHouses.forEach((hName, idx) => {
        const dx = 90 + idx * 170;
        const dy = 18;
        const hInfo = HOUSES[hName];
        ctx.fillStyle = '#2B180C';
        ctx.fillRect(dx - 4, dy - 4, 72, 102);
        ctx.fillStyle = '#7D4B24';
        ctx.fillRect(dx, dy, 64, 98);
        ctx.fillStyle = hInfo.primary;
        ctx.fillRect(dx + 6, dy + 6, 52, 20);
        ctx.fillStyle = '#FAF0D7';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(hName, dx + 32, dy + 20);

        // 기숙사별 동물 픽셀 엠블럼 부착 (16x16 * 2.5 = 40x40)
        drawHouseEmblem(ctx, hName, dx + 12, dy + 30, 2.5);

        // 잠금/입장 상태 표시
        if (appState.student.house !== hName) {
          ctx.fillStyle = '#E7B13C';
          ctx.fillRect(dx + 28, dy + 78, 8, 10);
        } else {
          ctx.fillStyle = '#48C774';
          ctx.fillRect(dx + 26, dy + 78, 12, 10);
        }
      });
    }

    // 배치된 가구/펫/소품 그리기 (현실적 가구 크기 비율 적용)
    const items = (appState.shared.partyRooms && appState.shared.partyRooms[zone]) || [];
    items.forEach((item, idx) => {
      const dim = getPropDimensions(item);
      const drawW = Math.round(dim.w * dim.scale);
      const drawH = Math.round(dim.h * dim.scale);
      const ix = Math.round(item.x * w - drawW / 2);
      const iy = Math.round(item.y * h - drawH * 0.75);
      if (appState.movingPlacedIndex === idx) {
        ctx.strokeStyle = '#FFE875';
        ctx.lineWidth = 2;
        ctx.strokeRect(ix - 3, iy - 3, drawW + 6, drawH + 6);
      }
      drawPixelPropSprite(ctx, item.sprite, ix, iy, dim.scale, item.color, item.pixels);
    });

    // 같은 공간에 있는 학생 캐릭터들
    const visitorsObj = appState.shared.partyVisitors || {};
    const list = Object.values(visitorsObj).filter((v) => v && v.zone === zone);
    if (!list.some((v) => v.studentId === appState.student.studentId)) {
      list.push({
        studentId: appState.student.studentId,
        number: appState.student.number,
        name: appState.student.name,
        house: appState.student.house,
        char: appState.student.char,
        x: 0.48,
        y: 0.68
      });
    }

    const nowMs = Date.now();
    const zoneChats = (appState.shared.partyChats && appState.shared.partyChats[zone]) || [];

    list.forEach((v, idx) => {
      const cx = Math.round((v.x || (0.2 + idx * 0.15)) * w);
      const floorY = Math.round((v.y || 0.68) * h);
      const pose = ((Math.floor(appState.animTick / 20) + idx) % 2 === 0) ? 'stand' : 'walk1';
      drawPixelCharacterOnFloor(ctx, v.char || appState.student.char, v.house || '그리핀도르', cx, floorY, 2, { pose });
      const topY = floorY - 31 * 2;
      ctx.fillStyle = 'rgba(34, 20, 10, 0.85)';
      ctx.fillRect(cx - 32, topY - 18, 64, 15);
      ctx.fillStyle = '#FFF7DF';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText((v.number || 1) + '번 ' + (v.name || '학생'), cx, topY - 7);

      // 최근 6.5초 이내 채팅 메시지가 있으면 캐릭터 머리 위에 말풍선 표시
      for (let ci = zoneChats.length - 1; ci >= 0; ci--) {
        const entry = zoneChats[ci];
        if (entry && entry.type === 'chat' && entry.createdAt && (nowMs - entry.createdAt) < 6500) {
          const matchesId = (entry.studentId && v.studentId && entry.studentId === v.studentId)
            || (Number(entry.number) === Number(v.number));
          if (matchesId) {
            drawPixelSpeechBubble(ctx, cx, topY - 22, entry.text, false);
            break;
          }
        }
      }
    });
  }

  function startAnimationLoop() {
    function step() {
      appState.animTick += 1;
      if (appState.currentScreen === 'title') {
        renderTitleScene();
        renderTitleCharStage();
      }
      if (appState.currentScreen === 'records') renderStatusWindow('canvas-status-records', 'records');
      if (appState.currentScreen === 'exams') renderStatusWindow('canvas-status-exams', 'exams');
      if (appState.currentScreen === 'scripts') renderStatusWindow('canvas-status-scripts', 'scripts');
      if (appState.currentScreen === 'party') renderPartyScene();
      renderCustomizeAndSmallCanvases();
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------------
     8. 화면 전환 & HUD 업데이트
     ------------------------------------------------------------------------ */
  function getNowTimeLabel() {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function showToast(msg) {
    const el = document.getElementById('toast-banner');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      el.classList.add('hidden');
    }, 2800);
  }

  function switchScreen(screenId) {
    const prevScreen = appState.currentScreen;
    appState.currentScreen = screenId;
    document.querySelectorAll('.screen').forEach((sec) => {
      sec.classList.toggle('active', sec.id === 'screen-' + screenId);
    });

    const hud = document.getElementById('global-hud');
    if (hud) {
      hud.classList.toggle('hidden', screenId === 'title');
    }

    // 상단 마루더즈 맵 탭 활성화 (비밀의 방 제외 · 클릭 이동 가능)
    document.querySelectorAll('.marauder-nav-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.getAttribute('data-nav') === screenId);
    });

    if (screenId === 'hub') updateHubUI();
    if (screenId === 'records') updateRecordsUI();
    if (screenId === 'exams') renderExamRoom();
    if (screenId === 'scripts') {
      if (HOUSES[appState.student.house] && prevScreen !== 'scripts') {
        appState.currentStageHouse = appState.student.house;
      }
      renderScriptRoom();
    }
    if (screenId === 'party') {
      syncPartyVisitorPresence();
      if (prevScreen !== 'party') {
        appendPartyLog(appState.partyZone, 'join', `${appState.student.number}번 ${appState.student.name}님이 입장했습니다.`);
      }
      renderPartyUI();
    }
    updateHeaderUI();
  }

  function populateNumberSelect(selectEl, selectedNum) {
    if (!selectEl) return;
    const maxN = Math.max(1, Number(appState.shared.classSize) || 25);
    selectEl.innerHTML = '';
    for (let i = 1; i <= maxN; i++) {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = `${i}번`;
      selectEl.appendChild(opt);
    }
    const clamped = Math.min(maxN, Math.max(1, Number(selectedNum) || 1));
    selectEl.value = String(clamped);
  }

  function updateHeaderUI() {
    const st = appState.student;
    const hInfo = HOUSES[st.house] || HOUSES['그리핀도르'];
    const nameEl = document.getElementById('hud-student-name');
    const houseEl = document.getElementById('hud-student-house');
    const galEl = document.getElementById('hud-galleon-count');

    if (nameEl) nameEl.textContent = st.number + '번 ' + (st.name || '신입생');
    if (houseEl) {
      houseEl.textContent = getHouseAnimalLabel(st.house);
      houseEl.className = 'house-tag house-' + hInfo.id;
    }
    if (galEl) galEl.textContent = String(st.galleons);

    // 로그인 게이트 vs 로그인 후 로비 화면 전환
    const loginCard = document.getElementById('title-login-card');
    const lobbyGrid = document.getElementById('title-lobby-grid');
    if (loginCard && lobbyGrid) {
      loginCard.classList.toggle('hidden', appState.loggedIn);
      lobbyGrid.classList.toggle('hidden', !appState.loggedIn);
    }

    populateNumberSelect(document.getElementById('login-student-number'), st.number);

    const tBadge = document.getElementById('title-student-badge');
    if (tBadge) tBadge.textContent = `${st.number}번 ${st.name || '신입생'}`;
    const tHouse = document.getElementById('title-stat-house');
    if (tHouse) {
      tHouse.textContent = getHouseAnimalLabel(st.house);
      tHouse.className = 'house-tag house-' + hInfo.id;
    }
    const tGal = document.getElementById('title-stat-galleon');
    if (tGal) tGal.textContent = `${st.galleons} 갈레온`;
    const tJou = document.getElementById('title-stat-journals');
    if (tJou) tJou.textContent = `${st.journals.length}편`;
    const tEx = document.getElementById('title-stat-exams');
    if (tEx) tEx.textContent = `${Object.keys(st.passedExams || {}).length} / 8`;
  }

  function updateHubUI() {
    const st = appState.student;
    const recBadge = document.getElementById('door-badge-records');
    const exBadge = document.getElementById('door-badge-exams');
    const partyDoor = document.getElementById('hub-door-secret');
    const partyBadge = document.getElementById('door-badge-party');

    const passedCount = Object.keys(st.passedExams || {}).length;
    const nextExamNum = Math.min(8, passedCount + 1);
    const today = getTodayISO();

    if (recBadge) recBadge.textContent = `누적 일지 ${st.journals.length}편 작성됨`;
    if (exBadge) exBadge.textContent = passedCount >= 8 ? '8단계 모두 통과!' : `제${nextExamNum}시험 도전 가능`;

    const unlocked = isSecretRoomUnlockedToday(st);
    st.secretRoomUnlocked = unlocked;
    if (partyDoor) partyDoor.classList.toggle('door-locked', !unlocked);
    if (partyBadge) {
      partyBadge.textContent = unlocked
        ? `오늘(${today}) 개방됨 · 입장 가능!`
        : `오늘(${today}) 잠김 · 영수증 제출 필요`;
      partyBadge.classList.toggle('locked', !unlocked);
    }
  }

  /* ------------------------------------------------------------------------
     9. 기록의 방: 독서 일지, 영수증 카드, 교사 제출 & PNG 다운로드
     ------------------------------------------------------------------------ */
  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getDailyReadingPose(studentNumber, dateStr) {
    const iso = (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) ? dateStr : getTodayISO();
    const parts = iso.split('-').map(Number);
    const daySeed = Math.floor(Date.UTC(parts[0], (parts[1] || 1) - 1, parts[2] || 1) / 86400000);
    const num = Math.max(1, Number(studentNumber) || 1);
    const idx = ((daySeed * 7 + (num - 1)) % READING_POSES_20.length + READING_POSES_20.length) % READING_POSES_20.length;
    return READING_POSES_20[idx];
  }

  function getDailyReceiptScene(studentNumber, dateStr) {
    const iso = (dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)) ? dateStr : getTodayISO();
    const parts = iso.split('-').map(Number);
    const daySeed = Math.floor(Date.UTC(parts[0], (parts[1] || 1) - 1, parts[2] || 1) / 86400000);
    const num = Math.max(1, Number(studentNumber) || 1);
    const idx = ((daySeed * 11 + (num - 1) * 3) % RECEIPT_SCENES_20.length + RECEIPT_SCENES_20.length) % RECEIPT_SCENES_20.length;
    return RECEIPT_SCENES_20[idx];
  }

  function getReadingPoseSentence(poseId, studentName) {
    const nm = (studentName || '신입생').trim();
    const found = READING_POSES_20.find((p) => p.id === poseId) || READING_POSES_20[0];
    return found.text.replace('{name}', nm);
  }

  function hasSubmittedReceiptToday(targetStudent) {
    const st = targetStudent || appState.student;
    if (!st) return false;
    const today = getTodayISO();
    const num = Number(st.number) || 1;
    if (st.receiptSubmittedAt === today) return true;
    const subs = (appState.shared && appState.shared.submittedReceipts) || {};
    const sharedSub = subs['num_' + num] || subs[String(num)];
    if (sharedSub && sharedSub.submittedAt === today) return true;
    const hist = (appState.shared && appState.shared.receiptHistory) || {};
    const histToday = hist[`${num}_${today}`] || hist[`num_${num}_${today}`];
    return Boolean(histToday);
  }

  function isSecretRoomUnlockedToday(targetStudent) {
    return hasSubmittedReceiptToday(targetStudent || appState.student);
  }

  function updateRecordsUI(options) {
    const opts = options || {};
    const st = appState.student;
    const today = getTodayISO();
    const sel = document.getElementById('journal-history-select');
    if (sel) {
      const selFocused = document.activeElement === sel;
      const expectedSignature = st.journals.map((j) => `${j.id || ''}:${j.date}:${j.chapter}:${j.pages}`).join('|');
      if (!selFocused && sel.dataset.sig !== expectedSignature) {
        sel.innerHTML = '<option value="-1">-- 새 독서 일지 작성하기 --</option>';
        st.journals.forEach((j, idx) => {
          const opt = document.createElement('option');
          opt.value = String(idx);
          opt.textContent = `[${j.date}] ${j.chapter} (${j.pages})`;
          sel.appendChild(opt);
        });
        sel.dataset.sig = expectedSignature;
      }
      if (!selFocused) {
        sel.value = String(appState.currentJournalIndex);
      }
    }

    const partyBtn = document.getElementById('btn-go-party-from-records');
    const partyBtnText = document.getElementById('party-unlock-btn-text');
    const submitBtn = document.getElementById('btn-submit-receipt-teacher');
    const submitLabelEl = document.getElementById('btn-submit-receipt-label');
    const submitStatusEl = document.getElementById('receipt-submit-status');
    const partyBtnIcon = partyBtn ? partyBtn.querySelector('.px-icon') : null;
    const submittedToday = hasSubmittedReceiptToday(st);
    st.secretRoomUnlocked = submittedToday;

    if (submitBtn) {
      submitBtn.disabled = submittedToday;
      const btnText = submittedToday
        ? `오늘(${today}) 영수증 제출 완료 (하루 1회)`
        : `선생님께 오늘(${today}) 독서 영수증 제출하기 (하루 1회)`;
      if (submitLabelEl) {
        submitLabelEl.textContent = btnText;
      } else {
        submitBtn.textContent = btnText;
      }
    }

    if (submittedToday) {
      if (partyBtnText) partyBtnText.textContent = `비밀의 방 입장하기 (오늘 ${today} 개방됨)`;
      if (partyBtn) partyBtn.disabled = false;
      if (partyBtnIcon) partyBtnIcon.innerHTML = SVG_ICONS.candle;
      if (submitStatusEl) {
        submitStatusEl.textContent = `오늘(${today}) 영수증 제출 완료! 오늘 하루 동안 비밀의 방에 자유롭게 입장할 수 있습니다. (누적 일지 ${st.journals.length}편 · ${st.galleons} 갈레온 보관 중)`;
      }
    } else {
      if (partyBtnText) partyBtnText.textContent = '비밀의 방 (오늘 제출 후 열림)';
      if (partyBtnIcon) partyBtnIcon.innerHTML = SVG_ICONS.lock;
      if (submitStatusEl) {
        const lastDate = st.receiptSubmittedAt && st.receiptSubmittedAt !== today ? st.receiptSubmittedAt : '';
        submitStatusEl.textContent = lastDate
          ? `오늘(${today}) 영수증을 아직 제출하지 않았습니다. 오늘 영수증을 제출하면 비밀의 방이 열립니다! (이전 제출: ${lastDate} · 누적 일지 ${st.journals.length}편 유지)`
          : `오늘(${today}) 영수증을 아직 제출하지 않았습니다. 일지를 완료하고 제출하면 오늘 하루 비밀의 방이 열립니다!`;
      }
    }

    // 실시간 동기화나 재렌더링 시 포커스·초안·작성 중인 폼 입력값을 절대 덮어쓰지 않음
    const shouldPreserveForm = Boolean(
      opts.preserveForm && (
        appState.currentScreen === 'records' ||
        isJournalFormProtected(st.number)
      )
    );
    if (!shouldPreserveForm && !opts.skipFormLoad) {
      loadJournalIntoForm(appState.currentJournalIndex, opts);
    } else {
      const idx = appState.currentJournalIndex;
      const target = (idx >= 0 && st.journals[idx]) ? st.journals[idx] : st.journals[st.journals.length - 1];
      const numOrder = (idx >= 0 && st.journals[idx]) ? (idx + 1) : (st.journals.length || 1);
      renderReceiptCard(target || null, numOrder);
    }
  }

  function loadJournalIntoForm(index, options) {
    const opts = options || {};
    const st = appState.student;
    const dateEl = document.getElementById('journal-date');
    const chEl = document.getElementById('journal-chapter');
    const pgEl = document.getElementById('journal-pages');
    const qEl = document.getElementById('journal-quote');
    const pEl = document.getElementById('journal-personality');
    const sEl = document.getElementById('journal-scene');
    const fbEl = document.getElementById('journal-save-feedback');

    if (opts.preserveForm && isJournalFormProtected(st.number)) {
      const target = (index >= 0 && st.journals[index]) ? st.journals[index] : st.journals[st.journals.length - 1];
      renderReceiptCard(target || null, (index >= 0 && st.journals[index]) ? (index + 1) : (st.journals.length || 1));
      return;
    }

    if (index >= 0 && st.journals[index]) {
      const j = st.journals[index];
      appState.currentJournalId = j.id || '';
      const draft = loadJournalDraft(st.number);
      const useEditDraft = Boolean(
        !opts.forceReset && draft && draft.mode === 'edit' && draft.journalId && draft.journalId === j.id
      );
      if (useEditDraft) {
        if (dateEl) dateEl.value = draft.date || j.date || getTodayISO();
        if (chEl) chEl.value = draft.chapter || '';
        if (pgEl) pgEl.value = draft.pages || '';
        if (qEl) qEl.value = draft.quote || '';
        if (pEl) pEl.value = draft.personality || '';
        if (sEl) sEl.value = draft.scene || '';
        if (fbEl && !fbEl.textContent) fbEl.textContent = '수정 중이던 임시 초안을 복원했습니다.';
      } else {
        if (dateEl) dateEl.value = j.date || getTodayISO();
        if (chEl) chEl.value = j.chapter || '';
        if (pgEl) pgEl.value = j.pages || '';
        if (qEl) qEl.value = j.quote || '';
        if (pEl) pEl.value = j.personality || '';
        if (sEl) sEl.value = j.scene || '';
      }
      renderReceiptCard(j, index + 1);
    } else {
      appState.currentJournalId = '';
      if (opts.forceReset) {
        // 오직 [+ 새 일지] 버튼을 명시적으로 눌렀을 때만 입력칸 초기화
        if (dateEl) dateEl.value = getTodayISO();
        if (chEl) chEl.value = '';
        if (pgEl) pgEl.value = '';
        if (qEl) qEl.value = '';
        if (pEl) pEl.value = '';
        if (sEl) sEl.value = '';
      } else if (opts.forceDraftReload || (!hasActiveJournalInput() && !isJournalFormFocused())) {
        // 작성 중인 값이 없을 때만 학생별 임시 초안(draft) 복원 (기존 입력 보호)
        const draft = loadJournalDraft(st.number);
        if (draft && hasMeaningfulDraftContent(draft) && draft.mode !== 'edit') {
          if (dateEl) dateEl.value = draft.date || getTodayISO();
          if (chEl) chEl.value = draft.chapter || '';
          if (pgEl) pgEl.value = draft.pages || '';
          if (qEl) qEl.value = draft.quote || '';
          if (pEl) pEl.value = draft.personality || '';
          if (sEl) sEl.value = draft.scene || '';
          if (fbEl) fbEl.textContent = '작성 중이던 임시 초안을 복원했습니다.';
        } else if (opts.forceDraftReload) {
          if (dateEl) dateEl.value = getTodayISO();
          if (chEl) chEl.value = '';
          if (pgEl) pgEl.value = '';
          if (qEl) qEl.value = '';
          if (pEl) pEl.value = '';
          if (sEl) sEl.value = '';
        } else if (dateEl && !dateEl.value) {
          dateEl.value = getTodayISO();
        }
      } else if (dateEl && !dateEl.value) {
        dateEl.value = getTodayISO();
      }
      const latest = st.journals[st.journals.length - 1];
      renderReceiptCard(latest || null, st.journals.length || 1);
    }
  }

  /**
   * 호그와트 및 《마법사의 돌》 20종 장소별 픽셀 배경 + 소품 + 커스텀 캐릭터 + 포즈 렌더러
   */
  function drawReceiptScenicIllustration(ctx, ox, oy, w, h, charCfg, houseName, poseId, sceneId) {
    const house = HOUSES[houseName] || HOUSES['그리핀도르'];
    const u = Math.max(1, w / 216);
    const floorY = Math.round(oy + h * 0.84);
    const sid = sceneId || 'library';
    const r = (rx, ry, rw, rh, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(ox + rx * u), Math.round(oy + ry * u), Math.ceil(rw * u), Math.ceil(rh * u));
    };
    const fillFloor = (col, lineCol) => {
      ctx.fillStyle = col;
      ctx.fillRect(ox, floorY - Math.round(6 * u), w, h - (floorY - oy) + Math.round(6 * u));
      if (lineCol) {
        ctx.fillStyle = lineCol;
        ctx.fillRect(ox, floorY - Math.round(7 * u), w, Math.round(2 * u));
      }
    };

    ctx.save();
    ctx.beginPath();
    ctx.rect(ox, oy, w, h);
    ctx.clip();

    switch (sid) {
      case 'forbiddenForest': {
        r(0, 0, 216, 132, '#0A1524');
        r(168, 12, 18, 18, '#EBF4FA');
        r(173, 15, 13, 12, '#0A1524'); // 초승달
        [[28, 18], [86, 12], [136, 22]].forEach(([sx, sy]) => r(sx, sy, 2, 2, '#CBE6FF'));
        // 거목 실루엣
        [10, 40, 152, 184].forEach((tx, idx) => {
          r(tx, 26 + (idx % 2) * 8, 16, 86, '#1E2C23');
          r(tx - 10, 10 + (idx % 2) * 8, 36, 30, '#133122');
          r(tx - 4, 4, 24, 14, '#1B432F');
        });
        // 반딧불이 & 숲 이끼 바닥
        [[48, 66], [70, 52], [142, 62], [166, 78]].forEach(([fx, fy]) => r(fx, fy, 3, 3, '#A8FF8E'));
        fillFloor('#193322', '#2B5939');
        break;
      }
      case 'quidditchPitch': {
        r(0, 0, 216, 132, '#1A2D54');
        r(174, 14, 16, 16, '#FFF2B2');
        // 관람석 탑
        r(8, 38, 22, 68, '#7A2323'); r(8, 34, 22, 6, '#E7B13C');
        r(186, 38, 22, 68, '#23498C'); r(186, 34, 22, 6, '#C79B58');
        // 황금 골대 3개
        [136, 154, 172].forEach((gx, idx) => {
          const gy = idx === 1 ? 24 : 34;
          r(gx + 5, gy + 14, 2, 62, '#D8A228');
          r(gx, gy, 12, 14, '#FBE082');
          r(gx + 2, gy + 2, 8, 10, '#1A2D54');
        });
        fillFloor('#265C33', '#3D8A4D');
        break;
      }
      case 'potionDungeon': {
        r(0, 0, 216, 132, '#1A2825');
        for (let bx = 0; bx < 216; bx += 26) { r(bx, 12, 22, 12, '#243732'); r(bx + 12, 28, 22, 12, '#243732'); }
        // 약병 선반
        r(12, 24, 58, 4, '#4E341D'); r(12, 46, 58, 4, '#4E341D');
        r(16, 16, 6, 8, '#FF5B7F'); r(28, 15, 7, 9, '#57E389'); r(42, 17, 6, 7, '#64B5F6'); r(55, 16, 7, 8, '#FFD54F');
        r(20, 38, 8, 8, '#BA68C8'); r(38, 37, 7, 9, '#4DD0E1'); r(52, 39, 6, 7, '#FF8A65');
        // 가마솥
        fillFloor('#2C3332', '#171C1B');
        drawPixelPropSprite(ctx, 'cauldron', Math.round(ox + 152 * u), Math.round(floorY - 30 * u), 2.1 * u);
        r(162, 62, 4, 4, '#7EF5B2'); r(168, 52, 3, 3, '#A5FFD6');
        break;
      }
      case 'dungeonCorridor': {
        r(0, 0, 216, 132, '#282C38');
        for (let bx = 0; bx < 216; bx += 28) { r(bx + 2, 14, 24, 14, '#363C4D'); r(bx + 14, 32, 24, 14, '#363C4D'); }
        r(148, 26, 42, 78, '#191B24'); r(152, 30, 34, 74, '#4E3119');
        r(158, 40, 22, 2, '#24150B'); r(158, 60, 22, 2, '#24150B');
        [36, 132].forEach((tx) => {
          r(tx, 38, 4, 14, '#3B281B');
          r(tx - 1, 29, 6, 9, '#FFE26A');
          r(tx, 26, 4, 4, '#FF8C32');
        });
        fillFloor('#3F4554', '#1E212B');
        break;
      }
      case 'greatHall': {
        r(0, 0, 216, 132, '#261C2E');
        r(0, 0, 216, 36, '#0E1630'); // 마법 별밤 천장
        [[24, 10], [64, 18], [110, 8], [154, 16], [192, 10]].forEach(([sx, sy]) => r(sx, sy, 2, 2, '#FFF3B0'));
        // 떠다니는 촛불들
        [[32, 26], [76, 18], [134, 24], [178, 16]].forEach(([cx, cy]) => {
          r(cx, cy, 3, 9, '#FAF0D7'); r(cx, cy - 4, 3, 4, '#FFE26A');
        });
        // 4기숙사 깃발
        [['#9B2323', 18], ['#23498C', 52], ['#C9971A', 148], ['#236B43', 182]].forEach(([col, bx]) => {
          r(bx, 38, 14, 34, col); r(bx + 4, 46, 6, 10, '#FBE082');
        });
        fillFloor('#6B4429', '#3A2416');
        break;
      }
      case 'platform934': {
        r(0, 0, 216, 132, '#4E2C26');
        for (let bx = 0; bx < 216; bx += 22) { r(bx, 8, 18, 8, '#693B32'); r(bx + 10, 22, 18, 8, '#693B32'); }
        // 호그와트 급행 열차
        r(112, 46, 98, 56, '#A82424'); r(112, 42, 98, 5, '#E7B13C');
        r(124, 56, 20, 18, '#FFE89E'); r(152, 56, 20, 18, '#FFE89E'); r(180, 56, 20, 18, '#FFE89E');
        r(128, 30, 10, 12, '#2B2B35'); r(120, 14, 24, 14, '#E8EEF5'); r(138, 8, 18, 10, '#FFFFFF');
        // 9와 3/4 간판
        r(16, 18, 42, 20, '#24150B'); r(18, 20, 38, 16, '#FAF0D7');
        ctx.fillStyle = '#7D1919';
        ctx.font = `bold ${Math.round(9 * u)}px "Noto Sans KR", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('9¾', ox + 37 * u, oy + 31 * u);
        fillFloor('#6D655E', '#3D3732');
        break;
      }
      case 'diagonAlley': {
        r(0, 0, 216, 132, '#1E2540');
        // 좌우 비뚤어진 마법 상점가
        r(6, 20, 54, 86, '#633722'); r(12, 52, 24, 26, '#FFE38E'); r(4, 14, 58, 8, '#3B2014');
        r(152, 16, 58, 90, '#2B4A3E'); r(162, 48, 28, 26, '#FFE38E'); r(148, 10, 64, 8, '#1B3028');
        r(46, 36, 22, 12, '#E7B13C'); r(134, 32, 22, 12, '#D875FF');
        fillFloor('#575261', '#2B2833');
        break;
      }
      case 'ollivanders': {
        r(0, 0, 216, 132, '#2B2118');
        // 천장까지 쌓인 지팡이 상자
        for (let sy = 14; sy < 94; sy += 10) {
          r(10, sy, 28, 7, '#5C3820'); r(42, sy, 26, 7, '#3E5248');
          r(148, sy, 28, 7, '#6A2E35'); r(179, sy, 26, 7, '#4B3C5C');
        }
        r(96, 8, 24, 4, '#E7B13C'); r(104, 12, 8, 10, '#FFE875');
        fillFloor('#5A3821', '#2E1B0E');
        break;
      }
      case 'library': {
        r(0, 0, 216, 132, '#352218');
        r(154, 14, 36, 54, '#24150B'); r(157, 17, 30, 48, '#101D3D');
        r(163, 22, 7, 7, '#FFF2B2');
        drawPixelPropSprite(ctx, 'bookshelf', Math.round(ox + 10 * u), Math.round(floorY - 52 * u), 2.0 * u);
        drawPixelPropSprite(ctx, 'bookshelf', Math.round(ox + 54 * u), Math.round(floorY - 52 * u), 2.0 * u);
        fillFloor('#6B4429', '#3A2416');
        r(146, 78, 56, 7, '#8C5223'); r(150, 85, 6, 20, '#5C3419'); r(192, 85, 6, 20, '#5C3419');
        r(154, 73, 18, 5, '#FAF0D7');
        drawPixelPropSprite(ctx, 'candle', Math.round(ox + 184 * u), Math.round(floorY - 42 * u), 1.4 * u);
        break;
      }
      case 'gryffindorCommon': {
        r(0, 0, 216, 132, '#591D1E');
        r(18, 16, 26, 44, '#9B2323'); r(18, 16, 26, 5, '#E7B13C');
        drawPixelPropSprite(ctx, 'fireplace', Math.round(ox + 152 * u), Math.round(floorY - 50 * u), 2.1 * u);
        drawPixelPropSprite(ctx, 'sofa', Math.round(ox + 10 * u), Math.round(floorY - 30 * u), 1.8 * u, '#A82626');
        fillFloor('#7A4228', '#3A2416');
        r(56, 102, 104, 12, '#9B2323'); r(56, 102, 104, 2, '#E7B13C');
        break;
      }
      case 'astronomyTower': {
        r(0, 0, 216, 132, '#0A1329');
        r(34, 18, 22, 22, '#FFF3B0');
        [[18, 12], [72, 16], [98, 28], [136, 12], [176, 24], [198, 14]].forEach(([sx, sy]) => r(sx, sy, 2, 2, '#FFE885'));
        // 흉벽 난간
        for (let bx = 0; bx < 216; bx += 24) r(bx, 74, 14, 26, '#394059');
        // 황금 천체 망원경
        r(166, 76, 3, 28, '#5C3419'); r(176, 76, 3, 28, '#5C3419');
        r(154, 54, 34, 7, '#E7B13C'); r(150, 52, 6, 9, '#FBE082');
        fillFloor('#4B526E', '#252A3B');
        break;
      }
      case 'hagridsHut': {
        r(0, 0, 216, 132, '#1B2D4A');
        r(18, 12, 16, 16, '#FFF2B2');
        // 통나무집 & 굴뚝 연기
        r(136, 38, 72, 64, '#6E4728');
        r(130, 32, 84, 10, '#3D2719');
        r(152, 54, 20, 18, '#FFE38E');
        r(184, 20, 10, 14, '#4D4D59'); r(186, 10, 8, 8, '#D7E0EB');
        fillFloor('#2B5232', '#1E3A23');
        // 호박밭
        [[18, 92], [38, 96], [148, 94]].forEach(([px, py]) => {
          r(px, py, 14, 11, '#FF8C29'); r(px + 5, py - 3, 3, 3, '#4B7A3B');
        });
        break;
      }
      case 'blackLake': {
        r(0, 0, 216, 132, '#101F38');
        r(168, 14, 18, 18, '#FFF3BF');
        r(14, 22, 34, 50, '#182136'); r(22, 34, 4, 5, '#FFE875');
        // 검은 호수 물결 & 촛불 보트
        r(0, 68, 216, 40, '#13374A');
        [[28, 78], [76, 86], [148, 76], [186, 84]].forEach(([wx, wy]) => r(wx, wy, 16, 2, '#346F8A'));
        r(154, 80, 34, 10, '#5C3419'); r(180, 72, 3, 8, '#FFE26A');
        // 나무 선착장
        fillFloor('#6B4429', '#3B2313');
        break;
      }
      case 'movingStairs': {
        r(0, 0, 216, 132, '#2B2436');
        // 벽면 황금 액자 초상화들
        [[18, 18], [154, 14], [182, 32]].forEach(([px, py]) => {
          r(px, py, 20, 26, '#E7B13C'); r(px + 3, py + 3, 14, 20, '#523440'); r(px + 7, py + 7, 6, 8, '#F4C89E');
        });
        // 대각선 대리석 계단
        for (let si = 0; si < 5; si++) {
          r(14 + si * 12, 92 - si * 10, 44, 10, '#6E667A');
          r(14 + si * 12, 90 - si * 10, 44, 2, '#D7CEBF');
        }
        fillFloor('#5A5266', '#2B2533');
        break;
      }
      case 'herbologyGreenhouse': {
        r(0, 0, 216, 132, '#274E42');
        // 유리 온실 프레임
        r(0, 0, 216, 78, '#7DB3A2');
        for (let gx = 28; gx < 216; gx += 44) r(gx, 0, 4, 78, '#2C4A3E');
        r(0, 36, 216, 4, '#2C4A3E');
        // 천장 덩굴
        [[20, 8], [66, 12], [164, 6], [192, 14]].forEach(([vx, vy]) => r(vx, vy, 5, 24, '#2E7D4A'));
        fillFloor('#5C4430', '#38271A');
        // 토분 & 맨드레이크 화분
        [[16, 84], [168, 84]].forEach(([px, py]) => {
          r(px, py + 8, 18, 14, '#B85D32'); r(px - 2, py + 6, 22, 4, '#D47344');
          r(px + 4, py - 4, 10, 10, '#4CAF50'); r(px + 2, py - 8, 5, 6, '#81C784');
        });
        break;
      }
      case 'trophyRoom': {
        r(0, 0, 216, 132, '#2A2338');
        // 좌우 유리 트로피 진열장
        [14, 152].forEach((cx) => {
          r(cx, 22, 46, 80, '#4A311D');
          r(cx + 4, 26, 38, 70, '#728FA8');
          r(cx + 4, 58, 38, 4, '#4A311D');
          r(cx + 10, 38, 10, 14, '#FFE066'); r(cx + 26, 40, 8, 12, '#E0E8F0');
          r(cx + 12, 74, 12, 14, '#FBE082'); r(cx + 28, 76, 8, 12, '#FFE066');
        });
        fillFloor('#8A7F73', '#473F38');
        break;
      }
      case 'erisedChamber': {
        r(0, 0, 216, 132, '#1B2238');
        for (let bx = 0; bx < 216; bx += 32) { r(bx + 2, 14, 26, 14, '#27314F'); }
        // 중앙 황금 에리제드 거울
        r(142, 16, 46, 88, '#C9971A');
        r(146, 22, 38, 76, '#A6D8F5');
        r(152, 34, 8, 40, '#FFFFFF');
        r(156, 12, 18, 6, '#FBE082');
        fillFloor('#4B526B', '#232838');
        break;
      }
      case 'chessChamber': {
        r(0, 0, 216, 132, '#1C1D29');
        r(12, 24, 18, 78, '#2E3042'); r(186, 24, 18, 78, '#2E3042');
        // 흑백 거대 체스판 바닥
        fillFloor('#EAE2D3', '#241E1C');
        for (let cx = 0; cx < 216; cx += 24) {
          if ((cx / 24) % 2 === 0) {
            ctx.fillStyle = '#222129';
            ctx.fillRect(ox + Math.round(cx * u), floorY - Math.round(6 * u), Math.ceil(24 * u), Math.ceil(30 * u));
          }
        }
        // 거대 체스 말 (룩, 나이트)
        r(18, 56, 18, 44, '#363645'); r(16, 52, 22, 6, '#4D4D5E');
        r(176, 52, 18, 48, '#DDD6C7'); r(174, 46, 14, 10, '#FAF5E8');
        break;
      }
      case 'owlery': {
        r(0, 0, 216, 132, '#2B2B3B');
        r(150, 12, 42, 66, '#101D3D'); r(168, 22, 12, 12, '#FFF2B2');
        // 나무 횃대와 흰 올빼미들
        r(12, 42, 62, 4, '#6E4223'); r(12, 70, 48, 4, '#6E4223');
        drawPixelPropSprite(ctx, 'owl', Math.round(ox + 20 * u), Math.round(floorY - 76 * u), 1.6 * u);
        drawPixelPropSprite(ctx, 'owl', Math.round(ox + 48 * u), Math.round(floorY - 76 * u), 1.4 * u);
        r(160, 56, 10, 14, '#7D4B24'); // 갈색 부엉이
        fillFloor('#635C54', '#332E29');
        break;
      }
      case 'headmasterEntrance': {
        r(0, 0, 216, 132, '#2E2333');
        r(148, 22, 46, 82, '#1A131E'); r(152, 26, 38, 78, '#4D3220');
        // 황금 가고일 석상 & 나선 계단 암시
        r(18, 44, 26, 58, '#8C7A5B'); r(14, 34, 34, 14, '#B59E74');
        r(16, 26, 8, 10, '#D4B87C'); r(38, 26, 8, 10, '#D4B87C');
        r(162, 42, 18, 14, '#E7B13C');
        fillFloor('#594C42', '#2E251E');
        break;
      }
      default: {
        r(0, 0, 216, 132, house.wallBg);
        drawPixelPropSprite(ctx, 'bookshelf', Math.round(ox + 12 * u), Math.round(floorY - 50 * u), 1.9 * u);
        fillFloor(house.floorBg, '#3A2416');
      }
    }

    // 내 커스텀 캐릭터 + 오늘의 포즈 (바닥에 정확히 접지)
    const charPx = Math.max(1.8, 2.4 * u);
    drawPixelCharacterOnFloor(
      ctx,
      charCfg || createDefaultStudent().char,
      houseName || '그리핀도르',
      ox + w * 0.50,
      floorY + Math.round(4 * u),
      charPx,
      { pose: poseId }
    );

    // 장면 왼쪽 상단 작은 장소 이름 배지
    const sceneMeta = RECEIPT_SCENES_20.find((sc) => sc.id === sid);
    if (sceneMeta) {
      ctx.font = `bold ${Math.max(8, Math.round(9 * u))}px "Noto Sans KR", sans-serif`;
      const tw = Math.ceil(ctx.measureText(sceneMeta.label).width) + Math.round(10 * u);
      const bh = Math.round(14 * u);
      ctx.fillStyle = 'rgba(20, 12, 6, 0.72)';
      ctx.fillRect(ox + Math.round(4 * u), oy + Math.round(4 * u), tw, bh);
      ctx.fillStyle = '#FFE89E';
      ctx.textAlign = 'left';
      ctx.fillText(sceneMeta.label, ox + Math.round(9 * u), oy + Math.round(14 * u));
    }
    ctx.restore();
  }

  function renderReceiptCard(journal) {
    const st = appState.student;
    const metaEl = document.getElementById('receipt-meta-line');
    const poseLbl = document.getElementById('receipt-pose-label');
    const rDate = document.getElementById('receipt-date');
    const rRange = document.getElementById('receipt-range');
    const rQuote = document.getElementById('receipt-quote');
    const rPers = document.getElementById('receipt-personality');
    const rScene = document.getElementById('receipt-scene');

    const dateForPose = (journal && journal.date) || getTodayISO();
    const poseObj = getDailyReadingPose(st.number, dateForPose);
    const sceneObj = getDailyReceiptScene(st.number, dateForPose);
    const poseId = poseObj.id;
    const sceneId = sceneObj.id;
    if (metaEl) metaEl.textContent = `${st.number}번 ${st.name} · ${st.house}`;
    if (poseLbl) poseLbl.textContent = getReadingPoseSentence(poseId, st.name);

    const poseCanvas = document.getElementById('receipt-pose-canvas');
    if (poseCanvas) {
      const ctx = poseCanvas.getContext('2d');
      ctx.clearRect(0, 0, poseCanvas.width, poseCanvas.height);
      drawReceiptScenicIllustration(ctx, 0, 0, poseCanvas.width, poseCanvas.height, st.char, st.house, poseId, sceneId);
    }

    if (journal) {
      if (rDate) rDate.textContent = journal.date;
      if (rRange) rRange.textContent = `${journal.chapter} (${journal.pages})`;
      if (rQuote) rQuote.textContent = `"${journal.quote}"`;
      if (rPers) rPers.textContent = journal.personality;
      if (rScene) rScene.textContent = journal.scene;
    } else {
      if (rDate) rDate.textContent = '-';
      if (rRange) rRange.textContent = '일지를 작성하면 발급됩니다';
      if (rQuote) rQuote.textContent = '"오늘 읽은 책의 명대사를 기록해 보세요."';
      if (rPers) rPers.textContent = '-';
      if (rScene) rScene.textContent = '-';
    }
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const chars = String(text || '').split('');
    let line = '';
    let curY = y;
    let linesUsed = 0;
    for (let i = 0; i < chars.length; i++) {
      const testLine = line + chars[i];
      if (ctx.measureText(testLine).width > maxWidth && line.length > 0) {
        if (maxLines && linesUsed + 1 >= maxLines) {
          ctx.fillText(line.slice(0, -1) + '…', x, curY);
          return curY + lineHeight;
        }
        ctx.fillText(line, x, curY);
        linesUsed++;
        line = chars[i];
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) {
      ctx.fillText(line, x, curY);
      curY += lineHeight;
    }
    return curY;
  }

  /**
   * 단일 영수증 PNG와 교사용 3x3(9분할) A4 PNG가 공유하는 영수증 카드 캔버스 렌더러
   */
  function drawReceiptOntoContext(ctx, ox, oy, cw, ch, data) {
    const scale = cw / 420;
    const sx = (v) => ox + v * scale;
    const sy = (v) => oy + v * scale;
    const sw = (v) => v * scale;

    ctx.save();
    // 배경
    ctx.fillStyle = '#FAF3DF';
    ctx.fillRect(ox, oy, cw, ch);

    // 상하 톱니 테두리
    ctx.fillStyle = '#3A2416';
    const toothStep = 20 * scale;
    for (let x = 0; x < cw - 1; x += toothStep) {
      ctx.beginPath();
      ctx.moveTo(ox + x, oy);
      ctx.lineTo(ox + x + toothStep / 2, oy + 12 * scale);
      ctx.lineTo(ox + x + toothStep, oy);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(ox + x, oy + ch);
      ctx.lineTo(ox + x + toothStep / 2, oy + ch - 12 * scale);
      ctx.lineTo(ox + x + toothStep, oy + ch);
      ctx.fill();
    }
    ctx.strokeStyle = '#3A2416';
    ctx.lineWidth = Math.max(2, 4 * scale);
    ctx.strokeRect(ox + 2 * scale, oy + 2 * scale, cw - 4 * scale, ch - 4 * scale);

    // 제목 & 메타
    ctx.fillStyle = '#24160A';
    ctx.textAlign = 'center';
    ctx.font = `bold ${Math.round(20 * scale)}px "Gowun Batang", serif`;
    ctx.fillText('호그와트 독서 인증 영수증', sx(210), sy(44));
    ctx.font = `bold ${Math.round(13 * scale)}px "Noto Sans KR", sans-serif`;
    ctx.fillStyle = '#6A4B31';
    ctx.fillText(`${data.number}번 ${data.name} · ${data.house}`, sx(210), sy(66));

    // 고풍스러운 양피지·황금 장식 완성형 호그와트 독서 장면 액자
    const grad = ctx.createRadialGradient(sx(210), sy(146), sw(16), sx(210), sy(154), sw(165));
    grad.addColorStop(0, '#FFF9E6');
    grad.addColorStop(0.75, '#ECD7A1');
    grad.addColorStop(1, '#D7B670');
    ctx.fillStyle = grad;
    ctx.fillRect(sx(48), sy(78), sw(324), sw(158));

    ctx.strokeStyle = '#8D6217';
    ctx.lineWidth = Math.max(2, 4 * scale);
    ctx.strokeRect(sx(48), sy(78), sw(324), sw(158));
    ctx.strokeStyle = '#FFF0B3';
    ctx.lineWidth = Math.max(1, 2 * scale);
    ctx.strokeRect(sx(53), sy(83), sw(314), sw(148));
    ctx.strokeStyle = '#B7872C';
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    ctx.strokeRect(sx(56), sy(86), sw(308), sw(142));

    const j = data.journal || {};
    const dateForPose = j.date || data.submittedAt || getTodayISO();
    const poseId = data.poseId || getDailyReadingPose(data.number, dateForPose).id;
    const sceneId = data.sceneId || getDailyReceiptScene(data.number, dateForPose).id;
    drawReceiptScenicIllustration(
      ctx,
      sx(62),
      sy(90),
      sw(296),
      sw(118),
      data.char || createDefaultStudent().char,
      data.house || '그리핀도르',
      poseId,
      sceneId
    );
    ctx.strokeStyle = '#6E4710';
    ctx.lineWidth = Math.max(1, 2 * scale);
    ctx.strokeRect(sx(62), sy(90), sw(296), sw(118));

    ctx.fillStyle = '#6B4208';
    ctx.font = `bold ${Math.round(10 * scale)}px "Noto Sans KR", sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText('✦', sx(58), sy(97));
    ctx.textAlign = 'right';
    ctx.fillText('✦', sx(362), sy(97));

    ctx.textAlign = 'center';
    ctx.fillStyle = '#49280B';
    ctx.font = `bold ${Math.round(12.5 * scale)}px "Noto Sans KR", sans-serif`;
    ctx.fillText(getReadingPoseSentence(poseId, data.name), sx(210), sy(225));

    // 본문
    ctx.textAlign = 'left';
    ctx.fillStyle = '#24160A';
    let curY = sy(256);
    ctx.font = `bold ${Math.round(13 * scale)}px "Noto Sans KR", sans-serif`;
    ctx.fillText(`날짜: ${j.date || '-'}`, sx(28), curY);
    curY += sw(20);
    ctx.fillText(`분량: ${j.chapter || '-'} (${j.pages || '-'})`, sx(28), curY);
    curY += sw(24);

    ctx.fillStyle = '#8C5223';
    ctx.fillText('-------------------------------------', sx(28), curY);
    curY += sw(20);

    const sections = [
      ['[오늘 고른 명대사]', `"${j.quote || '-'}"`],
      ['[인물의 성격이 드러나는 부분]', j.personality || '-'],
      ['[인상 깊은 장면]', j.scene || '-']
    ];
    sections.forEach(([label, body]) => {
      ctx.fillStyle = '#5C3419';
      ctx.font = `bold ${Math.round(13 * scale)}px "Noto Sans KR", sans-serif`;
      ctx.fillText(label, sx(28), curY);
      curY += sw(18);
      ctx.fillStyle = '#24160A';
      ctx.font = `${Math.round(12 * scale)}px "Gowun Batang", serif`;
      curY = wrapCanvasText(ctx, body, sx(28), curY, sw(364), sw(18), 4);
      curY += sw(10);
    });
    ctx.restore();
  }

  function buildSingleReceiptCanvas(journal) {
    const st = appState.student;
    const dt = (journal && journal.date) || getTodayISO();
    const poseObj = getDailyReadingPose(st.number, dt);
    const sceneObj = getDailyReceiptScene(st.number, dt);
    const canvas = document.createElement('canvas');
    canvas.width = 420;
    canvas.height = 680;
    const ctx = canvas.getContext('2d');
    drawReceiptOntoContext(ctx, 0, 0, 420, 680, {
      number: st.number,
      name: st.name,
      house: st.house,
      char: st.char,
      journal,
      poseId: poseObj.id,
      sceneId: sceneObj.id
    });
    return canvas;
  }

  function downloadReceiptAsPNG() {
    const st = appState.student;
    const idx = appState.currentJournalIndex >= 0 ? appState.currentJournalIndex : st.journals.length - 1;
    const journal = st.journals[idx];
    if (!journal) {
      showToast('먼저 독서 일지를 작성하고 완료해 주세요!');
      return;
    }
    const canvas = buildSingleReceiptCanvas(journal);
    try {
      const link = document.createElement('a');
      link.download = `독서인증카드_${st.number}번_${st.name}_${journal.date}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast('독서 인증 카드를 PNG로 저장했습니다!');
    } catch (err) {
      showToast('PNG 저장 중 오류가 발생했습니다.');
    }
  }

  function printSingleReceipt() {
    const st = appState.student;
    const idx = appState.currentJournalIndex >= 0 ? appState.currentJournalIndex : st.journals.length - 1;
    const journal = st.journals[idx];
    if (!journal) {
      showToast('인쇄할 독서 일지를 먼저 작성하고 완료해 주세요!');
      return;
    }
    const canvas = buildSingleReceiptCanvas(journal);
    const printArea = document.getElementById('print-only-script');
    if (!printArea) return;
    printArea.innerHTML = '';
    const img = document.createElement('img');
    img.className = 'print-single-receipt';
    img.src = canvas.toDataURL('image/png');
    printArea.appendChild(img);
    window.print();
  }

  function submitReceiptToTeacher() {
    const st = appState.student;
    if (hasSubmittedReceiptToday(st)) {
      showToast('오늘 독서 영수증은 이미 제출했습니다! (날짜별 하루 1회)');
      updateRecordsUI({ preserveForm: true });
      return;
    }
    if (!st.journals || st.journals.length === 0) {
      showToast('먼저 왼쪽에서 독서 일지를 작성해 완료한 뒤 제출해 주세요!');
      return;
    }
    const submittedAt = getTodayISO();
    let journal = null;
    if (appState.currentJournalIndex >= 0 && st.journals[appState.currentJournalIndex]) {
      journal = st.journals[appState.currentJournalIndex];
    } else {
      // 새 일지 화면인 경우 오늘 작성한 최신 일지를 우선 선택, 없으면 가장 최근 일지 선택
      const todayJournals = st.journals.filter((j) => j && j.date === submittedAt);
      journal = todayJournals.length > 0
        ? todayJournals[todayJournals.length - 1]
        : st.journals[st.journals.length - 1];
    }
    const poseDate = journal.date || submittedAt;
    const poseObj = getDailyReadingPose(st.number, poseDate);
    const sceneObj = getDailyReceiptScene(st.number, poseDate);

    const submission = {
      number: st.number,
      name: st.name,
      house: st.house,
      char: JSON.parse(JSON.stringify(st.char)),
      journal: JSON.parse(JSON.stringify(journal)),
      poseId: poseObj.id,
      sceneId: sceneObj.id,
      submittedAt,
      updatedAt: Date.now()
    };

    if (!appState.shared.submittedReceipts) appState.shared.submittedReceipts = {};
    if (!appState.shared.receiptHistory) appState.shared.receiptHistory = {};
    const receiptKey = 'num_' + st.number;
    appState.shared.submittedReceipts[receiptKey] = submission;
    const historyKey = `${st.number}_${submittedAt}`;
    appState.shared.receiptHistory[historyKey] = submission;
    st.secretRoomUnlocked = true;
    st.receiptSubmittedAt = submittedAt;

    syncStudentPathsToFirebase({
      secretRoomUnlocked: true,
      receiptSubmittedAt: submittedAt,
      name: st.name,
      house: st.house
    });
    syncSharedKeyToFirebase('submittedReceipts/' + receiptKey, submission);
    syncSharedKeyToFirebase('receiptHistory/' + historyKey, submission);
    updateRecordsUI({ preserveForm: true });
    updateHubUI();
    if (appState.teacherUnlocked && isTeacherModalOpen()) {
      renderTeacherReceiptsLiveSection();
    }
    showToast(`오늘(${submittedAt}) 독서 영수증을 제출했습니다! 오늘 하루 비밀의 방이 열립니다!`);
  }

  /* ------------------------------------------------------------------------
     10. 비밀의 방 로비 & 기숙사 꾸미기 (꾸미기 모드 토글 · 공간별 분리 채팅/로그)
     ------------------------------------------------------------------------ */
  function isOwnPlacedItem(pItem) {
    if (!pItem) return false;
    if (pItem.ownerNumber !== undefined && pItem.ownerNumber !== null) {
      return Number(pItem.ownerNumber) === Number(appState.student.number);
    }
    return pItem.owner === appState.student.name;
  }

  function appendPartyLog(zone, type, message) {
    const z = zone || 'lobby';
    if (!appState.shared.partyChats) appState.shared.partyChats = {};
    if (!Array.isArray(appState.shared.partyChats[z])) appState.shared.partyChats[z] = [];
    const st = appState.student;
    const newEntry = {
      type: type || 'chat',
      studentId: st.studentId,
      number: st.number,
      name: st.name,
      text: message,
      time: getNowTimeLabel(),
      createdAt: Date.now()
    };
    appState.shared.partyChats[z].push(newEntry);
    if (appState.shared.partyChats[z].length > 60) {
      appState.shared.partyChats[z] = appState.shared.partyChats[z].slice(-60);
    }
    safeSaveSharedLocal();
    try {
      if (appState.firebaseReady && appState.dbRef) {
        appState.dbRef.child('shared/partyChats/' + z).transaction((cur) => {
          const arr = Array.isArray(cur) ? cur.slice() : (cur && typeof cur === 'object' ? Object.values(cur) : []);
          arr.push(newEntry);
          return arr.length > 60 ? arr.slice(-60) : arr;
        }).catch(() => {
          syncSharedKeyToFirebase('partyChats/' + z, appState.shared.partyChats[z]);
        });
      }
    } catch (err) {
      syncSharedKeyToFirebase('partyChats/' + z, appState.shared.partyChats[z]);
    }
    renderPartyChat(z);
  }

  function renderPartyChat(zone) {
    const z = zone || appState.partyZone || 'lobby';
    const titleEl = document.getElementById('party-chat-title');
    const logEl = document.getElementById('party-chat-log');
    if (titleEl) {
      titleEl.textContent = z === 'lobby' ? '로비 채팅 & 출입 기록' : `${z} 기숙사 채팅 & 출입 기록`;
    }
    if (!logEl) return;
    const list = (appState.shared.partyChats && appState.shared.partyChats[z]) || [];
    logEl.innerHTML = '';
    if (list.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'small-muted';
      empty.textContent = z === 'lobby'
        ? '아직 로비 대화 기록이 없습니다. 친구들과 인사를 나누어 보세요!'
        : `아직 ${z} 기숙사방 대화 기록이 없습니다.`;
      logEl.appendChild(empty);
      return;
    }
    list.forEach((entry) => {
      const div = document.createElement('div');
      div.className = 'chat-entry ' + (entry.type === 'join' ? 'type-join' : 'type-chat');
      const strong = document.createElement('strong');
      strong.textContent = entry.type === 'join'
        ? '[입장] '
        : `${entry.number || ''}번 ${entry.name || '학생'}: `;
      const bodySpan = document.createElement('span');
      bodySpan.textContent = entry.text || '';
      const timeSpan = document.createElement('span');
      timeSpan.className = 'chat-entry-time';
      timeSpan.textContent = entry.time ? `(${entry.time})` : '';
      div.appendChild(strong);
      div.appendChild(bodySpan);
      div.appendChild(timeSpan);
      logEl.appendChild(div);
    });
    logEl.scrollTop = logEl.scrollHeight;
  }

  function getAllShopItems() {
    const items = [...BASE_SHOP_ITEMS];
    (appState.shared.teacherUpgrades || []).forEach((u) => {
      if (u.enabled && u.type === 'partyProp') {
        items.push({
          id: u.id,
          name: u.name,
          category: '선생님 특별',
          sprite: u.sprite || (u.id === 'upg_snitch' ? 'snitch' : (u.id === 'upg_floatcandle' ? 'candle' : 'custom')),
          color: u.color || '#FFD166',
          w: Number(u.w) || 14,
          h: Number(u.h) || 14,
          scale: Number(u.scale) || 1.5,
          pixels: Array.isArray(u.pixels) ? u.pixels : null
        });
      }
    });
    return items;
  }

  function renderPartyUI() {
    const zone = appState.partyZone;
    const titleEl = document.getElementById('party-zone-title');
    const descEl = document.getElementById('party-zone-desc');
    const backLobbyBtn = document.getElementById('btn-party-return-lobby');
    const doorBar = document.getElementById('party-door-buttons');
    const cancelBtn = document.getElementById('btn-cancel-placement');
    const hintEl = document.getElementById('party-placement-hint');
    const decBtn = document.getElementById('btn-toggle-decorate');
    const layoutGrid = document.getElementById('party-layout-grid');
    const shopPanel = document.getElementById('party-shop-panel');

    if (titleEl) {
      titleEl.textContent = zone === 'lobby' ? '비밀의 방 로비' : `${zone} 비밀 공간`;
    }
    if (descEl) {
      descEl.textContent = '???';
    }
    if (backLobbyBtn) backLobbyBtn.classList.toggle('hidden', zone === 'lobby');
    if (doorBar) doorBar.classList.toggle('hidden', zone !== 'lobby');

    if (decBtn) {
      decBtn.textContent = appState.decorateMode ? '꾸미기 모드: 켜짐 ✎' : '꾸미기 모드: 꺼짐 🔒';
      decBtn.className = 'pixel-btn btn-small ' + (appState.decorateMode ? 'btn-gold' : '');
    }
    if (layoutGrid) layoutGrid.classList.toggle('decorate-off', !appState.decorateMode);
    if (shopPanel) {
      shopPanel.classList.toggle('hidden', !appState.decorateMode);
      shopPanel.classList.toggle('shop-locked', !appState.decorateMode);
    }

    renderPartyChat(zone);

    const placed = (appState.shared.partyRooms && appState.shared.partyRooms[zone]) || [];
    if (!appState.decorateMode) {
      if (cancelBtn) cancelBtn.classList.add('hidden');
      if (hintEl) hintEl.textContent = '현재 보기/대화 모드입니다. 상단의 [꾸미기 모드] 버튼을 켜야 소품을 구매하거나 배치·이동할 수 있어요.';
    } else if (appState.movingPlacedIndex !== null && placed[appState.movingPlacedIndex]) {
      if (cancelBtn) cancelBtn.classList.remove('hidden');
      if (hintEl) hintEl.textContent = `[${placed[appState.movingPlacedIndex].name}] 이동 중! 방 안의 새 위치를 클릭하세요.`;
    } else if (appState.pendingShopItem) {
      if (cancelBtn) cancelBtn.classList.remove('hidden');
      if (hintEl) hintEl.textContent = `[${appState.pendingShopItem.name}] 선택됨! 방 안을 클릭해 배치하세요.`;
    } else {
      if (cancelBtn) cancelBtn.classList.add('hidden');
      if (hintEl) hintEl.textContent = '꾸미기 모드가 켜졌습니다! 소품(1 갈레온)을 고른 뒤 방 안을 클릭해 놓거나 내 소품을 옮겨 보세요.';
    }

    // 상점 목록
    const shopGrid = document.getElementById('party-shop-grid');
    if (shopGrid) {
      shopGrid.innerHTML = '';
      getAllShopItems().forEach((item) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'shop-item-card' + (appState.pendingShopItem && appState.pendingShopItem.id === item.id ? ' selected' : '');

        const cvs = document.createElement('canvas');
        cvs.width = 40;
        cvs.height = 40;
        const iw = item.w || 16;
        const ih = item.h || 16;
        const thumbScale = Math.min(2.2, 34 / Math.max(iw, ih));
        const ox = Math.round((40 - iw * thumbScale) / 2);
        const oy = Math.round((40 - ih * thumbScale) / 2);
        drawPixelPropSprite(cvs.getContext('2d'), item.sprite, ox, oy, thumbScale, item.color, item.pixels);

        const nm = document.createElement('span');
        nm.className = 'shop-item-name';
        nm.textContent = item.name;

        const pr = document.createElement('span');
        pr.className = 'shop-item-price';
        pr.textContent = `${item.category} · 1 갈레온`;

        card.appendChild(cvs);
        card.appendChild(nm);
        card.appendChild(pr);
        card.addEventListener('click', () => {
          if (!appState.decorateMode) {
            showToast('먼저 상단에서 [꾸미기 모드]를 켜 주세요!');
            return;
          }
          if (appState.student.galleons < 1) {
            showToast('갈레온이 부족합니다! 기록의 방에서 독서 일지를 작성해 갈레온을 모으세요.');
            return;
          }
          appState.movingPlacedIndex = null;
          appState.pendingShopItem = item;
          renderPartyUI();
        });
        shopGrid.appendChild(card);
      });
    }

    // 배치된 소품 목록 (꾸미기 모드 ON + 직접 배치한 학생만 이동/삭제 가능)
    const placedList = document.getElementById('party-placed-list');
    if (placedList) {
      placedList.innerHTML = '';
      if (placed.length === 0) {
        placedList.innerHTML = '<span class="small-muted">아직 놓인 소품이 없습니다.</span>';
      } else {
        placed.forEach((pItem, idx) => {
          const pill = document.createElement('span');
          pill.className = 'placed-pill';
          const ownerTag = pItem.owner ? ` (${pItem.owner})` : '';
          pill.textContent = `${pItem.name}${ownerTag} `;

          if (appState.decorateMode && isOwnPlacedItem(pItem)) {
            const moveBtn = document.createElement('button');
            moveBtn.type = 'button';
            moveBtn.className = 'btn-move-prop';
            moveBtn.textContent = '이동';
            moveBtn.title = '다른 위치로 이동';
            moveBtn.addEventListener('click', () => {
              appState.pendingShopItem = null;
              appState.movingPlacedIndex = idx;
              renderPartyUI();
            });
            pill.appendChild(moveBtn);

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'btn-del-prop';
            delBtn.textContent = '삭제';
            delBtn.title = '삭제하기';
            delBtn.addEventListener('click', () => {
              appState.shared.partyRooms[zone].splice(idx, 1);
              appState.movingPlacedIndex = null;
              syncSharedKeyToFirebase('partyRooms/' + zone, appState.shared.partyRooms[zone]);
              renderPartyUI();
              showToast('배치한 소품을 삭제했습니다.');
            });
            pill.appendChild(delBtn);
          }
          placedList.appendChild(pill);
        });
      }
    }
  }

  function tryEnterHouseDoor(houseName) {
    if (appState.student.house !== houseName) {
      showToast(`잠겨 있습니다! ${houseName} 기숙사 학생만 들어갈 수 있습니다.`);
      return;
    }
    appState.partyZone = houseName;
    appState.pendingShopItem = null;
    appState.movingPlacedIndex = null;
    syncPartyVisitorPresence();
    appendPartyLog(houseName, 'join', `${appState.student.number}번 ${appState.student.name}님이 ${houseName} 공간에 입장했습니다.`);
    renderPartyUI();
    showToast(`${houseName} 비밀 공간에 입장했습니다!`);
  }

  /* ------------------------------------------------------------------------
     11. 시험의 방 (순차 잠금, 미니 편지함, 편지 봉투 애니메이션)
     ------------------------------------------------------------------------ */
  function renderExamRoom() {
    const st = appState.student;
    const passed = st.passedExams || {};
    const passedKeys = Object.keys(passed).map(Number).sort((a, b) => a - b);

    const countLbl = document.getElementById('passed-count-label');
    if (countLbl) countLbl.textContent = `통과: ${passedKeys.length} / 8`;

    const tray = document.getElementById('passed-letters-list');
    if (tray) {
      tray.innerHTML = '';
      if (passedKeys.length === 0) {
        tray.innerHTML = '<span class="empty-tray-msg">아직 통과한 시험이 없습니다. 아래 첫 번째 시험에 도전해 보세요!</span>';
      } else {
        passedKeys.forEach((examId) => {
          const info = passed[String(examId)];
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'mini-letter-btn';
          btn.innerHTML = `<span class="px-icon">${SVG_ICONS.envelope}</span><span>제${examId}시험 통과 (${info.score}점)</span>`;
          btn.addEventListener('click', () => {
            openExamReportModal(examId, info.score, info.correct, info.total, true);
          });
          tray.appendChild(btn);
        });
      }
    }

    // 현재 도전 가능한 단 1개의 시험 찾기
    let nextExam = null;
    for (let i = 1; i <= EXAMS_DATA.length; i++) {
      if (!passed[String(i)]) {
        nextExam = EXAMS_DATA[i - 1];
        break;
      }
    }

    const container = document.getElementById('current-exam-container');
    if (!container) return;

    if (!nextExam) {
      document.getElementById('exam-stage-badge').textContent = '전 과정 수료';
      document.getElementById('exam-title').textContent = '모든 마법 시험을 통과했습니다!';
      document.getElementById('exam-subtitle').textContent = '위 편지함에서 통과한 시험의 성적표 편지를 언제든 다시 열어볼 수 있습니다.';
      document.getElementById('exam-answered-count').textContent = '8 / 8 완료';
      document.getElementById('exam-questions-list').innerHTML =
        '<div class="parchment-card" style="text-align:center; padding:24px;"><strong>훌륭합니다!</strong> 1권 원작 시험부터 극본 구성요소 시험까지 모두 마쳤습니다. 이제 극본의 방에서 멋진 연극을 완성해 보세요!</div>';
      document.getElementById('btn-submit-exam').classList.add('hidden');
      return;
    }

    document.getElementById('btn-submit-exam').classList.remove('hidden');
    document.getElementById('exam-stage-badge').textContent = nextExam.badge;
    document.getElementById('exam-title').textContent = nextExam.title;
    document.getElementById('exam-subtitle').textContent = nextExam.subtitle;
    document.getElementById('exam-warning-text').textContent = '';

    const qList = document.getElementById('exam-questions-list');
    qList.innerHTML = '';

    const updateProgress = () => {
      let answered = 0;
      nextExam.questions.forEach((_, idx) => {
        if (qList.querySelector(`input[name="exam_q_${idx}"]:checked`)) answered++;
      });
      document.getElementById('exam-answered-count').textContent = `${answered} / ${nextExam.questions.length} 답변`;
    };

    nextExam.questions.forEach((item, idx) => {
      const card = document.createElement('div');
      card.className = 'question-card';

      const title = document.createElement('div');
      title.className = 'question-title';
      title.textContent = `${idx + 1}. ${item.q}`;
      card.appendChild(title);

      if (item.excerpt) {
        const exc = document.createElement('div');
        exc.className = 'question-excerpt';
        exc.textContent = item.excerpt;
        card.appendChild(exc);
      }

      const choicesDiv = document.createElement('div');
      choicesDiv.className = 'choices-grid' + (item.c.length === 3 ? ' cols-3' : '');

      item.c.forEach((choiceText, cIdx) => {
        const lbl = document.createElement('label');
        lbl.className = 'choice-label';
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = `exam_q_${idx}`;
        radio.value = String(cIdx);
        radio.addEventListener('change', () => {
          choicesDiv.querySelectorAll('.choice-label').forEach((el) => el.classList.remove('selected'));
          lbl.classList.add('selected');
          updateProgress();
        });
        const span = document.createElement('span');
        span.textContent = choiceText;
        lbl.appendChild(radio);
        lbl.appendChild(span);
        choicesDiv.appendChild(lbl);
      });

      card.appendChild(choicesDiv);
      qList.appendChild(card);
    });

    updateProgress();
    container.dataset.activeExamId = String(nextExam.id);
  }

  function submitActiveExam() {
    const container = document.getElementById('current-exam-container');
    const examId = Number(container && container.dataset.activeExamId);
    const exam = EXAMS_DATA.find((e) => e.id === examId);
    if (!exam) return;

    const qList = document.getElementById('exam-questions-list');
    let missing = [];
    let correct = 0;

    exam.questions.forEach((item, idx) => {
      const checked = qList.querySelector(`input[name="exam_q_${idx}"]:checked`);
      if (!checked) {
        missing.push(idx + 1);
      } else if (Number(checked.value) === item.a) {
        correct++;
      }
    });

    if (missing.length > 0) {
      document.getElementById('exam-warning-text').textContent = `아직 풀지 않은 문항이 있습니다 (${missing.length}개 남음).`;
      showToast('15문항을 모두 선택한 뒤 제출해 주세요!');
      return;
    }

    const total = exam.questions.length;
    const score = Math.round((correct / total) * 100);
    const passed = score >= 80;

    if (passed) {
      const examRecord = {
        score,
        correct,
        total,
        date: getTodayISO()
      };
      appState.student.passedExams[String(exam.id)] = examRecord;
      const newlyUnlocked = reconcileCosmeticUnlocks(appState.student);
      syncStudentPathsToFirebase({
        ['passedExams/' + exam.id]: examRecord,
        unlockedCosmetics: appState.student.unlockedCosmetics,
        number: appState.student.number,
        studentId: appState.student.studentId
      });
      if (newlyUnlocked.length > 0) {
        const names = newlyUnlocked.map((u) => u.label).join(', ');
        showToast(`제${exam.id}시험 통과! 꾸미기 아이템 [${names}] 해금!`);
      }
    }

    openExamReportModal(exam.id, score, correct, total, false);
  }

  function openExamReportModal(examId, score, correct, total, fromHistory) {
    const passed = score >= 80;
    appState.examReactionMode = passed ? 'happy' : 'cry';

    document.getElementById('report-badge').textContent = fromHistory ? '통과 성적표 보관함' : '호그와트 공식 성적표';
    document.getElementById('report-exam-title').textContent = `제${examId}시험 성적 통지서`;
    document.getElementById('report-score-number').textContent = `${score}점`;
    document.getElementById('report-correct-count').textContent = `${total}문항 중 ${correct}문항 정답`;

    const banner = document.getElementById('report-pass-banner');
    banner.className = 'pass-banner ' + (passed ? 'pass' : 'fail');
    banner.textContent = passed
      ? (examId >= 8 ? '축하합니다! 모든 시험을 통과했습니다!' : '합격! 다음 단계 시험이 열렸습니다!')
      : '아쉽네요! 80점 이상이어야 다음 시험이 열립니다. 다시 도전해 보세요!';

    document.getElementById('report-reaction-caption').textContent = passed ? '기쁨의 점프!' : '아쉬워서 눈물이 주르륵...';

    const envBox = document.getElementById('envelope-anim-box');
    envBox.classList.remove('animating');
    void envBox.offsetWidth; // reflow trigger
    envBox.classList.add('animating');

    document.getElementById('modal-exam-report').classList.remove('hidden');
  }

  /* ------------------------------------------------------------------------
     12. 극본의 방 (4개 기숙사 무대 실시간 공동 동기화 · 시작 문구 자동 추천)
     ------------------------------------------------------------------------ */
  const SCRIPT_STARTERS = {
    '해설': [
      '어두운 밤, 호그와트 성 복도에 은은한 촛불이 흔들린다.',
      '신입생들이 모인 기숙사 휴게실, 모두가 숨죽여 모인다.',
      '드디어 운명의 문 앞, 세 친구가 긴장된 표정으로 서 있다.'
    ],
    '대사': [
      '얘들아, 오늘 밤 꼭 확인해야 할 비밀이 있어!',
      '걱정 마, 우리가 힘을 합치면 분명 해낼 수 있을 거야.',
      '잠깐! 저쪽 복도에서 발소리가 들리지 않아?'
    ],
    '지문': [
      '작은 목소리로 주변을 조심스레 두리번거리며',
      '눈을 반짝이며 힘차게 고개를 끄덕인다.',
      '지팡이를 꼭 쥔 채 앞으로 한 걸음 조심스레 내딛는다.'
    ]
  };
  let lastAutoStarterText = '';
  let liveScriptSyncTimer = null;

  function syncStagePartLive(house, partKey) {
    const stage = appState.shared.stages && appState.shared.stages[house];
    const part = stage && stage.parts && stage.parts[partKey];
    if (!part) return;
    const blocks = ensurePartBlocks(part);
    part.blocks = blocks;
    part.body = compileBlocksToBody(blocks);
    part.updatedAt = getNowTimeLabel();
    part.lastEditor = `${appState.student.number}번 ${appState.student.name}`;
    syncSharedKeyToFirebase(`stages/${house}/parts/${partKey}`, part);
  }

  function scheduleStagePartLiveSync(house, partKey) {
    clearTimeout(liveScriptSyncTimer);
    liveScriptSyncTimer = setTimeout(() => {
      syncStagePartLive(house, partKey);
      const banner = document.getElementById('stage-live-sync-banner');
      const part = appState.shared.stages[house] && appState.shared.stages[house].parts[partKey];
      if (banner && part) {
        banner.textContent = `실시간 모둠 공동 작업 중 · 최근 수정: ${part.lastEditor || '-'} (${part.updatedAt || ''})`;
      }
    }, 320);
  }
  function ensurePartBlocks(part) {
    if (!part) return [];
    if (Array.isArray(part.blocks)) return part.blocks;
    // 기존 텍스트 극본이 있으면 줄 단위로 블록 자동 변환
    const parsed = [];
    if (part.body && part.body.trim()) {
      part.body.split('\n').forEach((line) => {
        const trimmed = line.trim();
        if (!trimmed) return;
        if (trimmed.startsWith('[해설]')) {
          parsed.push({ type: '해설', speaker: '', text: trimmed.replace(/^\[해설\]\s*/, '') });
        } else if (trimmed.startsWith('(') && trimmed.endsWith(')')) {
          parsed.push({ type: '지문', speaker: '', text: trimmed.slice(1, -1) });
        } else if (trimmed.includes(':')) {
          const colonIdx = trimmed.indexOf(':');
          parsed.push({
            type: '대사',
            speaker: trimmed.slice(0, colonIdx).trim(),
            text: trimmed.slice(colonIdx + 1).trim()
          });
        } else {
          parsed.push({ type: '해설', speaker: '', text: trimmed });
        }
      });
    }
    part.blocks = parsed;
    return part.blocks;
  }

  function compileBlocksToBody(blocks) {
    if (!Array.isArray(blocks) || blocks.length === 0) return '';
    return blocks.map((b) => {
      if (b.type === '대사') return `${b.speaker || '인물'}: ${b.text || ''}`;
      if (b.type === '지문') return `(${b.text || ''})`;
      return `[해설] ${b.text || ''}`;
    }).join('\n');
  }

  function renderScriptBlocksStack(house, partKey) {
    const stackWrap = document.getElementById('script-blocks-stack');
    if (!stackWrap) return;
    const stage = appState.shared.stages[house];
    const part = stage && stage.parts && stage.parts[partKey];
    const blocks = ensurePartBlocks(part);

    stackWrap.innerHTML = '';
    if (blocks.length === 0) {
      stackWrap.innerHTML = '<div class="small-muted" style="text-align:center; padding:12px;">아직 쌓인 블록이 없습니다. 위에서 해설·대사·지문 블록을 추가해 보세요!</div>';
      return;
    }

    blocks.forEach((b, idx) => {
      const card = document.createElement('div');
      card.className = `script-block-card type-${b.type}`;

      const head = document.createElement('div');
      head.className = 'block-card-head';

      const badge = document.createElement('span');
      badge.className = `block-badge type-${b.type}`;
      badge.textContent = b.type === '대사' ? `대사 · ${b.speaker || '인물'}` : b.type;
      head.appendChild(badge);

      const actions = document.createElement('div');
      actions.className = 'block-card-actions';

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'pixel-btn btn-small';
      upBtn.textContent = '▲';
      upBtn.disabled = idx === 0;
      upBtn.addEventListener('click', () => {
        const tmp = blocks[idx - 1];
        blocks[idx - 1] = blocks[idx];
        blocks[idx] = tmp;
        syncStagePartLive(house, partKey);
        renderScriptBlocksStack(house, partKey);
      });

      const downBtn = document.createElement('button');
      downBtn.type = 'button';
      downBtn.className = 'pixel-btn btn-small';
      downBtn.textContent = '▼';
      downBtn.disabled = idx === blocks.length - 1;
      downBtn.addEventListener('click', () => {
        const tmp = blocks[idx + 1];
        blocks[idx + 1] = blocks[idx];
        blocks[idx] = tmp;
        syncStagePartLive(house, partKey);
        renderScriptBlocksStack(house, partKey);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'pixel-btn btn-small btn-danger';
      delBtn.textContent = '✕';
      delBtn.addEventListener('click', () => {
        blocks.splice(idx, 1);
        syncStagePartLive(house, partKey);
        renderScriptBlocksStack(house, partKey);
      });

      actions.appendChild(upBtn);
      actions.appendChild(downBtn);
      actions.appendChild(delBtn);
      head.appendChild(actions);
      card.appendChild(head);

      const editRow = document.createElement('div');
      editRow.className = 'block-card-edit-row';
      if (b.type === '대사') {
        const spInp = document.createElement('input');
        spInp.type = 'text';
        spInp.className = 'pixel-input';
        spInp.style.width = '110px';
        spInp.value = b.speaker || '';
        spInp.placeholder = '인물';
        spInp.addEventListener('input', (e) => {
          b.speaker = e.target.value;
          badge.textContent = `대사 · ${b.speaker || '인물'}`;
          scheduleStagePartLiveSync(house, partKey);
        });
        editRow.appendChild(spInp);
      }

      const txtInp = document.createElement('input');
      txtInp.type = 'text';
      txtInp.className = 'pixel-input';
      txtInp.value = b.text || '';
      txtInp.addEventListener('input', (e) => {
        b.text = e.target.value;
        scheduleStagePartLiveSync(house, partKey);
      });
      editRow.appendChild(txtInp);
      card.appendChild(editRow);

      stackWrap.appendChild(card);
    });
  }

  function setScriptBlockType(bType) {
    appState.activeBlockType = bType;
    document.querySelectorAll('.block-type-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-btype') === bType);
    });
    const spWrap = document.getElementById('block-speaker-wrap');
    const lbl = document.getElementById('script-block-input-label');
    const txt = document.getElementById('script-block-text');
    const chipsWrap = document.getElementById('script-starter-chips');
    const starters = SCRIPT_STARTERS[bType] || SCRIPT_STARTERS['해설'];

    if (spWrap) spWrap.classList.toggle('hidden', bType !== '대사');
    if (lbl) {
      if (bType === '대사') lbl.textContent = '대사 내용 (인물이 직접 하는 말)';
      else if (bType === '지문') lbl.textContent = '지문 내용 (인물의 표정·행동·말투)';
      else lbl.textContent = '해설 내용 (때와 곳, 무대 상황)';
    }
    if (txt) {
      const cur = (txt.value || '').trim();
      const allStarterSet = Object.values(SCRIPT_STARTERS).flat();
      if (!cur || cur === lastAutoStarterText || allStarterSet.includes(cur)) {
        txt.value = starters[0];
        lastAutoStarterText = starters[0];
      }
      txt.placeholder = '예: ' + starters[0];
    }
    if (chipsWrap) {
      chipsWrap.innerHTML = '';
      starters.forEach((phrase, i) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'starter-chip-btn';
        chip.textContent = `추천 ${i + 1}: ${phrase.slice(0, 18)}${phrase.length > 18 ? '…' : ''}`;
        chip.addEventListener('click', () => {
          if (txt) {
            txt.value = phrase;
            lastAutoStarterText = phrase;
            txt.focus();
          }
        });
        chipsWrap.appendChild(chip);
      });
    }
  }

  function switchScriptView(viewName) {
    appState.scriptView = viewName === 'merge' ? 'merge' : 'write';
    document.querySelectorAll('.script-view-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-script-view') === appState.scriptView);
    });
    const writeEl = document.getElementById('script-view-write');
    const mergeEl = document.getElementById('script-view-merge');
    if (writeEl) writeEl.classList.toggle('hidden', appState.scriptView !== 'write');
    if (mergeEl) mergeEl.classList.toggle('hidden', appState.scriptView !== 'merge');

    if (appState.scriptView === 'merge') {
      const prev = document.getElementById('merged-script-preview');
      if (prev) prev.textContent = buildMergedScriptText(appState.currentStageHouse);
    }
  }

  function renderScriptRoom() {
    const house = appState.currentStageHouse;
    const stage = appState.shared.stages[house];
    if (!stage) return;

    switchScriptView(appState.scriptView || 'write');

    document.querySelectorAll('.stage-tab').forEach((tab) => {
      tab.classList.toggle('active', tab.getAttribute('data-stage-house') === house);
    });

    Object.keys(HOUSES).forEach((hName) => {
      const stg = appState.shared.stages[hName];
      const dot = document.getElementById('stage-dot-' + hName);
      if (dot && stg && stg.parts) {
        const anyDone = Object.values(stg.parts).some((p) => p.uploaded);
        dot.classList.toggle('done', anyDone);
      }
    });

    document.getElementById('stage-current-title').textContent = `${house} 무대 대본 작업실`;
    const uploadedCount = Object.values(stage.parts).filter((p) => p.uploaded).length;
    document.getElementById('stage-upload-badge').textContent = uploadedCount > 0 ? `${uploadedCount}/4 막 업로드 완료` : '대기 중';

    // 등장인물 목록
    const castContainer = document.getElementById('cast-list-container');
    castContainer.innerHTML = '';
    (stage.cast || []).forEach((c, idx) => {
      const chip = document.createElement('span');
      chip.className = 'cast-chip';
      chip.textContent = `${c.role}: ${c.actor} `;
      const del = document.createElement('button');
      del.type = 'button';
      del.textContent = '✕';
      del.addEventListener('click', () => {
        stage.cast.splice(idx, 1);
        syncSharedKeyToFirebase(`stages/${house}/cast`, stage.cast);
        renderScriptRoom();
      });
      chip.appendChild(del);
      castContainer.appendChild(chip);
    });

    // 선택된 부분 불러오기 + 커서 유지(입력 중 덮어쓰기 방지)
    const partSel = document.getElementById('script-part-select');
    const partKey = partSel.value || 'part1';
    const part = stage.parts[partKey];
    const banner = document.getElementById('stage-live-sync-banner');
    if (banner) {
      banner.textContent = (part && part.lastEditor)
        ? `실시간 모둠 공동 작업 중 · 최근 수정: ${part.lastEditor} (${part.updatedAt || ''})`
        : '실시간 모둠 공동 작업 중 · 같은 기숙사 친구의 블록 수정이 즉시 반영됩니다.';
    }

    const activeEl = document.activeElement;
    const authInp = document.getElementById('script-author-input');
    const topicInp = document.getElementById('script-topic-input');
    const stackWrap = document.getElementById('script-blocks-stack');
    const editingInsideStack = Boolean(stackWrap && activeEl && stackWrap.contains(activeEl));

    if (part) {
      if (authInp && activeEl !== authInp) {
        authInp.value = part.author || `${appState.student.number}번 ${appState.student.name}`;
      }
      if (topicInp && activeEl !== topicInp) {
        topicInp.value = part.topic || '';
      }
      if (!editingInsideStack) {
        renderScriptBlocksStack(house, partKey);
      }
    }

    const chipsWrap = document.getElementById('script-starter-chips');
    if (chipsWrap && chipsWrap.children.length === 0) {
      setScriptBlockType(appState.activeBlockType || '해설');
    }

    // 업로드 현황 목록
    const statusBox = document.getElementById('stage-parts-status');
    statusBox.innerHTML = '';
    Object.keys(stage.parts).forEach((k) => {
      const p = stage.parts[k];
      const row = document.createElement('div');
      row.className = 'part-status-item';
      row.innerHTML = `
        <div>
          <strong>${p.label}</strong>
          <div class="small-muted">주제: ${p.topic || '미정'} · 작성: ${p.author || '-'}</div>
        </div>
        <span class="door-badge" style="background:${p.uploaded ? '#2E7D52' : '#8C5223'}">${p.uploaded ? '업로드 완료' : '미작성'}</span>
      `;
      row.addEventListener('click', () => {
        partSel.value = k;
        renderScriptRoom();
      });
      statusBox.appendChild(row);
    });
  }

  function buildMergedScriptText(house) {
    const stage = appState.shared.stages[house];
    if (!stage) return '';
    const lines = [];
    lines.push(`==================================================`);
    lines.push(`  [${house} 기숙사 연말 연극 최종 대본]`);
    lines.push(`  원작: 해리 포터와 마법사의 돌 (초등 5학년 2학기 국어)`);
    lines.push(`==================================================`);
    lines.push('');
    lines.push('■ 등장인물 배정');
    (stage.cast || []).forEach((c) => {
      lines.push(`  - ${c.role} : ${c.actor}`);
    });
    lines.push('');

    ['part1', 'part2', 'part3', 'part4'].forEach((k) => {
      const p = stage.parts[k];
      const compiled = p.blocks && p.blocks.length > 0 ? compileBlocksToBody(p.blocks) : p.body;
      lines.push(`--------------------------------------------------`);
      lines.push(`■ ${p.label}`);
      lines.push(`  · 모둠 주제: ${p.topic || '(작성 전)'}`);
      lines.push(`  · 담당 모둠원: ${p.author || '-'}`);
      lines.push(`--------------------------------------------------`);
      lines.push(compiled ? compiled : '(아직 업로드된 블록 대본이 없습니다.)');
      lines.push('');
    });

    return lines.join('\n');
  }

  function exportMergedScriptAsPNG(house) {
    const fullText = buildMergedScriptText(house);
    const rawLines = fullText.split('\n');

    // 줄 수에 맞춰 넉넉한 고해상도 양피지 두루마리 캔버스 생성
    const measureCanvas = document.createElement('canvas');
    const mctx = measureCanvas.getContext('2d');
    mctx.font = '20px "Gowun Batang", serif';

    const wrappedLines = [];
    rawLines.forEach((ln) => {
      if (!ln) {
        wrappedLines.push('');
        return;
      }
      let cur = '';
      for (let i = 0; i < ln.length; i++) {
        const test = cur + ln[i];
        if (mctx.measureText(test).width > 960 && cur.length > 0) {
          wrappedLines.push(cur);
          cur = ln[i];
        } else {
          cur = test;
        }
      }
      if (cur) wrappedLines.push(cur);
    });

    const lineH = 30;
    const canvas = document.createElement('canvas');
    canvas.width = 1120;
    canvas.height = Math.max(900, 150 + wrappedLines.length * lineH + 70);
    const ctx = canvas.getContext('2d');

    // 양피지 배경 & 이중 픽셀 테두리
    ctx.fillStyle = '#FAF1DA';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#3A2416';
    ctx.lineWidth = 8;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
    ctx.strokeStyle = '#8A5328';
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);

    // 엠블럼 & 본문
    drawHouseEmblem(ctx, house, 54, 42, 4);
    ctx.fillStyle = '#2B190D';
    ctx.font = 'bold 28px "Gowun Batang", serif';
    ctx.fillText(`${house} 연말 연극 최종 대본`, 115, 76);

    let y = 135;
    wrappedLines.forEach((ln) => {
      if (ln.startsWith('■')) {
        ctx.fillStyle = '#7B2D1A';
        ctx.font = 'bold 22px "Gowun Batang", serif';
      } else if (ln.startsWith('[해설]')) {
        ctx.fillStyle = '#1D5937';
        ctx.font = 'bold 20px "Gowun Batang", serif';
      } else if (ln.startsWith('(') && ln.endsWith(')')) {
        ctx.fillStyle = '#8A5C12';
        ctx.font = '20px "Gowun Batang", serif';
      } else {
        ctx.fillStyle = '#2B190D';
        ctx.font = '20px "Gowun Batang", serif';
      }
      ctx.fillText(ln, 64, y);
      y += lineH;
    });

    try {
      const link = document.createElement('a');
      link.download = `${house}_호그와트_최종극본.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast(`${house} 최종 극본을 PNG 이미지로 저장했습니다!`);
    } catch (err) {
      showToast('극본 PNG 저장 중 오류가 발생했습니다.');
    }
  }

  /* ------------------------------------------------------------------------
     13. 커스터마이징 모달 & 선생님 모드
     ------------------------------------------------------------------------ */
  function getStudentUnlockedAccessories(studentNumber) {
    const unlocks = (appState.shared.studentUnlocks && appState.shared.studentUnlocks[String(studentNumber)]) || {};
    const list = [];
    EXCLUSIVE_ACCESSORIES.forEach((acc) => {
      if (unlocks[acc.id]) list.push({ id: acc.id, label: acc.label });
    });
    (appState.shared.teacherUpgrades || []).forEach((u) => {
      if (u.enabled && u.type === 'accessory' && unlocks[u.id]) {
        list.push({ id: u.id, label: u.name });
      }
    });
    return list;
  }

  function renderCustomizeModal() {
    const st = appState.student;
    reconcileCosmeticUnlocks(st);
    const ch = st.char;
    const streak = st.readingStreak || getStudentReadingStreak(st);
    const passedCount = Object.keys(st.passedExams || {}).length;
    const lockableAll = [...OUTFIT_STYLES, ...ACCESSORIES, ...CHAR_EFFECTS].filter((it) => it.unlockType && it.unlockType !== 'free');
    const unlockedCount = lockableAll.filter((it) => isCosmeticUnlocked(st, it)).length;

    const sumEl = document.getElementById('customize-unlock-summary');
    if (sumEl) {
      sumEl.innerHTML =
        `<span>시험 통과: ${passedCount} / 8</span>` +
        `<span>독서일지 연속: ${streak.current}일 (최고 ${streak.max}일)</span>` +
        `<span>꾸미기 해금: ${unlockedCount} / ${lockableAll.length}</span>`;
    }

    const houseLbl = document.getElementById('customize-house-label');
    if (houseLbl) houseLbl.textContent = `기숙사 : ${getHouseAnimalLabel(st.house)}`;
    const numLocked = document.getElementById('cust-number-locked');
    if (numLocked) numLocked.value = `${st.number}번 (고정)`;

    document.getElementById('cust-name').value = st.name;
    document.getElementById('btn-toggle-walk').textContent = appState.customizeWalk ? '걷기: 켜짐' : '걷기: 꺼짐';
    document.getElementById('cust-hair-color-picker').value = ch.hairColor || '#221A18';

    const renderSwatchOptions = (wrapId, colors, activeCol, onSelect) => {
      const wrap = document.getElementById(wrapId);
      if (!wrap) return;
      wrap.innerHTML = '';
      const cur = (activeCol || '').toLowerCase();
      colors.forEach((col) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch-btn' + (cur === col.toLowerCase() ? ' active' : '');
        b.style.background = col;
        b.addEventListener('click', () => { onSelect(col); renderCustomizeModal(); });
        wrap.appendChild(b);
      });
    };

    const renderTileOptions = (wrapId, items, activeId, onSelect, checkLock) => {
      const wrap = document.getElementById(wrapId);
      if (!wrap) return;
      wrap.innerHTML = '';
      items.forEach((item) => {
        const unlocked = checkLock ? isCosmeticUnlocked(st, item) : true;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pixel-tile' + (unlocked && activeId === item.id ? ' active' : '') + (unlocked ? '' : ' locked');
        if (unlocked) {
          b.textContent = item.label;
          b.addEventListener('click', () => { onSelect(item.id); renderCustomizeModal(); });
        } else {
          const hint = getCosmeticLockLabel(item, streak.current);
          b.innerHTML = `<span>🔒 ${item.label}</span><small class="unlock-hint">${hint}</small>`;
          b.addEventListener('click', () => {
            showToast(`🔒 ${item.label}: ${hint}`);
          });
        }
        wrap.appendChild(b);
      });
    };

    renderSwatchOptions('opt-skin-tones', SKIN_TONES, ch.skin, (col) => { ch.skin = col; });
    renderTileOptions('opt-hair-styles', HAIR_STYLES, ch.hairStyle, (id) => { ch.hairStyle = id; }, false);
    renderSwatchOptions('opt-hair-colors', HAIR_COLORS, ch.hairColor, (col) => { ch.hairColor = col; });
    renderTileOptions('opt-eye-shapes', EYE_SHAPES, ch.eyeShape, (id) => { ch.eyeShape = id; }, false);
    renderSwatchOptions('opt-eye-colors', EYE_COLORS, ch.eyeColor, (col) => { ch.eyeColor = col; });
    renderTileOptions('opt-blush-levels', BLUSH_LEVELS, ch.blush || 'soft', (id) => { ch.blush = id; }, false);
    renderTileOptions('opt-outfits', OUTFIT_STYLES, ch.outfit || 'robe', (id) => { ch.outfit = id; }, true);
    renderTileOptions('opt-accessories', ACCESSORIES, ch.accessory, (id) => { ch.accessory = id; }, true);
    renderTileOptions('opt-char-effects', CHAR_EFFECTS, ch.effect || 'none', (id) => { ch.effect = id; }, true);

    // 선생님 개별 지급 해금 액세서리
    const upgAccWrap = document.getElementById('opt-teacher-accessories');
    const unlockedList = getStudentUnlockedAccessories(st.number);
    upgAccWrap.innerHTML = '';
    if (unlockedList.length === 0) {
      upgAccWrap.innerHTML = '<span class="small-muted" style="grid-column:1/-1;">선생님께서 개별 지급해 주신 특별 액세서리가 아직 없습니다.</span>';
    } else {
      const noneBtn = document.createElement('button');
      noneBtn.type = 'button';
      noneBtn.className = 'pixel-tile' + (!ch.teacherAccessory ? ' active' : '');
      noneBtn.textContent = '미착용';
      noneBtn.addEventListener('click', () => { ch.teacherAccessory = ''; renderCustomizeModal(); });
      upgAccWrap.appendChild(noneBtn);

      unlockedList.forEach((u) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'pixel-tile' + (ch.teacherAccessory === u.id ? ' active' : '');
        b.textContent = u.label;
        b.addEventListener('click', () => { ch.teacherAccessory = u.id; renderCustomizeModal(); });
        upgAccWrap.appendChild(b);
      });
    }
  }

  /* ------------------------------------------------------------------------
     13-B. 선생님 모드: 16x16 미니 픽셀 그림판(투명 배경) & 9분할 영수증 출력
     ------------------------------------------------------------------------ */
  function renderPixelPaintStudio() {
    const canvas = document.getElementById('pixel-paint-canvas');
    const prevCanvas = document.getElementById('paint-preview-canvas');
    const ctxPreview = document.getElementById('paint-context-preview');
    const ps = appState.paint;

    if (canvas) {
      const ctx = canvas.getContext('2d');
      const cell = canvas.width / 16;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 투명도 안내용 연한 격자
      for (let py = 0; py < 16; py++) {
        for (let px = 0; px < 16; px++) {
          ctx.fillStyle = ((px + py) % 2 === 0) ? '#FFFDF7' : '#EFE8D5';
          ctx.fillRect(px * cell, py * cell, cell, cell);
          const col = ps.pixels[py * 16 + px];
          if (col) {
            ctx.fillStyle = col;
            ctx.fillRect(px * cell, py * cell, cell, cell);
          }
        }
      }

      if (ps.showGrid) {
        ctx.strokeStyle = 'rgba(58, 36, 22, 0.22)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= 16; i++) {
          ctx.beginPath();
          ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, canvas.height);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, i * cell); ctx.lineTo(canvas.width, i * cell);
          ctx.stroke();
        }
      }
    }

    // 순수 투명 배경 도트 미리보기
    if (prevCanvas) {
      const pctx = prevCanvas.getContext('2d');
      pctx.clearRect(0, 0, prevCanvas.width, prevCanvas.height);
      drawPixelMatrix16(pctx, ps.pixels, 0, 0, 3);
    }

    // 실제 적용 모습 미리보기 (소품 배율 적용 또는 캐릭터 착용 모습)
    if (ctxPreview) {
      const cctx = ctxPreview.getContext('2d');
      cctx.clearRect(0, 0, ctxPreview.width, ctxPreview.height);
      const tpEl = document.getElementById('upgrade-type-input');
      const scEl = document.getElementById('upgrade-scale-input');
      const itemType = tpEl ? tpEl.value : 'partyProp';
      const mult = scEl ? (Number(scEl.value) || 1) : 1;

      if (itemType === 'accessory') {
        // 캐릭터 머리 위에 투명 배경으로 착용된 실제 모습 (24x32 비율)
        drawPixelCharacterOnFloor(cctx, appState.student.char, appState.student.house, 55, 76, 2, { pose: 'stand' });
        drawPixelMatrix16(cctx, ps.pixels, 55 - 8 * 2, 76 - 37 * 2, 2);
      } else {
        // 비밀의 방 바닥선 위에 배율 적용 배치 모습
        cctx.fillStyle = '#7A5438';
        cctx.fillRect(0, 58, ctxPreview.width, 26);
        cctx.fillStyle = '#3A2416';
        cctx.fillRect(0, 58, ctxPreview.width, 2);
        const s = 1.6 * mult;
        const ox = Math.round(55 - 8 * s);
        const oy = Math.round(64 - 16 * s);
        drawPixelMatrix16(cctx, ps.pixels, ox, oy, s);
      }
    }

    // 팔레트 스와치
    const palRow = document.getElementById('paint-palette-row');
    if (palRow) {
      palRow.innerHTML = '';
      PAINT_PALETTE.forEach((col) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'swatch-btn' + (ps.tool === 'pen' && ps.color.toLowerCase() === col.toLowerCase() ? ' active' : '');
        b.style.background = col;
        b.addEventListener('click', () => {
          ps.color = col;
          ps.tool = 'pen';
          const customPick = document.getElementById('paint-custom-color');
          if (customPick) customPick.value = col;
          renderPixelPaintStudio();
        });
        palRow.appendChild(b);
      });
    }

    const penBtn = document.getElementById('paint-tool-pen');
    const erBtn = document.getElementById('paint-tool-eraser');
    const grBtn = document.getElementById('paint-toggle-grid');
    if (penBtn) penBtn.className = 'pixel-btn btn-small ' + (ps.tool === 'pen' ? 'btn-gold' : '');
    if (erBtn) erBtn.className = 'pixel-btn btn-small ' + (ps.tool === 'eraser' ? 'btn-gold' : '');
    if (grBtn) grBtn.textContent = ps.showGrid ? '격자: 켜짐' : '격자: 꺼짐';
  }

  function renderTeacherIndividualUnlocks() {
    const numSel = document.getElementById('teacher-unlock-student-num');
    const wrap = document.getElementById('teacher-individual-unlocks');
    if (!numSel || !wrap) return;
    const targetNum = String(numSel.value || '1');
    if (!appState.shared.studentUnlocks) appState.shared.studentUnlocks = {};
    const curUnlocks = appState.shared.studentUnlocks[targetNum] || {};

    const allGrantables = [...EXCLUSIVE_ACCESSORIES];
    (appState.shared.teacherUpgrades || []).forEach((u) => {
      if (u.enabled && u.type === 'accessory') {
        allGrantables.push({ id: u.id, label: u.name });
      }
    });

    wrap.innerHTML = '';
    allGrantables.forEach((acc) => {
      const granted = Boolean(curUnlocks[acc.id]);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pixel-btn btn-small ' + (granted ? 'btn-emerald' : '');
      btn.textContent = granted ? `${acc.label} : 지급됨 ✓` : `${acc.label} : 미지급`;
      btn.addEventListener('click', () => {
        if (!appState.shared.studentUnlocks[targetNum]) appState.shared.studentUnlocks[targetNum] = {};
        appState.shared.studentUnlocks[targetNum][acc.id] = !granted;
        syncSharedKeyToFirebase('studentUnlocks/' + targetNum, appState.shared.studentUnlocks[targetNum]);
        renderTeacherIndividualUnlocks();
        showToast(`${targetNum}번 학생에게 [${acc.label}] ${!granted ? '지급 완료' : '지급 해제'}!`);
      });
      wrap.appendChild(btn);
    });
  }

  function isTeacherModalOpen() {
    const modal = document.getElementById('modal-teacher');
    return Boolean(modal && !modal.classList.contains('hidden'));
  }

  function getStudentCachedRecord(num) {
    const n = Number(num) || 0;
    if (!n) return null;
    if (Number(appState.student.number) === n) return appState.student;
    return (appState.allStudents && appState.allStudents['num_' + n]) || null;
  }

  function buildReceiptRecordFromStudentJournal(st, journal) {
    if (!st || !journal) return null;
    const dt = (journal.date && /^\d{4}-\d{2}-\d{2}$/.test(journal.date)) ? journal.date : getTodayISO();
    const num = Number(st.number) || 1;
    const poseObj = getDailyReadingPose(num, dt);
    const sceneObj = getDailyReceiptScene(num, dt);
    const assignedHouse = getAssignedHouseForNumber(num);
    return {
      number: num,
      name: st.name || '신입생',
      house: (assignedHouse && HOUSES[assignedHouse]) ? assignedHouse : (st.house || '그리핀도르'),
      char: st.char || createDefaultStudent(num).char,
      journal,
      poseId: poseObj.id,
      sceneId: sceneObj.id,
      submittedAt: dt,
      updatedAt: Number(journal.updatedAt) || Number(st.updatedAt) || 0,
      isSubmittedReceipt: false
    };
  }

  function getAllSubmittedReceiptRecords() {
    const merged = {};
    const putSubmitted = (rec) => {
      if (!rec || !rec.journal) return;
      const num = Number(rec.number) || 0;
      if (!num) return;
      const dt = rec.submittedAt || (rec.journal && rec.journal.date) || '0000-00-00';
      const k = `${num}_${dt}`;
      const existing = merged[k];
      const nextRec = Object.assign({}, rec, {
        number: num,
        submittedAt: dt,
        isSubmittedReceipt: true
      });
      if (!existing || !existing.isSubmittedReceipt || (Number(nextRec.updatedAt) || 0) >= (Number(existing.updatedAt) || 0)) {
        merged[k] = nextRec;
      }
    };

    const subMap = appState.shared.submittedReceipts || {};
    Object.values(subMap).forEach(putSubmitted);
    const histMap = appState.shared.receiptHistory || {};
    Object.values(histMap).forEach(putSubmitted);

    // students 경로의 완료된 독서 일지도 실시간 병합 (학생이 일지를 작성·수정 즉시 교사 모드에 반영)
    const studentsPool = Object.assign({}, appState.allStudents || {});
    if (appState.student && appState.student.number) {
      studentsPool['num_' + appState.student.number] = appState.student;
    }
    Object.values(studentsPool).forEach((st) => {
      if (!st || !Array.isArray(st.journals) || st.journals.length === 0) return;
      const num = Number(st.number) || 0;
      if (!num) return;
      st.journals.forEach((j) => {
        if (!j || !j.date) return;
        const dt = j.date;
        const k = `${num}_${dt}`;
        const existing = merged[k];
        if (existing) {
          // 같은 날짜에 이미 영수증이 있는 경우, 일지가 더 최근에 수정되었다면 최신 내용으로 보강
          const jTs = Number(j.updatedAt) || 0;
          const eTs = Number(existing.updatedAt) || 0;
          if (jTs > eTs || (!existing.isSubmittedReceipt && jTs >= eTs)) {
            merged[k] = Object.assign({}, existing, {
              name: st.name || existing.name,
              house: st.house || existing.house,
              char: st.char || existing.char,
              journal: j,
              updatedAt: jTs
            });
          }
        } else {
          const autoRec = buildReceiptRecordFromStudentJournal(st, j);
          if (autoRec) merged[k] = autoRec;
        }
      });
    });

    return Object.values(merged);
  }

  function getAvailableReceiptDates() {
    const dateSet = new Set();
    getAllSubmittedReceiptRecords().forEach((r) => {
      const dt = r.submittedAt || (r.journal && r.journal.date);
      if (dt && /^\d{4}-\d{2}-\d{2}$/.test(dt)) dateSet.add(dt);
    });
    dateSet.add(getTodayISO());
    return Array.from(dateSet).sort((a, b) => (a < b ? 1 : -1));
  }

  function getFilteredTeacherReceipts() {
    const all = getAllSubmittedReceiptRecords();
    const mode = appState.teacherPrintMode || 'date';
    if (mode === 'date') {
      const dateSel = document.getElementById('teacher-print-date');
      const targetDate = (dateSel && dateSel.value) || getTodayISO();
      const filtered = all
        .filter((r) => (r.submittedAt || (r.journal && r.journal.date)) === targetDate)
        .sort((a, b) => (Number(a.number) || 0) - (Number(b.number) || 0));
      return {
        mode: 'date',
        label: targetDate,
        titlePrefix: `호그와트 우리 반 독서 영수증 (${targetDate})`,
        filePrefix: `우리반_독서영수증_${targetDate}`,
        list: filtered
      };
    }

    const stSel = document.getElementById('teacher-print-student-num');
    const targetNum = Number(stSel && stSel.value) || 1;
    const filtered = all
      .filter((r) => Number(r.number) === targetNum)
      .sort((a, b) => {
        const da = (a.journal && a.journal.date) || a.submittedAt || '';
        const db = (b.journal && b.journal.date) || b.submittedAt || '';
        return da < db ? -1 : (da > db ? 1 : 0);
      });
    const stName = (filtered[0] && filtered[0].name) ? ` ${filtered[0].name}` : '';
    return {
      mode: 'student',
      label: `${targetNum}번${stName}`,
      titlePrefix: `호그와트 독서 영수증 모음 (${targetNum}번${stName})`,
      filePrefix: `독서영수증모음_${targetNum}번`,
      list: filtered
    };
  }

  function draw9UpReceiptSheetCanvas(pageIndex, list, titlePrefix) {
    const canvas = document.createElement('canvas');
    canvas.width = 1800;
    canvas.height = 2545;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const totalPages = Math.max(1, Math.ceil(list.length / 9));
    ctx.fillStyle = '#24160A';
    ctx.textAlign = 'center';
    ctx.font = 'bold 34px "Gowun Batang", serif';
    const baseTitle = titlePrefix || '호그와트 우리 반 독서 인증 영수증 모음';
    ctx.fillText(`${baseTitle} (${pageIndex + 1} / ${totalPages} 페이지)`, canvas.width / 2, 58);

    const slice = list.slice(pageIndex * 9, pageIndex * 9 + 9);
    const cols = 3;
    const cardW = 540;
    const cardH = 770;
    const gapX = 36;
    const gapY = 34;
    const startX = Math.round((canvas.width - (cols * cardW + (cols - 1) * gapX)) / 2);
    const startY = 92;

    slice.forEach((item, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const ox = startX + col * (cardW + gapX);
      const oy = startY + row * (cardH + gapY);
      drawReceiptOntoContext(ctx, ox, oy, cardW, cardH, item);
    });

    return canvas;
  }

  function renderTeacher9UpPreview(list, titlePrefix, pageIndex) {
    const previewCanvas = document.getElementById('teacher-9up-preview-canvas');
    const emptyMsg = document.getElementById('teacher-9up-preview-empty');
    const captionEl = document.getElementById('teacher-preview-page-caption');
    if (!previewCanvas) return;

    const totalPages = Math.max(1, Math.ceil(list.length / 9));
    const safePage = Math.min(totalPages - 1, Math.max(0, Number(pageIndex) || 0));

    if (captionEl) {
      captionEl.textContent = list.length === 0
        ? '0장 (미리보기 없음)'
        : `${safePage + 1} / ${totalPages} 페이지 (총 ${list.length}장)`;
    }

    if (list.length === 0) {
      previewCanvas.classList.add('hidden');
      if (emptyMsg) emptyMsg.classList.remove('hidden');
      return;
    }

    previewCanvas.classList.remove('hidden');
    if (emptyMsg) emptyMsg.classList.add('hidden');

    const fullSheet = draw9UpReceiptSheetCanvas(safePage, list, titlePrefix);
    const pctx = previewCanvas.getContext('2d');
    pctx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    pctx.drawImage(fullSheet, 0, 0, previewCanvas.width, previewCanvas.height);
  }

  function triggerCanvasPngDownload(canvas, filename) {
    return new Promise((resolve) => {
      const triggerHref = (href, shouldRevoke) => {
        const link = document.createElement('a');
        link.download = filename;
        link.href = href;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        if (shouldRevoke) {
          setTimeout(() => {
            try { URL.revokeObjectURL(href); } catch (e) { /* ignore */ }
          }, 4000);
        }
        resolve(true);
      };

      try {
        if (canvas.toBlob) {
          canvas.toBlob((blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              triggerHref(url, true);
            } else {
              triggerHref(canvas.toDataURL('image/png'), false);
            }
          }, 'image/png');
        } else {
          triggerHref(canvas.toDataURL('image/png'), false);
        }
      } catch (err) {
        try {
          triggerHref(canvas.toDataURL('image/png'), false);
        } catch (err2) {
          resolve(false);
        }
      }
    });
  }

  async function downloadAll9UpPagesSequentially() {
    if (appState.isDownloading9Up) {
      showToast('이미 전체 페이지 PNG 순차 다운로드가 진행 중입니다.');
      return;
    }
    const { list, titlePrefix, filePrefix } = getFilteredTeacherReceipts();
    if (list.length === 0) {
      showToast('선택한 조건에 해당하는 독서 영수증이 없습니다.');
      return;
    }

    const totalPages = Math.ceil(list.length / 9);
    const btnAll = document.getElementById('btn-download-9up-png');
    const progEl = document.getElementById('teacher-download-progress');
    appState.isDownloading9Up = true;
    if (btnAll) btnAll.disabled = true;
    if (progEl) {
      progEl.classList.remove('hidden');
      progEl.textContent = `PNG 순차 다운로드 준비 중... (총 ${totalPages}페이지)`;
    }

    try {
      for (let p = 0; p < totalPages; p++) {
        const pageNum = p + 1;
        const filename = `${filePrefix}_9분할_${pageNum}페이지.png`;
        if (progEl) {
          progEl.textContent = `PNG 저장 중: ${pageNum} / ${totalPages} 페이지 (${filename})`;
        }
        const sheetCanvas = draw9UpReceiptSheetCanvas(p, list, titlePrefix);
        await triggerCanvasPngDownload(sheetCanvas, filename);
        if (p < totalPages - 1) {
          // ZIP 없이 브라우저 다중 다운로드 차단을 피하기 위해 약 320ms 간격으로 순차 다운로드
          await new Promise((resolve) => setTimeout(resolve, 320));
        }
      }
      if (progEl) {
        progEl.textContent = totalPages > 1
          ? `완료! 총 ${totalPages}개 PNG 파일을 차례대로 저장했습니다.`
          : `완료! ${filePrefix}_9분할_1페이지.png 저장을 완료했습니다.`;
      }
      showToast(totalPages > 1
        ? `총 ${totalPages}페이지 9분할 PNG를 차례대로 모두 저장했습니다!`
        : '1페이지 9분할 PNG를 저장했습니다!');
    } catch (err) {
      showToast('9분할 PNG 순차 저장 중 오류가 발생했습니다.');
    } finally {
      appState.isDownloading9Up = false;
      if (btnAll) btnAll.disabled = false;
    }
  }

  function updateTeacher9UpControls() {
    const mode = appState.teacherPrintMode || 'date';
    document.querySelectorAll('.teacher-print-mode-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-print-mode') === mode);
    });
    const stWrap = document.getElementById('print-filter-student-wrap');
    const dtWrap = document.getElementById('print-filter-date-wrap');
    if (stWrap) stWrap.classList.toggle('hidden', mode !== 'student');
    if (dtWrap) dtWrap.classList.toggle('hidden', mode !== 'date');

    const { list, label, titlePrefix } = getFilteredTeacherReceipts();
    const totalPages = Math.max(1, Math.ceil(list.length / 9));
    const infoEl = document.getElementById('teacher-print-mode-info');
    if (infoEl) {
      const pageHint = list.length > 0 ? ` · 총 ${totalPages}페이지` : '';
      infoEl.textContent = mode === 'student'
        ? `${label} 영수증: 총 ${list.length}장${pageHint}`
        : `${label} 날짜 영수증: 총 ${list.length}명${pageHint}`;
    }

    const chipsWrap = document.getElementById('teacher-print-target-chips');
    if (chipsWrap) {
      chipsWrap.innerHTML = '';
      if (list.length === 0) {
        const empty = document.createElement('span');
        empty.className = 'small-muted';
        empty.textContent = mode === 'date'
          ? `${label} 날짜에 작성·제출된 독서 영수증이 아직 없습니다.`
          : `${label} 학생의 독서 영수증이 아직 없습니다.`;
        chipsWrap.appendChild(empty);
      } else {
        list.forEach((item) => {
          const chip = document.createElement('span');
          chip.className = 'print-target-chip' + (item.isSubmittedReceipt ? '' : ' is-journal-only');
          const dtTag = mode === 'student' ? ` (${item.submittedAt || (item.journal && item.journal.date) || ''})` : '';
          const statusMark = item.isSubmittedReceipt ? '✓' : '일지';
          chip.textContent = `${item.number}번 ${item.name || '신입생'}${dtTag} [${statusMark}]`;
          chipsWrap.appendChild(chip);
        });
      }
    }

    const pageSel = document.getElementById('teacher-sheet-page');
    let selectedPage = 0;
    if (pageSel) {
      const prevVal = pageSel.value || '0';
      const pageSelFocused = document.activeElement === pageSel;
      const pages = Math.max(1, Math.ceil(list.length / 9));
      if (!pageSelFocused) {
        pageSel.innerHTML = '';
        for (let p = 0; p < pages; p++) {
          const opt = document.createElement('option');
          opt.value = String(p);
          const from = p * 9 + 1;
          const to = Math.min(list.length, (p + 1) * 9);
          opt.textContent = list.length === 0
            ? '1페이지 (영수증 없음)'
            : `${p + 1}페이지 (${from}~${to}번째)`;
          pageSel.appendChild(opt);
        }
        pageSel.value = Number(prevVal) < pages ? prevVal : '0';
      }
      selectedPage = Number(pageSel.value) || 0;
    }

    const btnAll = document.getElementById('btn-download-9up-png');
    if (btnAll && !appState.isDownloading9Up) {
      btnAll.textContent = totalPages > 1
        ? `전체 ${totalPages}페이지 PNG 순차 저장`
        : '9분할 A4 PNG 저장 (1페이지)';
    }

    renderTeacher9UpPreview(list, titlePrefix, selectedPage);
  }

  function renderTeacherReceiptsLiveSection() {
    const classSize = Math.max(1, Number(appState.shared.classSize) || 25);
    const today = getTodayISO();
    const subMap = appState.shared.submittedReceipts || {};
    const histMap = appState.shared.receiptHistory || {};
    const allRecs = getAllSubmittedReceiptRecords();

    const policyDesc = document.getElementById('teacher-daily-policy-desc');
    if (policyDesc) {
      policyDesc.innerHTML =
        `※ 제출 현황판은 <strong>오늘 날짜(${today}) 기준으로 매일 자동 초기화</strong>되어 오늘 제출·작성한 학생만 표시됩니다. 과거 날짜의 영수증과 학생별 누적 독서노트·갈레온은 그대로 보관되며, 아래 날짜 선택에서 언제든 출력할 수 있습니다.`;
    }

    // 우리 반 번호별 '오늘 날짜 기준' 독서 영수증 제출 및 일지 작성 현황 격자
    const subGrid = document.getElementById('teacher-submission-grid');
    let todaySubmittedCount = 0;
    let todayWrittenOnlyCount = 0;
    if (subGrid) {
      subGrid.innerHTML = '';
      for (let num = 1; num <= classSize; num++) {
        const subRec = subMap['num_' + num] || subMap[String(num)];
        const histToday = histMap[`${num}_${today}`] || histMap[`num_${num}_${today}`];
        const stCached = getStudentCachedRecord(num);
        const submittedToday = Boolean(
          histToday ||
          (subRec && subRec.submittedAt === today) ||
          (stCached && stCached.receiptSubmittedAt === today)
        );
        const todayJournals = (stCached && Array.isArray(stCached.journals))
          ? stCached.journals.filter((j) => j && j.date === today)
          : [];
        const wroteToday = todayJournals.length > 0;
        const totalJournals = (stCached && Array.isArray(stCached.journals)) ? stCached.journals.length : 0;
        const displayName = (histToday && histToday.name)
          || (subRec && subRec.name)
          || (stCached && stCached.name && stCached.name !== '신입생' ? stCached.name : '')
          || '';

        const cell = document.createElement('div');
        if (submittedToday) {
          todaySubmittedCount += 1;
          cell.className = 'submission-cell submitted';
          const totalSubDays = allRecs.filter((r) => Number(r.number) === num && r.isSubmittedReceipt).length;
          cell.innerHTML = `<span>${num}번 ${displayName}</span><small>오늘 제출 완료 ✓ (누적 ${Math.max(1, totalSubDays)}일)</small>`;
        } else if (wroteToday) {
          todayWrittenOnlyCount += 1;
          cell.className = 'submission-cell written-today';
          cell.innerHTML = `<span>${num}번 ${displayName}</span><small>오늘 일지 작성 · 미제출</small>`;
        } else {
          cell.className = 'submission-cell';
          const accText = totalJournals > 0 ? `오늘 미제출 (누적 ${totalJournals}편)` : '오늘 미제출';
          cell.innerHTML = `<span>${num}번 ${displayName}</span><small>${accText}</small>`;
        }
        subGrid.appendChild(cell);
      }
    }

    const sumEl = document.getElementById('teacher-submitted-summary');
    if (sumEl) {
      sumEl.textContent = todayWrittenOnlyCount > 0
        ? `오늘(${today}) 제출 ${todaySubmittedCount} / ${classSize}명 · 일지작성 ${todayWrittenOnlyCount}명`
        : `오늘(${today}) 제출 ${todaySubmittedCount} / ${classSize}명`;
    }

    // 9분할 출력용 학생 번호 & 날짜 드롭다운 갱신 (교사가 고른 선택값·포커스 유지)
    const pNumSel = document.getElementById('teacher-print-student-num');
    if (pNumSel && document.activeElement !== pNumSel) {
      populateNumberSelect(pNumSel, pNumSel.value || appState.student.number);
    }

    const pDateSel = document.getElementById('teacher-print-date');
    if (pDateSel && document.activeElement !== pDateSel) {
      const prevDt = pDateSel.value;
      const dates = getAvailableReceiptDates();
      pDateSel.innerHTML = '';
      dates.forEach((dt) => {
        const opt = document.createElement('option');
        opt.value = dt;
        const cnt = allRecs.filter((r) => (r.submittedAt || (r.journal && r.journal.date)) === dt).length;
        const todayTag = dt === today ? ' · 오늘' : '';
        opt.textContent = `${dt}${todayTag} (${cnt}명)`;
        pDateSel.appendChild(opt);
      });
      pDateSel.value = (prevDt && dates.includes(prevDt)) ? prevDt : dates[0];
    }

    updateSyncBadge(appState.firebaseConnected);
    updateTeacher9UpControls();
  }

  function getAssignedHouseForNumber(num) {
    const roster = appState.shared.roster || {};
    const numStr = String(num);
    if (roster[numStr] && HOUSES[roster[numStr]]) return roster[numStr];
    const prefix = numStr + '_';
    const matchKey = Object.keys(roster).find((k) => k.startsWith(prefix) && HOUSES[roster[k]]);
    return matchKey ? roster[matchKey] : '';
  }

  function setNumberHouseAssignment(num, houseName) {
    if (!appState.shared.roster || typeof appState.shared.roster !== 'object') {
      appState.shared.roster = {};
    }
    const roster = appState.shared.roster;
    const numStr = String(num);
    const prefix = numStr + '_';
    Object.keys(roster).forEach((k) => {
      if (k === numStr || k.startsWith(prefix)) {
        delete roster[k];
      }
    });
    if (houseName && HOUSES[houseName]) {
      roster[numStr] = houseName;
    }
  }

  function renderTeacherAdminPanel(options) {
    const opts = options || {};
    const classSize = Math.max(1, Number(appState.shared.classSize) || 25);
    const sizeInp = document.getElementById('teacher-class-size-input');
    if (sizeInp && document.activeElement !== sizeInp) sizeInp.value = classSize;

    const uNumSel = document.getElementById('teacher-unlock-student-num');
    if (uNumSel && document.activeElement !== uNumSel) {
      populateNumberSelect(uNumSel, uNumSel.value || appState.student.number);
    }
    renderTeacherIndividualUnlocks();

    // 기숙사 브러시 선택 버튼 활성화 상태 동기화
    document.querySelectorAll('#roster-brush-bar .roster-brush-btn').forEach((btn) => {
      const hVal = btn.getAttribute('data-house') || '';
      btn.classList.toggle('active', (appState.teacherRosterBrush || '') === hVal);
    });

    // 출석 번호별 기숙사 배정 그리드 & 기숙사별 인원 요약
    const counts = { '그리핀도르': 0, '래번클로': 0, '후플푸프': 0, '슬리데린': 0, unassigned: 0 };
    const rosterGrid = document.getElementById('roster-number-grid');
    if (rosterGrid) {
      rosterGrid.innerHTML = '';
      for (let num = 1; num <= classSize; num++) {
        const assignedHouse = getAssignedHouseForNumber(num);
        if (assignedHouse && HOUSES[assignedHouse]) counts[assignedHouse] += 1;
        else counts.unassigned += 1;

        const btn = document.createElement('button');
        btn.type = 'button';
        const hInfo = assignedHouse ? HOUSES[assignedHouse] : null;
        btn.className = 'roster-num-btn' + (hInfo ? ' house-' + hInfo.id : '');
        btn.innerHTML = `<strong>${num}번</strong><span>${assignedHouse || '미배정'}</span>`;
        btn.addEventListener('click', () => {
          const brush = appState.teacherRosterBrush || '';
          setNumberHouseAssignment(num, brush);
          applyRosterHouseLock();
          syncSharedKeyToFirebase('roster', appState.shared.roster);
          if (Number(appState.student.number) === num) {
            syncStudentPathsToFirebase({ house: appState.student.house });
          }
          updateHeaderUI();
          renderTeacherAdminPanel();
          showToast(brush ? `${num}번 학생 → ${brush} 배정 완료` : `${num}번 학생 기숙사 배정 해제됨`);
        });
        rosterGrid.appendChild(btn);
      }
    }

    const summaryEl = document.getElementById('roster-house-summary');
    if (summaryEl) {
      summaryEl.innerHTML = '';
      Object.keys(HOUSES).forEach((hName) => {
        const pill = document.createElement('span');
        pill.className = `roster-summary-pill house-${HOUSES[hName].id}`;
        pill.textContent = `${hName} ${counts[hName]}명`;
        summaryEl.appendChild(pill);
      });
      const unPill = document.createElement('span');
      unPill.className = 'roster-summary-pill';
      unPill.textContent = `미배정 ${counts.unassigned}명`;
      summaryEl.appendChild(unPill);
    }

    // 3. 실시간 독서 영수증 제출 현황 & 9분할 인쇄 영역
    renderTeacherReceiptsLiveSection();

    // TEACHER_UPGRADES 관리 목록 (투명 배경 미리보기 & 배율 표시)
    const upgList = document.getElementById('teacher-upgrades-list');
    if (upgList) {
      upgList.innerHTML = '';
      (appState.shared.teacherUpgrades || []).forEach((u, uIdx) => {
        const row = document.createElement('div');
        row.className = 'upgrade-item-row';

        const info = document.createElement('div');
        info.className = 'upgrade-item-info';

        const miniCvs = document.createElement('canvas');
        miniCvs.width = 32;
        miniCvs.height = 32;
        if (Array.isArray(u.pixels) && u.pixels.length === 256) {
          drawPixelMatrix16(miniCvs.getContext('2d'), u.pixels, 0, 0, 2);
        } else {
          const sp = u.id === 'upg_snitch' ? 'snitch' : (u.id === 'upg_floatcandle' ? 'candle' : 'custom');
          drawPixelPropSprite(miniCvs.getContext('2d'), sp, 0, 0, 2, u.color);
        }

        const txt = document.createElement('span');
        const scaleTxt = u.type === 'partyProp' ? ` · 배율 ${u.scale || 1}배` : '';
        txt.innerHTML = `<strong>${u.name}</strong> (${u.type === 'partyProp' ? '비밀의 방 소품' : '캐릭터 액세서리'}${scaleTxt})`;

        info.appendChild(miniCvs);
        info.appendChild(txt);
        row.appendChild(info);

        const actWrap = document.createElement('div');
        actWrap.className = 'upgrade-item-actions';

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = 'pixel-btn btn-small ' + (u.enabled ? 'btn-emerald' : '');
        toggleBtn.textContent = u.enabled ? '활성화됨' : '꺼짐';
        toggleBtn.addEventListener('click', () => {
          u.enabled = !u.enabled;
          syncSharedKeyToFirebase('teacherUpgrades', appState.shared.teacherUpgrades);
          renderTeacherAdminPanel();
          if (appState.currentScreen === 'party') renderPartyUI();
        });
        actWrap.appendChild(toggleBtn);

        if (u.id && u.id.startsWith('custom_')) {
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'pixel-btn btn-small btn-danger';
          delBtn.textContent = '삭제';
          delBtn.addEventListener('click', () => {
            appState.shared.teacherUpgrades.splice(uIdx, 1);
            syncSharedKeyToFirebase('teacherUpgrades', appState.shared.teacherUpgrades);
            renderTeacherAdminPanel();
            if (appState.currentScreen === 'party') renderPartyUI();
          });
          actWrap.appendChild(delBtn);
        }

        row.appendChild(actWrap);
        upgList.appendChild(row);
      });
    }

    if (!opts.skipPaintStudio) {
      renderPixelPaintStudio();
    }
  }

  function refreshAllViewsAfterSync(options) {
    const opts = options || {};
    updateHeaderUI();
    if (appState.currentScreen === 'hub') updateHubUI();
    if (appState.currentScreen === 'records') updateRecordsUI({ preserveForm: true });
    if (appState.currentScreen === 'party') renderPartyUI();
    if (appState.currentScreen === 'scripts') renderScriptRoom();
    if (appState.teacherUnlocked && isTeacherModalOpen()) {
      // 실시간 동기화 시 픽셀 그림판이나 입력 포커스를 방해하지 않도록 skipPaintStudio 적용
      renderTeacherAdminPanel({ skipPaintStudio: true });
    }
    const custModal = document.getElementById('modal-customize');
    if (custModal && !custModal.classList.contains('hidden')) {
      const houseLbl = document.getElementById('customize-house-label');
      if (houseLbl) houseLbl.textContent = `기숙사 : ${getHouseAnimalLabel(appState.student.house)}`;
    }
    if (!opts.skipBadge) updateSyncBadge(appState.firebaseConnected);
  }

  function checkDailyRollover() {
    const today = getTodayISO();
    if (!appState.lastKnownDateISO) {
      appState.lastKnownDateISO = today;
      return;
    }
    if (appState.lastKnownDateISO === today) return;
    appState.lastKnownDateISO = today;
    applyRosterHouseLock();
    const dateEl = document.getElementById('journal-date');
    if (dateEl && appState.currentJournalIndex < 0 && !hasActiveJournalInput() && !isJournalFormFocused()) {
      dateEl.value = today;
    }
    updateHubUI();
    if (appState.currentScreen === 'records') updateRecordsUI({ preserveForm: true });
    if (appState.teacherUnlocked && isTeacherModalOpen()) {
      renderTeacherReceiptsLiveSection();
    }
    showToast(`새로운 날짜(${today})가 시작되었습니다! 오늘의 독서 영수증을 제출할 수 있습니다.`);
  }

  /* ------------------------------------------------------------------------
     14. DOMContentLoaded 이벤트 바인딩 (모든 요소 존재 확인 후 안전 연결)
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    try {
      hydratePixelIcons();
      appState.lastKnownDateISO = getTodayISO();
      safeLoadLocal();
      applyRosterHouseLock();
      initFirebaseSafely();
      updateHeaderUI();
      switchScreen('title');

      // 자정(날짜 변경) 자동 감지 -> 새 날짜 기준 영수증 제출·비밀의 방·교사 현황판 자동 갱신 (누적 노트·갈레온 보존)
      setInterval(checkDailyRollover, 30000);
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) checkDailyRollover();
      });
      window.addEventListener('focus', checkDailyRollover);

      // 같은 브라우저의 다른 탭(학생 탭 <-> 교사 탭)에서도 오프라인/로컬 변경 사항 실시간 반영
      window.addEventListener('storage', (ev) => {
        if (!ev || !ev.key || !ev.key.startsWith('hw_play_rpg_')) return;
        try {
          if (ev.key === STORAGE_KEY_SHARED && ev.newValue) {
            const parsedSh = JSON.parse(ev.newValue);
            applySharedSnapshot(parsedSh);
          } else if (ev.key.startsWith(STORAGE_KEY_STATE + '_num_') && ev.newValue) {
            const numPart = Number(ev.key.slice((STORAGE_KEY_STATE + '_num_').length));
            if (numPart) {
              const parsedSt = JSON.parse(ev.newValue);
              appState.allStudents['num_' + numPart] = hydrateLoadedStudent(numPart, parsedSt);
              if (Number(appState.student.number) === numPart) {
                applyRemoteStudentSnapshot(numPart, parsedSt);
              } else if (appState.teacherUnlocked && isTeacherModalOpen()) {
                renderTeacherReceiptsLiveSection();
              }
            }
          }
        } catch (err) {
          // ignore
        }
      });

      const onClick = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
      };

      // --- 방 이동 (마루더즈 맵 상단 탭 + 각 방 내부 문/이동 버튼, 비밀의 방 제외) ---
      document.querySelectorAll('.marauder-nav-tab[data-nav]').forEach((tab) => {
        tab.addEventListener('click', () => {
          const target = tab.getAttribute('data-nav');
          if (!appState.loggedIn && target !== 'title') {
            showToast('먼저 출석 번호와 닉네임으로 입장해 주세요!');
            return;
          }
          switchScreen(target);
        });
      });

      onClick('btn-enter-hub', () => switchScreen('hub'));
      onClick('btn-hub-to-title', () => switchScreen('title'));
      onClick('btn-records-to-hub', () => switchScreen('hub'));
      onClick('btn-records-to-exams', () => switchScreen('exams'));
      onClick('btn-exams-to-records', () => switchScreen('records'));
      onClick('btn-exams-to-hub', () => switchScreen('hub'));
      onClick('btn-exams-to-scripts', () => switchScreen('scripts'));
      onClick('btn-scripts-to-exams', () => switchScreen('exams'));
      onClick('btn-scripts-to-hub', () => switchScreen('hub'));
      onClick('btn-party-to-hub', () => switchScreen('hub'));
      onClick('btn-party-exit', () => switchScreen('title'));
      onClick('btn-party-return-lobby', () => {
        appState.partyZone = 'lobby';
        appState.pendingShopItem = null;
        appState.movingPlacedIndex = null;
        syncPartyVisitorPresence();
        appendPartyLog('lobby', 'join', `${appState.student.number}번 ${appState.student.name}님이 로비로 돌아왔습니다.`);
        renderPartyUI();
      });

      onClick('btn-go-party-from-records', () => {
        if (!isSecretRoomUnlockedToday()) {
          showToast(`오늘(${getTodayISO()}) 독서 영수증을 선생님께 제출해야 비밀의 방이 열립니다!`);
          return;
        }
        appState.partyZone = 'lobby';
        switchScreen('party');
      });

      document.querySelectorAll('.door-card[data-door]').forEach((door) => {
        door.addEventListener('click', () => {
          const target = door.getAttribute('data-door');
          if (target === 'party') {
            if (!isSecretRoomUnlockedToday()) {
              showToast(`오늘(${getTodayISO()}) 잠겨 있습니다! 기록의 방에서 오늘 독서 영수증을 제출하면 열립니다.`);
              return;
            }
            appState.partyZone = 'lobby';
          }
          switchScreen(target);
        });
      });

      // --- 타이틀 화면 출석번호 간편 로그인 (원격 데이터 안전 병합 · 기존 기록 덮어쓰기 방지) ---
      const loginForm = document.getElementById('title-login-form');
      if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const numVal = Number(document.getElementById('login-student-number').value) || 1;
          switchStudentNumber(numVal);
          applyRosterHouseLock();
          appState.loggedIn = true;
          updateHeaderUI();
          showToast(`${appState.student.number}번 ${appState.student.name || '신입생'}님, 호그와트에 오신 것을 환영합니다!`);
        });
      }

      onClick('btn-title-switch-student', () => {
        appState.loggedIn = false;
        updateHeaderUI();
      });

      const walkCanvas = document.getElementById('title-char-walk-canvas');
      if (walkCanvas) {
        walkCanvas.addEventListener('click', (e) => {
          const rect = walkCanvas.getBoundingClientRect();
          const rx = (e.clientX - rect.left) / rect.width;
          appState.titleWalk.targetX = Math.max(0.15, Math.min(0.85, rx));
        });
      }

      // --- 커스터마이징 모달 (출석 번호 고정, 닉네임만 변경 가능) ---
      const openCust = () => {
        renderCustomizeModal();
        document.getElementById('modal-customize').classList.remove('hidden');
      };
      onClick('btn-open-customize', openCust);
      onClick('hud-btn-customize', openCust);
      onClick('btn-close-customize', () => {
        document.getElementById('modal-customize').classList.add('hidden');
      });

      onClick('btn-toggle-walk', () => {
        appState.customizeWalk = !appState.customizeWalk;
        renderCustomizeModal();
      });
      const hcPicker = document.getElementById('cust-hair-color-picker');
      if (hcPicker) {
        hcPicker.addEventListener('input', (e) => {
          appState.student.char.hairColor = e.target.value;
        });
      }
      onClick('btn-randomize-char', () => {
        const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
        const st = appState.student;
        const ch = st.char;
        reconcileCosmeticUnlocks(st);
        const unlockedOutfits = OUTFIT_STYLES.filter((it) => isCosmeticUnlocked(st, it));
        const unlockedAcc = ACCESSORIES.filter((it) => isCosmeticUnlocked(st, it));
        const unlockedEff = CHAR_EFFECTS.filter((it) => isCosmeticUnlocked(st, it));
        ch.skin = pick(SKIN_TONES);
        ch.hairStyle = pick(HAIR_STYLES).id;
        ch.hairColor = pick(HAIR_COLORS);
        ch.eyeShape = pick(EYE_SHAPES).id;
        ch.eyeColor = pick(EYE_COLORS);
        ch.blush = pick(BLUSH_LEVELS).id;
        ch.outfit = (pick(unlockedOutfits) || OUTFIT_STYLES[0]).id;
        ch.accessory = (pick(unlockedAcc) || ACCESSORIES[0]).id;
        ch.effect = (pick(unlockedEff) || CHAR_EFFECTS[0]).id;
        renderCustomizeModal();
      });
      onClick('btn-save-customize', () => {
        const nameVal = (document.getElementById('cust-name').value || '').trim() || '신입생';
        appState.student.name = nameVal;
        applyRosterHouseLock();
        reconcileCosmeticUnlocks(appState.student);
        syncStudentPathsToFirebase({
          name: appState.student.name,
          house: appState.student.house,
          char: appState.student.char,
          unlockedCosmetics: appState.student.unlockedCosmetics,
          number: appState.student.number,
          studentId: appState.student.studentId
        });
        updateHeaderUI();
        if (appState.currentScreen === 'records') updateRecordsUI({ preserveForm: true });
        if (appState.currentScreen === 'hub') updateHubUI();
        document.getElementById('modal-customize').classList.add('hidden');
        showToast('캐릭터와 닉네임이 저장되었습니다!');
      });

      // --- 선생님 모드 모달 ---
      const openTeacherModal = () => {
        document.getElementById('teacher-auth-error').textContent = '';
        document.getElementById('modal-teacher').classList.remove('hidden');
        if (appState.teacherUnlocked) {
          renderTeacherAdminPanel();
          if (appState.firebaseReady && appState.dbRef) {
            appState.dbRef.child('students').once('value').then((s) => {
              if (s.val()) applyAllStudentsSnapshot(s.val());
            }).catch(() => {});
          }
        }
      };
      onClick('btn-open-teacher', openTeacherModal);
      onClick('btn-close-teacher', () => {
        document.getElementById('modal-teacher').classList.add('hidden');
      });
      onClick('btn-teacher-unlock', () => {
        const code = (document.getElementById('teacher-code-input').value || '').trim();
        if (code === TEACHER_CODE) {
          appState.teacherUnlocked = true;
          document.getElementById('teacher-auth-gate').classList.add('hidden');
          document.getElementById('teacher-admin-panel').classList.remove('hidden');
          renderTeacherAdminPanel();
          if (appState.firebaseReady && appState.dbRef) {
            appState.dbRef.child('students').once('value').then((s) => {
              if (s.val()) applyAllStudentsSnapshot(s.val());
            }).catch(() => {});
          }
        } else {
          document.getElementById('teacher-auth-error').textContent = '선생님 코드가 올바르지 않습니다.';
        }
      });
      const teacherCodeInput = document.getElementById('teacher-code-input');
      if (teacherCodeInput) {
        teacherCodeInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            document.getElementById('btn-teacher-unlock').click();
          }
        });
      }

      onClick('btn-save-class-size', () => {
        const val = Math.min(45, Math.max(1, Number(document.getElementById('teacher-class-size-input').value) || 25));
        appState.shared.classSize = val;
        syncSharedKeyToFirebase('classSize', val);
        updateHeaderUI();
        renderTeacherAdminPanel();
        showToast(`우리 반 전체 학생 수가 ${val}명으로 저장되었습니다.`);
      });

      const unlockStudentSel = document.getElementById('teacher-unlock-student-num');
      if (unlockStudentSel) {
        unlockStudentSel.addEventListener('change', renderTeacherIndividualUnlocks);
      }

      document.querySelectorAll('#roster-brush-bar .roster-brush-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          appState.teacherRosterBrush = btn.getAttribute('data-house') || '';
          renderTeacherAdminPanel();
        });
      });

      onClick('btn-roster-auto-balance', () => {
        const classSize = Math.max(1, Number(appState.shared.classSize) || 25);
        const houseKeys = Object.keys(HOUSES);
        const nums = [];
        for (let i = 1; i <= classSize; i++) nums.push(i);
        for (let i = nums.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = nums[i];
          nums[i] = nums[j];
          nums[j] = tmp;
        }
        appState.shared.roster = {};
        nums.forEach((num, idx) => {
          appState.shared.roster[String(num)] = houseKeys[idx % houseKeys.length];
        });
        applyRosterHouseLock();
        syncSharedKeyToFirebase('roster', appState.shared.roster);
        syncStudentPathsToFirebase({ house: appState.student.house });
        updateHeaderUI();
        renderTeacherAdminPanel();
        showToast(`${classSize}명을 4개 기숙사에 고르게 자동 배분했습니다!`);
      });

      onClick('btn-roster-reset', () => {
        appState.shared.roster = {};
        applyRosterHouseLock();
        syncSharedKeyToFirebase('roster', appState.shared.roster);
        syncStudentPathsToFirebase({ house: appState.student.house });
        updateHeaderUI();
        renderTeacherAdminPanel();
        showToast('전체 기숙사 배정이 초기화되었습니다.');
      });

      // 9분할 PNG 저장 및 인쇄 (모드 1: 날짜별 반 전체 인쇄 / 모드 2: 개별 학생 모아 인쇄)
      document.querySelectorAll('.teacher-print-mode-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          appState.teacherPrintMode = btn.getAttribute('data-print-mode') || 'date';
          updateTeacher9UpControls();
        });
      });
      const printStSel = document.getElementById('teacher-print-student-num');
      if (printStSel) printStSel.addEventListener('change', updateTeacher9UpControls);
      const printDtSel = document.getElementById('teacher-print-date');
      if (printDtSel) printDtSel.addEventListener('change', updateTeacher9UpControls);
      const sheetPageSel = document.getElementById('teacher-sheet-page');
      if (sheetPageSel) sheetPageSel.addEventListener('change', updateTeacher9UpControls);

      // 전체 페이지 개별 PNG 순차 다운로드 (ZIP 미사용, 1페이지 -> 2페이지 -> ... 320ms 간격)
      onClick('btn-download-9up-png', () => {
        downloadAll9UpPagesSequentially();
      });

      // 현재 미리보기 중인 1페이지만 PNG 저장
      onClick('btn-download-9up-current-png', async () => {
        const { list, titlePrefix, filePrefix } = getFilteredTeacherReceipts();
        if (list.length === 0) {
          showToast('선택한 조건에 해당하는 독서 영수증이 없습니다.');
          return;
        }
        const pageIdx = Number((document.getElementById('teacher-sheet-page') || {}).value) || 0;
        const sheetCanvas = draw9UpReceiptSheetCanvas(pageIdx, list, titlePrefix);
        const filename = `${filePrefix}_9분할_${pageIdx + 1}페이지.png`;
        const ok = await triggerCanvasPngDownload(sheetCanvas, filename);
        showToast(ok ? `${pageIdx + 1}페이지 9분할 PNG를 저장했습니다!` : '9분할 PNG 저장 중 오류가 발생했습니다.');
      });

      onClick('btn-print-9up', () => {
        const { list, titlePrefix } = getFilteredTeacherReceipts();
        if (list.length === 0) {
          showToast('선택한 조건에 해당하는 독서 영수증이 없습니다.');
          return;
        }
        const totalPages = Math.ceil(list.length / 9);
        const printArea = document.getElementById('print-only-script');
        printArea.innerHTML = '';
        const loadPromises = [];
        for (let p = 0; p < totalPages; p++) {
          const cvs = draw9UpReceiptSheetCanvas(p, list, titlePrefix);
          const img = document.createElement('img');
          img.className = 'print-sheet-img';
          const pLoad = new Promise((resolve) => {
            img.onload = resolve;
            img.onerror = resolve;
          });
          img.src = cvs.toDataURL('image/png');
          printArea.appendChild(img);
          loadPromises.push(pLoad);
        }
        Promise.all(loadPromises).then(() => {
          window.print();
        });
      });

      onClick('btn-teacher-grant-galleon', () => {
        appState.student.galleons += 5;
        syncStudentPathsToFirebase({ galleons: appState.student.galleons });
        updateHeaderUI();
        showToast('+5 갈레온이 지급되었습니다.');
      });

      onClick('btn-reset-student', () => {
        if (!window.confirm('현재 학생의 독서 일지, 시험 통과 기록, 갈레온, 해금 꾸미기, 비밀의 방 잠금 상태를 초기화할까요?')) return;
        const stNum = appState.student.number;
        appState.student.journals = [];
        appState.student.passedExams = {};
        appState.student.readingStreak = { current: 0, max: 0 };
        appState.student.unlockedCosmetics = {};
        enforceUnlockedCosmetics(appState.student);
        appState.student.galleons = 0;
        appState.student.secretRoomUnlocked = false;
        appState.student.receiptSubmittedAt = '';
        appState.currentJournalIndex = -1;
        appState.currentJournalId = '';
        clearJournalDraft(stNum);
        if (appState.shared.submittedReceipts) {
          delete appState.shared.submittedReceipts['num_' + stNum];
          delete appState.shared.submittedReceipts[String(stNum)];
          syncSharedKeyToFirebase('submittedReceipts/num_' + stNum, null);
          syncSharedKeyToFirebase('submittedReceipts/' + stNum, null);
        }
        if (appState.shared.receiptHistory) {
          const prefix = `${stNum}_`;
          Object.keys(appState.shared.receiptHistory).forEach((k) => {
            if (k.startsWith(prefix)) {
              delete appState.shared.receiptHistory[k];
              syncSharedKeyToFirebase('receiptHistory/' + k, null);
            }
          });
        }
        syncStudentToFirebase({ forceReplace: true });
        refreshAllViewsAfterSync();
        if (appState.currentScreen === 'exams') renderExamRoom();
        if (appState.currentScreen === 'records') updateRecordsUI({ forceReset: true });
        showToast('현재 학생의 기록이 초기화되었습니다.');
      });

      onClick('btn-reset-party', () => {
        if (!window.confirm('비밀의 방 로비와 기숙사 방의 가구 배치를 모두 비울까요?')) return;
        appState.shared.partyRooms = createDefaultShared().partyRooms;
        syncSharedKeyToFirebase('partyRooms', appState.shared.partyRooms);
        if (appState.currentScreen === 'party') renderPartyUI();
        showToast('비밀의 방 공간이 초기 빈 방으로 돌아갔습니다.');
      });

      onClick('btn-reset-scripts', () => {
        if (!window.confirm('4개 기숙사 극본 무대 데이터를 모두 초기화할까요?')) return;
        appState.shared.stages = createDefaultShared().stages;
        syncSharedKeyToFirebase('stages', appState.shared.stages);
        if (appState.currentScreen === 'scripts') renderScriptRoom();
        showToast('모든 기숙사 극본 무대가 초기화되었습니다.');
      });

      // 맨 아래 전체 초기화 (선생님 코드 chchch 재입력 확인 필수)
      onClick('btn-full-reset-open', () => {
        const box = document.getElementById('full-reset-confirm-box');
        const inp = document.getElementById('full-reset-code-input');
        const err = document.getElementById('full-reset-error');
        if (box) box.classList.remove('hidden');
        if (inp) {
          inp.value = '';
          inp.focus();
        }
        if (err) err.textContent = '';
      });

      onClick('btn-full-reset-cancel', () => {
        const box = document.getElementById('full-reset-confirm-box');
        if (box) box.classList.add('hidden');
      });

      onClick('btn-full-reset-confirm', () => {
        const inp = document.getElementById('full-reset-code-input');
        const err = document.getElementById('full-reset-error');
        const code = (inp ? inp.value : '').trim();
        if (code !== TEACHER_CODE) {
          if (err) err.textContent = '선생님 코드(chchch)가 올바르지 않습니다.';
          return;
        }
        try {
          Object.keys(localStorage).forEach((k) => {
            if (k.startsWith('hw_play_rpg_')) localStorage.removeItem(k);
          });
        } catch (e) {
          // ignore
        }
        appState.shared = createDefaultShared();
        appState.student = createDefaultStudent(1);
        appState.allStudents = {};
        appState.pendingStudentPatches = {};
        appState.loggedIn = false;
        appState.partyZone = 'lobby';
        appState.decorateMode = false;
        appState.currentJournalIndex = -1;
        appState.currentJournalId = '';
        appState.teacherUnlocked = false;
        try {
          if (appState.firebaseReady && appState.dbRef) {
            appState.dbRef.set(null).catch(() => {});
          }
        } catch (e) {
          // ignore
        }
        const box = document.getElementById('full-reset-confirm-box');
        if (box) box.classList.add('hidden');
        document.getElementById('teacher-auth-gate').classList.remove('hidden');
        document.getElementById('teacher-admin-panel').classList.add('hidden');
        document.getElementById('modal-teacher').classList.add('hidden');
        updateHeaderUI();
        switchScreen('title');
        showToast('전체 초기화가 완료되어 모든 학생·방·극본 기록이 비워졌습니다.');
      });

      // --- 16x16 미니 픽셀 그림판 이벤트 ---
      const paintCanvas = document.getElementById('pixel-paint-canvas');
      if (paintCanvas) {
        const paintAtEvent = (e, eraseOverride) => {
          const rect = paintCanvas.getBoundingClientRect();
          const px = Math.floor(((e.clientX - rect.left) / rect.width) * 16);
          const py = Math.floor(((e.clientY - rect.top) / rect.height) * 16);
          if (px < 0 || px >= 16 || py < 0 || py >= 16) return;
          const idx = py * 16 + px;
          const isErase = eraseOverride || appState.paint.tool === 'eraser';
          appState.paint.pixels[idx] = isErase ? null : appState.paint.color;
          renderPixelPaintStudio();
        };

        paintCanvas.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          appState.paint.drawing = true;
          paintAtEvent(e, e.button === 2);
        });
        paintCanvas.addEventListener('pointermove', (e) => {
          if (!appState.paint.drawing) return;
          paintAtEvent(e, (e.buttons & 2) === 2);
        });
        window.addEventListener('pointerup', () => {
          appState.paint.drawing = false;
        });
        paintCanvas.addEventListener('contextmenu', (e) => e.preventDefault());
      }

      onClick('paint-tool-pen', () => { appState.paint.tool = 'pen'; renderPixelPaintStudio(); });
      onClick('paint-tool-eraser', () => { appState.paint.tool = 'eraser'; renderPixelPaintStudio(); });
      onClick('paint-toggle-grid', () => { appState.paint.showGrid = !appState.paint.showGrid; renderPixelPaintStudio(); });
      onClick('paint-tool-clear', () => {
        appState.paint.pixels = new Array(256).fill(null);
        renderPixelPaintStudio();
      });
      const paintCustomCol = document.getElementById('paint-custom-color');
      if (paintCustomCol) {
        paintCustomCol.addEventListener('input', (e) => {
          appState.paint.color = e.target.value;
          appState.paint.tool = 'pen';
          renderPixelPaintStudio();
        });
      }

      const upgTypeSel = document.getElementById('upgrade-type-input');
      if (upgTypeSel) upgTypeSel.addEventListener('change', renderPixelPaintStudio);

      const scaleSlider = document.getElementById('upgrade-scale-input');
      if (scaleSlider) {
        scaleSlider.addEventListener('input', (e) => {
          const lbl = document.getElementById('upgrade-scale-label');
          if (lbl) lbl.textContent = `${Number(e.target.value).toFixed(2).replace(/\.00$/, '.0')}배`;
          renderPixelPaintStudio();
        });
      }

      onClick('btn-add-upgrade', () => {
        const nm = (document.getElementById('upgrade-name-input').value || '').trim();
        const tp = document.getElementById('upgrade-type-input').value;
        const scaleVal = Number(document.getElementById('upgrade-scale-input').value) || 1.0;
        const hasAnyPixel = appState.paint.pixels.some(Boolean);
        if (!nm) {
          showToast('소품이나 액세서리 이름을 입력하세요.');
          return;
        }
        if (!hasAnyPixel) {
          showToast('16×16 그림판에 최소 1칸 이상 그림을 그려 주세요!');
          return;
        }
        appState.shared.teacherUpgrades.push({
          id: 'custom_' + Date.now(),
          name: nm,
          type: tp,
          color: appState.paint.color,
          scale: scaleVal,
          pixels: [...appState.paint.pixels],
          enabled: true
        });
        document.getElementById('upgrade-name-input').value = '';
        syncSharedKeyToFirebase('teacherUpgrades', appState.shared.teacherUpgrades);
        renderTeacherAdminPanel();
        if (appState.currentScreen === 'party') renderPartyUI();
        showToast(`[${nm}] 투명 배경 16비트 소품이 저장되었습니다!`);
      });

      // --- 기록의 방 (독서 일지, 영수증 카드 & 선생님 제출) ---
      ['journal-date', 'journal-chapter', 'journal-pages', 'journal-quote', 'journal-personality', 'journal-scene'].forEach((fid) => {
        const el = document.getElementById(fid);
        if (!el) return;
        el.addEventListener('input', saveJournalDraft);
        el.addEventListener('change', saveJournalDraft);
        el.addEventListener('compositionend', saveJournalDraft);
      });

      const jForm = document.getElementById('journal-form');
      if (jForm) {
        jForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const st = appState.student;
          const dateVal = document.getElementById('journal-date').value || getTodayISO();
          const isEditing = appState.currentJournalIndex >= 0 && st.journals[appState.currentJournalIndex];
          const existingItem = isEditing ? st.journals[appState.currentJournalIndex] : null;
          const existingId = existingItem ? existingItem.id : '';
          const entryId = existingId || generateJournalId(st.number, dateVal, st.journals);
          const nowTs = Date.now();
          const entry = {
            id: entryId,
            date: dateVal,
            chapter: document.getElementById('journal-chapter').value.trim(),
            pages: document.getElementById('journal-pages').value.trim(),
            quote: document.getElementById('journal-quote').value.trim(),
            personality: document.getElementById('journal-personality').value.trim(),
            scene: document.getElementById('journal-scene').value.trim(),
            createdAt: (existingItem && existingItem.createdAt) || nowTs,
            updatedAt: nowTs
          };
          let targetIdx = appState.currentJournalIndex;
          if (isEditing) {
            st.journals[targetIdx] = entry;
            appState.currentJournalId = entry.id;
            clearJournalDraft(st.number);
            document.getElementById('journal-save-feedback').textContent = '일지가 수정되어 저장되었습니다.';
            showToast('기존 독서 일지를 수정했습니다!');
          } else {
            st.journals.push(entry);
            targetIdx = st.journals.length - 1;
            appState.currentJournalIndex = targetIdx;
            appState.currentJournalId = entry.id;
            st.galleons += 1;
            clearJournalDraft(st.number);
            document.getElementById('journal-save-feedback').textContent = '완료! +1 갈레온 지급 & 인증 카드 발급!';
            showToast('독서 일지 완료! +1 갈레온을 받았습니다!');
          }
          const newlyUnlocked = reconcileCosmeticUnlocks(st);
          syncStudentPathsToFirebase({
            ['journals/' + targetIdx]: entry,
            ['journalMap/' + entry.id]: entry,
            galleons: st.galleons,
            readingStreak: st.readingStreak,
            unlockedCosmetics: st.unlockedCosmetics,
            name: st.name,
            house: st.house
          });

          // 이미 오늘 영수증을 제출한 학생이 오늘 제출된 일지를 수정한 경우 제출 영수증에도 최신 내용 반영
          const today = getTodayISO();
          const receiptKey = 'num_' + st.number;
          const historyKey = `${st.number}_${today}`;
          const existingSub = appState.shared.submittedReceipts && appState.shared.submittedReceipts[receiptKey];
          if (existingSub && existingSub.submittedAt === today && existingSub.journal &&
              (existingSub.journal.id === entry.id || entry.date === today)) {
            const updatedSub = Object.assign({}, existingSub, {
              name: st.name,
              house: st.house,
              char: JSON.parse(JSON.stringify(st.char)),
              journal: JSON.parse(JSON.stringify(entry)),
              updatedAt: nowTs
            });
            appState.shared.submittedReceipts[receiptKey] = updatedSub;
            if (!appState.shared.receiptHistory) appState.shared.receiptHistory = {};
            appState.shared.receiptHistory[historyKey] = updatedSub;
            syncSharedKeyToFirebase('submittedReceipts/' + receiptKey, updatedSub);
            syncSharedKeyToFirebase('receiptHistory/' + historyKey, updatedSub);
          }

          if (newlyUnlocked.length > 0) {
            const names = newlyUnlocked.map((u) => u.label).join(', ');
            showToast(`독서일지 연속 달성! 꾸미기 [${names}] 해금!`);
          }
          updateHeaderUI();
          updateRecordsUI();
          if (appState.teacherUnlocked && isTeacherModalOpen()) {
            renderTeacherReceiptsLiveSection();
          }
        });
      }

      onClick('btn-journal-new', () => {
        appState.currentJournalIndex = -1;
        appState.currentJournalId = '';
        clearJournalDraft(appState.student.number);
        document.getElementById('journal-save-feedback').textContent = '';
        updateRecordsUI({ forceReset: true });
      });
      onClick('btn-journal-prev', () => {
        const len = appState.student.journals.length;
        if (len === 0) return;
        saveJournalDraft();
        appState.currentJournalIndex = appState.currentJournalIndex <= 0 ? 0 : appState.currentJournalIndex - 1;
        appState.currentJournalId = (appState.student.journals[appState.currentJournalIndex] && appState.student.journals[appState.currentJournalIndex].id) || '';
        updateRecordsUI();
      });
      onClick('btn-journal-next', () => {
        const len = appState.student.journals.length;
        if (len === 0) return;
        saveJournalDraft();
        if (appState.currentJournalIndex < 0) appState.currentJournalIndex = 0;
        else if (appState.currentJournalIndex < len - 1) appState.currentJournalIndex += 1;
        appState.currentJournalId = (appState.student.journals[appState.currentJournalIndex] && appState.student.journals[appState.currentJournalIndex].id) || '';
        updateRecordsUI();
      });
      const jHistSel = document.getElementById('journal-history-select');
      if (jHistSel) {
        jHistSel.addEventListener('change', (e) => {
          saveJournalDraft();
          appState.currentJournalIndex = Number(e.target.value);
          appState.currentJournalId = (appState.currentJournalIndex >= 0 && appState.student.journals[appState.currentJournalIndex])
            ? (appState.student.journals[appState.currentJournalIndex].id || '')
            : '';
          updateRecordsUI({ forceDraftReload: appState.currentJournalIndex < 0 });
        });
      }
      onClick('btn-download-receipt', downloadReceiptAsPNG);
      onClick('btn-print-receipt', printSingleReceipt);
      onClick('btn-submit-receipt-teacher', submitReceiptToTeacher);

      // --- 비밀의 방 꾸미기 모드 토글, 채팅 입력 & 캔버스 배치/이동 ---
      onClick('btn-toggle-decorate', () => {
        appState.decorateMode = !appState.decorateMode;
        if (!appState.decorateMode) {
          appState.pendingShopItem = null;
          appState.movingPlacedIndex = null;
        }
        renderPartyUI();
        showToast(appState.decorateMode
          ? '꾸미기 모드가 켜졌습니다! 소품을 고르거나 내 소품을 옮길 수 있어요.'
          : '꾸미기 모드를 껐습니다. 이제 대화와 감상만 가능합니다.');
      });

      const chatForm = document.getElementById('party-chat-form');
      if (chatForm) {
        chatForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const inp = document.getElementById('party-chat-input');
          const msg = (inp ? inp.value : '').trim();
          if (!msg) return;
          appendPartyLog(appState.partyZone, 'chat', msg);
          if (inp) inp.value = '';
        });
      }

      const partyCanvas = document.getElementById('party-canvas');
      if (partyCanvas) {
        partyCanvas.addEventListener('click', (e) => {
          const rect = partyCanvas.getBoundingClientRect();
          const rx = (e.clientX - rect.left) / rect.width;
          const ry = (e.clientY - rect.top) / rect.height;
          const zone = appState.partyZone;

          // 1. 로비에서 4개 기숙사 문 영역 클릭 판정 (꾸미기 모드와 무관하게 이동 가능)
          if (zone === 'lobby' && ry < 0.28 && !appState.pendingShopItem && appState.movingPlacedIndex === null) {
            const doorHouses = ['그리핀도르', '래번클로', '후플푸프', '슬리데린'];
            const idx = Math.floor(rx * 4);
            if (doorHouses[idx]) {
              tryEnterHouseDoor(doorHouses[idx]);
              return;
            }
          }

          // 꾸미기 모드가 꺼져 있으면 배치/구매/이동 모두 잠금
          if (!appState.decorateMode) {
            return;
          }

          // 2. 내 소품 이동 중일 때 새 위치로 이동
          if (appState.movingPlacedIndex !== null) {
            const arr = appState.shared.partyRooms[zone] || [];
            const targetItem = arr[appState.movingPlacedIndex];
            if (targetItem && isOwnPlacedItem(targetItem)) {
              targetItem.x = Math.max(0.06, Math.min(0.94, rx));
              targetItem.y = Math.max(0.32, Math.min(0.92, ry));
              appState.movingPlacedIndex = null;
              syncSharedKeyToFirebase('partyRooms/' + zone, arr);
              renderPartyUI();
              showToast('소품을 새 위치로 옮겼습니다!');
            } else {
              appState.movingPlacedIndex = null;
              renderPartyUI();
            }
            return;
          }

          // 3. 소품 구매 후 배치
          if (appState.pendingShopItem) {
            if (appState.student.galleons < 1) {
              showToast('갈레온이 부족합니다.');
              appState.pendingShopItem = null;
              renderPartyUI();
              return;
            }
            if (!appState.shared.partyRooms[zone]) appState.shared.partyRooms[zone] = [];
            const newPlaced = {
              id: appState.pendingShopItem.id,
              name: appState.pendingShopItem.name,
              sprite: appState.pendingShopItem.sprite,
              color: appState.pendingShopItem.color,
              w: Number(appState.pendingShopItem.w) || 14,
              h: Number(appState.pendingShopItem.h) || 14,
              scale: Number(appState.pendingShopItem.scale) || 2.0,
              pixels: appState.pendingShopItem.pixels || null,
              x: Math.max(0.06, Math.min(0.94, rx)),
              y: Math.max(0.32, Math.min(0.92, ry)),
              ownerNumber: appState.student.number,
              owner: appState.student.name
            };
            appState.shared.partyRooms[zone].push(newPlaced);
            appState.student.galleons -= 1;
            appState.pendingShopItem = null;
            syncStudentPathsToFirebase({ galleons: appState.student.galleons });
            safeSaveSharedLocal();
            try {
              if (appState.firebaseReady && appState.dbRef) {
                appState.dbRef.child('shared/partyRooms/' + zone).transaction((cur) => {
                  const list = Array.isArray(cur) ? cur.slice() : (cur && typeof cur === 'object' ? Object.values(cur) : []);
                  list.push(newPlaced);
                  return list;
                }).catch(() => {
                  syncSharedKeyToFirebase('partyRooms/' + zone, appState.shared.partyRooms[zone]);
                });
              }
            } catch (err) {
              syncSharedKeyToFirebase('partyRooms/' + zone, appState.shared.partyRooms[zone]);
            }
            updateHeaderUI();
            renderPartyUI();
            showToast('1 갈레온을 사용해 멋진 소품을 배치했습니다!');
            return;
          }

          // 4. 캔버스에서 내가 배치한 소품을 직접 클릭하면 이동 모드로 전환
          const arr = appState.shared.partyRooms[zone] || [];
          for (let i = arr.length - 1; i >= 0; i--) {
            const it = arr[i];
            if (Math.abs(it.x - rx) < 0.06 && Math.abs(it.y - ry) < 0.08) {
              if (isOwnPlacedItem(it)) {
                appState.movingPlacedIndex = i;
                renderPartyUI();
              } else {
                showToast(`${it.owner || '다른 친구'} 학생이 배치한 소품은 직접 놓은 학생만 옮기거나 지울 수 있습니다.`);
              }
              return;
            }
          }
        });
      }

      document.querySelectorAll('[data-party-door]').forEach((btn) => {
        btn.addEventListener('click', () => tryEnterHouseDoor(btn.getAttribute('data-party-door')));
      });
      onClick('btn-cancel-placement', () => {
        appState.pendingShopItem = null;
        appState.movingPlacedIndex = null;
        renderPartyUI();
      });

      // --- 시험의 방 ---
      onClick('btn-submit-exam', submitActiveExam);
      onClick('btn-close-report', () => {
        appState.examReactionMode = 'idle';
        document.getElementById('modal-exam-report').classList.add('hidden');
        renderExamRoom();
      });

      // --- 극본의 방 (대본 작성 공간 / 업로드 대본 합치기 분리 + 실시간 동기화) ---
      document.querySelectorAll('.script-view-tab[data-script-view]').forEach((tab) => {
        tab.addEventListener('click', () => {
          switchScriptView(tab.getAttribute('data-script-view'));
        });
      });
      document.querySelectorAll('.stage-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          appState.currentStageHouse = tab.getAttribute('data-stage-house');
          renderScriptRoom();
        });
      });
      const partSel = document.getElementById('script-part-select');
      if (partSel) partSel.addEventListener('change', renderScriptRoom);

      onClick('btn-add-cast', () => {
        const role = (document.getElementById('cast-role-input').value || '').trim();
        const actor = (document.getElementById('cast-actor-input').value || '').trim();
        if (!role || !actor) {
          showToast('배역과 학생 이름을 모두 입력해 주세요.');
          return;
        }
        const house = appState.currentStageHouse;
        appState.shared.stages[house].cast.push({ role, actor });
        document.getElementById('cast-role-input').value = '';
        document.getElementById('cast-actor-input').value = '';
        syncSharedKeyToFirebase(`stages/${house}/cast`, appState.shared.stages[house].cast);
        renderScriptRoom();
      });

      document.querySelectorAll('.block-type-btn').forEach((btn) => {
        btn.addEventListener('click', () => setScriptBlockType(btn.getAttribute('data-btype')));
      });

      const scriptAuthorInp = document.getElementById('script-author-input');
      const scriptTopicInp = document.getElementById('script-topic-input');
      if (scriptAuthorInp) {
        scriptAuthorInp.addEventListener('input', () => {
          const house = appState.currentStageHouse;
          const partKey = document.getElementById('script-part-select').value;
          const part = appState.shared.stages[house] && appState.shared.stages[house].parts[partKey];
          if (part) {
            part.author = scriptAuthorInp.value;
            scheduleStagePartLiveSync(house, partKey);
          }
        });
      }
      if (scriptTopicInp) {
        scriptTopicInp.addEventListener('input', () => {
          const house = appState.currentStageHouse;
          const partKey = document.getElementById('script-part-select').value;
          const part = appState.shared.stages[house] && appState.shared.stages[house].parts[partKey];
          if (part) {
            part.topic = scriptTopicInp.value;
            scheduleStagePartLiveSync(house, partKey);
          }
        });
      }

      const addBlockFn = () => {
        const house = appState.currentStageHouse;
        const partKey = document.getElementById('script-part-select').value;
        const part = appState.shared.stages[house].parts[partKey];
        const blocks = ensurePartBlocks(part);
        const textVal = (document.getElementById('script-block-text').value || '').trim();
        const speakerVal = (document.getElementById('script-block-speaker').value || '').trim();

        if (!textVal) {
          showToast('블록에 넣을 내용을 입력해 주세요!');
          return;
        }
        if (appState.activeBlockType === '대사' && !speakerVal) {
          showToast('대사를 말하는 인물 이름을 입력해 주세요!');
          return;
        }

        blocks.push({
          type: appState.activeBlockType,
          speaker: appState.activeBlockType === '대사' ? speakerVal : '',
          text: textVal
        });
        document.getElementById('script-block-text').value = '';
        lastAutoStarterText = '';
        syncStagePartLive(house, partKey);
        renderScriptBlocksStack(house, partKey);
      };
      onClick('btn-add-script-block', addBlockFn);
      const blockTextInp = document.getElementById('script-block-text');
      if (blockTextInp) {
        blockTextInp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            addBlockFn();
          }
        });
      }

      onClick('btn-upload-script', () => {
        const house = appState.currentStageHouse;
        const partKey = document.getElementById('script-part-select').value;
        const author = (document.getElementById('script-author-input').value || '').trim() || appState.student.name;
        const topic = (document.getElementById('script-topic-input').value || '').trim();
        const target = appState.shared.stages[house].parts[partKey];
        const blocks = ensurePartBlocks(target);
        const compiled = compileBlocksToBody(blocks);

        if (blocks.length === 0 || !compiled) {
          showToast('최소 1개 이상의 해설·대사·지문 블록을 쌓은 뒤 업로드해 주세요!');
          return;
        }
        target.author = author;
        target.topic = topic || '협동과 우정';
        target.blocks = blocks;
        target.body = compiled;
        target.uploaded = true;
        target.updatedAt = getTodayISO();

        syncSharedKeyToFirebase(`stages/${house}/parts/${partKey}`, target);
        document.getElementById('script-save-feedback').textContent = `${target.label} 업로드 완료!`;
        renderScriptRoom();
        showToast(`${house} 무대에 블록 극본이 업로드되었습니다!`);
      });

      onClick('btn-merge-scripts', () => {
        const text = buildMergedScriptText(appState.currentStageHouse);
        document.getElementById('merged-script-preview').textContent = text;
        showToast('최종 극본을 하나로 합쳤습니다!');
      });

      onClick('btn-export-script-png', () => {
        const text = buildMergedScriptText(appState.currentStageHouse);
        document.getElementById('merged-script-preview').textContent = text;
        exportMergedScriptAsPNG(appState.currentStageHouse);
      });

      onClick('btn-export-pdf', () => {
        const text = buildMergedScriptText(appState.currentStageHouse);
        document.getElementById('merged-script-preview').textContent = text;
        const printArea = document.getElementById('print-only-script');
        printArea.textContent = text;
        window.print();
      });

      onClick('btn-export-txt', () => {
        const house = appState.currentStageHouse;
        const text = buildMergedScriptText(house);
        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${house}_해리포터_최종극본.txt`;
        a.click();
        URL.revokeObjectURL(url);
        showToast(`${house} 최종 극본을 .txt로 저장했습니다!`);
      });

      // 애니메이션 루프 시작
      startAnimationLoop();
    } catch (bootErr) {
      console.error('초기화 중 복구 가능한 오류:', bootErr);
    }
  });
})();
