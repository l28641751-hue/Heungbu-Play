// 1편 입춘 — 편 묶음. 이 폴더에 입춘 전용 내용을 모은다.
//   ep.js    편 정보(이 파일)
//   lines.js 대사 묶음
//   mini.js  미니게임(붓글씨 「입춘대길」)
// 새 편은 이 폴더를 복사해 episodes/<편 id>/ 로 만들고, episodes/index.js 에서 ready 를 true 로 바꾼다.
// 그림·소리는 아직 공통 assets/ 에 있다(입춘 것). 두 번째 편을 넣을 때 편마다 assets 폴더를 나눈다.
import { BGFX } from './bgfx.js';   // 배경 움직임(물 · 버들, tools/bake_flow.py)
export const EP = {
  bgfx: BGFX,
  id: 'ipchun', no: 1, name: '입춘', kind: '절기', date: '2027-02-04',
  title: '1편 · 입춘', card: 'ep01', dexBase: 0,
  meaning: '봄의 시작. 대문에 입춘첩을 붙여 한 해의 복을 빈다.',
  hanja: '立',
  hanjaRead: '立 (설 립)',            // 밥상 장면에 '오늘 배운 글자'로 나온다
  work: '입춘첩 쓰기',                 // 흥부에게 시키는 일
  lure: '체',                          // 도깨비 꾀기 소품
  mini: { kind: 'brush', name: '붓글씨 「입춘대길」', open: '붓 1·먹 3·한지 5가 모이면 열려요', mats: [['brush', '붓', 'ic_brush'], ['meok', '먹', 'ic_meok'], ['hanji', '한지', 'ic_hanji']] },
  feast: '오신채와 떡',
  w: {
    sheet: '입춘첩', unit: '장', doIt: '쓰게', doing: '쓰는 중', noun: '입춘첩 쓰기',
    result: '입춘편 결과', intro: '입춘날 아침, 흥부가 입춘첩 쓰기 싫어 도망쳤다!',
    howWork: '잡으면 화면을 빠르게 눌러 입춘첩을 쓰게 한다. 몇 장 쓰면 흥부가 튄다 — 또 잡아라',
    howWork2: '화면을 빠르게 눌러 입춘첩 쓰기', more: '한 장 더', round0: '흥부를 찾아 잡고, 입춘첩을 쓰게 하라! (모르면 오른쪽 위 멈춤 단추)',
    lureTip: '바닥의 [체] 쪽으로 꾀어내면 구멍을 센다', lurePop: '체다! 구멍 세느라 정신없다',
    tipBig: '팁: 마지막 마당 10장을 채우면 먹이 나와요!', pick: '10장을 채우면 마당이 바로 끝난다 — 떨어진 엽전과 재료는 그 전에 주워라!',
  },
  event: { kind: 'jang', name: '입춘 장치기', unit: '장', goal: 5, desc: '공을 몰아 흥부네 문에 넣고, 일주일 안에 입춘첩 5장을 붙인다', learn: ['장치기는 정초나 농한기에 아이들이 편을 갈라, 산에서 베어 온', '굽은 나무 채로 공을 쳐서 상대편 문에 넣던 놀이예요.'] },
};
