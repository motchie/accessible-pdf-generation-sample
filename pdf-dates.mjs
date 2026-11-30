// ChromiumのPDFには、作成時刻(/CreationDate、/ModDate)が書き込まれる。
// サンプルの日付をそろえるために、同じ長さの文字列に置き換える(PDFの中のオフセットは変わらない)。
export function normalizePdfDates(pdf, isoDate) {
  const stamp = `D:${isoDate.replaceAll("-", "")}000000+00'00'`;
  const text = Buffer.from(pdf).toString("latin1");
  let replaced = 0;
  const out = text.replace(/\/(CreationDate|ModDate) \(D:\d{14}\+00'00'\)/g, (_, key) => {
    replaced += 1;
    return `/${key} (${stamp})`;
  });
  if (out.length !== text.length) throw new Error("PDFの日付の置き換えで、長さが変わりました");
  if (replaced === 0) throw new Error("PDFの中に、置き換える作成日時が見つかりませんでした");
  return Buffer.from(out, "latin1");
}
