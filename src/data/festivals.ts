import type { FestivalId, FestivalTheme } from '../types/store';

export const FESTIVALS: FestivalTheme[] = [
  {
    id: 'newyear',
    name: 'คริสต์มาสและปีใหม่',
    shortLabel: 'ปีใหม่',
    seasonLabel: 'ฤดูกาลส่งท้ายปี 2569',
    headline: 'ของขวัญแห่งเสียง และดีไวซ์คู่โต๊ะทำงาน',
    subtitle:
      'เลือกสีอุปกรณ์ที่เข้ากับสไตล์ผู้รับ พร้อมกล่องของขวัญและบริการสลักชื่อฟรีสำหรับสมาชิกที่ยืนยันตัวตนตลอดช่วงเทศกาล',
    bannerText: 'คอลเลกชันปีใหม่และคริสต์มาส — รับส่วนลดสมาชิก 10%',
    promoCode: 'NEWYEAR26',
    discountPercent: 10,
    accentHex: '#164E3B',
    ornamentHex: '#B4843E',
    softBgHex: '#ECF3F0',
    storyTitle: 'แรงบันดาลใจจากสนฤดูหนาวและทองเหลืองขัดด้าน',
    storyDescription:
      'ภาพประกอบกิ่งสน ดวงดาวเรขาคณิต และโทนสีเขียวเข้มตัดกับสีทองเหลืองอ่อนถูกออกแบบให้โอบล้อมสินค้าอิเล็กทรอนิกส์อย่างเรียบหรู ไม่บดบังรายละเอียดของตัวเครื่อง',
  },
  {
    id: 'songkran',
    name: 'เทศกาลสงกรานต์',
    shortLabel: 'สงกรานต์',
    seasonLabel: 'สวัสดีปีใหม่ไทย',
    headline: 'สดชื่นรับหน้าร้อนกับเทคโนโลยีกันน้ำและพกพาสะดวก',
    subtitle:
      'คัดสรรหูฟัง ลำโพง และสมาร์ทวอทช์ที่รองรับไลฟ์สไตล์กลางแจ้ง พร้อมโทนสีฟ้าครามสบายตาและโปรโมชันพิเศษรับสงกรานต์',
    bannerText: 'ต้อนรับสงกรานต์ — ลดทันที 12% สำหรับอุปกรณ์พกพา',
    promoCode: 'SONGKRAN26',
    discountPercent: 12,
    accentHex: '#0E6BA8',
    ornamentHex: '#3898C9',
    softBgHex: '#ECF4FA',
    storyTitle: 'สายน้ำใส ดอกบัว และระลอกคลื่นแห่งความเย็นสบาย',
    storyDescription:
      'ธีมสงกรานต์นำเสนอภาพประกอบลายเส้นดอกบัวและคลื่นน้ำในโทนสีฟ้าคราม ให้ความรู้สึกสะอาดตา โปร่งโล่ง และพร้อมออกเดินทางในวันหยุดยาว',
  },
  {
    id: 'loykrathong',
    name: 'เทศกาลลอยกระทง',
    shortLabel: 'ลอยกระทง',
    seasonLabel: 'คืนเพ็ญเดือนสิบสอง',
    headline: 'แสงโคมอุ่นยามค่ำ กับระบบเสียงคมชัดทุกมิติ',
    subtitle:
      'เติมเต็มบรรยากาศวันเพ็ญด้วยลำโพงและหูฟังตัดเสียงรบกวน พร้อมดีไซน์โทนน้ำเงินรัตติกาลตัดสีอำพันอบอุ่น',
    bannerText: 'เทศกาลลอยกระทง — ใช้โค้ดรับส่วนลดพิเศษ 8%',
    promoCode: 'KRATHONG26',
    discountPercent: 8,
    accentHex: '#23315C',
    ornamentHex: '#C87D20',
    softBgHex: '#EEF0F6',
    storyTitle: 'โคมลอยสีอำพันสะท้อนผืนน้ำยามราตรี',
    storyDescription:
      'ลายเส้นประทีปโคมและแสงจันทร์ครึ่งเสี้ยวบนพื้นหลังสีครามเข้มช่วยขับเน้นความเงียบสงบของงานออกแบบฮาร์ดแวร์อย่างลงตัว',
  },
  {
    id: 'halloween',
    name: 'เทศกาลฮาโลวีน',
    shortLabel: 'ฮาโลวีน',
    seasonLabel: 'ฤดูใบไม้ร่วงตุลาคม',
    headline: 'ความเรียบขรึมในโทนถ่านและสีส้มดินเผา',
    subtitle:
      'พบกับอุปกรณ์โต๊ะทำงานและหูฟังรุ่นสีพิเศษสำหรับสายดาร์กมินิมอล พร้อมสิทธิพิเศษส่งฟรีด่วนเมื่อเป็นสมาชิก',
    bannerText: 'ธีมฤดูใบไม้ร่วงและฮาโลวีน — ส่วนลดพิเศษ 10%',
    promoCode: 'AUTUMN26',
    discountPercent: 10,
    accentHex: '#A94425',
    ornamentHex: '#322A28',
    softBgHex: '#F8EFEA',
    storyTitle: 'ใบไม้ร่วงและเสี้ยวจันทร์ในสไตล์สถาปัตยกรรม',
    storyDescription:
      'หลีกหนีความฉูดฉาดแบบเดิมด้วยภาพประกอบใบโอ๊กและจันทร์เสี้ยวลายเส้นบาง ผสานสีถ่านและสีดินเผาที่เข้ากับโต๊ะทำงานโมเดิร์น',
  },
  {
    id: 'standard',
    name: 'โหมดปกติ',
    shortLabel: 'ปกติ',
    seasonLabel: 'คอลเลกชันถาวร',
    headline: 'ออกแบบเพื่อความแม่นยำและใช้งานได้ทุกวัน',
    subtitle:
      'สัมผัสประสบการณ์ช้อปปิ้งอุปกรณ์อิเล็กทรอนิกส์ในสไตล์สตูดิโอมินิมอล เลือกสีตัวเครื่องและตรวจสอบรายละเอียดสเปกได้ทันที',
    bannerText: 'ส่งฟรีทั่วประเทศเมื่อสั่งซื้อครบ ฿3,000 หรือสมาชิกที่ยืนยันตัวตน',
    promoCode: 'VOLTA5',
    discountPercent: 5,
    accentHex: '#141518',
    ornamentHex: '#5A5F69',
    softBgHex: '#F2F3F5',
    storyTitle: 'เส้นสายเรขาคณิตแบบสตูดิโอ',
    storyDescription:
      'พื้นผิวสีขาวสะอาดตา เส้นขอบบางเบา และความเรียบง่ายที่ช่วยให้คุณโฟกัสกับรูปทรง วัสดุ และสีสันที่แท้จริงของแต่ละอุปกรณ์',
  },
];

export function getDefaultFestivalId(): FestivalId {
  const month = new Date().getMonth() + 1;
  if (month === 4) return 'songkran';
  if (month === 10) return 'halloween';
  if (month === 11) return 'loykrathong';
  if (month === 12 || month === 1) return 'newyear';
  return 'standard';
}

export function getFestivalById(id: FestivalId): FestivalTheme {
  return FESTIVALS.find((f) => f.id === id) ?? FESTIVALS[0];
}
