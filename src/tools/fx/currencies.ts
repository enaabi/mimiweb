export interface CurrencyFormat {
  code: string;
  prefix: string;
  suffix: string;
  decimals: number;
}

export interface CurrencyInfo extends CurrencyFormat {
  flag: string; // src/assets/flags/{flag}.svg
  name: string;
}

const c = (code: string, flag: string, name: string, prefix: string, suffix: string, decimals = 0): CurrencyInfo => ({
  code,
  flag,
  name,
  prefix,
  suffix,
  decimals,
});

// 표기는 썸네일 템플릿과 동일하게 맞춤.
export const CATALOG: CurrencyInfo[] = [
  c('KRW', 'kr', '대한민국 원', '', '₩'),
  c('USD', 'us', '미국 달러', '$', ''),
  c('EUR', 'eu', '유로', '€', '', 1),
  c('CNY', 'cn', '중국 위안', '', '元'),
  c('AUD', 'au', '호주 달러', 'A$', ''),
  c('CAD', 'ca', '캐나다 달러', 'C$', ''),
  c('JPY', 'jp', '일본 엔', '¥', ''),
  c('AED', 'ae', '아랍에미리트 디르함', '', ' د.إ'),
  c('MNT', 'mn', '몽골 투그릭', '₮', ''),
  c('TRY', 'tr', '튀르키예 리라', '₺', ''),
  c('ZAR', 'za', '남아공 랜드', '', 'R'),
  c('HKD', 'hk', '홍콩 달러', 'HK$', ''),
  c('GBP', 'gb', '영국 파운드', '£', ''),
  c('VND', 'vn', '베트남 동', '', '₫'),
  c('INR', 'in', '인도 루피', '₹', ''),
  c('SGD', 'sg', '싱가포르 달러', 'S$', ''),
  c('UZS', 'uz', '우즈베키스탄 숨', '', 'UZS'),
  c('TWD', 'tw', '대만 달러', 'NT$', ''),
  c('PHP', 'ph', '필리핀 페소', '₱', ''),
  c('RUB', 'ru', '러시아 루블', '', '₽'),
  c('ARS', 'ar', '아르헨티나 페소', '$', ''),
  c('IDR', 'id', '인도네시아 루피아', 'Rp', ''),
  c('THB', 'th', '태국 바트', '฿', ''),
  c('NGN', 'ng', '나이지리아 나이라', '₦', ''),
  c('MAD', 'ma', '모로코 디르함', '', 'DH'),
  c('MYR', 'my', '말레이시아 링깃', 'RM', ''),
  c('KWD', 'kw', '쿠웨이트 디나르', '', 'KWD'),
  c('SAR', 'sa', '사우디아라비아 리얄', '', ' ريال'),
  c('QAR', 'qa', '카타르 리얄', '', ' ريال'),
  c('EGP', 'eg', '이집트 파운드', '', '£'),
  c('MXN', 'mx', '멕시코 페소', 'MX', ''),
  c('BRL', 'br', '브라질 헤알', 'R$', ''),
  c('CHF', 'ch', '스위스 프랑', 'CHF', ''),
  c('UAH', 'ua', '우크라이나 흐리우냐', '', '₴'),
  c('NOK', 'no', '노르웨이 크로네', '', 'kr'),
  c('DKK', 'dk', '덴마크 크로네', '', 'kr'),
  c('SEK', 'se', '스웨덴 크로나', '', 'kr'),
  c('CZK', 'cz', '체코 코루나', '', 'Kč'),
  c('CLP', 'cl', '칠레 페소', 'CLP$', ''),
  c('KZT', 'kz', '카자흐스탄 텡게', '', '₸'),
  c('PLN', 'pl', '폴란드 즐로티', '', 'zł'),
  c('HUF', 'hu', '헝가리 포린트', '', 'Ft'),
  c('UYU', 'uy', '우루과이 페소', '$U', ''),
  c('ILS', 'il', '이스라엘 셰켈', '₪', ''),
  // 템플릿 밖 추가 가능 통화
  c('NZD', 'nz', '뉴질랜드 달러', 'NZ$', ''),
  c('BHD', 'bh', '바레인 디나르', '', 'BD', 1),
  c('OMR', 'om', '오만 리알', '', 'OMR', 1),
  c('JOD', 'jo', '요르단 디나르', '', 'JD', 1),
  c('IQD', 'iq', '이라크 디나르', '', 'IQD'),
  c('PKR', 'pk', '파키스탄 루피', '₨', ''),
  c('BDT', 'bd', '방글라데시 타카', '৳', ''),
  c('LKR', 'lk', '스리랑카 루피', 'Rs', ''),
  c('NPR', 'np', '네팔 루피', 'Rs', ''),
  c('MMK', 'mm', '미얀마 짯', '', 'K'),
  c('KHR', 'kh', '캄보디아 리엘', '៛', ''),
  c('LAK', 'la', '라오스 킵', '₭', ''),
  c('MOP', 'mo', '마카오 파타카', 'MOP$', ''),
  c('COP', 'co', '콜롬비아 페소', 'COL$', ''),
  c('PEN', 'pe', '페루 솔', 'S/', ''),
  c('ISK', 'is', '아이슬란드 크로나', '', 'kr'),
  c('RON', 'ro', '루마니아 레우', '', 'lei'),
  c('BGN', 'bg', '불가리아 레프', '', 'лв'),
  c('RSD', 'rs', '세르비아 디나르', '', 'дин'),
  c('GEL', 'ge', '조지아 라리', '₾', ''),
  c('AMD', 'am', '아르메니아 드람', '', '֏'),
  c('AZN', 'az', '아제르바이잔 마나트', '₼', ''),
  c('KGS', 'kg', '키르기스스탄 솜', '', 'сом'),
  c('KES', 'ke', '케냐 실링', 'KSh', ''),
  c('GHS', 'gh', '가나 세디', '₵', ''),
  c('DZD', 'dz', '알제리 디나르', '', 'DA'),
  c('TND', 'tn', '튀니지 디나르', '', 'DT', 1),
  c('MUR', 'mu', '모리셔스 루피', 'Rs', ''),
  c('FJD', 'fj', '피지 달러', 'FJ$', ''),
];

export const CATALOG_BY_CODE = new Map(CATALOG.map((x) => [x.code, x]));

const TEMPLATE_CODES = CATALOG.slice(1, CATALOG.findIndex((x) => x.code === 'ILS') + 1).map((x) => x.code);

const toFormat = ({ code, prefix, suffix, decimals }: CurrencyInfo): CurrencyFormat => ({ code, prefix, suffix, decimals });

export const DEFAULT_BASE = 'KRW';
export const DEFAULT_AMOUNT = 10000;
export const DEFAULT_ITEMS: CurrencyFormat[] = TEMPLATE_CODES.map((code) => toFormat(CATALOG_BY_CODE.get(code)!));

export function defaultFormat(code: string): CurrencyFormat {
  const info = CATALOG_BY_CODE.get(code);
  return info ? toFormat(info) : { code, prefix: '', suffix: ` ${code}`, decimals: 0 };
}

export function formatAmount(value: number, f: CurrencyFormat) {
  const n = value.toLocaleString('en-US', {
    minimumFractionDigits: f.decimals,
    maximumFractionDigits: f.decimals,
  });
  return `${f.prefix}${n}${f.suffix}`;
}
