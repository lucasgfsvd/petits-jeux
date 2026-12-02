// Animals. `snd` = what the animal says, in each language.
const A = (id, e, fr, ja, snd) => ({ id, e, fr, ja, snd });

export const farm = [
  A('cat', '🐱', 'le chat', 'ねこ', { fr: 'miaou', ja: 'にゃー' }),
  A('dog', '🐶', 'le chien', 'いぬ', { fr: 'ouaf ouaf', ja: 'わんわん' }),
  A('cow', '🐮', 'la vache', 'うし', { fr: 'meuh', ja: 'もー' }),
  A('pig', '🐷', 'le cochon', 'ぶた', { fr: 'groin groin', ja: 'ぶーぶー' }),
  A('horse', '🐴', 'le cheval', 'うま', { fr: 'hiii', ja: 'ひひーん' }),
  A('sheep', '🐑', 'le mouton', 'ひつじ', { fr: 'bêêê', ja: 'めー' }),
  A('chicken', '🐔', 'la poule', 'にわとり', { fr: 'cot cot', ja: 'こけこっこー' }),
  A('duck', '🦆', 'le canard', 'あひる', { fr: 'coin coin', ja: 'がーがー' }),
  A('rabbit', '🐰', 'le lapin', 'うさぎ', null),
  A('mouse', '🐭', 'la souris', 'ねずみ', { fr: 'couic couic', ja: 'ちゅーちゅー' }),
  A('frog', '🐸', 'la grenouille', 'かえる', { fr: 'croâ', ja: 'けろけろ' }),
  A('bird', '🐦', 'l’oiseau', 'とり', { fr: 'cui cui', ja: 'ぴよぴよ' }),
];

export const wild = [
  A('lion', '🦁', 'le lion', 'ライオン', { fr: 'grrraou', ja: 'がおー' }),
  A('elephant', '🐘', 'l’éléphant', 'ぞう', { fr: 'pouêêê', ja: 'ぱおーん' }),
  A('giraffe', '🦒', 'la girafe', 'きりん', null),
  A('tiger', '🐯', 'le tigre', 'とら', { fr: 'grrr', ja: 'がるる' }),
  A('zebra', '🦓', 'le zèbre', 'しまうま', null),
  A('monkey', '🐵', 'le singe', 'さる', { fr: 'hou hou ha ha', ja: 'うきき' }),
  A('bear', '🐻', 'l’ours', 'くま', { fr: 'grrr', ja: 'がおー' }),
  A('panda', '🐼', 'le panda', 'パンダ', null),
  A('koala', '🐨', 'le koala', 'コアラ', null),
  A('fox', '🦊', 'le renard', 'きつね', { fr: 'wouf', ja: 'こんこん' }),
  A('wolf', '🐺', 'le loup', 'おおかみ', { fr: 'aouuuh', ja: 'わおーん' }),
  A('penguin', '🐧', 'le pingouin', 'ペンギン', null),
  A('owl', '🦉', 'le hibou', 'ふくろう', { fr: 'hou hou', ja: 'ほーほー' }),
  A('turtle', '🐢', 'la tortue', 'かめ', null),
  A('snake', '🐍', 'le serpent', 'へび', { fr: 'sss', ja: 'しゅー' }),
  A('crocodile', '🐊', 'le crocodile', 'わに', null),
  A('hippo', '🦛', 'l’hippopotame', 'かば', null),
  A('kangaroo', '🦘', 'le kangourou', 'カンガルー', null),
  A('gorilla', '🦍', 'le gorille', 'ゴリラ', null),
  A('hedgehog', '🦔', 'le hérisson', 'はりねずみ', null),
  A('unicorn', '🦄', 'la licorne', 'ユニコーン', null),
  A('dinosaur', '🦕', 'le dinosaure', 'きょうりゅう', null),
];

export const sea = [
  A('fish', '🐟', 'le poisson', 'さかな', null),
  A('tropical', '🐠', 'le poisson-clown', 'ねったいぎょ', null),
  A('whale', '🐳', 'la baleine', 'くじら', null),
  A('dolphin', '🐬', 'le dauphin', 'いるか', null),
  A('shark', '🦈', 'le requin', 'さめ', null),
  A('octopus', '🐙', 'la pieuvre', 'たこ', null),
  A('crab', '🦀', 'le crabe', 'かに', null),
  A('shrimp', '🦐', 'la crevette', 'えび', null),
  A('seal', '🦭', 'le phoque', 'あざらし', null),
  A('shell', '🐚', 'le coquillage', 'かい', null),
];

export const bugs = [
  A('butterfly', '🦋', 'le papillon', 'ちょうちょ', null),
  A('bee', '🐝', 'l’abeille', 'はち', { fr: 'bzzz', ja: 'ぶーん' }),
  A('ladybug', '🐞', 'la coccinelle', 'てんとうむし', null),
  A('snail', '🐌', 'l’escargot', 'かたつむり', null),
  A('ant', '🐜', 'la fourmi', 'あり', null),
];

export const animals = [...farm, ...wild];
export const allAnimals = [...farm, ...wild, ...sea, ...bugs];
/** Animals that make a sound, for the sound board. */
export const noisy = [...farm, ...wild, ...bugs].filter((a) => a.snd);
