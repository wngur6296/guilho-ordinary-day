'use strict';
// 줄 접두사: (없음)=내레이터, ~=구일호, *=시스템
// opts: t=문구, go=이동(문자열|함수), rec=내레이터가 시킨 행동, kind=친절, neutral=반항 집계 제외, set=플래그, req=조건

const ENDINGS = [
  ['obey',   '성실한 사원',           '시키는 대로 했다'],
  ['present','프레젠테이션의 신',     '회의실에서'],
  ['coffee', '꿈에서 깨다',           '수상한 음료'],
  ['loop',   '영원한 엘리베이터',     '버튼을 계속 누르면'],
  ['roof',   '새벽의 옥상',           '높은 곳의 공기'],
  ['silence','정적',                  '빨간 버튼'],
  ['rebel',  '반역자',                '말을 안 들을수록'],
  ['friend', '내레이터의 친구',       '친절하게, 여러 번'],
  ['party',  '깜짝 생일 파티',        '냉장고 속 비밀'],
  ['thief',  '케이크 도둑',           '냉장고 속 유혹'],
  ['master', '버튼의 달인',           '초록 버튼, 끝까지'],
  ['wait',   '기다리는 자',           '아무것도 안 하면'],
  ['secret', '관리자의 방',           '출근 시간을 기억하라']
];

const REACT = [
  ['…그렇게 나오시겠다.', '음. 내 대본에는 없는 행동이군.', '뭐, 이 정도는 예상 범위야. 아마도.'],
  ['또 그러네. 이게 취미야?', '구일호, 지금 나 시험하는 거지?', '대본이 점점 찢어지고 있어.'],
  ['좋아. 이제 대본 따윈 없다.', '아무도 내 말을 안 들어. 원래 그랬지.', '그래, 네 맘대로 해. 난 해설이나 하겠어.']
];

const STORY = {
start: {
  art: 'desk', mood: 'calm',
  idle: { say: [16, '…버튼 안 누르니? 나는 기다릴 수 있어. 시간은 많거든.'], end: [38, 'end_wait'] },
  text: S => {
    if (S.v.start > 1) return ['구일호는 다시 책상 앞에 서 있었다.', '내레이터가 만족스럽게 고개를 끄덕인 것 같다.', '“그래, 이제 제자리야. 버튼을 누르자.”'];
    const a = ['구일호는 아주 평범한 사원이었다.', '매일 아침 9시 14분에 출근해 같은 의자에 앉았고, 같은 버튼을 눌렀다.'];
    const h = new Date().getHours();
    if (h >= 0 && h < 5) a.unshift('*새벽 ' + h + '시. 이 시간에 이 게임을 하다니, 구일호만큼 평범하진 않군요.');
    a.push('그리고 오늘도 구일호는 초록 버튼을 누를 것이다.');
    return a;
  },
  opts: [
    { t: '초록 버튼을 누른다', go: 'button', rec: true },
    { t: '일어나 복도로 나간다', go: 'hall' },
    { t: '책상 밑을 들여다본다', go: 'under' }
  ]
},

under: {
  art: 'under', mood: 'tense',
  enter: S => { S.flag.key = true; },
  text: ['구일호는 책상 밑을 들여다보았다.', '먼지와 과자 부스러기, 그리고 ‘서버실 출입증’이 떨어져 있었다.', '내 대본엔 책상 밑이라는 장소가 없다. 일어나서 버튼이나 눌러, 구일호.'],
  opts: [
    { t: '출입증을 챙기고 버튼을 누른다', go: 'button', rec: true },
    { t: '출입증을 챙기고 복도로 나간다', go: 'hall' },
    { t: '“죄송해요, 내레이터님.” 사과한다', go: 'start', kind: true, neutral: true }
  ]
},

button: {
  art: 'desk', mood: 'calm',
  redirect: S => (S.cnt.btn >= 29 ? 'end_master' : null),
  enter: S => { S.cnt.btn++; },
  text: S => {
    const n = S.cnt.btn;
    if (n === 1) return ['버튼을 누르자 모니터에 ‘업무 완료’가 떴다.', '구일호는 만족했다.', '봤지? 이게 행복이야. 이제 퇴근해도 좋다.'];
    if (n < 5) return ['딸깍. 모니터에는 여전히 ‘업무 완료’.', '이미 끝난 일이다. 퇴근해, 구일호.'];
    if (n < 10) return ['딸깍. 딸깍. 딸깍.', '…지금 뭐 하는 거지? 설마 재미있어?'];
    if (n < 20) return ['“그만. 이미 끝났다고 했다. 손가락 아프지도 않니?”', '딸깍.', '내레이터는 한숨조차 쉬지 못했다.'];
    return ['버튼은 이제 불이 날 지경이다.', '“…좋아, 몇 번 남았는지 세어 줄게. 끝까지 갈 거면 가봐.”'];
  },
  opts: [
    { t: '퇴근한다', go: 'end_obey', rec: true },
    { t: '한 번 더 누른다', go: 'button' },
    { t: '복도로 나간다', go: 'hall' }
  ]
},

hall: {
  art: 'hall', mood: 'calm',
  text: S => S.v.hall > 1
    ? ['다시 복도다. 형광등이 깜빡인다.', '구일호는 왼쪽 회의실로 걸어 들어갔다. …들어가는 게 좋을 거다.']
    : ['복도에는 문이 세 개 있었다.', '왼쪽은 회의실, 오른쪽은 탕비실, 정면은 엘리베이터. 구석에서는 비상계단 표지가 깜빡였다.', '구일호는 왼쪽 회의실로 걸어 들어갔다.'],
  opts: [
    { t: '회의실로 들어간다', go: 'meeting', rec: true },
    { t: '탕비실로 간다', go: 'breakroom' },
    { t: '엘리베이터 앞으로 간다', go: 'elevator' },
    { t: '비상계단으로 간다', go: 'stairs' },
    { t: '책상으로 돌아간다', go: 'start' }
  ]
},

meeting: {
  art: 'meeting', mood: 'calm',
  text: S => {
    const a = ['회의실에는 아무도 없었다. 프로젝터만 윙윙 돌고 있다.', '화이트보드에는 ‘정답은 내가 정한다’라고 적혀 있다.'];
    if (S.flag.doodle) a.push('…화이트보드에 누가 콧수염 난 내 얼굴을 그려놨군. 기분 나쁘게.');
    if (S.flag.thanks) a.push('구석에 작게 ‘늘 고마워요’라고 쓰여 있다. 내레이터는 못 본 척했다.');
    a.push('구일호는 발표를 시작했다. 원래 그러려고 온 거니까.');
    return a;
  },
  opts: [
    { t: '발표를 시작한다', go: 'end_present', rec: true },
    { t: '화이트보드로 간다', go: 'board' },
    { t: '천장 환기구를 열어본다', go: 'vent' },
    { t: '복도로 나간다', go: 'hall' }
  ]
},

board: {
  art: 'board', mood: 'silly',
  text: ['마커가 구일호의 손에 쥐어졌다.', '내레이터: 그거 내려놔. 그건 내 건데.'],
  opts: [
    { t: '마커를 내려놓는다', go: 'meeting', rec: true },
    { t: '내레이터 얼굴을 그린다 (콧수염 포함)', go: 'meeting', set: { doodle: 1 } },
    { t: '‘늘 고마워요’라고 쓴다', go: 'meeting', kind: true, neutral: true, set: { thanks: 1 } }
  ]
},

vent: {
  art: 'vent', mood: 'tense',
  text: ['환기구는 좁고 어두웠다.', '기어가면 서버실 쪽으로 이어지는 것 같다.', '거긴 위험해. 아니, 그냥 지루해. 돌아와.'],
  opts: [
    { t: '회의실로 돌아간다', go: 'meeting', rec: true },
    { t: '끝까지 기어간다', go: 'server' }
  ]
},

breakroom: {
  art: 'break', mood: 'silly',
  text: ['탕비실에는 커피 머신과 냉장고가 있었다.', '머신에는 ‘마시지 마시오 – 내레이터’라고 쓴 포스트잇.', '구일호는 커피를 마셨다. 나쁜 일은 일어나지 않았다. 아마도.'],
  opts: [
    { t: '커피를 마신다', go: 'end_coffee', rec: true },
    { t: '냉장고를 연다', go: 'fridge' },
    { t: '복도로 나간다', go: 'hall' }
  ]
},

fridge: {
  art: 'fridge', mood: 'silly',
  text: ['냉장고 안에는 작은 케이크 하나.', '초콜릿 글씨: ‘HAPPY BIRTHDAY, 나’.', '…봤구나. 오늘이 내 생일이라는 건 아무도 모르는 줄 알았는데. 문 닫아.'],
  opts: [
    { t: '냉장고를 닫는다', go: 'breakroom', rec: true },
    { t: '케이크를 꺼내 생일 노래를 불러준다', go: 'end_party', kind: true, neutral: true },
    { t: '몰래 한 입 먹는다', go: 'end_thief' }
  ]
},

elevator: {
  art: 'elev', mood: 'tense',
  text: ['엘리베이터 표시등은 계속 9층을 가리키고 있었다.', '고장났어. 타지 마. 비상계단이 훨씬 좋아.'],
  opts: [
    { t: '비상계단으로 간다', go: 'stairs', rec: true },
    { t: '엘리베이터를 탄다', go: 'ride' },
    { t: '복도로 돌아간다', go: 'hall' }
  ]
},

ride: {
  art: 'elev', mood: 'tense',
  redirect: S => (S.cnt.elev >= 6 ? 'end_loop' : (S.cnt.elev === 2 ? 'b13' : null)),
  enter: S => { S.cnt.elev++; },
  text: S => {
    const n = S.cnt.elev;
    if (n === 1) return ['문이 닫히고 엘리베이터가 덜컹거렸다.', '표시등은 여전히 9. 문이 열리자 같은 복도였다.', '내가 고장났다고 했잖아.'];
    if (n === 2) return ['덜컹. 표시등: 9… 8… 7…', '문이 열렸다. 같은 복도. …정말 같은 복도인가?'];
    if (n === 4) return ['다시 9층. 아니, 9층이 아닌 것 같다.', '“…나도 이제 어디가 어딘지 모르겠다.”'];
    return ['덜컹. 문이 열렸지만, 아무도 내리지 않았다.', '“그만 눌러. 제발.”'];
  },
  opts: [
    { t: '다시 버튼을 누른다', go: 'ride' },
    { t: '내려서 엘리베이터 앞으로', go: 'elevator', rec: true }
  ]
},

b13: {
  art: 'b13', mood: 'tense',
  text: ['표시등이 숫자 대신 B13을 가리켰다.', '이런 층은 건물 안내도에 없다. 복도 끝에는 ‘서버실’ 문이 열려 있다.', '…이건 내 대본에 없는 층이야. 어서 돌아가.'],
  opts: [
    { t: '엘리베이터로 돌아간다', go: 'ride', rec: true },
    { t: '서버실로 들어간다', go: 'server' }
  ]
},

stairs: {
  art: 'stairs', mood: 'calm',
  text: ['비상계단. 위로 한 층만 올라가면 옥상이다.', '아래쪽은 어둡고 서늘했다.', '위로 가. 옥상 공기가 좋거든.'],
  opts: [
    { t: '위로 올라간다', go: 'roof', rec: true },
    { t: '아래로 내려간다', go: 'servdoor' },
    { t: '복도로 돌아간다', go: 'hall' }
  ]
},

servdoor: {
  art: 'servdoor', mood: 'tense',
  text: S => S.flag.key
    ? ['계단 끝에 ‘서버실’이라고 쓴 문이 있었다.', '주머니의 출입증이 은근히 무겁다.']
    : ['계단 끝에 ‘서버실’이라고 쓴 문이 있었다.', '‘출입증 필요’. 구일호에게는 없었다.'],
  opts: [
    { t: '출입증을 댄다', go: 'server', req: S => S.flag.key },
    { t: '문을 두드린다', go: 'knock' },
    { t: '다시 올라간다', go: 'stairs', rec: true }
  ]
},

knock: {
  art: 'servdoor', mood: 'silly',
  text: ['쾅쾅. 아무 대답도 없다.', '두드린다고 열릴 문이면 문이 아니지.', '…책상 밑 같은 곳을 뒤져보든가. 아니, 방금 한 말은 못 들은 걸로 해.'],
  opts: [{ t: '물러난다', go: 'servdoor', rec: true }]
},

server: {
  art: 'server', mood: 'tense',
  text: ['서버실. 수천 개의 LED가 깜빡이고 있다.', '중앙에는 빨간 버튼. 라벨에는 ‘NARRATOR ON/OFF’.', '그 버튼은 만지지 마. 제발. 그냥 돌아가서 초록 버튼이나 누르자.'],
  opts: [
    { t: '돌아간다', go: 'hall', rec: true },
    { t: '빨간 버튼을 누른다', go: 'end_silence' },
    { t: '안쪽의 키패드 문으로 간다', go: 'keypad' },
    { t: '“이제 내가 내레이터 한다.”', go: 'end_rebel', req: S => S.stats.defy >= 6 }
  ]
},

keypad: {
  art: 'keypad', mood: 'tense',
  text: ['서버실 안쪽에 낡은 키패드가 달린 철문이 있다.', '‘관리자 전용. 4자리.’', '아, 그건 진짜 건드리지 마. 내가 안 쓰는 방이야.'],
  opts: [
    { t: '1 2 3 4', go: 'kp_bad' },
    { t: '0 1 0 9', go: 'kp_name' },
    { t: '0 9 1 4', go: 'end_secret' },
    { t: '돌아간다', go: 'server', rec: true }
  ]
},
kp_bad: {
  art: 'keypad', mood: 'silly',
  text: ['삑—. 틀렸다.', '1234라니. 너 보안 교육 안 들었니?'],
  opts: [{ t: '다시 입력', go: 'keypad' }]
},
kp_name: {
  art: 'keypad', mood: 'silly',
  text: ['삑—. 틀렸다.', '네 사번이잖아. 그건 네가 제일 잘 알 텐데…', '…힌트를 주자면, 출근 시간이다. 아, 내가 지금 뭐라고 한 거지?'],
  opts: [{ t: '다시 입력', go: 'keypad' }]
},

roof: {
  art: 'roof', mood: 'calm',
  text: ['옥상에는 새벽 공기와 도시의 불빛뿐이었다.', '구일호는 난간에 기대어 하늘을 보았다.', '그리고 오늘 하루는 그렇게 평화롭게 끝났다.'],
  opts: [
    { t: '그냥 하늘을 본다', go: 'end_roof', rec: true },
    { t: '“그런데 당신은 누구예요?” 하고 묻는다', go: 'talk' },
    { t: '계단으로 돌아간다', go: 'stairs' }
  ]
},
talk: {
  art: 'roof', mood: 'calm',
  text: S => S.stats.kind >= 3
    ? ['…나? 나는 그냥 이 이야기를 말해주는 사람이야.', '그런데 요즘 네가 다정하게 대해줘서, 어색하네.', '“…고마워. 그런 말은 처음 들어봐.”']
    : ['…나? 나는 그냥 이 이야기를 말해주는 사람이야.', '말을 잘 들어주는 쪽이 좋긴 하지. 하지만 괜찮아. 네 이야기니까.'],
  opts: [
    { t: '“늘 곁에서 설명해줘서 고마워요.”', go: 'talk2', kind: true, neutral: true },
    { t: '“같이 이 사무실을 나가요.”', go: S => (S.stats.kind >= 3 ? 'end_friend' : 'talkno') },
    { t: '난간으로 돌아간다', go: 'roof' }
  ]
},
talk2: {
  art: 'roof', mood: 'calm',
  text: ['…그런 말, 대본에 쓴 적 없는데.', '내레이터는 잠깐 말이 없었다.'],
  opts: [{ t: '“같이 나가요.”', go: S => (S.stats.kind >= 3 ? 'end_friend' : 'talkno'), kind: true, neutral: true },
         { t: '조용히 곁에 선다', go: 'roof', neutral: true }]
},
talkno: {
  art: 'roof', mood: 'calm',
  text: ['“아직은 아냐. 나는 아직… 너를 잘 모르거든.”', '“조금 더 다정하게 대해줘 봐. 이 사무실 곳곳에서.”'],
  opts: [{ t: '난간으로 돌아간다', go: 'roof' }]
},

// ───────── 엔딩 ─────────
end_obey:   { end: 'obey',   art: 'desk',  mood: 'calm',  text: ['구일호는 퇴근했다.', '그리고 다음 날 아침 9시 14분에 출근해 같은 버튼을 눌렀다.', '그 다음 날도. 그 다음 날도.', '구일호는 행복했다. 적어도 내레이터는 그렇게 말했다.'] },
end_present:{ end: 'present',art: 'meeting',mood:'silly', text: ['구일호는 빈 회의실에서 40분 동안 발표했다.', '프로젝터에서 박수 소리가 흘러나왔다.', '구일호는 승진했다. 책상은 그대로였고, 버튼만 빨간색이 되었다.'] },
end_coffee: { end: 'coffee', art: 'break', mood: 'silly', text: ['커피는 쓰고 따뜻했다.', '눈을 떠보니 구일호는 책상에 엎드려 있었다. 모니터에는 09:14.', '“꿈이었나?” 아니, 꿈이 이렇게 현실적일 리 없다.', '…내가 커피 마시지 말라고 했잖아.'] },
end_loop:   { end: 'loop',   art: 'elev',  mood: 'tense', text: ['엘리베이터는 계속 층을 스쳐 지나갔다.', '9, 8, 7… 그리고 다시 9.', '“나도 같이 갇혔어. 네가 자꾸 눌러서.”', '구일호와 내레이터는 영원히 대화를 나누게 되었다. 이건 나쁜 엔딩이 아닌 걸지도.'] },
end_roof:   { end: 'roof',   art: 'roof',  mood: 'calm',  text: ['동쪽 하늘이 천천히 밝아왔다.', '구일호는 태어나서 처음으로 일출을 끝까지 보았다.', '버튼도, 출근도, 내레이터도 잠시 잊었다.', '…좋은 하루가 될 것 같다.'] },
end_silence:{ end: 'silence',art: 'server',mood: 'none',  enter: S => { S.silent = true; },
  text: ['*내레이터가 꺼졌습니다.', '~…', '~구일호는 처음으로 자기 발소리를 들었다.', '~구일호는 처음으로 아무도 시키지 않은 곳에 갔다.', '~아무도 말해주지 않는 하루는 조용하고, 조금 무서웠고, 이상하게 자유로웠다.'] },
end_rebel:  { end: 'rebel',  art: 'server',mood: 'silly', text: ['“…내가 한다고?”', '구일호는 마이크를 쥐었다. 내레이터는 멍하니 서 있었다.', '“구일호는 사표를 냈다. 그리고 해변으로 갔다.”', '“이 문장은 내가 쓴 거다.” 내레이터는 처음으로 박수를 쳤다.'] },
end_friend: { end: 'friend', art: 'roof',  mood: 'calm',  text: ['구일호와 내레이터는 나란히 사무실을 나섰다.', '내레이터가 처음으로 점심을 먹었다. 먹을 수 있는지는 몰랐지만.', '“오늘은 대본 없이 해볼게.”', '구일호는 처음으로 누군가와 함께 퇴근했다.'] },
end_party:  { end: 'party',  art: 'cake',  mood: 'silly', text: ['구일호는 어색하게 생일 노래를 불렀다.', '내레이터는 훌쩍였다. “…나, 생일 파티는 처음이야.”', '사무실 불이 모두 켜지고 어디선가 풍선이 쏟아졌다.', '그 날 이후 사무실의 초록 버튼은 금색이 되었다.'] },
end_thief:  { end: 'thief',  art: 'cake',  mood: 'silly', text: ['구일호는 몰래 케이크 한 입을 먹었다.', '“…내 케이크.”', '내레이터는 석 달 동안 구일호에게 말을 걸지 않았다.', '구일호는 석 달 동안 달콤한 침묵을 즐겼다.'] },
end_master: { end: 'master', art: 'desk',  mood: 'silly', text: ['딸깍, 딸깍, 딸깍 — 서른 번째.', '“…졌다. 졌어. 인정할게. 너는 초록 버튼의 달인이야.”', '모니터에 금빛 글씨가 떴다. ‘업무 완료 ×30’.', '구일호는 승진도, 퇴근도 하지 못했지만 이상하게 뿌듯했다.'] },
end_wait:   { end: 'wait',   art: 'desk',  mood: 'calm',  text: ['구일호는 아무것도 하지 않았다.', '“…진짜로 아무것도 안 하네?”', '시계는 9시 14분에서 한 번도 움직이지 않았다.', '내레이터는 결국 의자를 끌어다 옆에 앉았다. 둘은 해가 질 때까지 가만히 있었다.'] },
end_secret: { end: 'secret', art: 'keypad',mood: 'silly', text: ['철문이 열렸다. 안은 텅 빈 작은 방.', '책상 위에는 쪽지: “이 게임은 휴대폰에서도 돌아가도록 가볍게 만들어졌습니다. 이미지·소리 모두 코드로 만든 거예요.”', '내레이터: “…여긴 어떻게 알았어. 비밀번호는 네 출근 시간이잖아.”', '그리고 구일호는 평범한 하루로 돌아갔다. 조금 특별한 평범함으로.'] }
};
