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
    { id: 'hedwigArm', text
