// Sticker sheets: sports, music, vehicles, sweets (added to the word lists).
import { vehicles as baseVehicles, music as baseMusic } from '../words-things.js';

const S = (e, fr, ja) => ({ id: `st-${e}`, e, fr, ja });

export const sports = [
  S('⚽', 'le ballon de foot', 'サッカーボール'),
  S('🏀', 'le ballon de basket', 'バスケットボール'),
  S('🏈', 'le ballon de rugby', 'ラグビーボール'),
  S('⚾', 'la balle de baseball', 'やきゅう の ボール'),
  S('🎾', 'la balle de tennis', 'テニスボール'),
  S('🏐', 'le ballon de volley', 'バレーボール'),
  S('🏓', 'le ping-pong', 'たっきゅう'),
  S('🏸', 'le badminton', 'バドミントン'),
  S('🥅', 'le but', 'ゴール'),
  S('⛸️', 'le patin à glace', 'スケート'),
  S('🛹', 'le skateboard', 'スケートボード'),
  S('🚴', 'le vélo', 'サイクリング'),
  S('🏊', 'la natation', 'すいえい'),
  S('🤸', 'la gymnastique', 'たいそう'),
  S('🥋', 'le judo', 'じゅうどう'),
  S('🩰', 'les chaussons de danse', 'バレエシューズ'),
  S('🥇', 'la médaille d’or', 'きんメダル'),
  S('🏆', 'la coupe', 'トロフィー'),
];

export const music = [
  ...baseMusic,
  S('🎤', 'le micro', 'マイク'),
  S('🎧', 'le casque', 'ヘッドホン'),
  S('🎵', 'la note de musique', 'おんぷ'),
  S('🎶', 'la chanson', 'うた'),
  S('🪕', 'le banjo', 'バンジョー'),
  S('🎼', 'la partition', 'がくふ'),
  S('📻', 'la radio', 'ラジオ'),
];

export const vehicles = [
  ...baseVehicles,
  S('🚂', 'la locomotive', 'きかんしゃ'),
  S('🚤', 'le hors-bord', 'モーターボート'),
  S('🛩️', 'le petit avion', 'こがた ひこうき'),
  S('🚛', 'le poids lourd', 'おおがた トラック'),
  S('🚐', 'la camionnette', 'ワゴンしゃ'),
  S('🛻', 'le pick-up', 'ピックアップ'),
  S('🛵', 'le scooter', 'スクーター'),
  S('🚠', 'le téléphérique', 'ロープウェイ'),
  S('🚧', 'les travaux', 'こうじちゅう'),
  S('🚦', 'le feu', 'しんごう'),
  S('⛽', 'la station-service', 'ガソリンスタンド'),
];

export const sweets = [
  S('🍭', 'la sucette', 'ぺろぺろ キャンディ'),
  S('🍩', 'le donut', 'ドーナツ'),
  S('🧁', 'le cupcake', 'カップケーキ'),
  S('🎂', 'le gâteau d’anniversaire', 'たんじょうび ケーキ'),
  S('🍿', 'le pop-corn', 'ポップコーン'),
  S('🍯', 'le miel', 'はちみつ'),
  S('🥞', 'les crêpes', 'ホットケーキ'),
  S('🍮', 'le flan', 'プリン'),
  S('🍡', 'les dangos', 'だんご'),
  S('🧃', 'le jus', 'ジュース'),
  S('🍫', 'le chocolat', 'チョコレート'),
  S('🍬', 'le bonbon', 'あめ'),
  S('🍦', 'la glace', 'アイス'),
  S('🍪', 'le biscuit', 'クッキー'),
];
