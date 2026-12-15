/**
 * Google Apps Script cho Trân Giao — Tự động lưu mẫu set quà từ web về Google Sheets
 *
 * Cách cài nhanh (2 phút):
 * 1. Mở Google Sheets mới -> chọn Tiện ích mở rộng (Extensions) -> Apps Script.
 * 2. Xóa code mặc định, dán toàn bộ đoạn code bên dưới vào -> bấm Lưu (Ctrl+S).
 * 3. Bấm Triển khai (Deploy) -> Tùy chọn triển khai mới (New deployment):
 *    - Chọn loại (Select type): Ứng dụng web (Web app)
 *    - Thực thi dưới tư cách (Execute as): Tôi (Me)
 *    - Người có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 4. Bấm Triển khai -> Cấp quyền -> copy URL dạng https://script.google.com/macros/s/.../exec
 * 5. Dán URL đó vào biến môi trường GOOGLE_SHEETS_WEBHOOK_URL trên Cloudflare Pages (hoặc .env).
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Thời gian',
        'Mã thiết kế',
        'Ngân sách',
        'Bao bì',
        'Cấu hình hộp',
        'Nguyên liệu chọn',
        'Đồ uống kèm',
        'Đơn giá 1 set',
        'Số lượng',
        'Chiết khấu',
        'Dịch vụ miễn phí',
        'Tổng tạm tính'
      ]);
      sheet.getRange(1, 1, 1, 12).setFontWeight('bold');
      sheet.setFrozenRows(1);
    }

    sheet.appendRow([
      data.createdAt || '',
      data.orderCode || '',
      data.budgetLabel || '',
      data.packageName || '',
      data.layoutLabel || '',
      data.jarsSummary || '',
      data.drinkLabel || '',
      data.unitBoxPrice || 0,
      data.boxQuantity || 1,
      data.discountLabel || 'Chưa áp dụng',
      data.freeServices || 'Chưa có',
      data.grandTotal || 0
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, orderCode: data.orderCode || '' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
