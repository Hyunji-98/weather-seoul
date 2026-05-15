/**
 * 설정 파일
 * - WeatherAPI.com API 키
 * - 서울 25개 자치구 좌표
 *
 * ⚠️ 보안 안내
 *   이 파일에 들어가는 키는 정적 사이트로 배포 시 브라우저에서 노출됩니다.
 *   공개 저장소에 올리지 마세요. (.gitignore 등록되어 있음)
 *   노출 의심 시 https://www.weatherapi.com/my/ 에서 즉시 재발급하세요.
 */

// WeatherAPI.com API Key
const WEATHER_API_KEY = "6f801e0c8ce74e28bbf80855261405";

// 서울 25개 자치구 (위도/경도 — WeatherAPI 호출용)
const SEOUL_DISTRICTS = [
  { name: "강남구",   lat: 37.5172, lon: 127.0473 },
  { name: "강동구",   lat: 37.5301, lon: 127.1238 },
  { name: "강북구",   lat: 37.6396, lon: 127.0257 },
  { name: "강서구",   lat: 37.5509, lon: 126.8495 },
  { name: "관악구",   lat: 37.4784, lon: 126.9516 },
  { name: "광진구",   lat: 37.5384, lon: 127.0822 },
  { name: "구로구",   lat: 37.4954, lon: 126.8874 },
  { name: "금천구",   lat: 37.4519, lon: 126.9020 },
  { name: "노원구",   lat: 37.6542, lon: 127.0568 },
  { name: "도봉구",   lat: 37.6688, lon: 127.0471 },
  { name: "동대문구", lat: 37.5744, lon: 127.0395 },
  { name: "동작구",   lat: 37.5124, lon: 126.9393 },
  { name: "마포구",   lat: 37.5663, lon: 126.9019 },
  { name: "서대문구", lat: 37.5791, lon: 126.9368 },
  { name: "서초구",   lat: 37.4837, lon: 127.0324 },
  { name: "성동구",   lat: 37.5634, lon: 127.0371 },
  { name: "성북구",   lat: 37.5894, lon: 127.0167 },
  { name: "송파구",   lat: 37.5145, lon: 127.1059 },
  { name: "양천구",   lat: 37.5170, lon: 126.8665 },
  { name: "영등포구", lat: 37.5263, lon: 126.8964 },
  { name: "용산구",   lat: 37.5326, lon: 126.9905 },
  { name: "은평구",   lat: 37.6027, lon: 126.9291 },
  { name: "종로구",   lat: 37.5731, lon: 126.9794 },
  { name: "중구",     lat: 37.5641, lon: 126.9979 },
  { name: "중랑구",   lat: 37.6063, lon: 127.0925 }
];

const DEFAULT_DISTRICT = "광진구";
