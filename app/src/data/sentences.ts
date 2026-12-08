// 내장 회화 문장. 일상 회화에서 바로 쓰는 표현 위주.
// enBlanks / koBlanks: 빈칸으로 뚫을 수 있는 낱말(띄어쓰기 단위, 문장부호 제외) 후보 3개씩.
// 난이도에 따라 후보 중 1·2·3개를 골라 빈칸으로 만든다.

export interface Sentence {
  id: string
  en: string
  ko: string
  enBlanks: string[]
  koBlanks: string[]
}

const RAW: [string, string, string[], string[]][] = [
  ["I'm running a little late because of traffic.", '차가 막혀서 조금 늦을 것 같아요.', ['running', 'late', 'traffic'], ['막혀서', '조금', '늦을']],
  ['Could you do me a favor this weekend?', '이번 주말에 부탁 하나 들어줄 수 있어요?', ['Could', 'favor', 'weekend'], ['주말에', '부탁', '들어줄']],
  ["I've been meaning to call you for ages.", '오랫동안 전화하려고 했었어요.', ['meaning', 'call', 'ages'], ['오랫동안', '전화하려고', '했었어요']],
  ["Let's grab a coffee after work.", '퇴근하고 커피 한잔해요.', ['grab', 'coffee', 'work'], ['퇴근하고', '커피', '한잔해요']],
  ["It's not a big deal, don't worry about it.", '별일 아니니까 걱정하지 마세요.', ['big', 'deal', 'worry'], ['별일', '걱정하지', '마세요']],
  ["I'm not sure I can make it tonight.", '오늘 밤에 갈 수 있을지 잘 모르겠어요.', ['sure', 'make', 'tonight'], ['밤에', '있을지', '모르겠어요']],
  ['Can I get the check, please?', '계산서 좀 주시겠어요?', ['get', 'check', 'please'], ['계산서', '좀', '주시겠어요']],
  ['This place is always packed on Fridays.', '이곳은 금요일마다 항상 사람이 꽉 차요.', ['always', 'packed', 'Fridays'], ['금요일마다', '항상', '차요']],
  ['I totally forgot about our meeting.', '우리 회의를 완전히 잊어버렸어요.', ['totally', 'forgot', 'meeting'], ['회의를', '완전히', '잊어버렸어요']],
  ['Do you mind if I open the window?', '창문 좀 열어도 될까요?', ['mind', 'open', 'window'], ['창문', '열어도', '될까요']],
  ["I'll let you know as soon as possible.", '가능한 한 빨리 알려 드릴게요.', ['let', 'soon', 'possible'], ['가능한', '빨리', '알려']],
  ["She's been under a lot of pressure lately.", '그녀는 요즘 스트레스를 많이 받고 있어요.', ['under', 'pressure', 'lately'], ['요즘', '스트레스를', '많이']],
  ['We should catch up sometime soon.', '조만간 한번 만나서 얘기해요.', ['should', 'catch', 'sometime'], ['조만간', '만나서', '얘기해요']],
  ["I'm really into cooking these days.", '요즘 요리에 푹 빠져 있어요.', ['really', 'into', 'cooking'], ['요즘', '요리에', '빠져']],
  ['It took me forever to find this place.', '여기 찾느라 한참 걸렸어요.', ['took', 'forever', 'find'], ['여기', '찾느라', '한참']],
  ['Can you give me a hand with these boxes?', '이 상자들 옮기는 것 좀 도와줄래요?', ['give', 'hand', 'boxes'], ['상자들', '옮기는', '도와줄래요']],
  ["I didn't mean to hurt your feelings.", '기분 상하게 하려던 건 아니었어요.', ['mean', 'hurt', 'feelings'], ['기분', '상하게', '아니었어요']],
  ['Let me think about it and get back to you.', '생각해 보고 다시 연락 드릴게요.', ['think', 'get', 'back'], ['생각해', '다시', '연락']],
  ['The weather is supposed to be nice tomorrow.', '내일은 날씨가 좋을 거래요.', ['weather', 'supposed', 'tomorrow'], ['내일은', '날씨가', '좋을']],
  ["I'm on my way, I'll be there in ten minutes.", '가는 중이에요, 10분 후에 도착해요.', ['way', 'there', 'minutes'], ['가는', '10분', '도착해요']],
  ['Sorry to keep you waiting.', '기다리게 해서 미안해요.', ['Sorry', 'keep', 'waiting'], ['기다리게', '해서', '미안해요']],
  ['That sounds like a great plan.', '좋은 계획 같아요.', ['sounds', 'great', 'plan'], ['좋은', '계획', '같아요']],
  ["I'm trying to cut down on sugar.", '설탕을 줄이려고 노력 중이에요.', ['trying', 'cut', 'sugar'], ['설탕을', '줄이려고', '노력']],
  ['Would you like to join us for dinner?', '저녁 같이 드실래요?', ['like', 'join', 'dinner'], ['저녁', '같이', '드실래요']],
  ["I couldn't sleep well last night.", '어젯밤에 잠을 잘 못 잤어요.', ['sleep', 'well', 'night'], ['어젯밤에', '잠을', '잤어요']],
  ["It's up to you, I'm fine with either.", '당신이 정하세요, 저는 둘 다 괜찮아요.', ['up', 'fine', 'either'], ['정하세요', '둘', '괜찮아요']],
  ["I'll take care of it, don't worry.", '제가 처리할게요, 걱정 마세요.', ['take', 'care', 'worry'], ['제가', '처리할게요', '걱정']],
  ['How long have you been learning English?', '영어를 배운 지 얼마나 됐어요?', ['long', 'learning', 'English'], ['영어를', '얼마나', '됐어요']],
  ['Could you speak a little more slowly?', '조금만 더 천천히 말해 주시겠어요?', ['speak', 'little', 'slowly'], ['조금만', '천천히', '말해']],
  ['I ran into an old friend at the station.', '역에서 옛 친구를 우연히 만났어요.', ['ran', 'friend', 'station'], ['역에서', '친구를', '우연히']],
  ['Please make yourself at home.', '집처럼 편하게 계세요.', ['make', 'yourself', 'home'], ['집처럼', '편하게', '계세요']],
  ["I'm looking forward to the weekend.", '주말이 너무 기다려져요.', ['looking', 'forward', 'weekend'], ['주말이', '너무', '기다려져요']],
  ["Let's split the bill this time.", '이번에는 나눠서 계산해요.', ['split', 'bill', 'time'], ['이번에는', '나눠서', '계산해요']],
  ["I'm afraid I have to cancel our plans.", '아쉽지만 약속을 취소해야 할 것 같아요.', ['afraid', 'cancel', 'plans'], ['아쉽지만', '약속을', '취소해야']],
  ['What do you usually do on weekends?', '주말에는 보통 뭐 해요?', ['What', 'usually', 'weekends'], ['주말에는', '보통', '뭐']],
  ['It was really nice meeting you today.', '오늘 만나서 정말 반가웠어요.', ['really', 'nice', 'meeting'], ['만나서', '정말', '반가웠어요']],
  ['I need to get some fresh air.', '바람 좀 쐬고 싶어요.', ['need', 'fresh', 'air'], ['바람', '쐬고', '싶어요']],
  ['Can you recommend a good restaurant around here?', '이 근처에 괜찮은 식당 추천해 줄래요?', ['recommend', 'restaurant', 'around'], ['근처에', '식당', '추천해']],
  ["I'm so proud of you.", '당신이 정말 자랑스러워요.', ['so', 'proud', 'you'], ['당신이', '정말', '자랑스러워요']],
  ["Take your time, there's no rush.", '천천히 하세요, 서두를 필요 없어요.', ['Take', 'time', 'rush'], ['천천히', '서두를', '필요']],
]

export const SENTENCES: Sentence[] = RAW.map(([en, ko, enBlanks, koBlanks], i) => ({
  id: `s${i + 1}`,
  en,
  ko,
  enBlanks,
  koBlanks,
}))
