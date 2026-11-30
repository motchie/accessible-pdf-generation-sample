export const TITLE = "お申し込み内容のご確認（控え）";
export const rows = Array.from({ length: 28 }, (_, i) => ({
  no: `A-${String(i + 1).padStart(3, "0")}`,
  name: ["ノートPC", "ワイヤレスマウス", "USB-Cケーブル", "モニターアーム", "キーボード", "Webカメラ", "ヘッドセット"][i % 7],
  qty: (i % 3) + 1,
  price: 1980 + i * 350,
}));
export const yen = (n) => `${n.toLocaleString("ja-JP")}円`;
export const total = rows.reduce((s, r) => s + r.qty * r.price, 0);

// 日本語表記の確認用テキスト
export const IVS = "葛\u{E0101}飾区、辻\u{E0100}本さん、髙橋さん、﨑山さん"; // 異体字（IVS・互換漢字）
export const KINSOKU = "「お申し込みの変更は受付後二十四時間以内に限ります。」ご不明な点は、サポートまでご連絡ください。（平日九時から十七時まで）";
export const GAIJI = "外字（私用領域）：\uE000 ← フォントに無い文字";

// サンプルの日付(ブログ記事の公開日)。日付の記載は、ここに集約している
export const SAMPLE_DATE = "2026-12-01";
export const RECEIPT_NO = "2026-12-0042";
export const RECEIPT_DATE_JA = "2026年12月1日";
// 月別受付件数のグラフ(assets/chart.html と同じ内容。公開日から見て、直近の5か月)
export const CHART_ALT = "2026年7月から11月までの月別受付件数の棒グラフ。7月70件、8月110件、9月170件、10月140件、11月200件で、全体として増加傾向。";
