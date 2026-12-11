/* 互动城市 · 新篇章 — 游戏静态数据 */
const LEVELS = [
  { lv: 1, exp: 0, title: '见习居民' },
  { lv: 2, exp: 100, title: '游侠' },
  { lv: 3, exp: 400, title: '骑士' },
  { lv: 4, exp: 1000, title: '精灵' },
  { lv: 5, exp: 2500, title: '天使' },
  { lv: 6, exp: 6000, title: '大天使' },
  { lv: 7, exp: 15000, title: '互动城长老' }
];

const ITEMS = {
  rod_bamboo: { name: '竹钓竿', cat: 'rod', emoji: '🎣', price: 60, sell: 30, stack: 1, rare: 0, desc: '新手钓竿，钓鱼成功率 +0%', effect: { power: 0 } },
  rod_carbon: { name: '碳素钓竿', cat: 'rod', emoji: '🪝', price: 280, sell: 140, stack: 1, rare: 0, desc: '轻巧结实，钓鱼成功率 +8%', effect: { power: 8 } },
  rod_gold: { name: '金钓竿', cat: 'rod', emoji: '✨🎣', price: 1200, sell: 600, stack: 1, rare: 1, desc: '渔神用过，钓鱼成功率 +18%', effect: { power: 18 } },
  bait_worm: { name: '蚯蚓', cat: 'bait', emoji: '🪱', price: 5, sell: 2, stack: 99, rare: 0, desc: '便宜好用，成功率 +2%', effect: { rate: 2 } },
  bait_bread: { name: '面包屑', cat: 'bait', emoji: '🍞', price: 12, sell: 5, stack: 99, rare: 0, desc: '鱼儿闻着就来了，成功率 +6%', effect: { rate: 6 } },
  bait_red: { name: '红虫', cat: 'bait', emoji: '🪱', price: 30, sell: 12, stack: 99, rare: 0, desc: '钓大鱼必备，成功率 +12%', effect: { rate: 12 } },
  bait_lucky: { name: '幸运鱼饵', cat: 'bait', emoji: '🍀', price: 150, sell: 60, stack: 20, rare: 1, desc: '神秘商人私货，成功率 +25%', effect: { rate: 25 } },
  seed_sunflower: { name: '向日葵种子', cat: 'seed', emoji: '🌻', price: 20, sell: 8, stack: 99, rare: 0, desc: '3 分钟成熟，新手最爱', effect: { crop: 'sunflower' } },
  seed_rose: { name: '玫瑰种子', cat: 'seed', emoji: '🌹', price: 45, sell: 18, stack: 99, rare: 0, desc: '5 分钟成熟，送人体面', effect: { crop: 'rose' } },
  seed_tulip: { name: '郁金香种子', cat: 'seed', emoji: '🌷', price: 80, sell: 32, stack: 99, rare: 0, desc: '8 分钟成熟，售价不菲', effect: { crop: 'tulip' } },
  seed_moon: { name: '月光花种子', cat: 'seed', emoji: '🌙', price: 300, sell: 120, stack: 10, rare: 1, desc: '12 分钟成熟，夜里发光', effect: { crop: 'moon' } },
  food_bread: { name: '互动城面包', cat: 'food', emoji: '🥖', price: 15, sell: 6, stack: 99, rare: 0, desc: '吃下获得 12 点社会经验', effect: { exp: 12 } },
  food_noodle: { name: '巧面馆拉面', cat: 'food', emoji: '🍜', price: 40, sell: 16, stack: 99, rare: 0, desc: '吃下获得 35 点社会经验', effect: { exp: 35 } },
  food_cake: { name: '生日蛋糕', cat: 'food', emoji: '🎂', price: 120, sell: 48, stack: 20, rare: 0, desc: '吃下获得 100 点社会经验', effect: { exp: 100 } },
  tool_can: { name: '浇水壶', cat: 'tool', emoji: '🪣', price: 90, sell: 36, stack: 1, rare: 0, desc: '园艺工具，收藏用', effect: {} },
  tool_scissors: { name: '园艺剪刀', cat: 'tool', emoji: '✂️', price: 160, sell: 64, stack: 1, rare: 0, desc: '修枝剪叶，收藏用', effect: {} },
  tool_auto: { name: '种植超人', cat: 'tool', emoji: '🤖', price: 500, sell: 200, stack: 5, rare: 1, desc: '使用后本地块自动照料', effect: { auto: true } },
  decor_vase: { name: '陶瓷花瓶', cat: 'decor', emoji: '🏺', price: 80, sell: 32, stack: 10, rare: 0, desc: '摆在我家客厅里', effect: { decor: true } },
  decor_neon: { name: '霓虹灯牌', cat: 'decor', emoji: '🪧', price: 220, sell: 88, stack: 10, rare: 0, desc: '互动城夜色，从家里开始', effect: { decor: true } },
  decor_clock: { name: '互动城纪念钟', cat: 'decor', emoji: '🕰️', price: 600, sell: 240, stack: 5, rare: 1, desc: '限量纪念品', effect: { decor: true } },
  special_expand: { name: '仓库扩容卡', cat: 'special', emoji: '📦', price: 350, sell: 120, stack: 10, rare: 0, desc: '使用后仓库容量 +10 格', effect: { cap: 10 } },
  special_expand_big: { name: '高级扩容卡', cat: 'special', emoji: '🧰', price: 900, sell: 300, stack: 5, rare: 1, desc: '使用后仓库容量 +30 格', effect: { cap: 30 } },
  special_dice: { name: '幸运骰', cat: 'special', emoji: '🎲', price: 280, sell: 110, stack: 5, rare: 1, desc: '持有后骰子对战每局总点 +2', effect: { dice: 2 } },
  fish_crucian: { name: '小鲫鱼', cat: 'fish', emoji: '🐟', price: 30, sell: 30, stack: 99, rare: 0, desc: '城郊小溪常见', effect: {} },
  fish_carp: { name: '鲤鱼', cat: 'fish', emoji: '🐠', price: 60, sell: 60, stack: 99, rare: 0, desc: '红烧不错', effect: {} },
  fish_gold: { name: '金鱼', cat: 'fish', emoji: '🐡', price: 120, sell: 120, stack: 99, rare: 0, desc: '可以养在花瓶里', effect: {} },
  fish_koi: { name: '锦鲤', cat: 'fish', emoji: '🎏', price: 260, sell: 260, stack: 20, rare: 1, desc: '好运的象征', effect: {} },
  fish_dragon: { name: '金龙鱼', cat: 'fish', emoji: '🐉', price: 600, sell: 600, stack: 10, rare: 2, desc: '互动城传说中的鱼', effect: {} },
  fish_boot: { name: '破靴子', cat: 'fish', emoji: '🥾', price: 3, sell: 3, stack: 99, rare: 0, desc: '唉，又钓到垃圾了', effect: {} },
  fish_can: { name: '空易拉罐', cat: 'fish', emoji: '🥫', price: 2, sell: 2, stack: 99, rare: 0, desc: '请扔进垃圾桶', effect: {} },
  crop_sunflower: { name: '向日葵', cat: 'crop', emoji: '🌻', price: 35, sell: 35, stack: 99, rare: 0, desc: '金灿灿的一朵', effect: {} },
  crop_rose: { name: '玫瑰', cat: 'crop', emoji: '🌹', price: 90, sell: 90, stack: 99, rare: 0, desc: '求婚时用它准没错', effect: {} },
  crop_tulip: { name: '郁金香', cat: 'crop', emoji: '🌷', price: 160, sell: 160, stack: 50, rare: 0, desc: '花市抢手货', effect: {} },
  crop_moon: { name: '月光花', cat: 'crop', emoji: '🌙', price: 520, sell: 520, stack: 20, rare: 1, desc: '夜里会发光', effect: {} }
};

const CAT_NAMES = { rod: '钓具', bait: '鱼饵', seed: '种子', food: '食品', tool: '园艺', decor: '摆件', special: '特殊', fish: '渔获', crop: '花卉' };

const SPOTS = [
  { id: 1, name: '城郊小溪', level: 1, cost: 0, rate: 62, emoji: '🏞️', desc: '免费，新手起步的地方' },
  { id: 2, name: '渔人码头', level: 2, cost: 15, rate: 58, emoji: '⚓', desc: '2 级钓技，入场费 15 G' },
  { id: 3, name: '芦苇荡', level: 3, cost: 40, rate: 54, emoji: '🌾', desc: '3 级钓技，大鱼更多' },
  { id: 4, name: '深海礁岩', level: 4, cost: 90, rate: 48, emoji: '🌊', desc: '4 级钓技，传说的钓场' }
];

const FISH = [
  { key: 'fish_crucian', weight: 30, spot: 1, rarity: 1 },
  { key: 'fish_carp', weight: 24, spot: 1, rarity: 1 },
  { key: 'fish_gold', weight: 16, spot: 2, rarity: 2 },
  { key: 'fish_koi', weight: 9, spot: 3, rarity: 3 },
  { key: 'fish_dragon', weight: 4, spot: 4, rarity: 4 },
  { key: 'fish_boot', weight: 10, spot: 1, rarity: 1, junk: true },
  { key: 'fish_can', weight: 7, spot: 1, rarity: 1, junk: true }
];

const CROPS = {
  sunflower: { name: '向日葵', emoji: '🌻', seed: 'seed_sunflower', item: 'crop_sunflower', minutes: 3, yield: [2, 4], level: 1 },
  rose: { name: '玫瑰', emoji: '🌹', seed: 'seed_rose', item: 'crop_rose', minutes: 5, yield: [2, 4], level: 2 },
  tulip: { name: '郁金香', emoji: '🌷', seed: 'seed_tulip', item: 'crop_tulip', minutes: 8, yield: [2, 3], level: 3 },
  moon: { name: '月光花', emoji: '🌙', seed: 'seed_moon', item: 'crop_moon', minutes: 12, yield: [1, 3], level: 4 }
};

/* 矿区掉落与随机事件 */
const ORES = [
  { key: 'coal', name: '煤块', emoji: '⚫', min: 2, max: 6, w: 30, color: '#55606e' },
  { key: 'copper', name: '铜矿石', emoji: '🟠', min: 7, max: 15, w: 24, color: '#d98b4a' },
  { key: 'silver', name: '银矿石', emoji: '⚪', min: 14, max: 28, w: 17, color: '#a9b9cc' },
  { key: 'gold', name: '金矿石', emoji: '🟡', min: 28, max: 56, w: 11, color: '#f2c14e' },
  { key: 'gem', name: '星光宝石', emoji: '💎', min: 65, max: 130, w: 5, color: '#8fd6ff' },
  { key: 'stone', name: '碎石', emoji: '🟫', min: 0, max: 3, w: 13, color: '#9aa1ab' }
];
const MINE_EVENTS = [
  { emoji: '💎', name: '发现宝石矿脉', min: 40, max: 120, exp: 10, good: true },
  { emoji: '🕳️', name: '矿洞轻微塌方', min: -30, max: -10, exp: 0, good: false },
  { emoji: '👷', name: '老矿工指点门路', min: 15, max: 45, exp: 5, good: true },
  { emoji: '🌊', name: '地下水涌出', min: -20, max: -5, exp: 0, good: false },
  { emoji: '🏆', name: '淘到传说金王', min: 80, max: 200, exp: 20, good: true },
  { emoji: '🧧', name: '商会矿区补贴', min: 20, max: 60, exp: 0, good: true }
];

/* 幸运转盘奖品与随机事件 */
const WHEEL_PRIZES = [
  { key: 'cash_small', name: '金币袋', emoji: '💰', type: 'cash', value: 30, w: 24, color: '#ffd36b' },
  { key: 'exp_book', name: '经验手册', emoji: '📖', type: 'exp', value: 25, w: 20, color: '#a9bdf0' },
  { key: 'bait_lucky', name: '幸运鱼饵', emoji: '🍀', type: 'item', item: 'bait_lucky', qty: 2, w: 14, color: '#8fd8b8' },
  { key: 'cash_mid', name: '钱袋子', emoji: '💰', type: 'cash', value: 120, w: 12, color: '#ff9fb6' },
  { key: 'nothing', name: '谢谢参与', emoji: '🍃', type: 'none', w: 16, color: '#c9d0dc' },
  { key: 'seed_moon', name: '月光花种', emoji: '🌙', type: 'item', item: 'seed_moon', qty: 1, w: 8, color: '#c9a7f5' },
  { key: 'cash_big', name: '金币宝箱', emoji: '🎁', type: 'cash', value: 300, w: 4, color: '#f5a623' },
  { key: 'jackpot', name: '幸运大奖', emoji: '🌟', type: 'jackpot', value: 600, w: 2, color: '#ff7a9c' }
];
const WHEEL_EVENTS = [
  { emoji: '⭐', name: '幸运星耀', info: '本次奖励翻倍', kind: 'double', good: true },
  { emoji: '🎩', name: '商人打赏', info: '额外获得 80 G', kind: 'cash', amount: 80, good: true },
  { emoji: '📰', name: '日报采访', info: '额外获得 30 EXP', kind: 'exp', amount: 30, good: true },
  { emoji: '🌧️', name: '突降小雨', info: '本次奖励减半', kind: 'half', good: false },
  { emoji: '💰', name: '拾到旧币', info: '额外获得 20 G', kind: 'cash', amount: 20, good: true },
  { emoji: '🥖', name: '居民送面包', info: '额外获得互动城面包 ×3', kind: 'item', item: 'food_bread', qty: 3, good: true }
];

const DAILY_TASKS = [
  { key: 'login', name: '正常出城', info: '每天进城一次', metric: 'login', target: 1, cash: 20, exp: 5, emoji: '🏙️' },
  { key: 'fish_cast', name: '今日垂钓', info: '甩竿 4 次', metric: 'fish_cast', target: 4, cash: 60, exp: 20, item: 'bait_worm', qty: 2, emoji: '🎣' },
  { key: 'care', name: '照料花圃', info: '照料动作 6 次', metric: 'care', target: 6, cash: 50, exp: 15, emoji: '💧' },
  { key: 'buy', name: '逛一次商店', info: '购买 1 件物品', metric: 'buy', target: 1, cash: 25, exp: 8, emoji: '🛒' },
  { key: 'visit', name: '串门三家', info: '拜访 3 位居民', metric: 'visit', target: 3, cash: 45, exp: 12, emoji: '🚪' },
  { key: 'guestbook', name: '留言一条', info: '在别人家园留言 1 次', metric: 'guestbook', target: 1, cash: 30, exp: 10, emoji: '✉️' },
  { key: 'pvp', name: '掷骰一局', info: '完成 1 局骰子对战', metric: 'pvp', target: 1, cash: 55, exp: 15, emoji: '🎲' }
];

const ACHIEVEMENTS = [
  { key: 'ach_first', name: '初来乍到', info: '第一次进城', metric: 'login', target: 1, cash: 30, exp: 10, emoji: '🏙️' },
  { key: 'ach_regular', name: '互动城常客', info: '累计进城 30 次', metric: 'login', target: 30, cash: 300, exp: 80, emoji: '🌆' },
  { key: 'ach_cast', name: '甩竿新手', info: '累计甩竿 10 次', metric: 'fish_cast', target: 10, cash: 80, exp: 20, emoji: '🎣' },
  { key: 'ach_cast100', name: '渔童出世', info: '累计甩竿 100 次', metric: 'fish_cast', target: 100, cash: 500, exp: 150, item: 'rod_carbon', emoji: '🏆' },
  { key: 'ach_catch', name: '满载而归', info: '累计钓获 50 次', metric: 'fish_catch', target: 50, cash: 400, exp: 100, emoji: '🧺' },
  { key: 'ach_junk', name: '时也命也', info: '钓到垃圾 5 次', metric: 'fish_junk', target: 5, cash: 20, exp: 5, emoji: '🥾' },
  { key: 'ach_harvest', name: '春暖花开', info: '累计收获 10 次', metric: 'harvest', target: 10, cash: 250, exp: 60, emoji: '🌸' },
  { key: 'ach_care', name: '辛勤园丁', info: '累计照料 100 次', metric: 'care', target: 100, cash: 400, exp: 120, item: 'tool_auto', emoji: '🪴' },
  { key: 'ach_rich', name: '腰缠万贯', info: '累计赚取 5000 G', metric: 'earn', target: 5000, cash: 800, exp: 200, emoji: '💰' },
  { key: 'ach_buy', name: '购物狂', info: '累计购买 30 件物品', metric: 'buy', target: 30, cash: 200, exp: 50, emoji: '🛍️' },
  { key: 'ach_collect', name: '收藏家', info: '背包拥有 15 种物品', metric: 'item_kinds', target: 15, cash: 300, exp: 80, emoji: '📚' },
  { key: 'ach_warehouse', name: '仓廪实', info: '仓库容量达到 40 格', metric: 'wh_cap', target: 40, cash: 200, exp: 50, emoji: '🏚️' },
  { key: 'ach_msg', name: '鸿雁传书', info: '发送私聊 20 条', metric: 'msg', target: 20, cash: 150, exp: 40, emoji: '✉️' },
  { key: 'ach_popular', name: '门庭若市', info: '被串门 30 次', metric: 'visited', target: 30, cash: 250, exp: 60, emoji: '🏠' },
  { key: 'ach_guest', name: '留言达人', info: '累计访客留言 20 条', metric: 'guestbook', target: 20, cash: 150, exp: 40, emoji: '📝' },
  { key: 'ach_marry', name: '情定互动城', info: '结婚 1 次', metric: 'marry', target: 1, cash: 200, exp: 50, emoji: '💞' },
  { key: 'ach_event', name: '奇遇达人', info: '触发随机事件 10 次', metric: 'event', target: 10, cash: 200, exp: 50, emoji: '✨' },
  { key: 'ach_task', name: '任务达人', info: '领取每日任务 30 次', metric: 'task_claim', target: 30, cash: 500, exp: 120, emoji: '✅' },
  { key: 'ach_pvp', name: '掷骰高手', info: '骰子对战获胜 10 场', metric: 'pvp_win', target: 10, cash: 500, exp: 120, emoji: '🎲' },
  { key: 'ach_elder', name: '互动城长老', info: '累计获得 6000 点经验', metric: 'exp', target: 6000, cash: 1000, exp: 0, emoji: '🌟' },
  { key: 'ach_market', name: '市井商人', info: '在交易市场卖出 5 笔', metric: 'market_sell', target: 5, cash: 300, exp: 80, emoji: '⚖️' },
  { key: 'ach_friends', name: '高朋满座', info: '好友名单达到 10 位', metric: 'friend', target: 10, cash: 250, exp: 60, emoji: '🤝' }
];

const RANDOM_EVENTS = [
  { name: '互动城日报采访', info: '记者在中心广场拦住了你，问了两句感想', kind: 'cash', amount: 50, emoji: '📰' },
  { name: '捡到钱包', info: '路边有个钱包，交给了执政官，获得酬谢', kind: 'cash', amount: 120, emoji: '👛' },
  { name: '查暂住证', info: '城管拦下查证，破费了一点', kind: 'cash', amount: -20, emoji: '📋' },
  { name: '扶老奶奶过马路', info: '做了件好事，社会经验上涨', kind: 'exp', amount: 30, emoji: '🌼' },
  { name: '广场抽奖', info: '互动城周年抽奖，你中奖了', kind: 'exp', amount: 80, emoji: '🎁' },
  { name: '神秘商人路过', info: '硬塞给你一包月光花种子', kind: 'item', item: 'seed_moon', qty: 1, emoji: '🎩' },
  { name: '渔翁赠饵', info: '老张送你两份幸运鱼饵', kind: 'item', item: 'bait_lucky', qty: 2, emoji: '🎣' },
  { name: '花匠送礼', info: '阿香送你两包玫瑰种子', kind: 'item', item: 'seed_rose', qty: 2, emoji: '💐' },
  { name: '拾到旧硬币', info: '地砖缝里抠出一枚旧币', kind: 'cash', amount: 15, emoji: '💰' },
  { name: '节日烟花', info: '广场放烟花，看得心里暖暖的', kind: 'exp', amount: 15, emoji: '🎆' }
];

const SKINS = [
  { key: 'courtyard', name: '青砖小院', price: 0, desc: '青砖灰瓦，一张木桌', gradient: 'linear-gradient(135deg,#b9c9b3,#e8e2cf)' },
  { key: 'seaside', name: '海边别墅', price: 800, desc: '推开窗就是海', gradient: 'linear-gradient(135deg,#8fd3e8,#f6e6c8)' },
  { key: 'neon', name: '赛博霓虹', price: 1200, desc: '2000 年最时髦的霓虹配色', gradient: 'linear-gradient(135deg,#4b2e83,#ff4f9a)' },
  { key: 'night', name: '互动城夜景', price: 1500, desc: '把整座城市的灯火搬进客厅', gradient: 'linear-gradient(135deg,#1c2a5b,#f7b267)' },
  { key: 'peach', name: '桃花源', price: 2000, desc: '落英缤纷，适合办婚礼', gradient: 'linear-gradient(135deg,#ffc3d8,#f7f0d6)' },
  { key: 'snow', name: '雪国小屋', price: 2600, desc: '窗外永远在下雪', gradient: 'linear-gradient(135deg,#cfe8f5,#ffffff)' }
];

const NPCS = [
  { id: 'gov', name: '互动城执政官', emoji: '🏛️', avatar: 'av-cn-senior-m', title: '互动城长老', nation: '中国', age: 'senior', gender: 'm', birthday: '10-01', constellation: '天秤座', hobby: '下棋 · 看城志', personality: '沉稳公正，说话慢条斯理', ideal: '温柔顾家、懂礼数的人', motto: '有事到中心广场找我。', cash: 99999, exp: 15000, color: '#5b8def', affinity: 30 },
  { id: 'fisher', name: '渔翁老张', emoji: '🧔', avatar: 'av-cn-adult-m', title: '天使', nation: '中国', age: 'adult', gender: 'm', birthday: '04-18', constellation: '白羊座', hobby: '钓鱼 · 晒渔网', personality: '豁达爱笑，最爱讲鱼经', ideal: '能陪他在河边坐一下午的人', motto: '钓了半辈子鱼，也没钓到过金龙鱼。', cash: 3200, exp: 2600, color: '#32a899', affinity: 35 },
  { id: 'gardener', name: '花匠阿香', emoji: '👩‍🌾', avatar: 'av-cn-young-f', title: '精灵', nation: '中国', age: 'young', gender: 'f', birthday: '07-22', constellation: '巨蟹座', hobby: '种花 · 烘焙', personality: '温柔细心，见不得人难过', ideal: '体贴、记得她喜欢的花的人', motto: '我家花园常年开着。', cash: 2800, exp: 2400, color: '#e56b8c', affinity: 45 },
  { id: 'merchant', name: '神秘商人', emoji: '🎩', avatar: 'av-fr-adult-m', title: '大天使', nation: '法国', age: 'adult', gender: 'm', birthday: '11-09', constellation: '天蝎座', hobby: '收藏 · 环球旅行', personality: '神神秘秘，出手从不问缘由', ideal: '有眼光、不讨价还价的人', motto: '稀有货？看你有缘。', cash: 8800, exp: 4100, color: '#a06cd5', affinity: 28 },
  { id: 'dice', name: '骰子馆老板', emoji: '🎲', avatar: 'av-us-adult-m', title: '天使', nation: '美国', age: 'adult', gender: 'm', birthday: '02-14', constellation: '水瓶座', hobby: '掷骰 · 调酒', personality: '豪爽爱赌，输了也不恼', ideal: '敢赌敢爱、输得起的人', motto: '愿赌服输，童叟无欺。', cash: 5600, exp: 3000, color: '#e0963b', affinity: 32 },
  { id: 'lin', name: '歌女林小满', emoji: '🎤', avatar: 'av-cn-young-f', title: '精灵', nation: '中国', age: 'young', gender: 'f', birthday: '05-20', constellation: '金牛座', hobby: '唱歌 · 甜点', personality: '活泼爱笑，街角总能听见她的歌', ideal: '浪漫、愿意听她唱完整首歌的人', motto: '今天唱首新歌给你听呀。', cash: 1900, exp: 1800, color: '#e8669a', affinity: 38 },
  { id: 'su', name: '药师苏禾', emoji: '🌿', avatar: 'av-kr-young-f', title: '精灵', nation: '韩国', age: 'young', gender: 'f', birthday: '09-30', constellation: '天秤座', hobby: '草药 · 读书', personality: '文静内向，说话轻声细语', ideal: '健康快乐、陪她晒药的人', motto: '这个季节的花草最养人。', cash: 2400, exp: 2100, color: '#5fae7d', affinity: 42 },
  { id: 'gu', name: '书生顾清和', emoji: '📖', avatar: 'av-cn-young-m', title: '游侠', nation: '中国', age: 'young', gender: 'm', birthday: '03-12', constellation: '双鱼座', hobby: '书法 · 作诗', personality: '儒雅斯文，每天都会在树下读书', ideal: '知书达理、能聊到深夜的人', motto: '书中自有颜如玉。', cash: 1600, exp: 1500, color: '#6b8fd6', affinity: 40 },
  { id: 'mia', name: '画师米娅', emoji: '🎨', avatar: 'av-fr-young-f', title: '精灵', nation: '法国', age: 'young', gender: 'f', birthday: '08-08', constellation: '狮子座', hobby: '画画 · 咖啡', personality: '热情坦率，画布上什么都有', ideal: '懂艺术、愿意当她模特的人', motto: '要不要坐下，我为你画一张？', cash: 2700, exp: 2300, color: '#c96fc0', affinity: 36 },
  { id: 'kai', name: '球员阿凯', emoji: '⚽', avatar: 'av-br-young-m', title: '游侠', nation: '巴西', age: 'young', gender: 'm', birthday: '12-25', constellation: '摩羯座', hobby: '足球 · 健身', personality: '阳光开朗，球场上永远在跑', ideal: '爱运动、能一起看球的人', motto: '人生就像点球，敢踢才有机会！', cash: 2100, exp: 1900, color: '#3fa96b', affinity: 34 }
];

const RINGS = [
  { key: 'plain', name: '素圈戒指', emoji: '💍', price: 0, charm: 0, desc: '简简单单，心意最真' },
  { key: 'silver', name: '银质婚戒', emoji: '💍', price: 200, charm: 5, desc: '清亮耐久，见证朝夕' },
  { key: 'gold', name: '黄金婚戒', emoji: '💛', price: 600, charm: 12, desc: '金光闪闪，富贵长久' },
  { key: 'diamond', name: '星光钻戒', emoji: '💎', price: 1500, charm: 25, desc: '如星辰坠落指间' }
];
const VENUES = [
  { key: 'peach', name: '桃花源婚礼', emoji: '🌸', price: 0, desc: '落英缤纷，古色古香' },
  { key: 'seaside', name: '海边婚礼', emoji: '🌊', price: 500, desc: '海风与贝壳的见证' },
  { key: 'night', name: '互动城夜景婚礼', emoji: '🌃', price: 1200, desc: '全城灯火为你点亮' },
  { key: 'snow', name: '雪国婚礼', emoji: '❄️', price: 2000, desc: '白雪与暖炉的浪漫' }
];
const DATE_SPOTS = [
  { key: 'walk', name: '樱花大道散步', emoji: '🌸', cost: 0, love: 3, info: '并肩走走，说说心里话' },
  { key: 'movie', name: '互动城影院', emoji: '🎬', cost: 60, love: 6, info: '看一场老电影' },
  { key: 'picnic', name: '河边野餐', emoji: '🧺', cost: 120, love: 10, info: '带上点心，晒晒太阳' },
  { key: 'firework', name: '广场烟火', emoji: '🎆', cost: 260, love: 18, info: '在烟火下许个愿' }
];
const GIFT_AFFINITY = { crop_rose: 8, food_cake: 5, food_bread: 3, decor_vase: 12 };

const SEASONS = ['春', '夏', '秋', '冬'];
const WEATHERS = [{ name: '晴', emoji: '☀️', rate: 8 }, { name: '多云', emoji: '⛅', rate: 3 }, { name: '雨', emoji: '🌧️', rate: -5 }];
const AVATARS = ['av-cn-young-f', 'av-jp-young-f', 'av-kr-adult-m', 'av-in-adult-f', 'av-fr-young-m', 'av-us-child-m', 'av-br-young-f', 'av-eg-senior-m', 'av-ru-adult-m', 'av-ng-young-f'];
const FISH_TITLES = [
  { casts: 0, name: '新手' }, { casts: 10, name: '渔童' }, { casts: 40, name: '渔民' },
  { casts: 100, name: '渔夫' }, { casts: 250, name: '渔王' }, { casts: 600, name: '渔神' }
];
