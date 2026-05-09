// AI编码服务 — MVP版本，直接在前端调用
// TODO: 上线时迁移到Supabase Edge Function隐藏API Key

const SYSTEM_PROMPT = `你是记忆宫殿法的编码专家。把英语课文的每个句子，编码成生动夸张的画面锚点。

编码规则：
1. 每个关键词用首字母或谐音编码成画面
2. 画面要夸张、离谱、搞笑（正常的东西记不住）
3. 用中文描述画面，英文关键词标注出来
4. 画面要适合中国小学生（用熟悉的意象，避免恐怖暴力）

输出严格JSON格式：
{
  "encodings": [
    {
      "original": "原句",
      "target_word": "核心记忆词",
      "letter_hint": "首字母形变提示，如'F形额头'",
      "image": "画面描述，20字以内，生动夸张",
      "position": "left|center|right"
    }
  ]
}

参考编码风格：
- father → 额头画着F的爸爸
- gives → 伸出纹着G的大手
- him → 坐在H椅上的小屁孩
- black → 刻着B的石头
- near → N形长鼻子凑近（匹诺曹）
- magic → 石头蹦出发光M羊（咩→ma→magic）
- try → 伸出大脚趾踹一下（toe→try）`

export async function encodeSentences(sentences) {
  // MVP: 使用本地模拟，后续替换为API调用
  // 实际上线时改为：Supabase Edge Function → OpenAI API
  
  const results = []
  
  for (const sentence of sentences) {
    const encoding = generateLocalEncoding(sentence)
    results.push(encoding)
  }
  
  return results
}

// 本地编码引擎 — 基于规则的即时生成（不依赖API，MVP验证用）
function generateLocalEncoding(sentence) {
  const wordEncodings = {
    // 常见关键词的预设编码
    "father": { target: "father", hint: "F形额头", image: "额头画着F的秃头爸爸" },
    "mother": { target: "mother", hint: "M形羊角", image: "头上长着M羊角的妈妈" },
    "sister": { target: "sister", hint: "S形蛇", image: "脖子缠着S蛇的姐姐" },
    "brother": { target: "brother", hint: "B形肚子", image: "挺着B形大肚子的哥哥" },
    "gives": { target: "gives", hint: "G形纹身", image: "伸出纹着G的大手" },
    "give": { target: "give", hint: "G形纹身", image: "伸出纹着G的大手" },
    "black": { target: "black", hint: "B刻字", image: "刻着B的漆黑石头" },
    "stone": { target: "stone", hint: "S刻字", image: "翻面刻着S的石头" },
    "magic": { target: "magic", hint: "M形羊角", image: "石头蹦出发光M羊咩咩叫" },
    "nails": { target: "nails", hint: "N形蛇钉", image: "缠着N蛇的一排钉子" },
    "nail": { target: "nail", hint: "N形蛇钉", image: "缠着N蛇的钉子" },
    "near": { target: "near", hint: "N形长鼻", image: "N形匹诺曹长鼻子凑近" },
    "clean": { target: "clean", hint: "C形扫把", image: "C形大扫把哗哗扫过" },
    "help": { target: "help", hint: "H形大手", image: "从罐头伸出H形超级大手" },
    "try": { target: "try", hint: "T形脚趾", image: "伸出大脚趾（toe）踹一下" },
    "stick": { target: "stick", hint: "S形弹簧蛇", image: "N蛇变S弹簧嗖嗖缠上去" },
    "floor": { target: "floor", hint: "F形地板标", image: "刻着巨大F的地板" },
    "seconds": { target: "seconds", hint: "S形秒针", image: "S秒针转了几圈的时钟" },
    "second": { target: "second", hint: "S形秒针", image: "S秒针转了几圈的时钟" },
    "says": { target: "says", hint: "S蛇信子", image: "嘴里吐出S蛇信子" },
    "say": { target: "say", hint: "S蛇信子", image: "嘴里吐出S蛇信子" },
    "happily": { target: "happily", hint: "H椅弹飞", image: "从H椅子弹飞嗨到天上" },
    "happy": { target: "happy", hint: "H椅弹飞", image: "从H椅子弹飞嗨到天上" },
    "puts": { target: "puts", hint: "P形大掌", image: "P形大手掌啪地拍下" },
    "put": { target: "put", hint: "P形大掌", image: "P形大手掌啪地拍下" },
    "again": { target: "again", hint: "A形弹簧", image: "A弹簧从地板弹出来" },
    "this": { target: "this", hint: "T形食指", image: "T形食指敲了敲石头" },
    "can": { target: "can", hint: "C形罐头", image: "蹦出个C形铁罐头" },
    "you": { target: "you", hint: "U手枪", image: "U形手枪指着小孩" },
    "him": { target: "him", hint: "H形椅子", image: "坐在H椅子上的小屁孩" },
    "her": { target: "her", hint: "H形椅子", image: "坐在H椅子上的小女孩" },
    "wow": { target: "wow", hint: "W河马嘴", image: "嘴巴张成W形的河马" },
    "dad": { target: "dad", hint: "D形肚子", image: "挺着D肚子的爸爸" },
    "jimmy": { target: "Jimmy", hint: "J形呆毛", image: "头顶J呆毛的小屁孩" },
    "living": { target: "living", hint: "L形沙发", image: "L形大沙发" },
    "room": { target: "room", hint: "R形门", image: "R形拱门" },
    "study": { target: "study", hint: "S书架", image: "S形旋转书架" },
    "like": { target: "like", hint: "L形大拇指", image: "竖起L形大拇指" },
    "big": { target: "big", hint: "B形气球", image: "B形超级大气球" },
    "why": { target: "why", hint: "W形问号", image: "W形超大问号" },
    "because": { target: "because", hint: "B形蜜蜂", image: "B形胖蜜蜂嗡嗡" },
    "nice": { target: "nice", hint: "N竖大拇指", image: "N形点赞手势" },
    "new": { target: "new", hint: "N形蝴蝶结", image: "N形闪亮蝴蝶结" },
    "home": { target: "home", hint: "H形房子", image: "H形小房子" },
    "above": { target: "above", hint: "A形箭头↑", image: "A形大箭头指上面" },
    "what": { target: "what", hint: "W形望远镜", image: "W形望远镜看来看去" },
  }

  const words = sentence.replace(/[.,!?']/g, '').split(/\s+/)
  const encodings = []

  for (const word of words) {
    const lower = word.toLowerCase()
    if (wordEncodings[lower]) {
      encodings.push({
        original: sentence,
        target_word: wordEncodings[lower].target,
        letter_hint: wordEncodings[lower].hint,
        image: wordEncodings[lower].image,
        position: encodings.length < 2 ? 'left' : encodings.length < 4 ? 'center' : 'right',
      })
    } else if (word.length > 2) {
      // 通用编码：首字母+谐音
      const firstLetter = word[0].toUpperCase()
      const hintMap = {
        A: 'A形帐篷/箭头', B: 'B形肚子/石头', C: 'C形月亮/罐头',
        D: 'D形弓/肚子', E: 'E形梳子', F: 'F形旗子/额头',
        G: 'G形蜗牛/纹身', H: 'H形椅子/梯子', I: 'I形蜡烛/食指',
        J: 'J形钩子/呆毛', K: 'K形踢腿', L: 'L形拐杖/拇指',
        M: 'M形羊角/山', N: 'N形长鼻/闪电', O: 'O形甜甜圈/眼睛',
        P: 'P形旗帜/手掌', Q: 'Q形尾巴', R: 'R形拱门/脚印',
        S: 'S形蛇/弹簧', T: 'T形锤子/食指', U: 'U形磁铁/手枪',
        V: 'V形胜利手势', W: 'W形波浪/河马嘴', X: 'X形叉/十字',
        Y: 'Y形弹弓', Z: 'Z形闪电/锯子',
      }
      encodings.push({
        original: sentence,
        target_word: word,
        letter_hint: hintMap[firstLetter] || `${firstLetter}形标志`,
        image: `${hintMap[firstLetter]?.split('/')[0] || firstLetter + '形'}标记的${word}`,
        position: encodings.length < 2 ? 'left' : encodings.length < 4 ? 'center' : 'right',
      })
    }
  }

  // 如果没编码出任何词，至少编码第一个长词
  if (encodings.length === 0) {
    const mainWord = words.find(w => w.length > 2) || words[0]
    encodings.push({
      original: sentence,
      target_word: mainWord,
      letter_hint: `${mainWord[0].toUpperCase()}形标志`,
      image: `刻着${mainWord[0].toUpperCase()}的神秘物体`,
      position: 'center',
    })
  }

  return encodings
}

// 生成整句话的连贯画面描述
export function generateSceneDescription(encodings) {
  return encodings.map(e => e.image).join('，')
}
