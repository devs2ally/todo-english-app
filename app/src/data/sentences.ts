// 내장 회화 문장. 난이도별로 나뉜다: 하 = 중등 영어, 중 = 일상 회화(고등 이상), 상 = 비즈니스 영어와 문법(관계대명사, 현재완료, 과거완료, 가정법).
// 목록 순서가 새 문장을 공부하는 순서다.
// enBlanks / koBlanks: 빈칸으로 뚫을 수 있는 낱말(띄어쓰기 단위, 문장부호 제외) 후보 3개씩.
// 난이도에 따라 후보 중 1·2·3개를 골라 빈칸으로 만든다.

import type { Level } from '../lib/storage'

export interface Sentence {
  id: string
  en: string
  ko: string
  enBlanks: string[]
  koBlanks: string[]
  tier: Level
}

type Raw = [string, string, string[], string[]][]

const NORMAL_RAW: Raw = [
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

const EASY_RAW: Raw = [
  ['I borrowed a book from the library.', '나는 도서관에서 책을 한 권 빌렸어요.', ['borrowed', 'book', 'library'], ['도서관에서', '책을', '빌렸어요']],
  ['My neighbor is very kind to everyone.', '내 이웃은 모두에게 아주 친절해요.', ['neighbor', 'very', 'kind'], ['이웃은', '아주', '친절해요']],
  ['The weather was nice, so we went hiking.', '날씨가 좋아서 우리는 등산을 갔어요.', ['weather', 'nice', 'hiking'], ['날씨가', '좋아서', '등산을']],
  ['It is dangerous to swim here.', '여기서 수영하는 것은 위험해요.', ['dangerous', 'swim', 'here'], ['여기서', '수영하는', '위험해요']],
  ['Please explain this word again.', '이 단어를 다시 설명해 주세요.', ['explain', 'word', 'again'], ['단어를', '다시', '설명해']],
  ['She will visit her grandmother next week.', '그녀는 다음 주에 할머니를 찾아뵐 거예요.', ['visit', 'grandmother', 'week'], ['주에', '할머니를', '찾아뵐']],
  ['I want to improve my English this year.', '올해는 영어 실력을 늘리고 싶어요.', ['improve', 'English', 'year'], ['올해는', '영어', '늘리고']],
  ['How much does this jacket cost?', '이 재킷은 가격이 얼마예요?', ['much', 'jacket', 'cost'], ['재킷은', '가격이', '얼마예요']],
  ['We stayed at home because it was raining.', '비가 와서 우리는 집에 있었어요.', ['stayed', 'home', 'raining'], ['비가', '우리는', '집에']],
  ['He is taller than his brother.', '그는 자기 형보다 키가 커요.', ['taller', 'than', 'brother'], ['형보다', '키가', '커요']],
  ['I have never seen such a beautiful sunset.', '이렇게 아름다운 노을은 처음 봐요.', ['never', 'beautiful', 'sunset'], ['아름다운', '노을은', '처음']],
  ["Don't forget to turn off the lights.", '불 끄는 것 잊지 마세요.', ['forget', 'turn', 'lights'], ['불', '끄는', '잊지']],
  ['The museum opens at nine in the morning.', '박물관은 아침 아홉 시에 열어요.', ['museum', 'opens', 'morning'], ['박물관은', '아침', '열어요']],
  ['If you study hard, you will pass the test.', '열심히 공부하면 시험에 합격할 거예요.', ['study', 'hard', 'pass'], ['열심히', '공부하면', '합격할']],
  ['Could you speak more slowly, please?', '조금 더 천천히 말씀해 주시겠어요?', ['speak', 'slowly', 'please'], ['조금', '천천히', '말씀해']],
  ['I usually take the bus to school.', '나는 보통 버스를 타고 학교에 가요.', ['usually', 'bus', 'school'], ['보통', '버스를', '학교에']],
  ['My favorite festival is in October.', '내가 제일 좋아하는 축제는 10월에 있어요.', ['favorite', 'festival', 'October'], ['좋아하는', '축제는', '10월에']],
  ['She was so tired that she fell asleep.', '그녀는 너무 피곤해서 잠이 들었어요.', ['tired', 'fell', 'asleep'], ['너무', '피곤해서', '잠이']],
  ['Can I borrow your umbrella for a moment?', '우산 좀 잠깐 빌려도 될까요?', ['borrow', 'umbrella', 'moment'], ['우산', '잠깐', '빌려도']],
  ['There is a quiet park near my house.', '우리 집 근처에 조용한 공원이 있어요.', ['quiet', 'park', 'near'], ['근처에', '조용한', '공원이']],
]

const HARD_RAW: Raw = [
  ['The report that you sent yesterday was very helpful.', '어제 보내 주신 보고서가 아주 도움이 됐어요.', ['report', 'sent', 'helpful'], ['보고서가', '아주', '도움이']],
  ['We have been working on this project since March.', '저희는 3월부터 이 프로젝트를 계속 진행해 왔어요.', ['working', 'project', 'March'], ['3월부터', '프로젝트를', '진행해']],
  ['The manager who leads our team is on vacation.', '우리 팀을 이끄는 매니저는 휴가 중이에요.', ['manager', 'leads', 'vacation'], ['이끄는', '매니저는', '휴가']],
  ['By the time I arrived, the meeting had already started.', '내가 도착했을 때는 회의가 이미 시작된 뒤였어요.', ['arrived', 'meeting', 'already'], ['도착했을', '회의가', '이미']],
  ['Could you send me the invoice by Friday?', '금요일까지 청구서를 보내 주시겠어요?', ['send', 'invoice', 'Friday'], ['금요일까지', '청구서를', '보내']],
  ['If we had reduced the budget, we would have missed the deadline.', '예산을 줄였더라면 마감을 놓쳤을 거예요.', ['reduced', 'budget', 'missed'], ['예산을', '줄였더라면', '놓쳤을']],
  ['The company, which was founded in 2010, has grown rapidly.', '2010년에 설립된 그 회사는 빠르게 성장해 왔어요.', ['founded', 'grown', 'rapidly'], ['설립된', '회사는', '빠르게']],
  ['I have been waiting for your approval for two days.', '이틀째 승인을 기다리고 있어요.', ['waiting', 'approval', 'days'], ['이틀째', '승인을', '기다리고']],
  ['Please let me know if the proposal is feasible.', '제안이 실현 가능한지 알려 주세요.', ['know', 'proposal', 'feasible'], ['제안이', '실현', '가능한지']],
  ['We need to outsource the tasks that slow us down.', '우리를 느리게 하는 업무는 외주를 줘야 해요.', ['outsource', 'tasks', 'slow'], ['느리게', '업무는', '외주를']],
  ['She asked whether the contract was still negotiable.', '그녀는 계약 조건이 아직 협상 가능한지 물었어요.', ['asked', 'contract', 'negotiable'], ['계약', '협상', '물었어요']],
  ['Revenue has increased by ten percent this quarter.', '이번 분기에 매출이 10퍼센트 늘었어요.', ['Revenue', 'increased', 'quarter'], ['분기에', '매출이', '늘었어요']],
  ['The deliverables must be approved before we proceed.', '진행하기 전에 결과물이 승인되어야 해요.', ['deliverables', 'approved', 'proceed'], ['진행하기', '결과물이', '승인되어야']],
  ['I would appreciate it if you could review the draft.', '초안을 검토해 주시면 감사하겠어요.', ['appreciate', 'review', 'draft'], ['초안을', '검토해', '감사하겠어요']],
  ['Employees who have worked here for years deserve a bonus.', '여기서 몇 년간 일한 직원들은 보너스를 받을 자격이 있어요.', ['Employees', 'worked', 'bonus'], ['직원들은', '보너스를', '자격이']],
  ["We are behind schedule, so let's prioritize the urgent tasks.", '일정이 늦어졌으니 급한 업무부터 우선순위를 정해요.', ['schedule', 'prioritize', 'urgent'], ['일정이', '급한', '우선순위를']],
  ['Had I known about the delay, I would have called you.', '지연을 알았더라면 전화드렸을 거예요.', ['known', 'delay', 'called'], ['지연을', '알았더라면', '전화드렸을']],
  ['The vendor promised that the shipment would arrive on time.', '공급업체는 배송이 제때 도착할 거라고 약속했어요.', ['vendor', 'shipment', 'promised'], ['공급업체는', '배송이', '약속했어요']],
  ["I've been in charge of the budget since last year.", '저는 작년부터 예산 담당을 맡아 왔어요.', ['charge', 'budget', 'year'], ['작년부터', '예산', '맡아']],
  ['The client whose request we declined is unhappy.', '우리가 요청을 거절한 고객이 불만이에요.', ['client', 'request', 'declined'], ['요청을', '거절한', '고객이']],
  ["Let's schedule a follow-up meeting to discuss the next steps.", '다음 단계를 논의할 후속 회의를 잡아요.', ['schedule', 'discuss', 'steps'], ['다음', '논의할', '후속']],
  ["He didn't attend because he had been told the event was canceled.", '그는 행사가 취소됐다는 말을 들어서 참석하지 않았어요.', ['attend', 'told', 'canceled'], ['행사가', '참석하지', '들어서']],
  ['Our turnover has dropped since we introduced the new incentive.', '새 인센티브를 도입한 뒤로 이직률이 떨어졌어요.', ['turnover', 'introduced', 'incentive'], ['인센티브를', '도입한', '이직률이']],
  ['Unless we streamline the process, costs will keep rising.', '프로세스를 간소화하지 않으면 비용이 계속 오를 거예요.', ['streamline', 'process', 'costs'], ['간소화하지', '비용이', '계속']],
  ["I'd like to inquire about the warranty that comes with it.", '그 제품에 포함된 품질 보증에 대해 문의하고 싶어요.', ['inquire', 'warranty', 'comes'], ['포함된', '보증에', '문의하고']],
]

function build(raw: Raw, tier: Level, from: number): Sentence[] {
  return raw.map(([en, ko, enBlanks, koBlanks], i) => ({ id: `s${from + i + 1}`, en, ko, enBlanks, koBlanks, tier }))
}

/** 난이도별 문장 (목록 순서 = 새 문장 공부 순서). 기존 문장 번호(s1~)는 그대로 지킨다. */
export const SENTENCES_BY_TIER: Record<Level, Sentence[]> = {
  normal: build(NORMAL_RAW, 'normal', 0),
  easy: build(EASY_RAW, 'easy', 100),
  hard: build(HARD_RAW, 'hard', 200),
}

export const SENTENCES: Sentence[] = [...SENTENCES_BY_TIER.easy, ...SENTENCES_BY_TIER.normal, ...SENTENCES_BY_TIER.hard]
